# Lektion 18 – Abschluss und Wiederholung

**Tag 4 · letzter Block · ca. 45 Minuten**

> **Im Kurs:** Teil 1 (10 min), Teil 2 als gemeinsamer Rundgang (20 min), Teil 3 (15 min)
>
> **Optional, zum Nacharbeiten:** eigene Umsetzung von Teil 2

## Lernziele

- Sie wiederholen die Kernthemen der Woche im Schnellquiz.
- Sie verfolgen ein Feature **durchgängig** durch alle Schichten: Datenbank → Service → REST → Test → Frontend.
- Sie geben Feedback und kennen Themen zur Vertiefung.

---

## Teil 1 – Schnellquiz (10 min)

1. Was ist der Unterschied zwischen `==` und `equals`?
2. Nennen Sie zwei Unterschiede zwischen abstrakter Klasse und Interface.
3. Welche Collection nutzen Sie, um doppelte Einträge zu vermeiden und sortiert auszugeben?
4. Was liefert `List.of(1, 2, 3).stream().map(x -> x * 2).filter(x -> x > 2).toList()`?
5. Was bedeutet Dependency Injection, und welche Art der Injection ist empfohlen?
6. Welcher Bean-Scope ist der Standard?
7. Was macht `@Transactional(readOnly = true)` auf Klassenebene?
8. Warum `@Enumerated(EnumType.STRING)`?
9. Wie heißt eine Spring-Data-Methode, die alle Bücher eines Autors (Teilstring, ohne Groß-/Kleinschreibung) findet?
10. Welcher Status-Code passt zu: a) angelegt b) gelöscht c) Validierungsfehler d) Zustand verbietet die Aktion?
11. Was ist an `PUT` idempotent?
12. Wann WebSocket statt REST?
13. Warum `textContent` statt `innerHTML`?
14. Warum kann das Frontend unter `static/` die API ohne CORS-Konfiguration aufrufen?
15. Wie loggt man eine Exception korrekt mit SLF4J?
16. `@WebMvcTest` vs. `@SpringBootTest`: Was wird jeweils gestartet?
17. Nennen Sie drei Code Smells.
18. Nennen Sie je ein Do und ein Don't für KI-Assistenten.

## Teil 2 – Abschlussbeispiel: Ausleihe verlängern (20 min)

**Im Kurs:** Wir gehen das fertige Feature in der [Musterlösung](../code/bibliothek-api) gemeinsam Schicht für Schicht durch und testen es per `curl`.
**Zum Nacharbeiten:** Setzen Sie es selbst um. Wenn Sie die Klassen im Paket `ausleihe` übernommen haben, entfernen Sie dort zuerst alles zu „verlaengern“.

Fachliche Anforderung:

> Ein Mitglied darf eine offene Ausleihe **einmal** um `bibliothek.verlaengerung-tage` (14) Tage verlängern, aber nur, wenn sie **noch nicht überfällig** ist.

Das Feature in allen Schichten:

1. **Entity:** Feld `verlaengerungen` (int), Methoden `kannVerlaengertWerden(heute)` und `verlaengern(tage, heute)`
2. **Konfiguration:** `verlaengerungTage` in `BibliothekProperties`
3. **Service:** `AusleiheService.verlaengern(id)` → `KonfliktException`, wenn nicht erlaubt
4. **Facade:** Benachrichtigung „VERLAENGERT“ per WebSocket
5. **REST:** `POST /api/ausleihen/{id}/verlaengerung` → 200 mit neuem `faelligAm` oder 409
6. **Tests:** Unit-Test für die Entity (einmal ok, zweimal Fehler, überfällig → Fehler)
7. **OpenAPI:** `@Operation`-Beschreibung
8. **Frontend (optional):** Liste der offenen Ausleihen mit „Verlängern“-Button

## Teil 3 – Feedback und Ausblick (15 min)

- Was nehmen Sie mit? Was war zu schnell oder zu langsam?
- Welche Themen wollen Sie vertiefen?

---

# Lösungen

<details>
<summary><strong>Lösung Teil 1</strong></summary>

1. `==` vergleicht bei Objekten die **Referenz** (dasselbe Objekt?), bei primitiven Typen den Wert. `equals` vergleicht den **Inhalt**. Strings und Wrapper wie `Integer` immer mit `equals` vergleichen (Lektion 2).
2. Zum Beispiel:
   - Eine abstrakte Klasse kann **Zustand** (Instanzfelder) und Konstruktoren haben, ein Interface nicht.
   - Eine Klasse erbt von **einer** Klasse, kann aber **viele** Interfaces implementieren.
   - Eine abstrakte Klasse beschreibt eine Abstammung („ist ein Medium“), ein Interface eine Fähigkeit („ist ausleihbar“).
3. **`TreeSet`:** ein `Set` (keine Duplikate), das nach der natürlichen Ordnung oder einem `Comparator` sortiert. Ein `HashSet` vermeidet Duplikate, hat aber keine Reihenfolge.
4. **`[4, 6]`:** `map` verdoppelt zu `[2, 4, 6]`, `filter` behält nur Werte größer als 2.
5. Eine Klasse erzeugt ihre Abhängigkeiten nicht selbst, sondern bekommt sie **von außen** übergeben, in Spring vom Container. Empfohlen ist **Konstruktor-Injection**: Die Felder können `final` sein, Pflichtabhängigkeiten sind am Konstruktor sichtbar, und im Test übergibt man einfach Mocks.
6. **`singleton`:** eine Instanz pro ApplicationContext.
7. Alle öffentlichen Methoden der Klasse laufen in einer **lesenden Transaktion**. Hibernate muss dann nicht nach Änderungen suchen (kein Dirty Checking, kein Flush). Schreibende Methoden bekommen ein eigenes `@Transactional`, das die Einstellung der Klasse überschreibt.
8. Die Datenbank speichert den **Namen** (`'IT'`) statt der Position (`2`). Werden Enum-Werte eingefügt oder umsortiert, bleiben die gespeicherten Daten richtig, und die Tabelle ist lesbar.
9. `List<Buch> findByAutorContainingIgnoreCase(String autorTeil)`
10. a) **201 Created** b) **204 No Content** c) **400 Bad Request** d) **409 Conflict**
11. Dieselbe `PUT`-Anfrage mehrmals zu senden führt zum **selben Zustand** wie einmal: Sie setzt das ganze Objekt auf die mitgeschickten Werte. Das Ergebnis hängt nicht davon ab, wie oft sie ankommt. Bei einem Netzwerkfehler darf der Client sie deshalb gefahrlos wiederholen.
12. Wenn der **Server von sich aus** Daten schicken soll oder beide Seiten laufend senden: Chat, Live-Updates, gemeinsames Bearbeiten. Für Anfrage–Antwort bleibt REST besser. Sendet nur der Server, reichen oft Server-Sent Events.
13. `textContent` fügt Daten als **Text** ein, `innerHTML` als HTML. Mit `innerHTML` kann eingeschleuster Code im Browser laufen (**XSS**).
14. Die Seite und die API kommen vom **selben Origin** (Protokoll + Host + Port, hier `http://localhost:8080`). CORS prüft der Browser nur bei Anfragen an einen **anderen** Origin.
15. Die Exception als **letztes** Argument übergeben, dann schreibt SLF4J den Stacktrace mit: `log.error("Speichern von Buch {} fehlgeschlagen", isbn, e);`
16. `@WebMvcTest`: nur die **Web-Schicht**: Controller, `@RestControllerAdvice`, Jackson, Validierung, `MockMvc`. Services werden mit `@MockitoBean` gemockt, keine Datenbank. `@SpringBootTest`: der **komplette** ApplicationContext mit allen Beans und der Datenbank.
17. Zum Beispiel: unklare Namen (`calc`, `x`), duplizierter Code, Magic Numbers und Magic Strings, lange Methoden mit mehreren Aufgaben, God Class, verschluckte Exceptions, Primitive Obsession (Strings statt eigener Typen), auskommentierter Code.
18. **Do:** generierten Code lesen, verstehen, testen und reviewen wie Code von Kollegen. **Don't:** Kundendaten, Passwörter oder Firmengeheimnisse in öffentliche KI-Tools kopieren.

</details>

<details>
<summary><strong>Lösung Teil 2</strong></summary>

Das Feature ist vollständig im Projekt umgesetzt. Die einzelnen Schichten:

**1. Entity** [`Ausleihe.java`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/ausleihe/Ausleihe.java) (vollständig in Lektion 9, Aufgabe 4):

```java
public static final int MAX_VERLAENGERUNGEN = 1;

@Column(nullable = false)
private int verlaengerungen;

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

public int getVerlaengerungen() {
    return verlaengerungen;
}
```

Die Regel steht in der Entity (Rich Domain Model, Lektion 10). `data.sql` bekommt die neue Spalte mit dem Wert 0 (siehe Lektion 9, Aufgabe 4). `AusleiheDto` liefert `verlaengerungen` mit, damit das Frontend den Button sperren kann.

**2. Konfiguration:** In [`BibliothekProperties`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/config/BibliothekProperties.java) das Feld `@Min(1) int verlaengerungTage` (vollständig in Lektion 7, Aufgabe 2), in `application.properties`:

```properties
bibliothek.verlaengerung-tage=14
```

**3. Service** [`AusleiheService`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/ausleihe/AusleiheService.java):

```java
@Transactional
public Ausleihe verlaengern(Long ausleiheId) {
    Ausleihe ausleihe = finde(ausleiheId);
    if (!ausleihe.kannVerlaengertWerden(heute())) {
        throw new KonfliktException("Ausleihe " + ausleiheId
                + " kann nicht verlängert werden (abgeschlossen, überfällig oder bereits verlängert)");
    }
    ausleihe.verlaengern(properties.verlaengerungTage(), heute());
    return ausleihe;
}
```

`finde` wirft eine `NichtGefundenException` (404). Der Service prüft vorher selbst und wirft eine `KonfliktException` (409). Die `IllegalStateException` der Entity ist die letzte Sicherung, falls jemand die Entity anders aufruft. Kein `save` nötig, Dirty Checking schreibt die Änderung (Lektion 10).

**4. Facade** [`AusleiheFacade`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/ausleihe/AusleiheFacade.java):

```java
public AusleiheDto verlaengern(Long ausleiheId) {
    Ausleihe ausleihe = ausleiheService.verlaengern(ausleiheId);
    benachrichtigung.senden("VERLAENGERT", ausleihe.getBuch().getTitel() + " bis " + ausleihe.getFaelligAm());
    return toDto(ausleihe);
}
```

**5. REST** [`AusleiheController`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/ausleihe/AusleiheController.java):

```java
@PostMapping("/{id}/verlaengerung")
@Operation(summary = "Ausleihe einmalig verlängern")
public AusleiheDto verlaengern(@PathVariable Long id) {
    return facade.verlaengern(id);
}
```

`POST` auf eine Unterressource, wie bei der Rückgabe (Lektion 11, Aufgabe 1). Die Aktion ist nicht idempotent: Das zweite Mal liefert 409.

**6. Tests** in [`AusleiheTest`](../code/bibliothek-api/src/test/java/de/schulung/bibliothek/ausleihe/AusleiheTest.java) (vollständig in Lektion 16, Aufgabe 1):

```java
    @Test
    void verlaengernVerschiebtFaelligkeitGenauEinmal() {
        Ausleihe a = new Ausleihe(buch, "anna", HEUTE, HEUTE.plusDays(28));

        a.verlaengern(14, HEUTE);

        assertThat(a.getFaelligAm()).isEqualTo(HEUTE.plusDays(42));
        assertThat(a.kannVerlaengertWerden(HEUTE)).isFalse();
        assertThatThrownBy(() -> a.verlaengern(14, HEUTE)).isInstanceOf(IllegalStateException.class);
    }

    @Test
    void ueberfaelligeAusleiheKannNichtVerlaengertWerden() {
        Ausleihe a = new Ausleihe(buch, "anna", HEUTE.minusDays(30), HEUTE.minusDays(2));

        assertThat(a.kannVerlaengertWerden(HEUTE)).isFalse();
    }
```

**7. OpenAPI:** `@Operation(summary = "Ausleihe einmalig verlängern")` am Controller (siehe 5). In Swagger UI erscheint der Endpunkt in der Gruppe „Ausleihen“.

**8. Frontend:** In [`index.html`](../code/bibliothek-api/src/main/resources/static/index.html) in der rechten Spalte ein neuer Abschnitt:

```html
<section class="karte" aria-labelledby="ausleihen-titel">
    <h2 id="ausleihen-titel">Offene Ausleihen</h2>
    <ul id="ausleihen" class="ausleihen"></ul>
</section>
```

In [`app.js`](../code/bibliothek-api/src/main/resources/static/app.js):

```javascript
// ---------- Offene Ausleihen und Verlängern (Lektion 18) ----------

async function ladeAusleihen() {
    const ausleihen = await api('/ausleihen');
    const liste = document.querySelector('#ausleihen');
    liste.replaceChildren();
    if (ausleihen.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'keine offenen Ausleihen';
        liste.append(li);
        return;
    }
    for (const a of ausleihen) {
        const li = document.createElement('li');

        const text = document.createElement('span');
        text.textContent = `${a.buchTitel} – ${a.mitglied}, fällig ${a.faelligAm}`;
        if (a.ueberfaellig) {
            const badge = document.createElement('span');
            badge.className = 'status weg';
            badge.textContent = 'überfällig';
            text.append(badge);
        }

        const knopf = document.createElement('button');
        knopf.textContent = 'Verlängern';
        // Nur einmal und nur, wenn noch nicht überfällig – der Server prüft das trotzdem selbst.
        knopf.disabled = a.ueberfaellig || a.verlaengerungen >= 1;
        knopf.addEventListener('click', () => verlaengern(a));

        li.append(text, knopf);
        liste.append(li);
    }
}

async function verlaengern(ausleihe) {
    try {
        const a = await api(`/ausleihen/${ausleihe.id}/verlaengerung`, { method: 'POST' });
        meldung(`"${a.buchTitel}" verlängert bis ${a.faelligAm}`);
        await ladeAusleihen();
    } catch (e) {
        meldung(e.message, true);
    }
}
```

`ladeAusleihen()` wird beim Start, nach einer Ausleihe und bei jedem WebSocket-Ereignis aufgerufen. Die Stile für `.ausleihen` stehen am Ende von [`style.css`](../code/bibliothek-api/src/main/resources/static/style.css).

- Der Button ist gesperrt, wenn die Ausleihe überfällig oder schon verlängert ist. Die eigentliche Regel prüft trotzdem der **Server**: Das Frontend kann man umgehen.
- Nach dem Klick zeigt die Seite „"Clean Code" verlängert bis 2027-02-03“, das neue Datum steht in der Liste, und der Button ist gesperrt. Unter „Live-Ereignisse“ erscheint `VERLAENGERT: Clean Code bis 2027-02-03`, auch in anderen offenen Browsern.

**Ausprobieren** (mit den Beispieldaten: Ausleihe 1 = „Clean Code“ an anna, Ausleihe 2 = „Der Vorleser“ an ben, überfällig):

```bash
curl -i -X POST localhost:8080/api/ausleihen/1/verlaengerung
```

```
HTTP/1.1 200 
Content-Type: application/json
Content-Length: 181

{"id":1,"buchId":1,"buchTitel":"Clean Code","mitglied":"anna","ausgeliehenAm":"2026-12-23","faelligAm":"2027-02-03","zurueckgegebenAm":null,"ueberfaellig":false,"verlaengerungen":1}
```

Zum zweiten Mal:

```
HTTP/1.1 409 
Content-Type: application/problem+json
Transfer-Encoding: chunked

{"detail":"Ausleihe 1 kann nicht verlängert werden (abgeschlossen, überfällig oder bereits verlängert)","status":409,"title":"Konflikt"}
```

Die überfällige Ausleihe 2 und eine unbekannte ID:

```
HTTP/1.1 409 
Content-Type: application/problem+json
Transfer-Encoding: chunked

{"detail":"Ausleihe 2 kann nicht verlängert werden (abgeschlossen, überfällig oder bereits verlängert)","status":409,"title":"Konflikt"}
```

```
HTTP/1.1 404 
Content-Type: application/problem+json
Transfer-Encoding: chunked

{"detail":"Ausleihe 999 existiert nicht","status":404,"title":"Nicht gefunden"}
```

Die Daten hängen vom heutigen Datum ab: `faelligAm` ist 14 Tage später als vorher.

</details>

### Ausblick: Themen zur Vertiefung

- **Spring Security** (Login, JWT/OAuth2, Rollen)
- **Datenbank-Migrationen** mit Flyway oder Liquibase statt `ddl-auto`
- **Docker** und Testcontainers (echte PostgreSQL/MySQL im Test)
- **Spring Modulith**, ArchUnit für Architekturregeln
- **Observability:** Actuator, Micrometer, OpenTelemetry
- **CI/CD:** GitHub Actions oder GitLab CI, Code-Qualität mit SonarQube
- Frontend-Framework vertiefen (React oder Angular mit TypeScript)
