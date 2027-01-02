# Lektion 6 – Einführung in das Spring Framework

**Tag 2 · Vormittag · ca. 45 Minuten Übungszeit**

> **Im Kurs:** Aufgabe 2 und 3
>
> **Optional, zum Nacharbeiten:** Aufgabe 1 (wird anhand der Folie gemeinsam besprochen)

## Lernziele

- Sie erklären Inversion of Control (IoC) und Dependency Injection (DI).
- Sie erzeugen ein Spring-Boot-Projekt mit dem Spring Initializr.
- Sie verstehen die Hauptklasse und `application.properties`.
- Sie bauen und testen Ihren ersten REST-Endpunkt.

---

## Aufgabe 1 – DI ohne Spring (Gedankenexperiment, 10 min) · optional

Gegeben ist:

```java
public class HelloController {
    private final GrussService service = new GrussService();   // (!)
    ...
}
```

- a) Welches Problem entsteht, wenn `GrussService` später eine Datenbank braucht oder im Test ersetzt werden soll?
- b) Schreiben Sie den Code so um, dass die Abhängigkeit **von außen** übergeben wird.
- c) Wer erzeugt in einer Spring-Anwendung die Objekte und setzt sie zusammen?

## Aufgabe 2 – Projekt mit dem Spring Initializr

Erzeugen Sie auf <https://start.spring.io> (oder in der IDE) ein Projekt:

| Einstellung | Wert |
|---|---|
| Project | Maven |
| Language | Java |
| Spring Boot | 4.2.x (aktuelle stabile Version) |
| Group / Artifact | `de.schulung` / `bibliothek-api` |
| Package name | `de.schulung.bibliothek` |
| Java | 25 |
| Dependencies | **Spring Web**, Spring Boot DevTools |

Entpacken und in der IDE öffnen. Starten Sie die Anwendung über die Hauptklasse und mit `./mvnw spring-boot:run`.

- a) Auf welchem Port läuft die Anwendung? Was liefert <http://localhost:8080>?
- b) Was bewirkt `@SpringBootApplication`?
- c) Ändern Sie den Port in `application.properties` auf 8081 und starten Sie neu.

## Aufgabe 3 – Erster REST-Endpunkt

1. Erstellen Sie eine Klasse `GrussService` (`@Service`) mit der Methode `String gruss(String name)` → `"Hallo <name>!"`.
2. Erstellen Sie einen `HelloController` (`@RestController`), der den Service per **Konstruktor-Injection** erhält.
3. Endpunkte:
   - `GET /hello` → `Hallo Welt!`
   - `GET /hello?name=Anna` → `Hallo Anna!` (`@RequestParam` mit Default)
   - `GET /hello/json/Anna` → `{"gruss":"Hallo Anna!","laenge":4}` (`@PathVariable`, Rückgabe `Map`)
4. Testen Sie im Browser **und** mit `curl`:

```bash
curl -i "http://localhost:8080/hello?name=Anna"
curl -i http://localhost:8080/hello/json/Anna
```

## Bonus

- Fügen Sie `management`-Endpunkte hinzu (Dependency *Spring Boot Actuator*) und rufen Sie `/actuator/health` auf.
- Setzen Sie `spring.main.banner-mode=off` oder legen Sie eine eigene `banner.txt` an.

---

# Lösungen

Code: [`code/bibliothek-api`](../code/bibliothek-api) → `BibliothekApplication.java`, Paket [`hello`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/hello)

<details>
<summary><strong>Lösung Aufgabe 1</strong></summary>

- a) Die Klasse ist **fest verdrahtet**: `HelloController` erzeugt seinen `GrussService` selbst.
  - **Test:** Man kann den Service nicht durch eine Attrappe (Mock) ersetzen. Jeder Test des Controllers läuft mit dem echten Service, später also auch mit der echten Datenbank.
  - **Änderungen:** Braucht `GrussService` später selbst Abhängigkeiten (z. B. eine `DataSource`), muss der Controller sie kennen und beim `new` übergeben. Jede Änderung am Service zieht Änderungen am Controller nach sich.
  - **Austausch:** Eine andere Implementierung (z. B. `EnglischerGrussService`) geht nur durch Ändern des Controller-Codes.
- b) Die Abhängigkeit kommt über den Konstruktor:
  ```java
  public class HelloController {
      private final GrussService service;

      public HelloController(GrussService service) {   // Abhängigkeit wird hineingereicht
          this.service = service;
      }
  }

  // ohne Spring: Wer den Controller braucht, setzt die Teile zusammen
  HelloController controller = new HelloController(new GrussService());

  // im Test: eine eigene Variante übergeben
  HelloController imTest = new HelloController(new GrussService() {
      @Override public String gruss(String name) { return "Test"; }
  });
  ```
- c) Der **Spring IoC-Container** (`ApplicationContext`). Er findet die Klassen per Component Scan (`@Service`, `@RestController` …), erzeugt die Beans und übergibt sie an die Konstruktoren. Die Kontrolle über das Erzeugen liegt nicht mehr beim Code, sondern beim Container: „Inversion of Control“.

</details>

<details>
<summary><strong>Lösung Aufgabe 2</strong></summary>

**Projekt anlegen:** Auf <https://start.spring.io> die Werte aus der Tabelle eintragen, *Generate* lädt eine ZIP-Datei herunter. Entpacken, in IntelliJ mit *File → Open* den Ordner (oder die `pom.xml`) öffnen, als Projekt öffnen. In Spring Boot 4 heißt die Abhängigkeit „Spring Web“ in der `pom.xml` `spring-boot-starter-webmvc`.

Der Initializr erzeugt die Hauptklasse:

```java
package de.schulung.bibliothek;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class BibliothekApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(BibliothekApiApplication.class, args);
    }
}
```

Die Musterlösung nennt die Klasse `BibliothekApplication` und hat zusätzlich `@ConfigurationPropertiesScan` (kommt in Lektion 7):

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/BibliothekApplication.java`:

```java
package de.schulung.bibliothek;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

/**
 * Lektion 6 – Einstiegspunkt der Anwendung.
 *
 * @SpringBootApplication = @Configuration + @EnableAutoConfiguration + @ComponentScan
 * (gescannt wird ab diesem Paket abwärts).
 */
@SpringBootApplication
@ConfigurationPropertiesScan
public class BibliothekApplication {

    public static void main(String[] args) {
        SpringApplication.run(BibliothekApplication.class, args);
    }
}
```

**Starten:**
- In IntelliJ: das grüne ▶ neben der `main`-Methode.
- Im Terminal, im Projektordner: `./mvnw spring-boot:run` (Windows: `mvnw.cmd spring-boot:run`). `mvnw` ist der **Maven Wrapper**: Er lädt beim ersten Aufruf die passende Maven-Version selbst herunter.
- Im Log erscheint am Ende: `Tomcat started on port 8080 (http)` und `Started BibliothekApiApplication in … seconds`.

- a) Port **8080** (Standard von Spring Boot, eingebetteter Tomcat). Unter <http://localhost:8080> gibt es noch keinen Endpunkt. Der Browser zeigt die „Whitelabel Error Page“ mit Status 404:
  ```
  Whitelabel Error Page
  This application has no explicit mapping for /error, so you are seeing this as a fallback.
  There was an unexpected error (type=Not Found, status=404).
  ```
  `curl` bekommt denselben Fehler als JSON: `{"timestamp":"…","status":404,"error":"Not Found","path":"/"}`.
- b) `@SpringBootApplication` fasst drei Annotationen zusammen:
  - `@SpringBootConfiguration`: Die Klasse ist eine Konfigurationsklasse und darf `@Bean`-Methoden haben.
  - `@EnableAutoConfiguration`: Spring Boot richtet alles ein, was es auf dem Klassenpfad findet, z. B. Tomcat und Jackson für „Spring Web“.
  - `@ComponentScan`: sucht `@Component`, `@Service`, `@RestController` … **ab dem Paket der Hauptklasse abwärts**. Klassen außerhalb von `de.schulung.bibliothek` werden nicht gefunden.
- c) In `src/main/resources/application.properties`:
  ```properties
  server.port=8081
  ```
  Nach dem Neustart steht im Log `Tomcat started on port 8081 (http)`, die Anwendung ist unter <http://localhost:8081> erreichbar. Für die weiteren Übungen den Port wieder auf 8080 stellen oder die Zeile löschen.

</details>

<details>
<summary><strong>Lösung Aufgabe 3</strong></summary>

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/hello/GrussService.java`:

```java
package de.schulung.bibliothek.hello;

import org.springframework.stereotype.Service;

/**
 * Lektion 6 – eine einfache Bean, die per Dependency Injection in den Controller kommt.
 */
@Service
public class GrussService {

    public String gruss(String name) {
        return "Hallo " + name + "!";
    }
}
```

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/hello/HelloController.java`:

```java
package de.schulung.bibliothek.hello;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Lektion 6 – der erste REST-Endpunkt.
 *
 *   GET http://localhost:8080/hello            -> "Hallo Welt!"
 *   GET http://localhost:8080/hello?name=Anna  -> "Hallo Anna!"
 *   GET http://localhost:8080/hello/json/Anna  -> {"gruss":"Hallo Anna!","laenge":4}
 */
@RestController
public class HelloController {

    private final GrussService grussService;

    // Konstruktor-Injection: Spring übergibt die Bean automatisch
    public HelloController(GrussService grussService) {
        this.grussService = grussService;
    }

    @GetMapping("/hello")
    public String hallo(@RequestParam(defaultValue = "Welt") String name) {
        return grussService.gruss(name);
    }

    @GetMapping("/hello/json/{name}")
    public Map<String, Object> halloJson(@PathVariable String name) {
        return Map.of("gruss", grussService.gruss(name), "laenge", name.length());
    }
}
```

- `@Service` und `@RestController` machen die Klassen zu Beans. Der Component Scan findet sie, weil sie unter `de.schulung.bibliothek` liegen.
- **Konstruktor-Injection:** Hat eine Klasse nur einen Konstruktor, nutzt Spring ihn automatisch, `@Autowired` ist nicht nötig. Das Feld kann `final` sein.
- `@RequestParam(defaultValue = "Welt")`: Fehlt `?name=…`, gilt „Welt“.
- `@PathVariable`: Der Wert kommt aus dem Pfad `{name}`.
- Die `Map` wandelt Jackson automatisch in JSON um (Content-Type `application/json`).

Test mit `curl -i` (`-i` zeigt die Header):

```
HTTP/1.1 200 
Content-Type: text/plain;charset=UTF-8
Content-Length: 11

Hallo Welt!
```

```
HTTP/1.1 200 
Content-Type: text/plain;charset=UTF-8
Content-Length: 11

Hallo Anna!
```

```
HTTP/1.1 200 
Content-Type: application/json
Content-Length: 34

{"laenge":4,"gruss":"Hallo Anna!"}
```

Die Reihenfolge der Felder im JSON kann abweichen, weil `Map.of` keine Reihenfolge festlegt. Für eine feste Reihenfolge eine `LinkedHashMap` oder ein Record verwenden. Im Browser erscheinen dieselben Texte, für das JSON zeigen Firefox und Chrome oft eine formatierte Ansicht.

</details>

<details>
<summary><strong>Lösung Bonus</strong></summary>

**Actuator:** in der `pom.xml` ergänzen, danach das Maven-Projekt neu laden und die Anwendung neu starten:

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>
```

```
HTTP/1.1 200 
Content-Type: application/vnd.spring-boot.actuator.v3+json
Transfer-Encoding: chunked

{"groups":["liveness","readiness"],"status":"UP"}
```

- Über HTTP ist standardmäßig nur `health` freigegeben. Weitere Endpunkte gibt man frei, z. B. `management.endpoints.web.exposure.include=health,info,metrics` in `application.properties`. In Produktion nur freigeben, was wirklich gebraucht wird, und absichern.
- `liveness` und `readiness` sind Gruppen für Container-Plattformen wie Kubernetes.

**Banner:** in `application.properties`

```properties
spring.main.banner-mode=off
```

Oder eine eigene Datei `src/main/resources/banner.txt` anlegen, ihr Inhalt erscheint beim Start statt des Spring-Logos:

```
  Bibliothek API
  Spring Boot ${spring-boot.version}
```

`${spring-boot.version}` ersetzt Spring Boot beim Start durch die Versionsnummer.

</details>
