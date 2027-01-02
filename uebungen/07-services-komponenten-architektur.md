# Lektion 7 – Services, Komponenten, Architektur mit Spring

**Tag 2 · Nachmittag · ca. 30 Minuten Übungszeit**

> **Im Kurs:** Aufgabe 2 (Nr. 1–4; Properties und `Clock` werden ab Lektion 10 gebraucht)
>
> **Optional, zum Nacharbeiten:** Aufgabe 1 (Live-Demo der Kursleitung), Aufgabe 2 (Nr. 5), Aufgabe 3 (kurze gemeinsame Besprechung)

## Lernziele

- Sie kennen die Stereotyp-Annotationen `@Component`, `@Service`, `@Repository`, `@Controller`/`@RestController`.
- Sie verstehen Bean-Scopes (Singleton, Prototype, Request …).
- Sie konfigurieren Beans mit `@Configuration`/`@Bean` und `@ConfigurationProperties`.
- Sie strukturieren Code in Controller → Service → Repository.

---

## Aufgabe 1 – Bean-Scopes sichtbar machen · optional

1. Erstellen Sie `AnfrageZaehler` (`@Component`, Standard-Scope) mit `long naechste()` (`AtomicLong`).
2. Erstellen Sie `Instanzmarke` (`@Component @Scope("prototype")`) mit einer zufälligen ID (`UUID`), die im Konstruktor erzeugt wird.
3. Ein `InfoController` mit `GET /api/info` gibt zurück:
   - `anfrageNr` aus dem Zähler
   - die ID einer **injizierten** `Instanzmarke`
   - die ID einer **frisch angeforderten** `Instanzmarke` (über `ObjectProvider<Instanzmarke>`)
4. Rufen Sie den Endpunkt mehrfach auf. Welche Werte ändern sich? Erklären Sie warum.

## Aufgabe 2 – Konfiguration

1. Legen Sie in `application.properties` an:
   ```properties
   bibliothek.leihfrist-tage=28
   bibliothek.max-ausleihen-pro-mitglied=3
   bibliothek.verlaengerung-tage=14
   ```
2. Binden Sie die Werte typsicher an ein Record `BibliothekProperties` (`@ConfigurationProperties(prefix = "bibliothek")`). Aktivieren Sie das Scannen (`@ConfigurationPropertiesScan` an der Hauptklasse).
3. Validieren Sie mit `@Validated` + `@Min(1)`. Was passiert beim Start mit `bibliothek.leihfrist-tage=0`?
4. Stellen Sie eine Bean `java.time.Clock` in einer `@Configuration`-Klasse bereit. Warum ist das für Tests nützlich?
5. Geben Sie die Konfiguration in `/api/info` mit aus.

## Aufgabe 3 – Schichtenarchitektur (Vorbereitung auf Lektion 9/10) · optional

Skizzieren Sie (Papier oder Whiteboard) die Klassen für das Feature „Bücher verwalten“:

```
BuchController  →  BuchService  →  BuchRepository  →  DB
   (HTTP/JSON)      (Logik, Tx)      (Datenzugriff)
```

- a) Welche Annotation bekommt jede Klasse?
- b) Welche Schicht darf welche kennen? Darf das Repository den Controller kennen?
- c) Wo gehören Prüfungen wie „ISBN existiert schon“ hin?

## Bonus

Eine Bean mit `@Scope(value = WebApplicationContext.SCOPE_REQUEST, proxyMode = ScopedProxyMode.TARGET_CLASS)` lebt genau eine HTTP-Anfrage lang. Bauen Sie eine `RequestInfo`-Bean, die die Startzeit der Anfrage speichert, und injizieren Sie sie in den (Singleton-)Controller. Warum braucht man den Proxy?

---

# Lösungen

Code: Paket [`config`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/config)

<details>
<summary><strong>Lösung Aufgabe 1</strong></summary>

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/config/AnfrageZaehler.java`:

```java
package de.schulung.bibliothek.config;

import java.util.concurrent.atomic.AtomicLong;
import org.springframework.stereotype.Component;

/**
 * Lektion 7 – Singleton-Scope (Standard): genau EINE Instanz im ganzen ApplicationContext.
 */
@Component
public class AnfrageZaehler {

    private final AtomicLong zaehler = new AtomicLong();

    public long naechste() {
        return zaehler.incrementAndGet();
    }
}
```

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/config/Instanzmarke.java`:

```java
package de.schulung.bibliothek.config;

import java.util.UUID;
import org.springframework.beans.factory.config.ConfigurableBeanFactory;
import org.springframework.context.annotation.Scope;
import org.springframework.stereotype.Component;

/**
 * Lektion 7 – Prototype-Scope: bei JEDER Anforderung aus dem Container eine neue Instanz.
 */
@Component
@Scope(ConfigurableBeanFactory.SCOPE_PROTOTYPE)
public class Instanzmarke {

    private final String id = UUID.randomUUID().toString().substring(0, 8);

    public String id() {
        return id;
    }
}
```

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/config/InfoController.java`:

```java
package de.schulung.bibliothek.config;

import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Lektion 7 – zeigt Bean-Scopes und Konfigurationswerte.
 * Rufen Sie GET /api/info mehrmals auf und vergleichen Sie die Werte.
 */
@RestController
public class InfoController {

    private final AnfrageZaehler zaehler;
    private final Instanzmarke injizierteMarke;            // einmal beim Start injiziert
    private final ObjectProvider<Instanzmarke> markenProvider; // liefert jedes Mal eine neue
    private final BibliothekProperties properties;

    public InfoController(AnfrageZaehler zaehler,
                          Instanzmarke injizierteMarke,
                          ObjectProvider<Instanzmarke> markenProvider,
                          BibliothekProperties properties) {
        this.zaehler = zaehler;
        this.injizierteMarke = injizierteMarke;
        this.markenProvider = markenProvider;
        this.properties = properties;
    }

    @GetMapping("/api/info")
    public Map<String, Object> info() {
        Map<String, Object> info = new LinkedHashMap<>();
        info.put("anfrageNr", zaehler.naechste());
        info.put("prototypBeimStartInjiziert", injizierteMarke.id());
        info.put("prototypFrischAngefordert", markenProvider.getObject().id());
        info.put("konfiguration", properties);
        return info;
    }
}
```

Das Feld `properties` und die Zeile `konfiguration` gehören zu Aufgabe 2, Nr. 5.

Drei Aufrufe von `curl http://localhost:8080/api/info`:

```
{"anfrageNr":1,"prototypBeimStartInjiziert":"2a281455","prototypFrischAngefordert":"c4161a04","konfiguration":{"leihfristTage":28,"maxAusleihenProMitglied":3,"verlaengerungTage":14}}
{"anfrageNr":2,"prototypBeimStartInjiziert":"2a281455","prototypFrischAngefordert":"e4bf1469","konfiguration":{"leihfristTage":28,"maxAusleihenProMitglied":3,"verlaengerungTage":14}}
{"anfrageNr":3,"prototypBeimStartInjiziert":"2a281455","prototypFrischAngefordert":"cf7e9d21","konfiguration":{"leihfristTage":28,"maxAusleihenProMitglied":3,"verlaengerungTage":14}}
```

- `anfrageNr` **steigt** (1, 2, 3): Es gibt **einen** `AnfrageZaehler` (Singleton, der Standard-Scope). Alle Anfragen zählen denselben Zähler hoch. `AtomicLong` sorgt dafür, dass das auch bei gleichzeitigen Anfragen stimmt, denn Tomcat bearbeitet Anfragen in mehreren Threads.
- `prototypBeimStartInjiziert` **bleibt gleich**: Der Controller ist ein Singleton. Er wird einmal beim Start erzeugt und bekommt dabei **eine** `Instanzmarke`. Dass sie Prototype ist, ändert daran nichts: Prototype heißt „bei jeder *Anforderung aus dem Container* neu“, und angefordert wurde sie nur einmal.
- `prototypFrischAngefordert` **ändert sich** bei jedem Aufruf: `ObjectProvider.getObject()` fragt den Container jedes Mal neu, und der liefert jedes Mal eine neue Instanz.
- Die IDs sind Zufallswerte (UUID), bei Ihnen stehen andere.

</details>

<details>
<summary><strong>Lösung Aufgabe 2</strong></summary>

1. Die Werte in `src/main/resources/application.properties`:
   ```properties
   bibliothek.leihfrist-tage=28
   bibliothek.max-ausleihen-pro-mitglied=3
   bibliothek.verlaengerung-tage=14
   ```
2. und 3. Record mit Validierung:

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/config/BibliothekProperties.java`:

```java
package de.schulung.bibliothek.config;

import jakarta.validation.constraints.Min;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * Lektion 7 – typsichere Konfiguration aus application.properties (Präfix "bibliothek").
 */
@Validated
@ConfigurationProperties(prefix = "bibliothek")
public record BibliothekProperties(
        @Min(1) int leihfristTage,
        @Min(1) int maxAusleihenProMitglied,
        @Min(1) int verlaengerungTage) {
}
```

   Die Hauptklasse bekommt `@ConfigurationPropertiesScan` (siehe `BibliothekApplication.java` in Lektion 6). Damit findet Spring alle `@ConfigurationProperties`-Klassen und macht sie zu Beans.

   - **Relaxed Binding:** Kebab-Case in den Properties (`leihfrist-tage`) wird automatisch auf camelCase im Record (`leihfristTage`) abgebildet.
   - `@Min` kommt aus Jakarta Bean Validation. Dafür muss `spring-boot-starter-validation` in der `pom.xml` stehen, sonst wird `@Validated` ohne Fehlermeldung ignoriert.
   - Mit `bibliothek.leihfrist-tage=0` **startet die Anwendung nicht**:

     ```
     ***************************
     APPLICATION FAILED TO START
     ***************************

     Description:

     Binding to target de.schulung.bibliothek.config.BibliothekProperties failed:

         Property: bibliothek.leihfristTage
         Value: "0"
         Origin: class path resource [application.properties] - 20:27
         Reason: must be greater than or equal to 1
     ```

     `Origin` nennt Datei, Zeile und Spalte des falschen Werts. Ein Konfigurationsfehler fällt so sofort beim Start auf, nicht erst, wenn jemand ein Buch ausleiht.
4. `Clock` als Bean:

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/config/AppConfig.java`:

```java
package de.schulung.bibliothek.config;

import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Lektion 7 – Java-Konfiguration: Beans für Klassen, die wir nicht selbst annotieren können.
 */
@Configuration
public class AppConfig {

    /**
     * Die Uhr als Bean: Services fragen die Zeit über Clock ab.
     * Im Test kann man so eine feste Uhr (Clock.fixed) einsetzen.
     */
    @Bean
    public Clock clock() {
        return Clock.systemDefaultZone();
    }
}
```

   Der Service bekommt die `Clock` injiziert und fragt das Datum mit `LocalDate.now(clock)` statt `LocalDate.now()`. Im Test übergibt man eine feste Uhr:

   ```java
   Clock fest = Clock.fixed(Instant.parse("2026-03-01T10:00:00Z"), ZoneOffset.UTC);
   ```

   Dann ist „heute“ immer der 1. März 2026. Fälligkeitsdaten und Verspätungen lassen sich genau prüfen, und der Test liefert morgen dasselbe Ergebnis wie heute. Beispiel: `AusleiheServiceTest` in Lektion 16.
5. Siehe `InfoController` in Aufgabe 1: Das Record wird injiziert und unter `konfiguration` ausgegeben. Jackson wandelt es in JSON um: `"konfiguration":{"leihfristTage":28,"maxAusleihenProMitglied":3,"verlaengerungTage":14}`.

</details>

<details>
<summary><strong>Lösung Aufgabe 3</strong></summary>

```
BuchController  →  BuchService  →  BuchRepository  →  DB
@RestController     @Service         interface extends JpaRepository
```

- a) `BuchController`: `@RestController`. `BuchService`: `@Service`, die Methoden bzw. die Klasse zusätzlich `@Transactional`. `BuchRepository`: bei Spring Data ein Interface, das `JpaRepository` erweitert, eine Annotation ist nicht nötig. Eine selbst geschriebene Klasse wie `BuchJdbcDao` (Lektion 8) bekommt `@Repository`. Alle drei sind Spezialisierungen von `@Component`.
- b) Abhängigkeiten zeigen nur **nach unten**: Der Controller kennt den Service, der Service kennt das Repository. Das Repository kennt weder Service noch Controller, und der Controller greift nicht direkt auf das Repository zu. So lässt sich jede Schicht austauschen und einzeln testen.
- c) Im **Service**: „ISBN existiert schon“ ist eine Geschäftsregel. Der Controller übersetzt nur HTTP ↔ Java (und prüft das Format der Eingaben, etwa mit `@Valid`). Das Repository führt nur Abfragen aus, z. B. `existsByIsbn(isbn)`, entscheidet aber nicht, was daraus folgt. Zusätzlich sichert eine **Unique-Constraint** in der Datenbank die Regel ab, falls zwei Anfragen gleichzeitig kommen.

</details>

<details>
<summary><strong>Lösung Bonus</strong></summary>

Die Request-Bean:

```java
package de.schulung.bibliothek.config;

import java.time.Instant;
import org.springframework.context.annotation.Scope;
import org.springframework.context.annotation.ScopedProxyMode;
import org.springframework.stereotype.Component;
import org.springframework.web.context.WebApplicationContext;

@Component
@Scope(value = WebApplicationContext.SCOPE_REQUEST, proxyMode = ScopedProxyMode.TARGET_CLASS)
public class RequestInfo {

    private final Instant start = Instant.now();

    public Instant getStart() {
        return start;
    }
}
```

Ein Singleton-Controller, der sie nutzt:

```java
package de.schulung.bibliothek.config;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class RequestInfoController {

    private final RequestInfo requestInfo;   // in Wahrheit ein Proxy

    public RequestInfoController(RequestInfo requestInfo) {
        this.requestInfo = requestInfo;
    }

    @GetMapping("/api/anfrage")
    public Map<String, Object> anfrage() {
        Instant start = requestInfo.getStart();
        return Map.of(
                "start", start.toString(),
                "dauerMs", Duration.between(start, Instant.now()).toMillis(),
                "klasse", requestInfo.getClass().getSimpleName());
    }
}
```

Zwei Aufrufe von `curl http://localhost:8080/api/anfrage`:

```
{"start":"2027-01-02T16:51:18.860810Z","dauerMs":0,"klasse":"RequestInfo$$SpringCGLIB$$0"}
{"start":"2027-01-02T16:51:18.873958Z","dauerMs":0,"klasse":"RequestInfo$$SpringCGLIB$$0"}
```

- `start` ist bei jedem Aufruf anders: Jede Anfrage bekommt ihre eigene `RequestInfo`.
- **Warum der Proxy?** Der Controller ist ein Singleton und wird beim **Start** erzeugt. Zu diesem Zeitpunkt gibt es noch keine Anfrage und damit keine `RequestInfo`. Ohne Proxy bricht der Start ab („Scope 'request' is not active for the current thread“). Mit `proxyMode = TARGET_CLASS` injiziert Spring stattdessen einen Stellvertreter. Bei jedem Methodenaufruf, etwa `getStart()`, sucht der Proxy die `RequestInfo` der **aktuellen** Anfrage und leitet den Aufruf dorthin weiter.
- `klasse` zeigt den Proxy: `RequestInfo$$SpringCGLIB$$0` ist eine zur Laufzeit erzeugte Subklasse von `RequestInfo`.

</details>
