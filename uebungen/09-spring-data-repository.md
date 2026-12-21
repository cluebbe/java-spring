# Lektion 9 – Spring Data und Repository-Schicht

**Tag 3 · Vormittag · ca. 60 Minuten Übungszeit**

> **Im Kurs:** Aufgabe 1 und 2, Aufgabe 3 (nur die beiden `GET`-Endpunkte), Aufgabe 4 (Code übernehmen)
>
> **Optional, zum Nacharbeiten:** `POST` und `DELETE` aus Aufgabe 3 (kommen in Lektion 10 mit DTOs), Bonus

## Lernziele

- Sie bilden Tabellen als JPA-Entitäten ab (`@Entity`, `@Id`, `@GeneratedValue`, `@Column`, `@Enumerated`, `@ManyToOne`).
- Sie nutzen `JpaRepository` für CRUD, Derived Queries, `@Query` und Paging.
- Sie konfigurieren den Datenbankzugriff in `application.properties`.

---

## Aufgabe 1 – Entität `Buch`

Erstellen Sie im Paket `de.schulung.bibliothek.buch`:

- `enum Genre { ROMAN, SACHBUCH, IT, KRIMI, KINDERBUCH }`
- `@Entity Buch` mit `id` (Long, generiert), `isbn` (eindeutig, max. 20 Zeichen, Pflicht), `titel`, `autor`, `erscheinungsjahr`, `genre` (als **String** speichern!)
- einem `protected` Default-Konstruktor (für JPA) und einem fachlichen Konstruktor

Konfiguration:

```properties
spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.show-sql=true
spring.jpa.defer-datasource-initialization=true
```

Legen Sie `src/main/resources/data.sql` mit einigen `INSERT`s an (Vorlage: [`data.sql`](../code/bibliothek-api/src/main/resources/data.sql)). Prüfen Sie in der H2-Konsole, welche Tabelle Hibernate erzeugt hat.

**Frage:** Warum ist `@Enumerated(EnumType.ORDINAL)` (Standard!) gefährlich?

## Aufgabe 2 – Repository

```java
public interface BuchRepository extends JpaRepository<Buch, Long> { }
```

Ergänzen Sie:

1. `Optional<Buch> findByIsbn(String isbn)`
2. `boolean existsByIsbn(String isbn)`
3. `List<Buch> findByAutorContainingIgnoreCase(String autorTeil)`
4. `Page<Buch> findByGenre(Genre genre, Pageable pageable)`
5. eine JPQL-Abfrage mit `@Query`: alle Bücher zwischen zwei Erscheinungsjahren, nach Jahr sortiert

Probieren Sie die Methoden aus, z. B. in einem `CommandLineRunner` oder einem Test.

## Aufgabe 3 – CRUD und Paging über REST

Erstellen Sie einen ersten (noch einfachen) Controller `/api/buecher`:

- `GET /api/buecher?page=0&size=5&sort=titel,asc` → paginierte Liste
- `GET /api/buecher/{id}` → ein Buch oder 404
- `POST /api/buecher` → speichern
- `DELETE /api/buecher/{id}`

Tipp: Ein `Pageable` als Methodenparameter wird von Spring automatisch aus `page`, `size`, `sort` befüllt. Geben Sie `new PagedModel<>(page)` zurück, um ein stabiles JSON-Format zu erhalten.

## Aufgabe 4 – Beziehung `Ausleihe`

**Im Kurs (5 min):** Übernehmen Sie `Ausleihe.java` und `AusleiheRepository.java` aus der [Musterlösung](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/ausleihe) und vollziehen Sie Mapping und Abfragen nach.

**Zum Selbermachen:** Erstellen Sie die Entität `Ausleihe` mit `@ManyToOne(fetch = LAZY) Buch buch`, `mitglied`, `ausgeliehenAm`, `faelligAm`, `zurueckgegebenAm` (nullable). Dazu ein `AusleiheRepository` mit:

- `boolean existsByBuchIdAndZurueckgegebenAmIsNull(Long buchId)`
- `long countByMitgliedAndZurueckgegebenAmIsNull(String mitglied)`
- `@Query` mit `join fetch` für alle offenen Ausleihen inklusive Buch

## Bonus

Schalten Sie `logging.level.org.hibernate.SQL=DEBUG` ein und rufen Sie die Bücherliste auf. Wie viele SQL-Statements sehen Sie? Recherchieren Sie das **N+1-Problem**.

---

# Lösungen

Code: Pakete [`buch`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/buch) und [`ausleihe`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/ausleihe)

### Lösung Aufgabe 1

```java
@Entity
public class Buch {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String isbn;

    @Column(nullable = false) private String titel;
    @Column(nullable = false) private String autor;
    private int erscheinungsjahr;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Genre genre;

    protected Buch() { }      // für JPA
    public Buch(String isbn, String titel, String autor, int erscheinungsjahr, Genre genre) { ... }
}
```

Hibernate erzeugt die Tabelle `BUCH` mit den Spalten `ID, ISBN, TITEL, AUTOR, ERSCHEINUNGSJAHR, GENRE`. CamelCase wird zu snake_case: `ausgeliehenAm` → `AUSGELIEHEN_AM`.

**ORDINAL** speichert die Position (0, 1, 2 …). Fügt jemand später ein Genre in der Mitte ein, verweisen alle gespeicherten Zahlen auf falsche Werte.

### Lösung Aufgabe 2

```java
public interface BuchRepository extends JpaRepository<Buch, Long> {
    Optional<Buch> findByIsbn(String isbn);
    boolean existsByIsbn(String isbn);
    List<Buch> findByAutorContainingIgnoreCase(String autorTeil);
    Page<Buch> findByGenre(Genre genre, Pageable pageable);

    @Query("select b from Buch b where b.erscheinungsjahr between :von and :bis order by b.erscheinungsjahr")
    List<Buch> findeImZeitraum(@Param("von") int von, @Param("bis") int bis);
}
```

JPQL arbeitet mit **Entitäts- und Feldnamen** (`Buch`, `erscheinungsjahr`), nicht mit Tabellen- und Spaltennamen.

### Lösung Aufgabe 3

Finale Version mit DTOs: [`BuchController.java`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/buch/BuchController.java). Einfache Zwischenversion:

```java
@GetMapping
public PagedModel<Buch> liste(Pageable pageable) {
    return new PagedModel<>(repository.findAll(pageable));
}

@GetMapping("/{id}")
public ResponseEntity<Buch> eins(@PathVariable Long id) {
    return ResponseEntity.of(repository.findById(id));   // 200 oder 404
}
```

Antwortformat:

```json
{ "content": [ ... ], "page": { "size": 5, "number": 0, "totalElements": 10, "totalPages": 2 } }
```

### Lösung Aufgabe 4

```java
@Query("select a from Ausleihe a join fetch a.buch where a.zurueckgegebenAm is null order by a.faelligAm")
List<Ausleihe> findeOffeneMitBuch();
```

### Lösung Bonus

Wird pro Buch eine Zusatzabfrage ausgelöst (z. B. ein Lazy-Zugriff oder eine Verfügbarkeitsprüfung pro Zeile), entstehen 1 + N Statements. Abhilfe: `join fetch`, `@EntityGraph`, eine gezielte Abfrage für alle IDs auf einmal oder eine DTO-Projektion.
