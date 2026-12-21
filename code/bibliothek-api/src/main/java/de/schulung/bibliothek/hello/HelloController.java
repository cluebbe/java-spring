package de.schulung.bibliothek.hello;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Lektion 6 – der erste REST-Endpunkt.
 *
 *   GET http://localhost:8080/hello            -> "Hallo Welt!"
 *   GET http://localhost:8080/hello?name=Anna  -> "Hallo Anna!"
 *   GET http://localhost:8080/hello/json/Anna  -> {"gruss":"Hallo Anna!","laenge":4}
 */
@RestController
public class HelloController {

    private final GrussService grussService;

    // Konstruktor-Injection: Spring übergibt die Bean automatisch
    public HelloController(GrussService grussService) {
        this.grussService = grussService;
    }

    @GetMapping("/hello")
    public String hallo(@RequestParam(defaultValue = "Welt") String name) {
        return grussService.gruss(name);
    }

    @GetMapping("/hello/json/{name}")
    public Map<String, Object> halloJson(@PathVariable String name) {
        return Map.of("gruss", grussService.gruss(name), "laenge", name.length());
    }
}
