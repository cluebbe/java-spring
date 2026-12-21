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

### Lösung Aufgabe 1

1. REST: einmalige Aktion mit Antwort
2. WebSocket: bidirektional, niedrige Latenz
3. WebSocket oder SSE: Der Server schiebt, der Client hört nur zu. SSE genügt.
4. REST: Abfrage mit Caching und Statuscodes
5. WebSocket: bidirektional, viele kleine Nachrichten

### Lösung Aufgabe 2

```java
public abstract class BroadcastHandler extends TextWebSocketHandler {

    private final Set<WebSocketSession> sessions = ConcurrentHashMap.newKeySet();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        sessions.add(new ConcurrentWebSocketSessionDecorator(session, 5_000, 64 * 1024));
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        sessions.removeIf(s -> s.getId().equals(session.getId()));
    }

    public void anAlleSenden(String text) {
        TextMessage nachricht = new TextMessage(text);
        for (WebSocketSession s : sessions) {
            if (!s.isOpen()) continue;
            try {
                s.sendMessage(nachricht);
            } catch (IOException e) {
                log.warn("Senden an {} fehlgeschlagen: {}", s.getId(), e.getMessage());
            }
        }
    }
}
```

```java
@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {
    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(chatHandler, "/ws/chat").setAllowedOrigins("*");
        registry.addHandler(ereignisHandler, "/ws/ereignisse").setAllowedOrigins("*");
    }
}
```

> `setAllowedOrigins("*")` ist für die Schulung bequem. In Produktion tragen Sie hier nur die eigenen Origins ein.

### Lösung Aufgabe 3

```java
@Service
public class BenachrichtigungService {
    public void senden(String typ, String text) {
        String json = "{\"typ\":\"%s\",\"text\":\"%s\",\"zeit\":\"%s\"}"
                .formatted(escape(typ), escape(text), Instant.now());
        handler.anAlleSenden(json);
    }
}
```

(Im Projekt wird das JSON zur Veranschaulichung von Hand gebaut. Alternativ kann man ein Record mit dem `JsonMapper` von Jackson serialisieren.)

### Lösung Bonus

- `WebSocketSession.sendMessage` ist **nicht** thread-sicher. Der Decorator puffert und serialisiert parallele Sends.
- STOMP bietet Topics und Abos, Benutzer-Queues, Integration mit Spring Security und externe Broker. Es lohnt sich ab mehreren Kanälen oder bei Nachrichten an einzelne Benutzer.
- Jede Instanz kennt nur **ihre** Sessions. Für mehrere Instanzen braucht es einen gemeinsamen Message-Broker (z. B. RabbitMQ, Redis Pub/Sub), der Ereignisse an alle Instanzen verteilt.
