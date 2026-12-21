package de.schulung.bibliothek.config;

import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Lektion 7 – zeigt Bean-Scopes und Konfigurationswerte.
 * Rufen Sie GET /api/info mehrmals auf und vergleichen Sie die Werte.
 */
@RestController
public class InfoController {

    private final AnfrageZaehler zaehler;
    private final Instanzmarke injizierteMarke;            // einmal beim Start injiziert
    private final ObjectProvider<Instanzmarke> markenProvider; // liefert jedes Mal eine neue
    private final BibliothekProperties properties;

    public InfoController(AnfrageZaehler zaehler,
                          Instanzmarke injizierteMarke,
                          ObjectProvider<Instanzmarke> markenProvider,
                          BibliothekProperties properties) {
        this.zaehler = zaehler;
        this.injizierteMarke = injizierteMarke;
        this.markenProvider = markenProvider;
        this.properties = properties;
    }

    @GetMapping("/api/info")
    public Map<String, Object> info() {
        Map<String, Object> info = new LinkedHashMap<>();
        info.put("anfrageNr", zaehler.naechste());
        info.put("prototypBeimStartInjiziert", injizierteMarke.id());
        info.put("prototypFrischAngefordert", markenProvider.getObject().id());
        info.put("konfiguration", properties);
        return info;
    }
}
