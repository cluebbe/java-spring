package de.schulung.bibliothek.config;

import java.util.concurrent.atomic.AtomicLong;
import org.springframework.stereotype.Component;

/**
 * Lektion 7 – Singleton-Scope (Standard): genau EINE Instanz im ganzen ApplicationContext.
 */
@Component
public class AnfrageZaehler {

    private final AtomicLong zaehler = new AtomicLong();

    public long naechste() {
        return zaehler.incrementAndGet();
    }
}
