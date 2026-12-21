package de.schulung.bibliothek.jdbc;

import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Lektion 8 – macht die JDBC-Abfragen über HTTP sichtbar.
 */
@RestController
@RequestMapping("/api/jdbc")
@Tag(name = "JDBC-Demo")
public class JdbcStatistikController {

    private final BuchJdbcDao dao;

    public JdbcStatistikController(BuchJdbcDao dao) {
        this.dao = dao;
    }

    @GetMapping("/genres")
    public Map<String, Integer> genres() {
        return dao.anzahlJeGenre();
    }

    @GetMapping("/titel")
    public List<String> titel(@RequestParam String autor) {
        return dao.titelVonAutor(autor);
    }

    @GetMapping("/offene-ausleihen")
    public List<Map<String, Object>> offeneAusleihen() {
        return dao.offeneAusleihenMitTitel();
    }
}
