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
2. Was wollen Sie nach dieser Schulung können? (konkret, z. B. „eine REST-API mit Datenbank bauen“)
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

<details>
<summary><strong>Lösung Aufgabe 1</strong></summary>

Beide Befehle müssen Java 25 zeigen. Beispiel mit Temurin 25 unter macOS:

```
$ java -version
openjdk version "25.0.5.1" 2026-11-17 LTS
OpenJDK Runtime Environment Temurin-25.0.5.1+2 (build 25.0.5.1+2-LTS)
OpenJDK 64-Bit Server VM Temurin-25.0.5.1+2 (build 25.0.5.1+2-LTS, mixed mode, sharing)

$ mvn -version
Apache Maven 3.10.3 (...)
Maven home: /opt/homebrew/Cellar/maven/3.10.3/libexec
Java version: 25.0.5.1, vendor: Eclipse Adoptium, runtime: /Library/Java/JavaVirtualMachines/temurin-25.jdk/Contents/Home
```

- Die Versionsnummern nach der 25 und der Anbieter (Temurin, Oracle, Homebrew …) dürfen abweichen. Wichtig ist die **25** vorne.
- `mvn -version` zeigt in der Zeile **Java version**, mit welchem JDK Maven baut. Maven nimmt das JDK aus `JAVA_HOME`, nicht unbedingt das `java` aus dem `PATH`. Zeigen die beiden Befehle unterschiedliche Versionen, zeigt `JAVA_HOME` auf ein anderes JDK als der `PATH`.
- Maven braucht mindestens Version 3.9. Ältere Versionen funktionieren mit den Plugins der Schulung nicht zuverlässig.

</details>

<details>
<summary><strong>Lösung Aufgabe 2</strong></summary>

Vollständiges Projekt: [`code/01-hello-maven`](../code/01-hello-maven)

**Schritt 1 – Projekt anlegen.** Der Archetype erzeugt diese Dateien:

```
hello-maven/
├── .mvn/
│   ├── jvm.config
│   └── maven.config
├── pom.xml
└── src/
    ├── main/java/de/schulung/App.java
    └── test/java/de/schulung/AppTest.java
```

`App.java` und `AppTest.java` sind Beispiele der Vorlage. Sie können bleiben oder gelöscht werden.

In IntelliJ: *File → New → Project*, links **Maven Archetype** wählen. Dann:
- **Name:** `hello-maven`, **JDK:** 25
- **Archetype:** `org.apache.maven.archetypes:maven-archetype-quickstart`, **Version:** 1.5
- unter *Advanced Settings*: **GroupId** `de.schulung`, **ArtifactId** `hello-maven`

Ein im Terminal erzeugtes Projekt öffnen Sie mit *File → Open* und der `pom.xml` (als Projekt öffnen).

**Schritt 2 – Java-Version.** In der `pom.xml` die 17 durch 25 ersetzen:

```xml
<properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
</properties>
```

Danach in IntelliJ das Maven-Projekt neu laden: das Maven-Symbol oben rechts im Editor oder im Maven-Fenster *Reload All Maven Projects*. Steht beim Start „JDK isn't specified for module“, ist dem Projekt kein JDK zugeordnet: *Project Structure* öffnen (**⌘;** / **Ctrl+Alt+Shift+S**), unter *Project* bei **SDK** das JDK 25 wählen.

**Schritt 3 – Klasse `HelloMaven`** in `src/main/java/de/schulung/hello/HelloMaven.java`:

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

**Schritt 4 – Starten.**

Aus der IDE: das grüne ▶ neben `main` → *Run 'HelloMaven.main()'*. Programmargumente tragen Sie unter *Run → Edit Configurations…* bei **Program arguments** ein, z. B. `a b c`.

Ausgabe (mit den Argumenten `a b c`):

```
Hallo <Ihr Benutzername>!
Dieses Programm läuft auf Java 25.0.5.1
Anzahl Programm-Argumente: 3
```

Über Maven, mit Angabe der Hauptklasse:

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

</details>

<details>
<summary><strong>Lösung Aufgabe 3</strong></summary>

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

</details>

<details>
<summary><strong>Lösung Bonus</strong></summary>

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

</details>
