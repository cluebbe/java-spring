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
