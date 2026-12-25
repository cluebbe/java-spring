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

### Lösung Aufgabe 1

- a) Variante **B** (Package by Feature). Alles, was zu einem Feature gehört, liegt beieinander. Änderungen sind lokal, Abhängigkeiten zwischen Features werden sichtbar, und ein späteres Herauslösen (Modulith → Microservice) ist einfacher.
- b) z. B. `BuchMapper`, `BuchRepository`, `AusleiheService`. Nur Controller, DTOs und die Facade bzw. der öffentliche Service müssten `public` sein. Tools wie **Spring Modulith** oder **ArchUnit** können solche Regeln prüfen.
- c) Denkbar: Katalog-Service (Bücher), Ausleih-Service, Benachrichtigungs-Service. Für eine Anwendung dieser Größe lohnt es sich **nicht**: verteilte Transaktionen, Netzwerkfehler, Deployment- und Monitoring-Aufwand. Besser ist ein gut geschnittener **modularer Monolith**.

### Lösung Aufgabe 2 (Beispiel)

> **Kontext:** Browser sollen über Ausleihen informiert werden. Es gibt eine Instanz und zwei Kanäle (Chat, Ereignisse).
> **Entscheidung:** Rohe WebSockets mit eigenem Broadcast-Handler.
> **Alternativen:** STOMP + Simple Broker; STOMP + RabbitMQ; Server-Sent Events.
> **Konsequenzen:** + wenig Abhängigkeiten, im Browser ohne Bibliothek nutzbar, leicht zu verstehen. − kein Topic-Routing, keine Nachrichten an einzelne Benutzer, keine Skalierung über mehrere Instanzen. Bei mehr als einer Instanz oder Benutzer-Nachrichten wird die Entscheidung neu bewertet.

### Lösung Aufgabe 3

Probleme:

1. **SQL-Injection** durch String-Verkettung
2. Field Injection (`@Autowired` am Feld) statt Konstruktor-Injection, dazu ein ungenutztes `repo`
3. Datenbankzugriff direkt im Controller: keine Service-Schicht
4. Entity statt DTO wird zurückgegeben
5. `return null` statt leerer Liste: Der Client erhält einen leeren Body bzw. `null`.
6. `System.out.println` statt Logger
7. `BeanPropertyRowMapper` auf eine JPA-Entity ohne Setter für alle Felder: Felder bleiben leer.
8. Pfad `/search` und englische Parameter passen nicht zur API (`/api/buecher?autor=`). Es gibt kein Paging und keine Längenbegrenzung.
9. `LIKE` ohne `LOWER` → Groß-/Kleinschreibung

Verbesserte Version (in unsere Architektur integriert):

```java
// BuchRepository
List<Buch> findByAutorContainingIgnoreCase(String autorTeil);

// BuchService
public List<BuchDto> sucheNachAutor(String autorTeil) {
    return buchRepository.findByAutorContainingIgnoreCase(autorTeil).stream()
            .map(this::toDto)
            .toList();
}

// BuchController
@GetMapping(params = "autor")
public List<BuchDto> nachAutor(@RequestParam @Size(min = 2, max = 100) String autor) {
    return buchService.sucheNachAutor(autor);   // leere Liste, nie null
}
```

(Für `@Size` am Parameter muss der Controller mit `@Validated` annotiert sein.)

### Lösung Aufgabe 4 (Beispiel)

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
