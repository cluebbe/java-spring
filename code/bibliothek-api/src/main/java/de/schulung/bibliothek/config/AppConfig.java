package de.schulung.bibliothek.config;

import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Lektion 7 – Java-Konfiguration: Beans für Klassen, die wir nicht selbst annotieren können.
 */
@Configuration
public class AppConfig {

    /**
     * Die Uhr als Bean: Services fragen die Zeit über Clock ab.
     * Im Test kann man so eine feste Uhr (Clock.fixed) einsetzen.
     */
    @Bean
    public Clock clock() {
        return Clock.systemDefaultZone();
    }
}
