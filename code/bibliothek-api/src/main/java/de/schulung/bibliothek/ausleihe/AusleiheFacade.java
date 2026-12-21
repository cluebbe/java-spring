package de.schulung.bibliothek.ausleihe;

import de.schulung.bibliothek.buch.Buch;
import de.schulung.bibliothek.buch.BuchService;
import de.schulung.bibliothek.websocket.BenachrichtigungService;
import java.util.List;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Lektion 10 – Facade: EINE einfache Schnittstelle für einen Anwendungsfall,
 * der mehrere Services koordiniert (Buch prüfen, Ausleihe anlegen, Benachrichtigung senden).
 * Der Controller muss das Zusammenspiel nicht kennen.
 */
@Component
@Transactional
public class AusleiheFacade {

    private final BuchService buchService;
    private final AusleiheService ausleiheService;
    private final BenachrichtigungService benachrichtigung;

    public AusleiheFacade(BuchService buchService,
                          AusleiheService ausleiheService,
                          BenachrichtigungService benachrichtigung) {
        this.buchService = buchService;
        this.ausleiheService = ausleiheService;
        this.benachrichtigung = benachrichtigung;
    }

    public AusleiheDto ausleihen(AusleihenRequest request) {
        Buch buch = buchService.findeEntity(request.buchId());
        Ausleihe ausleihe = ausleiheService.ausleihen(buch, request.mitglied());
        benachrichtigung.senden("AUSGELIEHEN", buch.getTitel() + " an " + request.mitglied());
        return toDto(ausleihe);
    }

    public AusleiheDto zurueckgeben(Long ausleiheId) {
        Ausleihe ausleihe = ausleiheService.zurueckgeben(ausleiheId);
        benachrichtigung.senden("ZURUECKGEGEBEN", ausleihe.getBuch().getTitel());
        return toDto(ausleihe);
    }

    public AusleiheDto verlaengern(Long ausleiheId) {
        Ausleihe ausleihe = ausleiheService.verlaengern(ausleiheId);
        benachrichtigung.senden("VERLAENGERT", ausleihe.getBuch().getTitel() + " bis " + ausleihe.getFaelligAm());
        return toDto(ausleihe);
    }

    @Transactional(readOnly = true)
    public List<AusleiheDto> offene() {
        return ausleiheService.offene().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<AusleiheDto> ueberfaellige() {
        return ausleiheService.ueberfaellige().stream().map(this::toDto).toList();
    }

    private AusleiheDto toDto(Ausleihe a) {
        return AusleiheDto.von(a, ausleiheService.heute());
    }
}
