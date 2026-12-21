package de.schulung.lektion05;

import java.util.Comparator;
import java.util.DoubleSummaryStatistics;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;
import java.util.stream.Collectors;

/**
 * Lektion 5, Aufgabe 3 – Stream-API: filter, map, collect und mehr.
 */
public class StreamsDemo {

    /** a) Titel aller IT-Bücher, alphabetisch sortiert. */
    static List<String> itTitelSortiert(List<Buch> buecher) {
        return buecher.stream()
                .filter(b -> b.genre() == Genre.IT)
                .map(Buch::titel)
                .sorted()
                .toList();
    }

    /** b) Durchschnittspreis aller Bücher nach 2000. */
    static double durchschnittspreisNach2000(List<Buch> buecher) {
        return buecher.stream()
                .filter(b -> b.jahr() > 2000)
                .mapToDouble(Buch::preis)
                .average()
                .orElse(0.0);
    }

    /** c) Teuerstes Buch. */
    static Optional<Buch> teuerstes(List<Buch> buecher) {
        return buecher.stream().max(Comparator.comparingDouble(Buch::preis));
    }

    /** d) Bücher gruppiert nach Genre (sortierte Map). */
    static Map<Genre, List<String>> titelNachGenre(List<Buch> buecher) {
        return buecher.stream()
                .collect(Collectors.groupingBy(Buch::genre, TreeMap::new,
                        Collectors.mapping(Buch::titel, Collectors.toList())));
    }

    /** e) Anzahl pro Genre. */
    static Map<Genre, Long> anzahlNachGenre(List<Buch> buecher) {
        return buecher.stream()
                .collect(Collectors.groupingBy(Buch::genre, TreeMap::new, Collectors.counting()));
    }

    /** f) Kommaseparierte Autorenliste ohne Duplikate. */
    static String autorenListe(List<Buch> buecher) {
        return buecher.stream()
                .map(Buch::autor)
                .distinct()
                .sorted()
                .collect(Collectors.joining(", ", "[", "]"));
    }

    /** g) Gibt es ein Buch vor 1950? */
    static boolean gibtEsKlassiker(List<Buch> buecher) {
        return buecher.stream().anyMatch(b -> b.jahr() < 1950);
    }

    /** h) Partitionierung: günstig (< 20 EUR) vs. teuer. */
    static Map<Boolean, List<String>> guenstigVsTeuer(List<Buch> buecher) {
        return buecher.stream()
                .collect(Collectors.partitioningBy(b -> b.preis() < 20,
                        Collectors.mapping(Buch::titel, Collectors.toList())));
    }

    public static void main(String[] args) {
        List<Buch> buecher = Beispieldaten.buecher();

        System.out.println("a) " + itTitelSortiert(buecher));
        System.out.printf("b) %.2f EUR%n", durchschnittspreisNach2000(buecher));
        System.out.println("c) " + teuerstes(buecher).map(Buch::titel).orElse("-"));
        System.out.println("d) " + titelNachGenre(buecher));
        System.out.println("e) " + anzahlNachGenre(buecher));
        System.out.println("f) " + autorenListe(buecher));
        System.out.println("g) " + gibtEsKlassiker(buecher));
        System.out.println("h) " + guenstigVsTeuer(buecher));

        DoubleSummaryStatistics stats = buecher.stream().mapToDouble(Buch::preis).summaryStatistics();
        System.out.printf("Statistik: min %.2f, max %.2f, Summe %.2f%n",
                stats.getMin(), stats.getMax(), stats.getSum());

        // Lazy Evaluation: peek zeigt, dass nur so viel verarbeitet wird wie nötig
        buecher.stream()
                .peek(b -> System.out.println("  prüfe " + b.titel()))
                .filter(b -> b.preis() > 40)
                .findFirst()
                .ifPresent(b -> System.out.println("Erstes Buch > 40 EUR: " + b.titel()));
    }
}
