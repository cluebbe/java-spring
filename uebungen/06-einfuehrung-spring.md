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

Code: [`code/bibliothek-api`](../code/bibliothek-api) → `BibliothekApplication.java`, Paket `hello`

### Lösung Aufgabe 1

- a) Die Klasse ist **fest verdrahtet**: Austausch (Mock, andere Implementierung) geht nur durch Ändern des Codes. Bekommt `GrussService` selbst Abhängigkeiten, muss der Controller sie alle kennen.
- b)
  ```java
  public class HelloController {
      private final GrussService service;
      public HelloController(GrussService service) {   // Abhängigkeit wird hineingereicht
          this.service = service;
      }
  }
  ```
- c) Der **Spring IoC-Container** (`ApplicationContext`). Er findet die Klassen per Component Scan, erzeugt die Beans und injiziert sie. Die Kontrolle über das Erzeugen ist „umgedreht“ (Inversion of Control).

### Lösung Aufgabe 2

- a) Port 8080. Unter `/` gibt es noch keinen Endpunkt → „Whitelabel Error Page“ (404).
- b) `@SpringBootApplication` = `@SpringBootConfiguration` + `@EnableAutoConfiguration` + `@ComponentScan` (ab dem Paket der Hauptklasse abwärts).
- c) `server.port=8081`

### Lösung Aufgabe 3

```java
@Service
public class GrussService {
    public String gruss(String name) {
        return "Hallo " + name + "!";
    }
}

@RestController
public class HelloController {

    private final GrussService grussService;

    public HelloController(GrussService grussService) {   // bei nur einem Konstruktor kein @Autowired nötig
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

Die `Map` wird automatisch von Jackson in JSON umgewandelt (Content-Type `application/json`).
