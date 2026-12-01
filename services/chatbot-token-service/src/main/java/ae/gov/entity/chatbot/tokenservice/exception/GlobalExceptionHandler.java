package ae.gov.entity.chatbot.tokenservice.exception;

import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Every error response from this service is a generic, no-detail body - the browser
 * (and anyone inspecting network traffic) never sees why a TAMM call failed, only
 * that it did. Real detail goes to the server log only, already stripped of secrets
 * by {@code TammTokenClient}.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

	private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

	@ExceptionHandler(TammTokenException.class)
	public ResponseEntity<Map<String, String>> handleTammTokenException(TammTokenException e) {
		log.error("Token request failed: {}", e.getMessage());

		return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
			.header(HttpHeaders.CACHE_CONTROL, "no-store")
			.body(Map.of("error", "token_unavailable"));
	}

	@ExceptionHandler(HttpRequestMethodNotSupportedException.class)
	public ResponseEntity<Map<String, String>> handleMethodNotAllowed(HttpRequestMethodNotSupportedException e) {
		return ResponseEntity.status(HttpStatus.METHOD_NOT_ALLOWED)
			.header(HttpHeaders.CACHE_CONTROL, "no-store")
			.body(Map.of("error", "method_not_allowed"));
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<Map<String, String>> handleUnexpected(Exception e) {
		log.error("Unexpected error handling a token request", e);

		return ResponseEntity.internalServerError()
			.header(HttpHeaders.CACHE_CONTROL, "no-store")
			.body(Map.of("error", "internal_error"));
	}
}
