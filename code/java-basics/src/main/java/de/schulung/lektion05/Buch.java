package de.schulung.lektion05;

/**
 * Lektion 5 – Record: unveränderlicher Datenträger mit equals/hashCode/toString gratis.
 */
public record Buch(String isbn, String titel, String autor, int jahr, Genre genre, double preis) {

    /** Kompakter Konstruktor für Validierung. */
    public Buch {
        if (preis < 0) {
            throw new IllegalArgumentException("Preis darf nicht negativ sein");
        }
    }
}
