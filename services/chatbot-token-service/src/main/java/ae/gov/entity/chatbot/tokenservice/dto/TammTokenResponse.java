package ae.gov.entity.chatbot.tokenservice.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/** Shape of TAMM's {@code POST .../token} response. */
@JsonIgnoreProperties(ignoreUnknown = true)
public record TammTokenResponse(
	String access_token,
	String token_type,
	long expires_in,
	String scope
) {
}
