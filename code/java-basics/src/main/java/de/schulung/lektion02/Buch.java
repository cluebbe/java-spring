package de.schulung.lektion02;

/**
 * Lektion 2, Aufgabe 2 – eine einfache Klasse mit Kapselung.
 */
public class Buch {

    private final String isbn;     // unveränderlich nach Erzeugung
    private String titel;
    private String autor;
    private int seiten;

    public Buch(String isbn, String titel, String autor, int seiten) {
        if (seiten <= 0) {
            throw new IllegalArgumentException("Seitenzahl muss positiv sein: " + seiten);
        }
        this.isbn = isbn;
        this.titel = titel;
        this.autor = autor;
        this.seiten = seiten;
    }

    public String getIsbn() {
        return isbn;
    }

    public String getTitel() {
        return titel;
    }

    public void setTitel(String titel) {
        this.titel = titel;
    }

    public String getAutor() {
        return autor;
    }

    public int getSeiten() {
        return seiten;
    }

    /** Package-private: nur innerhalb von de.schulung.lektion02 sichtbar. */
    boolean istDick() {
        return seiten > 500;
    }

    @Override
    public String toString() {
        return "Buch[" + isbn + ", \"" + titel + "\" von " + autor + ", " + seiten + " S.]";
    }
}
