package de.schulung.bibliothek.ausleihe;

import de.schulung.bibliothek.buch.Buch;
import de.schulung.bibliothek.config.BibliothekProperties;
import de.schulung.bibliothek.fehler.KonfliktException;
import de.schulung.bibliothek.fehler.NichtGefundenException;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Lektion 10 – fachliche Regeln rund um Ausleihen.
 */
@Service
@Transactional(readOnly = true)
public class AusleiheService {

    private static final Logger log = LoggerFactory.getLogger(AusleiheService.class);

    private final AusleiheRepository repository;
    private final BibliothekProperties properties;
    private final Clock clock;

    public AusleiheService(AusleiheRepository repository, BibliothekProperties properties, Clock clock) {
        this.repository = repository;
        this.properties = properties;
        this.clock = clock;
    }

    public LocalDate heute() {
        return LocalDate.now(clock);
    }

    @Transactional
    public Ausleihe ausleihen(Buch buch, String mitglied) {
        if (repository.existsByBuchIdAndZurueckgegebenAmIsNull(buch.getId())) {
            throw new KonfliktException("'" + buch.getTitel() + "' ist bereits ausgeliehen");
        }
        long offen = repository.countByMitgliedAndZurueckgegebenAmIsNull(mitglied);
        if (offen >= properties.maxAusleihenProMitglied()) {
            throw new KonfliktException(mitglied + " hat bereits " + offen + " Bücher ausgeliehen (Maximum "
                    + properties.maxAusleihenProMitglied() + ")");
        }
        LocalDate heute = heute();
        Ausleihe ausleihe = new Ausleihe(buch, mitglied, heute, heute.plusDays(properties.leihfristTage()));
        log.debug("Neue Ausleihe für {}: {} bis {}", mitglied, buch.getTitel(), ausleihe.getFaelligAm());
        return repository.save(ausleihe);
    }

    @Transactional
    public Ausleihe zurueckgeben(Long ausleiheId) {
        Ausleihe ausleihe = finde(ausleiheId);
        if (!ausleihe.istOffen()) {
            throw new KonfliktException("Ausleihe " + ausleiheId + " ist bereits abgeschlossen");
        }
        ausleihe.zurueckgeben(heute());
        return ausleihe;
    }

    /** Lektion 18 – Abschlussbeispiel: Verlängerung. */
    @Transactional
    public Ausleihe verlaengern(Long ausleiheId) {
        Ausleihe ausleihe = finde(ausleiheId);
        if (!ausleihe.kannVerlaengertWerden(heute())) {
            throw new KonfliktException("Ausleihe " + ausleiheId
                    + " kann nicht verlängert werden (abgeschlossen, überfällig oder bereits verlängert)");
        }
        ausleihe.verlaengern(properties.verlaengerungTage(), heute());
        return ausleihe;
    }

    public List<Ausleihe> offene() {
        return repository.findeOffeneMitBuch();
    }

    public List<Ausleihe> ueberfaellige() {
        return repository.findeUeberfaellige(heute());
    }

    public Ausleihe finde(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new NichtGefundenException("Ausleihe " + id + " existiert nicht"));
    }
}
