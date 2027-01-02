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

Code: [`fehler/GlobalExceptionHandler.java`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/fehler/GlobalExceptionHandler.java), [`config/OpenApiConfig.java`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/config/OpenApiConfig.java), [`buch/BuchController.java`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/buch/BuchController.java)

<details>
<summary><strong>Lösung Aufgabe 1</strong></summary>

| # | Methode + URL | Erfolg | sicher | idempotent |
|---|---|---|---|---|
| 1 | `GET /api/buecher?genre=IT` | 200 | ja | ja |
| 2 | `POST /api/buecher` | 201 + `Location` | nein | nein |
| 3 | `PUT /api/buecher/{id}` (ganzes Objekt) oder `PATCH /api/buecher/{id}` (nur der Titel) | 200 mit dem Buch (oder 204 ohne Inhalt) | nein | `PUT` ja, `PATCH` nicht garantiert |
| 4 | `DELETE /api/buecher/{id}` | 204 | nein | ja |
| 5 | `POST /api/ausleihen` mit `{"buchId":1,"mitglied":"anna"}` | 201 | nein | nein |
| 6 | `POST /api/ausleihen/{id}/rueckgabe` | 200 | nein | nein |
| 7 | `GET /api/mitglieder/{name}/ausleihen` oder `GET /api/ausleihen?mitglied=anna` | 200 | ja | ja |

- **Sicher** (safe): Die Anfrage ändert nichts auf dem Server. Das gilt für `GET`, `HEAD` und `OPTIONS`. Browser, Proxys und Suchmaschinen dürfen sichere Anfragen jederzeit wiederholen oder vorab laden.
- **Idempotent:** Mehrfaches Ausführen hat dieselbe Wirkung wie einmaliges. Das gilt für alle sicheren Methoden und zusätzlich für `PUT` und `DELETE`: Zweimal dasselbe Buch mit `PUT` setzen ergibt denselben Zustand. Das zweite `DELETE` liefert zwar 404 statt 204, der Zustand („Buch ist weg“) ist aber derselbe.
- **Weder noch:** `POST` legt bei jedem Aufruf etwas Neues an (zwei Bücher, zwei Ausleihen). `PATCH` kann idempotent sein („Titel = X“), muss es aber nicht („Seitenzahl + 1“).
- Zu 5 und 6: Ausleihen und Rückgabe sind Aktionen, keine Felder. Man modelliert sie als eigene Ressource (`/api/ausleihen`) oder als Unterressource (`/rueckgabe`). Verben im Pfad wie `/api/buecher/3/ausleihen` sind verbreitet, aber weniger REST-typisch.
- Zu 6: Die zweite Rückgabe liefert 409, die Aktion ist also nicht idempotent.

</details>

<details>
<summary><strong>Lösung Aufgabe 2</strong></summary>

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/fehler/GlobalExceptionHandler.java`:

```java
package de.schulung.bibliothek.fehler;

import java.util.Map;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Lektion 11 – zentrale Fehlerbehandlung. Antwortformat: RFC 9457 "Problem Details".
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(NichtGefundenException.class)
    public ProblemDetail nichtGefunden(NichtGefundenException ex) {
        return problem(HttpStatus.NOT_FOUND, "Nicht gefunden", ex.getMessage());
    }

    @ExceptionHandler(KonfliktException.class)
    public ProblemDetail konflikt(KonfliktException ex) {
        log.info("Konflikt: {}", ex.getMessage());
        return problem(HttpStatus.CONFLICT, "Konflikt", ex.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail validierung(MethodArgumentNotValidException ex) {
        Map<String, String> felder = ex.getBindingResult().getFieldErrors().stream()
                .collect(Collectors.toMap(
                        fe -> fe.getField(),
                        fe -> String.valueOf(fe.getDefaultMessage()),
                        (a, b) -> a + "; " + b));
        ProblemDetail pd = problem(HttpStatus.BAD_REQUEST, "Ungültige Eingabe", "Bitte Felder prüfen");
        pd.setProperty("felder", felder);
        return pd;
    }

    private static ProblemDetail problem(HttpStatus status, String titel, String detail) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(status, detail);
        pd.setTitle(titel);
        return pd;
    }
}
```

- `@RestControllerAdvice` gilt für alle Controller. Fliegt irgendwo eine `NichtGefundenException`, ruft Spring die passende `@ExceptionHandler`-Methode auf.
- `ProblemDetail` ist das Standardformat für Fehler nach RFC 9457, mit Content-Type `application/problem+json`. Der Status im Objekt bestimmt den HTTP-Status der Antwort.
- `MethodArgumentNotValidException` wirft Spring bei `@Valid`, wenn die Prüfung fehlschlägt. `felder` sammelt pro Feld die Meldung. Hat ein Feld mehrere Fehler, verbindet `(a, b) -> a + "; " + b` sie, sonst würde `toMap` bei doppelten Schlüsseln eine Exception werfen.
- Die Meldungen wie „must not be blank“ kommen aus Bean Validation. Die Sprache richtet sich nach dem Header `Accept-Language` der Anfrage, ohne Header nach der Spracheinstellung des Servers. Mit `-H "Accept-Language: de-DE"` oder auf einem deutsch eingestellten Rechner erscheint „darf nicht leer sein“. Swagger UI und Browser schicken den Header mit. Eigene Texte setzt man mit `message = "…"` an der Annotation, wie bei der ISBN.

Der Controller (vollständig in Lektion 10, Aufgabe 2):

- **201 + `Location`:** `anlegen` baut mit `ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}")` die URL des neuen Buchs und gibt `ResponseEntity.created(location).body(neu)` zurück.
- **204:** `loeschen` hat `@ResponseStatus(HttpStatus.NO_CONTENT)` und gibt nichts zurück.
- **404 und 409:** Der Service wirft `NichtGefundenException` bzw. `KonfliktException`, der Handler übersetzt sie.
- **400:** `@Valid @RequestBody` im Controller, der Handler liefert die Feldliste.

Test:

```bash
curl -i localhost:8080/api/buecher/999
```

```
HTTP/1.1 404 
Content-Type: application/problem+json
Transfer-Encoding: chunked

{"detail":"Buch 999 existiert nicht","status":404,"title":"Nicht gefunden"}
```

```bash
curl -i -X POST localhost:8080/api/buecher -H "Content-Type: application/json" \
     -d '{"isbn":"abc","titel":"","autor":"X","erscheinungsjahr":1200,"genre":"IT"}'
```

```
HTTP/1.1 400 
Content-Type: application/problem+json
Transfer-Encoding: chunked
Connection: close

{"detail":"Bitte Felder prüfen","status":400,"title":"Ungültige Eingabe","felder":{"titel":"must not be blank","isbn":"ISBN: 10-17 Ziffern/Bindestriche","erscheinungsjahr":"must be greater than or equal to 1450"}}
```

Gültiges Buch anlegen, dann dieselbe ISBN noch einmal:

```
HTTP/1.1 201 
Location: http://localhost:8080/api/buecher/11
Content-Type: application/json
Transfer-Encoding: chunked

{"id":11,"isbn":"978-0596009205","titel":"Head First Java","autor":"Kathy Sierra","erscheinungsjahr":2005,"genre":"IT","verfuegbar":true}
```

```
HTTP/1.1 409 
Content-Type: application/problem+json
Transfer-Encoding: chunked

{"detail":"ISBN 978-0596009205 ist bereits vorhanden","status":409,"title":"Konflikt"}
```

Ausgeliehenes Buch löschen, dann ein freies:

```
HTTP/1.1 409 
Content-Type: application/problem+json
Transfer-Encoding: chunked

{"detail":"Buch 1 ist ausgeliehen und kann nicht gelöscht werden","status":409,"title":"Konflikt"}
```

```
HTTP/1.1 204
```

</details>

<details>
<summary><strong>Lösung Aufgabe 3</strong></summary>

1. In der `pom.xml`:
   ```xml
   <properties>
       <springdoc.version>3.2.1</springdoc.version>
   </properties>

   <dependency>
       <groupId>org.springdoc</groupId>
       <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
       <version>${springdoc.version}</version>
   </dependency>
   ```
   springdoc 3.x gehört zu Spring Boot 4, springdoc 2.x zu Spring Boot 3. Die Pfade legt `application.properties` fest:
   ```properties
   springdoc.swagger-ui.path=/swagger-ui.html
   springdoc.api-docs.path=/v3/api-docs
   ```
2. <http://localhost:8080/swagger-ui.html> leitet weiter auf `/swagger-ui/index.html` und zeigt alle Endpunkte, gruppiert nach Controller. <http://localhost:8080/v3/api-docs> liefert dieselbe Beschreibung als JSON (OpenAPI 3.1):
   ```json
   {"openapi":"3.1.0","info":{"title":"Bibliothek API","description":"Schulungsprojekt Java/Spring Fullstack","contact":{"name":"Schulungsteam"},"version":"1.0"},"servers":[{"url":"http://localhost:8080","description":"Generated server url"}],"tags":[{"name":"Bücher","description":"Verwaltung des Buchbestands"}],"paths":{ ... }}
   ```
   springdoc erzeugt die Beschreibung aus den Controllern: Pfade, Parameter, Request- und Response-Typen. Die Annotationen ergänzen nur Texte und Status-Codes.
3. Die `OpenAPI`-Bean:

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/config/OpenApiConfig.java`:

```java
package de.schulung.bibliothek.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Lektion 11 – Metadaten für die OpenAPI-Beschreibung.
 *   Swagger UI:  http://localhost:8080/swagger-ui.html
 *   JSON:        http://localhost:8080/v3/api-docs
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI bibliothekOpenApi() {
        return new OpenAPI().info(new Info()
                .title("Bibliothek API")
                .version("1.0")
                .description("Schulungsprojekt Java/Spring Fullstack")
                .contact(new Contact().name("Schulungsteam")));
    }
}
```

4. Im `BuchController` (vollständig in Lektion 10, Aufgabe 2):
   - `@Tag(name = "Bücher", description = "Verwaltung des Buchbestands")` an der Klasse: Überschrift der Gruppe in Swagger UI.
   - `@Operation(summary = "…")` an jeder Methode: Kurzbeschreibung.
   - `@ApiResponse(responseCode = "201", description = "angelegt")` usw.: mögliche Antworten. An `anlegen` stehen 201, 400 und 409, an `eins` 404, an `loeschen` 409.
   - `@Parameter(description = "Teil des Titels")` beschreibt einen Parameter.
5. In Swagger UI: *POST /api/buecher* aufklappen → *Try it out* → Beispiel-JSON im Feld *Request body* anpassen, z. B.
   ```json
   {"isbn":"978-0596009205","titel":"Head First Java","autor":"Kathy Sierra","erscheinungsjahr":2005,"genre":"IT"}
   ```
   → *Execute*. Swagger UI zeigt den passenden `curl`-Befehl, den Status 201, den `location`-Header und das angelegte Buch. Mit ungültigen Werten erscheint die 400-Antwort mit `felder`.

</details>

<details>
<summary><strong>Lösung Bonus</strong></summary>

**Export und Import:**

```bash
curl -o bibliothek-openapi.json http://localhost:8080/v3/api-docs
```

- **Postman:** *Import* → Datei `bibliothek-openapi.json` wählen. Postman legt eine Collection mit einer Anfrage pro Endpunkt an.
- **Bruno:** *Import Collection* → *OpenAPI V3 Spec* → Datei wählen.
- Statt der Datei kann man in beiden Werkzeugen auch die URL `http://localhost:8080/v3/api-docs` angeben.
- Die Base-URL steht im Feld `servers` der JSON-Datei (`http://localhost:8080`).

**API-First:** Zuerst schreibt man die OpenAPI-Datei, daraus erzeugt ein Generator Interfaces und DTOs. Der Controller implementiert das erzeugte Interface. Beispiel für die `pom.xml` (aktuelle Version des Plugins auf Maven Central nachsehen):

```xml
<plugin>
    <groupId>org.openapitools</groupId>
    <artifactId>openapi-generator-maven-plugin</artifactId>
    <version><!-- aktuelle Version --></version>
    <executions>
        <execution>
            <goals><goal>generate</goal></goals>
            <configuration>
                <inputSpec>${project.basedir}/src/main/resources/bibliothek-openapi.yaml</inputSpec>
                <generatorName>spring</generatorName>
                <apiPackage>de.schulung.bibliothek.api</apiPackage>
                <modelPackage>de.schulung.bibliothek.api.model</modelPackage>
                <configOptions>
                    <interfaceOnly>true</interfaceOnly>
                    <useSpringBoot3>true</useSpringBoot3>
                </configOptions>
            </configuration>
        </execution>
    </executions>
</plugin>
```

Ob der Generator Spring Boot 4 schon unterstützt und welche Optionen er dafür braucht, steht in der Dokumentation des Plugins.

| | API-First | Code-First (wie in der Schulung) |
|---|---|---|
| **Vorteile** | Der Vertrag steht fest, bevor Code entsteht. Frontend, Backend und andere Teams arbeiten parallel. Clients (TypeScript, Java …) lassen sich aus derselben Datei erzeugen. Änderungen am Vertrag sind im Review sichtbar. | Schneller Start, keine zweite Datei. Code und Doku passen immer zusammen, weil die Doku aus dem Code entsteht. |
| **Nachteile** | Zusätzlicher Build-Schritt. Generierter Code ist schwer anzupassen. Die OpenAPI-Datei muss man lernen und pflegen. | Der Vertrag entsteht nebenbei und ändert sich unbemerkt mit dem Code. Die Doku ist nur so gut wie die Annotationen. Andere Teams müssen warten, bis der Code steht. |

</details>
