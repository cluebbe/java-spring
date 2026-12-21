package de.schulung.bibliothek.buch;

import de.schulung.bibliothek.ausleihe.AusleiheRepository;
import de.schulung.bibliothek.fehler.KonfliktException;
import de.schulung.bibliothek.fehler.NichtGefundenException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Lektion 7/10 – Service-Schicht: Geschäftslogik und Transaktionsgrenzen.
 * Der Controller kennt nur DTOs, das Repository nur Entities – der Service verbindet beides.
 */
@Service
@Transactional(readOnly = true)
public class BuchService {

    private static final Logger log = LoggerFactory.getLogger(BuchService.class);

    private final BuchRepository buchRepository;
    private final AusleiheRepository ausleiheRepository;

    public BuchService(BuchRepository buchRepository, AusleiheRepository ausleiheRepository) {
        this.buchRepository = buchRepository;
        this.ausleiheRepository = ausleiheRepository;
    }

    public Page<BuchDto> suche(String titel, Genre genre, Pageable pageable) {
        log.debug("Suche titel='{}', genre={}, {}", titel, genre, pageable);
        Page<Buch> seite;
        if (genre != null) {
            seite = buchRepository.findByGenre(genre, pageable);
        } else if (titel != null && !titel.isBlank()) {
            seite = buchRepository.findByTitelContainingIgnoreCase(titel, pageable);
        } else {
            seite = buchRepository.findAll(pageable);
        }
        return seite.map(this::toDto);
    }

    public BuchDto finde(Long id) {
        return toDto(findeEntity(id));
    }

    public Buch findeEntity(Long id) {
        return buchRepository.findById(id)
                .orElseThrow(() -> new NichtGefundenException("Buch " + id + " existiert nicht"));
    }

    @Transactional
    public BuchDto anlegen(BuchAnlegenRequest request) {
        if (buchRepository.existsByIsbn(request.isbn())) {
            throw new KonfliktException("ISBN " + request.isbn() + " ist bereits vorhanden");
        }
        Buch gespeichert = buchRepository.save(BuchMapper.toEntity(request));
        log.info("Buch angelegt: {}", gespeichert);
        return toDto(gespeichert);
    }

    @Transactional
    public BuchDto aktualisieren(Long id, BuchAnlegenRequest request) {
        Buch buch = findeEntity(id);
        BuchMapper.aktualisiere(buch, request);
        // kein save() nötig: Änderungen an "managed" Entities werden beim Commit geschrieben (Dirty Checking)
        return toDto(buch);
    }

    @Transactional
    public void loeschen(Long id) {
        Buch buch = findeEntity(id);
        if (istAusgeliehen(id)) {
            throw new KonfliktException("Buch " + id + " ist ausgeliehen und kann nicht gelöscht werden");
        }
        ausleiheRepository.deleteByBuchId(id);   // Historie entfernen (Fremdschlüssel!)
        buchRepository.delete(buch);
        log.info("Buch gelöscht: {}", buch);
    }

    public boolean istAusgeliehen(Long buchId) {
        return ausleiheRepository.existsByBuchIdAndZurueckgegebenAmIsNull(buchId);
    }

    private BuchDto toDto(Buch buch) {
        return BuchMapper.toDto(buch, !istAusgeliehen(buch.getId()));
    }
}
