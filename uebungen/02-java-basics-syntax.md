# Lektion 2 – Java Basics: Sprachmerkmale und Grundsyntax

**Tag 1 · Vormittag · ca. 40 Minuten Übungszeit**

> **Im Kurs:** Aufgabe 1 und 2
>
> **Optional, zum Nacharbeiten:** Aufgabe 3

## Lernziele

- Sie wissen, wie Java-Code von der `.java`-Datei bis zur Ausführung in der JVM kommt.
- Sie kennen die primitiven Datentypen und den Unterschied zu Objekten.
- Sie schreiben eine eigene Klasse mit Kapselung (Access Modifier, Getter, Konstruktor).

---

## Aufgabe 1 – Datentypen erkunden

Erstellen Sie die Klasse `de.schulung.lektion02.Datentypen` mit einer `main`-Methode.

1. Deklarieren Sie je eine Variable jedes primitiven Typs (`byte`, `short`, `int`, `long`, `float`, `double`, `char`, `boolean`) und geben Sie sie aus.
2. Was passiert bei `Integer.MAX_VALUE + 1`? Geben Sie das Ergebnis aus und erklären Sie es.
3. Was ergeben `7 / 2` und `7 / 2.0`? Warum?
4. Vergleichen Sie `Integer a = 127, b = 127` mit `==` und danach `Integer c = 1000, d = 1000`. Erklären Sie den Unterschied. Was ist die richtige Art, Objekte zu vergleichen?
5. Vergleichen Sie zwei Strings mit `==` und mit `equals`.

## Aufgabe 2 – Eine eigene Klasse `Buch`

Erstellen Sie `de.schulung.lektion02.Buch` mit:

- privaten Feldern `isbn` (nicht änderbar → `final`), `titel`, `autor`, `seiten`
- einem Konstruktor, der alle Felder setzt und bei `seiten <= 0` eine `IllegalArgumentException` wirft
- Gettern für alle Felder, einem Setter nur für `titel`
- einer **package-private** Methode `istDick()` (mehr als 500 Seiten)
- einer sinnvollen `toString()`-Methode

Schreiben Sie eine Klasse `BuchDemo`, die drei Bücher anlegt, ausgibt, einen Titel ändert und den Fehlerfall (0 Seiten) mit `try/catch` abfängt. Formatieren Sie eine Zeile mit `System.out.printf`.

## Aufgabe 3 – Verständnisfragen · optional

- a) Was bedeutet „Write once, run anywhere“? Welche Rolle spielen Bytecode und JVM?
- b) Was ist der Unterschied zwischen JDK und JRE?
- c) Warum muss eine öffentliche Klasse `Buch` in der Datei `Buch.java` stehen?
- d) Ordnen Sie die Sichtbarkeit von `private`, (package-private), `protected`, `public` von „am engsten“ nach „am weitesten“.

## Bonus

Kompilieren und starten Sie `BuchDemo` **ohne IDE** mit `javac` und `java`. Schauen Sie sich mit `javap -c` den erzeugten Bytecode einer Methode an.

---

# Lösungen

Code: [`code/java-basics/src/main/java/de/schulung/lektion02`](../code/java-basics/src/main/java/de/schulung/lektion02)

### Lösung Aufgabe 1 (Auszug, vollständig in `Datentypen.java`)

```java
int max = Integer.MAX_VALUE;
System.out.println("MAX_VALUE + 1 = " + (max + 1));   // -2147483648

System.out.println(7 / 2);     // 3   -> Ganzzahldivision, Rest wird abgeschnitten
System.out.println(7 / 2.0);   // 3.5 -> ein Operand double => Gleitkommadivision

Integer a = 127, b = 127;
Integer c = 1000, d = 1000;
System.out.println(a == b);       // true  (Werte -128..127 werden gecacht)
System.out.println(c == d);       // false (zwei verschiedene Objekte)
System.out.println(c.equals(d));  // true  -> Objekte IMMER mit equals vergleichen
```

- **Überlauf:** `int` hat 32 Bit im Zweierkomplement. Nach dem größten Wert kommt der kleinste. Java wirft dabei **keinen** Fehler. Abhilfe: `long`, `Math.addExact(...)` (wirft eine Exception) oder `BigInteger`.
- `==` vergleicht bei Objekten die **Referenz** (dasselbe Objekt?), `equals` den **Inhalt**.

### Lösung Aufgabe 2

```java
public class Buch {
    private final String isbn;
    private String titel;
    private String autor;
    private int seiten;

    public Buch(String isbn, String titel, String autor, int seiten) {
        if (seiten <= 0) {
            throw new IllegalArgumentException("Seitenzahl muss positiv sein: " + seiten);
        }
        this.isbn = isbn;
        this.titel = titel;
        this.autor = autor;
        this.seiten = seiten;
    }

    public String getIsbn()  { return isbn; }
    public String getTitel() { return titel; }
    public void setTitel(String titel) { this.titel = titel; }
    public String getAutor() { return autor; }
    public int getSeiten()   { return seiten; }

    boolean istDick() { return seiten > 500; }   // package-private

    @Override
    public String toString() {
        return "Buch[" + isbn + ", \"" + titel + "\" von " + autor + ", " + seiten + " S.]";
    }
}
```

`BuchDemo` (aus `BuchDemo.java`, ohne Paketzeile und Kommentar):

```java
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
```

Ausgabe:

```
Buch[978-3-16-148410-0, "Clean Code" von Robert C. Martin, 464 S.]
Buch[978-0-13-468599-1, "Effective Java" von Joshua Bloch, 412 S.]
Buch[978-1-61729-875-7, "Spring in Action" von Craig Walls, 520 S.]
Nach Umbenennung: Clean Code (2. Auflage)
Spring in Action            520 Seiten, dick? true
Fehler abgefangen: Seitenzahl muss positiv sein: 0
```

- `System.out.println(b1)` ruft automatisch `toString()` auf.
- `BuchDemo` darf `istDick()` aufrufen, weil beide Klassen im selben Paket liegen. Aus einem anderen Paket ginge das nicht.
- `printf`: `%-25s` = Text linksbündig auf 25 Zeichen, `%5d` = Ganzzahl rechtsbündig auf 5 Stellen, `%b` = boolean, `%n` = Zeilenumbruch.
- Der Konstruktor wirft die Exception, bevor ein Objekt entsteht. Das „leere Buch“ existiert also nie.

### Lösung Aufgabe 3

- a) `javac` übersetzt Quellcode in plattformunabhängigen **Bytecode** (`.class`). Auf jedem System mit passender **JVM** läuft dieser Bytecode. Die JVM interpretiert ihn bzw. übersetzt ihn per JIT in Maschinencode.
- b) **JDK** = Entwicklungswerkzeuge (javac, javap, jshell …) + Laufzeit. **JRE** = nur Laufzeit. Seit Java 11 gibt es kein separates JRE mehr, Laufzeitumgebungen erzeugt man z. B. mit `jlink`.
- c) Konvention des Compilers: Pro Datei gibt es höchstens eine `public` Top-Level-Klasse, und ihr Name muss dem Dateinamen entsprechen.
- d) `private` < package-private (kein Modifier) < `protected` (Paket + Subklassen) < `public`.

### Lösung Bonus

```bash
cd code/java-basics/src/main/java
javac -d /tmp/out de/schulung/lektion02/*.java
java -cp /tmp/out de.schulung.lektion02.BuchDemo
javap -c -cp /tmp/out de.schulung.lektion02.Buch
```
