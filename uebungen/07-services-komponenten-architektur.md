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

### Lösung Aufgabe 1

```java
@Component
public class AnfrageZaehler {
    private final AtomicLong zaehler = new AtomicLong();
    public long naechste() { return zaehler.incrementAndGet(); }
}

@Component
@Scope(ConfigurableBeanFactory.SCOPE_PROTOTYPE)
public class Instanzmarke {
    private final String id = UUID.randomUUID().toString().substring(0, 8);
    public String id() { return id; }
}
```

```java
@GetMapping("/api/info")
public Map<String, Object> info() {
    Map<String, Object> info = new LinkedHashMap<>();
    info.put("anfrageNr", zaehler.naechste());
    info.put("prototypBeimStartInjiziert", injizierteMarke.id());
    info.put("prototypFrischAngefordert", markenProvider.getObject().id());
    info.put("konfiguration", properties);
    return info;
}
```

Beobachtung:

- `anfrageNr` steigt: Es gibt **einen** `AnfrageZaehler` (Singleton).
- `prototypBeimStartInjiziert` bleibt gleich: Der Controller ist ein Singleton und wurde **einmal** mit einer Prototype-Instanz versorgt.
- `prototypFrischAngefordert` ändert sich: `ObjectProvider.getObject()` fragt den Container jedes Mal neu.

### Lösung Aufgabe 2

```java
@Validated
@ConfigurationProperties(prefix = "bibliothek")
public record BibliothekProperties(
        @Min(1) int leihfristTage,
        @Min(1) int maxAusleihenProMitglied,
        @Min(1) int verlaengerungTage) { }
```

- Kebab-Case in Properties (`leihfrist-tage`) wird automatisch auf camelCase (`leihfristTage`) abgebildet („relaxed binding“).
- Mit `leihfrist-tage=0` **startet die Anwendung nicht**. Die Meldung lautet etwa „Binding to target ... failed: must be greater than or equal to 1“. Fehler fallen also früh auf.
- `Clock` als Bean: Der Service fragt `LocalDate.now(clock)`. Im Test übergibt man `Clock.fixed(...)` und bekommt so deterministische Daten (siehe `AusleiheServiceTest`).

### Lösung Aufgabe 3

- a) `@RestController`, `@Service`, `@Repository` (bei Spring Data: Interface, keine Annotation nötig).
- b) Abhängigkeiten zeigen nur **nach unten**: Controller → Service → Repository. Das Repository kennt weder Service noch Controller.
- c) Im **Service** (Geschäftsregel). Der Controller übersetzt nur HTTP ↔ Java.

### Lösung Bonus

Ein Singleton lebt länger als eine Anfrage. Spring injiziert deshalb einen **Proxy**, der bei jedem Methodenaufruf an die Instanz der aktuellen Anfrage delegiert.
