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

<details>
<summary><strong>Lösung Aufgabe 1</strong></summary>

`code/java-basics/src/main/java/de/schulung/lektion03/Rechner.java`:

```java
package de.schulung.lektion03;

/**
 * Lektion 3, Aufgabe 1 – statische Methoden und Überladung.
 */
public final class Rechner {

    /** Zählt alle Aufrufe über alle Methoden hinweg (Klassenvariable). */
    private static int aufrufe = 0;

    private Rechner() {
        // Utility-Klasse: keine Instanzen
    }

    public static int summe(int a, int b) {
        aufrufe++;
        return a + b;
    }

    public static int summe(int a, int b, int c) {
        aufrufe++;
        return a + b + c;
    }

    public static double summe(double a, double b) {
        aufrufe++;
        return a + b;
    }

    /** Varargs: beliebig viele Werte. */
    public static int summe(int... werte) {
        aufrufe++;
        int ergebnis = 0;
        for (int w : werte) {
            ergebnis += w;
        }
        return ergebnis;
    }

    public static int getAufrufe() {
        return aufrufe;
    }

    public static void main(String[] args) {
        System.out.println(summe(1, 2));            // int,int
        System.out.println(summe(1, 2, 3));         // int,int,int
        System.out.println(summe(1.5, 2.5));        // double,double
        System.out.println(summe(1, 2, 3, 4, 5));   // varargs
        System.out.println("Aufrufe: " + Rechner.getAufrufe());
    }
}
```

Ausgabe:

```
3
6
4.0
15
Aufrufe: 4
```

1. **Überladung:** Vier Methoden mit gleichem Namen, aber unterschiedlicher Parameterliste. Der Rückgabetyp allein reicht zum Überladen nicht.
2. **Statische Variable:** `aufrufe` gehört der Klasse, nicht einem Objekt. Es gibt sie genau einmal, alle Methoden zählen denselben Zähler hoch. Aufgerufen wird über den Klassennamen: `Rechner.getAufrufe()`.
3. **Keine Instanzen:** Der Konstruktor ist `private`. `new Rechner()` ist damit außerhalb der Klasse ein Compilerfehler. `final` verhindert zusätzlich Subklassen.
4. **Auswahl der Methode:** Der Compiler wählt zur Compile-Zeit die **spezifischste** passende Methode, in dieser Reihenfolge: exakte Übereinstimmung, dann Erweiterung (widening), dann Autoboxing, zuletzt Varargs.
   - `summe(1, 2)` → `summe(int, int)`, exakte Übereinstimmung. Varargs kommt erst zum Zug, wenn nichts anderes passt.
   - `summe(1, 2.0)` → `summe(double, double)`, weil `1` automatisch zu `double` erweitert wird. Ergebnis `3.0`.

</details>

<details>
<summary><strong>Lösung Aufgabe 2</strong></summary>

`code/java-basics/src/main/java/de/schulung/lektion03/Kontrollstrukturen.java`:

```java
package de.schulung.lektion03;

/**
 * Lektion 3, Aufgabe 2 – if/else, switch, Schleifen.
 */
public class Kontrollstrukturen {

    static String bewerte(int punkte) {
        if (punkte < 0 || punkte > 100) {
            return "ungültig";
        } else if (punkte >= 90) {
            return "sehr gut";
        } else if (punkte >= 75) {
            return "gut";
        } else if (punkte >= 50) {
            return "bestanden";
        } else {
            return "nicht bestanden";
        }
    }

    /** Switch-Ausdruck (ab Java 14). */
    static String wochentag(int tag) {
        return switch (tag) {
            case 1, 2, 3, 4, 5 -> "Werktag";
            case 6, 7 -> "Wochenende";
            default -> throw new IllegalArgumentException("Kein Wochentag: " + tag);
        };
    }

    static String fizzBuzz(int n) {
        if (n % 15 == 0) {
            return "FizzBuzz";
        }
        if (n % 3 == 0) {
            return "Fizz";
        }
        if (n % 5 == 0) {
            return "Buzz";
        }
        return String.valueOf(n);
    }

    static boolean istPrimzahl(int n) {
        if (n < 2) {
            return false;
        }
        for (int teiler = 2; teiler * teiler <= n; teiler++) {
            if (n % teiler == 0) {
                return false;
            }
        }
        return true;
    }

    public static void main(String[] args) {
        for (int p : new int[]{95, 80, 50, 12, 120}) {
            System.out.println(p + " Punkte -> " + bewerte(p));
        }

        System.out.println("Tag 6 ist " + wochentag(6));

        // klassische for-Schleife
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= 15; i++) {
            sb.append(fizzBuzz(i)).append(i < 15 ? ", " : "");
        }
        System.out.println(sb);

        // while-Schleife: Primzahlen bis 50
        int zahl = 2;
        System.out.print("Primzahlen bis 50: ");
        while (zahl <= 50) {
            if (istPrimzahl(zahl)) {
                System.out.print(zahl + " ");
            }
            zahl++;
        }
        System.out.println();

        // do-while: läuft mindestens einmal
        int countdown = 3;
        do {
            System.out.println("Countdown " + countdown);
            countdown--;
        } while (countdown > 0);
    }
}
```

Ausgabe:

```
95 Punkte -> sehr gut
80 Punkte -> gut
50 Punkte -> bestanden
12 Punkte -> nicht bestanden
120 Punkte -> ungültig
Tag 6 ist Wochenende
1, 2, Fizz, 4, Buzz, Fizz, 7, 8, Fizz, Buzz, 11, Fizz, 13, 14, FizzBuzz
Primzahlen bis 50: 2 3 5 7 11 13 17 19 23 29 31 37 41 43 47 
Countdown 3
Countdown 2
Countdown 1
```

1. **`bewerte`:** Den ungültigen Bereich **zuerst** prüfen. Danach von oben nach unten: Die erste passende Bedingung gewinnt, deshalb reicht `punkte >= 75` ohne `&& punkte < 90`.
2. **`wochentag`:** Der switch-Ausdruck liefert einen Wert (`return switch …`). Mehrere Werte stehen mit Komma in einem `case`, der Pfeil `->` braucht kein `break`. Der `default`-Zweig darf eine Exception werfen: `wochentag(8)` → `IllegalArgumentException: Kein Wochentag: 8`.
3. **`fizzBuzz`:** **Zuerst** `n % 15` prüfen (durch 3 und 5 teilbar), sonst greift schon der Fall „Fizz“. Das Komma setzt die Schleife nur zwischen den Werten (`i < 15 ? ", " : ""`).
4. **`istPrimzahl`:** Es reicht, Teiler bis zur Wurzel von `n` zu prüfen (`teiler * teiler <= n`): Hat `n` einen Teiler größer als die Wurzel, gibt es auch einen kleineren. Zahlen kleiner als 2 sind keine Primzahlen. Die Ausgabe bis 50 läuft mit `while`, weil der Zähler von Hand erhöht wird.
5. **Countdown:** `do-while` prüft die Bedingung **nach** dem Durchlauf. Der Rumpf läuft also mindestens einmal, auch wenn `countdown` schon anfangs 0 wäre.

</details>

<details>
<summary><strong>Lösung Aufgabe 3</strong></summary>

`code/java-basics/src/main/java/de/schulung/lektion03/Medium.java`:

```java
package de.schulung.lektion03;

/**
 * Lektion 3, Mini-Projekt – ein Medium der Bibliothek.
 */
public class Medium {

    private static int naechsteId = 1;

    private final int id;
    private final String titel;
    private boolean ausgeliehen;

    public Medium(String titel) {
        this.id = naechsteId++;
        this.titel = titel;
    }

    public int getId() {
        return id;
    }

    public String getTitel() {
        return titel;
    }

    public boolean istAusgeliehen() {
        return ausgeliehen;
    }

    public boolean ausleihen() {
        if (ausgeliehen) {
            return false;
        }
        ausgeliehen = true;
        return true;
    }

    public boolean zurueckgeben() {
        if (!ausgeliehen) {
            return false;
        }
        ausgeliehen = false;
        return true;
    }

    @Override
    public String toString() {
        return String.format("#%d %-30s %s", id, titel, ausgeliehen ? "[ausgeliehen]" : "[verfügbar]");
    }
}
```

`code/java-basics/src/main/java/de/schulung/lektion03/BibliothekKonsole.java`:

```java
package de.schulung.lektion03;

import java.util.Scanner;

/**
 * Lektion 3, Mini-Projekt – konsolenbasierte Bibliothek.
 * Bewusst noch ohne Collections (kommt in Lektion 5): einfaches Array.
 */
public class BibliothekKonsole {

    private static final int MAX_MEDIEN = 100;

    private final Medium[] medien = new Medium[MAX_MEDIEN];
    private int anzahl = 0;

    public boolean hinzufuegen(String titel) {
        if (anzahl >= MAX_MEDIEN || titel == null || titel.isBlank()) {
            return false;
        }
        medien[anzahl++] = new Medium(titel.trim());
        return true;
    }

    public Medium finde(int id) {
        for (int i = 0; i < anzahl; i++) {
            if (medien[i].getId() == id) {
                return medien[i];
            }
        }
        return null;
    }

    public void auflisten() {
        if (anzahl == 0) {
            System.out.println("(keine Medien vorhanden)");
            return;
        }
        for (int i = 0; i < anzahl; i++) {
            System.out.println(medien[i]);
        }
    }

    /** Bonus: Teilstring im Titel suchen, Groß-/Kleinschreibung egal. */
    public int suchen(String suchtext) {
        String gesucht = suchtext.trim().toLowerCase();
        int treffer = 0;
        for (int i = 0; i < anzahl; i++) {
            if (medien[i].getTitel().toLowerCase().contains(gesucht)) {
                System.out.println(medien[i]);
                treffer++;
            }
        }
        if (treffer == 0) {
            System.out.println("(keine Treffer)");
        }
        return treffer;
    }

    public static void main(String[] args) {
        BibliothekKonsole bib = new BibliothekKonsole();
        bib.hinzufuegen("Clean Code");
        bib.hinzufuegen("Effective Java");

        try (Scanner scanner = new Scanner(System.in)) {
            boolean laeuft = true;
            while (laeuft) {
                System.out.println();
                System.out.println("1) Auflisten  2) Hinzufügen  3) Ausleihen  4) Zurückgeben  5) Suchen  0) Ende");
                System.out.print("> ");
                String eingabe = scanner.nextLine().trim();

                switch (eingabe) {
                    case "1" -> bib.auflisten();
                    case "2" -> {
                        System.out.print("Titel: ");
                        boolean ok = bib.hinzufuegen(scanner.nextLine());
                        System.out.println(ok ? "Hinzugefügt." : "Konnte nicht hinzugefügt werden.");
                    }
                    case "3", "4" -> {
                        System.out.print("ID: ");
                        Medium m = bib.finde(leseZahl(scanner));
                        if (m == null) {
                            System.out.println("Unbekannte ID.");
                        } else if (eingabe.equals("3")) {
                            System.out.println(m.ausleihen() ? "Ausgeliehen: " + m.getTitel() : "Bereits ausgeliehen!");
                        } else {
                            System.out.println(m.zurueckgeben() ? "Zurückgegeben: " + m.getTitel() : "War nicht ausgeliehen!");
                        }
                    }
                    case "5" -> {
                        System.out.print("Suchtext: ");
                        bib.suchen(scanner.nextLine());
                    }
                    case "0" -> laeuft = false;
                    default -> System.out.println("Unbekannte Auswahl: " + eingabe);
                }
            }
        }
        System.out.println("Auf Wiedersehen!");
    }

    private static int leseZahl(Scanner scanner) {
        try {
            return Integer.parseInt(scanner.nextLine().trim());
        } catch (NumberFormatException e) {
            return -1;
        }
    }
}
```

- **Statischer Zähler:** `naechsteId` gehört der Klasse. Jeder Konstruktoraufruf vergibt die nächste Nummer (`naechsteId++` liefert den alten Wert und erhöht danach).
- **Kapselung:** Alle Felder sind `private`. Von außen ändert sich der Zustand nur über `ausleihen()` und `zurueckgeben()`, und die prüfen, ob die Aktion möglich ist.
- **Array statt Liste:** `anzahl` merkt sich, wie viele Plätze belegt sind. Schleifen laufen nur bis `anzahl`, nicht bis 100, sonst gäbe es eine `NullPointerException` an den leeren Plätzen.
- **Fehleingaben:** `leseZahl` fängt die `NumberFormatException` ab und liefert `-1`. Diese ID gibt es nicht, also meldet das Programm „Unbekannte ID.“ statt abzustürzen. Das Menü vergleicht die Eingabe als Text, deshalb führt auch „abc“ im Menü nur zu „Unbekannte Auswahl“.
- **Scanner:** `nextLine()` liest immer die ganze Zeile. Mischt man `nextInt()` und `nextLine()`, bleibt der Zeilenumbruch im Puffer, und die nächste Eingabe ist leer.
- `try (Scanner scanner = …)` schließt den Scanner am Ende automatisch.

Beispielsitzung (Eingaben: 1, 2 „Refactoring“, 3 mit ID 1, nochmals 3 mit ID 1, 3 mit „abc“, 4 mit ID 2, 5 „java“, 5 „xyz“, 1, 0):

```

1) Auflisten  2) Hinzufügen  3) Ausleihen  4) Zurückgeben  5) Suchen  0) Ende
> #1 Clean Code                     [verfügbar]
#2 Effective Java                 [verfügbar]

1) Auflisten  2) Hinzufügen  3) Ausleihen  4) Zurückgeben  5) Suchen  0) Ende
> Titel: Hinzugefügt.

1) Auflisten  2) Hinzufügen  3) Ausleihen  4) Zurückgeben  5) Suchen  0) Ende
> ID: Ausgeliehen: Clean Code

1) Auflisten  2) Hinzufügen  3) Ausleihen  4) Zurückgeben  5) Suchen  0) Ende
> ID: Bereits ausgeliehen!

1) Auflisten  2) Hinzufügen  3) Ausleihen  4) Zurückgeben  5) Suchen  0) Ende
> ID: Unbekannte ID.

1) Auflisten  2) Hinzufügen  3) Ausleihen  4) Zurückgeben  5) Suchen  0) Ende
> ID: War nicht ausgeliehen!

1) Auflisten  2) Hinzufügen  3) Ausleihen  4) Zurückgeben  5) Suchen  0) Ende
> Suchtext: #2 Effective Java                 [verfügbar]

1) Auflisten  2) Hinzufügen  3) Ausleihen  4) Zurückgeben  5) Suchen  0) Ende
> Suchtext: (keine Treffer)

1) Auflisten  2) Hinzufügen  3) Ausleihen  4) Zurückgeben  5) Suchen  0) Ende
> #1 Clean Code                     [ausgeliehen]
#2 Effective Java                 [verfügbar]
#3 Refactoring                    [verfügbar]

1) Auflisten  2) Hinzufügen  3) Ausleihen  4) Zurückgeben  5) Suchen  0) Ende
> Auf Wiedersehen!
```

</details>

<details>
<summary><strong>Lösung Bonus</strong></summary>

- **Suchen:** Die Methode `suchen` und der Menüpunkt `5` stehen oben in `BibliothekKonsole.java`. Beide Seiten werden mit `toLowerCase()` klein geschrieben, dann prüft `contains`, ob der Suchtext im Titel vorkommt. „java“ findet deshalb „Effective Java“.
- **Zwei `BibliothekKonsole`-Objekte:** Der Zähler `naechsteId` ist `static` und steht in `Medium`, nicht in der Bibliothek. Alle Medien aller Bibliotheken teilen ihn sich. Legt die erste Bibliothek die Medien 1 und 2 an, bekommt das erste Medium der zweiten Bibliothek die ID 3.
  - **Gewollt**, wenn IDs im ganzen Programm eindeutig sein sollen, etwa wie eine Inventarnummer.
  - **Nicht gewollt**, wenn jede Bibliothek bei 1 anfangen soll. Dann gehört der Zähler als normales Feld (ohne `static`) in `BibliothekKonsole`, und die Bibliothek gibt die ID an den Konstruktor von `Medium` weiter.

</details>
