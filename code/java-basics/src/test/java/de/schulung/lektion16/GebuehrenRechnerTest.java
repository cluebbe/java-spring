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
