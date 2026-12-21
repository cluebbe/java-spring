// Inhalte Tag 2–3 (Lektion 7–12): Services, SQL, Spring Data, Architektur, REST, WebSockets
const E = require('./engine');

module.exports = async function teil2() {
  // ------------------------------------------------------------ Lektion 7
  await E.chapter({
    nr: 7, tag: 2, titel: 'Services, Komponenten, Architektur mit Spring', icon: 'FaLayerGroup',
    ziele: ['@Component, @Service, @Repository, @Controller', 'Bean-Scopes und Konfiguration', 'Struktur Controller – Service – Repository', 'Erweiterte Endpunkte und Tests'],
  });

  await E.cards({
    titel: 'Stereotyp-Annotationen',
    intro: 'Alle sind Spezialisierungen von @Component – sie machen eine Klasse zur Bean und beschreiben ihre Rolle.',
    karten: [
      { icon: 'FaPlug', h: '@RestController', t: 'Web-Schicht: HTTP ↔ Java, JSON-Serialisierung, Validierung der Eingaben.' },
      { icon: 'FaGears', h: '@Service', t: 'Geschäftslogik und Transaktionsgrenzen (@Transactional).' },
      { icon: 'FaDatabase', h: '@Repository', t: 'Datenzugriff; übersetzt Datenbank-Exceptions in Springs DataAccessException.' },
      { icon: 'FaPuzzlePiece', h: '@Component', t: 'Allgemeine Bean ohne besondere Rolle, z. B. AnfrageZaehler.' },
    ],
  });

  E.table({
    titel: 'Bean-Scopes',
    kopf: ['Scope', 'Lebensdauer', 'Typischer Einsatz'],
    breiten: [2.6, 4.6, 4.93],
    zeilen: [
      ['singleton (Standard)', 'eine Instanz pro ApplicationContext', 'Services, Repositories, Controller – zustandslos!'],
      ['prototype', 'neue Instanz bei jeder Anforderung', 'zustandsbehaftete Hilfsobjekte'],
      ['request', 'eine Instanz pro HTTP-Anfrage', 'Anfragekontext, z. B. Korrelations-ID'],
      ['session', 'eine Instanz pro HTTP-Session', 'Warenkorb (klassische Web-Apps)'],
      ['application / websocket', 'ServletContext / WebSocket-Session', 'selten'],
    ],
    notes: 'Live-Demo: GET /api/info mehrfach aufrufen – Zähler steigt (Singleton), injizierter Prototype bleibt gleich, über ObjectProvider angeforderter Prototype ändert sich.',
  });

  E.bulletsCode({
    titel: 'Konfiguration: @Bean und @ConfigurationProperties',
    punkte: [
      '**@Configuration + @Bean:** Beans für fremde Klassen, z. B. Clock oder ObjectMapper',
      '**@ConfigurationProperties:** typsicheres Binden eines Präfixes an ein Record',
      '**Relaxed Binding:** leihfrist-tage → leihfristTage',
      '**@Validated:** ungültige Konfiguration verhindert den Start',
      'Clock als Bean macht zeitabhängige Logik **testbar**',
    ],
    label: 'config/AppConfig.java + BibliothekProperties.java',
    code: `@Configuration
public class AppConfig {
    @Bean
    public Clock clock() {
        return Clock.systemDefaultZone();
    }
}

@Validated
@ConfigurationProperties(prefix = "bibliothek")
public record BibliothekProperties(
        @Min(1) int leihfristTage,
        @Min(1) int maxAusleihenProMitglied,
        @Min(1) int verlaengerungTage) { }

# application.properties
bibliothek.leihfrist-tage=28
bibliothek.max-ausleihen-pro-mitglied=3
bibliothek.verlaengerung-tage=14`,
  });

  E.flow({
    titel: 'Controller – Service – Repository',
    schritte: [
      { h: 'Client', t: 'Browser, curl, App' },
      { h: 'Controller', t: 'HTTP, JSON, Validierung, Status-Codes' },
      { h: 'Service', t: 'Geschäftsregeln, Transaktionen' },
      { h: 'Repository', t: 'Datenzugriff, Queries' },
      { h: 'Datenbank', t: 'H2, PostgreSQL, MySQL …' },
    ],
    unten: [
      'Abhängigkeiten zeigen **nur nach unten** – das Repository kennt den Controller nicht',
      'Jede Schicht ist einzeln testbar: Controller mit gemocktem Service, Service mit gemocktem Repository',
      'Geschäftsregeln wie „ISBN existiert bereits“ gehören in den **Service**, nicht in den Controller',
    ],
  });

  await E.uebung({
    nr: 7, titel: 'Scopes, Konfiguration und Schichten', dauer: '30 min', datei: 'uebungen/07-services-komponenten-architektur.md',
    aufgaben: ['BibliothekProperties binden und validieren', 'Start mit ungültigem Wert ausprobieren', 'Clock-Bean bereitstellen', 'Optional: Scopes mit AnfrageZaehler und Instanzmarke', 'Optional: Schichtenskizze „Bücher verwalten“'],
  });

  // ------------------------------------------------------------ Lektion 8
  await E.chapter({
    nr: 8, tag: 2, titel: 'Datenbankgrundlagen und SQL', icon: 'FaDatabase',
    ziele: ['SELECT, INSERT, UPDATE, DELETE', 'Datenmodellierung und einfache Joins', 'JDBC-Anbindung in Java', 'SQL in der H2-Konsole oder MySQL Workbench ausführen'],
  });

  E.flow({
    titel: 'Relationales Modell der Übungsdatenbank',
    schritte: [
      { h: 'UEB_BUCH', t: 'id (PK), isbn (UNIQUE), titel, autor, jahr, genre' },
      { h: 'UEB_AUSLEIHE', t: 'id (PK), buch_id (FK), mitglied_id (FK), ausgeliehen_am, zurueck_am' },
      { h: 'UEB_MITGLIED', t: 'id (PK), name, email (UNIQUE), seit' },
    ],
    unten: [
      '**Primärschlüssel (PK):** identifiziert jede Zeile eindeutig',
      '**Fremdschlüssel (FK):** verweist auf eine Zeile einer anderen Tabelle – die Datenbank sichert die Konsistenz',
      'Die Beziehung Buch – Mitglied ist **n:m** und wird über die Zwischentabelle Ausleihe aufgelöst',
      'Skript: code/sql/01-schema.sql, Lösungen: code/sql/02-loesungen.sql',
    ],
  });

  E.codeSlide({
    titel: 'CRUD in SQL',
    label: 'code/sql/02-loesungen.sql (Auszug)',
    code: `-- Lesen (Read)
SELECT titel, jahr FROM ueb_buch WHERE genre = 'IT' ORDER BY jahr DESC;

-- Aggregieren
SELECT genre, COUNT(*) AS anzahl FROM ueb_buch
GROUP BY genre HAVING COUNT(*) > 1;

-- Anlegen (Create)
INSERT INTO ueb_buch (id, isbn, titel, autor, jahr, genre)
VALUES (7, '978-0201633610', 'Design Patterns', 'Erich Gamma', 1994, 'IT');

-- Ändern (Update) – nie ohne WHERE!
UPDATE ueb_buch SET titel = 'Spring in Action, 6th Edition' WHERE id = 3;

-- Löschen (Delete)
DELETE FROM ueb_mitglied
WHERE email IS NULL AND id NOT IN (SELECT mitglied_id FROM ueb_ausleihe);`,
    hinweise: ['**WHERE** filtert Zeilen', '**ORDER BY** sortiert', '**GROUP BY / HAVING** aggregiert und filtert Gruppen', '**UPDATE / DELETE ohne WHERE** betrifft alle Zeilen!', 'H2-Konsole: /h2-console, JDBC-URL jdbc:h2:mem:bibliothek'],
    codeSize: 13,
  });

  await E.compare({
    titel: 'Joins',
    links: { icon: 'FaLink', h: 'INNER JOIN', codeSize: 13, code: `-- nur Zeilen mit Partner
SELECT m.name, b.titel
FROM ueb_ausleihe a
JOIN ueb_buch b
  ON b.id = a.buch_id
JOIN ueb_mitglied m
  ON m.id = a.mitglied_id
WHERE a.zurueck_am IS NULL;` },
    rechts: { icon: 'FaTable', h: 'LEFT JOIN', codeSize: 13, code: `-- alle Bücher, auch ohne Ausleihe
SELECT b.titel,
       COUNT(a.id) AS ausleihen
FROM ueb_buch b
LEFT JOIN ueb_ausleihe a
  ON a.buch_id = b.id
GROUP BY b.id, b.titel
ORDER BY ausleihen DESC;` },
    fazit: 'COUNT(a.id) statt COUNT(*): Nur so zählt ein Buch ohne Ausleihe als 0.',
  });

  E.bulletsCode({
    titel: 'JDBC: Java ↔ Datenbank',
    punkte: [
      '**DataSource** liefert Verbindungen aus einem Pool (Spring Boot: HikariCP)',
      '**PreparedStatement** mit ?-Platzhaltern – schützt vor SQL-Injection',
      '**ResultSet** zeilenweise lesen',
      '**try-with-resources** schließt Connection, Statement und ResultSet',
      'Spring vereinfacht das mit **JdbcTemplate / JdbcClient** – und noch mehr mit JPA (Lektion 9)',
    ],
    label: 'jdbc/BuchJdbcDao.java',
    code: `public List<String> titelVonAutor(String autorTeil) {
    String sql = "SELECT titel FROM buch "
               + "WHERE LOWER(autor) LIKE ? ORDER BY titel";
    List<String> titel = new ArrayList<>();
    try (Connection con = dataSource.getConnection();
         PreparedStatement ps = con.prepareStatement(sql)) {
        ps.setString(1, "%" + autorTeil.toLowerCase() + "%");
        try (ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                titel.add(rs.getString("titel"));
            }
        }
    } catch (SQLException e) {
        throw new IllegalStateException("DB-Fehler", e);
    }
    return titel;
}`,
    codeSize: 12,
  });

  await E.compare({
    titel: 'SQL-Injection',
    links: { icon: 'FaCircleXmark', h: 'Gefährlich', codeSize: 13, code: `String sql = "SELECT * FROM buch "
  + "WHERE autor = '" + eingabe + "'";

// eingabe = x' OR '1'='1
// → WHERE autor = 'x' OR '1'='1'
// → liefert ALLE Zeilen` },
    rechts: { icon: 'FaShieldHalved', h: 'Sicher', codeSize: 13, code: `String sql = "SELECT * FROM buch "
  + "WHERE autor = ?";
PreparedStatement ps =
    con.prepareStatement(sql);
ps.setString(1, eingabe);
// Wert wird getrennt übertragen` },
    fazit: 'Benutzereingaben niemals in SQL-Strings verketten – immer Parameter verwenden.',
  });

  await E.uebung({
    nr: 8, titel: 'SQL und JDBC', dauer: '60 min', datei: 'uebungen/08-datenbankgrundlagen-sql.md',
    aufgaben: ['H2 einbinden, Konsole öffnen, 01-schema.sql ausführen', 'SQL-Aufgaben 1 und 3–8: SELECT, GROUP BY, INSERT, UPDATE, DELETE, JOINs', 'BuchJdbcDao: titelVonAutor mit PreparedStatement', 'Optional: ER-Modell, weitere Abfragen und DAO-Methoden'],
  });

  // ------------------------------------------------------------ Lektion 9
  await E.chapter({
    nr: 9, tag: 3, titel: 'Spring Data und Repository-Schicht', icon: 'FaDatabase',
    ziele: ['Spring Data JPA für Entitäten und Repositories nutzen', '@Entity, @Id und weitere Mapping-Annotationen', 'Datenbankzugriff in application.properties konfigurieren', 'CRUD und Paging'],
  });

  E.bulletsCode({
    titel: 'JPA-Entität',
    punkte: [
      '**@Entity:** Klasse ↔ Tabelle (Buch → BUCH)',
      '**@Id + @GeneratedValue:** Primärschlüssel, von der Datenbank vergeben',
      '**@Column:** nullable, unique, length',
      '**@Enumerated(STRING):** Enum als Text speichern, nicht als Zahl',
      '**@ManyToOne:** Beziehung mit Fremdschlüssel (Ausleihe → Buch)',
      'JPA braucht einen parameterlosen Konstruktor (protected genügt)',
    ],
    label: 'buch/Buch.java',
    code: `@Entity
public class Buch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String isbn;

    @Column(nullable = false)
    private String titel;

    private int erscheinungsjahr;

    @Enumerated(EnumType.STRING)
    private Genre genre;

    protected Buch() { }           // für JPA

    public Buch(String isbn, String titel, ...) { ... }
}`,
  });

  E.bulletsCode({
    titel: 'Repository: Interface genügt',
    punkte: [
      '**JpaRepository<Buch, Long>** liefert save, findById, findAll, deleteById, count …',
      '**Derived Queries:** die Abfrage wird aus dem Methodennamen abgeleitet',
      '**@Query:** eigene JPQL- oder native SQL-Abfragen',
      '**Pageable / Page:** Paging und Sortierung ohne eigenen Code',
      'Die Implementierung erzeugt Spring zur Laufzeit',
    ],
    label: 'buch/BuchRepository.java',
    code: `public interface BuchRepository
        extends JpaRepository<Buch, Long> {

    Optional<Buch> findByIsbn(String isbn);

    boolean existsByIsbn(String isbn);

    List<Buch> findByAutorContainingIgnoreCase(String teil);

    Page<Buch> findByGenre(Genre genre, Pageable pageable);

    @Query("""
        select b from Buch b
        where b.erscheinungsjahr between :von and :bis
        order by b.erscheinungsjahr""")
    List<Buch> findeImZeitraum(int von, int bis);
}`,
  });

  E.bulletsCode({
    titel: 'Konfiguration und Paging über REST',
    punkte: [
      '**spring.datasource.*:** URL, Benutzer, Passwort',
      '**ddl-auto=create-drop:** Schema aus den Entities – nur für Entwicklung und Schulung!',
      'In Produktion: **Flyway / Liquibase** für Migrationen',
      '**data.sql** für Beispieldaten (defer-datasource-initialization)',
      'Pageable wird aus **?page=0&size=5&sort=titel,asc** befüllt',
      '**PagedModel** liefert stabiles JSON: content + page',
    ],
    label: 'application.properties + BuchController',
    code: `spring.datasource.url=jdbc:h2:mem:bibliothek
spring.datasource.username=sa
spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.defer-datasource-initialization=true
spring.h2.console.enabled=true

@GetMapping
public PagedModel<BuchDto> liste(
        @RequestParam(required = false) Genre genre,
        @PageableDefault(size = 20, sort = "titel")
        Pageable pageable) {
    return new PagedModel<>(
        buchService.suche(null, genre, pageable));
}`,
  });

  await E.uebung({
    nr: 9, titel: 'Entitäten und Repositories', dauer: '60 min', datei: 'uebungen/09-spring-data-repository.md',
    aufgaben: ['Entität Buch mit Genre-Enum, data.sql', 'BuchRepository mit Derived Queries und @Query', 'Einfacher Controller: Liste mit Paging, Detail', 'Ausleihe und AusleiheRepository aus der Musterlösung übernehmen', 'Optional: Ausleihe selbst schreiben, N+1-Problem erkennen'],
  });

  // ------------------------------------------------------------ Lektion 10
  await E.chapter({
    nr: 10, tag: 3, titel: 'Architekturmuster und Schichten', icon: 'FaDiagramProject',
    ziele: ['Controller, Service, Repository und Facade', 'Data Transfer Objects (DTOs)', 'Das MVC-Pattern', 'Geschäftslogik modellieren'],
  });

  await E.compare({
    titel: 'Warum DTOs?',
    links: { icon: 'FaTriangleExclamation', h: 'Entity direkt zurückgeben', items: ['API ändert sich mit jedem DB-Refactoring', 'Interne Felder werden sichtbar', 'Mass Assignment: Client setzt id oder Status', 'Lazy-Beziehungen → Exceptions oder N+1', 'Zyklen bei der JSON-Serialisierung'] },
    rechts: { icon: 'FaCircleCheck', h: 'DTOs (Records)', items: ['Stabiler API-Vertrag', 'Pro Anwendungsfall genau die nötigen Felder', 'Berechnete Felder, z. B. verfuegbar', 'Eingabe-DTO mit Bean Validation', 'Mapping an einer Stelle (BuchMapper)'] },
  });

  E.bulletsCode({
    titel: 'Eingabe-DTO mit Validierung',
    punkte: [
      '**Bean Validation** (Jakarta): @NotBlank, @Size, @Min, @Max, @Pattern, @NotNull',
      'Im Controller: **@Valid @RequestBody**',
      'Fehler → **MethodArgumentNotValidException** → HTTP 400',
      'Getrennte DTOs für **Eingabe** (Request) und **Ausgabe** (Dto)',
    ],
    label: 'buch/BuchAnlegenRequest.java + BuchDto.java',
    code: `public record BuchAnlegenRequest(
        @NotBlank @Pattern(regexp = "[0-9-]{10,17}")
        String isbn,
        @NotBlank @Size(max = 200) String titel,
        @NotBlank @Size(max = 100) String autor,
        @Min(1450) @Max(2100) int erscheinungsjahr,
        @NotNull Genre genre) { }

public record BuchDto(Long id, String isbn, String titel,
        String autor, int erscheinungsjahr, Genre genre,
        boolean verfuegbar) { }

@PostMapping
public ResponseEntity<BuchDto> anlegen(
        @Valid @RequestBody BuchAnlegenRequest request) { ... }`,
  });

  E.bulletsCode({
    titel: 'Service-Schicht und Transaktionen',
    punkte: [
      '**@Transactional(readOnly = true)** auf der Klasse, **@Transactional** auf schreibenden Methoden',
      'Fachliche Fehler als eigene Exceptions: **NichtGefunden**, **Konflikt**',
      '**Dirty Checking:** Änderungen an geladenen Entities werden beim Commit geschrieben – kein save() nötig',
      'Der Service spricht mit Entities, nach außen gibt er DTOs heraus',
    ],
    label: 'buch/BuchService.java (Auszug)',
    code: `@Service
@Transactional(readOnly = true)
public class BuchService {

    @Transactional
    public BuchDto anlegen(BuchAnlegenRequest req) {
        if (buchRepository.existsByIsbn(req.isbn())) {
            throw new KonfliktException(
                "ISBN " + req.isbn() + " ist bereits vorhanden");
        }
        Buch neu = buchRepository.save(BuchMapper.toEntity(req));
        return toDto(neu);
    }

    @Transactional
    public BuchDto aktualisieren(Long id, BuchAnlegenRequest req) {
        Buch buch = findeEntity(id);
        BuchMapper.aktualisiere(buch, req);   // Dirty Checking
        return toDto(buch);
    }
}`,
    codeSize: 12,
  });

  E.flow({
    titel: 'Facade: ein Anwendungsfall, mehrere Services',
    schritte: [
      { h: 'AusleiheController', t: 'POST /api/ausleihen' },
      { h: 'AusleiheFacade', t: 'koordiniert den Anwendungsfall' },
      { h: 'BuchService', t: 'Buch laden (404?)' },
      { h: 'AusleiheService', t: 'Regeln prüfen, speichern (409?)' },
      { h: 'Benachrichtigung', t: 'WebSocket-Ereignis senden' },
    ],
    codeUnten: `public AusleiheDto ausleihen(AusleihenRequest request) {
    Buch buch = buchService.findeEntity(request.buchId());
    Ausleihe ausleihe = ausleiheService.ausleihen(buch, request.mitglied());
    benachrichtigung.senden("AUSGELIEHEN", buch.getTitel() + " an " + request.mitglied());
    return AusleiheDto.von(ausleihe, ausleiheService.heute());
}`,
    codeSize: 13,
  });

  await E.compare({
    titel: 'MVC und Rich Domain Model',
    links: { icon: 'FaDiagramProject', h: 'Model – View – Controller', items: ['**Model:** Daten und Logik (Entity, Service, DTO)', '**View:** Darstellung – hier HTML/JS im Browser', '**Controller:** nimmt Anfragen an und steuert', 'Klassisch serverseitig: Thymeleaf; heute oft REST + SPA'] },
    rechts: { icon: 'FaLightbulb', h: 'Logik dort, wo die Daten sind', items: ['Ausleihe.istUeberfaellig(heute)', 'Ausleihe.zurueckgeben(heute)', 'Ausleihe.verlaengern(tage, heute)', 'Der Service orchestriert, die Entity schützt ihre Invarianten'] },
  });

  await E.uebung({
    nr: 10, titel: 'DTOs, Services und Facade', dauer: '60 min', datei: 'uebungen/10-architekturmuster-schichten.md',
    aufgaben: ['BuchDto, BuchAnlegenRequest (Validierung), BuchMapper', 'BuchService mit Konflikt- und Nicht-gefunden-Fehlern', 'Controller auf DTOs umstellen: POST, PUT, DELETE', 'Paket ausleihe übernehmen, AusleiheService.ausleihen selbst schreiben', 'Optional: Service, Facade und Controller komplett selbst bauen'],
  });

  // ------------------------------------------------------------ Lektion 11
  await E.chapter({
    nr: 11, tag: 3, titel: 'HTTP, REST und OpenAPI', icon: 'FaRoute',
    ziele: ['HTTP-Methoden und Status-Codes', 'REST-Prinzipien anwenden', 'APIs mit OpenAPI dokumentieren', 'Swagger in Spring Boot integrieren'],
  });

  E.table({
    titel: 'HTTP-Methoden in unserer API',
    kopf: ['Methode', 'Beispiel', 'Bedeutung', 'Sicher', 'Idempotent', 'Erfolg'],
    breiten: [1.3, 3.9, 2.5, 1.2, 1.5, 1.73],
    zeilen: [
      ['GET', '/api/buecher?genre=IT', 'lesen', 'ja', 'ja', '200'],
      ['POST', '/api/buecher', 'anlegen / Aktion', 'nein', 'nein', '201 + Location'],
      ['PUT', '/api/buecher/{id}', 'ganz ersetzen', 'nein', 'ja', '200 / 204'],
      ['PATCH', '/api/buecher/{id}', 'teilweise ändern', 'nein', 'meist nein', '200'],
      ['DELETE', '/api/buecher/{id}', 'löschen', 'nein', 'ja', '204'],
      ['POST', '/api/ausleihen/{id}/rueckgabe', 'fachliche Aktion', 'nein', 'nein', '200'],
    ],
  });

  await E.cards({
    titel: 'Status-Codes und REST-Prinzipien',
    karten: [
      { icon: 'FaCircleCheck', h: '2xx Erfolg', t: ['200 OK, 201 Created, 204 No Content'] },
      { icon: 'FaTriangleExclamation', h: '4xx Client-Fehler', t: ['400 Validierung, 404 Not Found', '409 Conflict, 401/403 Auth'], farbe: E.C.accent3 },
      { icon: 'FaServer', h: '5xx Server-Fehler', t: ['500 – ein Bug oder Ausfall, nie absichtlich für fachliche Fehler'], farbe: E.C.accent5 },
      { icon: 'FaLink', h: 'Ressourcen', t: ['Substantive im Plural: /api/buecher/{id}', 'Hierarchien: /mitglieder/{id}/ausleihen'] },
      { icon: 'FaRotate', h: 'Zustandslos', t: ['Jede Anfrage trägt alle Infos', 'skaliert horizontal'] },
      { icon: 'FaFileCode', h: 'Repräsentationen', t: ['JSON, Content-Type und Accept', 'einheitliche Fehler: ProblemDetail'] },
    ],
  });

  E.bulletsCode({
    titel: 'Einheitliche Fehler mit ProblemDetail (RFC 9457)',
    punkte: [
      '**@RestControllerAdvice** behandelt Exceptions zentral',
      'Fachliche Exception → passender Status-Code',
      'Antwort: type, title, status, detail, instance + eigene Felder',
      'Das Frontend zeigt detail und Feldfehler direkt an',
    ],
    label: 'fehler/GlobalExceptionHandler.java',
    code: `@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(NichtGefundenException.class)
    public ProblemDetail nichtGefunden(NichtGefundenException ex) {
        return ProblemDetail.forStatusAndDetail(
                HttpStatus.NOT_FOUND, ex.getMessage());
    }

    @ExceptionHandler(KonfliktException.class)
    public ProblemDetail konflikt(KonfliktException ex) {
        return ProblemDetail.forStatusAndDetail(
                HttpStatus.CONFLICT, ex.getMessage());
    }
}

// HTTP/1.1 404
// {"detail":"Buch 99 existiert nicht",
//  "status":404,"title":"Nicht gefunden"}`,
    codeSize: 12,
  });

  E.bulletsCode({
    titel: 'OpenAPI und Swagger UI',
    punkte: [
      '**OpenAPI:** maschinenlesbare Beschreibung der API (JSON/YAML)',
      '**springdoc-openapi** erzeugt sie aus den Controllern',
      'Swagger UI: **/swagger-ui.html** – API im Browser ausprobieren',
      'Spezifikation: **/v3/api-docs** – Import in Postman oder Bruno, Client-Generierung',
      'Annotationen: @Tag, @Operation, @ApiResponse, @Parameter',
    ],
    label: 'pom.xml + BuchController',
    code: `<dependency>
  <groupId>org.springdoc</groupId>
  <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
  <version>3.2.1</version>
</dependency>

@RestController
@RequestMapping("/api/buecher")
@Tag(name = "Bücher")
public class BuchController {

    @PostMapping
    @Operation(summary = "Buch anlegen")
    @ApiResponse(responseCode = "201", description = "angelegt")
    @ApiResponse(responseCode = "409", description = "ISBN existiert")
    public ResponseEntity<BuchDto> anlegen(...) { ... }
}`,
  });

  await E.uebung({
    nr: 11, titel: 'Saubere REST-API mit Doku', dauer: '45 min', datei: 'uebungen/11-http-rest-openapi.md',
    aufgaben: ['201 + Location, 204, 404, 400, 409 umsetzen', 'GlobalExceptionHandler mit ProblemDetail und Feldfehlern', 'springdoc einbinden, POST dokumentieren', 'In Swagger UI ausprobieren', 'Optional: REST-Design auf Papier, OpenAPI-Bean'],
  });

  // ------------------------------------------------------------ Lektion 12
  await E.chapter({
    nr: 12, tag: 3, titel: 'WebSockets und Echtzeitkommunikation', icon: 'FaBolt',
    ziele: ['Unterschiede zwischen REST und WebSockets', 'WebSocket-Endpunkt in Spring Boot', 'Einfache Chat-Demo', 'Nachrichtenversand und Broadcast testen'],
  });

  await E.compare({
    titel: 'REST vs. WebSocket',
    links: { icon: 'FaRotate', h: 'REST (HTTP)', items: ['Request → Response, der Client fragt', 'Verbindung pro Anfrage, zustandslos', 'Caching, Status-Codes, gut zu debuggen', 'Server kann nicht von sich aus senden', 'Ideal für CRUD'] },
    rechts: { icon: 'FaBolt', h: 'WebSocket', items: ['Dauerhafte, bidirektionale Verbindung', 'Start per HTTP-Upgrade (ws:// bzw. wss://)', 'Server schickt jederzeit (Push)', 'Geringe Latenz und wenig Overhead pro Nachricht', 'Ideal für Chat, Live-Updates, Kollaboration'] },
    fazit: 'Wenn nur der Server Daten schickt, reichen auch Server-Sent Events (SSE).',
  });

  E.bulletsCode({
    titel: 'WebSocket-Handler mit Broadcast',
    punkte: [
      '**TextWebSocketHandler** mit Lebenszyklus-Methoden',
      'Offene Sessions in einem **thread-sicheren Set**',
      '**ConcurrentWebSocketSessionDecorator:** parallele Sends sicher machen',
      'Registrierung mit **@EnableWebSocket** und WebSocketConfigurer',
      'Endpunkte: /ws/chat und /ws/ereignisse',
    ],
    label: 'websocket/BroadcastHandler.java + WebSocketConfig.java',
    code: `public abstract class BroadcastHandler extends TextWebSocketHandler {
    private final Set<WebSocketSession> sessions =
            ConcurrentHashMap.newKeySet();

    @Override
    public void afterConnectionEstablished(WebSocketSession s) {
        sessions.add(new ConcurrentWebSocketSessionDecorator(
                s, 5_000, 64 * 1024));
    }

    public void anAlleSenden(String text) {
        for (WebSocketSession s : sessions) {
            if (s.isOpen()) s.sendMessage(new TextMessage(text));
        }
    }
}

@Configuration @EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {
    public void registerWebSocketHandlers(WebSocketHandlerRegistry r) {
        r.addHandler(chatHandler, "/ws/chat");
    }
}`,
    codeSize: 11,
    notes: 'Im echten Code ist sendMessage in try/catch (IOException). Hier gekürzt.',
  });

  E.bulletsCode({
    titel: 'Chat im Browser testen',
    punkte: [
      'Browser-API **new WebSocket(url)** – keine Bibliothek nötig',
      'Ereignisse: **onopen, onmessage, onclose, onerror**',
      '**ws.send(text)** schickt eine Nachricht',
      'Test: **zwei Tabs** öffnen → Broadcast sehen',
      'Server-Push: Ausleihe per curl auslösen → Ereignis erscheint in allen Browsern',
    ],
    label: 'static/chat.html (Auszug)',
    code: `const ws = new WebSocket(\`ws://\${location.host}/ws/chat\`);

ws.onopen = () => status.textContent = 'Verbunden';

ws.onmessage = (event) => {
    const p = document.createElement('p');
    p.textContent = event.data;
    verlauf.append(p);
};

formular.addEventListener('submit', (e) => {
    e.preventDefault();
    ws.send(\`\${name.value}: \${text.value}\`);
    text.value = '';
});`,
  });

  await E.uebung({
    nr: 12, titel: 'Chat und Live-Ereignisse', dauer: '30 min', datei: 'uebungen/12-websockets-echtzeit.md',
    aufgaben: ['BroadcastHandler und ChatWebSocketHandler', 'WebSocketConfig; fertige chat.html mit zwei Tabs testen', 'Ereignis-Klassen übernehmen und in der Facade aktivieren', 'Ausleihe per curl auslösen und das Ereignis beobachten', 'Optional: Szenarien REST/WebSocket/SSE, STOMP'],
  });
};
