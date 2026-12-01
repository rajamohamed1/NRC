package ae.gov.entity.chatbot.tokenservice;

import ae.gov.entity.chatbot.tokenservice.config.ChatbotProperties;
import ae.gov.entity.chatbot.tokenservice.config.TammProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
@EnableConfigurationProperties({TammProperties.class, ChatbotProperties.class})
public class TokenServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(TokenServiceApplication.class, args);
	}
}
