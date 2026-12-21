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
