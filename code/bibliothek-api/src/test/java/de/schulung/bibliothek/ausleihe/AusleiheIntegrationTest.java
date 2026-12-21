package de.schulung.bibliothek.ausleihe;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Lektion 16 – Integrationstest: komplette Anwendung inkl. H2-Datenbank, Aufruf über HTTP-Schicht.
 * Seed-Daten: Buch "Spring in Action" ist frei, "Clean Code" ist an anna verliehen.
 */
@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
class AusleiheIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void ausleihenUndZurueckgeben() throws Exception {
        long buchId = buchIdVon("Spring in Action");

        String antwort = mockMvc.perform(post("/api/ausleihen")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"buchId\":" + buchId + ",\"mitglied\":\"carla\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.buchTitel").value("Spring in Action"))
                .andReturn().getResponse().getContentAsString();
        long ausleiheId = Long.parseLong(antwort.replaceAll(".*\"id\":(\\d+).*", "$1"));

        // Buch ist jetzt nicht mehr verfügbar
        mockMvc.perform(get("/api/buecher/" + buchId))
                .andExpect(jsonPath("$.verfuegbar").value(false));

        // Zweites Ausleihen -> 409
        mockMvc.perform(post("/api/ausleihen")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"buchId\":" + buchId + ",\"mitglied\":\"dora\"}"))
                .andExpect(status().isConflict());

        mockMvc.perform(post("/api/ausleihen/" + ausleiheId + "/rueckgabe"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.zurueckgegebenAm").isNotEmpty());

        mockMvc.perform(get("/api/buecher/" + buchId))
                .andExpect(jsonPath("$.verfuegbar").value(true));
    }

    @Test
    void ueberfaelligeAusleihenWerdenGefunden() throws Exception {
        mockMvc.perform(get("/api/ausleihen/ueberfaellig"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].mitglied").value("ben"))
                .andExpect(jsonPath("$[0].ueberfaellig").value(true));
    }

    @Test
    void ausgeliehenesBuchKannNichtGeloeschtWerden() throws Exception {
        long buchId = buchIdVon("Clean Code");
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .delete("/api/buecher/" + buchId))
                .andExpect(status().isConflict());
    }

    private long buchIdVon(String titel) throws Exception {
        String json = mockMvc.perform(get("/api/buecher").param("titel", titel))
                .andReturn().getResponse().getContentAsString();
        return Long.parseLong(json.replaceAll("(?s).*?\"id\":(\\d+).*", "$1"));
    }
}
