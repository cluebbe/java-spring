package de.schulung.lektion15;

import java.util.List;

/**
 * Lektion 15 – AUSGANGSCODE für die Debugging-Übung. Enthält absichtlich DREI Fehler.
 * Finden Sie sie mit dem Debugger (Breakpoints, Step Over/Into, Variables, Watches).
 *
 * Erwartete Ausgabe für [1.0, 2.0, 3.0, 4.0]:
 *   Durchschnitt: 2.50, Beste: 1.0, Bestanden: 4
 */
public class NotenStatistik {

    public static double durchschnitt(List<Double> noten) {
        double summe = 0;
        for (int i = 1; i < noten.size(); i++) {      // Fehler 1
            summe += noten.get(i);
        }
        return summe / noten.size();
    }

    public static double beste(List<Double> noten) {
        double beste = 0;                             // Fehler 2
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
            if (n < 4.0) {                            // Fehler 3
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
