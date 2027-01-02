# Lektion 5 – Java Collections und Streams

**Tag 2 · Vormittag · ca. 60 Minuten Übungszeit**

> **Im Kurs:** Aufgabe 1 (Nr. 2–5), Aufgabe 3 (a–e)
>
> **Optional, zum Nacharbeiten:** Aufgabe 1 (Nr. 1 und 6), Aufgabe 2, Aufgabe 3 (f–h)

## Lernziele

- Sie wählen die passende Collection (`List`, `Set`, `Map`) und Implementierung.
- Sie verstehen Generics und schreiben eine eigene generische Klasse.
- Sie lösen typische Datenaufgaben mit der Stream-API (`filter`, `map`, `collect`, `groupingBy` …).

## Vorbereitung

Kopieren Sie `Genre.java`, `Buch.java` (ein **Record**) und `Beispieldaten.java` aus
[`code/java-basics/.../lektion05`](../code/java-basics/src/main/java/de/schulung/lektion05) in Ihr Projekt. `Beispieldaten.buecher()` liefert 10 Bücher.

```java
public record Buch(String isbn, String titel, String autor, int jahr, Genre genre, double preis) { }
```

---

## Aufgabe 1 – List, Set, Map

1. Legen Sie eine `ArrayList<String>` „Wunschliste“ an. Fügen Sie Titel hinzu (auch ein Duplikat), fügen Sie an Index 0 ein, lesen Sie per Index, entfernen Sie per Wert.
2. Sammeln Sie alle Autoren in einem `HashSet`. Wie viele sind es? Geben Sie sie danach sortiert über ein `TreeSet` aus.
3. Bauen Sie eine `Map<String, Buch>` von ISBN auf Buch. Suchen Sie ein Buch per ISBN. Was liefert `get` für eine unbekannte ISBN?
4. Zählen Sie Bücher pro Genre in einer `Map<Genre, Integer>` mit `merge`.
5. Sortieren Sie eine Kopie der Liste absteigend nach Erscheinungsjahr (`Comparator.comparing(...).reversed()`).
6. Was passiert bei `List.of("a").add("b")`?

## Aufgabe 2 – Generics: eine Klasse `Regal<T>` · optional

- Konstruktor mit Kapazität. `boolean einstellen(T element)` gibt `false` zurück, wenn das Regal voll ist.
- `Optional<T> findeErstes(Predicate<? super T> bedingung)`
- `List<T> inhalt()` liefert eine **unveränderliche** Sicht.
- Statische Methode `double summe(List<? extends Number> zahlen)`.
- Testen Sie mit `Regal<Buch>` (Kapazität 3, nur IT-Bücher) und `Regal<Integer>`. Was passiert bei `itRegal.einstellen("Text")`?

## Aufgabe 3 – Streams

Implementieren Sie jede Teilaufgabe als statische Methode in `StreamsDemo`:

- a) Titel aller IT-Bücher, alphabetisch sortiert → `List<String>`
- b) Durchschnittspreis aller Bücher, die nach 2000 erschienen sind → `double`
- c) das teuerste Buch → `Optional<Buch>`
- d) Titel gruppiert nach Genre → `Map<Genre, List<String>>`
- e) Anzahl pro Genre → `Map<Genre, Long>`
- f) alle Autoren ohne Duplikate, sortiert, als ein String `"[A, B, C]"`
- g) Gibt es ein Buch, das vor 1950 erschienen ist? → `boolean`
- h) Aufteilung in günstig (< 20 €) und teuer → `Map<Boolean, List<String>>`

## Bonus

1. Min, Max und Summe der Preise mit **einem** Stream-Durchlauf ermitteln (`summaryStatistics`).
2. Zeigen Sie mit `peek(...)` und `findFirst()`, dass Streams *lazy* arbeiten.
3. Warum sollte man in `forEach` keine externe Liste befüllen, sondern `collect`/`toList()` verwenden?

---

# Lösungen

Code: [`code/java-basics/src/main/java/de/schulung/lektion05`](../code/java-basics/src/main/java/de/schulung/lektion05)

<details>
<summary><strong>Lösung Vorbereitung</strong></summary>

`code/java-basics/src/main/java/de/schulung/lektion05/Genre.java`:

```java
package de.schulung.lektion05;

public enum Genre {
    ROMAN, SACHBUCH, IT, KRIMI, KINDERBUCH
}
```

`code/java-basics/src/main/java/de/schulung/lektion05/Buch.java`:

```java
package de.schulung.lektion05;

/**
 * Lektion 5 – Record: unveränderlicher Datenträger mit equals/hashCode/toString gratis.
 */
public record Buch(String isbn, String titel, String autor, int jahr, Genre genre, double preis) {

    /** Kompakter Konstruktor für Validierung. */
    public Buch {
        if (preis < 0) {
            throw new IllegalArgumentException("Preis darf nicht negativ sein");
        }
    }
}
```

`code/java-basics/src/main/java/de/schulung/lektion05/Beispieldaten.java`:

```java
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
```

- Ein **Record** erzeugt automatisch Konstruktor, Zugriffsmethoden (`titel()`, nicht `getTitel()`), `equals`, `hashCode` und `toString`. Alle Felder sind `final`.
- Im **kompakten Konstruktor** `public Buch { … }` steht nur die Prüfung. Die Zuweisung der Felder macht Java selbst.
- `List.of(...)` liefert eine unveränderliche Liste.

</details>

<details>
<summary><strong>Lösung Aufgabe 1</strong></summary>

`code/java-basics/src/main/java/de/schulung/lektion05/CollectionsDemo.java`:

```java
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
```

Ausgabe:

```
Liste: [Refactoring, Clean Code, Effective Java, Clean Code], Größe 4
Element 1: Clean Code
Nach remove: [Refactoring, Effective Java, Clean Code]
Anzahl Autoren (HashSet): 10
Sortiert (TreeSet): [Bernhard Schlink, Craig Walls, Daniel Kehlmann, Erich Gamma, Frank Schätzing, Franz Kafka, J. K. Rowling, Joshua Bloch, Robert C. Martin, Yuval Noah Harari]
Lookup: Effective Java
Unbekannt: null
Pro Genre: {ROMAN=3, SACHBUCH=1, IT=4, KRIMI=1, KINDERBUCH=1}
  ROMAN = 3
  SACHBUCH = 1
  IT = 4
  KRIMI = 1
  KINDERBUCH = 1
Neuestes Buch: Spring in Action
List.of(...) ist unveränderlich!
```

1. **`ArrayList`:** `add(0, …)` fügt vorne ein und schiebt den Rest nach hinten. `get(1)` liest per Index (ab 0). `remove("Clean Code")` entfernt nur das **erste** Vorkommen, das Duplikat bleibt.
2. **`HashSet`:** 10 Autoren, jeder kommt nur einmal vor. Die Reihenfolge im `HashSet` ist nicht festgelegt. `new TreeSet<>(autoren)` sortiert nach der natürlichen Ordnung, bei Strings alphabetisch.
3. **`Map`:** `get` mit unbekanntem Schlüssel liefert `null`. Wer danach `.titel()` aufruft, bekommt eine `NullPointerException`. Besser: `getOrDefault(isbn, ersatz)`, `containsKey` oder `Optional.ofNullable(map.get(isbn))`.
4. **`merge(b.genre(), 1, Integer::sum)`:** Ist der Schlüssel neu, wird 1 eingetragen. Sonst werden alter Wert und 1 mit `Integer::sum` addiert. Die `TreeMap` sortiert nach der Reihenfolge im Enum (`ROMAN`, `SACHBUCH`, `IT` …), nicht alphabetisch.
5. **Sortieren:** `new ArrayList<>(…)` erstellt eine veränderliche **Kopie**, die Liste aus `Beispieldaten` ist unveränderlich. `Comparator.comparing(Buch::jahr).reversed()` sortiert absteigend, das neueste Buch steht vorne. `getFirst()` gibt es seit Java 21.
6. **`List.of("a").add("b")`** wirft eine `UnsupportedOperationException`. `List.of` ist unveränderlich. Der Compiler merkt das nicht, weil `add` zum Interface `List` gehört.

**Faustregel:** `ArrayList` (Standardliste), `HashSet`/`HashMap` (schnell, ungeordnet), `TreeSet`/`TreeMap` (sortiert), `LinkedHashMap` (Einfügereihenfolge).

</details>

<details>
<summary><strong>Lösung Aufgabe 2</strong></summary>

`code/java-basics/src/main/java/de/schulung/lektion05/Regal.java`:

```java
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
```

Ausgabe:

```
eingestellt: Clean Code
eingestellt: Effective Java
eingestellt: Spring in Action
VOLL, nicht eingestellt: Design Patterns
Effective Java
Summe: 6.0
```

- Das Regal hat Platz für 3 Bücher. Das vierte IT-Buch („Design Patterns“) passt nicht mehr, `einstellen` liefert `false`.
- `Predicate<? super T>`: Bei einem `Regal<Buch>` darf die Bedingung auch für eine Oberklasse von `Buch` geschrieben sein, etwa ein `Predicate<Object>`.
- `Collections.unmodifiableList(...)` ist eine **Sicht** auf die interne Liste: Wer `inhalt().add(…)` aufruft, bekommt eine `UnsupportedOperationException`. Das Regal selbst kann weiter einstellen.
- `List<? extends Number>` nimmt eine `List<Integer>` ebenso wie eine `List<Double>`. Mit `List<Number>` ginge das nicht, denn eine `List<Integer>` ist **keine** `List<Number>`.
- `itRegal.einstellen("Text")` → **Compilerfehler**:

  ```
  error: incompatible types: String cannot be converted to Buch
  ```

  Das ist die Typsicherheit der Generics: Der Fehler fällt beim Übersetzen auf, nicht erst zur Laufzeit.

</details>

<details>
<summary><strong>Lösung Aufgabe 3</strong></summary>

`code/java-basics/src/main/java/de/schulung/lektion05/StreamsDemo.java`:

```java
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
```

Ausgabe:

```
a) [Clean Code, Design Patterns, Effective Java, Spring in Action]
b) 31,06 EUR
c) Design Patterns
d) {ROMAN=[Der Vorleser, Die Vermessung der Welt, Der Prozess], SACHBUCH=[Sapiens], IT=[Clean Code, Effective Java, Spring in Action, Design Patterns], KRIMI=[Der Schwarm], KINDERBUCH=[Harry Potter]}
e) {ROMAN=3, SACHBUCH=1, IT=4, KRIMI=1, KINDERBUCH=1}
f) [Bernhard Schlink, Craig Walls, Daniel Kehlmann, Erich Gamma, Frank Schätzing, Franz Kafka, J. K. Rowling, Joshua Bloch, Robert C. Martin, Yuval Noah Harari]
g) true
h) {false=[Clean Code, Effective Java, Spring in Action, Sapiens, Design Patterns], true=[Der Vorleser, Die Vermessung der Welt, Der Prozess, Der Schwarm, Harry Potter]}
Statistik: min 8,00, max 54,95, Summe 276,33
  prüfe Clean Code
  prüfe Effective Java
Erstes Buch > 40 EUR: Effective Java
```

- a) `filter` → `map` → `sorted` → `toList()`. `toList()` (seit Java 16) liefert eine unveränderliche Liste.
- b) `mapToDouble` erzeugt einen `DoubleStream` mit `average()`. Das Ergebnis ist ein `OptionalDouble`, weil eine leere Menge keinen Durchschnitt hat. `orElse(0.0)` liefert dann 0. Nach 2000 erschienen: 6 Bücher, Durchschnitt 31,06 €.
- c) `max` liefert ein `Optional<Buch>`, bei einer leeren Liste `Optional.empty()`.
- d) `groupingBy(Klassifikator, Map-Fabrik, nachgelagerter Collector)`: `TreeMap::new` sortiert die Genres, `mapping(Buch::titel, toList())` sammelt nur die Titel statt der ganzen Bücher.
- e) wie d), mit `counting()`, das Ergebnis ist `Long`.
- f) `distinct()` entfernt Duplikate, `joining(", ", "[", "]")` setzt Trennzeichen, Anfang und Ende.
- g) `anyMatch` bricht beim ersten Treffer ab („Der Prozess“, 1925).
- h) `partitioningBy` teilt in genau zwei Gruppen, `true` und `false`.

</details>

<details>
<summary><strong>Lösung Bonus</strong></summary>

1. **Ein Durchlauf:** `summaryStatistics()` berechnet Anzahl, Minimum, Maximum, Summe und Durchschnitt zusammen, siehe die Zeile „Statistik“ in der Ausgabe. Drei getrennte Streams für `min`, `max` und `sum` würden die Liste dreimal durchlaufen.
2. **Lazy:** `peek` zeigt nur „Clean Code“ und „Effective Java“. Ein Stream verarbeitet jedes Element einzeln durch die ganze Kette. `findFirst` bricht ab, sobald „Effective Java“ (44,50 €) den Filter passiert. Die restlichen acht Bücher werden nie angefasst. Ohne abschließende Operation wie `findFirst` oder `toList` läuft gar nichts.
3. **`forEach` mit externer Liste:**

   ```java
   List<String> titel = new ArrayList<>();
   buecher.stream().filter(b -> b.preis() < 20).forEach(b -> titel.add(b.titel()));  // schlecht

   List<String> titel = buecher.stream().filter(b -> b.preis() < 20).map(Buch::titel).toList();  // gut
   ```

   Der Seiteneffekt verändert Zustand außerhalb des Streams. Mit `parallelStream()` schreiben mehrere Threads gleichzeitig in eine nicht thread-sichere `ArrayList`: Elemente fehlen, oder es gibt eine Exception. `collect`/`toList()` ist deklarativ, kürzer und funktioniert auch parallel korrekt.

</details>
