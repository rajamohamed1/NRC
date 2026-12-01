package ae.gov.entity.chatbot.tokenservice.controller;

import ae.gov.entity.chatbot.tokenservice.dto.HostTokenResponse;
import ae.gov.entity.chatbot.tokenservice.service.TammTokenCacheService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The endpoint the TAMM chat loader calls: {@code hostAuth.tokenEndpoint} in the
 * widget settings script points here. Must be reachable same-origin with the page
 * that embeds the chatbot (TAMM security rule 03) - deploy this service so your
 * reverse proxy/gateway routes exactly this path to it under the site's own domain.
 */
@RestController
public class ChatbotTokenController {

	private final TammTokenCacheService tammTokenCacheService;

	public ChatbotTokenController(TammTokenCacheService tammTokenCacheService) {
		this.tammTokenCacheService = tammTokenCacheService;
	}

	@GetMapping(value = "/api/chatbot/host-token", produces = "application/json")
	public ResponseEntity<HostTokenResponse> getHostToken() {
		String accessToken = tammTokenCacheService.getAccessToken();

		return ResponseEntity.ok()
			// Rule 03: never let this response be cached by the browser or an
			// intermediate proxy - every caller must get the current cached token.
			.header(HttpHeaders.CACHE_CONTROL, "no-store")
			.header(HttpHeaders.PRAGMA, "no-cache")
			.body(new HostTokenResponse(accessToken));
	}
}
