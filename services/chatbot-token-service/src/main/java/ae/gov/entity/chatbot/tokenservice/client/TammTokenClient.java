package ae.gov.entity.chatbot.tokenservice.client;

import ae.gov.entity.chatbot.tokenservice.config.TammProperties;
import ae.gov.entity.chatbot.tokenservice.dto.TammTokenResponse;
import ae.gov.entity.chatbot.tokenservice.exception.TammTokenException;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.core.publisher.Mono;

/**
 * The one place in this service that talks to TAMM's token API.
 *
 * <p>Credentials go ONLY in the {@code Authorization: Basic} header, built fresh on
 * every call from {@link TammProperties#clientId()} / {@link TammProperties#clientSecret()}
 * - never logged, never placed in the request body or a query string. {@code
 * x-Gateway-APIKey} is the entity's own API gateway key (from ADConnect), separate
 * from the TAMM client credentials.
 */
@Component
public class TammTokenClient {

	private static final Logger log = LoggerFactory.getLogger(TammTokenClient.class);

	private final WebClient webClient;
	private final TammProperties tammProperties;

	public TammTokenClient(WebClient tammWebClient, TammProperties tammProperties) {
		this.webClient = tammWebClient;
		this.tammProperties = tammProperties;
	}

	@CircuitBreaker(name = "tammToken", fallbackMethod = "fetchTokenFallback")
	@Retry(name = "tammToken")
	public Mono<TammTokenResponse> fetchToken() {
		String basicAuth = Base64.getEncoder().encodeToString(
			(tammProperties.clientId() + ":" + tammProperties.clientSecret())
				.getBytes(StandardCharsets.UTF_8));

		MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
		form.add("grant_type", tammProperties.grantType());
		form.add("scope", tammProperties.scope());

		return webClient.post()
			.uri(tammProperties.tokenUrl())
			.header(HttpHeaders.AUTHORIZATION, "Basic " + basicAuth)
			.header("x-Gateway-APIKey", tammProperties.gatewayApiKey())
			.contentType(MediaType.APPLICATION_FORM_URLENCODED)
			.bodyValue(form)
			.retrieve()
			.onStatus(status -> status.value() == 401, response ->
				Mono.error(new TammTokenException(
					"TAMM rejected the entity credentials (401) - check client_id/client_secret, "
						+ "and that they were sent in the Authorization header, not the body")))
			.onStatus(status -> status.value() == 400, response -> response.bodyToMono(String.class)
				.flatMap(body -> Mono.error(new TammTokenException(
					"TAMM rejected the token request (400): " + sanitize(body)))))
			.onStatus(org.springframework.http.HttpStatusCode::isError, response ->
				Mono.error(new TammTokenException(
					"TAMM token API returned " + response.statusCode().value())))
			.bodyToMono(TammTokenResponse.class)
			.doOnError(WebClientResponseException.class, e ->
				log.warn("TAMM token call failed: HTTP {}", e.getStatusCode().value()))
			.doOnError(e -> !(e instanceof WebClientResponseException), e ->
				log.warn("TAMM token call failed: {}", e.getClass().getSimpleName()));
	}

	// Resilience4j fallback signature must mirror fetchToken() plus the Throwable.
	private Mono<TammTokenResponse> fetchTokenFallback(Throwable t) {
		log.error("TAMM token API is unavailable (circuit open or exhausted retries): {}",
			t.getClass().getSimpleName());

		return Mono.error(new TammTokenException("TAMM token API is currently unavailable", t));
	}

	/** Never let a raw TAMM error body (which could echo back request details) reach the log verbatim at a higher level than needed. */
	private String sanitize(String body) {
		if (body == null) {
			return "";
		}

		return body.length() > 300 ? body.substring(0, 300) + "..." : body;
	}
}
