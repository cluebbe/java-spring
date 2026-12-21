# Schulungsunterlagen: Java/Spring Fullstack – alles für den Praxisalltag

4-Tage-Schulung:
von den Java-Grundlagen über Spring, SQL und REST bis zum Frontend.

**Technikstand:** Java 21 (LTS), Spring Boot 4.2, Spring Data JPA, H2, springdoc-openapi 3.2,
JUnit 5/6 + Mockito, HTML/CSS/JavaScript (Ausblick TypeScript/React).

## Inhalt

```
praesentation/
  Java-Spring-Fullstack.pptx   Folien (107 Folien, ein Abschnitt pro Lektion, Sprechernotizen)
  generator/                   Quellcode der Folien (pptxgenjs) – npm install && npm run build
uebungen/
  01-…md bis 18-…md            Übungsaufgaben je Lektion, jeweils mit Lösungen
code/
  01-hello-maven/              Lektion 1: erstes Maven-Projekt
  java-basics/                 Lektion 2–5, 15, 16: reines Java (Maven)
  bibliothek-api/              Lektion 6–18: Spring-Boot-Anwendung (REST, JPA, WebSocket, Frontend, Tests)
  frontend-basics/             Lektion 13/14: HTML, CSS, JS, TypeScript, React-Komponente
  sql/                         Lektion 8: Übungsschema und SQL-Lösungen
```

## Ablaufplan

| Tag | Lektionen (Übungszeit in Minuten) | Übung gesamt |
|---|---|---|
| 1 | Vorab: Ziele & Erwartungen · 1 Einführung, IDE, Maven (30) · 2 Sprachmerkmale & Syntax (40) · 3 Variablen, Methoden, Kontrollstrukturen (60) · 4 Vererbung, Interfaces, abstrakte Klassen (60) | 190 |
| 2 | 5 Collections & Streams (60) · 6 Einführung Spring (45) · 7 Services & Komponenten (30) · 8 Datenbanken & SQL (60) | 195 |
| 3 | 9 Spring Data JPA (60) · 10 Architekturmuster & DTOs (60) · 11 HTTP, REST, OpenAPI (45) · 12 WebSockets (30) | 195 |
| 4 | 13 HTML, CSS, JS/TS (30) · 14 Frontend ↔ Backend (45) · 15 Debugging & Logging (30) · 16 Testing & Clean Code (60) · 17 Architektur & KI (15) · 18 Quiz, Abschlussbeispiel, Feedback (45) | 225 |

Jede Übungsdatei nennt am Anfang, was **im Kurs** bearbeitet wird und was **optional** zum Nacharbeiten bleibt.
Alle Aufgaben behalten ihre Lösungen.

Roter Faden ist eine **Bibliotheksverwaltung**: zuerst als Konsolenprogramm, dann als REST-API mit Datenbank,
Echtzeit-Ereignissen, Web-Oberfläche und Tests.

## Lösungsprojekt starten

```bash
cd code/bibliothek-api
mvn spring-boot:run          # oder: Hauptklasse BibliothekApplication in der IDE starten
mvn test                     # alle Tests
```

| URL | Inhalt |
|---|---|
| http://localhost:8080/ | Web-Oberfläche (Bestand, Ausleihen, Live-Ereignisse) |
| http://localhost:8080/chat.html | WebSocket-Chat |
| http://localhost:8080/swagger-ui.html | OpenAPI / Swagger UI |
| http://localhost:8080/h2-console | H2-Konsole (JDBC-URL `jdbc:h2:mem:bibliothek`, User `sa`) |
| http://localhost:8080/api/info | Bean-Scopes und Konfiguration (Lektion 7) |

Java-Grundlagen:

```bash
cd code/java-basics
mvn compile exec:java -Dexec.mainClass=de.schulung.lektion05.StreamsDemo   # Beispiel
mvn test                                                                    # Refactoring-Tests Lektion 16
```

## Hinweise

Die Icons in den Folien stammen aus [Font Awesome Free](https://fontawesome.com/license/free) (CC BY 4.0).
