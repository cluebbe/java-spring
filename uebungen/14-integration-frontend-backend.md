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

Code: [`static/index.html`](../code/bibliothek-api/src/main/resources/static/index.html), [`static/app.js`](../code/bibliothek-api/src/main/resources/static/app.js), [`static/style.css`](../code/bibliothek-api/src/main/resources/static/style.css), [`frontend-basics/react/BuchListe.jsx`](../code/frontend-basics/react/BuchListe.jsx)

<details>
<summary><strong>Lösung Aufgabe 1</strong></summary>

Die Seite (übernommen, nicht selbst geschrieben):

`code/bibliothek-api/src/main/resources/static/index.html`:

```html
<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Bibliothek</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
<header class="kopf">
    <h1>Bibliothek</h1>
    <nav>
        <a href="index.html" aria-current="page">Bestand</a>
        <a href="chat.html">Chat</a>
        <a href="swagger-ui.html">API-Doku</a>
    </nav>
</header>

<main class="layout">
    <section class="karte" aria-labelledby="bestand-titel">
        <div class="zeile">
            <h2 id="bestand-titel">Bestand</h2>
            <form id="suche" class="suche">
                <input id="suchtext" type="search" placeholder="Titel suchen …" aria-label="Titel suchen">
                <button type="submit">Suchen</button>
            </form>
        </div>
        <table>
            <thead>
            <tr><th>Titel</th><th>Autor</th><th>Jahr</th><th>Genre</th><th>Status</th><th></th></tr>
            </thead>
            <tbody id="buecher"></tbody>
        </table>
        <div class="seiten">
            <button id="zurueck" type="button">« zurück</button>
            <span id="seiteninfo"></span>
            <button id="weiter" type="button">weiter »</button>
        </div>
    </section>

    <aside class="spalte">
        <section class="karte" aria-labelledby="neu-titel">
            <h2 id="neu-titel">Neues Buch</h2>
            <form id="neues-buch" class="formular">
                <label>ISBN <input name="isbn" required placeholder="978-…"></label>
                <label>Titel <input name="titel" required></label>
                <label>Autor <input name="autor" required></label>
                <label>Jahr <input name="erscheinungsjahr" type="number" required min="1450" max="2100"></label>
                <label>Genre
                    <select name="genre">
                        <option>IT</option><option>ROMAN</option><option>SACHBUCH</option>
                        <option>KRIMI</option><option>KINDERBUCH</option>
                    </select>
                </label>
                <button type="submit">Speichern</button>
            </form>
        </section>

        <section class="karte" aria-labelledby="ausleihen-titel">
            <h2 id="ausleihen-titel">Offene Ausleihen</h2>
            <ul id="ausleihen" class="ausleihen"></ul>
        </section>

        <section class="karte" aria-labelledby="live-titel">
            <h2 id="live-titel">Live-Ereignisse</h2>
            <ul id="ereignisse" class="ereignisse"></ul>
        </section>
    </aside>
</main>

<div id="meldung" class="meldung" role="status" hidden></div>

<script src="app.js"></script>
</body>
</html>
```

`style.css` wird unverändert übernommen. Die ganze `app.js` (die Teile für Aufgabe 2 und 3 sind mit drin). Der Abschnitt „Offene Ausleihen und Verlängern“ und die Liste `#ausleihen` in `index.html` kommen erst in Lektion 18 dazu und können hier übersprungen werden:

`code/bibliothek-api/src/main/resources/static/app.js`:

```javascript
// Lektion 14 – Frontend und Backend verbinden (Vanilla JavaScript, Fetch-API)
const API = '/api';
const SEITENGROESSE = 5;

let seite = 0;
let suchtext = '';

// ---------- REST-Aufrufe ----------

async function api(pfad, optionen = {}) {
    const antwort = await fetch(API + pfad, {
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        ...optionen,
    });
    if (antwort.status === 204) {
        return null;
    }
    const daten = await antwort.json();
    if (!antwort.ok) {
        // ProblemDetail vom Server: { title, detail, status, felder? }
        const felder = daten.felder ? ' – ' + Object.entries(daten.felder).map(([f, m]) => `${f}: ${m}`).join(', ') : '';
        throw new Error((daten.detail || daten.title || antwort.statusText) + felder);
    }
    return daten;
}

async function ladeBuecher() {
    const parameter = new URLSearchParams({ page: seite, size: SEITENGROESSE, sort: 'titel,asc' });
    if (suchtext) {
        parameter.set('titel', suchtext);
    }
    const ergebnis = await api('/buecher?' + parameter);
    zeigeBuecher(ergebnis.content);
    const { number, totalPages, totalElements } = ergebnis.page;
    document.querySelector('#seiteninfo').textContent =
        `Seite ${number + 1} von ${Math.max(totalPages, 1)} (${totalElements} Bücher)`;
    document.querySelector('#zurueck').disabled = number === 0;
    document.querySelector('#weiter').disabled = number + 1 >= totalPages;
}

// ---------- Darstellung ----------

function zeigeBuecher(buecher) {
    const tbody = document.querySelector('#buecher');
    tbody.replaceChildren();   // alten Inhalt entfernen
    for (const buch of buecher) {
        const tr = document.createElement('tr');
        // textContent statt innerHTML -> kein XSS durch Daten aus der API
        tr.append(
            zelle(buch.titel),
            zelle(buch.autor),
            zelle(buch.erscheinungsjahr),
            zelle(buch.genre),
            statusZelle(buch.verfuegbar),
            aktionen(buch),
        );
        tbody.append(tr);
    }
}

function zelle(text) {
    const td = document.createElement('td');
    td.textContent = text;
    return td;
}

function statusZelle(verfuegbar) {
    const td = document.createElement('td');
    const span = document.createElement('span');
    span.className = 'status ' + (verfuegbar ? 'frei' : 'weg');
    span.textContent = verfuegbar ? 'verfügbar' : 'ausgeliehen';
    td.append(span);
    return td;
}

function aktionen(buch) {
    const td = document.createElement('td');

    const leihen = document.createElement('button');
    leihen.textContent = 'Ausleihen';
    leihen.disabled = !buch.verfuegbar;
    leihen.addEventListener('click', () => ausleihen(buch));

    const loeschen = document.createElement('button');
    loeschen.textContent = 'Löschen';
    loeschen.className = 'gefahr';
    loeschen.style.marginLeft = '.4rem';
    loeschen.addEventListener('click', () => buchLoeschen(buch));

    td.append(leihen, loeschen);
    return td;
}

function meldung(text, istFehler = false) {
    const el = document.querySelector('#meldung');
    el.textContent = text;
    el.className = 'meldung' + (istFehler ? ' fehler' : '');
    el.hidden = false;
    clearTimeout(meldung.timer);
    meldung.timer = setTimeout(() => (el.hidden = true), 3500);
}

// ---------- Benutzeraktionen ----------

async function buchAnlegen(event) {
    event.preventDefault();
    const formular = event.target;
    const daten = Object.fromEntries(new FormData(formular));
    daten.erscheinungsjahr = Number(daten.erscheinungsjahr);
    try {
        const neu = await api('/buecher', { method: 'POST', body: JSON.stringify(daten) });
        meldung(`"${neu.titel}" angelegt (ID ${neu.id})`);
        formular.reset();
        await ladeBuecher();
    } catch (e) {
        meldung(e.message, true);
    }
}

async function buchLoeschen(buch) {
    try {
        await api('/buecher/' + buch.id, { method: 'DELETE' });
        meldung(`"${buch.titel}" gelöscht`);
        await ladeBuecher();
    } catch (e) {
        meldung(e.message, true);
    }
}

async function ausleihen(buch) {
    const mitglied = window.prompt(`Wer leiht "${buch.titel}" aus?`);
    if (!mitglied) {
        return;
    }
    try {
        const a = await api('/ausleihen', { method: 'POST', body: JSON.stringify({ buchId: buch.id, mitglied }) });
        meldung(`Ausgeliehen bis ${a.faelligAm}`);
        await ladeBuecher();
        await ladeAusleihen();
    } catch (e) {
        meldung(e.message, true);
    }
}

// ---------- Offene Ausleihen und Verlängern (Lektion 18) ----------

async function ladeAusleihen() {
    const ausleihen = await api('/ausleihen');
    const liste = document.querySelector('#ausleihen');
    liste.replaceChildren();
    if (ausleihen.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'keine offenen Ausleihen';
        liste.append(li);
        return;
    }
    for (const a of ausleihen) {
        const li = document.createElement('li');

        const text = document.createElement('span');
        text.textContent = `${a.buchTitel} – ${a.mitglied}, fällig ${a.faelligAm}`;
        if (a.ueberfaellig) {
            const badge = document.createElement('span');
            badge.className = 'status weg';
            badge.textContent = 'überfällig';
            text.append(badge);
        }

        const knopf = document.createElement('button');
        knopf.textContent = 'Verlängern';
        // Nur einmal und nur, wenn noch nicht überfällig – der Server prüft das trotzdem selbst.
        knopf.disabled = a.ueberfaellig || a.verlaengerungen >= 1;
        knopf.addEventListener('click', () => verlaengern(a));

        li.append(text, knopf);
        liste.append(li);
    }
}

async function verlaengern(ausleihe) {
    try {
        const a = await api(`/ausleihen/${ausleihe.id}/verlaengerung`, { method: 'POST' });
        meldung(`"${a.buchTitel}" verlängert bis ${a.faelligAm}`);
        await ladeAusleihen();
    } catch (e) {
        meldung(e.message, true);
    }
}

// ---------- WebSocket: Live-Ereignisse (Lektion 12) ----------

function verbindeEreignisse() {
    const protokoll = location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${protokoll}://${location.host}/ws/ereignisse`);
    ws.addEventListener('message', (e) => {
        const ereignis = JSON.parse(e.data);
        const li = document.createElement('li');
        li.textContent = `${new Date(ereignis.zeit).toLocaleTimeString()} ${ereignis.typ}: ${ereignis.text}`;
        document.querySelector('#ereignisse').prepend(li);
        ladeBuecher();   // Status aktualisieren, auch wenn ein ANDERER Browser ausgeliehen hat
        ladeAusleihen();
    });
    ws.addEventListener('close', () => setTimeout(verbindeEreignisse, 3000));  // automatisch neu verbinden
}

// ---------- Start ----------

document.querySelector('#neues-buch').addEventListener('submit', buchAnlegen);
document.querySelector('#suche').addEventListener('submit', (e) => {
    e.preventDefault();
    suchtext = document.querySelector('#suchtext').value.trim();
    seite = 0;
    ladeBuecher();
});
document.querySelector('#zurueck').addEventListener('click', () => { seite--; ladeBuecher(); });
document.querySelector('#weiter').addEventListener('click', () => { seite++; ladeBuecher(); });

ladeBuecher().catch((e) => meldung('Backend nicht erreichbar: ' + e.message, true));
ladeAusleihen().catch(() => {});
verbindeEreignisse();
```

2. **`api(pfad, optionen)`:**
   - `fetch` wirft nur bei Netzwerkfehlern. Ein 404 oder 409 ist für `fetch` ein Erfolg. Deshalb prüft `api` selbst `antwort.ok` (Status 200–299).
   - Bei einem Fehler liest `api` das ProblemDetail und wirft einen `Error` mit `detail`. Gibt es `felder` (bei 400), hängt es sie an die Meldung an.
   - Bei 204 gibt es keinen Inhalt. `antwort.json()` würde dann einen Fehler werfen, deshalb liefert `api` `null`.
3. **`ladeBuecher`** baut die URL mit `URLSearchParams` aus `page`, `size=5` und `sort=titel,asc` und füllt die Tabelle mit `zeigeBuecher`. Alle Texte setzt `textContent`, nicht `innerHTML` (siehe Lektion 13, XSS). Das Badge bekommt je nach `verfuegbar` eine andere CSS-Klasse.
4. **Blättern:** Die Antwort enthält `page.number` (ab 0), `page.totalPages` und `page.totalElements`. „zurück“ ist auf Seite 0 deaktiviert, „weiter“ auf der letzten Seite. Die Anzeige zählt ab 1: „Seite 1 von 2 (10 Bücher)“. `Math.max(totalPages, 1)` verhindert „Seite 1 von 0“ bei leerer Liste.
5. **Suche:** Der Suchtext geht als `titel=…` an die API. `URLSearchParams` baut die Parameter und kodiert dabei Leerzeichen und Sonderzeichen für die URL. Bei einer neuen Suche springt die Seite auf 0 zurück.

Die Seite unter <http://localhost:8080/index.html> öffnen. In den Entwicklerwerkzeugen (F12 → *Network*) sieht man jede Anfrage mit Status und Antwort.

</details>

<details>
<summary><strong>Lösung Aufgabe 2</strong></summary>

Siehe `buchAnlegen` und `buchLoeschen` in `app.js` (Aufgabe 1).

1. `Object.fromEntries(new FormData(form))` macht aus dem Formular ein Objekt, die Schlüssel sind die `name`-Attribute der Felder. Alle Werte sind Texte. `erscheinungsjahr` muss mit `Number(...)` zur Zahl werden, sonst schickt die Seite `"2005"` statt `2005`.
2. `POST` mit `JSON.stringify(daten)` im Body und dem Header `Content-Type: application/json`. Ohne den Header antwortet Spring mit **415 Unsupported Media Type**.
3. Erfolg: Meldung „"Head First Java" angelegt (ID 11)“, `formular.reset()` leert das Formular, danach lädt die Liste neu.
4. Fehler: Die Meldung erscheint rot, z. B. bei ungültigen Eingaben:
   ```
   Bitte Felder prüfen – titel: must not be blank, isbn: ISBN: 10-17 Ziffern/Bindestriche, erscheinungsjahr: must be greater than or equal to 1450
   ```
   oder bei einer doppelten ISBN: `ISBN 978-0596009205 ist bereits vorhanden`. Die Sprache der Bean-Validation-Texte richtet sich nach der Spracheinstellung des Browsers (siehe Lektion 11).
5. **Ausgeliehenes Buch löschen:** Der Server antwortet 409. Die Seite zeigt die Meldung aus `detail` rot an: „Buch 1 ist ausgeliehen und kann nicht gelöscht werden“. Das Buch bleibt in der Liste. Die Regel steht im Service (Lektion 10), die Oberfläche zeigt nur die Antwort.

</details>

<details>
<summary><strong>Lösung Aufgabe 3</strong></summary>

Siehe `ausleihen` und `verbindeEreignisse` in `app.js` (Aufgabe 1).

1. Der Button „Ausleihen“ ist `disabled`, wenn `verfuegbar` `false` ist. `window.prompt` fragt den Namen. Bricht man ab oder lässt das Feld leer, passiert nichts. Sonst geht `POST /api/ausleihen` mit `{"buchId": …, "mitglied": …}` an den Server, die Meldung zeigt „Ausgeliehen bis 2027-01-30“.
2. `verbindeEreignisse` öffnet `ws://` bzw. bei HTTPS `wss://` auf `location.host`, also auf denselben Server, von dem die Seite kommt. Jedes Ereignis kommt oben in die Liste, danach lädt `ladeBuecher` die Tabelle neu. Bricht die Verbindung ab, versucht `onclose` es nach 3 Sekunden erneut.
3. Zwei Browserfenster mit <http://localhost:8080/index.html> öffnen. Leiht Fenster A ein Buch aus, erscheint in beiden Fenstern das Ereignis „AUSGELIEHEN: … an …“, und in Fenster B springt das Badge ohne Neuladen auf „ausgeliehen“.

</details>

<details>
<summary><strong>Lösung Aufgabe 4</strong></summary>

**React:**

`code/frontend-basics/react/BuchListe.jsx`:

```jsx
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
```

- `useState` hält den Zustand. Ändert er sich, rendert React die Komponente neu.
- `useEffect(…, [])` läuft einmal nach dem ersten Rendern, das leere Array bedeutet „keine Abhängigkeiten“. Ohne Array würde die Komponente nach jedem Rendern neu laden, in einer Endlosschleife.
- Beim Löschen filtert die Komponente das Buch aus dem Zustand, statt die ganze Liste neu zu laden.
- `key={b.id}` braucht React, um Listeneinträge beim Neurendern zuzuordnen.
- JSX fügt Texte wie `{b.titel}` automatisch als Text ein, XSS ist damit ausgeschlossen, ähnlich wie bei `textContent`.

Einbinden im Vite-Projekt in `src/App.jsx`:

```jsx
import BuchListe from './BuchListe.jsx';

export default function App() {
  return (
    <main>
      <h1>Bibliothek</h1>
      <BuchListe />
    </main>
  );
}
```

`vite.config.js` mit Proxy:

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:8080' } },
});
```

Starten mit `npm run dev`, dann <http://localhost:5173> öffnen. Der Vite-Server leitet alle Anfragen an `/api` an Spring weiter. Für den Browser kommt alles von `localhost:5173`, deshalb gibt es kein CORS-Problem.

**Angular und Vue** zum Vergleich, nur die Logik:

```ts
// Angular
export class BuchListeComponent implements OnInit {
  buecher: Buch[] = [];
  fehler: string | null = null;
  constructor(private http: HttpClient) {}
  ngOnInit() {
    this.http.get<{ content: Buch[] }>('/api/buecher?size=50&sort=titel')
      .subscribe({ next: (d) => (this.buecher = d.content), error: (e) => (this.fehler = e.message) });
  }
}
```

```js
// Vue (Composition API)
const buecher = ref([]);
const fehler = ref(null);
onMounted(async () => {
  try {
    const antwort = await fetch('/api/buecher?size=50&sort=titel');
    buecher.value = (await antwort.json()).content;
  } catch (e) {
    fehler.value = e.message;
  }
});
```

</details>

<details>
<summary><strong>Lösung Bonus</strong></summary>

**Global für alle Controller** mit einem `WebMvcConfigurer`:

```java
package de.schulung.bibliothek.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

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

**Pro Controller oder Methode** mit einer Annotation:

```java
@RestController
@RequestMapping("/api/buecher")
@CrossOrigin(origins = "http://localhost:5173")
public class BuchController { ... }
```

Test ohne Browser: Vor einem `POST` mit JSON schickt der Browser eine **Preflight-Anfrage** (`OPTIONS`) und fragt, ob er darf.

```bash
curl -i -X OPTIONS localhost:8080/api/buecher -H "Origin: http://localhost:5173" \
     -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: content-type"
```

```
HTTP/1.1 200 
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Methods: GET,POST,PUT,DELETE
Access-Control-Allow-Headers: content-type
Access-Control-Max-Age: 1800
Allow: GET, HEAD, PATCH, POST, PUT, DELETE, OPTIONS
Content-Length: 0
```

Von einem anderen Origin:

```
HTTP/1.1 403 
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Transfer-Encoding: chunked

Invalid CORS request
```

- **CORS** (Cross-Origin Resource Sharing) ist eine Regel des **Browsers**: Er liest Antworten von einem anderen Origin (Protokoll + Host + Port) nur, wenn der Server es mit `Access-Control-Allow-Origin` erlaubt. `curl` und Postman kümmern sich nicht darum.
- `http://localhost:5173` und `http://localhost:8080` sind verschiedene Origins, weil der Port verschieden ist.
- Global ist besser als verteilt: Die Regeln stehen an einer Stelle und lassen sich je Umgebung konfigurieren, etwa mit `allowedOrigins` aus `application.properties`.
- Nie `allowedOrigins("*")` zusammen mit Cookies oder Anmeldung (`allowCredentials(true)`). Spring lehnt diese Kombination ohnehin ab.
- Nutzt das Projekt Spring Security, muss CORS dort zusätzlich eingeschaltet werden (`http.cors(...)`), sonst blockiert Security die Preflight-Anfrage.
- Der Proxy aus Aufgabe 4 bzw. das Ausliefern aus `static/` wie in dieser Lektion vermeidet CORS ganz, weil alles von einem Origin kommt.

</details>
