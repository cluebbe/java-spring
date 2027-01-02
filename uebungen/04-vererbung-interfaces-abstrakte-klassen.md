# Lektion 4 – Java Basics: Vererbung, Interfaces, Abstrakte Klassen

**Tag 1 · Spätnachmittag · ca. 60 Minuten Übungszeit**

> **Im Kurs:** Aufgabe 1 und 2
>
> **Optional, zum Nacharbeiten:** Aufgabe 3 und 4

## Lernziele

- Sie modellieren eine Klassenhierarchie mit `extends` und `super`.
- Sie wissen, wann eine abstrakte Klasse und wann ein Interface passt.
- Sie nutzen Polymorphie und Pattern Matching mit `instanceof`.

---

## Aufgabe 1 – Abstrakte Oberklasse `Medium`

Paket `de.schulung.lektion04`:

1. Abstrakte Klasse `Medium` mit `titel` und `erscheinungsjahr` (private, final), `protected`-Konstruktor und Gettern.
2. Abstrakte Methode `String beschreibung()`.
3. `final`-Methode `kurzinfo()`, die `"[Klassenname] " + beschreibung()` liefert (Tipp: `getClass().getSimpleName()`).
4. Subklassen:
   - `Buch` (zusätzlich `autor`, `seiten`)
   - `Dvd` (zusätzlich `laufzeitMinuten`)
   - `Zeitschrift` (zusätzlich `ausgabe`)

## Aufgabe 2 – Interface `Ausleihbar`

1. Interface `Ausleihbar` mit `int leihfristTage()`.
2. Default-Methoden `double gebuehrProTagVerspaetung()` (0,50 €) und `double verspaetungsGebuehr(int tageZuSpaet)`.
3. `Buch` (28 Tage) und `Dvd` (7 Tage, 1,00 €/Tag) sind ausleihbar. `Zeitschrift` **nicht** (Präsenzbestand).
4. Schreiben Sie `PolymorphieDemo`: Legen Sie ein Array `Medium[]` mit allen Typen an. Geben Sie für jedes Medium `kurzinfo()` aus. Wenn es ausleihbar ist, zusätzlich Leihfrist und Gebühr für 3 Tage Verspätung. Verwenden Sie Pattern Matching: `if (m instanceof Ausleihbar a)`.

## Aufgabe 3 – Erweiterung `E_Book` · optional

`E_Book` erbt von `Buch`, hat zusätzlich `dateigroesseMb`, eine Leihfrist von 14 Tagen und keine Verspätungsgebühr. `beschreibung()` soll die Beschreibung von `Buch` wiederverwenden und ergänzen.

## Aufgabe 4 – Verständnisfragen · optional

- a) Warum kann man `new Medium(...)` nicht aufrufen?
- b) Eine Klasse kann nur von **einer** Klasse erben, aber viele Interfaces implementieren. Warum ist das so gelöst?
- c) Abstrakte Klasse oder Interface: Was würden Sie für „hat einen Titel und ein Jahr“ wählen, was für „kann ausgeliehen werden“?
- d) Was bewirkt `@Override`, und was passiert ohne die Annotation, wenn man sich vertippt?
- e) Was ist der Unterschied zwischen Überladen und Überschreiben?

## Bonus

Machen Sie `Medium` zu einer `sealed`-Klasse (`permits Buch, Dvd, Zeitschrift`). Was ändert sich für `E_Book`? Schreiben Sie einen `switch` mit Pattern Matching über alle Medientypen ohne `default`.

---

# Lösungen

Code: [`code/java-basics/src/main/java/de/schulung/lektion04`](../code/java-basics/src/main/java/de/schulung/lektion04)

<details>
<summary><strong>Lösung Aufgabe 1</strong></summary>

`code/java-basics/src/main/java/de/schulung/lektion04/Medium.java`:

```java
package de.schulung.lektion04;

/**
 * Lektion 4 – abstrakte Oberklasse aller Medien.
 * Kann nicht instanziiert werden; erzwingt beschreibung() in den Subklassen.
 */
public abstract class Medium {

    private final String titel;
    private final int erscheinungsjahr;

    protected Medium(String titel, int erscheinungsjahr) {
        this.titel = titel;
        this.erscheinungsjahr = erscheinungsjahr;
    }

    public String getTitel() {
        return titel;
    }

    public int getErscheinungsjahr() {
        return erscheinungsjahr;
    }

    /** Abstrakte Methode: jede Subklasse MUSS sie implementieren. */
    public abstract String beschreibung();

    /** Template Method: nutzt die abstrakte Methode. */
    public final String kurzinfo() {
        return "[" + getClass().getSimpleName() + "] " + beschreibung();
    }

    @Override
    public String toString() {
        return kurzinfo();
    }
}
```

- **`abstract`:** Die Klasse kann nicht mit `new` erzeugt werden. Die abstrakte Methode `beschreibung()` hat keinen Rumpf und **muss** in jeder konkreten Subklasse implementiert werden.
- **`protected`-Konstruktor:** Nur Subklassen (und das Paket) rufen ihn auf, über `super(...)`.
- **`final` bei `kurzinfo()`:** Subklassen dürfen die Methode nicht überschreiben. Sie legt den Ablauf fest und ruft dabei `beschreibung()` auf, die jede Subklasse anders liefert (Muster *Template Method*).
- `getClass().getSimpleName()` liefert den Namen der **tatsächlichen** Klasse des Objekts, also `Buch`, `Dvd` usw., nicht `Medium`.

`code/java-basics/src/main/java/de/schulung/lektion04/Buch.java`:

```java
package de.schulung.lektion04;

public class Buch extends Medium implements Ausleihbar {

    private final String autor;
    private final int seiten;

    public Buch(String titel, int jahr, String autor, int seiten) {
        super(titel, jahr);   // Konstruktor der Oberklasse zuerst
        this.autor = autor;
        this.seiten = seiten;
    }

    public String getAutor() {
        return autor;
    }

    public int getSeiten() {
        return seiten;
    }

    @Override
    public String beschreibung() {
        return getTitel() + " von " + autor + " (" + getErscheinungsjahr() + ", " + seiten + " S.)";
    }

    @Override
    public int leihfristTage() {
        return 28;
    }
}
```

`code/java-basics/src/main/java/de/schulung/lektion04/Dvd.java`:

```java
package de.schulung.lektion04;

public class Dvd extends Medium implements Ausleihbar {

    private final int laufzeitMinuten;

    public Dvd(String titel, int jahr, int laufzeitMinuten) {
        super(titel, jahr);
        this.laufzeitMinuten = laufzeitMinuten;
    }

    @Override
    public String beschreibung() {
        return getTitel() + " (" + getErscheinungsjahr() + ", " + laufzeitMinuten + " min)";
    }

    @Override
    public int leihfristTage() {
        return 7;
    }

    /** Überschreibt die Default-Methode des Interfaces. */
    @Override
    public double gebuehrProTagVerspaetung() {
        return 1.00;
    }
}
```

`code/java-basics/src/main/java/de/schulung/lektion04/Zeitschrift.java`:

```java
package de.schulung.lektion04;

/**
 * Zeitschriften sind ein Medium, aber NICHT ausleihbar (nur Präsenzbestand).
 */
public class Zeitschrift extends Medium {

    private final int ausgabe;

    public Zeitschrift(String titel, int jahr, int ausgabe) {
        super(titel, jahr);
        this.ausgabe = ausgabe;
    }

    @Override
    public String beschreibung() {
        return getTitel() + " Ausgabe " + ausgabe + "/" + getErscheinungsjahr();
    }
}
```

- `super(titel, jahr)` muss die **erste** Anweisung im Konstruktor sein. Die Felder der Oberklasse sind `private`, die Subklassen kommen nur über die Getter an `titel` und `erscheinungsjahr`.

</details>

<details>
<summary><strong>Lösung Aufgabe 2</strong></summary>

`code/java-basics/src/main/java/de/schulung/lektion04/Ausleihbar.java`:

```java
package de.schulung.lektion04;

/**
 * Lektion 4 – Interface: beschreibt eine Fähigkeit, nicht eine Abstammung.
 */
public interface Ausleihbar {

    /** Leihfrist in Tagen. */
    int leihfristTage();

    /** Default-Methode: Implementierung im Interface (ab Java 8). */
    default double gebuehrProTagVerspaetung() {
        return 0.50;
    }

    default double verspaetungsGebuehr(int tageZuSpaet) {
        if (tageZuSpaet <= 0) {
            return 0.0;
        }
        return tageZuSpaet * gebuehrProTagVerspaetung();
    }
}
```

- **Default-Methoden** haben einen Rumpf im Interface. Klassen können sie übernehmen (`Buch`: 0,50 €) oder überschreiben (`Dvd`: 1,00 €).
- `Buch` und `Dvd` implementieren `Ausleihbar` (siehe Aufgabe 1), `Zeitschrift` nicht.

`code/java-basics/src/main/java/de/schulung/lektion04/PolymorphieDemo.java`:

```java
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
```

Ausgabe:

```
[Buch] Clean Code von Robert C. Martin (2008, 464 S.)
   Leihfrist 28 Tage, 3 Tage zu spät = 1,50 EUR
[Dvd] The Matrix (1999, 136 min)
   Leihfrist 7 Tage, 3 Tage zu spät = 3,00 EUR
[Zeitschrift] c't Ausgabe 25/2026
   nur Präsenzbestand
[E_Book] Effective Java von Joshua Bloch (2018, 412 S.) [E-Book, 4.2 MB]
   Leihfrist 14 Tage, 3 Tage zu spät = 0,00 EUR
```

- **Polymorphie:** `m.kurzinfo()` ist immer derselbe Aufruf. Welche `beschreibung()` läuft, entscheidet die JVM zur Laufzeit nach der tatsächlichen Klasse des Objekts.
- **Pattern Matching:** `if (m instanceof Ausleihbar a)` prüft den Typ und legt gleich die Variable `a` an, ohne eigenen Cast.
- `printf` mit `%.2f` nutzt die Spracheinstellung des Systems: auf deutschen Systemen `1,50`, auf englischen `1.50`.
- Die letzte Zeile gehört zu Aufgabe 3 (`E_Book`).

</details>

<details>
<summary><strong>Lösung Aufgabe 3</strong></summary>

`code/java-basics/src/main/java/de/schulung/lektion04/E_Book.java`:

```java
package de.schulung.lektion04;

/**
 * Aufgabe 3 (Bonus) – Subklasse einer Subklasse; super-Aufruf einer überschriebenen Methode.
 */
public class E_Book extends Buch {

    private final double dateigroesseMb;

    public E_Book(String titel, int jahr, String autor, int seiten, double dateigroesseMb) {
        super(titel, jahr, autor, seiten);
        this.dateigroesseMb = dateigroesseMb;
    }

    @Override
    public String beschreibung() {
        return super.beschreibung() + " [E-Book, " + dateigroesseMb + " MB]";
    }

    @Override
    public int leihfristTage() {
        return 14;
    }

    @Override
    public double gebuehrProTagVerspaetung() {
        return 0.0;   // E-Books laufen automatisch ab
    }
}
```

- `super.beschreibung()` ruft die Fassung von `Buch` auf und ergänzt sie. So bleibt die Buch-Beschreibung an einer Stelle.
- `E_Book` ist über `Buch` automatisch `Ausleihbar`. Es überschreibt nur Leihfrist (14 Tage) und Gebühr (0,00 €).
- Ausgabe: siehe Aufgabe 2, letzte Zeile.

</details>

<details>
<summary><strong>Lösung Aufgabe 4</strong></summary>

- a) Eine abstrakte Klasse ist unvollständig: `beschreibung()` hat keine Implementierung. `new Medium(...)` ist deshalb ein Compilerfehler („Medium is abstract; cannot be instantiated“). Zusätzlich ist der Konstruktor `protected`.
- b) Mehrfachvererbung von Zustand führt zum „Diamond Problem“: Erbt eine Klasse von zwei Klassen mit demselben Feld oder derselben Methode, ist unklar, welche gilt und welcher Konstruktor läuft. Interfaces haben keinen Instanzzustand. Haben zwei Interfaces dieselbe Default-Methode, muss die Klasse sie selbst überschreiben und den Konflikt auflösen, z. B. mit `A.super.methode()`.
- c) Gemeinsamer Zustand und gemeinsame Implementierung → **abstrakte Klasse** (`Medium` mit Titel und Jahr). Fähigkeit oder Rolle, die auch fremde Klassen haben können → **Interface** (`Ausleihbar`). Auch ein Werkzeug oder ein Raum könnte ausleihbar sein, ohne ein Medium zu sein.
- d) Der Compiler prüft, dass wirklich eine Methode der Oberklasse oder des Interfaces überschrieben wird. Ohne `@Override` entsteht bei einem Tippfehler (z. B. `beschreibng()`) still eine **neue** Methode. Es wird weiter die alte Fassung aufgerufen, und der Fehler fällt erst im Betrieb auf.
- e) **Überladen:** gleicher Name, andere Parameterliste, meist in derselben Klasse. Welche Methode läuft, entscheidet der Compiler (Compile-Zeit), siehe `summe` in Lektion 3. **Überschreiben:** gleiche Signatur in einer Subklasse. Welche Methode läuft, entscheidet die JVM nach dem tatsächlichen Objekt (Laufzeit, dynamische Bindung), siehe `beschreibung()`.

</details>

<details>
<summary><strong>Lösung Bonus</strong></summary>

Änderungen an den Klassen (nur die Kopfzeilen, der Rest bleibt):

```java
public abstract sealed class Medium permits Buch, Dvd, Zeitschrift { ... }
public non-sealed class Buch extends Medium implements Ausleihbar { ... }
public final class Dvd extends Medium implements Ausleihbar { ... }
public final class Zeitschrift extends Medium { ... }
```

- Jede erlaubte Subklasse muss angeben, wie es unter ihr weitergeht: `final` (keine weiteren Subklassen), `sealed` (wieder mit `permits`) oder `non-sealed` (offen für alle). Fehlt die Angabe, meldet der Compiler „sealed, non-sealed or final modifiers expected“.
- **Folge für `E_Book`:** `E_Book` steht nicht in `permits` und darf trotzdem von `Buch` erben, weil `Buch` `non-sealed` ist. Wäre `Buch` `final`, meldet der Compiler „cannot inherit from final Buch“. Alternativ: `Buch` wird `sealed … permits E_Book`, und `E_Book` wird `final`.

Switch ohne `default`:

```java
public class SealedDemo {

    static String kategorie(Medium m) {
        return switch (m) {
            case Buch b        -> "Buch mit " + b.getSeiten() + " Seiten";
            case Dvd d         -> "Film";
            case Zeitschrift z -> "Zeitschrift";
        };   // kein default nötig: Der Compiler kennt alle Subtypen
    }

    public static void main(String[] args) {
        Medium[] bestand = {
                new Buch("Clean Code", 2008, "Robert C. Martin", 464),
                new Dvd("The Matrix", 1999, 136),
                new Zeitschrift("c't", 2026, 25),
                new E_Book("Effective Java", 2018, "Joshua Bloch", 412, 4.2)
        };
        for (Medium m : bestand) {
            System.out.println(m.getTitel() + ": " + kategorie(m));
        }
    }
}
```

Ausgabe:

```
Clean Code: Buch mit 464 Seiten
The Matrix: Film
c't: Zeitschrift
Effective Java: Buch mit 412 Seiten
```

- Ein `E_Book` ist ein `Buch`, deshalb greift `case Buch b`.
- Kommt später eine neue Subklasse in `permits` dazu, meldet der Compiler jeden `switch`, der sie nicht behandelt. Mit `default` würde der neue Fall still im `default` landen.

</details>
