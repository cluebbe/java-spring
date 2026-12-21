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

### Lösung Aufgabe 1 + 2

```java
public abstract class Medium {
    private final String titel;
    private final int erscheinungsjahr;

    protected Medium(String titel, int erscheinungsjahr) {
        this.titel = titel;
        this.erscheinungsjahr = erscheinungsjahr;
    }

    public abstract String beschreibung();

    public final String kurzinfo() {
        return "[" + getClass().getSimpleName() + "] " + beschreibung();
    }
    // Getter ...
}

public interface Ausleihbar {
    int leihfristTage();

    default double gebuehrProTagVerspaetung() { return 0.50; }

    default double verspaetungsGebuehr(int tageZuSpaet) {
        return tageZuSpaet <= 0 ? 0.0 : tageZuSpaet * gebuehrProTagVerspaetung();
    }
}

public class Dvd extends Medium implements Ausleihbar {
    private final int laufzeitMinuten;

    public Dvd(String titel, int jahr, int laufzeitMinuten) {
        super(titel, jahr);                 // MUSS die erste Anweisung sein
        this.laufzeitMinuten = laufzeitMinuten;
    }
    @Override public String beschreibung() { return getTitel() + " (" + getErscheinungsjahr() + ", " + laufzeitMinuten + " min)"; }
    @Override public int leihfristTage() { return 7; }
    @Override public double gebuehrProTagVerspaetung() { return 1.00; }
}
```

```java
for (Medium m : bestand) {
    System.out.println(m.kurzinfo());
    if (m instanceof Ausleihbar a) {
        System.out.printf("   Leihfrist %d Tage, 3 Tage zu spät = %.2f EUR%n",
                a.leihfristTage(), a.verspaetungsGebuehr(3));
    } else {
        System.out.println("   nur Präsenzbestand");
    }
}
```

Ausgabe:

```
[Buch] Clean Code von Robert C. Martin (2008, 464 S.)
   Leihfrist 28 Tage, 3 Tage zu spät = 1.50 EUR
[Dvd] The Matrix (1999, 136 min)
   Leihfrist 7 Tage, 3 Tage zu spät = 3.00 EUR
[Zeitschrift] c't Ausgabe 25/2026
   nur Präsenzbestand
[E_Book] Effective Java von Joshua Bloch (2018, 412 S.) [E-Book, 4.2 MB]
   Leihfrist 14 Tage, 3 Tage zu spät = 0.00 EUR
```

### Lösung Aufgabe 3

```java
@Override
public String beschreibung() {
    return super.beschreibung() + " [E-Book, " + dateigroesseMb + " MB]";
}
```

### Lösung Aufgabe 4

- a) Eine abstrakte Klasse ist unvollständig: `beschreibung()` hat keine Implementierung.
- b) Mehrfachvererbung von Zustand führt zum „Diamond Problem“ (welches Feld bzw. welcher Konstruktor gilt?). Interfaces haben keinen Instanzzustand. Konflikte bei Default-Methoden muss die Klasse explizit auflösen.
- c) Gemeinsamer Zustand und gemeinsame Implementierung → **abstrakte Klasse** (`Medium`). Fähigkeit oder Rolle, die auch fremde Klassen haben können → **Interface** (`Ausleihbar`).
- d) Der Compiler prüft, dass wirklich eine Methode überschrieben wird. Ohne `@Override` entsteht bei einem Tippfehler (z. B. `beschreibng()`) still eine **neue** Methode.
- e) **Überladen:** gleicher Name, andere Parameterliste, Auswahl zur Compile-Zeit. **Überschreiben:** gleiche Signatur in einer Subklasse, Auswahl zur Laufzeit (dynamische Bindung).

### Lösung Bonus

```java
public abstract sealed class Medium permits Buch, Dvd, Zeitschrift { ... }
public non-sealed class Buch extends Medium implements Ausleihbar { ... }   // damit E_Book erben darf
public final class Dvd extends Medium implements Ausleihbar { ... }
public final class Zeitschrift extends Medium { ... }

static String kategorie(Medium m) {
    return switch (m) {
        case Buch b        -> "Buch mit " + b.getSeiten() + " Seiten";
        case Dvd d         -> "Film";
        case Zeitschrift z -> "Zeitschrift";
    };   // kein default nötig: Der Compiler kennt alle Subtypen
}
```
