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
