package de.schulung.lektion05;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.TreeSet;

/**
 * Lektion 5, Aufgabe 1 – List, Set, Map.
 */
public class CollectionsDemo {

    public static void main(String[] args) {
        // --- List: geordnet, Duplikate erlaubt, Zugriff per Index
        List<String> wunschliste = new ArrayList<>();
        wunschliste.add("Clean Code");
        wunschliste.add("Effective Java");
        wunschliste.add("Clean Code");          // Duplikat ok
        wunschliste.add(0, "Refactoring");      // an Position 0 einfügen
        System.out.println("Liste: " + wunschliste + ", Größe " + wunschliste.size());
        System.out.println("Element 1: " + wunschliste.get(1));
        wunschliste.remove("Clean Code");       // entfernt das ERSTE Vorkommen
        System.out.println("Nach remove: " + wunschliste);

        // --- Set: keine Duplikate
        Set<String> autoren = new HashSet<>();
        for (Buch b : Beispieldaten.buecher()) {
            autoren.add(b.autor());
        }
        System.out.println("Anzahl Autoren (HashSet): " + autoren.size());
        Set<String> sortiert = new TreeSet<>(autoren);   // sortiert nach natürlicher Ordnung
        System.out.println("Sortiert (TreeSet): " + sortiert);

        // --- Map: Schlüssel -> Wert
        Map<String, Buch> nachIsbn = new HashMap<>();
        for (Buch b : Beispieldaten.buecher()) {
            nachIsbn.put(b.isbn(), b);
        }
        System.out.println("Lookup: " + nachIsbn.get("978-0134685991").titel());
        System.out.println("Unbekannt: " + nachIsbn.getOrDefault("000", null));

        // Zählen mit merge
        Map<Genre, Integer> anzahlProGenre = new TreeMap<>();
        for (Buch b : Beispieldaten.buecher()) {
            anzahlProGenre.merge(b.genre(), 1, Integer::sum);
        }
        System.out.println("Pro Genre: " + anzahlProGenre);

        for (Map.Entry<Genre, Integer> e : anzahlProGenre.entrySet()) {
            System.out.println("  " + e.getKey() + " = " + e.getValue());
        }

        // Sortieren mit Comparator
        List<Buch> kopie = new ArrayList<>(Beispieldaten.buecher());
        kopie.sort(Comparator.comparing(Buch::jahr).reversed());
        System.out.println("Neuestes Buch: " + kopie.getFirst().titel());

        // Unveränderliche Listen
        List<String> fix = List.of("a", "b");
        try {
            fix.add("c");
        } catch (UnsupportedOperationException e) {
            System.out.println("List.of(...) ist unveränderlich!");
        }
    }
}
