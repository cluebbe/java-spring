package de.schulung.lektion04;

/**
 * Lektion 4 – abstrakte Oberklasse aller Medien.
 * Kann nicht instanziiert werden; erzwingt beschreibung() in den Subklassen.
 */
public abstract class Medium {

    private final String titel;
    private final int erscheinungsjahr;

    protected Medium(String titel, int erscheinungsjahr) {
        this.titel = titel;
        this.erscheinungsjahr = erscheinungsjahr;
    }

    public String getTitel() {
        return titel;
    }

    public int getErscheinungsjahr() {
        return erscheinungsjahr;
    }

    /** Abstrakte Methode: jede Subklasse MUSS sie implementieren. */
    public abstract String beschreibung();

    /** Template Method: nutzt die abstrakte Methode. */
    public final String kurzinfo() {
        return "[" + getClass().getSimpleName() + "] " + beschreibung();
    }

    @Override
    public String toString() {
        return kurzinfo();
    }
}
