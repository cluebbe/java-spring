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

### Lösung Aufgabe 1

```java
public record BuchAnlegenRequest(
        @NotBlank @Pattern(regexp = "[0-9-]{10,17}", message = "ISBN: 10-17 Ziffern/Bindestriche") String isbn,
        @NotBlank @Size(max = 200) String titel,
        @NotBlank @Size(max = 100) String autor,
        @Min(1450) @Max(2100) int erscheinungsjahr,
        @NotNull Genre genre) { }
```

Gründe für DTOs:

1. **Stabiler API-Vertrag:** Ein DB-Refactoring bricht keine Clients.
2. **Sicherheit:** Keine ungewollten Felder nach außen (z. B. interne Flags) und kein „Mass Assignment“ (Client setzt `id`).
3. **Technik:** Lazy-Beziehungen und Zyklen führen bei der JSON-Serialisierung zu Fehlern oder vielen Abfragen.
4. **Anwendungsfallbezogen:** Ein DTO kann berechnete Felder enthalten (`verfuegbar`).

### Lösung Aufgabe 2

```java
@Transactional
public BuchDto anlegen(BuchAnlegenRequest request) {
    if (buchRepository.existsByIsbn(request.isbn())) {
        throw new KonfliktException("ISBN " + request.isbn() + " ist bereits vorhanden");
    }
    return toDto(buchRepository.save(BuchMapper.toEntity(request)));
}

@Transactional
public BuchDto aktualisieren(Long id, BuchAnlegenRequest request) {
    Buch buch = findeEntity(id);
    BuchMapper.aktualisiere(buch, request);
    return toDto(buch);   // Dirty Checking schreibt beim Commit
}
```

`aktualisieren` funktioniert ohne `save`: Die geladene Entität ist innerhalb der Transaktion **managed**. Hibernate erkennt Änderungen beim Commit (Dirty Checking) und schreibt ein `UPDATE`.

### Lösung Aufgabe 3

```java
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
    LocalDate heute = LocalDate.now(clock);
    return repository.save(new Ausleihe(buch, mitglied, heute, heute.plusDays(properties.leihfristTage())));
}
```

```java
@Component
@Transactional
public class AusleiheFacade {
    public AusleiheDto ausleihen(AusleihenRequest request) {
        Buch buch = buchService.findeEntity(request.buchId());
        Ausleihe ausleihe = ausleiheService.ausleihen(buch, request.mitglied());
        benachrichtigung.senden("AUSGELIEHEN", buch.getTitel() + " an " + request.mitglied());
        return AusleiheDto.von(ausleihe, ausleiheService.heute());
    }
}
```

Test:

```bash
curl -i -X POST localhost:8080/api/ausleihen -H "Content-Type: application/json" \
     -d '{"buchId":3,"mitglied":"carla"}'
```

### Lösung Aufgabe 4

- **Model:** d) Entity + Service (Daten und Geschäftslogik), a) DTO als Datenträger zur View
- **View:** b) die HTML/JS-Oberfläche, die JSON darstellt
- **Controller:** c) nimmt Anfragen entgegen, ruft das Model auf und gibt das Ergebnis aus

Bei klassischem serverseitigem MVC (Thymeleaf, JSP) rendert der Server die View. Bei REST + SPA liegt die View im Browser.
