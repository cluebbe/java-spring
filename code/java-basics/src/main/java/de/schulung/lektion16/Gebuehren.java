package de.schulung.lektion16;

import java.util.List;

/**
 * Lektion 16 – AUSGANGSCODE für die Refactoring-Übung. Bitte NICHT als Vorbild nehmen!
 *
 * Berechnet Verspätungsgebühren für eine Liste von Ausleihen.
 * Jeder String hat das Format "TYP;TAGE_ZU_SPAET;MITGLIED_PREMIUM" z.B. "B;3;false".
 */
public class Gebuehren {

    public double calc(List<String> l) {
        double r = 0;
        for (int i = 0; i < l.size(); i++) {
            String[] p = l.get(i).split(";");
            int d = Integer.parseInt(p[1]);
            if (p[0].equals("B")) {
                if (d > 0) {
                    double x = d * 0.5;
                    if (x > 10) x = 10;
                    if (p[2].equals("true")) x = x * 0.5;
                    r = r + x;
                }
            } else if (p[0].equals("D")) {
                if (d > 0) {
                    double x = d * 1.0;
                    if (x > 10) x = 10;
                    if (p[2].equals("true")) x = x * 0.5;
                    r = r + x;
                }
            } else if (p[0].equals("E")) {
                // E-Books kosten nichts
            } else {
                System.out.println("Fehler!!");
            }
        }
        return r;
    }
}
