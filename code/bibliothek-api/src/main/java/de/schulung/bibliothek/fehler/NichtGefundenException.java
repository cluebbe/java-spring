package de.schulung.bibliothek.fehler;

/** Fachlicher Fehler: Ressource existiert nicht -> HTTP 404. */
public class NichtGefundenException extends RuntimeException {

    public NichtGefundenException(String message) {
        super(message);
    }
}
