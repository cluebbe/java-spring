package de.schulung.bibliothek.ausleihe;

import java.time.LocalDate;

public record AusleiheDto(
        Long id,
        Long buchId,
        String buchTitel,
        String mitglied,
        LocalDate ausgeliehenAm,
        LocalDate faelligAm,
        LocalDate zurueckgegebenAm,
        boolean ueberfaellig,
        int verlaengerungen) {

    public static AusleiheDto von(Ausleihe a, LocalDate heute) {
        return new AusleiheDto(
                a.getId(),
                a.getBuch().getId(),
                a.getBuch().getTitel(),
                a.getMitglied(),
                a.getAusgeliehenAm(),
                a.getFaelligAm(),
                a.getZurueckgegebenAm(),
                a.istUeberfaellig(heute),
                a.getVerlaengerungen());
    }
}
