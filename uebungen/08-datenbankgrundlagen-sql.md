# Lektion 8 – Datenbankgrundlagen und SQL

**Tag 2 · Nachmittag · ca. 60 Minuten Übungszeit**

> **Im Kurs:** Aufgabe 2 (Nr. 1, 3–8), Aufgabe 3 (nur Methode 1, ohne Controller)
>
> **Optional, zum Nacharbeiten:** Aufgabe 1 und 4 (werden anhand der Folien besprochen), Aufgabe 2 (Nr. 2 und 9), Aufgabe 3 (Methoden 2–4 und Controller)

## Lernziele

- Sie schreiben `SELECT`, `INSERT`, `UPDATE`, `DELETE` sicher.
- Sie modellieren Tabellen mit Primär- und Fremdschlüsseln und verbinden sie mit `JOIN`.
- Sie greifen aus Java per JDBC auf eine Datenbank zu (`DataSource`, `PreparedStatement`, `ResultSet`).
- Sie nutzen die H2-Konsole (alternativ MySQL Workbench).

## Vorbereitung

1. Ergänzen Sie in Ihrem Projekt die Abhängigkeiten **Spring Data JPA**, **H2 Database** und `spring-boot-h2console` (siehe [`pom.xml`](../code/bibliothek-api/pom.xml)).
2. `application.properties`:
   ```properties
   spring.datasource.url=jdbc:h2:mem:bibliothek;DB_CLOSE_DELAY=-1
   spring.datasource.username=sa
   spring.h2.console.enabled=true
   ```
3. Anwendung starten → <http://localhost:8080/h2-console> → JDBC-URL `jdbc:h2:mem:bibliothek`, User `sa`, Passwort leer.
4. Führen Sie [`code/sql/01-schema.sql`](../code/sql/01-schema.sql) aus. Es legt die Tabellen `UEB_BUCH`, `UEB_MITGLIED` und `UEB_AUSLEIHE` mit Beispieldaten an.

---

## Aufgabe 1 – Datenmodell lesen · optional

Zeichnen Sie das Entity-Relationship-Modell der drei Tabellen. Welche Kardinalitäten (1:n, n:m) gibt es? Warum braucht man die Tabelle `UEB_AUSLEIHE`?

## Aufgabe 2 – SQL-Abfragen

1. Alle IT-Bücher, neueste zuerst (nur Titel und Jahr).
2. Bücher, deren Titel „Code“ oder „Java“ enthält.
3. Anzahl Bücher je Genre, nur Genres mit mehr als einem Buch.
4. Fügen Sie das Buch „Design Patterns“ (Erich Gamma, 1994, IT) ein.
5. Ändern Sie den Titel von Buch 3 in „Spring in Action, 6th Edition“.
6. Löschen Sie alle Mitglieder ohne E-Mail, die nie etwas ausgeliehen haben.
7. **INNER JOIN:** offene Ausleihen (`zurueck_am IS NULL`) mit Mitgliedsname und Buchtitel.
8. **LEFT JOIN:** alle Bücher mit der Anzahl ihrer Ausleihen (auch 0).
9. Bonus: Welches Mitglied hat am meisten ausgeliehen?

## Aufgabe 3 – JDBC in Java

Erstellen Sie eine Klasse `BuchJdbcDao` (`@Repository`), die sich die `DataSource` injizieren lässt. Sie arbeitet auf den Tabellen `BUCH` und `AUSLEIHE` der Anwendung (diese entstehen in Lektion 9; bis dahin können Sie auf `UEB_BUCH` arbeiten).

1. `List<String> titelVonAutor(String autorTeil)` – mit `PreparedStatement` und `LIKE ?`
2. `Map<String, Integer> anzahlJeGenre()` – `GROUP BY`
3. `List<Map<String, Object>> offeneAusleihenMitTitel()` – `JOIN`
4. `int titelAendern(String isbn, String neuerTitel)` – `UPDATE`, Rückgabe der betroffenen Zeilen

Verwenden Sie **try-with-resources** für `Connection`, `PreparedStatement` und `ResultSet`. Stellen Sie die Methoden 1–3 über einen kleinen Controller unter `/api/jdbc/...` bereit.

## Aufgabe 4 – SQL-Injection · optional

Warum ist dieser Code gefährlich? Was passiert bei der Eingabe `x' OR '1'='1`?

```java
String sql = "SELECT * FROM buch WHERE autor = '" + eingabe + "'";
Statement st = con.createStatement();
ResultSet rs = st.executeQuery(sql);
```

---

# Lösungen

<details>
<summary><strong>Lösung Vorbereitung</strong></summary>

1. In der `pom.xml`:
   ```xml
   <dependency>
       <groupId>org.springframework.boot</groupId>
       <artifactId>spring-boot-starter-data-jpa</artifactId>
   </dependency>
   <dependency>
       <groupId>com.h2database</groupId>
       <artifactId>h2</artifactId>
       <scope>runtime</scope>
   </dependency>
   <dependency>
       <groupId>org.springframework.boot</groupId>
       <artifactId>spring-boot-h2console</artifactId>
   </dependency>
   ```
   In Spring Boot 4 ist die H2-Konsole ein eigenes Modul (`spring-boot-h2console`). Danach das Maven-Projekt neu laden.
2. Mit `DB_CLOSE_DELAY=-1` bleibt die Datenbank im Speicher, solange die Anwendung läuft, auch wenn gerade keine Verbindung offen ist. Ohne diese Angabe wäre sie nach jeder Verbindung leer.
3. Im Anmeldefenster der H2-Konsole genau `jdbc:h2:mem:bibliothek` eintragen. Steht dort eine andere URL (Standard ist `jdbc:h2:~/test`), legt H2 still eine neue, leere Datenbank an, und die Tabellen der Anwendung fehlen.
4. Inhalt von [`01-schema.sql`](../code/sql/01-schema.sql) in das Eingabefeld kopieren und *Run* drücken. Links erscheinen die Tabellen `UEB_AUSLEIHE`, `UEB_BUCH` und `UEB_MITGLIED`. Die Tabellen `BUCH` und `AUSLEIHE` legt die Anwendung ab Lektion 9 selbst an.

</details>

<details>
<summary><strong>Lösung Aufgabe 1</strong></summary>

```
┌──────────────┐ 1        n ┌────────────────────┐ n        1 ┌────────────────┐
│ UEB_BUCH     │────────────│ UEB_AUSLEIHE       │────────────│ UEB_MITGLIED   │
├──────────────┤            ├────────────────────┤            ├────────────────┤
│ id (PK)      │            │ id (PK)            │            │ id (PK)        │
│ isbn (UQ)    │            │ buch_id (FK)       │            │ name           │
│ titel        │            │ mitglied_id (FK)   │            │ email (UQ)     │
│ autor        │            │ ausgeliehen_am     │            │ seit           │
│ jahr         │            │ zurueck_am         │            └────────────────┘
│ genre        │            └────────────────────┘
└──────────────┘
```

- **Buch 1 : n Ausleihe:** Ein Buch kann viele Ausleihen haben (nacheinander), jede Ausleihe gehört zu genau einem Buch.
- **Mitglied 1 : n Ausleihe:** Ein Mitglied kann viele Ausleihen haben, jede Ausleihe gehört zu genau einem Mitglied.
- **Buch n : m Mitglied:** Zusammen ergibt das eine n:m-Beziehung. Ein Mitglied leiht viele Bücher, ein Buch wird von vielen Mitgliedern geliehen.

**Warum `UEB_AUSLEIHE`?** Eine relationale Datenbank kann n:m nicht direkt abbilden: Eine Spalte `mitglied_id` in `UEB_BUCH` könnte nur **ein** Mitglied aufnehmen. Die Zwischentabelle hat zwei Fremdschlüssel und eine Zeile pro Paar Buch–Mitglied. Dazu trägt sie eigene Daten, die zu keiner der beiden Seiten gehören: wann ausgeliehen, wann zurück. Dasselbe Buch kann auch mehrmals vom selben Mitglied geliehen werden, deshalb hat die Ausleihe eine eigene `id`.

</details>

<details>
<summary><strong>Lösung Aufgabe 2</strong></summary>

Alle Abfragen stehen in [`code/sql/02-loesungen.sql`](../code/sql/02-loesungen.sql):

```sql
-- Lektion 8 – Lösungen zu den SQL-Übungen (Schema: 01-schema.sql)

-- 1) Alle IT-Bücher, neueste zuerst
SELECT titel, jahr FROM ueb_buch WHERE genre = 'IT' ORDER BY jahr DESC;

-- 2) Bücher, deren Titel "Code" oder "Java" enthält
SELECT * FROM ueb_buch WHERE titel LIKE '%Code%' OR titel LIKE '%Java%';

-- 3) Anzahl Bücher je Genre (nur Genres mit mehr als einem Buch)
SELECT genre, COUNT(*) AS anzahl
FROM ueb_buch
GROUP BY genre
HAVING COUNT(*) > 1;

-- 4) INSERT: neues Buch
INSERT INTO ueb_buch (id, isbn, titel, autor, jahr, genre)
VALUES (7, '978-0201633610', 'Design Patterns', 'Erich Gamma', 1994, 'IT');

-- 5) UPDATE: Titel korrigieren
UPDATE ueb_buch SET titel = 'Spring in Action, 6th Edition' WHERE id = 3;

-- 6) DELETE: Mitglieder ohne E-Mail, die nie ausgeliehen haben
DELETE FROM ueb_mitglied
WHERE email IS NULL
  AND id NOT IN (SELECT mitglied_id FROM ueb_ausleihe);

-- 7) INNER JOIN: offene Ausleihen mit Buchtitel und Mitgliedsname
SELECT m.name, b.titel, a.ausgeliehen_am
FROM ueb_ausleihe a
JOIN ueb_buch b     ON b.id = a.buch_id
JOIN ueb_mitglied m ON m.id = a.mitglied_id
WHERE a.zurueck_am IS NULL
ORDER BY a.ausgeliehen_am;

-- 8) LEFT JOIN: alle Bücher mit Anzahl Ausleihen (auch 0)
SELECT b.titel, COUNT(a.id) AS ausleihen
FROM ueb_buch b
LEFT JOIN ueb_ausleihe a ON a.buch_id = b.id
GROUP BY b.id, b.titel
ORDER BY ausleihen DESC, b.titel;

-- 9) Bonus: Welches Mitglied hat am meisten ausgeliehen?
SELECT m.name, COUNT(*) AS anzahl
FROM ueb_ausleihe a
JOIN ueb_mitglied m ON m.id = a.mitglied_id
GROUP BY m.id, m.name
ORDER BY anzahl DESC
LIMIT 1;

-- 9b) Variante ohne LIMIT: zeigt bei Gleichstand ALLE Mitglieder mit den meisten Ausleihen
SELECT m.name, COUNT(*) AS anzahl
FROM ueb_ausleihe a
JOIN ueb_mitglied m ON m.id = a.mitglied_id
GROUP BY m.id, m.name
HAVING COUNT(*) = (SELECT MAX(c) FROM (SELECT COUNT(*) AS c FROM ueb_ausleihe GROUP BY mitglied_id) t);
```

Ergebnisse mit den Beispieldaten aus `01-schema.sql`, in dieser Reihenfolge ausgeführt:

1. IT-Bücher, neueste zuerst:
```
TITEL            | JAHR
Spring in Action | 2022
Effective Java   | 2018
Clean Code       | 2008
```
2. „Code“ oder „Java“ im Titel. `LIKE` mit `%` steht für beliebig viele Zeichen. In H2 und PostgreSQL unterscheidet `LIKE` Groß- und Kleinschreibung, in MySQL meist nicht. Sicher ist `LOWER(titel) LIKE '%code%'`.
```
ID | ISBN           | TITEL          | AUTOR            | JAHR | GENRE
1  | 978-0132350884 | Clean Code     | Robert C. Martin | 2008 | IT
2  | 978-0134685991 | Effective Java | Joshua Bloch     | 2018 | IT
```
3. Nur Genres mit mehr als einem Buch. `WHERE` filtert Zeilen **vor** dem Gruppieren, `HAVING` filtert Gruppen **danach**. Deshalb steht die Bedingung auf `COUNT(*)` in `HAVING`.
```
GENRE | ANZAHL
IT    | 3
ROMAN | 2
```
4. – 6. `INSERT`, `UPDATE` und `DELETE` melden jeweils `Update count: 1`: eine Zeile betroffen.
   - Beim `INSERT` muss die `id` angegeben werden, weil `UEB_BUCH` keine automatische ID hat.
   - Beim `UPDATE` und `DELETE` nie das `WHERE` vergessen, sonst trifft es alle Zeilen. Tipp: Vorher dieselbe Bedingung mit `SELECT` prüfen.
   - Das `DELETE` trifft Deniz Yilmaz: keine E-Mail und keine Ausleihe. Die anderen drei Mitglieder bleiben.
   - Vorsicht bei `NOT IN` mit einer Unterabfrage: Liefert sie auch nur einen `NULL`-Wert, ist das Ergebnis immer leer. Hier ist `mitglied_id` `NOT NULL`, also kein Problem. Sicherer ist `NOT EXISTS (SELECT 1 FROM ueb_ausleihe a WHERE a.mitglied_id = ueb_mitglied.id)`.
7. Offene Ausleihen. `JOIN` (= `INNER JOIN`) liefert nur Zeilen, zu denen es auf beiden Seiten einen Partner gibt:
```
NAME        | TITEL          | AUSGELIEHEN_AM
Anna Becker | Effective Java | 2026-11-02
Ben Schulz  | Der Vorleser   | 2026-11-10
Carla Weber | Sapiens        | 2026-12-01
```
8. Alle Bücher mit Anzahl der Ausleihen. `LEFT JOIN` behält alle Bücher, auch ohne Ausleihe. Für diese sind die Spalten von `a` `NULL`.
```
TITEL                         | AUSLEIHEN
Clean Code                    | 2
Der Vorleser                  | 1
Effective Java                | 1
Sapiens                       | 1
Design Patterns               | 0
Die Vermessung der Welt       | 0
Spring in Action, 6th Edition | 0
```
   `COUNT(a.id)` zählt nur Werte, die nicht `NULL` sind, und liefert deshalb 0. `COUNT(*)` zählt Zeilen und würde für ein Buch ohne Ausleihe 1 liefern. In `GROUP BY` steht `b.id`, weil zwei Bücher denselben Titel haben könnten.
9. Bonus:
```
NAME        | ANZAHL
Anna Becker | 2
```
   **Achtung, Gleichstand:** Carla Weber hat ebenfalls 2 Ausleihen. `LIMIT 1` zeigt nur eine Zeile, welche, ist bei Gleichstand nicht festgelegt. Die Variante 9b ohne `LIMIT` zeigt alle:
   ```
   NAME        | ANZAHL
   Anna Becker | 2
   Carla Weber | 2
   ```
   In MySQL und PostgreSQL funktioniert `LIMIT 1` ebenfalls. In Oracle und SQL Server heißt es `FETCH FIRST 1 ROWS ONLY` bzw. `TOP 1`.

</details>

<details>
<summary><strong>Lösung Aufgabe 3</strong></summary>

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/jdbc/BuchJdbcDao.java`:

```java
package de.schulung.bibliothek.jdbc;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import javax.sql.DataSource;
import org.springframework.stereotype.Repository;

/**
 * Lektion 8 – "klassisches" JDBC: Verbindung holen, PreparedStatement, ResultSet auslesen.
 * Zum Vergleich mit Spring Data JPA (Lektion 9). Die DataSource stellt Spring Boot bereit.
 */
@Repository
public class BuchJdbcDao {

    private final DataSource dataSource;

    public BuchJdbcDao(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    /** SELECT mit Parameter – IMMER PreparedStatement verwenden (Schutz vor SQL-Injection). */
    public List<String> titelVonAutor(String autorTeil) {
        String sql = "SELECT titel FROM buch WHERE LOWER(autor) LIKE ? ORDER BY titel";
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
            throw new IllegalStateException("Datenbankfehler bei titelVonAutor", e);
        }
        return titel;
    }

    /** GROUP BY: Anzahl Bücher je Genre. */
    public Map<String, Integer> anzahlJeGenre() {
        String sql = "SELECT genre, COUNT(*) AS anzahl FROM buch GROUP BY genre ORDER BY anzahl DESC, genre";
        Map<String, Integer> ergebnis = new LinkedHashMap<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                ergebnis.put(rs.getString("genre"), rs.getInt("anzahl"));
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Datenbankfehler bei anzahlJeGenre", e);
        }
        return ergebnis;
    }

    /** INNER JOIN: offene Ausleihen mit Buchtitel. */
    public List<Map<String, Object>> offeneAusleihenMitTitel() {
        String sql = """
                SELECT a.id, b.titel, a.mitglied, a.faellig_am
                FROM ausleihe a
                JOIN buch b ON b.id = a.buch_id
                WHERE a.zurueckgegeben_am IS NULL
                ORDER BY a.faellig_am
                """;
        List<Map<String, Object>> zeilen = new ArrayList<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                Map<String, Object> zeile = new LinkedHashMap<>();
                zeile.put("ausleiheId", rs.getLong("id"));
                zeile.put("titel", rs.getString("titel"));
                zeile.put("mitglied", rs.getString("mitglied"));
                zeile.put("faelligAm", rs.getDate("faellig_am").toLocalDate());
                zeilen.add(zeile);
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Datenbankfehler bei offeneAusleihenMitTitel", e);
        }
        return zeilen;
    }

    /** UPDATE: liefert die Anzahl geänderter Zeilen. */
    public int titelAendern(String isbn, String neuerTitel) {
        String sql = "UPDATE buch SET titel = ? WHERE isbn = ?";
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, neuerTitel);
            ps.setString(2, isbn);
            return ps.executeUpdate();
        } catch (SQLException e) {
            throw new IllegalStateException("Datenbankfehler bei titelAendern", e);
        }
    }
}
```

- Die `DataSource` kommt per Konstruktor-Injection. Spring Boot richtet sie aus `spring.datasource.*` ein, mit einem Verbindungspool (HikariCP). `getConnection()` holt eine Verbindung aus dem Pool, `close()` gibt sie zurück.
- **try-with-resources** schließt `Connection`, `PreparedStatement` und `ResultSet` automatisch, auch bei einer Exception, und zwar in umgekehrter Reihenfolge. Ohne das gehen dem Pool nach einiger Zeit die Verbindungen aus.
- **`?`-Platzhalter:** Die Werte setzt `ps.setString(1, …)`, der Index beginnt bei 1. Das `%` für `LIKE` gehört in den **Wert**, nicht in den SQL-Text.
- `SQLException` ist eine geprüfte Exception. Der DAO packt sie in eine `IllegalStateException`, damit Aufrufer sie nicht überall deklarieren müssen.
- `executeUpdate()` liefert die Zahl der geänderten Zeilen: 1, wenn die ISBN existiert, sonst 0.
- `@Repository` macht die Klasse zur Bean. Die Tabellen `buch` und `ausleihe` legt die Anwendung ab Lektion 9 an. Bis dahin funktionieren dieselben Methoden mit `ueb_buch` und den Spalten aus `01-schema.sql`.

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/jdbc/JdbcStatistikController.java`:

```java
package de.schulung.bibliothek.jdbc;

import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Lektion 8 – macht die JDBC-Abfragen über HTTP sichtbar.
 */
@RestController
@RequestMapping("/api/jdbc")
@Tag(name = "JDBC-Demo")
public class JdbcStatistikController {

    private final BuchJdbcDao dao;

    public JdbcStatistikController(BuchJdbcDao dao) {
        this.dao = dao;
    }

    @GetMapping("/genres")
    public Map<String, Integer> genres() {
        return dao.anzahlJeGenre();
    }

    @GetMapping("/titel")
    public List<String> titel(@RequestParam String autor) {
        return dao.titelVonAutor(autor);
    }

    @GetMapping("/offene-ausleihen")
    public List<Map<String, Object>> offeneAusleihen() {
        return dao.offeneAusleihenMitTitel();
    }
}
```

`@Tag` gehört zu Lektion 11 und kann fehlen.

Test (mit den Daten aus `data.sql` der Anwendung):

```bash
curl "localhost:8080/api/jdbc/titel?autor=martin"
["Clean Code"]

curl localhost:8080/api/jdbc/genres
{"IT":4,"ROMAN":3,"KINDERBUCH":1,"KRIMI":1,"SACHBUCH":1}

curl localhost:8080/api/jdbc/offene-ausleihen
[{"ausleiheId":2,"titel":"Der Vorleser","mitglied":"ben","faelligAm":"2026-12-21"},{"ausleiheId":1,"titel":"Clean Code","mitglied":"anna","faelligAm":"2027-01-20"}]
```

- Ohne `?autor=` antwortet `/api/jdbc/titel` mit 400: Der Parameter ist Pflicht.
- Die `Map` aus `anzahlJeGenre` ist eine `LinkedHashMap`, deshalb bleibt die Sortierung aus `ORDER BY` im JSON erhalten.
- Die Fälligkeitsdaten hängen vom heutigen Datum ab.
- `titelAendern` hat keinen Endpunkt. Ausprobieren z. B. in einem `CommandLineRunner` (wie in Lektion 9, Aufgabe 2): `dao.titelAendern("978-0132350884", "Clean Code (2. Auflage)")` liefert 1, mit einer unbekannten ISBN 0.

**Kürzer mit Spring:** `JdbcClient` (seit Spring 6.1) übernimmt Verbindung, Statement, Schließen und das Übersetzen der Exceptions:

```java
@Repository
public class BuchJdbcClientDao {

    private final JdbcClient jdbcClient;

    public BuchJdbcClientDao(JdbcClient jdbcClient) {
        this.jdbcClient = jdbcClient;
    }

    public List<String> titelVonAutor(String autorTeil) {
        return jdbcClient.sql("SELECT titel FROM buch WHERE LOWER(autor) LIKE ? ORDER BY titel")
                .param("%" + autorTeil.toLowerCase() + "%")
                .query(String.class)
                .list();
    }

    public int titelAendern(String isbn, String neuerTitel) {
        return jdbcClient.sql("UPDATE buch SET titel = ? WHERE isbn = ?")
                .params(neuerTitel, isbn)
                .update();
    }
}
```

</details>

<details>
<summary><strong>Lösung Aufgabe 4</strong></summary>

Die Eingabe wird Teil des SQL-Textes. Mit `x' OR '1'='1` entsteht:

```sql
SELECT * FROM buch WHERE autor = 'x' OR '1'='1'
```

Das erste `'` schließt den Text `'x'`, danach steht eigener SQL-Code. `'1'='1'` ist immer wahr, die Abfrage liefert **alle** Zeilen. Mit der Übungstabelle:

```
ID | TITEL                         | AUTOR
1  | Clean Code                    | Robert C. Martin
2  | Effective Java                | Joshua Bloch
3  | Spring in Action, 6th Edition | Craig Walls
4  | Der Vorleser                  | Bernhard Schlink
5  | Die Vermessung der Welt       | Daniel Kehlmann
6  | Sapiens                       | Yuval Noah Harari
7  | Design Patterns               | Erich Gamma
```

- Mit anderen Eingaben lässt sich mehr anrichten: `x' UNION SELECT name, email, … FROM ueb_mitglied --` liest fremde Tabellen aus. Erlaubt der Treiber mehrere Statements, löscht `x'; DROP TABLE buch; --` die Tabelle.
- `Statement` mit zusammengesetztem Text ist **immer** angreifbar, auch wenn die Eingabe aus einer Auswahlliste kommt: Ein Angreifer schickt die Anfrage einfach selbst.

**Abhilfe:** immer `PreparedStatement` mit `?`-Platzhaltern:

```java
String sql = "SELECT * FROM buch WHERE autor = ?";
try (PreparedStatement ps = con.prepareStatement(sql)) {
    ps.setString(1, eingabe);
    ...
}
```

Die Datenbank bekommt SQL-Text und Wert getrennt. `x' OR '1'='1` wird damit als Autorname gesucht, und die Abfrage liefert keine Zeile. Dasselbe gilt für Spring Data (Derived Queries, `@Query` mit `:parameter`) und `JdbcClient` mit `.param(...)`. Tabellen- oder Spaltennamen lassen sich nicht als Parameter übergeben. Wenn sie von außen kommen, etwa für die Sortierung, nur Werte aus einer festen Liste erlauben.

</details>
