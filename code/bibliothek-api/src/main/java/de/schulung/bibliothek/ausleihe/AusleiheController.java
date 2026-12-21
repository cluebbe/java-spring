package de.schulung.bibliothek.ausleihe;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Lektion 10/11 – der Controller spricht nur mit der Facade.
 *
 *   GET  /api/ausleihen                        offene Ausleihen
 *   GET  /api/ausleihen/ueberfaellig           überfällige Ausleihen
 *   POST /api/ausleihen                        {"buchId":1,"mitglied":"anna"}  -> 201
 *   POST /api/ausleihen/{id}/rueckgabe         -> 200
 *   POST /api/ausleihen/{id}/verlaengerung     -> 200 (Lektion 18)
 */
@RestController
@RequestMapping("/api/ausleihen")
@Tag(name = "Ausleihen")
public class AusleiheController {

    private final AusleiheFacade facade;

    public AusleiheController(AusleiheFacade facade) {
        this.facade = facade;
    }

    @GetMapping
    @Operation(summary = "Alle offenen Ausleihen")
    public List<AusleiheDto> offene() {
        return facade.offene();
    }

    @GetMapping("/ueberfaellig")
    @Operation(summary = "Überfällige Ausleihen")
    public List<AusleiheDto> ueberfaellige() {
        return facade.ueberfaellige();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Buch ausleihen")
    public AusleiheDto ausleihen(@Valid @RequestBody AusleihenRequest request) {
        return facade.ausleihen(request);
    }

    @PostMapping("/{id}/rueckgabe")
    @Operation(summary = "Buch zurückgeben")
    public AusleiheDto zurueckgeben(@PathVariable Long id) {
        return facade.zurueckgeben(id);
    }

    @PostMapping("/{id}/verlaengerung")
    @Operation(summary = "Ausleihe einmalig verlängern")
    public AusleiheDto verlaengern(@PathVariable Long id) {
        return facade.verlaengern(id);
    }
}
