package de.schulung.bibliothek.buch;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import de.schulung.bibliothek.fehler.NichtGefundenException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Lektion 16 – Web-Slice-Test: nur die MVC-Schicht wird gestartet, der Service ist ein Mock.
 */
@WebMvcTest(BuchController.class)
class BuchControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private BuchService buchService;

    @Test
    void liefertBuchAlsJson() throws Exception {
        when(buchService.finde(1L)).thenReturn(
                new BuchDto(1L, "978-0132350884", "Clean Code", "Robert C. Martin", 2008, Genre.IT, true));

        mockMvc.perform(get("/api/buecher/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.titel").value("Clean Code"))
                .andExpect(jsonPath("$.verfuegbar").value(true));
    }

    @Test
    void unbekanntesBuchErgibt404MitProblemDetail() throws Exception {
        when(buchService.finde(99L)).thenThrow(new NichtGefundenException("Buch 99 existiert nicht"));

        mockMvc.perform(get("/api/buecher/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("Buch 99 existiert nicht"));
    }

    @Test
    void anlegenLiefert201UndLocation() throws Exception {
        when(buchService.anlegen(any())).thenReturn(
                new BuchDto(11L, "978-1111111111", "Neu", "Autorin", 2027, Genre.ROMAN, true));

        mockMvc.perform(post("/api/buecher")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"isbn":"978-1111111111","titel":"Neu","autor":"Autorin",
                                 "erscheinungsjahr":2027,"genre":"ROMAN"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "http://localhost/api/buecher/11"));
    }

    @Test
    void ungueltigeEingabeErgibt400() throws Exception {
        mockMvc.perform(post("/api/buecher")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"isbn":"abc","titel":"","autor":"X","erscheinungsjahr":1200,"genre":"IT"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.felder.isbn").exists())
                .andExpect(jsonPath("$.felder.titel").exists())
                .andExpect(jsonPath("$.felder.erscheinungsjahr").exists());
    }
}
