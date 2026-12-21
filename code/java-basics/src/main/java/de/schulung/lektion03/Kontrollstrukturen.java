package de.schulung.lektion03;

/**
 * Lektion 3, Aufgabe 2 – if/else, switch, Schleifen.
 */
public class Kontrollstrukturen {

    static String bewerte(int punkte) {
        if (punkte < 0 || punkte > 100) {
            return "ungültig";
        } else if (punkte >= 90) {
            return "sehr gut";
        } else if (punkte >= 75) {
            return "gut";
        } else if (punkte >= 50) {
            return "bestanden";
        } else {
            return "nicht bestanden";
        }
    }

    /** Switch-Ausdruck (ab Java 14). */
    static String wochentag(int tag) {
        return switch (tag) {
            case 1, 2, 3, 4, 5 -> "Werktag";
            case 6, 7 -> "Wochenende";
            default -> throw new IllegalArgumentException("Kein Wochentag: " + tag);
        };
    }

    static String fizzBuzz(int n) {
        if (n % 15 == 0) {
            return "FizzBuzz";
        }
        if (n % 3 == 0) {
            return "Fizz";
        }
        if (n % 5 == 0) {
            return "Buzz";
        }
        return String.valueOf(n);
    }

    static boolean istPrimzahl(int n) {
        if (n < 2) {
            return false;
        }
        for (int teiler = 2; teiler * teiler <= n; teiler++) {
            if (n % teiler == 0) {
                return false;
            }
        }
        return true;
    }

    public static void main(String[] args) {
        for (int p : new int[]{95, 80, 50, 12, 120}) {
            System.out.println(p + " Punkte -> " + bewerte(p));
        }

        System.out.println("Tag 6 ist " + wochentag(6));

        // klassische for-Schleife
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= 15; i++) {
            sb.append(fizzBuzz(i)).append(i < 15 ? ", " : "");
        }
        System.out.println(sb);

        // while-Schleife: Primzahlen bis 50
        int zahl = 2;
        System.out.print("Primzahlen bis 50: ");
        while (zahl <= 50) {
            if (istPrimzahl(zahl)) {
                System.out.print(zahl + " ");
            }
            zahl++;
        }
        System.out.println();

        // do-while: läuft mindestens einmal
        int countdown = 3;
        do {
            System.out.println("Countdown " + countdown);
            countdown--;
        } while (countdown > 0);
    }
}
