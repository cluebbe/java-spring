# Lektion 12 – WebSockets und Echtzeitkommunikation

**Tag 3 · Spätnachmittag · ca. 30 Minuten Übungszeit**

> **Im Kurs:** Aufgabe 2 (`chat.html` übernehmen), Aufgabe 3 (Klassen übernehmen)
>
> **Optional, zum Nacharbeiten:** Aufgabe 1 (wird anhand der Folie besprochen), Bonus

## Lernziele

- Sie kennen die Unterschiede zwischen REST (Request/Response) und WebSockets (bidirektional, dauerhaft).
- Sie richten einen WebSocket-Endpunkt in Spring Boot ein.
- Sie verteilen Nachrichten an alle Clients (Broadcast) und testen das mit mehreren Browser-Tabs.

## Vorbereitung

Dependency `spring-boot-starter-websocket` hinzufügen.

---

## Aufgabe 1 – REST vs. WebSocket (10 min) · optional

Entscheiden Sie für jedes Szenario: REST, WebSocket oder Server-Sent Events (SSE)? Begründen Sie kurz.

1. Buch anlegen
2. Live-Chat zwischen Bibliotheksmitarbeitenden
3. Anzeige „Buch X wurde gerade ausgeliehen“ in allen offenen Browsern
4. Bücherliste beim Seitenaufruf laden
5. Gemeinsames Bearbeiten eines Dokuments in Echtzeit

## Aufgabe 2 – Chat-Endpunkt

1. Erstellen Sie eine abstrakte Klasse `BroadcastHandler extends TextWebSocketHandler`:
   - Sie merkt sich alle offenen `WebSocketSession`s in einem **thread-sicheren** Set.
   - `afterConnectionEstablished` / `afterConnectionClosed` pflegen das Set.
   - `anAlleSenden(String text)` schickt eine `TextMessage` an alle offenen Sessions.
2. `ChatWebSocketHandler extends BroadcastHandler` (`@Component`): Jede eingehende Nachricht wird mit Zeitstempel an **alle** verteilt (max. 500 Zeichen).
3. Registrieren Sie den Handler in einer `@Configuration @EnableWebSocket`-Klasse unter `/ws/chat`.
4. Übernehmen Sie [`chat.html`](../code/bibliothek-api/src/main/resources/static/chat.html) und [`style.css`](../code/bibliothek-api/src/main/resources/static/style.css) nach `src/main/resources/static/`. Zum Selbermachen: Bauen Sie `chat.html` mit der Browser-API `new WebSocket("ws://localhost:8080/ws/chat")`, einem Eingabefeld und einem Nachrichtenverlauf.
5. Öffnen Sie die Seite in **zwei** Tabs und chatten Sie.

## Aufgabe 3 – Server-Push bei Ausleihen

**Im Kurs (10 min):** Übernehmen Sie `EreignisWebSocketHandler` und `BenachrichtigungService` aus der [Musterlösung](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/websocket), registrieren Sie den Endpunkt und aktivieren Sie in der `AusleiheFacade` die in Lektion 10 auskommentierten Zeilen. Testen Sie dann mit Schritt 4.

1. Zweiter Endpunkt `/ws/ereignisse` mit `EreignisWebSocketHandler` (Clients hören nur zu).
2. `BenachrichtigungService.senden(typ, text)` verschickt JSON wie `{"typ":"AUSGELIEHEN","text":"Clean Code an anna","zeit":"..."}`.
3. Rufen Sie den Service in der `AusleiheFacade` bei Ausleihe, Rückgabe und Verlängerung auf.
4. Testen Sie: Browser-Konsole öffnen und eingeben:
   ```js
   const ws = new WebSocket('ws://localhost:8080/ws/ereignisse');
   ws.onmessage = e => console.log(JSON.parse(e.data));
   ```
   Lösen Sie dann per `curl` eine Ausleihe aus.

## Bonus

- Was passiert, wenn zwei Threads gleichzeitig an dieselbe Session senden? Wie hilft `ConcurrentWebSocketSessionDecorator`?
- Recherchieren Sie **STOMP** über WebSocket (`@MessageMapping`, `SimpMessagingTemplate`, Topics). Wann lohnt sich das gegenüber rohen WebSockets?
- Was passiert mit den Nachrichten, wenn die Anwendung auf **zwei** Server-Instanzen läuft?

---

# Lösungen

Code: Paket [`websocket`](../code/bibliothek-api/src/main/java/de/schulung/bibliothek/websocket), [`static/chat.html`](../code/bibliothek-api/src/main/resources/static/chat.html)

<details>
<summary><strong>Lösung Vorbereitung</strong></summary>

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-websocket</artifactId>
</dependency>
```

Danach das Maven-Projekt neu laden.

</details>

<details>
<summary><strong>Lösung Aufgabe 1</strong></summary>

| # | Szenario | Technik | Begründung |
|---|---|---|---|
| 1 | Buch anlegen | **REST** | Einmalige Aktion, der Client wartet auf **eine** Antwort mit Status-Code (201, 400, 409). |
| 2 | Live-Chat | **WebSocket** | Beide Seiten senden jederzeit, in beide Richtungen, mit wenig Verzögerung. |
| 3 | „Buch X wurde ausgeliehen“ in allen Browsern | **SSE** (oder WebSocket) | Nur der Server sendet, die Clients hören zu. SSE reicht dafür, läuft über normales HTTP und verbindet sich nach einem Abbruch selbst neu. Die Schulung nimmt WebSocket, weil der Chat es ohnehin braucht. |
| 4 | Bücherliste beim Seitenaufruf | **REST** | Eine Abfrage mit Antwort. HTTP-Caching, Status-Codes und Paging gibt es gratis. |
| 5 | Gemeinsames Bearbeiten | **WebSocket** | Viele kleine Änderungen in beide Richtungen, jede muss schnell bei allen ankommen. |

**Faustregel:** REST für Anfrage–Antwort. SSE, wenn nur der Server Neuigkeiten schickt. WebSocket, wenn beide Seiten laufend senden. Ein WebSocket ist eine dauerhafte Verbindung: Der Server muss für jeden Client eine offene Verbindung halten.

</details>

<details>
<summary><strong>Lösung Aufgabe 2</strong></summary>

1. Die gemeinsame Basis:

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/websocket/BroadcastHandler.java`:

```java
package de.schulung.bibliothek.websocket;

import java.io.IOException;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.ConcurrentWebSocketSessionDecorator;
import org.springframework.web.socket.handler.TextWebSocketHandler;

/**
 * Lektion 12 – gemeinsame Basis: merkt sich alle offenen Sitzungen und kann an alle senden.
 */
public abstract class BroadcastHandler extends TextWebSocketHandler {

    private final Logger log = LoggerFactory.getLogger(getClass());

    /** Thread-sicher, weil mehrere Clients gleichzeitig verbinden/trennen. */
    private final Set<WebSocketSession> sessions = ConcurrentHashMap.newKeySet();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        // Decorator sorgt dafür, dass parallele Sends auf dieselbe Session nicht kollidieren
        sessions.add(new ConcurrentWebSocketSessionDecorator(session, 5_000, 64 * 1024));
        log.info("WebSocket verbunden: {} (aktiv: {})", session.getId(), sessions.size());
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        sessions.removeIf(s -> s.getId().equals(session.getId()));
        log.info("WebSocket getrennt: {} ({})", session.getId(), status);
    }

    public void anAlleSenden(String text) {
        TextMessage nachricht = new TextMessage(text);
        for (WebSocketSession s : sessions) {
            if (!s.isOpen()) {
                continue;
            }
            try {
                s.sendMessage(nachricht);
            } catch (IOException e) {
                log.warn("Senden an {} fehlgeschlagen: {}", s.getId(), e.getMessage());
            }
        }
    }

    public int anzahlVerbindungen() {
        return sessions.size();
    }
}
```

   - `ConcurrentHashMap.newKeySet()` ist ein thread-sicheres Set. Tomcat ruft `afterConnectionEstablished` und `afterConnectionClosed` aus verschiedenen Threads auf, oft gleichzeitig. Ein normales `HashSet` kann dabei Einträge verlieren oder beim Durchlaufen eine `ConcurrentModificationException` werfen.
   - Im Set liegt ein `ConcurrentWebSocketSessionDecorator` um die Session (siehe Bonus). Deshalb vergleicht `afterConnectionClosed` über die ID, statt die Session selbst zu entfernen.
   - Fehler beim Senden an einen Client (z. B. Browser-Tab gerade geschlossen) werden geloggt und brechen die Schleife nicht ab.

2. Der Chat:

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/websocket/ChatWebSocketHandler.java`:

```java
package de.schulung.bibliothek.websocket;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

/**
 * Lektion 12 – einfacher Chat: jede eingehende Nachricht wird an alle verteilt (Broadcast).
 * Erwartetes Format vom Client: "Name: Text"
 */
@Component
public class ChatWebSocketHandler extends BroadcastHandler {

    private static final DateTimeFormatter ZEIT = DateTimeFormatter.ofPattern("HH:mm:ss");

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        String text = message.getPayload().trim();
        if (text.isEmpty()) {
            return;
        }
        if (text.length() > 500) {
            text = text.substring(0, 500);
        }
        anAlleSenden("[" + LocalTime.now().format(ZEIT) + "] " + text);
    }
}
```

   - `handleTextMessage` wird für jede eingehende Nachricht aufgerufen. Leere Nachrichten werden ignoriert, lange auf 500 Zeichen gekürzt.
   - Der Zeitstempel kommt vom Server, so haben alle Clients dieselbe Zeit.

3. Registrierung:

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/websocket/WebSocketConfig.java`:

```java
package de.schulung.bibliothek.websocket;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

/**
 * Lektion 12 – registriert die WebSocket-Endpunkte.
 *   ws://localhost:8080/ws/chat      Chat (jede Nachricht geht an alle)
 *   ws://localhost:8080/ws/ereignisse  Server-Push bei Ausleihen/Rückgaben
 */
@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final ChatWebSocketHandler chatHandler;
    private final EreignisWebSocketHandler ereignisHandler;

    public WebSocketConfig(ChatWebSocketHandler chatHandler, EreignisWebSocketHandler ereignisHandler) {
        this.chatHandler = chatHandler;
        this.ereignisHandler = ereignisHandler;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(chatHandler, "/ws/chat").setAllowedOrigins("*");
        registry.addHandler(ereignisHandler, "/ws/ereignisse").setAllowedOrigins("*");
    }
}
```

   - `EreignisWebSocketHandler` und `/ws/ereignisse` gehören zu Aufgabe 3. Für Aufgabe 2 reicht der Chat-Handler.
   - `setAllowedOrigins("*")` erlaubt Verbindungen von jeder Seite. Das ist für die Übung bequem, etwa wenn `chat.html` per Doppelklick geöffnet wird. In Produktion nur die eigenen Domains eintragen.

4. Die Seite:

`code/bibliothek-api/src/main/resources/static/chat.html`:

```html
<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Bibliothek – Chat</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
<header class="kopf">
    <h1>Bibliothek</h1>
    <nav>
        <a href="index.html">Bestand</a>
        <a href="chat.html" aria-current="page">Chat</a>
        <a href="swagger-ui.html">API-Doku</a>
    </nav>
</header>

<main class="karte chat">
    <h2>Chat (WebSocket-Demo)</h2>
    <p id="status">Verbinde …</p>
    <div id="verlauf" class="verlauf" aria-live="polite"></div>
    <form id="formular" class="suche">
        <input id="name" placeholder="Name" size="10" required>
        <input id="text" placeholder="Nachricht" style="flex:1" required>
        <button type="submit">Senden</button>
    </form>
</main>

<script>
    // Lektion 12 – Chat mit der nativen WebSocket-API des Browsers
    const protokoll = location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${protokoll}://${location.host}/ws/chat`);
    const status = document.querySelector('#status');
    const verlauf = document.querySelector('#verlauf');

    ws.onopen = () => (status.textContent = 'Verbunden ✔ – öffnen Sie die Seite in einem zweiten Tab!');
    ws.onclose = () => (status.textContent = 'Verbindung getrennt');
    ws.onmessage = (event) => {
        const p = document.createElement('p');
        p.textContent = event.data;
        verlauf.append(p);
        verlauf.scrollTop = verlauf.scrollHeight;
    };

    document.querySelector('#formular').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.querySelector('#name').value.trim();
        const text = document.querySelector('#text');
        ws.send(`${name}: ${text.value}`);
        text.value = '';
        text.focus();
    });
</script>
</body>
</html>
```

   - `new WebSocket(…)` baut die Verbindung auf. `onopen`, `onmessage` und `onclose` reagieren auf Verbindung, Nachricht und Trennung.
   - `ws.send(text)` schickt eine Nachricht. Die Seite sendet das Format „Name: Text“, das der Server unverändert verteilt.
   - Die Seite liegt unter `src/main/resources/static/` und ist damit unter <http://localhost:8080/chat.html> erreichbar. Das Aussehen kommt aus [`style.css`](../code/bibliothek-api/src/main/resources/static/style.css).

5. Zwei Tabs mit <http://localhost:8080/chat.html> öffnen. Eine Nachricht aus Tab 1 erscheint in **beiden** Tabs, auch beim Absender, weil der Server an alle schickt:
   ```
   Tab 1 empfängt: [17:59:02] Anna: Hallo zusammen!
   Tab 2 empfängt: [17:59:02] Anna: Hallo zusammen!
   Tab 2 empfängt: [17:59:03] Ben: Hallo Anna
   Tab 1 empfängt: [17:59:03] Ben: Hallo Anna
   ```
   Im Log der Anwendung:
   ```
   WebSocket verbunden: a6e75fdc-36e0-454f-a854-8111e7490b7a (aktiv: 1)
   WebSocket verbunden: 6bd946f3-ff98-4916-bf17-aa24c55d8452 (aktiv: 2)
   WebSocket getrennt: 6bd946f3-ff98-4916-bf17-aa24c55d8452 (CloseStatus[code=1006, reason=null])
   ```
   Der Code nennt den Grund der Trennung: 1000 = normal geschlossen (`ws.close()`), 1001 („going away“) = Seite verlassen oder Tab geschlossen, 1006 = Verbindung ohne Abmeldung abgebrochen, etwa wenn das Programm des Clients beendet wird.

</details>

<details>
<summary><strong>Lösung Aufgabe 3</strong></summary>

1. Der Handler für reine Server-Nachrichten. Er braucht keine eigene Logik, alles Nötige erbt er:

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/websocket/EreignisWebSocketHandler.java`:

```java
package de.schulung.bibliothek.websocket;

import org.springframework.stereotype.Component;

/**
 * Lektion 12 – reiner Server-Push-Kanal: Clients hören nur zu.
 */
@Component
public class EreignisWebSocketHandler extends BroadcastHandler {
}
```

   Registriert wird er in `WebSocketConfig` unter `/ws/ereignisse` (siehe Aufgabe 2).

2. Der Service:

`code/bibliothek-api/src/main/java/de/schulung/bibliothek/websocket/BenachrichtigungService.java`:

```java
package de.schulung.bibliothek.websocket;

import java.time.Instant;
import org.springframework.stereotype.Service;

/**
 * Lektion 12 – fachliche Ereignisse als JSON an alle verbundenen Browser schicken.
 */
@Service
public class BenachrichtigungService {

    private final EreignisWebSocketHandler handler;

    public BenachrichtigungService(EreignisWebSocketHandler handler) {
        this.handler = handler;
    }

    public void senden(String typ, String text) {
        String json = "{\"typ\":\"%s\",\"text\":\"%s\",\"zeit\":\"%s\"}"
                .formatted(escape(typ), escape(text), Instant.now());
        handler.anAlleSenden(json);
    }

    private static String escape(String s) {
        return s.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
```

   - Das JSON entsteht hier von Hand mit `formatted`. `escape` maskiert `\` und `"`, sonst würde ein Titel mit Anführungszeichen das JSON zerstören. In größeren Projekten übernimmt das Jackson: `objectMapper.writeValueAsString(new Ereignis(typ, text, Instant.now()))`.
   - `Instant.now()` liefert UTC, zu erkennen am `Z` am Ende.

3. In der `AusleiheFacade` (vollständig in Lektion 10, Aufgabe 3) die auskommentierten Zeilen wieder aktivieren:
   ```java
   benachrichtigung.senden("AUSGELIEHEN", buch.getTitel() + " an " + request.mitglied());     // in ausleihen
   benachrichtigung.senden("ZURUECKGEGEBEN", ausleihe.getBuch().getTitel());                 // in zurueckgeben
   benachrichtigung.senden("VERLAENGERT", ausleihe.getBuch().getTitel() + " bis " + ausleihe.getFaelligAm());  // in verlaengern
   ```
   Die Facade ist der richtige Ort: Sie kennt den ganzen Anwendungsfall. Der `AusleiheService` bleibt frei von WebSocket-Code.

4. Test. In der Browser-Konsole (F12 → *Console*, auf einer beliebigen Seite von `localhost:8080`):
   ```js
   const ws = new WebSocket('ws://localhost:8080/ws/ereignisse');
   ws.onmessage = e => console.log(JSON.parse(e.data));
   ```
   Dann im Terminal:
   ```bash
   curl -i -X POST localhost:8080/api/ausleihen -H "Content-Type: application/json" \
        -d '{"buchId":3,"mitglied":"carla"}'
   curl -i -X POST localhost:8080/api/ausleihen/4/rueckgabe
   ```
   In der Konsole erscheinen die Ereignisse als Objekte:
   ```
   {typ: 'AUSGELIEHEN', text: 'Spring in Action an carla', zeit: '2027-01-02T16:59:03.530135Z'}
   {typ: 'ZURUECKGEGEBEN', text: 'Spring in Action', zeit: '2027-01-02T16:59:04.064119Z'}
   ```
   Die ID der Ausleihe (hier 4) steht in der Antwort auf den ersten `curl`.

</details>

<details>
<summary><strong>Lösung Bonus</strong></summary>

**Zwei Threads senden gleichzeitig an dieselbe Session:** `WebSocketSession.sendMessage` ist **nicht** thread-sicher. Senden zwei Threads gleichzeitig, etwa zwei Ausleihen in zwei HTTP-Anfragen, wirft die Session eine `IllegalStateException` („The remote endpoint was in state [TEXT_PARTIAL_WRITING]“), oder die Nachrichten vermischen sich.

`ConcurrentWebSocketSessionDecorator(session, 5_000, 64 * 1024)` umhüllt die Session:
- Nur ein Thread sendet zur Zeit. Kommt ein zweiter dazu, legt der Decorator die Nachricht in einen Puffer, und der erste Thread schickt sie mit.
- `5_000`: Dauert ein Senden länger als 5 Sekunden, etwa weil der Client hängt, wird die Session geschlossen.
- `64 * 1024`: Wächst der Puffer über 64 KB, wird die Session ebenfalls geschlossen. So kann ein langsamer Client den Server nicht mit Speicher überlaufen lassen.

**STOMP:** STOMP ist ein Nachrichtenprotokoll auf dem WebSocket. Statt roher Texte gibt es Ziele (Topics) wie `/topic/ereignisse`, die Clients abonnieren. Spring übernimmt das Verwalten der Sessions und das Verteilen. Beispiel:

```java
@Configuration
@EnableWebSocketMessageBroker
public class StompConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/stomp");
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        registry.enableSimpleBroker("/topic");                  // eingebauter Broker
        registry.setApplicationDestinationPrefixes("/app");     // Nachrichten an @MessageMapping
    }
}

@Controller
public class ChatStompController {

    @MessageMapping("/chat")            // Client sendet an /app/chat
    @SendTo("/topic/chat")              // Spring verteilt an alle Abonnenten
    public String chat(String text) {
        return text;
    }
}

// Server-Push von überall, z. B. im BenachrichtigungService:
messagingTemplate.convertAndSend("/topic/ereignisse", ereignis);   // SimpMessagingTemplate
```

Im Browser braucht man dafür eine STOMP-Bibliothek, etwa `@stomp/stompjs`.

**Wann lohnt sich STOMP?**
- mehrere Kanäle oder Themen, die Clients einzeln abonnieren
- Nachrichten an **einzelne** Benutzer (`convertAndSendToUser`), etwa „Ihr Buch ist überfällig“
- Anmeldung und Rechte mit Spring Security
- ein externer Broker (RabbitMQ, ActiveMQ) für mehrere Server, siehe nächste Frage

Für einen einzelnen Kanal wie in der Übung sind rohe WebSockets einfacher.

**Zwei Server-Instanzen:** Jede Instanz kennt nur **ihre eigenen** Sessions. Läuft die Ausleihe über Instanz A, bekommen nur die Browser die Nachricht, die mit A verbunden sind. Die Browser an Instanz B erfahren nichts. Abhilfe: ein gemeinsamer Nachrichtenkanal zwischen den Instanzen, etwa Redis Pub/Sub, RabbitMQ oder Kafka. Jede Instanz veröffentlicht ihre Ereignisse dort, empfängt die der anderen und verteilt sie an ihre eigenen Sessions. Mit STOMP geht das über `enableStompBrokerRelay` und einen externen Broker. Zusätzlich muss der Load Balancer WebSocket-Verbindungen durchreichen.

</details>
