package de.schulung.lektion15;

import java.util.List;

/**
 * Lektion 15 – Lösung: korrigierte Version der {@link NotenStatistik}.
 * (Ohne Logging-Abhängigkeit; das Logging-Beispiel steht im Spring-Projekt.)
 */
public final class NotenStatistikKorrigiert {

    private NotenStatistikKorrigiert() {
    }

    public static double durchschnitt(List<Double> noten) {
        if (noten.isEmpty()) {
            throw new IllegalArgumentException("Keine Noten vorhanden");
        }
        double summe = 0;
        for (int i = 0; i < noten.size(); i++) {      // Fix 1: Index beginnt bei 0
            summe += noten.get(i);
        }
        return summe / noten.size();
    }

    public static double beste(List<Double> noten) {
        double beste = Double.MAX_VALUE;              // Fix 2: Startwert darf nicht kleiner als alle Noten sein
        for (double n : noten) {
            if (n < beste) {
                beste = n;
            }
        }
        return beste;
    }

    public static int bestanden(List<Double> noten) {
        int anzahl = 0;
        for (double n : noten) {
            if (n <= 4.0) {                           // Fix 3: 4.0 ist bestanden (Grenzwert!)
                anzahl++;
            }
        }
        return anzahl;
    }

    public static void main(String[] args) {
        List<Double> noten = List.of(1.0, 2.0, 3.0, 4.0);
        System.out.printf("Durchschnitt: %.2f, Beste: %.1f, Bestanden: %d%n",
                durchschnitt(noten), beste(noten), bestanden(noten));
    }
}
