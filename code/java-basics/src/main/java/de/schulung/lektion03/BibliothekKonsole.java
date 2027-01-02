package de.schulung.lektion03;

import java.util.Scanner;

/**
 * Lektion 3, Mini-Projekt – konsolenbasierte Bibliothek.
 * Bewusst noch ohne Collections (kommt in Lektion 5): einfaches Array.
 */
public class BibliothekKonsole {

    private static final int MAX_MEDIEN = 100;

    private final Medium[] medien = new Medium[MAX_MEDIEN];
    private int anzahl = 0;

    public boolean hinzufuegen(String titel) {
        if (anzahl >= MAX_MEDIEN || titel == null || titel.isBlank()) {
            return false;
        }
        medien[anzahl++] = new Medium(titel.trim());
        return true;
    }

    public Medium finde(int id) {
        for (int i = 0; i < anzahl; i++) {
            if (medien[i].getId() == id) {
                return medien[i];
            }
        }
        return null;
    }

    public void auflisten() {
        if (anzahl == 0) {
            System.out.println("(keine Medien vorhanden)");
            return;
        }
        for (int i = 0; i < anzahl; i++) {
            System.out.println(medien[i]);
        }
    }

    /** Bonus: Teilstring im Titel suchen, Groß-/Kleinschreibung egal. */
    public int suchen(String suchtext) {
        String gesucht = suchtext.trim().toLowerCase();
        int treffer = 0;
        for (int i = 0; i < anzahl; i++) {
            if (medien[i].getTitel().toLowerCase().contains(gesucht)) {
                System.out.println(medien[i]);
                treffer++;
            }
        }
        if (treffer == 0) {
            System.out.println("(keine Treffer)");
        }
        return treffer;
    }

    public static void main(String[] args) {
        BibliothekKonsole bib = new BibliothekKonsole();
        bib.hinzufuegen("Clean Code");
        bib.hinzufuegen("Effective Java");

        try (Scanner scanner = new Scanner(System.in)) {
            boolean laeuft = true;
            while (laeuft) {
                System.out.println();
                System.out.println("1) Auflisten  2) Hinzufügen  3) Ausleihen  4) Zurückgeben  5) Suchen  0) Ende");
                System.out.print("> ");
                String eingabe = scanner.nextLine().trim();

                switch (eingabe) {
                    case "1" -> bib.auflisten();
                    case "2" -> {
                        System.out.print("Titel: ");
                        boolean ok = bib.hinzufuegen(scanner.nextLine());
                        System.out.println(ok ? "Hinzugefügt." : "Konnte nicht hinzugefügt werden.");
                    }
                    case "3", "4" -> {
                        System.out.print("ID: ");
                        Medium m = bib.finde(leseZahl(scanner));
                        if (m == null) {
                            System.out.println("Unbekannte ID.");
                        } else if (eingabe.equals("3")) {
                            System.out.println(m.ausleihen() ? "Ausgeliehen: " + m.getTitel() : "Bereits ausgeliehen!");
                        } else {
                            System.out.println(m.zurueckgeben() ? "Zurückgegeben: " + m.getTitel() : "War nicht ausgeliehen!");
                        }
                    }
                    case "5" -> {
                        System.out.print("Suchtext: ");
                        bib.suchen(scanner.nextLine());
                    }
                    case "0" -> laeuft = false;
                    default -> System.out.println("Unbekannte Auswahl: " + eingabe);
                }
            }
        }
        System.out.println("Auf Wiedersehen!");
    }

    private static int leseZahl(Scanner scanner) {
        try {
            return Integer.parseInt(scanner.nextLine().trim());
        } catch (NumberFormatException e) {
            return -1;
        }
    }
}
