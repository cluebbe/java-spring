// Inhalte Tag 1–2 (Lektion 1–6): Einführung, Java Basics, Collections/Streams, Spring-Einführung
const E = require('./engine');
const { C } = E;

module.exports = async function teil1() {
  // ------------------------------------------------------------ Start
  E.section('Start');
  await E.titleSlide({
    titel: 'Java/Spring Fullstack',
    untertitel: 'Von den Grundlagen über Spring und SQL bis hin zu REST & Frontend',
    meta: '4-Tage-Schulung · Java 25 · Spring Boot 4 · H2/SQL · REST · WebSockets · HTML/CSS/JS',
    notes: 'Begrüßung. Organisatorisches: Zeiten 09:00–16:00, Pausen (Kaffee ca. 10:30 und 14:30, Mittag ca. 12:00–13:00), Remote-Zugang, Unterlagen im Ordner uebungen/ und code/.',
  });

  E.agenda({
    titel: 'Die Woche im Überblick',
    tage: [
      { tag: 'Tag 1', motto: 'Java-Fundament & OOP', lektionen: ['Vorab: Ziele & Erwartungen', '1 Einführung, IDE, Maven', '2 Sprachmerkmale & Syntax', '3 Variablen, Methoden, Kontrollstrukturen', '4 Vererbung, Interfaces, abstrakte Klassen'] },
      { tag: 'Tag 2', motto: 'Streams, Spring & SQL', lektionen: ['5 Collections & Streams', '6 Einführung Spring', '7 Services & Komponenten', '8 Datenbanken & SQL'] },
      { tag: 'Tag 3', motto: 'Schichten, APIs & Echtzeit', lektionen: ['9 Spring Data JPA', '10 Architekturmuster & DTOs', '11 HTTP, REST, OpenAPI', '12 WebSockets'] },
      { tag: 'Tag 4', motto: 'Frontend, Qualität & Abschluss', lektionen: ['13 HTML, CSS, JS/TS', '14 Frontend ↔ Backend', '15 Debugging & Logging', '16 Testing & Clean Code', '17 Architektur & KI', '18 Quiz, Abschlussbeispiel, Feedback'] },
    ],
    notes: 'Die Übungen sind auf vier Tage gekürzt: Jede Übungsdatei trennt „Im Kurs“ und „Optional“. Roter Faden: Wir bauen über die Woche eine Bibliotheksverwaltung – erst als Konsolenprogramm, dann als Spring-Boot-REST-API mit Datenbank, WebSockets und Web-Oberfläche.',
  });

  await E.cards({
    titel: 'Roter Faden: die Bibliotheks-App',
    intro: 'Ein durchgehendes Projekt – jede Lektion fügt eine Schicht hinzu.',
    karten: [
      { icon: 'FaJava', h: 'Java-Grundlagen', t: 'Bücher, Medien, Ausleihen als Klassen, Records und Collections (Lektion 2–5).' },
      { icon: 'FaLeaf', h: 'Spring Boot', t: 'REST-API mit Controller, Service, Repository und DTOs (Lektion 6–11).' },
      { icon: 'FaDatabase', h: 'Datenbank', t: 'H2 mit SQL, JDBC und Spring Data JPA (Lektion 8–9).' },
      { icon: 'FaBolt', h: 'Echtzeit', t: 'Live-Ereignisse und Chat über WebSockets (Lektion 12).' },
      { icon: 'FaHtml5', h: 'Frontend', t: 'HTML/CSS/JS-Oberfläche, die die API nutzt (Lektion 13–14).' },
      { icon: 'FaVial', h: 'Qualität', t: 'Debugging, Logging, Tests und Refactoring (Lektion 15–16).' },
    ],
    notes: 'Lösungscode liegt vollständig unter code/: java-basics (Lektion 2–5, 15, 16), bibliothek-api (Spring, Lektion 6–18), frontend-basics (Lektion 13/14), sql (Lektion 8).',
  });

  await E.bulletsIcon({
    titel: 'Vorab: Ziele und Erwartungen',
    ic: 'FaUsers',
    punkte: [
      'Wer sind Sie? Rolle, Erfahrung, bisher genutzte Sprachen',
      'Was wollen Sie nach dieser Woche können – möglichst konkret?',
      'Welche Themen der Agenda sind Ihnen besonders wichtig?',
      'Gibt es ein Projekt im Alltag, auf das wir Beispiele beziehen können?',
      'Arbeitsweise: kurze Theorie-Impulse, viel Praxis, Fragen jederzeit',
    ],
    notes: 'Erwartungen am Flipchart/Whiteboard sammeln und am Ende von Tag 4 wieder aufgreifen (Feedbackrunde).',
  });

  // ------------------------------------------------------------ Lektion 1
  await E.chapter({
    nr: 1, tag: 1, titel: 'Einführung, Kennenlernen, IDE-Setup', icon: 'FaLaptopCode',
    ziele: ['Entwicklungsumgebung mit JDK 25, IDE und Maven einrichten', 'Vorhandene Kenntnisse einordnen', 'Ein Maven-Projekt anlegen, bauen und starten'],
  });

  await E.cards({
    titel: 'Unser Werkzeugkasten',
    karten: [
      { icon: 'FaJava', h: 'JDK 25 (LTS)', t: 'Compiler javac, Laufzeit java, Werkzeuge jshell, javap. Aktuelle Long-Term-Support-Version (seit September 2025).' },
      { icon: 'FaLaptopCode', h: 'IDE', t: 'IntelliJ IDEA, Eclipse oder VS Code mit Java-Extensions: Autovervollständigung, Refactoring, Debugger.' },
      { icon: 'FaBoxOpen', h: 'Maven', t: 'Build-Werkzeug: Abhängigkeiten, Kompilieren, Testen, Paketieren – gesteuert über die pom.xml.' },
      { icon: 'FaCodeBranch', h: 'Git', t: 'Versionsverwaltung für Code und Übungen. Kleine Commits, aussagekräftige Messages.' },
    ],
    notes: 'Kurzer Check: Wer hat was installiert? Auf den Schulungsrechnern ist alles vorinstalliert.',
  });

  E.bulletsCode({
    titel: 'Maven: Projektstruktur und pom.xml',
    punkte: [
      '**Konvention vor Konfiguration:** feste Ordnerstruktur',
      { t: 'src/main/java – Produktivcode', sub: true },
      { t: 'src/main/resources – Konfiguration', sub: true },
      { t: 'src/test/java – Tests', sub: true },
      '**Koordinaten:** groupId, artifactId, version',
      '**Abhängigkeiten** werden aus Maven Central geladen und in ~/.m2 gecacht',
      '**Lebenszyklus:** in Maven eingebaut, steht nicht in der pom.xml',
      { t: 'validate → compile → test → package → verify → install → deploy', sub: true },
      { t: 'mvn package führt alle Phasen bis package aus', sub: true },
    ],
    label: 'pom.xml (Kern, gekürzt)',
    code: `<project>
  <modelVersion>4.0.0</modelVersion>
  <groupId>de.schulung</groupId>
  <artifactId>hello-maven</artifactId>
  <version>1.0-SNAPSHOT</version>
  <!-- jar: legt die Plugins je Phase fest -->
  <packaging>jar</packaging>

  <properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>

  <dependencies>
    <!-- Version kommt aus der JUnit-BOM -->
    <dependency>
      <groupId>org.junit.jupiter</groupId>
      <artifactId>junit-jupiter-api</artifactId>
      <scope>test</scope>
    </dependency>
  </dependencies>

  <!-- Kein <build>-Block nötig: Lebenszyklus -->
  <!-- und Standard-Plugins bringt Maven mit -->
</project>`,
    notes: 'mvn clean package live zeigen; target/-Ordner erklären. Hinweis auf Maven Wrapper (./mvnw) in Spring-Projekten. Die Folie zeigt nur den Kern. Danach die vom Archetype erzeugte pom.xml (ca. 90 Zeilen) live öffnen und die Zusatzteile erklären: name/url sind nur Beschreibung; dependencyManagement importiert die JUnit-BOM, die die Versionen aller JUnit-Teile zentral festlegt; pluginManagement legt die Plugin-Versionen fest, damit der Build überall gleich läuft (sonst nimmt Maven seine eingebauten Standardversionen).',
  });

  await E.uebung({
    nr: 1, titel: 'Setup prüfen und erstes Maven-Projekt', dauer: '30 min', datei: 'uebungen/01-einfuehrung-ide-setup.md',
    aufgaben: ['java -version, mvn -version, git --version prüfen', 'Maven-Projekt hello-maven anlegen, Java 25 einstellen', 'HelloMaven: Gruß, Java-Version, Anzahl Argumente ausgeben', 'Aus der IDE und über Maven starten', 'Optional: Maven-Phasen und target/ beobachten'],
  });

  // ------------------------------------------------------------ Lektion 2
  await E.chapter({
    nr: 2, tag: 1, titel: 'Java Basics: Sprachmerkmale und Grundsyntax', icon: 'FaJava',
    ziele: ['JVM und Plattformunabhängigkeit verstehen', 'Aufbau einer .java-Datei und der main-Methode', 'Datentypen: primitiv vs. Objekt, Access Modifier', 'Einfache Klassen schreiben und Ausgaben erzeugen'],
  });

  E.flow({
    titel: 'Vom Quellcode zur Ausführung',
    schritte: [
      { h: 'Buch.java', t: 'Quellcode, für Menschen lesbar' },
      { h: 'javac', t: 'Compiler prüft Typen und erzeugt Bytecode' },
      { h: 'Buch.class', t: 'plattformunabhängiger Bytecode' },
      { h: 'JVM', t: 'lädt, prüft, interpretiert und kompiliert per JIT' },
      { h: 'Windows · Linux · macOS', t: '„Write once, run anywhere“' },
    ],
    unten: [
      '**JDK** = Entwicklungswerkzeuge + Laufzeit; **JVM** = virtuelle Maschine, die Bytecode ausführt',
      '**JIT-Compiler:** häufig genutzter Code wird zur Laufzeit in Maschinencode übersetzt – daher ist Java schnell',
      '**Garbage Collector:** Speicher wird automatisch freigegeben, kein free()/delete',
    ],
  });

  E.bulletsCode({
    titel: 'Aufbau einer Java-Datei',
    punkte: [
      '**package** ordnet die Klasse in einen Namensraum ein (entspricht Ordnern)',
      '**import** macht Klassen anderer Pakete bekannt',
      'Eine **public class** pro Datei, Name = Dateiname',
      '**main** ist der Einstiegspunkt: public static void main(String[] args)',
      'Anweisungen enden mit Semikolon, Blöcke stehen in geschweiften Klammern',
      'Konventionen: Klassen PascalCase, Methoden und Variablen camelCase, Konstanten UPPER_SNAKE_CASE',
    ],
    label: 'src/main/java/de/schulung/hello/HelloMaven.java',
    code: `package de.schulung.hello;

import java.time.LocalDate;

public class HelloMaven {

    public static void main(String[] args) {
        String user = System.getProperty("user.name");
        LocalDate heute = LocalDate.now();

        System.out.println("Hallo " + user + "!");
        System.out.printf("Heute ist %s%n", heute);
    }
}`,
  });

  E.table({
    titel: 'Primitive Datentypen und Wrapper',
    kopf: ['Typ', 'Größe', 'Wertebereich / Beispiel', 'Wrapper'],
    breiten: [2.0, 1.4, 6.0, 2.73],
    zeilen: [
      ['byte', '8 Bit', '-128 … 127', 'Byte'],
      ['short', '16 Bit', '-32.768 … 32.767', 'Short'],
      ['int', '32 Bit', '±2,1 Milliarden – Standard für Ganzzahlen', 'Integer'],
      ['long', '64 Bit', '9_000_000_000L', 'Long'],
      ['float', '32 Bit', '3.14f – selten genutzt', 'Float'],
      ['double', '64 Bit', '3.141592653589793 – Standard für Kommazahlen', 'Double'],
      ['char', '16 Bit', "'J' – ein UTF-16-Zeichen", 'Character'],
      ['boolean', '–', 'true / false', 'Boolean'],
    ],
    notes: 'Geldbeträge in der Praxis mit BigDecimal statt double (Rundungsfehler: 0.1 + 0.2 != 0.3).',
  });

  await E.compare({
    titel: 'Primitive vs. Objekte',
    links: { icon: 'FaCubes', h: 'Primitive', items: ['Speichern den Wert direkt', 'Können nicht null sein', '== vergleicht Werte', 'Schnell, kein Objekt-Overhead', 'Beispiel: int, double, boolean'] },
    rechts: { icon: 'FaBoxOpen', h: 'Objekte (Referenzen)', items: ['Variable speichert einen Verweis', 'Können null sein → NullPointerException', '== vergleicht Referenzen, equals den Inhalt', 'Autoboxing: int ↔ Integer automatisch', 'Beispiel: String, Integer, Buch'] },
    fazit: 'Objekte immer mit equals() vergleichen – auch Strings und Integer.',
  });

  E.bulletsCode({
    titel: 'Klassen, Kapselung und Access Modifier',
    punkte: [
      '**private:** nur innerhalb der Klasse',
      '**(package-private):** im selben Paket – kein Schlüsselwort',
      '**protected:** Paket + Subklassen',
      '**public:** überall sichtbar',
      '**Kapselung:** Felder private, Zugriff über Methoden, Validierung im Konstruktor',
      '**final:** Wert nach der Zuweisung unveränderlich',
    ],
    label: 'lektion02/Buch.java',
    code: `public class Buch {

    private final String isbn;
    private String titel;
    private int seiten;

    public Buch(String isbn, String titel, int seiten) {
        if (seiten <= 0) {
            throw new IllegalArgumentException("Seiten > 0!");
        }
        this.isbn = isbn;
        this.titel = titel;
        this.seiten = seiten;
    }

    public String getTitel() { return titel; }

    @Override
    public String toString() {
        return "Buch[" + isbn + ", " + titel + "]";
    }
}`,
  });

  await E.uebung({
    nr: 2, titel: 'Datentypen und die erste eigene Klasse', dauer: '40 min', datei: 'uebungen/02-java-basics-syntax.md',
    aufgaben: ['Datentypen ausgeben, Überlauf und Ganzzahldivision erklären', 'Integer-Cache: 127 == 127 vs. 1000 == 1000', 'Klasse Buch mit Kapselung, Validierung, toString()', 'BuchDemo mit printf und try/catch', 'Optional: Verständnisfragen; javac, java und javap ohne IDE'],
  });

  // ------------------------------------------------------------ Lektion 3
  await E.chapter({
    nr: 3, tag: 1, titel: 'Java Basics: Variablen, Methoden, Kontrollstrukturen', icon: 'FaRoute',
    ziele: ['Statische Variablen und Methoden einsetzen', 'Methoden definieren und überladen', 'if/else, switch und Schleifen sicher verwenden', 'Konsolen-Mini-Projekt nach OOP-Prinzipien'],
  });

  await E.compare({
    titel: 'Instanz vs. static',
    links: { icon: 'FaCubes', h: 'Instanzmitglieder', items: ['Gehören zu einem Objekt', 'Jedes Objekt hat eigene Werte', 'Zugriff: buch.getTitel()', 'Beispiel: titel, ausgeliehen'] },
    rechts: { icon: 'FaLayerGroup', h: 'Klassenmitglieder (static)', items: ['Gehören zur Klasse – genau einmal vorhanden', 'Von allen Objekten geteilt', 'Zugriff: Rechner.summe(1, 2)', 'Beispiel: ID-Zähler, Utility-Methoden, Konstanten'] },
    fazit: 'static sparsam einsetzen – geteilter Zustand erschwert Tests und Nebenläufigkeit.',
  });

  E.bulletsCode({
    titel: 'Methoden und Überladung',
    punkte: [
      '**Signatur** = Name + Parameterliste (nicht der Rückgabetyp)',
      '**Überladen:** gleicher Name, andere Parameter – der Compiler wählt',
      '**Varargs** (int... werte) für beliebig viele Argumente',
      'Java übergibt immer **by value** – bei Objekten eine Kopie der Referenz',
      'Gute Methoden: kurz, eine Aufgabe, sprechender Name',
    ],
    label: 'lektion03/Rechner.java',
    code: `public final class Rechner {

    private static int aufrufe = 0;

    private Rechner() { }   // keine Instanzen

    public static int summe(int a, int b) {
        aufrufe++;
        return a + b;
    }

    public static double summe(double a, double b) {
        aufrufe++;
        return a + b;
    }

    public static int summe(int... werte) {
        aufrufe++;
        int s = 0;
        for (int w : werte) s += w;
        return s;
    }
}`,
  });

  E.bulletsCode({
    titel: 'Kontrollstrukturen',
    punkte: [
      '**if / else if / else** für Verzweigungen',
      '**switch-Ausdruck** (Java 14+): mit Pfeilen, ohne break, liefert einen Wert',
      '**for** mit Zähler, **for-each** über Arrays und Collections',
      '**while** prüft vorher, **do-while** läuft mindestens einmal',
      '**break** und **continue** sparsam einsetzen',
    ],
    label: 'lektion03/Kontrollstrukturen.java',
    code: `static String wochentag(int tag) {
    return switch (tag) {
        case 1, 2, 3, 4, 5 -> "Werktag";
        case 6, 7 -> "Wochenende";
        default -> throw new IllegalArgumentException();
    };
}

for (int i = 1; i <= 15; i++) {
    System.out.println(fizzBuzz(i));
}

int zahl = 2;
while (zahl <= 50) {
    if (istPrimzahl(zahl)) System.out.print(zahl + " ");
    zahl++;
}`,
  });

  await E.cards({
    titel: 'Mini-Projekt: Konsolen-Bibliothek',
    karten: [
      { icon: 'FaBook', h: 'Medium', t: ['Automatische ID über einen static-Zähler', 'ausleihen() / zurueckgeben() liefern boolean', 'toString() für die Ausgabe'] },
      { icon: 'FaListCheck', h: 'BibliothekKonsole', t: ['Array mit bis zu 100 Medien', 'hinzufuegen, finde(id), auflisten', 'Menü-Schleife mit switch'] },
      { icon: 'FaTerminal', h: 'Eingabe', t: ['Scanner(System.in) mit try-with-resources', 'Fehleingaben abfangen (NumberFormatException)', 'Kein Absturz bei falscher ID'] },
    ],
    notes: 'Bewusst noch mit Array – in Lektion 5 ersetzen wir es durch eine List und sehen den Unterschied.',
  });

  await E.uebung({
    nr: 3, titel: 'Methoden, Kontrollfluss und Mini-Projekt', dauer: '60 min', datei: 'uebungen/03-java-basics-variablen-methoden-kontrollstrukturen.md',
    aufgaben: ['Rechner mit überladenen summe-Methoden und static-Zähler', 'bewerte, wochentag (switch), fizzBuzz', 'Medium-Klasse mit automatischer ID', 'Konsolenmenü: auflisten, ausleihen, zurückgeben', 'Optional: istPrimzahl, Countdown, Medien hinzufügen, Suche'],
  });

  // ------------------------------------------------------------ Lektion 4
  await E.chapter({
    nr: 4, tag: 1, titel: 'Vererbung, Interfaces, abstrakte Klassen', icon: 'FaSitemap',
    ziele: ['Super- und Subklassen modellieren (extends, super)', 'Interfaces als Verträge einsetzen', 'Abstrakte Klassen und Methoden verwenden', 'Polymorphie nutzen'],
  });

  E.flow({
    titel: 'Unsere Medien-Hierarchie',
    schritte: [
      { h: 'Medium', t: 'abstract: titel, jahr, abstract beschreibung()' },
      { h: 'Buch', t: 'extends Medium implements Ausleihbar' },
      { h: 'E_Book', t: 'extends Buch – 14 Tage, keine Gebühr' },
    ],
    unten: [
      '**Dvd** extends Medium implements Ausleihbar (7 Tage, 1 €/Tag Verspätung)',
      '**Zeitschrift** extends Medium – nicht ausleihbar (Präsenzbestand)',
      '**Ausleihbar** ist ein Interface: leihfristTage() plus Default-Methoden für Gebühren',
      'Faustregel: **„ist ein“** → Vererbung, **„kann“** → Interface',
    ],
  });

  E.bulletsCode({
    titel: 'Abstrakte Klasse und Subklasse',
    punkte: [
      '**abstract class:** nicht instanziierbar, darf Zustand und Implementierung enthalten',
      '**abstract Methode:** jede konkrete Subklasse muss sie implementieren',
      '**super(...)** ruft den Konstruktor der Oberklasse auf – als erste Anweisung',
      '**@Override** lässt den Compiler prüfen, dass wirklich überschrieben wird',
      '**final Methode:** darf nicht überschrieben werden (Template Method)',
    ],
    label: 'lektion04 – vereinfachter Auszug',
    code: `public abstract class Medium {
    private final String titel;
    protected Medium(String titel) { this.titel = titel; }

    public abstract String beschreibung();

    public final String kurzinfo() {
        return "[" + getClass().getSimpleName() + "] "
               + beschreibung();
    }
}

public class Buch extends Medium implements Ausleihbar {
    private final String autor;

    public Buch(String titel, String autor) {
        super(titel);
        this.autor = autor;
    }

    @Override
    public String beschreibung() { return getTitel() + " von " + autor; }

    @Override
    public int leihfristTage() { return 28; }
}`,
    codeSize: 12,
  });

  E.bulletsCode({
    titel: 'Interfaces und Polymorphie',
    punkte: [
      'Ein Interface beschreibt einen **Vertrag**: was eine Klasse kann',
      'Eine Klasse kann **viele** Interfaces implementieren',
      '**default**-Methoden liefern eine Standard-Implementierung',
      '**Polymorphie:** gleicher Aufruf, Verhalten abhängig vom echten Objekttyp',
      '**Pattern Matching:** if (m instanceof Ausleihbar a)',
    ],
    label: 'lektion04/Ausleihbar.java + PolymorphieDemo.java',
    code: `public interface Ausleihbar {
    int leihfristTage();

    default double gebuehrProTagVerspaetung() {
        return 0.50;
    }
}

Medium[] bestand = { new Buch(...), new Dvd(...),
                     new Zeitschrift(...) };

for (Medium m : bestand) {
    System.out.println(m.kurzinfo());   // dynamische Bindung
    if (m instanceof Ausleihbar a) {
        System.out.println("  Frist: " + a.leihfristTage());
    }
}`,
  });

  E.table({
    titel: 'Abstrakte Klasse oder Interface?',
    kopf: ['Kriterium', 'Abstrakte Klasse', 'Interface'],
    breiten: [3.2, 4.5, 4.43],
    zeilen: [
      ['Mehrfachvererbung', 'nein – genau eine Oberklasse', 'ja – beliebig viele'],
      ['Zustand (Felder)', 'ja', 'nur Konstanten'],
      ['Konstruktor', 'ja', 'nein'],
      ['Implementierung', 'ja', 'default- und static-Methoden'],
      ['Semantik', '„ist ein“ – gemeinsame Basis', '„kann“ – Fähigkeit oder Rolle'],
      ['Beispiel', 'Medium', 'Ausleihbar, Comparable, Runnable'],
    ],
  });

  await E.uebung({
    nr: 4, titel: 'Medien-Hierarchie modellieren', dauer: '60 min', datei: 'uebungen/04-vererbung-interfaces-abstrakte-klassen.md',
    aufgaben: ['Abstrakte Klasse Medium mit kurzinfo()', 'Buch, Dvd, Zeitschrift als Subklassen', 'Interface Ausleihbar mit Default-Methoden', 'PolymorphieDemo mit Pattern Matching', 'Optional: E_Book mit super.beschreibung(), sealed classes'],
  });

  // ------------------------------------------------------------ Lektion 5
  await E.chapter({
    nr: 5, tag: 2, titel: 'Java Collections und Streams', icon: 'FaFilter',
    ziele: ['Listen, Mengen und Maps einsetzen', 'Generics und Typsicherheit verstehen', 'Die Stream-API kennenlernen', 'Mit filter, map und collect arbeiten'],
  });

  await E.cards({
    titel: 'Das Collections-Framework',
    karten: [
      { icon: 'FaListCheck', h: 'List', t: ['geordnet, Duplikate erlaubt, Index-Zugriff', 'ArrayList (Standard), LinkedList', 'List.of(...) ist unveränderlich'] },
      { icon: 'FaPuzzlePiece', h: 'Set', t: ['keine Duplikate (equals/hashCode)', 'HashSet (schnell), TreeSet (sortiert)', 'LinkedHashSet (Einfügereihenfolge)'] },
      { icon: 'FaKey', h: 'Map', t: ['Schlüssel → Wert, Schlüssel eindeutig', 'HashMap, TreeMap, LinkedHashMap', 'get, put, getOrDefault, merge'] },
    ],
    notes: 'Immer gegen das Interface programmieren: List<String> l = new ArrayList<>(); — so bleibt die Implementierung austauschbar.',
  });

  E.bulletsCode({
    titel: 'Records und Generics',
    punkte: [
      '**record:** unveränderlicher Datenträger – Konstruktor, Getter, equals, hashCode und toString werden erzeugt',
      '**Generics:** Typparameter <T> – Fehler fallen beim Kompilieren auf, nicht zur Laufzeit',
      '**Diamond-Operator:** new ArrayList<>()',
      '**Wildcards:** ? extends Number (lesen), ? super T (schreiben)',
    ],
    label: 'lektion05/Buch.java + Regal.java',
    code: `public record Buch(String isbn, String titel, String autor,
                   int jahr, Genre genre, double preis) { }

public class Regal<T> {
    private final List<T> faecher = new ArrayList<>();

    public boolean einstellen(T element) { ... }

    public Optional<T> findeErstes(Predicate<? super T> p) {
        for (T t : faecher) if (p.test(t)) return Optional.of(t);
        return Optional.empty();
    }
}

Regal<Buch> itRegal = new Regal<>(3);
itRegal.einstellen(buch);        // ok
itRegal.einstellen("Text");      // Compilerfehler!`,
  });

  E.flow({
    titel: 'Die Stream-Pipeline',
    schritte: [
      { h: 'Quelle', t: 'buecher.stream()' },
      { h: 'filter', t: 'b -> b.genre() == IT' },
      { h: 'map', t: 'Buch::titel' },
      { h: 'sorted', t: 'natürliche Ordnung' },
      { h: 'collect / toList', t: 'Ergebnis erzeugen' },
    ],
    codeUnten: `List<String> itTitel = buecher.stream()
        .filter(b -> b.genre() == Genre.IT)
        .map(Buch::titel)
        .sorted()
        .toList();        // [Clean Code, Design Patterns, Effective Java, Spring in Action]`,
    notes: 'Streams sind lazy: Erst die Endoperation stößt die Verarbeitung an. Ein Stream kann nur einmal konsumiert werden.',
  });

  E.codeSlide({
    titel: 'Typische Stream-Operationen',
    label: 'lektion05/StreamsDemo.java',
    code: `// Durchschnittspreis aller Bücher nach 2000
buecher.stream().filter(b -> b.jahr() > 2000)
        .mapToDouble(Buch::preis).average().orElse(0.0);

// Teuerstes Buch
Optional<Buch> top = buecher.stream().max(Comparator.comparingDouble(Buch::preis));

// Gruppieren und zählen
Map<Genre, Long> proGenre = buecher.stream()
        .collect(Collectors.groupingBy(Buch::genre, Collectors.counting()));

// Autoren ohne Duplikate als String
String autoren = buecher.stream().map(Buch::autor).distinct().sorted()
        .collect(Collectors.joining(", "));

// Aufteilen in günstig und teuer
Map<Boolean, List<Buch>> teile = buecher.stream()
        .collect(Collectors.partitioningBy(b -> b.preis() < 20));`,
    hinweise: ['**filter:** Elemente auswählen', '**map:** umwandeln', '**collect:** in Liste, Map oder String sammeln', '**groupingBy:** wie GROUP BY in SQL', '**anyMatch / allMatch:** Prüfungen', '**Optional:** Ergebnis kann fehlen – kein null'],
    codeSize: 12,
  });

  await E.uebung({
    nr: 5, titel: 'Collections, Generics und Streams', dauer: '60 min', datei: 'uebungen/05-collections-und-streams.md',
    aufgaben: ['Set und Map mit den Beispieldaten ausprobieren', 'Zählen mit merge, Sortieren mit Comparator', 'Fünf Stream-Aufgaben (a–e): filter, map, max, groupingBy', 'Optional: generische Klasse Regal<T>', 'Optional: Stream-Aufgaben f–h, summaryStatistics, peek'],
  });

  // ------------------------------------------------------------ Lektion 6
  await E.chapter({
    nr: 6, tag: 2, titel: 'Einführung in das Spring Framework', icon: 'FaLeaf',
    ziele: ['Inversion of Control und Dependency Injection verstehen', 'Projekt mit dem Spring Initializr erstellen', 'Hauptklasse und Konfiguration kennen', 'Den ersten REST-Endpunkt bauen'],
  });

  await E.compare({
    titel: 'Inversion of Control und Dependency Injection',
    links: { icon: 'FaTriangleExclamation', h: 'Ohne DI', code: `public class HelloController {
    // fest verdrahtet: schwer zu testen,
    // schwer auszutauschen
    private final GrussService service
            = new GrussService();
}` },
    rechts: { icon: 'FaCircleCheck', h: 'Mit DI (Spring)', code: `@RestController
public class HelloController {
    private final GrussService service;

    // Spring übergibt die Bean
    public HelloController(GrussService s) {
        this.service = s;
    }
}` },
    fazit: 'Der Container (ApplicationContext) erzeugt die Objekte (Beans) und verbindet sie. Bevorzugt wird Konstruktor-Injection.',
  });

  await E.cards({
    titel: 'Spring Boot = Spring + Konventionen',
    karten: [
      { icon: 'FaBoxOpen', h: 'Starter', t: 'Abhängigkeitspakete wie spring-boot-starter-webmvc und -data-jpa mit passenden Versionen.' },
      { icon: 'FaGears', h: 'Auto-Configuration', t: 'Erkennt den Classpath und konfiguriert Webserver, DataSource und Jackson automatisch.' },
      { icon: 'FaServer', h: 'Eingebetteter Server', t: 'Tomcat steckt im JAR – java -jar app.jar genügt.' },
      { icon: 'FaPenToSquare', h: 'Externe Konfiguration', t: 'application.properties oder .yml, Profile, Umgebungsvariablen.' },
    ],
    notes: 'Spring Boot 4 (seit Ende 2025) basiert auf Spring Framework 7, Jakarta EE 11 und Jackson 3; Mindestversion Java 17, wir nutzen die aktuelle LTS-Version Java 25. Viele Firmenprojekte laufen noch auf 17 oder 21; der Code der Schulung nutzt nur Sprachmittel, die es schon in Java 21 gibt.',
  });

  E.bulletsCode({
    titel: 'Spring Initializr und Hauptklasse',
    punkte: [
      '**start.spring.io** oder direkt in der IDE',
      'Maven, Java 25, Spring Boot 4.2.x',
      'Dependencies: Spring Web, DevTools (später: JPA, H2, Validation, WebSocket)',
      '**@SpringBootApplication** = @Configuration + @EnableAutoConfiguration + @ComponentScan',
      'Der Component Scan startet beim **Paket der Hauptklasse** – alle Klassen darunter ablegen',
    ],
    label: 'BibliothekApplication.java',
    code: `package de.schulung.bibliothek;

@SpringBootApplication
@ConfigurationPropertiesScan
public class BibliothekApplication {

    public static void main(String[] args) {
        SpringApplication.run(BibliothekApplication.class, args);
    }
}

# application.properties
spring.application.name=bibliothek-api
server.port=8080`,
  });

  E.bulletsCode({
    titel: 'Der erste REST-Endpunkt',
    punkte: [
      '**@RestController:** Rückgabewerte werden direkt in die HTTP-Antwort geschrieben (JSON)',
      '**@GetMapping** bildet einen Pfad auf eine Methode ab',
      '**@RequestParam:** ?name=Anna',
      '**@PathVariable:** /hello/json/{name}',
      'Testen im Browser, mit curl -i oder dem HTTP-Client der IDE',
    ],
    label: 'hello/HelloController.java',
    code: `@RestController
public class HelloController {

    private final GrussService grussService;

    public HelloController(GrussService grussService) {
        this.grussService = grussService;
    }

    @GetMapping("/hello")
    public String hallo(@RequestParam(defaultValue = "Welt")
                        String name) {
        return grussService.gruss(name);
    }

    @GetMapping("/hello/json/{name}")
    public Map<String, Object> json(@PathVariable String name) {
        return Map.of("gruss", grussService.gruss(name),
                      "laenge", name.length());
    }
}`,
  });

  await E.uebung({
    nr: 6, titel: 'Spring-Boot-Projekt und erster Endpunkt', dauer: '45 min', datei: 'uebungen/06-einfuehrung-spring.md',
    aufgaben: ['Projekt bibliothek-api mit dem Initializr erzeugen', 'Starten, Port ändern, @SpringBootApplication erklären', 'GrussService + HelloController mit drei Endpunkten', 'Mit Browser und curl testen', 'Optional: Gedankenexperiment zu DI, Actuator'],
  });
};
