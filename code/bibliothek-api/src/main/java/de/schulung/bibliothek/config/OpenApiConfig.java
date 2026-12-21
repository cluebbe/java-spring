package de.schulung.bibliothek.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Lektion 11 – Metadaten für die OpenAPI-Beschreibung.
 *   Swagger UI:  http://localhost:8080/swagger-ui.html
 *   JSON:        http://localhost:8080/v3/api-docs
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI bibliothekOpenApi() {
        return new OpenAPI().info(new Info()
                .title("Bibliothek API")
                .version("1.0")
                .description("Schulungsprojekt Java/Spring Fullstack")
                .contact(new Contact().name("Schulungsteam")));
    }
}
