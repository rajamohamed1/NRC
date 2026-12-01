package ae.gov.entity.chatbot.tokenservice.config;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Non-secret, operational configuration: the allow-listed origins for the
 * defense-in-depth Origin/Referer check, and the per-IP rate limit applied to the
 * token endpoint.
 */
@ConfigurationProperties(prefix = "chatbot")
public record ChatbotProperties(List<String> allowedOrigins, RateLimit rateLimit) {

	public record RateLimit(long capacity, long refillTokens, long refillPeriodSeconds) {
	}
}
