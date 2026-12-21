package de.schulung.lektion05;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.function.Predicate;

/**
 * Lektion 5, Aufgabe 2 – eigene generische Klasse.
 *
 * @param <T> Typ der Elemente im Regal
 */
public class Regal<T> {

    private final List<T> faecher = new ArrayList<>();
    private final int kapazitaet;

    public Regal(int kapazitaet) {
        this.kapazitaet = kapazitaet;
    }

    public boolean einstellen(T element) {
        if (faecher.size() >= kapazitaet) {
            return false;
        }
        return faecher.add(element);
    }

    public Optional<T> findeErstes(Predicate<? super T> bedingung) {
        for (T t : faecher) {
            if (bedingung.test(t)) {
                return Optional.of(t);
            }
        }
        return Optional.empty();
    }

    public List<T> inhalt() {
        return Collections.unmodifiableList(faecher);
    }

    public int belegt() {
        return faecher.size();
    }

    /** Generische Methode mit Bounded Type: funktioniert für jede Liste von Zahlen. */
    public static double summe(List<? extends Number> zahlen) {
        double s = 0;
        for (Number n : zahlen) {
            s += n.doubleValue();
        }
        return s;
    }

    public static void main(String[] args) {
        Regal<Buch> itRegal = new Regal<>(3);
        for (Buch b : Beispieldaten.buecher()) {
            if (b.genre() == Genre.IT) {
                boolean ok = itRegal.einstellen(b);
                System.out.println((ok ? "eingestellt: " : "VOLL, nicht eingestellt: ") + b.titel());
            }
        }
        // itRegal.einstellen("ein String");  // Compilerfehler -> Typsicherheit!

        System.out.println(itRegal.findeErstes(b -> b.autor().contains("Bloch"))
                .map(Buch::titel)
                .orElse("nicht gefunden"));

        Regal<Integer> zahlen = new Regal<>(10);
        zahlen.einstellen(4);
        zahlen.einstellen(2);
        System.out.println("Summe: " + summe(zahlen.inhalt()));
    }
}
