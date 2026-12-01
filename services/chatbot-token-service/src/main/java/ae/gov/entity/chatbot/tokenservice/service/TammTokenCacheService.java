package ae.gov.entity.chatbot.tokenservice.service;

import ae.gov.entity.chatbot.tokenservice.client.TammTokenClient;
import ae.gov.entity.chatbot.tokenservice.config.TammProperties;
import ae.gov.entity.chatbot.tokenservice.dto.TammTokenResponse;
import ae.gov.entity.chatbot.tokenservice.exception.TammTokenException;
import jakarta.annotation.PostConstruct;
import java.time.Duration;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

/**
 * Holds ONE token for the whole entity, shared by every visitor and every
 * page load - never fetched per-request.
 *
 * <p>A background tick (every 30s) refreshes the token once it is within
 * {@code tamm.refresh-buffer-seconds} of expiry, so a refresh is never on a
 * visitor's critical path. The only time a request thread waits on TAMM is a cold
 * start right after this service boots, and that path is single-flighted so a burst
 * of simultaneous requests at startup makes exactly one call to TAMM, not one each.
 *
 * <p>Single instance only: this cache is in-memory and local to the JVM. Running more
 * than one replica means each instance refreshes independently - each is still
 * internally consistent (never double-calls TAMM with itself), but replicas are not
 * coordinated. If you scale this service out, replace this class's storage with a
 * shared cache (e.g. Redis) behind the same {@link #getAccessToken()} /
 * {@link #refreshIfNeeded()} contract; nothing else in the service needs to change.
 */
@Service
public class TammTokenCacheService {

	private static final Logger log = LoggerFactory.getLogger(TammTokenCacheService.class);

	private final TammTokenClient tammTokenClient;
	private final TammProperties tammProperties;
	private final Object refreshLock = new Object();

	private volatile CachedToken cached;

	public TammTokenCacheService(TammTokenClient tammTokenClient, TammProperties tammProperties) {
		this.tammTokenClient = tammTokenClient;
		this.tammProperties = tammProperties;
	}

	@PostConstruct
	void warmUp() {
		try {
			refreshIfNeeded();
		}
		catch (Exception e) {
			// Don't fail application startup if TAMM happens to be unreachable at boot -
			// the scheduled tick and the on-demand fallback below will keep trying.
			log.warn("Initial TAMM token fetch failed at startup; will retry on schedule: {}",
				e.getMessage());
		}
	}

	/**
	 * Returns the cached entity token, fetching one synchronously if none is cached
	 * yet (cold start only - the scheduled refresh keeps this from happening in
	 * steady state).
	 */
	public String getAccessToken() {
		CachedToken token = cached;

		if (token == null || token.isExpired()) {
			synchronized (refreshLock) {
				token = cached;

				if (token == null || token.isExpired()) {
					refreshIfNeeded();
					token = cached;
				}
			}
		}

		if (token == null) {
			throw new TammTokenException("No TAMM token is available");
		}

		return token.accessToken();
	}

	@Scheduled(fixedDelay = 30_000)
	void refreshIfNeeded() {
		CachedToken current = cached;

		if (current != null && !current.needsRefresh(tammProperties.refreshBufferSeconds())) {
			return;
		}

		synchronized (refreshLock) {
			current = cached;

			if (current != null && !current.needsRefresh(tammProperties.refreshBufferSeconds())) {
				return;
			}

			Mono<TammTokenResponse> fetch = tammTokenClient.fetchToken();
			TammTokenResponse response = fetch == null
				? null
				: fetch.block(Duration.ofMillis(tammProperties.requestTimeoutMs() + 1_000));

			if (response == null || response.access_token() == null) {
				throw new TammTokenException("TAMM token response was empty");
			}

			Instant expiresAt = Instant.now().plusSeconds(response.expires_in());
			cached = new CachedToken(response.access_token(), expiresAt);

			log.info("Refreshed TAMM entity token, valid for {}s", response.expires_in());
		}
	}

	private record CachedToken(String accessToken, Instant expiresAt) {

		boolean isExpired() {
			return Instant.now().isAfter(expiresAt);
		}

		boolean needsRefresh(int refreshBufferSeconds) {
			return Instant.now().plusSeconds(refreshBufferSeconds).isAfter(expiresAt);
		}
	}
}
