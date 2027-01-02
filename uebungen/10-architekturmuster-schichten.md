# Lektion 10 – Architekturmuster und Schichten

**Tag 3 · Vormittag/Mittag · ca. 60 Minuten Übungszeit**

> **Im Kurs:** Aufgabe 1 und 2, Aufgabe 3 (Weg „Im Kurs“)
>
> **Optional, zum Nacharbeiten:** Aufgabe 3 (Weg „Zum Selbermachen“), Aufgabe 4 (wird gemeinsam besprochen)

## Lernziele

- Sie trennen Controller, Service, Repository und setzen eine Facade gezielt ein.
- Sie entkoppeln API und Datenbankmodell über DTOs und validieren Eingaben.
- Sie ordnen das MVC-Pattern ein.
- Sie modellieren Geschäftslogik in Services und Entitäten.

---

## Aufgabe 1 – DTOs und Mapper

1. Erstellen Sie die Records:
   - `BuchDto(id, isbn, titel, autor, erscheinungsjahr, genre, verfuegbar)` – **Ausgabe**
   - `BuchAnlegenRequest(isbn, titel, autor, erscheinungsjahr, genre)` – **Eingabe** mit Bean Validation:
     ISBN 10–17 Zeichen aus Ziffern und `-`, Titel und Autor nicht leer, Jahr zwischen 1450 und 2100, Genre nicht `null`
2. Eine Klasse `BuchMapper` mit `toDto(Buch, boolean verfuegbar)`, `toEntity(BuchAnlegenRequest)`, `aktualisiere(Buch, BuchAnlegenRequest)`.
3. **Frage:** Nennen Sie drei Gründe, warum man Entities nicht direkt aus dem Controller zurückgibt.

## Aufgabe 2 – Service-Schicht

Erstellen Sie `BuchService` (`@Service`, `@Transactional(readOnly = true)` auf Klassenebene):

- `suche(titel, genre, pageable)` → `Page<BuchDto>`
- `finde(id)` → `BuchDto` oder `NichtGefundenException`
- `anlegen(request)` → `KonfliktException`, falls die ISBN existiert
- `aktualisieren(id, request)`: **ohne** expliziten `save`-Aufruf (Warum funktioniert das?)
- `findeEntity(id)` → `Buch` oder `NichtGefundenException` (wird in Aufgabe 3 gebraucht)
- `loeschen(id)`: nicht erlaubt, solange das Buch ausgeliehen ist
- `verfuegbar` im DTO ergibt sich aus „keine offene Ausleihe“

Stellen Sie den Controller auf DTOs und den Service um und ergänzen Sie `POST`, `PUT` und `DELETE`. Eingaben werden mit `@Valid @RequestBody` geprüft.

## Aufgabe 3 – Rich Domain Model und Facade

**Im Kurs (20 min):**

1. Die fachlichen Methoden der Entität `Ausleihe` haben Sie in Lektion 9 schon übernommen. Lesen Sie sie nach.
2. Übernehmen Sie `AusleiheService`, `AusleiheFacade`, `AusleiheController`, `AusleiheDto` und `AusleihenRequest` aus der [Musterlösung](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/ausleihe). Damit das Projekt kompiliert:
   - Nehmen Sie die springdoc-Abhängigkeit aus Lektion 11 schon jetzt in die `pom.xml` auf (der Controller nutzt `@Operation` und `@Tag`).
   - Kommentieren Sie in der Facade alles zu `BenachrichtigungService` aus (Import, Feld, Konstruktor, drei Aufrufe). Das kommt in Lektion 12 zurück.
3. Löschen Sie den Rumpf von `AusleiheService.ausleihen` und schreiben Sie ihn selbst (Regeln siehe unten, Nr. 2).
4. Testen Sie mit `curl`: Buch ausleihen, dasselbe Buch noch einmal ausleihen, zurückgeben. Fachliche Fehler liefern noch Status 500, das ändert sich in Lektion 11.

**Zum Selbermachen (komplett ohne Vorlage):**

1. Geben Sie der Entität `Ausleihe` fachliche Methoden: `istOffen()`, `istUeberfaellig(LocalDate heute)`, `zurueckgeben(LocalDate heute)`.
2. `AusleiheService.ausleihen(Buch, mitglied)` prüft:
   - Das Buch ist nicht bereits ausgeliehen.
   - Das Mitglied hat weniger als `maxAusleihenProMitglied` offene Ausleihen.
   - Die Fälligkeit ist heute + `leihfristTage` (`Clock` verwenden!).
3. Erstellen Sie eine `AusleiheFacade`, die für den Anwendungsfall „Buch ausleihen“ koordiniert:
   `BuchService.findeEntity` → `AusleiheService.ausleihen` → (ab Lektion 12) Benachrichtigung senden → DTO liefern.
4. `AusleiheController` mit `POST /api/ausleihen`, `POST /api/ausleihen/{id}/rueckgabe`, `GET /api/ausleihen`, `GET /api/ausleihen/ueberfaellig` spricht **nur** mit der Facade.

## Aufgabe 4 – MVC einordnen · optional

Ordnen Sie zu, was in unserer Anwendung **Model**, **View** und **Controller** ist:
a) `BuchDto` b) `index.html` + `app.js` (Lektion 14) c) `BuchController` d) `Buch`-Entity + `BuchService`

---

# Lösungen

Code: Pakete `buch`, `ausleihe`, `fehler` in [`code/bibliothek-api`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek)

<details>
<summary><strong>Lösung Aufgabe 1</strong></summary>

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/buch/BuchDto.java`:

```java
package de.schulung.bibliothek.buch;

/**
 * Lektion 10 – Data Transfer Object: das, was die API nach außen zeigt.
 * Entkoppelt das Datenbankmodell (Entity) vom API-Vertrag.
 */
public record BuchDto(
        Long id,
        String isbn,
        String titel,
        String autor,
        int erscheinungsjahr,
        Genre genre,
        boolean verfuegbar) {
}
```

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/buch/BuchAnlegenRequest.java`:

```java
package de.schulung.bibliothek.buch;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Lektion 10 – Eingabe-DTO mit Bean Validation.
 * Wird im Controller mit @Valid geprüft; Fehler führen zu HTTP 400.
 */
public record BuchAnlegenRequest(
        @NotBlank @Pattern(regexp = "[0-9-]{10,17}", message = "ISBN: 10-17 Ziffern/Bindestriche")
        String isbn,
        @NotBlank @Size(max = 200)
        String titel,
        @NotBlank @Size(max = 100)
        String autor,
        @Min(1450) @Max(2100)
        int erscheinungsjahr,
        @NotNull
        Genre genre) {
}
```

- `@Pattern(regexp = "[0-9-]{10,17}")`: 10 bis 17 Zeichen, nur Ziffern und Bindestrich. `@NotBlank` zusätzlich, weil `@Pattern` einen `null`-Wert als gültig ansieht.
- `@NotBlank` prüft auf `null`, leer und nur Leerzeichen. `@NotNull` nur auf `null`.
- Bei `int erscheinungsjahr` wäre `@NotNull` sinnlos: Ein fehlendes Feld wird zu 0, und dann greift `@Min(1450)`.
- Die Prüfung läuft erst, wenn der Controller `@Valid` davorschreibt (Aufgabe 2).

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/buch/BuchMapper.java`:

```java
package de.schulung.bibliothek.buch;

/**
 * Lektion 10 – Umwandlung Entity <-> DTO an EINER Stelle.
 */
public final class BuchMapper {

    private BuchMapper() {
    }

    public static BuchDto toDto(Buch buch, boolean verfuegbar) {
        return new BuchDto(
                buch.getId(),
                buch.getIsbn(),
                buch.getTitel(),
                buch.getAutor(),
                buch.getErscheinungsjahr(),
                buch.getGenre(),
                verfuegbar);
    }

    public static Buch toEntity(BuchAnlegenRequest request) {
        return new Buch(
                request.isbn(),
                request.titel(),
                request.autor(),
                request.erscheinungsjahr(),
                request.genre());
    }

    public static void aktualisiere(Buch buch, BuchAnlegenRequest request) {
        buch.setTitel(request.titel());
        buch.setAutor(request.autor());
        buch.setErscheinungsjahr(request.erscheinungsjahr());
        buch.setGenre(request.genre());
    }
}
```

- `aktualisiere` ändert die **vorhandene** Entity, statt eine neue zu erzeugen. Die ISBN bleibt unverändert, sie ist der fachliche Schlüssel.
- Ein Mapper an **einer** Stelle: Kommt ein Feld dazu, gibt es genau einen Ort zum Anpassen. Bibliotheken wie MapStruct erzeugen solchen Code automatisch.

**Warum keine Entities aus dem Controller?**

1. **Stabiler API-Vertrag:** Die JSON-Struktur hängt sonst am Datenbankmodell. Wer eine Spalte umbenennt, bricht alle Clients.
2. **Sicherheit:** Die Entity gibt alle Felder nach außen, auch interne. Als Eingabe nimmt sie alles an, was der Client schickt, z. B. eine eigene `id` („Mass Assignment“).
3. **Technik:** Lazy-Beziehungen und gegenseitige Verweise (Buch ↔ Ausleihe) führen bei der JSON-Umwandlung zu Fehlern, Endlosschleifen oder vielen Zusatzabfragen.
4. **Anwendungsfall:** Ein DTO kann berechnete Felder enthalten (`verfuegbar`) und für jeden Fall anders aussehen (Eingabe ohne `id`, Ausgabe mit `id`).

</details>

<details>
<summary><strong>Lösung Aufgabe 2</strong></summary>

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/fehler/NichtGefundenException.java`:

```java
package de.schulung.bibliothek.fehler;

/** Fachlicher Fehler: Ressource existiert nicht -> HTTP 404. */
public class NichtGefundenException extends RuntimeException {

    public NichtGefundenException(String message) {
        super(message);
    }
}
```

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/fehler/KonfliktException.java`:

```java
package de.schulung.bibliothek.fehler;

/** Fachlicher Fehler: Aktion widerspricht dem aktuellen Zustand -> HTTP 409. */
public class KonfliktException extends RuntimeException {

    public KonfliktException(String message) {
        super(message);
    }
}
```

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/buch/BuchService.java`:

```java
package de.schulung.bibliothek.buch;

import de.schulung.bibliothek.ausleihe.AusleiheRepository;
import de.schulung.bibliothek.fehler.KonfliktException;
import de.schulung.bibliothek.fehler.NichtGefundenException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Lektion 7/10 – Service-Schicht: Geschäftslogik und Transaktionsgrenzen.
 * Der Controller kennt nur DTOs, das Repository nur Entities – der Service verbindet beides.
 */
@Service
@Transactional(readOnly = true)
public class BuchService {

    private static final Logger log = LoggerFactory.getLogger(BuchService.class);

    private final BuchRepository buchRepository;
    private final AusleiheRepository ausleiheRepository;

    public BuchService(BuchRepository buchRepository, AusleiheRepository ausleiheRepository) {
        this.buchRepository = buchRepository;
        this.ausleiheRepository = ausleiheRepository;
    }

    public Page<BuchDto> suche(String titel, Genre genre, Pageable pageable) {
        log.debug("Suche titel='{}', genre={}, {}", titel, genre, pageable);
        Page<Buch> seite;
        if (genre != null) {
            seite = buchRepository.findByGenre(genre, pageable);
        } else if (titel != null && !titel.isBlank()) {
            seite = buchRepository.findByTitelContainingIgnoreCase(titel, pageable);
        } else {
            seite = buchRepository.findAll(pageable);
        }
        return seite.map(this::toDto);
    }

    public BuchDto finde(Long id) {
        return toDto(findeEntity(id));
    }

    public Buch findeEntity(Long id) {
        return buchRepository.findById(id)
                .orElseThrow(() -> new NichtGefundenException("Buch " + id + " existiert nicht"));
    }

    @Transactional
    public BuchDto anlegen(BuchAnlegenRequest request) {
        if (buchRepository.existsByIsbn(request.isbn())) {
            throw new KonfliktException("ISBN " + request.isbn() + " ist bereits vorhanden");
        }
        Buch gespeichert = buchRepository.save(BuchMapper.toEntity(request));
        log.info("Buch angelegt: {}", gespeichert);
        return toDto(gespeichert);
    }

    @Transactional
    public BuchDto aktualisieren(Long id, BuchAnlegenRequest request) {
        Buch buch = findeEntity(id);
        BuchMapper.aktualisiere(buch, request);
        // kein save() nötig: Änderungen an "managed" Entities werden beim Commit geschrieben (Dirty Checking)
        return toDto(buch);
    }

    @Transactional
    public void loeschen(Long id) {
        Buch buch = findeEntity(id);
        if (istAusgeliehen(id)) {
            throw new KonfliktException("Buch " + id + " ist ausgeliehen und kann nicht gelöscht werden");
        }
        ausleiheRepository.deleteByBuchId(id);   // Historie entfernen (Fremdschlüssel!)
        buchRepository.delete(buch);
        log.info("Buch gelöscht: {}", buch);
    }

    public boolean istAusgeliehen(Long buchId) {
        return ausleiheRepository.existsByBuchIdAndZurueckgegebenAmIsNull(buchId);
    }

    private BuchDto toDto(Buch buch) {
        return BuchMapper.toDto(buch, !istAusgeliehen(buch.getId()));
    }
}
```

- `@Transactional(readOnly = true)` auf der Klasse gilt für alle lesenden Methoden. Schreibende Methoden überschreiben das mit `@Transactional`. `readOnly` spart Hibernate Arbeit, weil es keine Änderungen suchen muss.
- **`aktualisieren` ohne `save`:** `findeEntity` lädt das Buch innerhalb der Transaktion. Das Objekt ist damit **managed**: Hibernate merkt sich seinen Zustand beim Laden. Beim Commit vergleicht es den aktuellen Zustand mit dem gemerkten (**Dirty Checking**) und schreibt bei Unterschieden ein `UPDATE`. Das funktioniert nur innerhalb einer Transaktion. Ohne `@Transactional` wäre die Entity nach `findById` sofort losgelöst („detached“), und die Änderung ginge verloren.
- `loeschen` prüft zuerst die offenen Ausleihen. Danach löscht es die alten Ausleihen des Buchs, sonst verhindert der Fremdschlüssel das Löschen (siehe Lektion 9).
- `verfuegbar` berechnet `toDto` aus `istAusgeliehen`, also „keine offene Ausleihe“. Dass das pro Buch eine Abfrage kostet, zeigt der Bonus von Lektion 9.
- Die Aufrufe von `log` kommen in Lektion 15.

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/buch/BuchController.java`:

```java
package de.schulung.bibliothek.buch;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.net.URI;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.data.web.PagedModel;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

/**
 * Lektion 7/10/11 – REST-Controller für Bücher.
 *
 *   GET    /api/buecher?page=0&size=5&sort=titel,asc   Liste (paginiert)
 *   GET    /api/buecher?genre=IT  oder  ?titel=java     gefiltert
 *   GET    /api/buecher/{id}                           ein Buch
 *   POST   /api/buecher                                anlegen      -> 201 + Location
 *   PUT    /api/buecher/{id}                           ändern       -> 200
 *   DELETE /api/buecher/{id}                           löschen      -> 204
 */
@RestController
@RequestMapping("/api/buecher")
@Tag(name = "Bücher", description = "Verwaltung des Buchbestands")
public class BuchController {

    private final BuchService buchService;

    public BuchController(BuchService buchService) {
        this.buchService = buchService;
    }

    @GetMapping
    @Operation(summary = "Bücher suchen (paginiert)")
    public PagedModel<BuchDto> liste(
            @Parameter(description = "Teil des Titels") @RequestParam(required = false) String titel,
            @RequestParam(required = false) Genre genre,
            @PageableDefault(size = 20, sort = "titel", direction = Sort.Direction.ASC) Pageable pageable) {
        return new PagedModel<>(buchService.suche(titel, genre, pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Ein Buch lesen")
    @ApiResponse(responseCode = "404", description = "Buch existiert nicht")
    public BuchDto eins(@PathVariable Long id) {
        return buchService.finde(id);
    }

    @PostMapping
    @Operation(summary = "Buch anlegen")
    @ApiResponse(responseCode = "201", description = "angelegt")
    @ApiResponse(responseCode = "400", description = "ungültige Eingabe")
    @ApiResponse(responseCode = "409", description = "ISBN bereits vorhanden")
    public ResponseEntity<BuchDto> anlegen(@Valid @RequestBody BuchAnlegenRequest request) {
        BuchDto neu = buchService.anlegen(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(neu.id()).toUri();
        return ResponseEntity.created(location).body(neu);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Buch ändern")
    public BuchDto aendern(@PathVariable Long id, @Valid @RequestBody BuchAnlegenRequest request) {
        return buchService.aktualisieren(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Buch löschen")
    @ApiResponse(responseCode = "409", description = "Buch ist ausgeliehen")
    public void loeschen(@PathVariable Long id) {
        buchService.loeschen(id);
    }
}
```

Die Annotationen `@Tag`, `@Operation`, `@Parameter` und `@ApiResponse` gehören zu Lektion 11 (OpenAPI) und können hier noch fehlen. Ohne sie reicht die `pom.xml` ohne springdoc.

- `@Valid @RequestBody`: Spring prüft den Request **vor** dem Aufruf der Methode. Bei Fehlern wird die Methode nicht aufgerufen.
- `@PageableDefault`: Ohne Angaben im Aufruf kommen 20 Einträge, nach Titel sortiert.
- Der Controller kennt nur DTOs und den Service. Repository und Entity bleiben dahinter verborgen.

Test (Ausgaben mit der fertigen Fehlerbehandlung aus Lektion 11):

```bash
curl -i -X POST localhost:8080/api/buecher -H "Content-Type: application/json" \
     -d '{"isbn":"978-0596009205","titel":"Head First Java","autor":"Kathy Sierra","erscheinungsjahr":2005,"genre":"IT"}'
```

```
HTTP/1.1 201 
Location: http://localhost:8080/api/buecher/11
Content-Type: application/json
Transfer-Encoding: chunked

{"id":11,"isbn":"978-0596009205","titel":"Head First Java","autor":"Kathy Sierra","erscheinungsjahr":2005,"genre":"IT","verfuegbar":true}
```

```bash
curl -i -X PUT localhost:8080/api/buecher/11 -H "Content-Type: application/json" \
     -d '{"isbn":"978-0596009205","titel":"Head First Java, 3rd Edition","autor":"Kathy Sierra","erscheinungsjahr":2022,"genre":"IT"}'
```

```
HTTP/1.1 200 
Content-Type: application/json
Content-Length: 150

{"id":11,"isbn":"978-0596009205","titel":"Head First Java, 3rd Edition","autor":"Kathy Sierra","erscheinungsjahr":2022,"genre":"IT","verfuegbar":true}
```

```bash
curl -i -X DELETE localhost:8080/api/buecher/1    # Clean Code ist an anna ausgeliehen
curl -i -X DELETE localhost:8080/api/buecher/11
```

```
HTTP/1.1 409 
Content-Type: application/problem+json
Transfer-Encoding: chunked

{"detail":"Buch 1 ist ausgeliehen und kann nicht gelöscht werden","status":409,"title":"Konflikt"}
```

```
HTTP/1.1 204
```

```bash
curl -i "localhost:8080/api/buecher?genre=IT&size=2"
```

```
HTTP/1.1 200 
Content-Type: application/json
Content-Length: 348

{"content":[{"id":1,"isbn":"978-0132350884","titel":"Clean Code","autor":"Robert C. Martin","erscheinungsjahr":2008,"genre":"IT","verfuegbar":false},{"id":4,"isbn":"978-0201633610","titel":"Design Patterns","autor":"Erich Gamma","erscheinungsjahr":1994,"genre":"IT","verfuegbar":true}],"page":{"size":2,"number":0,"totalElements":4,"totalPages":2}}
```

**In dieser Lektion noch ohne `@RestControllerAdvice`:** `NichtGefundenException` und `KonfliktException` kommen beim Client als **500** an, ungültige Eingaben als 400 ohne Feldliste. Die Meldung steht nur im Log. Lektion 11 ordnet den Exceptions die richtigen Status-Codes zu.

</details>

<details>
<summary><strong>Lösung Aufgabe 3</strong></summary>

**Im Kurs:** Die Dateien aus der Musterlösung:

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/ausleihe/AusleihenRequest.java`:

```java
package de.schulung.bibliothek.ausleihe;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AusleihenRequest(
        @NotNull Long buchId,
        @NotBlank @Size(max = 50) String mitglied) {
}
```

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/ausleihe/AusleiheDto.java`:

```java
package de.schulung.bibliothek.ausleihe;

import java.time.LocalDate;

public record AusleiheDto(
        Long id,
        Long buchId,
        String buchTitel,
        String mitglied,
        LocalDate ausgeliehenAm,
        LocalDate faelligAm,
        LocalDate zurueckgegebenAm,
        boolean ueberfaellig,
        int verlaengerungen) {

    public static AusleiheDto von(Ausleihe a, LocalDate heute) {
        return new AusleiheDto(
                a.getId(),
                a.getBuch().getId(),
                a.getBuch().getTitel(),
                a.getMitglied(),
                a.getAusgeliehenAm(),
                a.getFaelligAm(),
                a.getZurueckgegebenAm(),
                a.istUeberfaellig(heute),
                a.getVerlaengerungen());
    }
}
```

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/ausleihe/AusleiheService.java`:

```java
package de.schulung.bibliothek.ausleihe;

import de.schulung.bibliothek.buch.Buch;
import de.schulung.bibliothek.config.BibliothekProperties;
import de.schulung.bibliothek.fehler.KonfliktException;
import de.schulung.bibliothek.fehler.NichtGefundenException;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Lektion 10 – fachliche Regeln rund um Ausleihen.
 */
@Service
@Transactional(readOnly = true)
public class AusleiheService {

    private static final Logger log = LoggerFactory.getLogger(AusleiheService.class);

    private final AusleiheRepository repository;
    private final BibliothekProperties properties;
    private final Clock clock;

    public AusleiheService(AusleiheRepository repository, BibliothekProperties properties, Clock clock) {
        this.repository = repository;
        this.properties = properties;
        this.clock = clock;
    }

    public LocalDate heute() {
        return LocalDate.now(clock);
    }

    @Transactional
    public Ausleihe ausleihen(Buch buch, String mitglied) {
        if (repository.existsByBuchIdAndZurueckgegebenAmIsNull(buch.getId())) {
            throw new KonfliktException("'" + buch.getTitel() + "' ist bereits ausgeliehen");
        }
        long offen = repository.countByMitgliedAndZurueckgegebenAmIsNull(mitglied);
        if (offen >= properties.maxAusleihenProMitglied()) {
            throw new KonfliktException(mitglied + " hat bereits " + offen + " Bücher ausgeliehen (Maximum "
                    + properties.maxAusleihenProMitglied() + ")");
        }
        LocalDate heute = heute();
        Ausleihe ausleihe = new Ausleihe(buch, mitglied, heute, heute.plusDays(properties.leihfristTage()));
        log.debug("Neue Ausleihe für {}: {} bis {}", mitglied, buch.getTitel(), ausleihe.getFaelligAm());
        return repository.save(ausleihe);
    }

    @Transactional
    public Ausleihe zurueckgeben(Long ausleiheId) {
        Ausleihe ausleihe = finde(ausleiheId);
        if (!ausleihe.istOffen()) {
            throw new KonfliktException("Ausleihe " + ausleiheId + " ist bereits abgeschlossen");
        }
        ausleihe.zurueckgeben(heute());
        return ausleihe;
    }

    /** Lektion 18 – Abschlussbeispiel: Verlängerung. */
    @Transactional
    public Ausleihe verlaengern(Long ausleiheId) {
        Ausleihe ausleihe = finde(ausleiheId);
        if (!ausleihe.kannVerlaengertWerden(heute())) {
            throw new KonfliktException("Ausleihe " + ausleiheId
                    + " kann nicht verlängert werden (abgeschlossen, überfällig oder bereits verlängert)");
        }
        ausleihe.verlaengern(properties.verlaengerungTage(), heute());
        return ausleihe;
    }

    public List<Ausleihe> offene() {
        return repository.findeOffeneMitBuch();
    }

    public List<Ausleihe> ueberfaellige() {
        return repository.findeUeberfaellige(heute());
    }

    public Ausleihe finde(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new NichtGefundenException("Ausleihe " + id + " existiert nicht"));
    }
}
```

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/ausleihe/AusleiheFacade.java`:

```java
package de.schulung.bibliothek.ausleihe;

import de.schulung.bibliothek.buch.Buch;
import de.schulung.bibliothek.buch.BuchService;
import de.schulung.bibliothek.websocket.BenachrichtigungService;
import java.util.List;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Lektion 10 – Facade: EINE einfache Schnittstelle für einen Anwendungsfall,
 * der mehrere Services koordiniert (Buch prüfen, Ausleihe anlegen, Benachrichtigung senden).
 * Der Controller muss das Zusammenspiel nicht kennen.
 */
@Component
@Transactional
public class AusleiheFacade {

    private final BuchService buchService;
    private final AusleiheService ausleiheService;
    private final BenachrichtigungService benachrichtigung;

    public AusleiheFacade(BuchService buchService,
                          AusleiheService ausleiheService,
                          BenachrichtigungService benachrichtigung) {
        this.buchService = buchService;
        this.ausleiheService = ausleiheService;
        this.benachrichtigung = benachrichtigung;
    }

    public AusleiheDto ausleihen(AusleihenRequest request) {
        Buch buch = buchService.findeEntity(request.buchId());
        Ausleihe ausleihe = ausleiheService.ausleihen(buch, request.mitglied());
        benachrichtigung.senden("AUSGELIEHEN", buch.getTitel() + " an " + request.mitglied());
        return toDto(ausleihe);
    }

    public AusleiheDto zurueckgeben(Long ausleiheId) {
        Ausleihe ausleihe = ausleiheService.zurueckgeben(ausleiheId);
        benachrichtigung.senden("ZURUECKGEGEBEN", ausleihe.getBuch().getTitel());
        return toDto(ausleihe);
    }

    public AusleiheDto verlaengern(Long ausleiheId) {
        Ausleihe ausleihe = ausleiheService.verlaengern(ausleiheId);
        benachrichtigung.senden("VERLAENGERT", ausleihe.getBuch().getTitel() + " bis " + ausleihe.getFaelligAm());
        return toDto(ausleihe);
    }

    @Transactional(readOnly = true)
    public List<AusleiheDto> offene() {
        return ausleiheService.offene().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<AusleiheDto> ueberfaellige() {
        return ausleiheService.ueberfaellige().stream().map(this::toDto).toList();
    }

    private AusleiheDto toDto(Ausleihe a) {
        return AusleiheDto.von(a, ausleiheService.heute());
    }
}
```

Für diese Lektion in der Facade auskommentieren: den Import von `BenachrichtigungService`, das Feld `benachrichtigung`, den Konstruktorparameter samt Zuweisung und die drei Zeilen `benachrichtigung.senden(...)`.

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/ausleihe/AusleiheController.java`:

```java
package de.schulung.bibliothek.ausleihe;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Lektion 10/11 – der Controller spricht nur mit der Facade.
 *
 *   GET  /api/ausleihen                        offene Ausleihen
 *   GET  /api/ausleihen/ueberfaellig           überfällige Ausleihen
 *   POST /api/ausleihen                        {"buchId":1,"mitglied":"anna"}  -> 201
 *   POST /api/ausleihen/{id}/rueckgabe         -> 200
 *   POST /api/ausleihen/{id}/verlaengerung     -> 200 (Lektion 18)
 */
@RestController
@RequestMapping("/api/ausleihen")
@Tag(name = "Ausleihen")
public class AusleiheController {

    private final AusleiheFacade facade;

    public AusleiheController(AusleiheFacade facade) {
        this.facade = facade;
    }

    @GetMapping
    @Operation(summary = "Alle offenen Ausleihen")
    public List<AusleiheDto> offene() {
        return facade.offene();
    }

    @GetMapping("/ueberfaellig")
    @Operation(summary = "Überfällige Ausleihen")
    public List<AusleiheDto> ueberfaellige() {
        return facade.ueberfaellige();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Buch ausleihen")
    public AusleiheDto ausleihen(@Valid @RequestBody AusleihenRequest request) {
        return facade.ausleihen(request);
    }

    @PostMapping("/{id}/rueckgabe")
    @Operation(summary = "Buch zurückgeben")
    public AusleiheDto zurueckgeben(@PathVariable Long id) {
        return facade.zurueckgeben(id);
    }

    @PostMapping("/{id}/verlaengerung")
    @Operation(summary = "Ausleihe einmalig verlängern")
    public AusleiheDto verlaengern(@PathVariable Long id) {
        return facade.verlaengern(id);
    }
}
```

`verlaengern` in Service, Facade und Controller kommt erst in Lektion 18. Sie können es vorerst stehen lassen.

**Zum Selbermachen:**

1. Die fachlichen Methoden stehen in der Entity `Ausleihe` (vollständig in Lektion 9, Aufgabe 4):
   ```java
   public boolean istOffen() {
       return zurueckgegebenAm == null;
   }

   public boolean istUeberfaellig(LocalDate heute) {
       return istOffen() && heute.isAfter(faelligAm);
   }

   public void zurueckgeben(LocalDate heute) {
       if (!istOffen()) {
           throw new IllegalStateException("Ausleihe " + id + " ist bereits zurückgegeben");
       }
       this.zurueckgegebenAm = heute;
   }
   ```
   Das ist ein **Rich Domain Model**: Die Regeln stehen bei den Daten. Ein Service kann eine Ausleihe nicht versehentlich zweimal zurückgeben, weil die Entity das selbst verhindert. Bei einem „anämischen“ Modell (nur Getter und Setter) stünde dieselbe Prüfung in jedem Service, der Ausleihen ändert.
2. `AusleiheService.ausleihen` (siehe oben):
   - Ist das Buch ausgeliehen, gibt es eine offene Ausleihe → `KonfliktException`.
   - Hat das Mitglied schon `maxAusleihenProMitglied` offene Ausleihen → `KonfliktException`. Der Vergleich ist `>=`, denn bei 3 offenen Ausleihen und Maximum 3 ist kein Platz mehr.
   - Fälligkeit: `LocalDate.now(clock).plusDays(properties.leihfristTage())`. Mit der `Clock` aus Lektion 7 ist das Datum im Test steuerbar.
3. Die **Facade** koordiniert den Anwendungsfall: Buch laden (`BuchService`), Ausleihe anlegen (`AusleiheService`), ab Lektion 12 eine Benachrichtigung senden, DTO liefern. Die Facade ist `@Transactional`, damit alle Schritte in **einer** Transaktion laufen: Scheitert ein Schritt, wird alles zurückgerollt.
4. Der **Controller** kennt nur die Facade, nicht die Services. Ändert sich der Ablauf, etwa durch die Benachrichtigung in Lektion 12, bleibt der Controller unverändert.

Test (Ausgaben mit der Fehlerbehandlung aus Lektion 11, vorher kommen die Konflikte als 500):

```bash
curl -i -X POST localhost:8080/api/ausleihen -H "Content-Type: application/json" \
     -d '{"buchId":3,"mitglied":"carla"}'
```

```
HTTP/1.1 201 
Content-Type: application/json
Content-Length: 188

{"id":4,"buchId":3,"buchTitel":"Spring in Action","mitglied":"carla","ausgeliehenAm":"2027-01-02","faelligAm":"2027-01-30","zurueckgegebenAm":null,"ueberfaellig":false,"verlaengerungen":0}
```

Dasselbe noch einmal:

```
HTTP/1.1 409 
Content-Type: application/problem+json
Transfer-Encoding: chunked

{"detail":"'Spring in Action' ist bereits ausgeliehen","status":409,"title":"Konflikt"}
```

Maximum erreicht (anna hat schon drei Bücher):

```
HTTP/1.1 409 
Content-Type: application/problem+json
Transfer-Encoding: chunked

{"detail":"anna hat bereits 3 Bücher ausgeliehen (Maximum 3)","status":409,"title":"Konflikt"}
```

```bash
curl -i -X POST localhost:8080/api/ausleihen/4/rueckgabe
curl -i -X POST localhost:8080/api/ausleihen/4/rueckgabe   # zweites Mal
```

```
HTTP/1.1 200 
Content-Type: application/json
Content-Length: 196

{"id":4,"buchId":3,"buchTitel":"Spring in Action","mitglied":"carla","ausgeliehenAm":"2027-01-02","faelligAm":"2027-01-30","zurueckgegebenAm":"2027-01-02","ueberfaellig":false,"verlaengerungen":0}
```

```
HTTP/1.1 409 
Content-Type: application/problem+json
Transfer-Encoding: chunked

{"detail":"Ausleihe 4 ist bereits abgeschlossen","status":409,"title":"Konflikt"}
```

```bash
curl -i localhost:8080/api/ausleihen/ueberfaellig
```

```
HTTP/1.1 200 
Content-Type: application/json
Content-Length: 183

[{"id":2,"buchId":5,"buchTitel":"Der Vorleser","mitglied":"ben","ausgeliehenAm":"2026-11-23","faelligAm":"2026-12-21","zurueckgegebenAm":null,"ueberfaellig":true,"verlaengerungen":0}]
```

Die Daten hängen vom heutigen Datum ab, weil `data.sql` mit `CURRENT_DATE` rechnet.

</details>

<details>
<summary><strong>Lösung Aufgabe 4</strong></summary>

- **Model:** d) `Buch`-Entity + `BuchService`: Daten und Geschäftslogik. a) `BuchDto` ist das Datenpaket, das vom Model zur View geht, und gehört damit ebenfalls zum Model.
- **View:** b) `index.html` + `app.js`: Sie stellen die Daten dar und nehmen Eingaben entgegen.
- **Controller:** c) `BuchController`: nimmt Anfragen entgegen, ruft das Model auf und gibt das Ergebnis zurück.

Bei klassischem serverseitigem MVC (Thymeleaf, JSP) erzeugt der Server die HTML-Seite, die View liegt also auf dem Server. Bei REST + Single Page App liefert der Server nur JSON, die View läuft im Browser.

</details>
