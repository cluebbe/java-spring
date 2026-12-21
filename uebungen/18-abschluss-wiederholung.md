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

### Lösung Teil 1

1. `==` vergleicht Referenzen (bei Primitiven Werte), `equals` den Inhalt.
2. Eine abstrakte Klasse kann Zustand (Felder) und Konstruktoren haben, und man erbt nur von einer. Ein Interface hat keinen Instanzzustand, und eine Klasse kann viele implementieren.
3. `TreeSet`
4. `[4, 6]`
5. Abhängigkeiten werden von außen übergeben statt selbst erzeugt. Empfohlen ist **Konstruktor-Injection** (final, testbar, Pflichtabhängigkeiten sichtbar).
6. `singleton`
7. Jede public-Methode läuft in einer lesenden Transaktion (Optimierungen, kein Flush). Schreibende Methoden überschreiben das mit `@Transactional`.
8. Robust gegen Umsortieren bzw. Einfügen von Enum-Werten, und in der DB lesbar.
9. `findByAutorContainingIgnoreCase(String autor)`
10. a) 201 b) 204 c) 400 d) 409
11. Mehrfaches Senden derselben Anfrage führt zum selben Zustand.
12. Wenn der Server unaufgefordert und häufig Daten schicken soll oder wenn bidirektionale Echtzeitkommunikation nötig ist (Chat, Live-Updates).
13. Schutz vor XSS: Daten werden als Text, nicht als HTML interpretiert.
14. Gleicher Origin (Schema + Host + Port). CORS greift nur bei Cross-Origin-Anfragen.
15. `log.error("Nachricht mit {}", kontext, exception)`: die Exception als letztes Argument
16. `@WebMvcTest`: nur die Web-Schicht (Controller, Advice, Jackson, Validierung), Services werden gemockt. `@SpringBootTest`: der komplette ApplicationContext.
17. z. B. unklare Namen, duplizierter Code, Magic Numbers, lange Methoden, God Class, verschluckte Exceptions
18. Do: Code reviewen und testen. Don't: Kundendaten oder Secrets in öffentliche Tools kopieren.

### Lösung Teil 2

Bereits vollständig im Projekt umgesetzt:

- Entity: [`Ausleihe.java`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/ausleihe/Ausleihe.java)
- Service: [`AusleiheService.verlaengern`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/ausleihe/AusleiheService.java)
- Facade und Controller: `AusleiheFacade.verlaengern`, `AusleiheController.verlaengern`
- Test: [`AusleiheTest`](../code/bibliothek-api/src/test/java/de/schulung/bibliothek/ausleihe/AusleiheTest.java)

```java
// Entity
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

// Service
@Transactional
public Ausleihe verlaengern(Long ausleiheId) {
    Ausleihe ausleihe = finde(ausleiheId);
    if (!ausleihe.kannVerlaengertWerden(heute())) {
        throw new KonfliktException("Ausleihe " + ausleiheId + " kann nicht verlängert werden ...");
    }
    ausleihe.verlaengern(properties.verlaengerungTage(), heute());
    return ausleihe;
}

// Controller
@PostMapping("/{id}/verlaengerung")
@Operation(summary = "Ausleihe einmalig verlängern")
public AusleiheDto verlaengern(@PathVariable Long id) {
    return facade.verlaengern(id);
}
```

Ausprobieren (Ausleihe 1 = „Clean Code“ von anna aus den Beispieldaten, Ausleihe 2 ist überfällig):

```bash
curl -i -X POST localhost:8080/api/ausleihen/1/verlaengerung   # 200, faelligAm +14 Tage
curl -i -X POST localhost:8080/api/ausleihen/1/verlaengerung   # 409, bereits verlängert
curl -i -X POST localhost:8080/api/ausleihen/2/verlaengerung   # 409, überfällig
```

### Ausblick: Themen zur Vertiefung

- **Spring Security** (Login, JWT/OAuth2, Rollen)
- **Datenbank-Migrationen** mit Flyway oder Liquibase statt `ddl-auto`
- **Docker** und Testcontainers (echte PostgreSQL/MySQL im Test)
- **Spring Modulith**, ArchUnit für Architekturregeln
- **Observability:** Actuator, Micrometer, OpenTelemetry
- **CI/CD:** GitHub Actions oder GitLab CI, Code-Qualität mit SonarQube
- Frontend-Framework vertiefen (React oder Angular mit TypeScript)
