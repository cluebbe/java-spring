package de.schulung.lektion03;

/**
 * Lektion 3, Aufgabe 1 – statische Methoden und Überladung.
 */
public final class Rechner {

    /** Zählt alle Aufrufe über alle Methoden hinweg (Klassenvariable). */
    private static int aufrufe = 0;

    private Rechner() {
        // Utility-Klasse: keine Instanzen
    }

    public static int summe(int a, int b) {
        aufrufe++;
        return a + b;
    }

    public static int summe(int a, int b, int c) {
        aufrufe++;
        return a + b + c;
    }

    public static double summe(double a, double b) {
        aufrufe++;
        return a + b;
    }

    /** Varargs: beliebig viele Werte. */
    public static int summe(int... werte) {
        aufrufe++;
        int ergebnis = 0;
        for (int w : werte) {
            ergebnis += w;
        }
        return ergebnis;
    }

    public static int getAufrufe() {
        return aufrufe;
    }

    public static void main(String[] args) {
        System.out.println(summe(1, 2));            // int,int
        System.out.println(summe(1, 2, 3));         // int,int,int
        System.out.println(summe(1.5, 2.5));        // double,double
        System.out.println(summe(1, 2, 3, 4, 5));   // varargs
        System.out.println("Aufrufe: " + Rechner.getAufrufe());
    }
}
