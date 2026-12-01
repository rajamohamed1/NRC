package ae.gov.entity.chatbot.tokenservice.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Defense-in-depth only - the real same-origin guarantee (TAMM rule 03) is that this
 * service is reachable solely through the entity site's own reverse proxy/gateway at
 * {@code /api/chatbot/host-token}, with no direct public route of its own. This
 * filter adds a second check: when the browser DOES send an {@code Origin} or {@code
 * Referer} header, it must match one of {@code chatbot.allowed-origins}.
 *
 * <p>Deliberately permissive when both headers are absent - a same-origin
 * same-origin {@code fetch()}/navigation does not always carry an {@code Origin}
 * header, and rejecting those would break the very calls this endpoint exists to
 * serve. Leave {@code chatbot.allowed-origins} empty to disable this check entirely
 * and rely only on network-level routing.
 */
@Component
public class OriginValidationFilter extends OncePerRequestFilter {

	private static final Logger log = LoggerFactory.getLogger(OriginValidationFilter.class);
	private static final String PROTECTED_PATH = "/api/chatbot/host-token";

	private final List<String> allowedOrigins;

	public OriginValidationFilter(ChatbotProperties chatbotProperties) {
		this.allowedOrigins = chatbotProperties.allowedOrigins() == null
			? List.of() : chatbotProperties.allowedOrigins();
	}

	@Override
	protected void doFilterInternal(
			HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
		throws ServletException, IOException {

		if (allowedOrigins.isEmpty() || !PROTECTED_PATH.equals(request.getRequestURI())) {
			filterChain.doFilter(request, response);
			return;
		}

		String origin = firstNonBlank(request.getHeader("Origin"), request.getHeader("Referer"));

		if (origin == null || allowedOrigins.stream().anyMatch(origin::startsWith)) {
			filterChain.doFilter(request, response);
			return;
		}

		log.warn("Rejected token request from unexpected origin: {}", origin);
		response.setStatus(HttpServletResponse.SC_FORBIDDEN);
	}

	private static String firstNonBlank(String a, String b) {
		if (a != null && !a.isBlank()) {
			return a;
		}

		return (b != null && !b.isBlank()) ? b : null;
	}
}
