package de.schulung.lektion16;

/**
 * Lektion 16 – Lösung: statt eines Strings mit Semikolons ein typsicheres Record.
 */
public record Ausleihe(MedienTyp typ, int tageZuSpaet, boolean premiumMitglied) {

    /** Parst das Altformat "TYP;TAGE;PREMIUM" – nur noch an der Systemgrenze nötig. */
    public static Ausleihe parse(String zeile) {
        String[] teile = zeile.split(";");
        if (teile.length != 3) {
            throw new IllegalArgumentException("Ungültiges Format: " + zeile);
        }
        return new Ausleihe(
                MedienTyp.vonKuerzel(teile[0]),
                Integer.parseInt(teile[1]),
                Boolean.parseBoolean(teile[2]));
    }
}
