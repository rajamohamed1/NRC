package ae.gov.entity.chatbot.tokenservice.config;

import java.time.Duration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.netty.http.client.HttpClient;

@Configuration
public class WebClientConfig {

	@Bean
	public WebClient tammWebClient(TammProperties tammProperties) {
		HttpClient httpClient = HttpClient.create()
			.responseTimeout(Duration.ofMillis(tammProperties.requestTimeoutMs()));

		return WebClient.builder()
			.clientConnector(new ReactorClientHttpConnector(httpClient))
			.build();
	}
}
