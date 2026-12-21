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
