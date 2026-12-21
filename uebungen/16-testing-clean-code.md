# Lektion 16 – Testing und Clean Code

**Tag 4 · Nachmittag · ca. 60 Minuten Übungszeit**

> **Im Kurs:** Aufgabe 1, Aufgabe 2 (Test 1 und 2), Aufgabe 3 (nur `@WebMvcTest`, die beiden `GET`-Fälle)
>
> **Optional, zum Nacharbeiten:** Aufgabe 2 (Test 3), übrige Tests aus Aufgabe 3, Aufgabe 4 (Refactoring zeigt die Kursleitung live)

## Lernziele

- Sie schreiben Unit-Tests mit JUnit 5 und AssertJ, mit Mockito für Abhängigkeiten.
- Sie testen Spring-Schichten gezielt: `@WebMvcTest`, `@DataJpaTest`, `@SpringBootTest`.
- Sie erkennen Code Smells (Benennung, Duplikate, Magic Numbers, lange Methoden) und refaktorieren sicher.

---

## Aufgabe 1 – Unit-Tests für die Domäne

Schreiben Sie `AusleiheTest` (ohne Spring!) für die Entität `Ausleihe`:

1. Eine neue Ausleihe ist offen und nicht überfällig; einen Tag nach Fälligkeit ist sie überfällig.
2. `verlaengern(14, heute)` verschiebt die Fälligkeit um 14 Tage. Ein zweites Verlängern wirft eine `IllegalStateException`.
3. Eine überfällige Ausleihe kann nicht verlängert werden.
4. `zurueckgeben` schließt die Ausleihe. Doppeltes Zurückgeben wirft eine Exception.

Strukturieren Sie jeden Test nach **Arrange – Act – Assert**.

## Aufgabe 2 – Service-Test mit Mockito

`AusleiheServiceTest` mit `@ExtendWith(MockitoExtension.class)`:

- `AusleiheRepository` ist ein `@Mock`, `Clock` ist `Clock.fixed(...)`, die Properties sind `new BibliothekProperties(28, 3, 14)`.
- Test 1: Die Fälligkeit ist heute + 28 Tage (`when(...).thenReturn(...)`, `save` gibt das Argument zurück).
- Test 2: Ein bereits ausgeliehenes Buch führt zur `KonfliktException`, und `save` wird **nie** aufgerufen (`verify(..., never())`).
- Test 3: Das Mitglied hat schon 3 Bücher → Konflikt mit Meldung „Maximum 3“.

## Aufgabe 3 – Spring-Slice-Tests

1. **`@WebMvcTest(BuchController.class)`** mit `MockMvc` und `@MockitoBean BuchService`:
   - `GET /api/buecher/1` → 200 und JSON-Feld `titel`
   - unbekannte ID → 404 mit `detail`
   - `POST` → 201 und `Location`-Header
   - ungültiger Body → 400 mit `felder.isbn`, `felder.titel`, …
2. **`@DataJpaTest`** für `BuchRepository` (nutzt `data.sql`):
   - `findByIsbn`, `findByAutorContainingIgnoreCase("MARTIN")`
   - Paging: IT-Bücher, Seite 0, Größe 2, sortiert nach Titel
   - JPQL-Zeitraum 1990–1999
3. **Integrationstest** `@SpringBootTest` + `@AutoConfigureMockMvc`:
   ausleihen → Buch nicht verfügbar → zweites Ausleihen 409 → Rückgabe → wieder verfügbar.

Hinweis Spring Boot 4: Die Test-Annotationen liegen in eigenen Modulen. Sie brauchen `spring-boot-starter-webmvc-test` und `spring-boot-starter-data-jpa-test`, z. B.
`org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest`.

## Aufgabe 4 – Refactoring nach Clean Code · optional

Die Klasse [`Gebuehren`](../code/java-basics/src/main/java/de/schulung/lektion16/Gebuehren.java) berechnet Verspätungsgebühren aus Strings im Format `"TYP;TAGE;PREMIUM"`.

1. Notieren Sie **alle** Code Smells, die Sie finden.
2. Schreiben Sie **zuerst** Charakterisierungstests, die das aktuelle Verhalten festhalten. Nutzen Sie u. a. `@ParameterizedTest` mit `@CsvSource`.
3. Refaktorieren Sie in kleinen Schritten (Tests nach jedem Schritt grün):
   - sprechende Namen
   - `enum MedienTyp` mit Gebühr pro Tag statt `"B"`, `"D"` und Magic Numbers
   - `record Ausleihe` statt String-Array
   - Duplikat im Buch/DVD-Zweig entfernen
   - Fehler als Exception statt `System.out.println`
4. Ein Test soll beweisen, dass alter und neuer Code für dieselben Eingaben dasselbe Ergebnis liefern.

## Bonus

- Messen Sie die Testabdeckung (IntelliJ „Run with Coverage“ oder JaCoCo). Ist 100 % ein sinnvolles Ziel?
- Was ist der Unterschied zwischen `@MockitoBean` und `@Mock`?

---

# Lösungen

Code:
- Spring-Tests: [`code/bibliothek-api/src/test`](../code/bibliothek-api/src/test/java/de/schulung/bibliothek)
- Refactoring: [`lektion16`](../code/java-basics/src/main/java/de/schulung/lektion16) + [`GebuehrenRechnerTest`](../code/java-basics/src/test/java/de/schulung/lektion16/GebuehrenRechnerTest.java)

### Lösung Aufgabe 1

```java
@Test
void verlaengernVerschiebtFaelligkeitGenauEinmal() {
    // Arrange
    Ausleihe a = new Ausleihe(buch, "anna", HEUTE, HEUTE.plusDays(28));
    // Act
    a.verlaengern(14, HEUTE);
    // Assert
    assertThat(a.getFaelligAm()).isEqualTo(HEUTE.plusDays(42));
    assertThatThrownBy(() -> a.verlaengern(14, HEUTE)).isInstanceOf(IllegalStateException.class);
}
```

### Lösung Aufgabe 2

```java
@ExtendWith(MockitoExtension.class)
class AusleiheServiceTest {
    private static final Clock FESTE_UHR =
            Clock.fixed(Instant.parse("2027-01-13T09:00:00Z"), ZoneId.of("Europe/Berlin"));

    @Mock AusleiheRepository repository;
    AusleiheService service;

    @BeforeEach
    void setUp() {
        service = new AusleiheService(repository, new BibliothekProperties(28, 3, 14), FESTE_UHR);
    }

    @Test
    void bereitsAusgeliehenesBuchFuehrtZuKonflikt() {
        when(repository.existsByBuchIdAndZurueckgegebenAmIsNull(1L)).thenReturn(true);

        assertThatThrownBy(() -> service.ausleihen(buch, "anna"))
                .isInstanceOf(KonfliktException.class);
        verify(repository, never()).save(any());
    }
}
```

### Lösung Aufgabe 3

```java
@WebMvcTest(BuchController.class)
class BuchControllerTest {
    @Autowired MockMvc mockMvc;
    @MockitoBean BuchService buchService;

    @Test
    void ungueltigeEingabeErgibt400() throws Exception {
        mockMvc.perform(post("/api/buecher").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"isbn":"abc","titel":"","autor":"X","erscheinungsjahr":1200,"genre":"IT"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.felder.isbn").exists());
    }
}
```

| Test-Art | startet | Geschwindigkeit | prüft |
|---|---|---|---|
| Unit (JUnit/Mockito) | nichts | ms | Logik einer Klasse |
| `@WebMvcTest` | MVC-Schicht | ~1 s | Mapping, JSON, Validierung, Statuscodes |
| `@DataJpaTest` | JPA + H2 | ~2 s | Queries, Mapping |
| `@SpringBootTest` | alles | mehrere s | Zusammenspiel |

→ **Testpyramide:** viele Unit-Tests, weniger Slice-Tests, wenige Integrationstests.

### Lösung Aufgabe 4

**Code Smells:** kryptische Namen (`calc`, `l`, `r`, `p`, `d`, `x`), Magic Strings (`"B"`, `"true"`) und Magic Numbers (`0.5`, `10`), duplizierter Code (B- und D-Zweig fast identisch), „Primitive Obsession“ (String statt Objekt), stilles Verschlucken von Fehlern (`System.out.println("Fehler!!")`), leerer `else if`-Zweig, eine Methode mit mehreren Aufgaben (Parsen + Rechnen + Summieren).

```java
public enum MedienTyp {
    BUCH("B", 0.50), DVD("D", 1.00), E_BOOK("E", 0.00);
    ...
}

public record Ausleihe(MedienTyp typ, int tageZuSpaet, boolean premiumMitglied) {
    public static Ausleihe parse(String zeile) { ... }
}

public class GebuehrenRechner {
    static final double HOECHSTGEBUEHR_PRO_MEDIUM = 10.00;
    static final double PREMIUM_RABATT = 0.5;

    public double gesamtGebuehr(List<Ausleihe> ausleihen) {
        return ausleihen.stream().mapToDouble(this::gebuehr).sum();
    }

    double gebuehr(Ausleihe ausleihe) {
        if (ausleihe.tageZuSpaet() <= 0) return 0.0;
        double gebuehr = Math.min(ausleihe.tageZuSpaet() * ausleihe.typ().gebuehrProTag(),
                                  HOECHSTGEBUEHR_PRO_MEDIUM);
        return ausleihe.premiumMitglied() ? gebuehr * PREMIUM_RABATT : gebuehr;
    }
}
```

```java
@Test
void gleichesVerhaltenWieAltcode() {
    List<String> zeilen = List.of("B;3;false", "D;12;true", "E;5;false", "B;100;false", "D;0;true");
    assertEquals(altcode.calc(zeilen), rechner.gesamtGebuehrAusAltformat(zeilen), 0.0001);
}
```

### Lösung Bonus

- 100 % Abdeckung sagt nichts über die **Qualität** der Assertions. Sinnvoll ist hohe Abdeckung der Geschäftslogik. Getter und Konfiguration müssen nicht zwanghaft getestet werden.
- `@Mock` (Mockito) erzeugt einen Mock ohne Spring. `@MockitoBean` (Spring Test) ersetzt eine **Bean im ApplicationContext** durch einen Mock.
