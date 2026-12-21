package de.schulung.bibliothek.buch;

/**
 * Lektion 10 – Data Transfer Object: das, was die API nach außen zeigt.
 * Entkoppelt das Datenbankmodell (Entity) vom API-Vertrag.
 */
public record BuchDto(
        Long id,
        String isbn,
        String titel,
        String autor,
        int erscheinungsjahr,
        Genre genre,
        boolean verfuegbar) {
}
