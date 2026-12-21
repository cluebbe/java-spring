package de.schulung.lektion03;

/**
 * Lektion 3, Mini-Projekt – ein Medium der Bibliothek.
 */
public class Medium {

    private static int naechsteId = 1;

    private final int id;
    private final String titel;
    private boolean ausgeliehen;

    public Medium(String titel) {
        this.id = naechsteId++;
        this.titel = titel;
    }

    public int getId() {
        return id;
    }

    public String getTitel() {
        return titel;
    }

    public boolean istAusgeliehen() {
        return ausgeliehen;
    }

    public boolean ausleihen() {
        if (ausgeliehen) {
            return false;
        }
        ausgeliehen = true;
        return true;
    }

    public boolean zurueckgeben() {
        if (!ausgeliehen) {
            return false;
        }
        ausgeliehen = false;
        return true;
    }

    @Override
    public String toString() {
        return String.format("#%d %-30s %s", id, titel, ausgeliehen ? "[ausgeliehen]" : "[verfügbar]");
    }
}
