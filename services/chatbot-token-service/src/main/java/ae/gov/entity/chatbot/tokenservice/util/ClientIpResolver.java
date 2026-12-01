package ae.gov.entity.chatbot.tokenservice.util;

import jakarta.servlet.http.HttpServletRequest;

/**
 * Resolves the real visitor IP for rate limiting when this service sits behind a
 * reverse proxy / load balancer that sets {@code X-Forwarded-For}.
 *
 * <p>Trusts {@code X-Forwarded-For} because this service is designed to be deployed
 * reachable ONLY through your reverse proxy/gateway (same-origin routing, rule 03) -
 * never expose this service's port directly to the internet. If it ever is reachable
 * directly, a caller could spoof this header to dodge rate limiting; keep the direct
 * port firewalled.
 */
public final class ClientIpResolver {

	private ClientIpResolver() {
	}

	public static String resolve(HttpServletRequest request) {
		String forwardedFor = request.getHeader("X-Forwarded-For");

		if (forwardedFor != null && !forwardedFor.isBlank()) {
			// The first entry is the original client; the rest are proxies it passed through.
			return forwardedFor.split(",")[0].trim();
		}

		return request.getRemoteAddr();
	}
}
