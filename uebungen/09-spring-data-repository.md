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

<details>
<summary><strong>Lösung Aufgabe 1</strong></summary>

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/buch/Genre.java`:

```java
package de.schulung.bibliothek.buch;

public enum Genre {
    ROMAN, SACHBUCH, IT, KRIMI, KINDERBUCH
}
```

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/buch/Buch.java`:

```java
package de.schulung.bibliothek.buch;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

/**
 * Lektion 9 – JPA-Entität. Hibernate erzeugt daraus die Tabelle BUCH.
 */
@Entity
public class Buch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String isbn;

    @Column(nullable = false)
    private String titel;

    @Column(nullable = false)
    private String autor;

    private int erscheinungsjahr;

    @Enumerated(EnumType.STRING)   // als Text speichern, nicht als Ordinalzahl!
    @Column(nullable = false, length = 20)
    private Genre genre;

    /** JPA verlangt einen parameterlosen Konstruktor (darf protected sein). */
    protected Buch() {
    }

    public Buch(String isbn, String titel, String autor, int erscheinungsjahr, Genre genre) {
        this.isbn = isbn;
        this.titel = titel;
        this.autor = autor;
        this.erscheinungsjahr = erscheinungsjahr;
        this.genre = genre;
    }

    public Long getId() {
        return id;
    }

    public String getIsbn() {
        return isbn;
    }

    public String getTitel() {
        return titel;
    }

    public void setTitel(String titel) {
        this.titel = titel;
    }

    public String getAutor() {
        return autor;
    }

    public void setAutor(String autor) {
        this.autor = autor;
    }

    public int getErscheinungsjahr() {
        return erscheinungsjahr;
    }

    public void setErscheinungsjahr(int erscheinungsjahr) {
        this.erscheinungsjahr = erscheinungsjahr;
    }

    public Genre getGenre() {
        return genre;
    }

    public void setGenre(Genre genre) {
        this.genre = genre;
    }

    @Override
    public String toString() {
        return "Buch{id=" + id + ", isbn='" + isbn + "', titel='" + titel + "'}";
    }
}
```

- `@Id` + `@GeneratedValue(strategy = IDENTITY)`: Die Datenbank vergibt die ID beim `INSERT`. Vor dem Speichern ist `id` `null`.
- `@Column(nullable = false, unique = true, length = 20)` wird zu `isbn varchar(20) not null unique`.
- `@Enumerated(EnumType.STRING)` speichert den **Namen** (`'IT'`), nicht die Position.
- Der `protected` Default-Konstruktor ist für Hibernate: Es erzeugt Objekte beim Laden aus der Datenbank und setzt die Felder danach. Der fachliche Konstruktor ist für den eigenen Code. Die Setter für `titel`, `autor` usw. werden in Lektion 10 zum Ändern gebraucht. `isbn` hat keinen Setter.

In `application.properties`:

```properties
spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.show-sql=true
spring.jpa.defer-datasource-initialization=true
```

- `create-drop`: Hibernate legt die Tabellen beim Start aus den Entities an und löscht sie beim Beenden. Gut für Übungen mit H2 im Speicher, **nie** in Produktion (dort `validate` oder `none` und Migrationen mit Flyway/Liquibase).
- `show-sql=true` schreibt jedes SQL-Statement ins Log.
- `defer-datasource-initialization=true`: `data.sql` läuft erst **nach** dem Anlegen der Tabellen. Ohne diese Einstellung läuft `data.sql` zuerst und bricht ab, weil `buch` noch nicht existiert.

`src/main/resources/data.sql` (in dieser Lektion nur die Bücher, die Ausleihen kommen mit Aufgabe 4 dazu):

```sql
-- Beispieldaten (wird nach dem Schema-Aufbau durch Hibernate ausgeführt)
INSERT INTO buch (isbn, titel, autor, erscheinungsjahr, genre) VALUES
  ('978-0132350884', 'Clean Code', 'Robert C. Martin', 2008, 'IT'),
  ('978-0134685991', 'Effective Java', 'Joshua Bloch', 2018, 'IT'),
  ('978-1617298752', 'Spring in Action', 'Craig Walls', 2022, 'IT'),
  ('978-0201633610', 'Design Patterns', 'Erich Gamma', 1994, 'IT'),
  ('978-3257228007', 'Der Vorleser', 'Bernhard Schlink', 1995, 'ROMAN'),
  ('978-3462050318', 'Die Vermessung der Welt', 'Daniel Kehlmann', 2005, 'ROMAN'),
  ('978-3596905102', 'Der Prozess', 'Franz Kafka', 1925, 'ROMAN'),
  ('978-3442314034', 'Sapiens', 'Yuval Noah Harari', 2011, 'SACHBUCH'),
  ('978-3426281550', 'Der Schwarm', 'Frank Schätzing', 2004, 'KRIMI'),
  ('978-3551551672', 'Harry Potter und der Stein der Weisen', 'J. K. Rowling', 1997, 'KINDERBUCH');
```

In der H2-Konsole (<http://localhost:8080/h2-console>, JDBC-URL `jdbc:h2:mem:bibliothek`, User `sa`) erscheint links die Tabelle **BUCH**. Hibernate hat sie so angelegt (Log mit `show-sql`):

```sql
create table buch (
    erscheinungsjahr integer not null,
    id bigint generated by default as identity,
    isbn varchar(20) not null unique,
    autor varchar(255) not null,
    titel varchar(255) not null,
    genre enum ('IT','KINDERBUCH','KRIMI','ROMAN','SACHBUCH') not null,
    primary key (id)
)
```

- Spaltennamen entstehen aus den Feldnamen. CamelCase wird zu snake_case: `ausgeliehenAm` → `AUSGELIEHEN_AM` (Aufgabe 4).
- `SELECT * FROM BUCH;` in der H2-Konsole zeigt die Beispieldaten.

**Warum ist `ORDINAL` gefährlich?** `ORDINAL` speichert die Position im Enum: `ROMAN` = 0, `SACHBUCH` = 1, `IT` = 2 … Fügt jemand später ein Genre in der Mitte ein (z. B. `LYRIK` nach `ROMAN`), verschieben sich alle Nummern. Alle gespeicherten Bücher ab `SACHBUCH` zeigen dann auf das falsche Genre, ohne Fehlermeldung. Auch Umsortieren oder Löschen eines Werts hat diese Folge. Mit `STRING` steht der Name in der Tabelle. Umbenennen bleibt heikel, fällt aber beim Laden als Fehler auf.

</details>

<details>
<summary><strong>Lösung Aufgabe 2</strong></summary>

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/buch/BuchRepository.java`:

```java
package de.schulung.bibliothek.buch;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Lektion 9 – Spring Data erzeugt die Implementierung zur Laufzeit.
 * CRUD-Methoden (save, findById, findAll, deleteById, count ...) erben wir von JpaRepository.
 */
public interface BuchRepository extends JpaRepository<Buch, Long> {

    // Derived Queries: die SQL-Abfrage wird aus dem Methodennamen abgeleitet
    Optional<Buch> findByIsbn(String isbn);

    boolean existsByIsbn(String isbn);

    List<Buch> findByAutorContainingIgnoreCase(String autorTeil);

    Page<Buch> findByGenre(Genre genre, Pageable pageable);

    Page<Buch> findByTitelContainingIgnoreCase(String titelTeil, Pageable pageable);

    // Eigene JPQL-Abfrage (objektorientiert: Entität + Feldnamen, nicht Tabellen + Spalten)
    @Query("select b from Buch b where b.erscheinungsjahr between :von and :bis order by b.erscheinungsjahr")
    List<Buch> findeImZeitraum(@Param("von") int von, @Param("bis") int bis);

    // Native SQL ist ebenfalls möglich
    @Query(value = "SELECT COUNT(*) FROM buch WHERE genre = :genre", nativeQuery = true)
    long zaehleNativ(@Param("genre") String genre);
}
```

`findByTitelContainingIgnoreCase` und `zaehleNativ` gehören nicht zur Aufgabe. Die Musterlösung braucht die erste Methode in Lektion 10 für die Suche, die zweite zeigt eine Native Query.

- **Derived Queries:** Spring Data liest den Methodennamen und baut daraus die Abfrage: `findBy` + `Autor` + `Containing` (`LIKE %…%`) + `IgnoreCase` (`LOWER(...)`).
- `existsBy…` liefert `boolean` und lädt keine Entity.
- `Pageable` als letzter Parameter: Spring Data ergänzt `LIMIT`/`OFFSET` und eine zweite Abfrage für die Gesamtzahl.
- **JPQL** arbeitet mit **Entitäts- und Feldnamen** (`Buch`, `erscheinungsjahr`), nicht mit Tabellen- und Spaltennamen. `:von` und `:bis` sind benannte Parameter.

Ausprobieren mit einem `CommandLineRunner`, der beim Start einmal läuft (danach wieder löschen):

```java
package de.schulung.bibliothek;

import de.schulung.bibliothek.buch.BuchRepository;
import de.schulung.bibliothek.buch.Genre;
import de.schulung.bibliothek.ausleihe.AusleiheRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

@Component
public class RepoProbe implements CommandLineRunner {
    private final BuchRepository repo;
    private final AusleiheRepository ausleihen;
    RepoProbe(BuchRepository repo, AusleiheRepository ausleihen) { this.repo = repo; this.ausleihen = ausleihen; }
    @Override
    public void run(String... args) {
        System.out.println("PROBE findByIsbn: " + repo.findByIsbn("978-0134685991"));
        System.out.println("PROBE existsByIsbn: " + repo.existsByIsbn("978-0134685991") + " / " + repo.existsByIsbn("000"));
        System.out.println("PROBE findByAutorContainingIgnoreCase(\"MARTIN\"): " + repo.findByAutorContainingIgnoreCase("MARTIN"));
        var seite = repo.findByGenre(Genre.IT, PageRequest.of(0, 2));
        System.out.println("PROBE findByGenre(IT, Seite 0, Größe 2): " + seite.getContent() + ", gesamt " + seite.getTotalElements() + ", Seiten " + seite.getTotalPages());
        System.out.println("PROBE findeImZeitraum(1990, 2005): " + repo.findeImZeitraum(1990, 2005));
        System.out.println("PROBE existsByBuchIdAndZurueckgegebenAmIsNull(1): " + ausleihen.existsByBuchIdAndZurueckgegebenAmIsNull(1L));
        System.out.println("PROBE countByMitgliedAndZurueckgegebenAmIsNull(\"anna\"): " + ausleihen.countByMitgliedAndZurueckgegebenAmIsNull("anna"));
        ausleihen.findeOffeneMitBuch().forEach(a -> System.out.println("PROBE findeOffeneMitBuch: " + a.getMitglied() + " – " + a.getBuch().getTitel() + " fällig " + a.getFaelligAm()));
    }
}
```

Ausgabe:

```
findByIsbn: Optional[Buch{id=2, isbn='978-0134685991', titel='Effective Java'}]
existsByIsbn: true / false
findByAutorContainingIgnoreCase("MARTIN"): [Buch{id=1, isbn='978-0132350884', titel='Clean Code'}]
findByGenre(IT, Seite 0, Größe 2): [Buch{id=1, isbn='978-0132350884', titel='Clean Code'}, Buch{id=2, isbn='978-0134685991', titel='Effective Java'}], gesamt 4, Seiten 2
findeImZeitraum(1990, 2005): [Buch{id=4, isbn='978-0201633610', titel='Design Patterns'}, Buch{id=5, isbn='978-3257228007', titel='Der Vorleser'}, Buch{id=10, isbn='978-3551551672', titel='Harry Potter und der Stein der Weisen'}, Buch{id=9, isbn='978-3426281550', titel='Der Schwarm'}, Buch{id=6, isbn='978-3462050318', titel='Die Vermessung der Welt'}]
existsByBuchIdAndZurueckgegebenAmIsNull(1): true
countByMitgliedAndZurueckgegebenAmIsNull("anna"): 1
findeOffeneMitBuch: ben – Der Vorleser fällig 2026-12-21
findeOffeneMitBuch: anna – Clean Code fällig 2027-01-20
```

Die `AusleiheRepository`-Zeilen gehören zu Aufgabe 4. Die Fälligkeitsdaten hängen vom heutigen Datum ab, weil `data.sql` mit `CURRENT_DATE` rechnet.

</details>

<details>
<summary><strong>Lösung Aufgabe 3</strong></summary>

Einfache Zwischenversion, direkt auf dem Repository. In Lektion 10 kommen Service und DTOs dazu, die finale Version ist [`BuchController.java`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/buch/BuchController.java).

```java
package de.schulung.bibliothek.buch;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PagedModel;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Lektion 9 – einfache Zwischenversion: direkt auf dem Repository, noch ohne Service und DTOs.
 */
@RestController
@RequestMapping("/api/buecher")
public class BuchController {

    private final BuchRepository repository;

    public BuchController(BuchRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public PagedModel<Buch> liste(Pageable pageable) {
        return new PagedModel<>(repository.findAll(pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Buch> eins(@PathVariable Long id) {
        return ResponseEntity.of(repository.findById(id));   // 200 oder 404
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Buch anlegen(@RequestBody Buch buch) {
        return repository.save(buch);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> loeschen(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
```

- `Pageable` befüllt Spring automatisch aus `?page=0&size=5&sort=titel,asc`. Ohne Angaben gilt Seite 0 mit 20 Einträgen.
- `new PagedModel<>(page)` liefert ein festes JSON-Format mit `content` und `page`. Ein `Page`-Objekt direkt zurückzugeben wird nicht empfohlen: Sein JSON-Format hängt von internen Klassen ab und kann sich mit neuen Spring-Versionen ändern.
- `ResponseEntity.of(optional)` liefert 200 mit dem Buch oder 404 ohne Inhalt.
- Hier geht noch die **Entity** direkt nach außen. Das ist für den Anfang in Ordnung, Lektion 10 erklärt, warum man später DTOs nimmt.

Test:

```bash
curl -i "localhost:8080/api/buecher?page=0&size=5&sort=titel,asc"
```

```
HTTP/1.1 200 
Content-Type: application/json
Content-Length: 674

{"content":[{"isbn":"978-0132350884","titel":"Clean Code","autor":"Robert C. Martin","erscheinungsjahr":2008,"genre":"IT","id":1},{"isbn":"978-3596905102","titel":"Der Prozess","autor":"Franz Kafka","erscheinungsjahr":1925,"genre":"ROMAN","id":7},{"isbn":"978-3426281550","titel":"Der Schwarm","autor":"Frank Schätzing","erscheinungsjahr":2004,"genre":"KRIMI","id":9},{"isbn":"978-3257228007","titel":"Der Vorleser","autor":"Bernhard Schlink","erscheinungsjahr":1995,"genre":"ROMAN","id":5},{"isbn":"978-0201633610","titel":"Design Patterns","autor":"Erich Gamma","erscheinungsjahr":1994,"genre":"IT","id":4}],"page":{"size":5,"number":0,"totalElements":10,"totalPages":2}}
```

```bash
curl -i localhost:8080/api/buecher/2
curl -i localhost:8080/api/buecher/999
```

```
HTTP/1.1 200 
Content-Type: application/json
Transfer-Encoding: chunked

{"isbn":"978-0134685991","titel":"Effective Java","autor":"Joshua Bloch","erscheinungsjahr":2018,"genre":"IT","id":2}
```

```
HTTP/1.1 404 
Content-Length: 0
```

```bash
curl -i -X POST localhost:8080/api/buecher -H "Content-Type: application/json" \
     -d '{"isbn":"978-0596009205","titel":"Head First Java","autor":"Kathy Sierra","erscheinungsjahr":2005,"genre":"IT"}'
```

```
HTTP/1.1 201 
Content-Type: application/json
Content-Length: 119

{"isbn":"978-0596009205","titel":"Head First Java","autor":"Kathy Sierra","erscheinungsjahr":2005,"genre":"IT","id":11}
```

```bash
curl -i -X DELETE localhost:8080/api/buecher/11
curl -i -X DELETE localhost:8080/api/buecher/11   # zweites Mal
```

```
HTTP/1.1 204
```

```
HTTP/1.1 404 
Content-Length: 0
```

- Die Reihenfolge der Felder im JSON kann bei Ihnen abweichen.
- Wer ein Buch löscht, das noch Ausleihen hat (z. B. Buch 1, sobald es die Tabelle `ausleihe` aus Aufgabe 4 gibt), bekommt **500**. Im Log steht „Referential integrity constraint violation“: Der Fremdschlüssel in `ausleihe` verhindert das Löschen. In Lektion 10 prüft der Service das vorher und liefert einen fachlichen Fehler.

</details>

<details>
<summary><strong>Lösung Aufgabe 4</strong></summary>

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/ausleihe/Ausleihe.java`:

```java
package de.schulung.bibliothek.ausleihe;

import de.schulung.bibliothek.buch.Buch;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import java.time.LocalDate;

/**
 * Lektion 9/10 – Entität mit Beziehung: viele Ausleihen gehören zu einem Buch (Fremdschlüssel buch_id).
 * Enthält auch fachliches Verhalten (Rich Domain Model statt reiner Datencontainer).
 */
@Entity
public class Ausleihe {

    public static final int MAX_VERLAENGERUNGEN = 1;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "buch_id")
    private Buch buch;

    @Column(nullable = false, length = 50)
    private String mitglied;

    @Column(nullable = false)
    private LocalDate ausgeliehenAm;

    @Column(nullable = false)
    private LocalDate faelligAm;

    private LocalDate zurueckgegebenAm;

    @Column(nullable = false)
    private int verlaengerungen;

    protected Ausleihe() {
    }

    public Ausleihe(Buch buch, String mitglied, LocalDate ausgeliehenAm, LocalDate faelligAm) {
        this.buch = buch;
        this.mitglied = mitglied;
        this.ausgeliehenAm = ausgeliehenAm;
        this.faelligAm = faelligAm;
    }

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

    public boolean kannVerlaengertWerden(LocalDate heute) {
        return istOffen() && !istUeberfaellig(heute) && verlaengerungen < MAX_VERLAENGERUNGEN;
    }

    public void verlaengern(int tage, LocalDate heute) {
        if (!kannVerlaengertWerden(heute)) {
            throw new IllegalStateException("Ausleihe " + id + " kann nicht verlängert werden");
        }
        this.faelligAm = faelligAm.plusDays(tage);
        this.verlaengerungen++;
    }

    public Long getId() {
        return id;
    }

    public Buch getBuch() {
        return buch;
    }

    public String getMitglied() {
        return mitglied;
    }

    public LocalDate getAusgeliehenAm() {
        return ausgeliehenAm;
    }

    public LocalDate getFaelligAm() {
        return faelligAm;
    }

    public LocalDate getZurueckgegebenAm() {
        return zurueckgegebenAm;
    }

    public int getVerlaengerungen() {
        return verlaengerungen;
    }
}
```

Die fachlichen Methoden (`istOffen`, `istUeberfaellig`, `zurueckgeben`) sind Thema von Lektion 10, `verlaengerungen`, `kannVerlaengertWerden` und `verlaengern` kommen in Lektion 18 dazu.

- `@ManyToOne(fetch = FetchType.LAZY)`: Viele Ausleihen gehören zu einem Buch. `LAZY` lädt das Buch erst, wenn jemand darauf zugreift. Der Standard bei `@ManyToOne` ist `EAGER`, der lädt das Buch immer mit, auch wenn es niemand braucht.
- `@JoinColumn(name = "buch_id")` ist die Fremdschlüsselspalte in der Tabelle `ausleihe`.
- `zurueckgegebenAm` hat kein `nullable = false`: `null` bedeutet „noch nicht zurück“.

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/ausleihe/AusleiheRepository.java`:

```java
package de.schulung.bibliothek.ausleihe;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface AusleiheRepository extends JpaRepository<Ausleihe, Long> {

    boolean existsByBuchIdAndZurueckgegebenAmIsNull(Long buchId);

    long countByMitgliedAndZurueckgegebenAmIsNull(String mitglied);

    List<Ausleihe> findByMitgliedOrderByAusgeliehenAmDesc(String mitglied);

    /** JOIN FETCH lädt das Buch gleich mit (vermeidet das N+1-Problem). */
    @Query("select a from Ausleihe a join fetch a.buch where a.zurueckgegebenAm is null order by a.faelligAm")
    List<Ausleihe> findeOffeneMitBuch();

    @Query("select a from Ausleihe a join fetch a.buch where a.zurueckgegebenAm is null and a.faelligAm < :stichtag")
    List<Ausleihe> findeUeberfaellige(LocalDate stichtag);

    void deleteByBuchId(Long buchId);
}
```

`findByMitgliedOrderByAusgeliehenAmDesc`, `findeUeberfaellige` und `deleteByBuchId` braucht die Musterlösung in Lektion 10.

- `existsByBuchIdAndZurueckgegebenAmIsNull`: `BuchId` navigiert über die Beziehung zu `buch.id`. `IsNull` wird zu `zurueckgegeben_am is null`.
- `join fetch a.buch` lädt die Bücher in **derselben** Abfrage mit. Ohne `fetch` würde jeder spätere Zugriff auf `a.getBuch().getTitel()` eine eigene Abfrage auslösen (siehe Bonus).
- Die Ausgabe der drei Methoden steht in Aufgabe 2 (`CommandLineRunner`).

In `data.sql` kommen jetzt die Ausleihen dazu:

```sql
INSERT INTO ausleihe (buch_id, mitglied, ausgeliehen_am, faellig_am, zurueckgegeben_am, verlaengerungen) VALUES
  ((SELECT id FROM buch WHERE isbn = '978-0132350884'), 'anna', DATEADD('DAY', -10, CURRENT_DATE), DATEADD('DAY', 18, CURRENT_DATE), NULL, 0),
  ((SELECT id FROM buch WHERE isbn = '978-3257228007'), 'ben',  DATEADD('DAY', -40, CURRENT_DATE), DATEADD('DAY', -12, CURRENT_DATE), NULL, 0),
  ((SELECT id FROM buch WHERE isbn = '978-0134685991'), 'anna', DATEADD('DAY', -60, CURRENT_DATE), DATEADD('DAY', -32, CURRENT_DATE), DATEADD('DAY', -35, CURRENT_DATE), 0);
```

Die Spalte `verlaengerungen` gibt es erst, wenn die Entity das Feld hat. Ohne das Feld (vor Lektion 18) lassen Sie Spalte und Wert weg.

</details>

<details>
<summary><strong>Lösung Bonus</strong></summary>

```properties
logging.level.org.hibernate.SQL=DEBUG
```

**Mit der Zwischenversion aus Aufgabe 3** liefert `GET /api/buecher?size=5` zwei Statements: die Seite und die Gesamtzahl für `totalElements`.

```sql
select b1_0.id, b1_0.autor, b1_0.erscheinungsjahr, b1_0.genre, b1_0.isbn, b1_0.titel from buch b1_0 order by b1_0.titel offset ? rows fetch first ? rows only
select count(b1_0.id) from buch b1_0
```

**Mit der finalen Version aus Lektion 10** sind es für 5 Bücher **sieben** Statements. Der Service prüft für jedes Buch einzeln, ob es ausgeliehen ist (`verfuegbar` im DTO):

```sql
select ... from buch b1_0 order by b1_0.titel offset ? rows fetch first ? rows only
select count(b1_0.id) from buch b1_0
select a1_0.id from ausleihe a1_0 where a1_0.buch_id=? and a1_0.zurueckgegeben_am is null fetch first ? rows only
select a1_0.id from ausleihe a1_0 where a1_0.buch_id=? and a1_0.zurueckgegeben_am is null fetch first ? rows only
select a1_0.id from ausleihe a1_0 where a1_0.buch_id=? and a1_0.zurueckgegeben_am is null fetch first ? rows only
select a1_0.id from ausleihe a1_0 where a1_0.buch_id=? and a1_0.zurueckgegeben_am is null fetch first ? rows only
select a1_0.id from ausleihe a1_0 where a1_0.buch_id=? and a1_0.zurueckgegeben_am is null fetch first ? rows only
```

Das ist das **N+1-Problem**: eine Abfrage für die Liste und dann N weitere, eine pro Zeile. Bei 5 Büchern fällt das nicht auf, bei 1000 Büchern sind es 1001 Abfragen. Typische Ursachen: Lazy-Beziehungen, auf die in einer Schleife zugegriffen wird (`ausleihe.getBuch().getTitel()`), oder eine Prüfung pro Zeile wie hier.

Abhilfen:
- `join fetch` in JPQL oder `@EntityGraph(attributePaths = "buch")` an der Repository-Methode, wenn eine Beziehung mitgeladen werden soll (siehe `findeOffeneMitBuch`).
- Eine Abfrage für **alle** IDs auf einmal, wenn wie hier etwas pro Zeile geprüft wird.
- Eine DTO-Projektion: Die Abfrage liefert direkt die Felder, die das DTO braucht.

Beispiel für die zweite Abhilfe. Im `AusleiheRepository`:

```java
@Query("select a.buch.id from Ausleihe a where a.buch.id in :buchIds and a.zurueckgegebenAm is null")
Set<Long> findeAusgelieheneBuchIds(Collection<Long> buchIds);
```

Im `BuchService.suche` statt `return seite.map(this::toDto);`:

```java
List<Long> ids = seite.getContent().stream().map(Buch::getId).toList();
Set<Long> ausgeliehen = ausleiheRepository.findeAusgelieheneBuchIds(ids);
return seite.map(b -> BuchMapper.toDto(b, !ausgeliehen.contains(b.getId())));
```

Danach sind es drei Statements, egal wie groß die Seite ist:

```sql
select ... from buch b1_0 order by b1_0.titel offset ? rows fetch first ? rows only
select count(b1_0.id) from buch b1_0
select a1_0.buch_id from ausleihe a1_0 where a1_0.buch_id in (?, ?, ?, ?, ?) and a1_0.zurueckgegeben_am is null
```

</details>
