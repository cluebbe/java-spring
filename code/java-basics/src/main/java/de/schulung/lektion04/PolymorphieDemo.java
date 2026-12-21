package de.schulung.lektion04;

/**
 * Lektion 4 – Polymorphie: gleicher Aufruf, unterschiedliches Verhalten.
 */
public class PolymorphieDemo {

    public static void main(String[] args) {
        Medium[] bestand = {
                new Buch("Clean Code", 2008, "Robert C. Martin", 464),
                new Dvd("The Matrix", 1999, 136),
                new Zeitschrift("c't", 2026, 25),
                new E_Book("Effective Java", 2018, "Joshua Bloch", 412, 4.2)
        };

        for (Medium m : bestand) {
            System.out.println(m.kurzinfo());

            // Pattern Matching für instanceof (ab Java 16)
            if (m instanceof Ausleihbar a) {
                System.out.printf("   Leihfrist %d Tage, 3 Tage zu spät = %.2f EUR%n",
                        a.leihfristTage(), a.verspaetungsGebuehr(3));
            } else {
                System.out.println("   nur Präsenzbestand");
            }
        }

        // Medium m = new Medium("x", 2000);  // Compilerfehler: abstrakt!
    }
}
