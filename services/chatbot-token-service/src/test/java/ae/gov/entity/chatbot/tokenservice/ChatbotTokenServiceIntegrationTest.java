package ae.gov.entity.chatbot.tokenservice;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.atMost;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import ae.gov.entity.chatbot.tokenservice.client.TammTokenClient;
import ae.gov.entity.chatbot.tokenservice.dto.TammTokenResponse;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import reactor.core.publisher.Mono;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class ChatbotTokenServiceIntegrationTest {

	@Autowired
	private TestRestTemplate restTemplate;

	@MockBean
	private TammTokenClient tammTokenClient;

	@Test
	void hostTokenEndpoint_returnsCachedToken_withNoStoreHeaders_andNeverCallsTammPerRequest() {
		when(tammTokenClient.fetchToken())
			.thenReturn(Mono.just(new TammTokenResponse("mock-access-token", "Bearer", 86400, "chatbot:embed")));

		ResponseEntity<String> first = restTemplate.getForEntity("/api/chatbot/host-token", String.class);

		assertThat(first.getStatusCode()).isEqualTo(HttpStatus.OK);
		assertThat(first.getBody()).contains("mock-access-token");
		assertThat(first.getHeaders().getCacheControl()).isEqualTo("no-store");

		// Several more requests must be served from the in-memory cache, not by
		// calling TAMM again - this is the "one token for the entity, not per
		// visitor" rule.
		for (int i = 0; i < 3; i++) {
			restTemplate.getForEntity("/api/chatbot/host-token", String.class);
		}

		// One call from @PostConstruct warm-up, at most one more from this test's
		// first request racing it - never one per request.
		verify(tammTokenClient, atMost(2)).fetchToken();
	}

	@Test
	void hostTokenEndpoint_rejectsExtraMethods() {
		ResponseEntity<String> response = restTemplate.postForEntity("/api/chatbot/host-token", null, String.class);

		// POST is not mapped; Spring Security's denyAll() rejects it rather than
		// Spring MVC 405ing - either way, the point is it is never silently accepted.
		assertThat(response.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
	}

	@Test
	void hostTokenEndpoint_rateLimitsAfterCapacityIsExceeded() {
		when(tammTokenClient.fetchToken())
			.thenReturn(Mono.just(new TammTokenResponse("mock-access-token", "Bearer", 86400, "chatbot:embed")));

		// Test capacity is 5 (src/test/resources/application.yml); drive it past that.
		HttpStatus lastStatus = null;

		for (int i = 0; i < 8; i++) {
			lastStatus = (HttpStatus) restTemplate.getForEntity("/api/chatbot/host-token", String.class)
				.getStatusCode();
		}

		assertThat(lastStatus).isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
	}
}
