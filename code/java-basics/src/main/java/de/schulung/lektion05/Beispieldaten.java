package de.schulung.lektion05;

import java.util.List;

public final class Beispieldaten {

    private Beispieldaten() {
    }

    public static List<Buch> buecher() {
        return List.of(
                new Buch("978-0132350884", "Clean Code", "Robert C. Martin", 2008, Genre.IT, 39.90),
                new Buch("978-0134685991", "Effective Java", "Joshua Bloch", 2018, Genre.IT, 44.50),
                new Buch("978-1617298752", "Spring in Action", "Craig Walls", 2022, Genre.IT, 49.99),
                new Buch("978-3257228007", "Der Vorleser", "Bernhard Schlink", 1995, Genre.ROMAN, 12.00),
                new Buch("978-3462050318", "Die Vermessung der Welt", "Daniel Kehlmann", 2005, Genre.ROMAN, 11.00),
                new Buch("978-3596905102", "Der Prozess", "Franz Kafka", 1925, Genre.ROMAN, 8.00),
                new Buch("978-3442314034", "Sapiens", "Yuval Noah Harari", 2011, Genre.SACHBUCH, 26.00),
                new Buch("978-3426281550", "Der Schwarm", "Frank Schätzing", 2004, Genre.KRIMI, 14.99),
                new Buch("978-3551551672", "Harry Potter", "J. K. Rowling", 1997, Genre.KINDERBUCH, 15.00),
                new Buch("978-0201633610", "Design Patterns", "Erich Gamma", 1994, Genre.IT, 54.95)
        );
    }
}
