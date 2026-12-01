package ae.gov.entity.chatbot.tokenservice.config;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * Entity-level TAMM credentials and endpoint configuration.
 *
 * <p>Every field here is sourced from an environment variable (see application.yml) -
 * none of it is ever hardcoded, committed, or logged. {@link #clientSecret()} and
 * {@link #gatewayApiKey()} must never appear in a log line, an exception message, or
 * an API response.
 */
@ConfigurationProperties(prefix = "tamm")
@Validated
public record TammProperties(
	@NotBlank String tokenUrl,
	@NotBlank String clientId,
	@NotBlank String clientSecret,
	@NotBlank String gatewayApiKey,
	@NotBlank String grantType,
	@NotBlank String scope,
	@Positive int refreshBufferSeconds,
	@Positive long requestTimeoutMs
) {
}
