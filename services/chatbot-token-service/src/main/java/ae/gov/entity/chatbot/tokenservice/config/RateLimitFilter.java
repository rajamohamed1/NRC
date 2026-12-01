package ae.gov.entity.chatbot.tokenservice.config;

import ae.gov.entity.chatbot.tokenservice.util.ClientIpResolver;
import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Per-IP token bucket rate limit on the public token endpoint (TAMM security rule
 * 03: "Serve the token endpoint same-origin, rate-limited"). One bucket per source
 * IP, refilled on a rolling window - see {@code chatbot.rate-limit.*} in
 * application.yml for the numbers.
 *
 * <p>In-memory and per-instance, same caveat as {@link
 * ae.gov.entity.chatbot.tokenservice.service.TammTokenCacheService}: if this service
 * is scaled out to multiple replicas, each replica rate-limits independently. For a
 * single, lightweight, read-mostly endpoint like this one that is usually fine; move
 * to a shared store (e.g. Bucket4j's Redis backend) only if abuse needs to be capped
 * globally across replicas rather than per replica.
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

	private static final Logger log = LoggerFactory.getLogger(RateLimitFilter.class);
	private static final String PROTECTED_PATH = "/api/chatbot/host-token";

	private final ChatbotProperties chatbotProperties;
	private final ConcurrentHashMap<String, Bucket> buckets = new ConcurrentHashMap<>();

	public RateLimitFilter(ChatbotProperties chatbotProperties) {
		this.chatbotProperties = chatbotProperties;
	}

	@Override
	protected void doFilterInternal(
			HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
		throws ServletException, IOException {

		if (!PROTECTED_PATH.equals(request.getRequestURI())) {
			filterChain.doFilter(request, response);
			return;
		}

		String clientIp = ClientIpResolver.resolve(request);
		Bucket bucket = buckets.computeIfAbsent(clientIp, ip -> newBucket());

		if (bucket.tryConsume(1)) {
			filterChain.doFilter(request, response);
		}
		else {
			log.warn("Rate limit exceeded for token endpoint from {}", clientIp);
			response.setStatus(429);
			response.setHeader("Retry-After",
				String.valueOf(chatbotProperties.rateLimit().refillPeriodSeconds()));
			response.setContentType("application/json");
			response.getWriter().write("{\"error\":\"rate_limited\"}");
		}
	}

	private Bucket newBucket() {
		ChatbotProperties.RateLimit config = chatbotProperties.rateLimit();

		Bandwidth limit = Bandwidth.classic(config.capacity(),
			io.github.bucket4j.Refill.greedy(config.refillTokens(),
				Duration.ofSeconds(config.refillPeriodSeconds())));

		return Bucket.builder().addLimit(limit).build();
	}
}
