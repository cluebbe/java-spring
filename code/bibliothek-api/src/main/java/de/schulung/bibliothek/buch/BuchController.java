package de.schulung.bibliothek.buch;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.net.URI;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.data.web.PagedModel;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

/**
 * Lektion 7/10/11 – REST-Controller für Bücher.
 *
 *   GET    /api/buecher?page=0&size=5&sort=titel,asc   Liste (paginiert)
 *   GET    /api/buecher?genre=IT  oder  ?titel=java     gefiltert
 *   GET    /api/buecher/{id}                           ein Buch
 *   POST   /api/buecher                                anlegen      -> 201 + Location
 *   PUT    /api/buecher/{id}                           ändern       -> 200
 *   DELETE /api/buecher/{id}                           löschen      -> 204
 */
@RestController
@RequestMapping("/api/buecher")
@Tag(name = "Bücher", description = "Verwaltung des Buchbestands")
public class BuchController {

    private final BuchService buchService;

    public BuchController(BuchService buchService) {
        this.buchService = buchService;
    }

    @GetMapping
    @Operation(summary = "Bücher suchen (paginiert)")
    public PagedModel<BuchDto> liste(
            @Parameter(description = "Teil des Titels") @RequestParam(required = false) String titel,
            @RequestParam(required = false) Genre genre,
            @PageableDefault(size = 20, sort = "titel", direction = Sort.Direction.ASC) Pageable pageable) {
        return new PagedModel<>(buchService.suche(titel, genre, pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Ein Buch lesen")
    @ApiResponse(responseCode = "404", description = "Buch existiert nicht")
    public BuchDto eins(@PathVariable Long id) {
        return buchService.finde(id);
    }

    @PostMapping
    @Operation(summary = "Buch anlegen")
    @ApiResponse(responseCode = "201", description = "angelegt")
    @ApiResponse(responseCode = "400", description = "ungültige Eingabe")
    @ApiResponse(responseCode = "409", description = "ISBN bereits vorhanden")
    public ResponseEntity<BuchDto> anlegen(@Valid @RequestBody BuchAnlegenRequest request) {
        BuchDto neu = buchService.anlegen(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(neu.id()).toUri();
        return ResponseEntity.created(location).body(neu);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Buch ändern")
    public BuchDto aendern(@PathVariable Long id, @Valid @RequestBody BuchAnlegenRequest request) {
        return buchService.aktualisieren(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Buch löschen")
    @ApiResponse(responseCode = "409", description = "Buch ist ausgeliehen")
    public void loeschen(@PathVariable Long id) {
        buchService.loeschen(id);
    }
}
