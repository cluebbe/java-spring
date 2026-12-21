package de.schulung.bibliothek.buch;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Lektion 10 – Eingabe-DTO mit Bean Validation.
 * Wird im Controller mit @Valid geprüft; Fehler führen zu HTTP 400.
 */
public record BuchAnlegenRequest(
        @NotBlank @Pattern(regexp = "[0-9-]{10,17}", message = "ISBN: 10-17 Ziffern/Bindestriche")
        String isbn,
        @NotBlank @Size(max = 200)
        String titel,
        @NotBlank @Size(max = 100)
        String autor,
        @Min(1450) @Max(2100)
        int erscheinungsjahr,
        @NotNull
        Genre genre) {
}
