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

### Lösung Aufgabe 1

`UEB_BUCH 1 ── n UEB_AUSLEIHE n ── 1 UEB_MITGLIED`. Zwischen Buch und Mitglied besteht eine **n:m**-Beziehung: Ein Mitglied leiht viele Bücher, ein Buch wird von vielen Mitgliedern geliehen. Relational wird sie über die Zwischentabelle `UEB_AUSLEIHE` mit zwei Fremdschlüsseln abgebildet. Diese trägt zusätzlich Attribute (Datum, Rückgabe).

### Lösung Aufgabe 2

Vollständig in [`code/sql/02-loesungen.sql`](../code/sql/02-loesungen.sql). Auszug:

```sql
-- 3
SELECT genre, COUNT(*) AS anzahl FROM ueb_buch GROUP BY genre HAVING COUNT(*) > 1;

-- 7
SELECT m.name, b.titel, a.ausgeliehen_am
FROM ueb_ausleihe a
JOIN ueb_buch b     ON b.id = a.buch_id
JOIN ueb_mitglied m ON m.id = a.mitglied_id
WHERE a.zurueck_am IS NULL
ORDER BY a.ausgeliehen_am;

-- 8
SELECT b.titel, COUNT(a.id) AS ausleihen
FROM ueb_buch b
LEFT JOIN ueb_ausleihe a ON a.buch_id = b.id
GROUP BY b.id, b.titel
ORDER BY ausleihen DESC, b.titel;
```

Hinweis zu 8: `COUNT(a.id)` statt `COUNT(*)`, sonst zählt ein Buch ohne Ausleihe als 1.

### Lösung Aufgabe 3

Code: [`jdbc/BuchJdbcDao.java`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/jdbc/BuchJdbcDao.java)

```java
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
```

Test: `curl "http://localhost:8080/api/jdbc/titel?autor=martin"` → `["Clean Code"]`

Bemerkung: Spring bietet mit `JdbcTemplate` bzw. `JdbcClient` eine deutlich kürzere Variante ohne Boilerplate:

```java
jdbcClient.sql("SELECT titel FROM buch WHERE LOWER(autor) LIKE ?")
          .param("%" + autorTeil.toLowerCase() + "%")
          .query(String.class)
          .list();
```

### Lösung Aufgabe 4

Die Eingabe wird Teil des SQL-Textes: `... WHERE autor = 'x' OR '1'='1'` liefert **alle** Zeilen. Mit anderen Eingaben lassen sich sogar Daten ändern oder löschen. Abhilfe: **immer** `PreparedStatement` mit `?`-Platzhaltern (bzw. Spring Data/JPA-Parameter). Die Werte werden dann getrennt vom SQL übertragen.
