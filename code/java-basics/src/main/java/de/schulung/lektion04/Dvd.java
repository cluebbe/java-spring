package de.schulung.lektion04;

public class Dvd extends Medium implements Ausleihbar {

    private final int laufzeitMinuten;

    public Dvd(String titel, int jahr, int laufzeitMinuten) {
        super(titel, jahr);
        this.laufzeitMinuten = laufzeitMinuten;
    }

    @Override
    public String beschreibung() {
        return getTitel() + " (" + getErscheinungsjahr() + ", " + laufzeitMinuten + " min)";
    }

    @Override
    public int leihfristTage() {
        return 7;
    }

    /** Überschreibt die Default-Methode des Interfaces. */
    @Override
    public double gebuehrProTagVerspaetung() {
        return 1.00;
    }
}
