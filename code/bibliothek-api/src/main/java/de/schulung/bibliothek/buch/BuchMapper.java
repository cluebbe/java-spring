package de.schulung.bibliothek.buch;

/**
 * Lektion 10 – Umwandlung Entity <-> DTO an EINER Stelle.
 */
public final class BuchMapper {

    private BuchMapper() {
    }

    public static BuchDto toDto(Buch buch, boolean verfuegbar) {
        return new BuchDto(
                buch.getId(),
                buch.getIsbn(),
                buch.getTitel(),
                buch.getAutor(),
                buch.getErscheinungsjahr(),
                buch.getGenre(),
                verfuegbar);
    }

    public static Buch toEntity(BuchAnlegenRequest request) {
        return new Buch(
                request.isbn(),
                request.titel(),
                request.autor(),
                request.erscheinungsjahr(),
                request.genre());
    }

    public static void aktualisiere(Buch buch, BuchAnlegenRequest request) {
        buch.setTitel(request.titel());
        buch.setAutor(request.autor());
        buch.setErscheinungsjahr(request.erscheinungsjahr());
        buch.setGenre(request.genre());
    }
}
