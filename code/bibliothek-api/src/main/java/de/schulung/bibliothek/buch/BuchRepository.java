package de.schulung.bibliothek.buch;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Lektion 9 – Spring Data erzeugt die Implementierung zur Laufzeit.
 * CRUD-Methoden (save, findById, findAll, deleteById, count ...) erben wir von JpaRepository.
 */
public interface BuchRepository extends JpaRepository<Buch, Long> {

    // Derived Queries: die SQL-Abfrage wird aus dem Methodennamen abgeleitet
    Optional<Buch> findByIsbn(String isbn);

    boolean existsByIsbn(String isbn);

    List<Buch> findByAutorContainingIgnoreCase(String autorTeil);

    Page<Buch> findByGenre(Genre genre, Pageable pageable);

    Page<Buch> findByTitelContainingIgnoreCase(String titelTeil, Pageable pageable);

    // Eigene JPQL-Abfrage (objektorientiert: Entität + Feldnamen, nicht Tabellen + Spalten)
    @Query("select b from Buch b where b.erscheinungsjahr between :von and :bis order by b.erscheinungsjahr")
    List<Buch> findeImZeitraum(@Param("von") int von, @Param("bis") int bis);

    // Native SQL ist ebenfalls möglich
    @Query(value = "SELECT COUNT(*) FROM buch WHERE genre = :genre", nativeQuery = true)
    long zaehleNativ(@Param("genre") String genre);
}
