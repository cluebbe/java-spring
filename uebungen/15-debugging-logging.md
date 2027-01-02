# Lektion 15 – Debugging und Logging

**Tag 4 · Mittag · ca. 30 Minuten Übungszeit**

> **Im Kurs:** Aufgabe 1, Aufgabe 3 (Nr. 1–3, nur `BuchService`)
>
> **Optional, zum Nacharbeiten:** Aufgabe 2 (Live-Demo der Kursleitung), Aufgabe 3 (übrige Klassen und Nr. 4), Aufgabe 4

## Lernziele

- Sie nutzen den IDE-Debugger: Breakpoints, Step Over/Into/Out, Variablen, Watches, bedingte Breakpoints.
- Sie loggen mit SLF4J auf passenden Levels und mit Platzhaltern.
- Sie konfigurieren Log-Level und Log-Dateien in Spring Boot und kennen Log4j2 als Alternative.

---

## Aufgabe 1 – Fehlersuche mit dem Debugger

Die Klasse [`NotenStatistik`](../code/java-basics/src/main/java/de/schulung/lektion15/NotenStatistik.java) enthält **drei Fehler**.
Für die Noten `[1.0, 2.0, 3.0, 4.0]` ist **erwartet** `Durchschnitt: 2.50, Beste: 1.0, Bestanden: 4`.
**Tatsächlich** erscheint `Durchschnitt: 2.25, Beste: 0.0, Bestanden: 3`.

Finden Sie die Fehler **nur mit dem Debugger** (nicht durch scharfes Hinsehen):

1. Setzen Sie einen Breakpoint in `durchschnitt` und starten Sie im Debug-Modus.
2. Gehen Sie mit **Step Over** durch die Schleife. Beobachten Sie `i` und `summe`.
3. Legen Sie eine **Watch** auf `noten.get(i)` an.
4. Setzen Sie in `bestanden` einen **bedingten Breakpoint** `n == 4.0`.
5. Nutzen Sie **Evaluate Expression**, um `n <= 4.0` auszuprobieren.

Korrigieren Sie die Fehler und notieren Sie, welches Debugger-Feature Ihnen jeweils geholfen hat.

## Aufgabe 2 – Spring-Anwendung debuggen · optional

1. Starten Sie `BibliothekApplication` im Debug-Modus.
2. Setzen Sie einen Breakpoint in `AusleiheService.ausleihen`.
3. Leihen Sie per Oberfläche oder `curl` ein Buch aus. Untersuchen Sie im Debugger:
   - den **Call Stack**: Über welche Klassen kommt der Aufruf vom `DispatcherServlet` bis zu Ihrem Code?
   - Warum tauchen Klassen mit `$$SpringCGLIB$$` auf?
4. Lösen Sie einen Konflikt aus (Buch zweimal ausleihen). Setzen Sie einen **Exception-Breakpoint** auf `KonfliktException`.

## Aufgabe 3 – Logging mit SLF4J

1. Fügen Sie `BuchService` und `AusleiheService` einen Logger hinzu:
   ```java
   private static final Logger log = LoggerFactory.getLogger(BuchService.class);
   ```
2. Loggen Sie:
   - `DEBUG`: Suchparameter in `suche(...)`
   - `INFO`: angelegte und gelöschte Bücher
   - `INFO`: fachliche Konflikte (im `GlobalExceptionHandler`)
   - `WARN`: fehlgeschlagener WebSocket-Versand
3. Konfigurieren Sie in `application.properties`:
   - Root-Level `INFO`, eigenes Paket `DEBUG`
   - Ausgabe zusätzlich in `logs/bibliothek.log`
4. Schalten Sie die SQL-Ausgabe von Hibernate inklusive Parameter ein und wieder aus.

## Aufgabe 4 – Was ist hier falsch? · optional

```java
log.debug("Gefunden: " + buecher.size() + " Bücher: " + buecher);
System.out.println("Fehler!");
log.error("Fehler beim Speichern");
log.info("Passwort für " + user + " ist " + passwort);
} catch (Exception e) { log.error(e.getMessage()); }
```

## Bonus

Wechseln Sie von Logback auf **Log4j2**: `spring-boot-starter-logging` ausschließen und `spring-boot-starter-log4j2` hinzufügen. Was ändert sich am Code? (Antwort: nichts, warum?)

---

# Lösungen

<details>
<summary><strong>Lösung Aufgabe 1</strong></summary>

Korrigierte Fassung: [`NotenStatistikKorrigiert.java`](../code/java-basics/src/main/java/de/schulung/lektion15/NotenStatistikKorrigiert.java)

`code/java-basics/src/main/java/de/schulung/lektion15/NotenStatistikKorrigiert.java`:

```java
package de.schulung.lektion15;

import java.util.List;

/**
 * Lektion 15 – Lösung: korrigierte Version der {@link NotenStatistik}.
 * (Ohne Logging-Abhängigkeit; das Logging-Beispiel steht im Spring-Projekt.)
 */
public final class NotenStatistikKorrigiert {

    private NotenStatistikKorrigiert() {
    }

    public static double durchschnitt(List<Double> noten) {
        if (noten.isEmpty()) {
            throw new IllegalArgumentException("Keine Noten vorhanden");
        }
        double summe = 0;
        for (int i = 0; i < noten.size(); i++) {      // Fix 1: Index beginnt bei 0
            summe += noten.get(i);
        }
        return summe / noten.size();
    }

    public static double beste(List<Double> noten) {
        double beste = Double.MAX_VALUE;              // Fix 2: Startwert darf nicht kleiner als alle Noten sein
        for (double n : noten) {
            if (n < beste) {
                beste = n;
            }
        }
        return beste;
    }

    public static int bestanden(List<Double> noten) {
        int anzahl = 0;
        for (double n : noten) {
            if (n <= 4.0) {                           // Fix 3: 4.0 ist bestanden (Grenzwert!)
                anzahl++;
            }
        }
        return anzahl;
    }

    public static void main(String[] args) {
        List<Double> noten = List.of(1.0, 2.0, 3.0, 4.0);
        System.out.printf("Durchschnitt: %.2f, Beste: %.1f, Bestanden: %d%n",
                durchschnitt(noten), beste(noten), bestanden(noten));
    }
}
```

Ausgabe vorher und nachher (auf deutschen Systemen mit Komma):

```
Durchschnitt: 2,25, Beste: 0,0, Bestanden: 3
Durchschnitt: 2,50, Beste: 1,0, Bestanden: 4
```

| Fehler | Ursache | Fix | Hilfreich |
|---|---|---|---|
| 1 | Die Schleife beginnt bei `i = 1`, die erste Note fehlt in der Summe. | `int i = 0` | **Step Over** + Variablen: Nach dem ersten Durchlauf ist `i` 1 und `summe` 2.0 statt 1.0. Die **Watch** auf `noten.get(i)` zeigt 2.0, die erste Note wird übersprungen. |
| 2 | `beste` startet bei `0`. Keine Note ist kleiner als 0, also bleibt es bei 0. | `Double.MAX_VALUE` oder die erste Note als Startwert | Breakpoint in `beste`, Step Over: `n < beste` ist bei jeder Note `false`, `beste` bleibt 0.0. |
| 3 | `n < 4.0`: Die Note 4,0 zählt nicht als bestanden. | `n <= 4.0` | **Bedingter Breakpoint** `n == 4.0` hält nur bei der letzten Note. **Evaluate Expression** zeigt: `n < 4.0` ist `false`, `n <= 4.0` ist `true`. |

Die korrigierte Fassung prüft zusätzlich eine leere Liste. Ohne die Prüfung liefert `durchschnitt` dann `NaN` (0 / 0).

**Die Debugger-Funktionen in IntelliJ** (in Klammern Eclipse):

| Aktion | IntelliJ (macOS / Windows) | Eclipse |
|---|---|---|
| Breakpoint setzen | Klick in den linken Rand neben die Zeilennummer, oder ⌘F8 / Ctrl+F8 | Doppelklick in den Rand, ⇧⌘B / Ctrl+Shift+B |
| Im Debug-Modus starten | Käfer-Symbol neben `main` → *Debug*, oder ⌃D / Shift+F9 | ⌘F11 / F11 |
| Step Over (nächste Zeile) | F8 | F6 |
| Step Into (in die Methode) | F7 | F5 |
| Weiterlaufen bis zum nächsten Breakpoint | ⌥⌘R / F9 | F8 |
| Watch anlegen | im Debug-Fenster bei *Variables* auf **+** klicken, `noten.get(i)` eingeben | *Expressions*-Ansicht → *Add new expression* |
| Bedingter Breakpoint | Rechtsklick auf den roten Punkt → *Condition*: `n == 4.0` | Rechtsklick → *Breakpoint Properties* → *Conditional* |
| Evaluate Expression | ⌥F8 / Alt+F8, Ausdruck eingeben, *Evaluate* | Ausdruck markieren → ⇧⌘I / Ctrl+Shift+I (*Inspect*) |

Vergleiche von `double` mit `==` sind nur bei exakt darstellbaren Werten wie 4.0 verlässlich. Bei berechneten Werten besser mit einer kleinen Toleranz vergleichen.

</details>

<details>
<summary><strong>Lösung Aufgabe 2</strong></summary>

1. `BibliothekApplication` mit dem Käfer-Symbol neben `main` starten.
2. Breakpoint auf die erste Zeile in `AusleiheService.ausleihen`.
3. Ausleihen auslösen:
   ```bash
   curl -i -X POST localhost:8080/api/ausleihen -H "Content-Type: application/json" \
        -d '{"buchId":3,"mitglied":"carla"}'
   ```
   `curl` wartet, bis der Debugger weiterläuft.

   **Call Stack** (im Debug-Fenster links, *Frames*; von unten nach oben gelesen, vereinfacht):
   ```
   AusleiheService.ausleihen                  ← Ihr Code, hier steht der Breakpoint
   AusleiheService$$SpringCGLIB$$0.ausleihen  ← Proxy (@Transactional)
   AusleiheFacade.ausleihen
   AusleiheFacade$$SpringCGLIB$$0.ausleihen   ← Proxy (@Transactional)
   AusleiheController.ausleihen
   … Reflection (Method.invoke) …
   InvocableHandlerMethod.invokeForRequest
   RequestMappingHandlerAdapter.invokeHandlerMethod
   DispatcherServlet.doDispatch
   FrameworkServlet.service / HttpServlet.service
   … Tomcat-Filter und Connector …
   Thread.run                                 ← Tomcat-Arbeitsthread „http-nio-8080-exec-…“
   ```
   IntelliJ blendet Bibliotheksklassen grau ein oder fasst sie zusammen. Mit dem Filter-Symbol über der Liste lassen sie sich ganz ausblenden.

   **Warum `$$SpringCGLIB$$`?** `AusleiheService` und `AusleiheFacade` sind `@Transactional`. Spring erzeugt beim Start für jede solche Bean eine **Proxy-Unterklasse** und injiziert diese statt des Originals. Der Proxy öffnet vor dem Methodenaufruf die Transaktion und committet danach, bei einer Exception rollt er zurück. Folgen:
   - Ein Aufruf **innerhalb** derselben Klasse (`this.andereMethode()`) läuft nicht durch den Proxy. Ein `@Transactional` an der aufgerufenen Methode greift dort nicht.
   - `private` und `final` Methoden kann der Proxy nicht überschreiben, `@Transactional` wirkt bei ihnen nicht.
   - Dieselbe Technik steckt hinter `@Async`, `@Cacheable` und dem Request-Scope-Proxy aus Lektion 7.
4. **Exception-Breakpoint:** *Run → View Breakpoints…* (⇧⌘F8 / Ctrl+Shift+F8) → **+** → *Java Exception Breakpoints* → `KonfliktException` wählen. Danach dasselbe Buch ein zweites Mal ausleihen. Der Debugger hält an der Zeile `throw new KonfliktException(...)` in `AusleiheService.ausleihen`, **bevor** der `GlobalExceptionHandler` daraus die 409-Antwort macht. Im Debug-Fenster sind alle Variablen zu dem Zeitpunkt sichtbar, etwa `buch` und `mitglied`. Das hilft, wenn man nicht weiß, **wo** eine Exception entsteht.

   In Eclipse: *Run → Add Java Exception Breakpoint…*

</details>

<details>
<summary><strong>Lösung Aufgabe 3</strong></summary>

1. Die Logger in der Musterlösung:
   - [`BuchService`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/buch/BuchService.java) und [`AusleiheService`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/ausleihe/AusleiheService.java): `private static final Logger log = LoggerFactory.getLogger(BuchService.class);` bzw. `AusleiheService.class`
   - [`GlobalExceptionHandler`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/fehler/GlobalExceptionHandler.java): ebenso
   - [`BroadcastHandler`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/websocket/BroadcastHandler.java): `LoggerFactory.getLogger(getClass())`, damit im Log der Name der Unterklasse steht (`ChatWebSocketHandler`, `EreignisWebSocketHandler`)
   - Import: `org.slf4j.Logger` und `org.slf4j.LoggerFactory`. Nicht `java.util.logging` oder `org.apache.logging` nehmen, auch wenn die IDE es anbietet.
2. Die Aufrufe:
   ```java
   // BuchService.suche
   log.debug("Suche titel='{}', genre={}, {}", titel, genre, pageable);
   // BuchService.anlegen und loeschen
   log.info("Buch angelegt: {}", gespeichert);
   log.info("Buch gelöscht: {}", buch);
   // AusleiheService.ausleihen
   log.debug("Neue Ausleihe für {}: {} bis {}", mitglied, buch.getTitel(), ausleihe.getFaelligAm());
   // GlobalExceptionHandler.konflikt
   log.info("Konflikt: {}", ex.getMessage());
   // BroadcastHandler.anAlleSenden
   log.warn("Senden an {} fehlgeschlagen: {}", s.getId(), e.getMessage());
   ```
   Warum `INFO` für Konflikte und nicht `WARN` oder `ERROR`? Ein Konflikt ist eine normale fachliche Antwort („Buch ist schon ausgeliehen“), kein Fehler der Anwendung. `ERROR` ist für Fälle, um die sich jemand kümmern muss.

   Im Log erscheint z. B.:
   ```
   DEBUG ... d.schulung.bibliothek.buch.BuchService   : Suche titel='java', genre=null, Page request [number: 0, size 3, sort: titel: ASC]
    INFO ... d.schulung.bibliothek.buch.BuchService   : Buch angelegt: Buch{id=11, isbn='978-0596009205', titel='Head First Java'}
    INFO ... d.s.b.fehler.GlobalExceptionHandler      : Konflikt: 'Clean Code' ist bereits ausgeliehen
    INFO ... d.schulung.bibliothek.buch.BuchService   : Buch gelöscht: Buch{id=11, isbn='978-0596009205', titel='Head First Java'}
   ```
   Spring kürzt lange Paketnamen (`d.s.b.`), damit die Spalte gleich breit bleibt.
3. In `application.properties`:
   ```properties
   logging.level.root=INFO
   logging.level.de.schulung.bibliothek=DEBUG
   logging.file.name=logs/bibliothek.log
   ```
   Die Datei `logs/bibliothek.log` entsteht relativ zum Arbeitsverzeichnis, beim Start aus IntelliJ also im Projektordner. Die Konsole zeigt weiterhin alles. Spring Boot rotiert die Datei ab 10 MB. `logs/` gehört in die `.gitignore`.
4. SQL mit Parametern **ein**:
   ```properties
   logging.level.org.hibernate.SQL=DEBUG
   logging.level.org.hibernate.orm.jdbc.bind=TRACE
   ```
   Ausgabe für `GET /api/buecher/2`:
   ```
   DEBUG ... org.hibernate.SQL                        :
       select
           b1_0.id,
           b1_0.autor,
           b1_0.erscheinungsjahr,
           b1_0.genre,
           b1_0.isbn,
           b1_0.titel
       from
           buch b1_0
       where
           b1_0.id=?
   TRACE ... org.hibernate.orm.jdbc.bind              : binding parameter (1:BIGINT) <- [2]
   ```
   Die Formatierung auf mehrere Zeilen kommt von `spring.jpa.properties.hibernate.format_sql=true`. **Aus:** die beiden Zeilen wieder mit `#` auskommentieren. Das Level lässt sich auch beim Start setzen, ohne die Datei zu ändern: `--logging.level.org.hibernate.SQL=DEBUG` als Programmargument.

   `logging.level.org.hibernate.SQL` ist besser als `spring.jpa.show-sql=true`: `show-sql` schreibt an Logback vorbei direkt auf die Konsole, ohne Zeitstempel und nicht in die Logdatei.

</details>

<details>
<summary><strong>Lösung Aufgabe 4</strong></summary>

1. `log.debug("Gefunden: " + buecher.size() + " Bücher: " + buecher);`
   Die String-Verkettung und `buecher.toString()` laufen **immer**, auch wenn DEBUG ausgeschaltet ist. Bei großen Listen kostet das spürbar Zeit und Speicher. Besser mit Platzhaltern, dann baut SLF4J den Text nur, wenn das Level aktiv ist: `log.debug("Gefunden: {} Bücher", buecher.size())`. Ganze Listen nicht loggen.
2. `System.out.println("Fehler!");`
   `System.out` umgeht Level, Format, Zeitstempel und Ziel: Die Zeile landet nicht in der Logdatei und lässt sich nicht abschalten. Außerdem sagt „Fehler!“ nichts.
3. `log.error("Fehler beim Speichern");`
   Kein Kontext: Was wurde gespeichert, welche ID, warum ist es schiefgegangen? Richtig z. B. `log.error("Speichern von Buch {} fehlgeschlagen", isbn, e)`.
4. `log.info("Passwort für " + user + " ist " + passwort);`
   **Niemals** Passwörter, Tokens oder andere Geheimnisse loggen. Logdateien lesen viele Leute, sie werden kopiert und lange aufbewahrt. Auch personenbezogene Daten nur loggen, wenn es nötig ist (DSGVO). Dazu kommt wieder die String-Verkettung.
5. `} catch (Exception e) { log.error(e.getMessage()); }`
   Der **Stacktrace geht verloren**, man sieht nicht, wo der Fehler entstand. `getMessage()` kann sogar `null` sein. Richtig: die Exception als **letztes** Argument übergeben, SLF4J gibt dann den Stacktrace aus:
   ```java
   } catch (DataAccessException e) {
       log.error("Speichern von Buch {} fehlgeschlagen", isbn, e);
       throw e;
   }
   ```
   Außerdem fängt `catch (Exception e)` alles und schluckt es. Der Aufrufer erfährt nichts vom Fehler. Nur fangen, was man behandeln kann, sonst weiterwerfen.

</details>

<details>
<summary><strong>Lösung Bonus</strong></summary>

In der `pom.xml` den Standard-Logging-Starter ausschließen und Log4j2 dazunehmen:

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc</artifactId>
    <exclusions>
        <exclusion>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-logging</artifactId>
        </exclusion>
    </exclusions>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-log4j2</artifactId>
</dependency>
```

Den Ausschluss bei allen Startern vornehmen, die `spring-boot-starter-logging` mitbringen. Welche das sind, zeigt `./mvnw dependency:tree -Dincludes=org.springframework.boot:spring-boot-starter-logging`, in IntelliJ das Maven-Fenster → *Show Dependencies*. Sind am Ende zwei Implementierungen auf dem Klassenpfad, startet die Anwendung mit einer Fehlermeldung zu mehreren SLF4J-Providern bzw. einem Logback/Log4j2-Konflikt.

**Was ändert sich am Code? Nichts.** Der Code nutzt nur die **SLF4J-API** (`org.slf4j.Logger`). SLF4J ist eine **Fassade**: eine einheitliche Schnittstelle, hinter der die eigentliche Implementierung steckt, standardmäßig Logback, nach dem Umbau Log4j2. Auch die `logging.*`-Einstellungen in `application.properties` funktionieren weiter, weil Spring Boot sie für beide Implementierungen übersetzt. Nur eine eigene Konfigurationsdatei unterscheidet sich: `logback-spring.xml` bzw. `log4j2-spring.xml`.

Das gleiche Prinzip wie bei JDBC (Lektion 8): Der Code gegen eine Schnittstelle, die Implementierung ist austauschbar.

</details>
