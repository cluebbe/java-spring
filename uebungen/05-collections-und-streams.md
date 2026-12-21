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

Code: `CollectionsDemo.java`, `Regal.java`, `StreamsDemo.java` in [`lektion05`](../code/java-basics/src/main/java/de/schulung/lektion05)

### Lösung Aufgabe 1 (Auszug)

```java
Map<Genre, Integer> anzahlProGenre = new TreeMap<>();
for (Buch b : Beispieldaten.buecher()) {
    anzahlProGenre.merge(b.genre(), 1, Integer::sum);
}

List<Buch> kopie = new ArrayList<>(Beispieldaten.buecher());
kopie.sort(Comparator.comparing(Buch::jahr).reversed());
```

- `get` mit unbekanntem Schlüssel liefert `null`. Besser: `getOrDefault` oder `Optional.ofNullable(map.get(k))`.
- `List.of(...)` ist unveränderlich → `UnsupportedOperationException`.
- **Faustregel:** `ArrayList` (Standardliste), `HashSet`/`HashMap` (schnell, ungeordnet), `TreeSet`/`TreeMap` (sortiert), `LinkedHashMap` (Einfügereihenfolge).

### Lösung Aufgabe 2

```java
public class Regal<T> {
    private final List<T> faecher = new ArrayList<>();
    private final int kapazitaet;

    public Regal(int kapazitaet) { this.kapazitaet = kapazitaet; }

    public boolean einstellen(T element) {
        if (faecher.size() >= kapazitaet) return false;
        return faecher.add(element);
    }

    public Optional<T> findeErstes(Predicate<? super T> bedingung) {
        for (T t : faecher) if (bedingung.test(t)) return Optional.of(t);
        return Optional.empty();
    }

    public List<T> inhalt() { return Collections.unmodifiableList(faecher); }

    public static double summe(List<? extends Number> zahlen) {
        double s = 0;
        for (Number n : zahlen) s += n.doubleValue();
        return s;
    }
}
```

`itRegal.einstellen("Text")` → **Compilerfehler**. Genau das ist die Typsicherheit der Generics: Fehler fallen beim Übersetzen auf, nicht erst zur Laufzeit.

### Lösung Aufgabe 3

```java
// a
buecher.stream().filter(b -> b.genre() == Genre.IT).map(Buch::titel).sorted().toList();
// b
buecher.stream().filter(b -> b.jahr() > 2000).mapToDouble(Buch::preis).average().orElse(0.0);
// c
buecher.stream().max(Comparator.comparingDouble(Buch::preis));
// d
buecher.stream().collect(Collectors.groupingBy(Buch::genre, TreeMap::new,
        Collectors.mapping(Buch::titel, Collectors.toList())));
// e
buecher.stream().collect(Collectors.groupingBy(Buch::genre, TreeMap::new, Collectors.counting()));
// f
buecher.stream().map(Buch::autor).distinct().sorted().collect(Collectors.joining(", ", "[", "]"));
// g
buecher.stream().anyMatch(b -> b.jahr() < 1950);
// h
buecher.stream().collect(Collectors.partitioningBy(b -> b.preis() < 20,
        Collectors.mapping(Buch::titel, Collectors.toList())));
```

Erwartete Ausgabe (Auszug):

```
a) [Clean Code, Design Patterns, Effective Java, Spring in Action]
b) 31.06 EUR
c) Design Patterns
e) {ROMAN=3, SACHBUCH=1, IT=4, KRIMI=1, KINDERBUCH=1}
g) true
```

### Lösung Bonus

```java
DoubleSummaryStatistics stats = buecher.stream().mapToDouble(Buch::preis).summaryStatistics();
```

`peek` gibt nur „Clean Code“ und „Effective Java“ aus: `findFirst` bricht ab, sobald ein Treffer gefunden ist.

Seiteneffekte in `forEach` sind fehleranfällig (z. B. bei `parallelStream`) und schwerer zu lesen. `collect`/`toList()` ist deklarativ und thread-sicher.
