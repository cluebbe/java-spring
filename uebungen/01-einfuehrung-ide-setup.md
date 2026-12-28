# Lektion 1 – Einführung, Kennenlernen, IDE-Setup

**Tag 1 · Vormittag · ca. 30 Minuten Übungszeit**

> **Im Kurs:** Aufgabe 1 und 2
>
> **Optional, zum Nacharbeiten:** Aufgabe 3 (Maven-Phasen zeigt die Kursleitung live)

## Lernziele

- Sie haben eine lauffähige Entwicklungsumgebung (JDK 25, IDE, Maven).
- Sie können ein Maven-Projekt anlegen, bauen und starten.
- Sie kennen den Aufbau eines Maven-Projekts und die Rolle der `pom.xml`.

## Vorab: Ziele und Erwartungen

Notieren Sie für sich (2 Minuten), danach kurze Runde:

1. Was ist Ihr beruflicher Hintergrund, welche Sprachen kennen Sie?
2. Was wollen Sie nach dieser Woche können? (konkret, z. B. „eine REST-API mit Datenbank bauen“)
3. Welches Thema der Agenda ist für Sie am wichtigsten?

---

## Aufgabe 1 – Werkzeuge prüfen

Öffnen Sie ein Terminal und prüfen Sie die installierten Versionen:

```bash
java -version
mvn -version
```

Falls `mvn` fehlt: Die IDE (IntelliJ IDEA oder Eclipse) bringt meist ein eigenes Maven mit. Alternativ kann der Maven Wrapper (`./mvnw`) eines Projekts genutzt werden.

> **Typischer Fehler: falsche Java-Version**
>
> ```
> java.lang.UnsupportedClassVersionError: ... has been compiled by a more recent version of the Java Runtime
> (class file version 69.0), this version of the Java Runtime only recognizes class file versions up to 65.0
> ```
>
> **Ursache:** Der Code wurde für Java 25 kompiliert (Class-File-Version 69), läuft aber auf einer älteren Java-Version (65 = Java 21, 61 = Java 17).
>
> **Lösung:** Die Schulung braucht JDK 25.
> - Terminal: `java -version` und `mvn -version` müssen beide Java 25 zeigen. Sonst `JAVA_HOME` auf das JDK-25-Verzeichnis setzen und dessen `bin`-Ordner im `PATH` nach vorne stellen. Unter macOS z. B.: `export JAVA_HOME=$(/usr/libexec/java_home -v 25)`
> - IDE: Wählen Sie für das Projekt JDK 25 aus, auch für den Maven-Build.

## Aufgabe 2 – Erstes Maven-Projekt

1. Legen Sie ein neues Maven-Projekt an:
   - IntelliJ: *File → New → Project → Maven Archetype* (`maven-archetype-quickstart`, Version **1.5**) **oder**
   - Terminal:
     ```bash
     mvn archetype:generate -DgroupId=de.schulung -DartifactId=hello-maven \
         -DarchetypeArtifactId=maven-archetype-quickstart -DarchetypeVersion=1.5 \
         -DinteractiveMode=false
     ```
   - Wichtig: Geben Sie die Version 1.5 der Vorlage an. Ohne Angabe nimmt Maven eine sehr alte Vorlage mit JUnit 3.8.1, und `mvn package` bricht mit „The used JUnit Version 3.8.1 is not supported anymore“ ab.
2. Die Vorlage trägt Java 17 ein. Stellen Sie in der `pom.xml` die Java-Version auf 25 um (`maven.compiler.release`).
3. Schreiben Sie eine Klasse `de.schulung.hello.HelloMaven`. Sie soll ausgeben:
   - einen Gruß mit dem Benutzernamen (`System.getProperty("user.name")`)
   - die laufende Java-Version (`System.getProperty("java.version")`)
   - die Anzahl der übergebenen Programmargumente
4. Starten Sie das Programm aus der IDE **und** über Maven. Für Maven müssen Sie die Hauptklasse angeben, sonst bricht der Aufruf mit „The parameter 'mainClass' is missing or invalid“ ab:
   ```bash
   mvn compile exec:java -Dexec.mainClass=de.schulung.hello.HelloMaven
   mvn compile exec:java -Dexec.mainClass=de.schulung.hello.HelloMaven -Dexec.args="a b c"
   ```

## Aufgabe 3 – Maven verstehen · optional

Führen Sie nacheinander aus und beobachten Sie, was im Ordner `target/` passiert:

```bash
mvn clean
mvn compile
mvn package
```

Beantworten Sie:

- a) Wo liegen Quellcode und Tests in einem Maven-Projekt?
- b) Was ist der Unterschied zwischen `compile` und `package`?
- c) Was steht in `groupId`, `artifactId` und `version`?
- d) Wo speichert Maven heruntergeladene Bibliotheken?
- e) Vergleichen Sie Ihre erzeugte `pom.xml` mit der Folie „Maven: Projektstruktur und pom.xml“: Was ist gleich, was kommt dazu? Wozu dienen `dependencyManagement` und `pluginManagement`?

## Bonus – IDE-Produktivität

Finden Sie in Ihrer IDE die Tastenkürzel für: Klasse suchen, Code formatieren, Umbenennen (Refactor → Rename), Methode extrahieren, Programm starten, Debugger starten. Legen Sie eine Live-Template-Abkürzung `sout` → `System.out.println()` an (oder prüfen Sie, ob es sie schon gibt).

---

# Lösungen

### Lösung Aufgabe 2

Vollständiges Projekt: [`code/01-hello-maven`](../code/01-hello-maven)

```xml
<properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
</properties>
```

```java
package de.schulung.hello;

public class HelloMaven {

    public static void main(String[] args) {
        String javaVersion = System.getProperty("java.version");
        String user = System.getProperty("user.name");

        System.out.println("Hallo " + user + "!");
        System.out.println("Dieses Programm läuft auf Java " + javaVersion);
        System.out.println("Anzahl Programm-Argumente: " + args.length);
    }
}
```

Start über Maven, mit Angabe der Hauptklasse:

```bash
mvn compile exec:java -Dexec.mainClass=de.schulung.hello.HelloMaven -Dexec.args="a b c"
```

Bequemer: Die Hauptklasse einmal in der `pom.xml` eintragen. Der Block gehört in `<build>`, vor `<pluginManagement>`:

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.codehaus.mojo</groupId>
            <artifactId>exec-maven-plugin</artifactId>
            <version>3.8.0</version>
            <configuration>
                <mainClass>de.schulung.hello.HelloMaven</mainClass>
            </configuration>
        </plugin>
    </plugins>
    <pluginManagement>
        ...
    </pluginManagement>
</build>
```

Danach genügt `mvn compile exec:java`, mit Argumenten `mvn compile exec:java -Dexec.args="a b c"`. Die Musterlösung [`code/01-hello-maven`](../code/01-hello-maven) ist so konfiguriert:

```bash
cd code/01-hello-maven
mvn compile exec:java
mvn compile exec:java -Dexec.args="a b c"   # mit Argumenten
```

### Lösung Aufgabe 3

| Befehl | Wirkung |
|---|---|
| `mvn clean` | löscht `target/` |
| `mvn compile` | übersetzt `src/main/java` nach `target/classes` |
| `mvn package` | compile + Tests (`test`) + JAR in `target/hello-maven-1.0-SNAPSHOT.jar` |

- a) `src/main/java` (Code), `src/main/resources` (Konfiguration), `src/test/java` (Tests).
- b) `package` durchläuft alle vorherigen Phasen des Lebenszyklus (validate → compile → test → package) und erzeugt zusätzlich das Artefakt.
- c) Die **Koordinaten** des Projekts: Organisation (`de.schulung`), Projektname (`hello-maven`), Version. `-SNAPSHOT` bedeutet „Entwicklungsstand, noch nicht freigegeben“.
- d) Im lokalen Repository `~/.m2/repository`.
- e) **Gleich:** Koordinaten, `properties` (Java-Version, Encoding) und die Testabhängigkeit. **Dazu kommen:**
  - `name` und `url`: reine Beschreibung, für den Build ohne Bedeutung. Die `url` mit „FIXME“ kann man löschen.
  - `dependencyManagement` importiert die **JUnit-BOM** (Bill of Materials). Sie legt die Versionen aller JUnit-Teile an einer Stelle fest. Deshalb stehen bei `junit-jupiter-api` und `junit-jupiter-params` keine Versionen.
  - `pluginManagement` legt die **Versionen der Maven-Plugins** fest (clean, compiler, surefire, jar …). Ohne diese Angaben nimmt Maven die Standardversionen, die in der jeweiligen Maven-Version eingebaut sind. Mit festen Versionen baut das Projekt auf jedem Rechner gleich.
  - Spring-Boot-Projekte (ab Lektion 6) erben all das von `spring-boot-starter-parent`, deshalb ist ihre `pom.xml` kürzer.

### Lösung Bonus

Standard-Tastenkürzel (macOS / Windows und Linux). Je nach Version und eingestellter Tastaturbelegung („Keymap“) können sie abweichen. Sicher finden Sie jede Aktion über die Suche nach Aktionen: IntelliJ **⌘⇧A** / **Ctrl+Shift+A**, Eclipse **⌘3** / **Ctrl+3**.

| Aktion | IntelliJ IDEA | Eclipse |
|---|---|---|
| Klasse suchen | ⌘O / Ctrl+N | ⌘⇧T / Ctrl+Shift+T |
| Code formatieren | ⌘⌥L / Ctrl+Alt+L | ⌘⇧F / Ctrl+Shift+F |
| Umbenennen | ⇧F6 / Shift+F6 | ⌥⌘R / Alt+Shift+R |
| Methode extrahieren | ⌘⌥M / Ctrl+Alt+M | ⌥⌘M / Alt+Shift+M |
| Programm starten | ⌃R / Shift+F10 (zuletzt gestartet) | ⇧⌘F11 / Ctrl+F11 |
| Debugger starten | ⌃D / Shift+F9 (zuletzt gestartet) | ⌘F11 / F11 |

Die aktuelle Klasse mit `main` startet IntelliJ mit ⌃⇧R / Ctrl+Shift+F10 (Debug: ⌃⇧D). Am einfachsten geht es über das grüne ▶ neben der `main`-Methode.

**Live-Template `sout`:**
- **IntelliJ:** Es gibt `sout` schon. `sout` tippen und ↩ oder Tab drücken. Eigene Vorlagen legen Sie unter *Settings → Editor → Live Templates* an, dort finden Sie auch die vorhandenen (`main`, `fori`, `soutv` …).
- **Eclipse:** Die eingebaute Vorlage heißt `syso`, ausgelöst mit Ctrl+Space. Unter *Preferences → Java → Editor → Templates* können Sie mit *New…* eine Vorlage `sout` mit dem Muster `System.out.println(${cursor});` anlegen.
