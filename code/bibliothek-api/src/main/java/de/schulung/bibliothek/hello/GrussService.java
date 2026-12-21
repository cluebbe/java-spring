package de.schulung.bibliothek.hello;

import org.springframework.stereotype.Service;

/**
 * Lektion 6 – eine einfache Bean, die per Dependency Injection in den Controller kommt.
 */
@Service
public class GrussService {

    public String gruss(String name) {
        return "Hallo " + name + "!";
    }
}
