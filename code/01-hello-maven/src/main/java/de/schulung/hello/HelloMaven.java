package de.schulung.hello;

/**
 * Lektion 1 – Erstes Maven-Projekt.
 * Start: mvn compile exec:java  (oder in der IDE: Rechtsklick → Run)
 */
public class HelloMaven {

    public static void main(String[] args) {
        String javaVersion = System.getProperty("java.version");
        String user = System.getProperty("user.name");

        System.out.println("Hallo " + user + "!");
        System.out.println("Dieses Programm läuft auf Java " + javaVersion);
        System.out.println("Anzahl Programm-Argumente: " + args.length);
    }
}
