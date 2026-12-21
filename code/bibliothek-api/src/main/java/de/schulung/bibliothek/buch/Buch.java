package de.schulung.bibliothek.buch;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

/**
 * Lektion 9 – JPA-Entität. Hibernate erzeugt daraus die Tabelle BUCH.
 */
@Entity
public class Buch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String isbn;

    @Column(nullable = false)
    private String titel;

    @Column(nullable = false)
    private String autor;

    private int erscheinungsjahr;

    @Enumerated(EnumType.STRING)   // als Text speichern, nicht als Ordinalzahl!
    @Column(nullable = false, length = 20)
    private Genre genre;

    /** JPA verlangt einen parameterlosen Konstruktor (darf protected sein). */
    protected Buch() {
    }

    public Buch(String isbn, String titel, String autor, int erscheinungsjahr, Genre genre) {
        this.isbn = isbn;
        this.titel = titel;
        this.autor = autor;
        this.erscheinungsjahr = erscheinungsjahr;
        this.genre = genre;
    }

    public Long getId() {
        return id;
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

    public void setAutor(String autor) {
        this.autor = autor;
    }

    public int getErscheinungsjahr() {
        return erscheinungsjahr;
    }

    public void setErscheinungsjahr(int erscheinungsjahr) {
        this.erscheinungsjahr = erscheinungsjahr;
    }

    public Genre getGenre() {
        return genre;
    }

    public void setGenre(Genre genre) {
        this.genre = genre;
    }

    @Override
    public String toString() {
        return "Buch{id=" + id + ", isbn='" + isbn + "', titel='" + titel + "'}";
    }
}
