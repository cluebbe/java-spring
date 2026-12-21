package de.schulung.bibliothek.config;

import jakarta.validation.constraints.Min;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * Lektion 7 – typsichere Konfiguration aus application.properties (Präfix "bibliothek").
 */
@Validated
@ConfigurationProperties(prefix = "bibliothek")
public record BibliothekProperties(
        @Min(1) int leihfristTage,
        @Min(1) int maxAusleihenProMitglied,
        @Min(1) int verlaengerungTage) {
}
