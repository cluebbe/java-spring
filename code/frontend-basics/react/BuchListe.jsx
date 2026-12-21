// Lektion 14 – dieselbe Logik wie app.js als React-Komponente (Vergleich/Ausblick).
// Projekt anlegen z.B. mit:  npm create vite@latest bibliothek-ui -- --template react
// und in vite.config.js einen Proxy setzen:  server: { proxy: { '/api': 'http://localhost:8080' } }
import { useEffect, useState } from 'react';

export default function BuchListe() {
  const [buecher, setBuecher] = useState([]);
  const [fehler, setFehler] = useState(null);

  async function laden() {
    try {
      const antwort = await fetch('/api/buecher?size=50&sort=titel');
      if (!antwort.ok) throw new Error('HTTP ' + antwort.status);
      const daten = await antwort.json();
      setBuecher(daten.content);
    } catch (e) {
      setFehler(e.message);
    }
  }

  async function loeschen(id) {
    const antwort = await fetch(`/api/buecher/${id}`, { method: 'DELETE' });
    if (antwort.status === 204) {
      setBuecher((alt) => alt.filter((b) => b.id !== id));   // State unveränderlich aktualisieren
    } else {
      const problem = await antwort.json();
      setFehler(problem.detail);
    }
  }

  useEffect(() => { laden(); }, []);   // [] = nur einmal nach dem ersten Rendern

  return (
    <section>
      <h2>Bestand ({buecher.length})</h2>
      {fehler && <p role="alert">{fehler}</p>}
      <ul>
        {buecher.map((b) => (
          <li key={b.id}>
            {b.titel} – {b.autor} {b.verfuegbar ? '✔' : '(ausgeliehen)'}
            <button onClick={() => loeschen(b.id)}>Löschen</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
