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
