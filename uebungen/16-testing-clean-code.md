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
- Refactoring: [`code/java-basics/.../lektion16`](../code/java-basics/src/main/java/de/schulung/lektion16) und der Test [`GebuehrenRechnerTest`](../code/java-basics/src/test/java/de/schulung/lektion16/GebuehrenRechnerTest.java)

Alle Tests laufen mit `./mvnw test` (bzw. `mvn test`) oder in IntelliJ per Rechtsklick auf `src/test/java` → *Run 'All Tests'*. Ergebnis der Musterlösung:

```
bibliothek-api:  Tests run: 20, Failures: 0, Errors: 0, Skipped: 0
java-basics:     Tests run: 10, Failures: 0, Errors: 0, Skipped: 0
```

<details>
<summary><strong>Lösung Aufgabe 1</strong></summary>

`code/bibliothek-api/src/test/java/de/schulung/bibliothek/ausleihe/AusleiheTest.java`:

```java
package de.schulung.bibliothek.ausleihe;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.schulung.bibliothek.buch.Buch;
import de.schulung.bibliothek.buch.Genre;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;

/** Lektion 16 – reiner Unit-Test ohne Spring: schnell und fokussiert. */
class AusleiheTest {

    private static final LocalDate HEUTE = LocalDate.of(2027, 1, 13);
    private final Buch buch = new Buch("978-0132350884", "Clean Code", "Robert C. Martin", 2008, Genre.IT);

    @Test
    void neueAusleiheIstOffenUndNichtUeberfaellig() {
        Ausleihe a = new Ausleihe(buch, "anna", HEUTE, HEUTE.plusDays(28));

        assertThat(a.istOffen()).isTrue();
        assertThat(a.istUeberfaellig(HEUTE)).isFalse();
        assertThat(a.istUeberfaellig(HEUTE.plusDays(29))).isTrue();
    }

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

    @Test
    void zurueckgebenSchliesstAusleihe() {
        Ausleihe a = new Ausleihe(buch, "anna", HEUTE, HEUTE.plusDays(28));

        a.zurueckgeben(HEUTE.plusDays(3));

        assertThat(a.istOffen()).isFalse();
        assertThat(a.getZurueckgegebenAm()).isEqualTo(HEUTE.plusDays(3));
        assertThatThrownBy(() -> a.zurueckgeben(HEUTE)).isInstanceOf(IllegalStateException.class);
    }
}
```

- **Ohne Spring:** `new Ausleihe(...)` reicht, die Entity ist ein normales Java-Objekt. Solche Tests laufen in Millisekunden.
- **Feste Daten** (`HEUTE = LocalDate.of(2027, 1, 13)`) statt `LocalDate.now()`: Der Test liefert an jedem Tag dasselbe Ergebnis.
- **Arrange – Act – Assert:** erst die Ausgangslage, dann genau **eine** Aktion, dann die Prüfung. Leerzeilen trennen die drei Teile.
- Die Prüfungen nutzen **AssertJ** (`assertThat(...).isTrue()`), das in `spring-boot-starter-test` enthalten ist. `assertThatThrownBy(() -> …).isInstanceOf(IllegalStateException.class)` prüft, dass die Aktion die erwartete Exception wirft. Mit JUnit allein ginge das mit `assertThrows(IllegalStateException.class, () -> …)`.
- Der **Grenzfall** bei „überfällig“: Am Fälligkeitstag selbst ist die Ausleihe noch nicht überfällig, einen Tag später schon. Genau solche Grenzen sind die typischen Fehlerquellen (siehe Lektion 15, `n <= 4.0`).

</details>

<details>
<summary><strong>Lösung Aufgabe 2</strong></summary>

`code/bibliothek-api/src/test/java/de/schulung/bibliothek/ausleihe/AusleiheServiceTest.java`:

```java
package de.schulung.bibliothek.ausleihe;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import de.schulung.bibliothek.buch.Buch;
import de.schulung.bibliothek.buch.Genre;
import de.schulung.bibliothek.config.BibliothekProperties;
import de.schulung.bibliothek.fehler.KonfliktException;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Lektion 16 – Unit-Test mit Mockito: Repository wird gemockt, Uhr ist fest.
 */
@ExtendWith(MockitoExtension.class)
class AusleiheServiceTest {

    private static final ZoneId ZONE = ZoneId.of("Europe/Berlin");
    private static final Clock FESTE_UHR = Clock.fixed(Instant.parse("2027-01-13T09:00:00Z"), ZONE);

    @Mock
    private AusleiheRepository repository;

    private AusleiheService service;
    private Buch buch;

    @BeforeEach
    void setUp() {
        service = new AusleiheService(repository, new BibliothekProperties(28, 3, 14), FESTE_UHR);
        buch = new Buch("978-0132350884", "Clean Code", "Robert C. Martin", 2008, Genre.IT);
        ReflectionTestUtils.setField(buch, "id", 1L);   // ID setzt normalerweise die Datenbank
    }

    @Test
    void ausleihenSetztFaelligkeitAufLeihfrist() {
        when(repository.existsByBuchIdAndZurueckgegebenAmIsNull(1L)).thenReturn(false);
        when(repository.countByMitgliedAndZurueckgegebenAmIsNull("anna")).thenReturn(0L);
        when(repository.save(any(Ausleihe.class))).thenAnswer(inv -> inv.getArgument(0));

        Ausleihe a = service.ausleihen(buch, "anna");

        assertThat(a.getAusgeliehenAm()).isEqualTo(LocalDate.of(2027, 1, 13));
        assertThat(a.getFaelligAm()).isEqualTo(LocalDate.of(2027, 2, 10));
    }

    @Test
    void bereitsAusgeliehenesBuchFuehrtZuKonflikt() {
        when(repository.existsByBuchIdAndZurueckgegebenAmIsNull(1L)).thenReturn(true);

        assertThatThrownBy(() -> service.ausleihen(buch, "anna"))
                .isInstanceOf(KonfliktException.class)
                .hasMessageContaining("bereits ausgeliehen");
        verify(repository, never()).save(any());
    }

    @Test
    void maximaleAnzahlProMitgliedWirdGeprueft() {
        when(repository.existsByBuchIdAndZurueckgegebenAmIsNull(1L)).thenReturn(false);
        when(repository.countByMitgliedAndZurueckgegebenAmIsNull("anna")).thenReturn(3L);

        assertThatThrownBy(() -> service.ausleihen(buch, "anna"))
                .isInstanceOf(KonfliktException.class)
                .hasMessageContaining("Maximum 3");
    }
}
```

- `@ExtendWith(MockitoExtension.class)` erzeugt die `@Mock`-Felder vor jedem Test. Spring startet nicht.
- Der Service wird in `setUp` **von Hand** erzeugt. Das geht, weil er seine Abhängigkeiten über den Konstruktor bekommt (Lektion 6).
- `Clock.fixed(...)` legt „heute“ fest. Deshalb kann Test 1 ein genaues Datum erwarten.
- `when(repository.save(any())).thenAnswer(inv -> inv.getArgument(0))`: `save` liefert das übergebene Objekt zurück, wie das echte Repository.
- `verify(repository, never()).save(any())` prüft, dass bei einem Konflikt **nichts gespeichert** wird. Das Ergebnis allein (die Exception) würde nicht zeigen, ob vorher schon gespeichert wurde.
- Mockito meldet mit `MockitoExtension` unnötige Stubs als Fehler („UnnecessaryStubbingException“). Das hält die Tests sauber: Jedes `when` muss gebraucht werden.

</details>

<details>
<summary><strong>Lösung Aufgabe 3</strong></summary>

In der `pom.xml` (Spring Boot 4):

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-test</artifactId>
    <scope>test</scope>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc-test</artifactId>
    <scope>test</scope>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa-test</artifactId>
    <scope>test</scope>
</dependency>
```

1. **Web-Slice:**

`code/bibliothek-api/src/test/java/de/schulung/bibliothek/buch/BuchControllerTest.java`:

```java
package de.schulung.bibliothek.buch;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import de.schulung.bibliothek.fehler.NichtGefundenException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Lektion 16 – Web-Slice-Test: nur die MVC-Schicht wird gestartet, der Service ist ein Mock.
 */
@WebMvcTest(BuchController.class)
class BuchControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private BuchService buchService;

    @Test
    void liefertBuchAlsJson() throws Exception {
        when(buchService.finde(1L)).thenReturn(
                new BuchDto(1L, "978-0132350884", "Clean Code", "Robert C. Martin", 2008, Genre.IT, true));

        mockMvc.perform(get("/api/buecher/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.titel").value("Clean Code"))
                .andExpect(jsonPath("$.verfuegbar").value(true));
    }

    @Test
    void unbekanntesBuchErgibt404MitProblemDetail() throws Exception {
        when(buchService.finde(99L)).thenThrow(new NichtGefundenException("Buch 99 existiert nicht"));

        mockMvc.perform(get("/api/buecher/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("Buch 99 existiert nicht"));
    }

    @Test
    void anlegenLiefert201UndLocation() throws Exception {
        when(buchService.anlegen(any())).thenReturn(
                new BuchDto(11L, "978-1111111111", "Neu", "Autorin", 2027, Genre.ROMAN, true));

        mockMvc.perform(post("/api/buecher")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"isbn":"978-1111111111","titel":"Neu","autor":"Autorin",
                                 "erscheinungsjahr":2027,"genre":"ROMAN"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "http://localhost/api/buecher/11"));
    }

    @Test
    void ungueltigeEingabeErgibt400() throws Exception {
        mockMvc.perform(post("/api/buecher")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"isbn":"abc","titel":"","autor":"X","erscheinungsjahr":1200,"genre":"IT"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.felder.isbn").exists())
                .andExpect(jsonPath("$.felder.titel").exists())
                .andExpect(jsonPath("$.felder.erscheinungsjahr").exists());
    }
}
```

   - `@WebMvcTest(BuchController.class)` startet nur die Web-Schicht: den Controller, Jackson, die Validierung und `@RestControllerAdvice`-Klassen. Services, Repositories und die Datenbank fehlen.
   - Deshalb muss der `BuchService` ein Mock sein: `@MockitoBean` legt ihn als Bean in den Context.
   - `MockMvc` schickt Anfragen ohne echten Server. Die `Location` lautet daher `http://localhost/api/buecher/11`, ohne Port.
   - `jsonPath("$.felder.isbn").exists()` prüft, dass die Feldliste aus dem `GlobalExceptionHandler` kommt. Die genauen Texte prüft der Test absichtlich nicht, weil sie von der Sprache abhängen (Lektion 11).

2. **JPA-Slice:**

`code/bibliothek-api/src/test/java/de/schulung/bibliothek/buch/BuchRepositoryTest.java`:

```java
package de.schulung.bibliothek.buch;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

/**
 * Lektion 16 – JPA-Slice-Test: startet nur JPA + H2, jeder Test läuft in einer Transaktion
 * mit Rollback. Die Beispieldaten aus data.sql sind vorhanden (10 Bücher).
 */
@DataJpaTest
class BuchRepositoryTest {

    @Autowired
    private BuchRepository repository;

    @Test
    void findetPerIsbn() {
        assertThat(repository.findByIsbn("978-0134685991"))
                .get()
                .extracting(Buch::getTitel)
                .isEqualTo("Effective Java");
    }

    @Test
    void derivedQueryIgnoriertGrossKleinschreibung() {
        assertThat(repository.findByAutorContainingIgnoreCase("MARTIN"))
                .extracting(Buch::getTitel)
                .containsExactly("Clean Code");
    }

    @Test
    void pagingUndSortierung() {
        Page<Buch> seite = repository.findByGenre(Genre.IT, PageRequest.of(0, 2, Sort.by("titel")));

        assertThat(seite.getTotalElements()).isEqualTo(4);
        assertThat(seite.getTotalPages()).isEqualTo(2);
        assertThat(seite.getContent()).extracting(Buch::getTitel)
                .containsExactly("Clean Code", "Design Patterns");
    }

    @Test
    void jpqlZeitraum() {
        assertThat(repository.findeImZeitraum(1990, 1999))
                .extracting(Buch::getErscheinungsjahr)
                .containsExactly(1994, 1995, 1997);
    }

    @Test
    void speichernVergibtId() {
        Buch neu = repository.save(new Buch("978-9999999999", "Testbuch", "Tester", 2027, Genre.SACHBUCH));
        assertThat(neu.getId()).isNotNull();
        assertThat(repository.count()).isEqualTo(11);
    }
}
```

   - `@DataJpaTest` startet nur JPA mit einer Datenbank im Speicher, `data.sql` läuft wie in der Anwendung.
   - Jeder Test läuft in einer Transaktion, die am Ende **zurückgerollt** wird. `speichernVergibtId` ändert also nichts für die anderen Tests.
   - Die Tests prüfen gegen die bekannten Beispieldaten. Ändert jemand `data.sql`, schlagen sie fehl. Robuster: Die Testdaten im Test selbst anlegen.

3. **Integrationstest:**

`code/bibliothek-api/src/test/java/de/schulung/bibliothek/ausleihe/AusleiheIntegrationTest.java`:

```java
package de.schulung.bibliothek.ausleihe;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Lektion 16 – Integrationstest: komplette Anwendung inkl. H2-Datenbank, Aufruf über HTTP-Schicht.
 * Seed-Daten: Buch "Spring in Action" ist frei, "Clean Code" ist an anna verliehen.
 */
@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
class AusleiheIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void ausleihenUndZurueckgeben() throws Exception {
        long buchId = buchIdVon("Spring in Action");

        String antwort = mockMvc.perform(post("/api/ausleihen")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"buchId\":" + buchId + ",\"mitglied\":\"carla\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.buchTitel").value("Spring in Action"))
                .andReturn().getResponse().getContentAsString();
        long ausleiheId = Long.parseLong(antwort.replaceAll(".*\"id\":(\\d+).*", "$1"));

        // Buch ist jetzt nicht mehr verfügbar
        mockMvc.perform(get("/api/buecher/" + buchId))
                .andExpect(jsonPath("$.verfuegbar").value(false));

        // Zweites Ausleihen -> 409
        mockMvc.perform(post("/api/ausleihen")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"buchId\":" + buchId + ",\"mitglied\":\"dora\"}"))
                .andExpect(status().isConflict());

        mockMvc.perform(post("/api/ausleihen/" + ausleiheId + "/rueckgabe"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.zurueckgegebenAm").isNotEmpty());

        mockMvc.perform(get("/api/buecher/" + buchId))
                .andExpect(jsonPath("$.verfuegbar").value(true));
    }

    @Test
    void ueberfaelligeAusleihenWerdenGefunden() throws Exception {
        mockMvc.perform(get("/api/ausleihen/ueberfaellig"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].mitglied").value("ben"))
                .andExpect(jsonPath("$[0].ueberfaellig").value(true));
    }

    @Test
    void ausgeliehenesBuchKannNichtGeloeschtWerden() throws Exception {
        long buchId = buchIdVon("Clean Code");
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .delete("/api/buecher/" + buchId))
                .andExpect(status().isConflict());
    }

    private long buchIdVon(String titel) throws Exception {
        String json = mockMvc.perform(get("/api/buecher").param("titel", titel))
                .andReturn().getResponse().getContentAsString();
        return Long.parseLong(json.replaceAll("(?s).*?\"id\":(\\d+).*", "$1"));
    }
}
```

   - `@SpringBootTest` startet die **ganze** Anwendung: alle Beans, die Datenbank, `data.sql`. `@AutoConfigureMockMvc` stellt `MockMvc` bereit.
   - Der Test spielt den ganzen Ablauf durch: ausleihen (201) → Buch nicht verfügbar → zweites Ausleihen (409) → Rückgabe (200) → wieder verfügbar.
   - `@DirtiesContext(classMode = AFTER_EACH_TEST_METHOD)` startet nach jedem Test einen neuen Context mit frischer Datenbank und frischem `data.sql`. So beeinflussen sich die Tests nicht gegenseitig. Das kostet Zeit, ist aber einfach und sicher. Schneller wäre ein `@Transactional` am Test, das am Ende alles zurückrollt.
- `buchIdVon` sucht die ID über die API, statt sie fest einzutragen. Die IDs hängen von der Reihenfolge in `data.sql` ab.
   - Integrationstests sind langsamer, prüfen aber das Zusammenspiel. Die **Testpyramide**: viele schnelle Unit-Tests (Aufgabe 1 und 2), einige Slice-Tests, wenige Integrationstests.

</details>

<details>
<summary><strong>Lösung Aufgabe 4</strong></summary>

**Ausgangscode:**

`code/java-basics/src/main/java/de/schulung/lektion16/Gebuehren.java`:

```java
package de.schulung.lektion16;

import java.util.List;

/**
 * Lektion 16 – AUSGANGSCODE für die Refactoring-Übung. Bitte NICHT als Vorbild nehmen!
 *
 * Berechnet Verspätungsgebühren für eine Liste von Ausleihen.
 * Jeder String hat das Format "TYP;TAGE_ZU_SPAET;MITGLIED_PREMIUM" z.B. "B;3;false".
 */
public class Gebuehren {

    public double calc(List<String> l) {
        double r = 0;
        for (int i = 0; i < l.size(); i++) {
            String[] p = l.get(i).split(";");
            int d = Integer.parseInt(p[1]);
            if (p[0].equals("B")) {
                if (d > 0) {
                    double x = d * 0.5;
                    if (x > 10) x = 10;
                    if (p[2].equals("true")) x = x * 0.5;
                    r = r + x;
                }
            } else if (p[0].equals("D")) {
                if (d > 0) {
                    double x = d * 1.0;
                    if (x > 10) x = 10;
                    if (p[2].equals("true")) x = x * 0.5;
                    r = r + x;
                }
            } else if (p[0].equals("E")) {
                // E-Books kosten nichts
            } else {
                System.out.println("Fehler!!");
            }
        }
        return r;
    }
}
```

1. **Code Smells:** kryptische Namen (`calc`, `l`, `r`, `p`, `d`, `x`), Magic Strings (`"B"`, `"true"`) und Magic Numbers (`0.5`, `10`), duplizierter Code (B- und D-Zweig fast identisch), „Primitive Obsession“ (String statt Objekt), stilles Verschlucken von Fehlern (`System.out.println("Fehler!!")`), leerer `else if`-Zweig, eine Methode mit mehreren Aufgaben (Parsen + Rechnen + Summieren).

2. **Charakterisierungstests** halten fest, was der Code **heute** tut, auch wenn es falsch sein sollte. Erst wenn diese Tests grün sind, wird umgebaut. Der Test unten prüft den neuen Code gegen den alten, mit `@ParameterizedTest` und `@CsvSource` für viele Eingaben in einer Tabelle.

3. **Nach dem Refactoring:**

`code/java-basics/src/main/java/de/schulung/lektion16/MedienTyp.java`:

```java
package de.schulung.lektion16;

/**
 * Lektion 16 – Lösung: Magic Strings und Magic Numbers werden zu einem sprechenden Enum.
 */
public enum MedienTyp {

    BUCH("B", 0.50),
    DVD("D", 1.00),
    E_BOOK("E", 0.00);

    private final String kuerzel;
    private final double gebuehrProTag;

    MedienTyp(String kuerzel, double gebuehrProTag) {
        this.kuerzel = kuerzel;
        this.gebuehrProTag = gebuehrProTag;
    }

    public double gebuehrProTag() {
        return gebuehrProTag;
    }

    public static MedienTyp vonKuerzel(String kuerzel) {
        for (MedienTyp typ : values()) {
            if (typ.kuerzel.equals(kuerzel)) {
                return typ;
            }
        }
        throw new IllegalArgumentException("Unbekannter Medientyp: " + kuerzel);
    }
}
```

`code/java-basics/src/main/java/de/schulung/lektion16/Ausleihe.java`:

```java
package de.schulung.lektion16;

/**
 * Lektion 16 – Lösung: statt eines Strings mit Semikolons ein typsicheres Record.
 */
public record Ausleihe(MedienTyp typ, int tageZuSpaet, boolean premiumMitglied) {

    /** Parst das Altformat "TYP;TAGE;PREMIUM" – nur noch an der Systemgrenze nötig. */
    public static Ausleihe parse(String zeile) {
        String[] teile = zeile.split(";");
        if (teile.length != 3) {
            throw new IllegalArgumentException("Ungültiges Format: " + zeile);
        }
        return new Ausleihe(
                MedienTyp.vonKuerzel(teile[0]),
                Integer.parseInt(teile[1]),
                Boolean.parseBoolean(teile[2]));
    }
}
```

`code/java-basics/src/main/java/de/schulung/lektion16/GebuehrenRechner.java`:

```java
package de.schulung.lektion16;

import java.util.List;

/**
 * Lektion 16 – Lösung der Refactoring-Übung.
 *
 * Verbesserungen gegenüber {@link Gebuehren}:
 * - sprechende Namen statt l, r, p, d, x
 * - Konstanten statt Magic Numbers
 * - Duplikat (Buch/DVD-Zweig) entfernt, Preis kommt aus dem Enum
 * - kleine Methoden mit genau einer Aufgabe
 * - Fehler werden als Exception gemeldet statt per System.out verschluckt
 */
public class GebuehrenRechner {

    static final double HOECHSTGEBUEHR_PRO_MEDIUM = 10.00;
    static final double PREMIUM_RABATT = 0.5;

    public double gesamtGebuehr(List<Ausleihe> ausleihen) {
        return ausleihen.stream()
                .mapToDouble(this::gebuehr)
                .sum();
    }

    public double gesamtGebuehrAusAltformat(List<String> zeilen) {
        return gesamtGebuehr(zeilen.stream().map(Ausleihe::parse).toList());
    }

    double gebuehr(Ausleihe ausleihe) {
        if (ausleihe.tageZuSpaet() <= 0) {
            return 0.0;
        }
        double gebuehr = Math.min(
                ausleihe.tageZuSpaet() * ausleihe.typ().gebuehrProTag(),
                HOECHSTGEBUEHR_PRO_MEDIUM);
        return ausleihe.premiumMitglied() ? gebuehr * PREMIUM_RABATT : gebuehr;
    }
}
```

   - **Namen:** `calc` → `gesamtGebuehr`, `l` → `ausleihen`, `d` → `tageZuSpaet` …
   - **Enum statt Magic Strings:** `"B"`, `"D"`, `"E"` und die Gebühren pro Tag stehen an **einer** Stelle im `enum MedienTyp`. Ein neuer Medientyp ist eine neue Zeile im Enum.
   - **Konstanten** statt Magic Numbers: `HOECHSTGEBUEHR_PRO_MEDIUM`, `PREMIUM_RABATT`.
   - **Record** statt `String[]`: `Ausleihe.parse` zerlegt die Zeile einmal, danach arbeitet der Code mit Feldern statt mit `teile[1]`.
   - **Duplikat entfernt:** Buch und DVD unterscheiden sich nur in der Gebühr pro Tag. Die Rechnung steht einmal in `gebuehr`.
   - **Fehler als Exception:** Ein unbekannter Typ wirft eine `IllegalArgumentException` statt still etwas auszugeben.
   - Jeder Schritt einzeln, danach die Tests laufen lassen. IntelliJ hilft: *Rename* ⇧F6, *Extract Method* ⌘⌥M, *Introduce Constant* ⌘⌥C.

4. **Test:**

`code/java-basics/src/test/java/de/schulung/lektion16/GebuehrenRechnerTest.java`:

```java
package de.schulung.lektion16;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

/**
 * Lektion 16 – Charakterisierungstests: Zuerst sichern wir das Verhalten des Altcodes,
 * DANN refaktorieren wir. Beide Implementierungen müssen dieselben Ergebnisse liefern.
 */
class GebuehrenRechnerTest {

    private final GebuehrenRechner rechner = new GebuehrenRechner();
    private final Gebuehren altcode = new Gebuehren();

    @Test
    @DisplayName("Keine Verspätung kostet nichts")
    void keineVerspaetung() {
        assertEquals(0.0, rechner.gebuehr(new Ausleihe(MedienTyp.BUCH, 0, false)));
    }

    @Test
    @DisplayName("Gebühr ist pro Medium auf 10 EUR gedeckelt")
    void deckelung() {
        assertEquals(10.0, rechner.gebuehr(new Ausleihe(MedienTyp.DVD, 30, false)));
    }

    @Test
    @DisplayName("Premium-Mitglieder zahlen die Hälfte")
    void premiumRabatt() {
        assertEquals(0.75, rechner.gebuehr(new Ausleihe(MedienTyp.BUCH, 3, true)), 0.0001);
    }

    @ParameterizedTest(name = "{0} -> {1} EUR")
    @CsvSource({
            "B;3;false, 1.5",
            "D;3;false, 3.0",
            "E;99;false, 0.0",
            "B;40;true, 5.0",
            "D;-2;false, 0.0"
    })
    void einzelneZeilen(String zeile, double erwartet) {
        assertEquals(erwartet, rechner.gesamtGebuehrAusAltformat(List.of(zeile)), 0.0001);
    }

    @Test
    @DisplayName("Neuer Code verhält sich wie der Altcode")
    void gleichesVerhaltenWieAltcode() {
        List<String> zeilen = List.of("B;3;false", "D;12;true", "E;5;false", "B;100;false", "D;0;true");
        assertEquals(altcode.calc(zeilen), rechner.gesamtGebuehrAusAltformat(zeilen), 0.0001);
    }

    @Test
    @DisplayName("Unbekannter Typ führt zu einer Exception statt stiller Ausgabe")
    void unbekannterTyp() {
        assertThrows(IllegalArgumentException.class,
                () -> rechner.gesamtGebuehrAusAltformat(List.of("X;1;false")));
    }
}
```

   - `gleichesVerhaltenWieAltcode` rechnet dieselben Zeilen mit altem und neuem Code und vergleicht die Summen. So ist belegt, dass das Refactoring nichts am Verhalten geändert hat.
   - `assertEquals(erwartet, tatsaechlich, 0.0001)`: `double`-Werte immer mit einer Toleranz vergleichen, weil Gleitkommazahlen rundungsbehaftet sind.
   - `@ParameterizedTest(name = "{0} -> {1} EUR")` zeigt im Testbericht jede Zeile einzeln an, z. B. „B;3;false -> 1.5 EUR“.

</details>

<details>
<summary><strong>Lösung Bonus</strong></summary>

**Testabdeckung messen:**
- **IntelliJ:** Rechtsklick auf `src/test/java` → *More Run/Debug → Run 'All Tests' with Coverage*. Rechts erscheint eine Tabelle mit Prozent pro Paket und Klasse. Im Editor zeigt ein grüner Balken am Rand: Zeile ausgeführt, rot: nie ausgeführt.
- **JaCoCo** für den Build, in der `pom.xml` unter `<build><plugins>` (aktuelle Version auf Maven Central nachsehen):
  ```xml
  <plugin>
      <groupId>org.jacoco</groupId>
      <artifactId>jacoco-maven-plugin</artifactId>
      <version><!-- aktuelle Version --></version>
      <executions>
          <execution>
              <goals><goal>prepare-agent</goal></goals>
          </execution>
          <execution>
              <id>report</id>
              <phase>test</phase>
              <goals><goal>report</goal></goals>
          </execution>
      </executions>
  </plugin>
  ```
  Nach `./mvnw test` liegt der Bericht unter `target/site/jacoco/index.html`.

**Ist 100 % ein sinnvolles Ziel?** Nein.
- Abdeckung misst nur, welche Zeilen **ausgeführt** wurden, nicht, ob etwas **geprüft** wurde. Ein Test ohne `assert` erreicht dieselbe Abdeckung wie ein guter.
- Die letzten Prozente kosten viel und bringen wenig: Getter, `toString`, die `main`-Methode, Konfigurationsklassen.
- Wer eine Quote erzwingt, bekommt Tests, die die Quote erfüllen, aber nichts prüfen.
- Sinnvoll: hohe Abdeckung der **Geschäftslogik** (Services, Domäne), Abdeckung als Hinweis auf vergessene Fälle nutzen (rote Zeilen ansehen) und eher darauf achten, dass der Wert nicht sinkt. Ob Tests etwas taugen, zeigt Mutation Testing (z. B. PIT): Es baut absichtlich Fehler ein und prüft, ob ein Test fehlschlägt.

**`@Mock` oder `@MockitoBean`?**

| | `@Mock` | `@MockitoBean` |
|---|---|---|
| kommt aus | Mockito (`org.mockito.Mock`) | Spring Test (`org.springframework.test.context.bean.override.mockito.MockitoBean`) |
| braucht | `@ExtendWith(MockitoExtension.class)`, kein Spring | einen Spring-Test (`@WebMvcTest`, `@SpringBootTest` …) |
| wirkt | erzeugt einen Mock als Feld im Test, den man selbst übergibt | ersetzt eine **Bean im ApplicationContext** durch einen Mock. Alle Beans, die sie brauchen, bekommen den Mock. |
| Beispiel | `AusleiheServiceTest` | `BuchControllerTest` |
| Tempo | sehr schnell | langsamer, Spring startet einen Context |

`@MockitoBean` ersetzt das ältere `@MockBean` aus Spring Boot, das seit Spring Boot 3.4 als veraltet markiert ist und in Spring Boot 4 entfernt wurde.

</details>
