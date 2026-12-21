package de.schulung.bibliothek.fehler;

import java.util.Map;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Lektion 11 – zentrale Fehlerbehandlung. Antwortformat: RFC 9457 "Problem Details".
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(NichtGefundenException.class)
    public ProblemDetail nichtGefunden(NichtGefundenException ex) {
        return problem(HttpStatus.NOT_FOUND, "Nicht gefunden", ex.getMessage());
    }

    @ExceptionHandler(KonfliktException.class)
    public ProblemDetail konflikt(KonfliktException ex) {
        log.info("Konflikt: {}", ex.getMessage());
        return problem(HttpStatus.CONFLICT, "Konflikt", ex.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail validierung(MethodArgumentNotValidException ex) {
        Map<String, String> felder = ex.getBindingResult().getFieldErrors().stream()
                .collect(Collectors.toMap(
                        fe -> fe.getField(),
                        fe -> String.valueOf(fe.getDefaultMessage()),
                        (a, b) -> a + "; " + b));
        ProblemDetail pd = problem(HttpStatus.BAD_REQUEST, "Ungültige Eingabe", "Bitte Felder prüfen");
        pd.setProperty("felder", felder);
        return pd;
    }

    private static ProblemDetail problem(HttpStatus status, String titel, String detail) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(status, detail);
        pd.setTitle(titel);
        return pd;
    }
}
