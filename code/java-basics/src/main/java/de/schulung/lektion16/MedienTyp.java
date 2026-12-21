package de.schulung.lektion16;

/**
 * Lektion 16 – Lösung: Magic Strings und Magic Numbers werden zu einem sprechenden Enum.
 */
public enum MedienTyp {

    BUCH("B", 0.50),
    DVD("D", 1.00),
    E_BOOK("E", 0.00);

    private final String kuerzel;
    private final double gebuehrProTag;

    MedienTyp(String kuerzel, double gebuehrProTag) {
        this.kuerzel = kuerzel;
        this.gebuehrProTag = gebuehrProTag;
    }

    public double gebuehrProTag() {
        return gebuehrProTag;
    }

    public static MedienTyp vonKuerzel(String kuerzel) {
        for (MedienTyp typ : values()) {
            if (typ.kuerzel.equals(kuerzel)) {
                return typ;
            }
        }
        throw new IllegalArgumentException("Unbekannter Medientyp: " + kuerzel);
    }
}
