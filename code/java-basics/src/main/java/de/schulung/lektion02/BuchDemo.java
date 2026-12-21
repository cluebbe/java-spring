package de.schulung.lektion02;

/**
 * Lektion 2, Aufgabe 2 – Objekte erzeugen und ausgeben.
 */
public class BuchDemo {

    public static void main(String[] args) {
        Buch b1 = new Buch("978-3-16-148410-0", "Clean Code", "Robert C. Martin", 464);
        Buch b2 = new Buch("978-0-13-468599-1", "Effective Java", "Joshua Bloch", 412);
        Buch b3 = new Buch("978-1-61729-875-7", "Spring in Action", "Craig Walls", 520);

        System.out.println(b1);
        System.out.println(b2);
        System.out.println(b3);

        b1.setTitel("Clean Code (2. Auflage)");
        System.out.println("Nach Umbenennung: " + b1.getTitel());

        System.out.printf("%-25s %5d Seiten, dick? %b%n", b3.getTitel(), b3.getSeiten(), b3.istDick());

        try {
            new Buch("000", "Leeres Buch", "Niemand", 0);
        } catch (IllegalArgumentException e) {
            System.out.println("Fehler abgefangen: " + e.getMessage());
        }
    }
}
