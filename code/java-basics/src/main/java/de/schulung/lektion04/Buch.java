package de.schulung.lektion04;

public class Buch extends Medium implements Ausleihbar {

    private final String autor;
    private final int seiten;

    public Buch(String titel, int jahr, String autor, int seiten) {
        super(titel, jahr);   // Konstruktor der Oberklasse zuerst
        this.autor = autor;
        this.seiten = seiten;
    }

    public String getAutor() {
        return autor;
    }

    public int getSeiten() {
        return seiten;
    }

    @Override
    public String beschreibung() {
        return getTitel() + " von " + autor + " (" + getErscheinungsjahr() + ", " + seiten + " S.)";
    }

    @Override
    public int leihfristTage() {
        return 28;
    }
}
