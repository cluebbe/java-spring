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

### Lösung Aufgabe 1

[`NotenStatistikKorrigiert.java`](../code/java-basics/src/main/java/de/schulung/lektion15/NotenStatistikKorrigiert.java)

| Fehler | Ursache | Fix | Hilfreich |
|---|---|---|---|
| 1 | Schleife beginnt bei `i = 1` → erste Note fehlt | `int i = 0` | Step Over + Variablen (`summe` nach 1. Durchlauf = 2.0) |
| 2 | `beste` startet bei `0` → keine Note ist kleiner | `Double.MAX_VALUE` (oder erste Note) | Watch auf `beste` |
| 3 | `n < 4.0` → 4,0 zählt nicht als bestanden | `n <= 4.0` | Bedingter Breakpoint + Evaluate Expression |

### Lösung Aufgabe 2

- Call Stack (vereinfacht): `DispatcherServlet` → `RequestMappingHandlerAdapter` → `AusleiheController.ausleihen` → **Proxy** → `AusleiheFacade.ausleihen` → **Proxy** → `AusleiheService.ausleihen`
- `$$SpringCGLIB$$`: Wegen `@Transactional` erzeugt Spring **Proxy-Unterklassen**. Sie öffnen bzw. committen die Transaktion um den Methodenaufruf herum. Daraus folgt auch: Ein Aufruf **innerhalb** derselben Klasse (`this.methode()`) läuft nicht durch den Proxy, und `@Transactional` greift dort nicht.

### Lösung Aufgabe 3

```java
log.debug("Suche titel='{}', genre={}, {}", titel, genre, pageable);
log.info("Buch angelegt: {}", gespeichert);
log.warn("Senden an {} fehlgeschlagen: {}", s.getId(), e.getMessage());
```

```properties
logging.level.root=INFO
logging.level.de.schulung.bibliothek=DEBUG
logging.file.name=logs/bibliothek.log
#logging.level.org.hibernate.SQL=DEBUG
#logging.level.org.hibernate.orm.jdbc.bind=TRACE
```

### Lösung Aufgabe 4

1. String-Verkettung wird **immer** ausgeführt, auch wenn DEBUG aus ist. Besser sind Platzhalter: `log.debug("Gefunden: {} Bücher", buecher.size())`. Ganze Listen sollte man nicht loggen.
2. `System.out` umgeht Level, Format und Ziel. Stattdessen den Logger verwenden.
3. Kein Kontext: Was, welche ID, warum?
4. **Niemals** Passwörter, Tokens oder personenbezogene Daten loggen (Sicherheit, DSGVO).
5. Der Stacktrace geht verloren. Richtig: `log.error("Speichern von Buch {} fehlgeschlagen", id, e)`, die Exception als **letztes** Argument.

### Lösung Bonus

Der Code ändert sich nicht. SLF4J ist eine **Fassade** (API), dahinter wird die Implementierung (Logback oder Log4j2) ausgetauscht. Nur die Konfigurationsdatei unterscheidet sich (`logback-spring.xml` vs. `log4j2-spring.xml`).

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
(Den Ausschluss für alle Starter vornehmen, die Logging mitbringen.)
