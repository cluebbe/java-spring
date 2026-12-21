package de.schulung.lektion04;

/**
 * Zeitschriften sind ein Medium, aber NICHT ausleihbar (nur Präsenzbestand).
 */
public class Zeitschrift extends Medium {

    private final int ausgabe;

    public Zeitschrift(String titel, int jahr, int ausgabe) {
        super(titel, jahr);
        this.ausgabe = ausgabe;
    }

    @Override
    public String beschreibung() {
        return getTitel() + " Ausgabe " + ausgabe + "/" + getErscheinungsjahr();
    }
}
