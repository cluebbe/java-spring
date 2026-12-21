# Lektion 11 – HTTP, REST und OpenAPI

**Tag 3 · Nachmittag · ca. 45 Minuten Übungszeit**

> **Im Kurs:** Aufgabe 2, Aufgabe 3 (Nr. 1, 2, 5; Nr. 4 nur für `POST`)
>
> **Optional, zum Nacharbeiten:** Aufgabe 1, Aufgabe 3 (Nr. 3 und die restlichen Endpunkte)

## Lernziele

- Sie setzen HTTP-Methoden und Status-Codes korrekt ein.
- Sie gestalten Ressourcen-URLs nach REST-Prinzipien.
- Sie liefern einheitliche Fehlerantworten (`ProblemDetail`, RFC 9457).
- Sie dokumentieren die API mit OpenAPI und Swagger UI.

---

## Aufgabe 1 – REST-Design (Papierübung, 15 min) · optional

Entwerfen Sie Methode, URL und Erfolgs-Status-Code für:

1. alle Bücher eines Genres abfragen
2. ein Buch anlegen
3. den Titel eines Buches ändern
4. ein Buch löschen
5. ein Buch ausleihen
6. eine Ausleihe zurückgeben
7. die Ausleihen eines Mitglieds abfragen

Welche dieser Operationen sind **idempotent**, welche **sicher** (safe)?

## Aufgabe 2 – Richtige Status-Codes

Passen Sie den `BuchController` an:

- `POST` → **201 Created** mit `Location`-Header (`ServletUriComponentsBuilder`)
- `DELETE` → **204 No Content**
- unbekannte ID → **404**
- ungültige Eingabe → **400** mit Liste der fehlerhaften Felder
- ISBN doppelt / Buch ausgeliehen → **409 Conflict**

Schreiben Sie dafür einen `@RestControllerAdvice`, der `ProblemDetail`-Antworten erzeugt.

Testen Sie mit `curl -i` (zeigt Header und Status):

```bash
curl -i localhost:8080/api/buecher/999
curl -i -X POST localhost:8080/api/buecher -H "Content-Type: application/json" \
     -d '{"isbn":"abc","titel":"","autor":"X","erscheinungsjahr":1200,"genre":"IT"}'
```

## Aufgabe 3 – OpenAPI / Swagger

1. Fügen Sie `org.springdoc:springdoc-openapi-starter-webmvc-ui` hinzu (Version passend zu Spring Boot 4, z. B. 3.2.x), falls nicht schon in Lektion 10 geschehen.
2. Öffnen Sie <http://localhost:8080/swagger-ui.html> und <http://localhost:8080/v3/api-docs>.
3. Ergänzen Sie eine `OpenAPI`-Bean mit Titel, Version und Beschreibung.
4. Dokumentieren Sie den `BuchController` mit `@Tag`, `@Operation(summary=...)` und `@ApiResponse` für 201/400/404/409.
5. Führen Sie in Swagger UI einen `POST` aus.

## Bonus

- Exportieren Sie die OpenAPI-JSON und importieren Sie sie in Postman oder Bruno.
- Recherchieren Sie den **API-First**-Ansatz: Generieren Sie Code aus einer OpenAPI-Datei (`openapi-generator-maven-plugin`). Vor- und Nachteile?

---

# Lösungen

### Lösung Aufgabe 1

| # | Methode + URL | Erfolg |
|---|---|---|
| 1 | `GET /api/buecher?genre=IT` | 200 |
| 2 | `POST /api/buecher` | 201 + Location |
| 3 | `PUT /api/buecher/{id}` (ganzes Objekt) oder `PATCH` (Teil) | 200 (oder 204) |
| 4 | `DELETE /api/buecher/{id}` | 204 |
| 5 | `POST /api/ausleihen` mit `{buchId, mitglied}` | 201 |
| 6 | `POST /api/ausleihen/{id}/rueckgabe` (Aktion als Unterressource) | 200 |
| 7 | `GET /api/mitglieder/{name}/ausleihen` | 200 |

- **Sicher** (ändern nichts): `GET`, `HEAD`, `OPTIONS`
- **Idempotent** (mehrfach = einmal): zusätzlich `PUT`, `DELETE`
- **Weder noch:** `POST`, `PATCH` (je nach Implementierung)

### Lösung Aufgabe 2

[`GlobalExceptionHandler.java`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/fehler/GlobalExceptionHandler.java)

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(NichtGefundenException.class)
    public ProblemDetail nichtGefunden(NichtGefundenException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
        pd.setTitle("Nicht gefunden");
        return pd;
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail validierung(MethodArgumentNotValidException ex) {
        Map<String, String> felder = ex.getBindingResult().getFieldErrors().stream()
                .collect(Collectors.toMap(FieldError::getField,
                        fe -> String.valueOf(fe.getDefaultMessage()), (a, b) -> a + "; " + b));
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Bitte Felder prüfen");
        pd.setProperty("felder", felder);
        return pd;
    }
}
```

```java
@PostMapping
public ResponseEntity<BuchDto> anlegen(@Valid @RequestBody BuchAnlegenRequest request) {
    BuchDto neu = buchService.anlegen(request);
    URI location = ServletUriComponentsBuilder.fromCurrentRequest()
            .path("/{id}").buildAndExpand(neu.id()).toUri();
    return ResponseEntity.created(location).body(neu);
}
```

Beispielantwort (400):

```json
{
  "detail": "Bitte Felder prüfen",
  "status": 400,
  "title": "Ungültige Eingabe",
  "felder": {
    "isbn": "ISBN: 10-17 Ziffern/Bindestriche",
    "titel": "must not be blank",
    "erscheinungsjahr": "must be greater than or equal to 1450"
  }
}
```

### Lösung Aufgabe 3

[`OpenApiConfig.java`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/config/OpenApiConfig.java) und die Annotationen im [`BuchController`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/buch/BuchController.java):

```java
@Tag(name = "Bücher", description = "Verwaltung des Buchbestands")
public class BuchController {

    @PostMapping
    @Operation(summary = "Buch anlegen")
    @ApiResponse(responseCode = "201", description = "angelegt")
    @ApiResponse(responseCode = "400", description = "ungültige Eingabe")
    @ApiResponse(responseCode = "409", description = "ISBN bereits vorhanden")
    public ResponseEntity<BuchDto> anlegen(...) { ... }
}
```

### Lösung Bonus

- **API-First:** Der Vertrag liegt vor dem Code fest, Frontend und Backend arbeiten parallel, und Clients lassen sich generieren. Nachteile: Ein zusätzlicher Build-Schritt, generierter Code ist schwerer anzupassen, und man muss die Spezifikation pflegen.
- **Code-First** (wie hier): schneller Start. Die Doku ist aber nur so gut wie die Annotationen.
