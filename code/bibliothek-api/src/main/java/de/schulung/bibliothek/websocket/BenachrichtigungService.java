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
