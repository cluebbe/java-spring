package de.schulung.lektion16;

import java.util.List;

/**
 * Lektion 16 – Lösung der Refactoring-Übung.
 *
 * Verbesserungen gegenüber {@link Gebuehren}:
 * - sprechende Namen statt l, r, p, d, x
 * - Konstanten statt Magic Numbers
 * - Duplikat (Buch/DVD-Zweig) entfernt, Preis kommt aus dem Enum
 * - kleine Methoden mit genau einer Aufgabe
 * - Fehler werden als Exception gemeldet statt per System.out verschluckt
 */
public class GebuehrenRechner {

    static final double HOECHSTGEBUEHR_PRO_MEDIUM = 10.00;
    static final double PREMIUM_RABATT = 0.5;

    public double gesamtGebuehr(List<Ausleihe> ausleihen) {
        return ausleihen.stream()
                .mapToDouble(this::gebuehr)
                .sum();
    }

    public double gesamtGebuehrAusAltformat(List<String> zeilen) {
        return gesamtGebuehr(zeilen.stream().map(Ausleihe::parse).toList());
    }

    double gebuehr(Ausleihe ausleihe) {
        if (ausleihe.tageZuSpaet() <= 0) {
            return 0.0;
        }
        double gebuehr = Math.min(
                ausleihe.tageZuSpaet() * ausleihe.typ().gebuehrProTag(),
                HOECHSTGEBUEHR_PRO_MEDIUM);
        return ausleihe.premiumMitglied() ? gebuehr * PREMIUM_RABATT : gebuehr;
    }
}
