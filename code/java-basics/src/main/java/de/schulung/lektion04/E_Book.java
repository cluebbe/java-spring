package de.schulung.lektion04;

/**
 * Aufgabe 3 (Bonus) – Subklasse einer Subklasse; super-Aufruf einer überschriebenen Methode.
 */
public class E_Book extends Buch {

    private final double dateigroesseMb;

    public E_Book(String titel, int jahr, String autor, int seiten, double dateigroesseMb) {
        super(titel, jahr, autor, seiten);
        this.dateigroesseMb = dateigroesseMb;
    }

    @Override
    public String beschreibung() {
        return super.beschreibung() + " [E-Book, " + dateigroesseMb + " MB]";
    }

    @Override
    public int leihfristTage() {
        return 14;
    }

    @Override
    public double gebuehrProTagVerspaetung() {
        return 0.0;   // E-Books laufen automatisch ab
    }
}
