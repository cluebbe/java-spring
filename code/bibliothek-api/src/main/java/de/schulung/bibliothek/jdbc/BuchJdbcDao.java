package de.schulung.bibliothek.jdbc;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import javax.sql.DataSource;
import org.springframework.stereotype.Repository;

/**
 * Lektion 8 – "klassisches" JDBC: Verbindung holen, PreparedStatement, ResultSet auslesen.
 * Zum Vergleich mit Spring Data JPA (Lektion 9). Die DataSource stellt Spring Boot bereit.
 */
@Repository
public class BuchJdbcDao {

    private final DataSource dataSource;

    public BuchJdbcDao(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    /** SELECT mit Parameter – IMMER PreparedStatement verwenden (Schutz vor SQL-Injection). */
    public List<String> titelVonAutor(String autorTeil) {
        String sql = "SELECT titel FROM buch WHERE LOWER(autor) LIKE ? ORDER BY titel";
        List<String> titel = new ArrayList<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, "%" + autorTeil.toLowerCase() + "%");
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    titel.add(rs.getString("titel"));
                }
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Datenbankfehler bei titelVonAutor", e);
        }
        return titel;
    }

    /** GROUP BY: Anzahl Bücher je Genre. */
    public Map<String, Integer> anzahlJeGenre() {
        String sql = "SELECT genre, COUNT(*) AS anzahl FROM buch GROUP BY genre ORDER BY anzahl DESC, genre";
        Map<String, Integer> ergebnis = new LinkedHashMap<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                ergebnis.put(rs.getString("genre"), rs.getInt("anzahl"));
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Datenbankfehler bei anzahlJeGenre", e);
        }
        return ergebnis;
    }

    /** INNER JOIN: offene Ausleihen mit Buchtitel. */
    public List<Map<String, Object>> offeneAusleihenMitTitel() {
        String sql = """
                SELECT a.id, b.titel, a.mitglied, a.faellig_am
                FROM ausleihe a
                JOIN buch b ON b.id = a.buch_id
                WHERE a.zurueckgegeben_am IS NULL
                ORDER BY a.faellig_am
                """;
        List<Map<String, Object>> zeilen = new ArrayList<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                Map<String, Object> zeile = new LinkedHashMap<>();
                zeile.put("ausleiheId", rs.getLong("id"));
                zeile.put("titel", rs.getString("titel"));
                zeile.put("mitglied", rs.getString("mitglied"));
                zeile.put("faelligAm", rs.getDate("faellig_am").toLocalDate());
                zeilen.add(zeile);
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Datenbankfehler bei offeneAusleihenMitTitel", e);
        }
        return zeilen;
    }

    /** UPDATE: liefert die Anzahl geänderter Zeilen. */
    public int titelAendern(String isbn, String neuerTitel) {
        String sql = "UPDATE buch SET titel = ? WHERE isbn = ?";
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, neuerTitel);
            ps.setString(2, isbn);
            return ps.executeUpdate();
        } catch (SQLException e) {
            throw new IllegalStateException("Datenbankfehler bei titelAendern", e);
        }
    }
}
