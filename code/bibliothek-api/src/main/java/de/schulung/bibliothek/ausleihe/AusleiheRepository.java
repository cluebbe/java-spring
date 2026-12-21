package de.schulung.bibliothek.ausleihe;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface AusleiheRepository extends JpaRepository<Ausleihe, Long> {

    boolean existsByBuchIdAndZurueckgegebenAmIsNull(Long buchId);

    long countByMitgliedAndZurueckgegebenAmIsNull(String mitglied);

    List<Ausleihe> findByMitgliedOrderByAusgeliehenAmDesc(String mitglied);

    /** JOIN FETCH lädt das Buch gleich mit (vermeidet das N+1-Problem). */
    @Query("select a from Ausleihe a join fetch a.buch where a.zurueckgegebenAm is null order by a.faelligAm")
    List<Ausleihe> findeOffeneMitBuch();

    @Query("select a from Ausleihe a join fetch a.buch where a.zurueckgegebenAm is null and a.faelligAm < :stichtag")
    List<Ausleihe> findeUeberfaellige(LocalDate stichtag);

    void deleteByBuchId(Long buchId);
}
