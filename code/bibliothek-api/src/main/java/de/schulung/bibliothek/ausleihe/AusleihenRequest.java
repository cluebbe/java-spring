package de.schulung.bibliothek.ausleihe;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AusleihenRequest(
        @NotNull Long buchId,
        @NotBlank @Size(max = 50) String mitglied) {
}
