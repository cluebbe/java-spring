package de.schulung.bibliothek.fehler;

/** Fachlicher Fehler: Aktion widerspricht dem aktuellen Zustand -> HTTP 409. */
public class KonfliktException extends RuntimeException {

    public KonfliktException(String message) {
        super(message);
    }
}
