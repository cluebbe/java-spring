# Lektion 17 – Architekturgrundlagen und KI-Do's und Don'ts

**Tag 4 · Nachmittag · ca. 15 Minuten Übungszeit**

> **Im Kurs:** Aufgabe 3 (nur Probleme finden)
>
> **Optional, zum Nacharbeiten:** Aufgabe 1 (wird anhand der Folie besprochen), Aufgabe 2, verbesserte Version aus Aufgabe 3, Aufgabe 4

## Lernziele

- Sie kennen grundlegende Architekturstile (Schichten, Hexagonal/Ports & Adapters, Modulith, Microservices) und ihre Trade-offs.
- Sie strukturieren Pakete nach Fachlichkeit statt nach Technik.
- Sie setzen KI-Assistenten produktiv **und** verantwortungsvoll ein.

---

## Aufgabe 1 – Paketstruktur bewerten (15 min) · optional

Vergleichen Sie:

```
A) nach Technik                 B) nach Fachlichkeit
controller/                     buch/
  BuchController                  BuchController, BuchService, BuchRepository, Buch, BuchDto
  AusleiheController            ausleihe/
service/                          AusleiheController, AusleiheFacade, AusleiheService, ...
  BuchService                   websocket/
  AusleiheService               config/
repository/ ...
```

- a) Welche Struktur nutzt unser Projekt? Welche Vorteile hat sie bei wachsender Codebasis?
- b) Welche Klassen könnten `package-private` werden, wenn man Variante B konsequent nutzt?
- c) Wie würden Sie die Bibliothek in Microservices aufteilen? Lohnt sich das?

## Aufgabe 2 – Architekturentscheidung (ADR) · optional

Schreiben Sie ein kurzes **Architecture Decision Record** (max. 1 Seite) zur Frage:
*„Benachrichtigungen per rohem WebSocket oder per STOMP-Broker?“*

Gliederung: Kontext – Entscheidung – Alternativen – Konsequenzen.

## Aufgabe 3 – KI-generierten Code reviewen

Ein KI-Assistent hat auf die Anfrage „Schreibe einen Spring-Endpunkt zum Suchen von Büchern nach Autor“ folgenden Code geliefert. Finden Sie **mindestens sechs** Probleme:

```java
@RestController
public class SearchController {

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private BuchRepository repo;

    @GetMapping("/search")
    public List<Buch> search(@RequestParam String author) {
        System.out.println("searching " + author);
        String sql = "SELECT * FROM buch WHERE autor LIKE '%" + author + "%'";
        List<Buch> result = jdbc.query(sql, new BeanPropertyRowMapper<>(Buch.class));
        if (result.size() == 0) {
            return null;
        }
        return result;
    }
}
```

Schreiben Sie anschließend eine verbesserte Version, die zu unserer Architektur passt.

## Aufgabe 4 – Do's and Don'ts sammeln (Gruppendiskussion) · optional

Sammeln Sie im Team je fünf Do's und Don'ts für den Einsatz von KI-Assistenten (Copilot, ChatGPT, Claude, …) im Projektalltag. Denken Sie an Datenschutz, Lizenzen, Sicherheit, Qualität, Lernen und Teamarbeit.

---

# Lösungen

<details>
<summary><strong>Lösung Aufgabe 1</strong></summary>

- a) Unser Projekt nutzt Variante **B**, „Package by Feature“: [`buch`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/buch), [`ausleihe`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/ausleihe), [`websocket`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/websocket), [`config`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/config), [`fehler`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/fehler), [`jdbc`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/jdbc), [`hello`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/hello). Vorteile bei wachsender Codebasis:
  - **Zusammenhang:** Alles zu einem Feature liegt in einem Ordner. Wer an „Ausleihe“ arbeitet, findet Controller, Service, Repository und DTOs beieinander, statt in vier Ordnern zu suchen.
  - **Änderungen bleiben lokal:** Ein neues Feld in der Ausleihe betrifft meist nur das Paket `ausleihe`.
  - **Abhängigkeiten werden sichtbar:** Jeder `import` aus einem anderen Feature-Paket ist eine Abhängigkeit zwischen Features, etwa `ausleihe` → `buch`. Bei Variante A hängt jedes Paket ohnehin von jedem ab.
  - **Kapselung:** Innerhalb eines Pakets kann vieles package-private sein (b).
  - **Herauslösen:** Ein Feature-Paket lässt sich später leichter zu einem Modul oder eigenen Dienst machen (c).
  - Variante A ist bei sehr kleinen Projekten übersichtlich, wächst aber schlecht: `service/` enthält irgendwann 50 Klassen ohne Zusammenhang.
- b) Von außen gebraucht werden nur der Controller (für Spring reicht sogar package-private), die DTOs und die Klassen, die andere Features nutzen. Package-private werden könnten:
  - im Paket `buch`: `BuchMapper`, `BuchRepository`, `BuchAnlegenRequest`. `BuchService` und `Buch` braucht das Paket `ausleihe` (`findeEntity`, die Beziehung in `Ausleihe`), sie bleiben `public`.
  - im Paket `ausleihe`: `AusleiheService`, `AusleiheRepository`, `AusleihenRequest`. Von außen braucht man nur den Controller bzw. die `AusleiheFacade`. Aber: `BuchService` nutzt das `AusleiheRepository` (Prüfung „ausgeliehen?“). Sauberer wäre, wenn `BuchService` dafür eine öffentliche Methode der Ausleihe nutzt, statt deren Repository.
  - Spring kommt mit package-private Klassen und Konstruktoren zurecht, auch bei Beans und Controllern.
  - Solche Regeln prüfen **Spring Modulith** (jedes Top-Level-Paket ist ein Modul, nur die Klassen im Hauptpaket des Moduls sind öffentlich) oder **ArchUnit** als Test, z. B. „Kein Controller greift auf ein Repository zu“.
- c) Denkbarer Schnitt:
  - **Katalog-Service:** Bücher anlegen, suchen, ändern
  - **Ausleih-Service:** Ausleihen, Rückgaben, Fristen, Gebühren
  - **Benachrichtigungs-Service:** WebSocket-Verbindungen, verschickt Ereignisse
  - Sie würden über REST und Ereignisse miteinander sprechen (etwa „Buch ausgeliehen“ über einen Message-Broker).

  **Lohnt sich das?** Für diese Anwendung **nicht**. Sie ist klein, ein Team pflegt sie, und die Last ist gering. Microservices bringen viel Aufwand mit: Netzwerkaufrufe, die fehlschlagen können, keine gemeinsame Transaktion mehr (Ausleihen prüft den Bestand im Katalog-Service: Was, wenn der nicht antwortet?), eigene Datenbanken, Deployment, Monitoring und Versionierung der Schnittstellen. Besser ist ein gut geschnittener **modularer Monolith** wie Variante B. Microservices lohnen sich, wenn mehrere Teams unabhängig ausliefern müssen oder Teile sehr unterschiedlich skalieren.

</details>

<details>
<summary><strong>Lösung Aufgabe 2</strong></summary>

Beispiel:

> **ADR 1: Benachrichtigungen über rohe WebSockets**
>
> **Status:** angenommen, 2027-01-02
>
> **Kontext:** Offene Browser sollen sofort erfahren, wenn ein Buch ausgeliehen, zurückgegeben oder verlängert wird. Dazu kommt ein einfacher Chat. Die Anwendung läuft auf **einer** Instanz, es gibt zwei Kanäle (Chat, Ereignisse), alle Clients bekommen dieselben Nachrichten. Das Frontend ist reines JavaScript ohne Build-Schritt.
>
> **Entscheidung:** Wir nutzen rohe WebSockets (`TextWebSocketHandler`) mit einem eigenen `BroadcastHandler`, der alle Sessions kennt und an alle sendet. Ereignisse werden als JSON verschickt.
>
> **Alternativen:**
> - **STOMP mit eingebautem Simple Broker:** Topics, Abos und Nachrichten an einzelne Benutzer von Spring. Braucht im Browser eine STOMP-Bibliothek und mehr Konfiguration.
> - **STOMP mit externem Broker (RabbitMQ):** funktioniert über mehrere Instanzen. Ein zusätzliches System, das betrieben werden muss.
> - **Server-Sent Events:** reicht für die Ereignisse (nur der Server sendet), nicht für den Chat.
>
> **Konsequenzen:**
> - \+ keine zusätzlichen Abhängigkeiten, im Browser mit der eingebauten `WebSocket`-API nutzbar
> - \+ wenig Code, leicht zu verstehen und zu testen
> - − kein Routing nach Themen, keine Nachrichten an einzelne Benutzer, Verwalten der Sessions liegt bei uns
> - − funktioniert nur mit **einer** Instanz (siehe Lektion 12, Bonus)
> - **Neu bewerten**, sobald die Anwendung auf mehreren Instanzen läuft oder Nachrichten an einzelne Mitglieder gehen sollen (z. B. „Ihr Buch ist überfällig“). Dann STOMP mit externem Broker.

Ein ADR hält fest, **warum** eine Entscheidung so gefallen ist. ADRs liegen meist als Markdown im Repo, etwa unter `docs/adr/0001-websocket-benachrichtigungen.md`, und werden nicht geändert, sondern bei einer neuen Entscheidung durch ein neues ADR ersetzt.

</details>

<details>
<summary><strong>Lösung Aufgabe 3</strong></summary>

Probleme:

1. **SQL-Injection:** `author` wird in den SQL-Text eingesetzt (siehe Lektion 8, Aufgabe 4). Mit `%' OR '1'='1` kommen alle Zeilen, mit anderen Eingaben auch fremde Tabellen.
2. **Field Injection** (`@Autowired` am Feld) statt Konstruktor-Injection: Die Felder können nicht `final` sein, der Controller lässt sich im Test nur mit Reflection bestücken, und fehlende Abhängigkeiten fallen spät auf.
3. **Ungenutztes `repo`:** Das Repository mit passender Methode ist injiziert, wird aber nicht verwendet.
4. **Datenzugriff im Controller:** Keine Service-Schicht, der Controller enthält SQL. Das widerspricht unserer Schichtenarchitektur (Lektion 7 und 10).
5. **Entity statt DTO** nach außen (Lektion 10, Aufgabe 1). Außerdem fehlt das Feld `verfuegbar`, das alle anderen Endpunkte liefern.
6. **`return null` statt leerer Liste:** Der Client bekommt einen leeren Body mit Status 200 und muss den Sonderfall `null` behandeln. Eine leere Liste `[]` ist die richtige Antwort auf „nichts gefunden“. `result.size() == 0` schreibt man außerdem als `result.isEmpty()`.
7. **`System.out.println`** statt Logger (Lektion 15, Aufgabe 4).
8. **`BeanPropertyRowMapper` auf eine JPA-Entity:** Er setzt Werte über Setter. `Buch` hat keine Setter für `id` und `isbn`, diese Felder bleiben `null`. JPA wird umgangen, obwohl das Projekt JPA nutzt.
9. **API-Design:** `/search` und der englische Parameter `author` passen nicht zur übrigen API (`/api/buecher?…`, deutsche Namen). Kein `/api`-Präfix.
10. **Keine Prüfung der Eingabe:** Kein Mindest- und Höchstwert für die Länge. Ein leerer Suchtext liefert alle Bücher.
11. **Kein Paging:** Bei 100 000 Büchern kommt alles auf einmal.
12. **Groß- und Kleinschreibung:** `LIKE` ohne `LOWER` findet „martin“ nicht in „Robert C. Martin“ (in H2 und PostgreSQL).
13. **`SELECT *`:** holt alle Spalten, auch ungebrauchte, und bricht, wenn sich die Tabelle ändert.

Verbesserte Version in unserer Architektur:

Im `BuchRepository` gibt es die Methode schon (Lektion 9):

```java
List<Buch> findByAutorContainingIgnoreCase(String autorTeil);
```

Im `BuchService`:

```java
public List<BuchDto> sucheNachAutor(String autorTeil) {
    log.debug("Suche nach Autor '{}'", autorTeil);
    return buchRepository.findByAutorContainingIgnoreCase(autorTeil).stream()
            .map(this::toDto)
            .toList();
}
```

Im `BuchController` (Import `jakarta.validation.constraints.Size`):

```java
@GetMapping(params = "autor")
@Operation(summary = "Bücher eines Autors suchen")
public List<BuchDto> nachAutor(@RequestParam @Size(min = 2, max = 100) String autor) {
    return buchService.sucheNachAutor(autor);   // leere Liste, nie null
}
```

- `@GetMapping(params = "autor")`: Dieselbe URL `/api/buecher` wie die Liste, aber nur, wenn `?autor=` dabei ist. Spring wählt die passendere Methode.
- Konstruktor-Injection, Service-Schicht, DTOs, Logger: so wie im Rest des Projekts.
- Spring Data setzt den Parameter sicher ein, SQL-Injection ist ausgeschlossen. `IgnoreCase` erledigt die Groß- und Kleinschreibung.
- Für große Datenmengen: `Page<Buch> findByAutorContainingIgnoreCase(String autorTeil, Pageable pageable)` und `PagedModel` wie bei der Liste.

Test:

```bash
curl -i "localhost:8080/api/buecher?autor=martin"
```

```
HTTP/1.1 200 
Content-Type: application/json
Content-Length: 138

[{"id":1,"isbn":"978-0132350884","titel":"Clean Code","autor":"Robert C. Martin","erscheinungsjahr":2008,"genre":"IT","verfuegbar":false}]
```

```bash
curl -i "localhost:8080/api/buecher?autor=xyz"
curl -i "localhost:8080/api/buecher?autor=a"      # zu kurz
```

```
HTTP/1.1 200 
Content-Type: application/json
Content-Length: 2

[]
```

```
HTTP/1.1 400 
Content-Type: application/json
Transfer-Encoding: chunked
Connection: close

{"timestamp":"2027-01-02T17:07:42.533Z","status":400,"error":"Bad Request","path":"/api/buecher"}
```

- Seit Spring 6.1 prüft Spring MVC Constraints wie `@Size` an Parametern selbst, `@Validated` am Controller ist dafür nicht mehr nötig.
- Die 400-Antwort kommt noch im Standardformat ohne Feldliste. Der `GlobalExceptionHandler` fängt nur `MethodArgumentNotValidException` (ungültiger Body). Für Parameter wirft Spring eine `HandlerMethodValidationException`. Für ein einheitliches Format bekommt der Handler dafür eine eigene `@ExceptionHandler`-Methode.

**Fazit:** Der KI-Code „funktioniert“ beim ersten Ausprobieren, hat aber eine Sicherheitslücke und passt nicht zum Projekt. Die KI kannte weder die Architektur noch die vorhandene Repository-Methode. Mit mehr Kontext in der Anfrage („Spring Boot 4, Schichten Controller → Service → Repository, DTOs, nutze `BuchRepository`“) wäre das Ergebnis besser geworden. Prüfen muss man es trotzdem.

</details>

<details>
<summary><strong>Lösung Aufgabe 4</strong></summary>

Beispiel:

**Do's**

1. KI als Pair-Programmer für Boilerplate, Tests, Regex, Doku und Erklärungen nutzen
2. Jeden generierten Code **lesen, verstehen, testen** und reviewen wie Code von Kollegen
3. Kontext geben: Projektkonventionen, Versionen (z. B. „Spring Boot 4, Java 25“), vorhandene Klassen
4. Kleine, überprüfbare Schritte anfordern und Tests zuerst generieren lassen
5. Firmenrichtlinien beachten: freigegebene Tools und Enterprise-Konten mit Datenschutzvereinbarung

**Don'ts**

1. Keine Geheimnisse, Kundendaten oder personenbezogene Daten in öffentliche KI-Tools kopieren
2. Code nicht blind übernehmen. KIs erfinden APIs („Halluzinationen“) und nutzen veraltete Versionen.
3. Sicherheitsrelevanten Code (Auth, Krypto, SQL) nicht ohne Expertenreview übernehmen
4. Lizenzfragen nicht ignorieren: Herkunft größerer Codeblöcke prüfen
5. Das eigene Lernen nicht auslagern: Grundlagen selbst verstehen, sonst kann man die Ausgabe nicht beurteilen

Bei der Diskussion lohnt ein Blick auf die Regeln des eigenen Unternehmens: Welche Werkzeuge sind freigegeben, mit welchen Daten darf man sie füttern, und wie wird KI-generierter Code im Review gekennzeichnet?

</details>
