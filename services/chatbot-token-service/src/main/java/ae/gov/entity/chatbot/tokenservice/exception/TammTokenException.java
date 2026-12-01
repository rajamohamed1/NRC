package ae.gov.entity.chatbot.tokenservice.exception;

/**
 * Wraps any failure to obtain a token from TAMM (network error, timeout, non-2xx
 * response). The message carried on this exception is operator-facing only - it is
 * logged, never returned to a caller. See {@code GlobalExceptionHandler}.
 */
public class TammTokenException extends RuntimeException {

	public TammTokenException(String message) {
		super(message);
	}

	public TammTokenException(String message, Throwable cause) {
		super(message, cause);
	}
}
