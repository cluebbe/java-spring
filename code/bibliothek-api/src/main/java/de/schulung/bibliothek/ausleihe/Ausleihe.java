package de.schulung.bibliothek.ausleihe;

import de.schulung.bibliothek.buch.Buch;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import java.time.LocalDate;

/**
 * Lektion 9/10 – Entität mit Beziehung: viele Ausleihen gehören zu einem Buch (Fremdschlüssel buch_id).
 * Enthält auch fachliches Verhalten (Rich Domain Model statt reiner Datencontainer).
 */
@Entity
public class Ausleihe {

    public static final int MAX_VERLAENGERUNGEN = 1;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "buch_id")
    private Buch buch;

    @Column(nullable = false, length = 50)
    private String mitglied;

    @Column(nullable = false)
    private LocalDate ausgeliehenAm;

    @Column(nullable = false)
    private LocalDate faelligAm;

    private LocalDate zurueckgegebenAm;

    @Column(nullable = false)
    private int verlaengerungen;

    protected Ausleihe() {
    }

    public Ausleihe(Buch buch, String mitglied, LocalDate ausgeliehenAm, LocalDate faelligAm) {
        this.buch = buch;
        this.mitglied = mitglied;
        this.ausgeliehenAm = ausgeliehenAm;
        this.faelligAm = faelligAm;
    }

    public boolean istOffen() {
        return zurueckgegebenAm == null;
    }

    public boolean istUeberfaellig(LocalDate heute) {
        return istOffen() && heute.isAfter(faelligAm);
    }

    public void zurueckgeben(LocalDate heute) {
        if (!istOffen()) {
            throw new IllegalStateException("Ausleihe " + id + " ist bereits zurückgegeben");
        }
        this.zurueckgegebenAm = heute;
    }

    public boolean kannVerlaengertWerden(LocalDate heute) {
        return istOffen() && !istUeberfaellig(heute) && verlaengerungen < MAX_VERLAENGERUNGEN;
    }

    public void verlaengern(int tage, LocalDate heute) {
        if (!kannVerlaengertWerden(heute)) {
            throw new IllegalStateException("Ausleihe " + id + " kann nicht verlängert werden");
        }
        this.faelligAm = faelligAm.plusDays(tage);
        this.verlaengerungen++;
    }

    public Long getId() {
        return id;
    }

    public Buch getBuch() {
        return buch;
    }

    public String getMitglied() {
        return mitglied;
    }

    public LocalDate getAusgeliehenAm() {
        return ausgeliehenAm;
    }

    public LocalDate getFaelligAm() {
        return faelligAm;
    }

    public LocalDate getZurueckgegebenAm() {
        return zurueckgegebenAm;
    }

    public int getVerlaengerungen() {
        return verlaengerungen;
    }
}
