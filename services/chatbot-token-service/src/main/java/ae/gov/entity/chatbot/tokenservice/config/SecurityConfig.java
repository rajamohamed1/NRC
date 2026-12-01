package ae.gov.entity.chatbot.tokenservice.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.HeadersConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter;

/**
 * This service exposes exactly one public, unauthenticated, read-only endpoint - the
 * token endpoint is called by the TAMM chat loader before any visitor identity
 * exists, so there is no session or user to authenticate (see README "Why this
 * endpoint has no auth of its own"). Everything else is denied by default.
 */
@Configuration
public class SecurityConfig {

	private final RateLimitFilter rateLimitFilter;
	private final OriginValidationFilter originValidationFilter;

	public SecurityConfig(RateLimitFilter rateLimitFilter, OriginValidationFilter originValidationFilter) {
		this.rateLimitFilter = rateLimitFilter;
		this.originValidationFilter = originValidationFilter;
	}

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
		http
			// Stateless, no-cookie, token-relay GET endpoint: nothing here is a state
			// changing request tied to a user session, so CSRF protection (which exists
			// to protect session-authenticated state changes) does not apply.
			.csrf(csrf -> csrf.disable())
			.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
			.authorizeHttpRequests(authorize -> authorize
				.requestMatchers(HttpMethod.GET, "/api/chatbot/host-token").permitAll()
				.requestMatchers(HttpMethod.GET, "/internal/actuator/health").permitAll()
				.anyRequest().denyAll())
			.headers(headers -> headers
				.contentTypeOptions(withDefaults -> {})
				.frameOptions(HeadersConfigurer.FrameOptionsConfig::deny)
				.referrerPolicy(referrer -> referrer
					.policy(ReferrerPolicyHeaderWriter.ReferrerPolicy.NO_REFERRER))
				.httpStrictTransportSecurity(hsts -> hsts
					.includeSubDomains(true)
					.maxAgeInSeconds(31536000)))
			.addFilterBefore(rateLimitFilter, UsernamePasswordAuthenticationFilter.class)
			.addFilterBefore(originValidationFilter, UsernamePasswordAuthenticationFilter.class);

		return http.build();
	}
}
