package de.schulung.bibliothek;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

/**
 * Lektion 6 – Einstiegspunkt der Anwendung.
 *
 * @SpringBootApplication = @Configuration + @EnableAutoConfiguration + @ComponentScan
 * (gescannt wird ab diesem Paket abwärts).
 */
@SpringBootApplication
@ConfigurationPropertiesScan
public class BibliothekApplication {

    public static void main(String[] args) {
        SpringApplication.run(BibliothekApplication.class, args);
    }
}
