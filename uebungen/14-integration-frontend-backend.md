# Lektion 14 – Integration von Frontend und Backend

**Tag 4 · Vormittag · ca. 45 Minuten Übungszeit**

> **Im Kurs:** Aufgabe 1 (Nr. 1–3), Aufgabe 2 (Nr. 1–4)
>
> **Optional, zum Nacharbeiten:** Aufgabe 1 (Nr. 4–5), Aufgabe 2 (Nr. 5), Aufgabe 3 und 4 (Live-Demo der Kursleitung)

## Lernziele

- Sie rufen die REST-API aus dem Browser mit `fetch` auf (GET, POST, DELETE).
- Sie stellen Daten dar und reagieren auf Benutzerinteraktion.
- Sie behandeln Fehlerantworten (`ProblemDetail`) sauber.
- Sie übertragen die Logik in eine Komponente (React, Angular oder Vue).

## Vorbereitung

Legen Sie die Dateien unter `src/main/resources/static/` des Spring-Projekts ab. Spring Boot liefert sie automatisch aus (<http://localhost:8080/index.html>). Frontend und API haben damit denselben Origin, und es gibt **keine CORS-Probleme**.

---

## Aufgabe 1 – Bücherliste laden (GET)

1. Übernehmen Sie [`index.html`](../code/bibliothek-api/src/main/resources/static/index.html) (Tabelle, Suche und Formular sind schon enthalten) und [`style.css`](../code/bibliothek-api/src/main/resources/static/style.css). Die `app.js` schreiben Sie selbst.
2. In `app.js`: Eine Hilfsfunktion `async function api(pfad, optionen)` ruft `fetch` auf, wirft bei `!response.ok` einen `Error` mit `detail` aus dem ProblemDetail und liefert bei 204 `null`.
3. `ladeBuecher()` ruft `GET /api/buecher?page=…&size=5&sort=titel,asc` auf und füllt die Tabelle. Ein Status-Badge zeigt „verfügbar“ oder „ausgeliehen“.
4. Blättern mit „zurück“/„weiter“ (Buttons deaktivieren, wenn nichts mehr kommt). Seiteninfo: „Seite 1 von 2 (10 Bücher)“.
5. Suchfeld für den Titel.

## Aufgabe 2 – Anlegen und Löschen (POST, DELETE)

1. Formular „Neues Buch“ (`#neues-buch`). Lesen Sie die Werte mit `Object.fromEntries(new FormData(form))` und denken Sie an `Number(...)` für das Jahr.
2. `POST /api/buecher` mit JSON-Body und Header `Content-Type: application/json`.
3. Erfolg: Meldung „… angelegt (ID x)“, Formular leeren, Liste neu laden.
4. Fehler (400/409): Fehlermeldung **inklusive Feldfehlern** anzeigen.
5. Je Zeile ein „Löschen“-Button → `DELETE /api/buecher/{id}`. Was zeigt die Oberfläche bei einem ausgeliehenen Buch?

## Aufgabe 3 – Ausleihen und Live-Update · optional

1. Button „Ausleihen“ (deaktiviert, wenn nicht verfügbar) → Name abfragen → `POST /api/ausleihen`.
2. Verbinden Sie sich mit `/ws/ereignisse` (Lektion 12). Zeigen Sie Ereignisse in einer Liste und laden Sie die Tabelle bei jedem Ereignis neu.
3. Testen Sie mit zwei Browserfenstern: Eine Ausleihe in Fenster A aktualisiert Fenster B.

## Aufgabe 4 – Komponentenlogik mit einem Framework · optional

Wählen Sie **ein** Framework (React empfohlen) und bauen Sie eine Komponente `BuchListe`:

- State: `buecher`, `fehler`
- beim ersten Rendern laden (`useEffect` / `ngOnInit` / `onMounted`)
- Liste rendern, Löschen-Button, Fehleranzeige

React-Projekt mit Vite:

```bash
npm create vite@latest bibliothek-ui -- --template react
cd bibliothek-ui && npm install
```

In `vite.config.js` einen Proxy auf das Backend setzen, sonst gibt es CORS-Fehler:

```js
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:8080' } },
});
```

## Bonus

Statt Proxy: Erlauben Sie CORS im Backend für `http://localhost:5173`. Welche Möglichkeiten gibt es (`@CrossOrigin`, globale `WebMvcConfigurer`-Konfiguration)?

---

# Lösungen

Code: [`static/index.html`](../code/bibliothek-api/src/main/resources/static/index.html), [`static/app.js`](../code/bibliothek-api/src/main/resources/static/app.js), React: [`frontend-basics/react/BuchListe.jsx`](../code/frontend-basics/react/BuchListe.jsx)

### Lösung Aufgabe 1

```js
async function api(pfad, optionen = {}) {
    const antwort = await fetch('/api' + pfad, {
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        ...optionen,
    });
    if (antwort.status === 204) return null;
    const daten = await antwort.json();
    if (!antwort.ok) {
        const felder = daten.felder
            ? ' – ' + Object.entries(daten.felder).map(([f, m]) => `${f}: ${m}`).join(', ')
            : '';
        throw new Error((daten.detail || daten.title || antwort.statusText) + felder);
    }
    return daten;
}

async function ladeBuecher() {
    const parameter = new URLSearchParams({ page: seite, size: 5, sort: 'titel,asc' });
    if (suchtext) parameter.set('titel', suchtext);
    const ergebnis = await api('/buecher?' + parameter);
    zeigeBuecher(ergebnis.content);
    const { number, totalPages, totalElements } = ergebnis.page;
    ...
}
```

### Lösung Aufgabe 2

```js
async function buchAnlegen(event) {
    event.preventDefault();
    const daten = Object.fromEntries(new FormData(event.target));
    daten.erscheinungsjahr = Number(daten.erscheinungsjahr);
    try {
        const neu = await api('/buecher', { method: 'POST', body: JSON.stringify(daten) });
        meldung(`"${neu.titel}" angelegt (ID ${neu.id})`);
        event.target.reset();
        await ladeBuecher();
    } catch (e) {
        meldung(e.message, true);
    }
}
```

Beim Löschen eines ausgeliehenen Buches antwortet der Server mit **409**. Die Oberfläche zeigt dann: „Buch 1 ist ausgeliehen und kann nicht gelöscht werden“.

### Lösung Aufgabe 3

```js
function verbindeEreignisse() {
    const ws = new WebSocket(`ws://${location.host}/ws/ereignisse`);
    ws.addEventListener('message', (e) => {
        const ereignis = JSON.parse(e.data);
        // ... in Liste einfügen
        ladeBuecher();
    });
    ws.addEventListener('close', () => setTimeout(verbindeEreignisse, 3000));   // Reconnect
}
```

### Lösung Aufgabe 4 (React)

```jsx
export default function BuchListe() {
  const [buecher, setBuecher] = useState([]);
  const [fehler, setFehler] = useState(null);

  useEffect(() => {
    fetch('/api/buecher?size=50&sort=titel')
      .then((r) => r.json())
      .then((d) => setBuecher(d.content))
      .catch((e) => setFehler(e.message));
  }, []);

  async function loeschen(id) {
    const r = await fetch(`/api/buecher/${id}`, { method: 'DELETE' });
    if (r.status === 204) setBuecher((alt) => alt.filter((b) => b.id !== id));
    else setFehler((await r.json()).detail);
  }

  return (
    <ul>
      {fehler && <li role="alert">{fehler}</li>}
      {buecher.map((b) => (
        <li key={b.id}>{b.titel} <button onClick={() => loeschen(b.id)}>Löschen</button></li>
      ))}
    </ul>
  );
}
```

### Lösung Bonus

```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:5173")
                .allowedMethods("GET", "POST", "PUT", "DELETE");
    }
}
```

Oder pro Controller mit `@CrossOrigin(origins = "http://localhost:5173")`.
