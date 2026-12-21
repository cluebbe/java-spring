package de.schulung.lektion02;

/**
 * Lektion 2, Aufgabe 1 – Primitive Datentypen vs. Objekte.
 */
public class Datentypen {

    public static void main(String[] args) {
        // Primitive Typen: speichern den Wert direkt
        byte b = 127;
        short s = 32_000;
        int i = 2_000_000_000;
        long l = 9_000_000_000L;      // L-Suffix nötig
        float f = 3.14f;              // f-Suffix nötig
        double d = 3.141592653589793;
        char c = 'J';
        boolean wahr = true;

        System.out.println("byte:    " + b + " (max " + Byte.MAX_VALUE + ")");
        System.out.println("short:   " + s);
        System.out.println("int:     " + i + " (max " + Integer.MAX_VALUE + ")");
        System.out.println("long:    " + l);
        System.out.println("float:   " + f);
        System.out.println("double:  " + d);
        System.out.println("char:    " + c);
        System.out.println("boolean: " + wahr);

        // Überlauf: int läuft "im Kreis"
        int max = Integer.MAX_VALUE;
        System.out.println("MAX_VALUE + 1 = " + (max + 1));

        // Ganzzahldivision vs. Gleitkommadivision
        System.out.println("7 / 2   = " + (7 / 2));
        System.out.println("7 / 2.0 = " + (7 / 2.0));

        // Wrapper-Klassen (Objekte) und Autoboxing
        Integer boxed = 127;
        Integer boxed2 = 127;
        Integer gross1 = 1000;
        Integer gross2 = 1000;
        System.out.println("127 == 127 (Integer):   " + (boxed == boxed2));   // true (Cache!)
        System.out.println("1000 == 1000 (Integer): " + (gross1 == gross2)); // false: Referenzvergleich
        System.out.println("1000 equals 1000:       " + gross1.equals(gross2));

        // Strings sind Objekte -> mit equals vergleichen
        String a = "Java";
        String a2 = new String("Java");
        System.out.println("a == a2:      " + (a == a2));
        System.out.println("a.equals(a2): " + a.equals(a2));

        // Typinferenz mit var (ab Java 10)
        var text = "var ist trotzdem statisch typisiert";
        System.out.println(text + " -> " + ((Object) text).getClass().getSimpleName());
    }
}
