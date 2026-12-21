package de.schulung.lektion04;

/**
 * Lektion 4 – Interface: beschreibt eine Fähigkeit, nicht eine Abstammung.
 */
public interface Ausleihbar {

    /** Leihfrist in Tagen. */
    int leihfristTage();

    /** Default-Methode: Implementierung im Interface (ab Java 8). */
    default double gebuehrProTagVerspaetung() {
        return 0.50;
    }

    default double verspaetungsGebuehr(int tageZuSpaet) {
        if (tageZuSpaet <= 0) {
            return 0.0;
        }
        return tageZuSpaet * gebuehrProTagVerspaetung();
    }
}
