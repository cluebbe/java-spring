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
