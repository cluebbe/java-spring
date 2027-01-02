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

<details>
<summary><strong>Lösung Aufgabe 1</strong></summary>

`code/java-basics/src/main/java/de/schulung/lektion02/Datentypen.java`:

```java
package de.schulung.lektion02;

/**
 * Lektion 2, Aufgabe 1 – Primitive Datentypen vs. Objekte.
 */
public class Datentypen {

    public static void main(String[] args) {
        // Primitive Typen: speichern den Wert direkt
        byte b = 127;
        short s = 32_000;
        int i = 2_000_000_000;
        long l = 9_000_000_000L;      // L-Suffix nötig
        float f = 3.14f;              // f-Suffix nötig
        double d = 3.141592653589793;
        char c = 'J';
        boolean wahr = true;

        System.out.println("byte:    " + b + " (max " + Byte.MAX_VALUE + ")");
        System.out.println("short:   " + s);
        System.out.println("int:     " + i + " (max " + Integer.MAX_VALUE + ")");
        System.out.println("long:    " + l);
        System.out.println("float:   " + f);
        System.out.println("double:  " + d);
        System.out.println("char:    " + c);
        System.out.println("boolean: " + wahr);

        // Überlauf: int läuft "im Kreis"
        int max = Integer.MAX_VALUE;
        System.out.println("MAX_VALUE + 1 = " + (max + 1));

        // Ganzzahldivision vs. Gleitkommadivision
        System.out.println("7 / 2   = " + (7 / 2));
        System.out.println("7 / 2.0 = " + (7 / 2.0));

        // Wrapper-Klassen (Objekte) und Autoboxing
        Integer boxed = 127;
        Integer boxed2 = 127;
        Integer gross1 = 1000;
        Integer gross2 = 1000;
        System.out.println("127 == 127 (Integer):   " + (boxed == boxed2));   // true (Cache!)
        System.out.println("1000 == 1000 (Integer): " + (gross1 == gross2)); // false: Referenzvergleich
        System.out.println("1000 equals 1000:       " + gross1.equals(gross2));

        // Strings sind Objekte -> mit equals vergleichen
        String a = "Java";
        String a2 = new String("Java");
        System.out.println("a == a2:      " + (a == a2));
        System.out.println("a.equals(a2): " + a.equals(a2));

        // Typinferenz mit var (ab Java 10)
        var text = "var ist trotzdem statisch typisiert";
        System.out.println(text + " -> " + ((Object) text).getClass().getSimpleName());
    }
}
```

Ausgabe:

```
byte:    127 (max 127)
short:   32000
int:     2000000000 (max 2147483647)
long:    9000000000
float:   3.14
double:  3.141592653589793
char:    J
boolean: true
MAX_VALUE + 1 = -2147483648
7 / 2   = 3
7 / 2.0 = 3.5
127 == 127 (Integer):   true
1000 == 1000 (Integer): false
1000 equals 1000:       true
a == a2:      false
a.equals(a2): true
var ist trotzdem statisch typisiert -> String
```

1. **Primitive Typen:** `long` braucht das Suffix `L`, `float` das Suffix `f`. Ohne `f` ist `3.14` ein `double`, und der Compiler meldet einen möglichen Genauigkeitsverlust. Unterstriche wie in `2_000_000_000` dienen nur der Lesbarkeit.
2. **Überlauf:** `Integer.MAX_VALUE + 1` ergibt `-2147483648`. `int` hat 32 Bit im Zweierkomplement, nach dem größten Wert kommt der kleinste. Java wirft dabei **keinen** Fehler. Abhilfe: `long`, `Math.addExact(...)` (wirft eine `ArithmeticException`) oder `BigInteger`.
3. **Division:** `7 / 2` ergibt `3`, weil beide Operanden `int` sind: Ganzzahldivision, der Rest wird abgeschnitten. `7 / 2.0` ergibt `3.5`, weil ein Operand `double` ist und damit in Gleitkomma gerechnet wird.
4. **`Integer` mit `==`:** `==` vergleicht bei Objekten die **Referenz**, also ob es dasselbe Objekt ist. Beim Autoboxing verwendet Java für die Werte −128 bis 127 Objekte aus einem Cache, deshalb ist `127 == 127` zufällig `true`. `1000` liegt außerhalb, es entstehen zwei Objekte, und `==` ist `false`. Richtig ist **`equals`**, es vergleicht den **Inhalt**.
5. **Strings:** `new String("Java")` erzeugt ein neues Objekt, deshalb ist `a == a2` `false`. `a.equals(a2)` ist `true`. Strings daher immer mit `equals` vergleichen.

</details>

<details>
<summary><strong>Lösung Aufgabe 2</strong></summary>

`code/java-basics/src/main/java/de/schulung/lektion02/Buch.java`:

```java
package de.schulung.lektion02;

/**
 * Lektion 2, Aufgabe 2 – eine einfache Klasse mit Kapselung.
 */
public class Buch {

    private final String isbn;     // unveränderlich nach Erzeugung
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

    public String getIsbn() {
        return isbn;
    }

    public String getTitel() {
        return titel;
    }

    public void setTitel(String titel) {
        this.titel = titel;
    }

    public String getAutor() {
        return autor;
    }

    public int getSeiten() {
        return seiten;
    }

    /** Package-private: nur innerhalb von de.schulung.lektion02 sichtbar. */
    boolean istDick() {
        return seiten > 500;
    }

    @Override
    public String toString() {
        return "Buch[" + isbn + ", \"" + titel + "\" von " + autor + ", " + seiten + " S.]";
    }
}
```

- `isbn` ist `final`: Sie wird einmal im Konstruktor gesetzt und hat keinen Setter.
- Die Prüfung steht **vor** den Zuweisungen. Wirft der Konstruktor, entsteht kein Objekt.
- `istDick()` hat keinen Modifier und ist damit **package-private**: nur im Paket `de.schulung.lektion02` sichtbar.

`code/java-basics/src/main/java/de/schulung/lektion02/BuchDemo.java`:

```java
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

</details>

<details>
<summary><strong>Lösung Aufgabe 3</strong></summary>

- a) `javac` übersetzt Quellcode in plattformunabhängigen **Bytecode** (`.class`). Auf jedem System mit passender **JVM** läuft dieser Bytecode. Die JVM interpretiert ihn bzw. übersetzt ihn per JIT in Maschinencode. Der Code wird also einmal übersetzt und läuft überall, wo es eine JVM gibt.
- b) **JDK** = Entwicklungswerkzeuge (javac, javap, jshell …) + Laufzeit. **JRE** = nur Laufzeit. Seit Java 11 gibt es kein separates JRE mehr, Laufzeitumgebungen erzeugt man z. B. mit `jlink`.
- c) Regel des Compilers: Pro Datei gibt es höchstens eine `public` Top-Level-Klasse, und ihr Name muss dem Dateinamen entsprechen. So findet der Compiler die Klasse `Buch` in `Buch.java`, ohne alle Dateien durchsuchen zu müssen.
- d) `private` (nur die Klasse) < package-private (kein Modifier, das Paket) < `protected` (Paket + Subklassen) < `public` (alle).

</details>

<details>
<summary><strong>Lösung Bonus</strong></summary>

```bash
cd code/java-basics/src/main/java
javac -d /tmp/out de/schulung/lektion02/*.java
java -cp /tmp/out de.schulung.lektion02.BuchDemo
javap -c -cp /tmp/out de.schulung.lektion02.Buch
```

- `javac -d /tmp/out` legt die `.class`-Dateien in `/tmp/out` ab, passend zur Paketstruktur: `/tmp/out/de/schulung/lektion02/Buch.class`. Unter Windows statt `/tmp/out` z. B. `out` verwenden.
- `java -cp /tmp/out` sucht die Klassen in diesem Ordner. Angegeben wird der **voll qualifizierte Klassenname**, nicht der Dateiname.
- `javap -c` zeigt den Bytecode. Für `istDick()` etwa:

  ```
  boolean istDick();
    Code:
         0: aload_0
         1: getfield      #28                 // Field seiten:I
         4: sipush        500
         7: if_icmple     14
        10: iconst_1
        11: goto          15
        14: iconst_0
        15: ireturn
  ```

  Die JVM ist eine Stapelmaschine: `aload_0` legt `this` auf den Stapel, `getfield` liest `seiten`, `sipush 500` legt die Zahl 500 dazu, `if_icmple` vergleicht. Die Nummer hinter `getfield` kann abweichen.

</details>
