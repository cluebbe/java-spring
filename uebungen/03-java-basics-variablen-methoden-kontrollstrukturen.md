# Lektion 3 – Java Basics: Variablen, Methoden, Kontrollstrukturen

**Tag 1 · Nachmittag · ca. 60 Minuten Übungszeit**

> **Im Kurs:** Aufgabe 1, Aufgabe 2 (Nr. 1–3), Aufgabe 3 mit den Menüpunkten Auflisten, Ausleihen, Zurückgeben, Ende
>
> **Optional, zum Nacharbeiten:** Aufgabe 2 (Nr. 4–5), Menüpunkt „Hinzufügen“

## Lernziele

- Sie unterscheiden Instanz- und Klassenvariablen (`static`).
- Sie schreiben überladene Methoden und nutzen Varargs.
- Sie setzen `if/else`, `switch`-Ausdrücke und alle Schleifenarten sicher ein.
- Sie bauen ein kleines konsolenbasiertes Programm nach OOP-Prinzipien.

---

## Aufgabe 1 – Statische Methoden und Überladung

Erstellen Sie die Utility-Klasse `Rechner`:

1. Methoden `summe(int, int)`, `summe(int, int, int)`, `summe(double, double)` und `summe(int...)`.
2. Eine **statische** Variable `aufrufe`, die bei jedem Aufruf einer `summe`-Methode hochzählt, plus Getter.
3. Verhindern Sie, dass jemand `new Rechner()` aufrufen kann.
4. Welche Methode wird bei `summe(1, 2)` gewählt? Was passiert bei `summe(1, 2.0)`?

## Aufgabe 2 – Kontrollstrukturen

Erstellen Sie die Klasse `Kontrollstrukturen` mit folgenden statischen Methoden:

1. `String bewerte(int punkte)`: ab 90 → „sehr gut“, ab 75 → „gut“, ab 50 → „bestanden“, sonst „nicht bestanden“. Werte außerhalb von 0–100 → „ungültig“.
2. `String wochentag(int tag)` mit einem **switch-Ausdruck**: 1–5 → „Werktag“, 6–7 → „Wochenende“, sonst Exception.
3. `String fizzBuzz(int n)`: Bei Vielfachen von 3 kommt „Fizz“, bei 5 „Buzz“, bei beiden „FizzBuzz“, sonst die Zahl. Geben Sie 1–15 kommasepariert aus.
4. `boolean istPrimzahl(int n)`. Geben Sie mit einer `while`-Schleife alle Primzahlen bis 50 aus.
5. Ein Countdown von 3 bis 1 mit `do-while`.

## Aufgabe 3 – Mini-Projekt: Konsolen-Bibliothek

Bauen Sie eine kleine Bibliotheksverwaltung für die Konsole:

- Klasse `Medium` mit automatisch vergebener ID (statischer Zähler!), `titel`, `ausgeliehen`, Methoden `ausleihen()` und `zurueckgeben()` (geben `false` zurück, wenn die Aktion nicht möglich ist).
- Klasse `BibliothekKonsole` verwaltet bis zu 100 Medien **in einem Array** (Collections kommen in Lektion 5) und bietet ein Menü:

```
1) Auflisten  2) Hinzufügen  3) Ausleihen  4) Zurückgeben  0) Ende
```

- Eingaben liest sie mit `java.util.Scanner`. Ungültige Zahlen dürfen das Programm nicht abstürzen lassen.

**Achten Sie auf:** Kapselung (private Felder), eine Aufgabe pro Methode, sprechende Namen.

## Bonus

- Fügen Sie „5) Suchen“ hinzu (Teilstring im Titel, Groß-/Kleinschreibung ignorieren).
- Was passiert mit dem statischen ID-Zähler, wenn Sie zwei `BibliothekKonsole`-Objekte anlegen? Ist das gewollt?

---

# Lösungen

Code: [`code/java-basics/src/main/java/de/schulung/lektion03`](../code/java-basics/src/main/java/de/schulung/lektion03)

### Lösung Aufgabe 1

```java
public final class Rechner {
    private static int aufrufe = 0;

    private Rechner() { }                       // keine Instanzen

    public static int summe(int a, int b)        { aufrufe++; return a + b; }
    public static int summe(int a, int b, int c) { aufrufe++; return a + b + c; }
    public static double summe(double a, double b) { aufrufe++; return a + b; }
    public static int summe(int... werte) {
        aufrufe++;
        int ergebnis = 0;
        for (int w : werte) ergebnis += w;
        return ergebnis;
    }
    public static int getAufrufe() { return aufrufe; }
}
```

4. `summe(1, 2)` → `summe(int, int)` (exakte Übereinstimmung schlägt Varargs). `summe(1, 2.0)` → `summe(double, double)`, weil `1` automatisch zu `double` erweitert wird (widening).

### Lösung Aufgabe 2 (Auszug)

```java
static String wochentag(int tag) {
    return switch (tag) {
        case 1, 2, 3, 4, 5 -> "Werktag";
        case 6, 7 -> "Wochenende";
        default -> throw new IllegalArgumentException("Kein Wochentag: " + tag);
    };
}

static boolean istPrimzahl(int n) {
    if (n < 2) return false;
    for (int teiler = 2; teiler * teiler <= n; teiler++) {
        if (n % teiler == 0) return false;
    }
    return true;
}
```

Wichtig bei FizzBuzz: Prüfen Sie **zuerst** `n % 15`, sonst greift schon der Fall „Fizz“.

### Lösung Aufgabe 3

Siehe `Medium.java` und `BibliothekKonsole.java`. Kernpunkte:

```java
public class Medium {
    private static int naechsteId = 1;     // gehört der Klasse, alle Objekte teilen ihn
    private final int id;
    ...
    public Medium(String titel) {
        this.id = naechsteId++;
        this.titel = titel;
    }
    public boolean ausleihen() {
        if (ausgeliehen) return false;
        ausgeliehen = true;
        return true;
    }
}
```

```java
private static int leseZahl(Scanner scanner) {
    try {
        return Integer.parseInt(scanner.nextLine().trim());
    } catch (NumberFormatException e) {
        return -1;                         // kein Absturz bei Fehleingabe
    }
}
```

**Bonus:** Der statische Zähler gilt für alle Instanzen in der JVM. Zwei Bibliotheken teilen sich also einen ID-Raum. Für globale eindeutige IDs ist das in Ordnung. Für getrennte Bibliotheken sollte der Zähler ein Instanzfeld der Bibliothek sein.
