# Lektion 13 – Frontend-Grundlagen mit HTML, CSS und JavaScript

**Tag 4 · Vormittag · ca. 30 Minuten Übungszeit**

> **Im Kurs:** Aufgabe 3 auf Basis der fertigen Seite
>
> **Optional, zum Nacharbeiten:** Aufgabe 1, 2 und 4; Aufgabe 5 (wird anhand der Folie besprochen)

## Lernziele

- Sie strukturieren eine Seite mit semantischem HTML.
- Sie gestalten Layouts mit CSS (Grid, Flexbox, Media Queries, Custom Properties).
- Sie manipulieren das DOM mit JavaScript und reagieren auf Events.
- Sie kennen den Unterschied zwischen JavaScript und TypeScript und haben einen ersten Eindruck von React/Angular.

Arbeitsordner: Übernehmen Sie [`index.html`](../code/frontend-basics/index.html) und [`style.css`](../code/frontend-basics/style.css) aus der Musterlösung, sehen Sie sich Struktur und Layout kurz an und legen Sie daneben eine leere `script.js` an. (Wer Aufgabe 1 und 2 selbst bearbeitet, startet mit leeren Dateien.)

Öffnen Sie `index.html` direkt im Browser (Doppelklick). In IntelliJ geht es auch über die Browser-Symbole oben rechts im Editor.

---

## Aufgabe 1 – HTML-Struktur · optional

Bauen Sie die Startseite einer Stadtbibliothek mit:

- `header` mit Überschrift und `nav` (Links: Neuheiten, Lesetipps, Kontakt)
- `main` mit einer `section` „Neuheiten“, darin drei `article`-Karten (Titel, Autor, Kurztext)
- `aside` mit Öffnungszeiten (`dl`/`dt`/`dd`)
- `footer` mit Adresse

Achten Sie auf `lang="de"`, `meta charset`, `meta viewport` und eine sinnvolle Überschriftenhierarchie (`h1` → `h2` → `h3`).

## Aufgabe 2 – CSS-Layout · optional

1. Seitenraster mit **CSS Grid** und `grid-template-areas`: Kopf oben über volle Breite, Inhalt + Seitenleiste (260 px), Fuß unten.
2. Karten nebeneinander mit **Flexbox**, sie sollen automatisch umbrechen (`flex-wrap`, `flex: 1 1 200px`).
3. Farben und Abstände als **CSS-Variablen** (`:root { --primaer: ... }`).
4. Hover-Effekt auf Karten (leichtes Anheben).
5. **Responsive:** Unter 800 px Breite steht alles untereinander (`@media`).

## Aufgabe 3 – JavaScript und DOM

Abschnitt „Lesetipps“: Formular mit Eingabefeld und Button (in der fertigen `index.html` schon enthalten).

- Beim Absenden (`submit`-Event, `preventDefault()`!) wird der Titel als `li` mit einem ✕-Button zum Entfernen in eine Liste eingefügt.
- Ein Zähler zeigt „0 Tipps“, „1 Tipp“, „2 Tipps“ …
- Leere Eingaben und Duplikate werden ignoriert.
- Verwenden Sie `textContent` statt `innerHTML`. Warum?

## Aufgabe 4 – JavaScript vs. TypeScript · optional

Gegeben ist ein `Buch`-Objekt aus unserer API. Schreiben Sie in TypeScript:

- ein `interface Buch` und einen Union-Type `Genre`
- `function beschreibe(buch: Buch): string`
- `async function ladeBuch(id: number): Promise<Buch>`

Probieren Sie im [TypeScript Playground](https://www.typescriptlang.org/play) aus, welche Fehler TypeScript findet, die JavaScript erst zur Laufzeit (oder nie) bemerken würde.

## Aufgabe 5 – Frameworks im Überblick (Diskussion) · optional

Vergleichen Sie Vanilla JS, React, Angular und Vue nach: Lernkurve, Sprache (JS/TS), Umfang (Bibliothek vs. Framework), typische Einsatzgebiete.

---

# Lösungen

Code: [`code/frontend-basics`](../code/frontend-basics)

<details>
<summary><strong>Lösung Aufgabe 1</strong></summary>

`code/frontend-basics/index.html`:

```html
<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Lektion 13 – Stadtbibliothek</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
<!-- Lektion 13, Aufgabe 1: semantische HTML-Struktur -->
<header class="seitenkopf">
    <h1>Stadtbibliothek</h1>
    <nav aria-label="Hauptnavigation">
        <ul>
            <li><a href="#neu">Neuheiten</a></li>
            <li><a href="#tipps">Lesetipps</a></li>
            <li><a href="#kontakt">Kontakt</a></li>
        </ul>
    </nav>
</header>

<main class="inhalt">
    <section id="neu">
        <h2>Neuheiten</h2>
        <div class="karten">
            <article class="karte">
                <h3>Clean Code</h3>
                <p class="autor">Robert C. Martin</p>
                <p>Ein Klassiker über lesbaren, wartbaren Code.</p>
            </article>
            <article class="karte">
                <h3>Effective Java</h3>
                <p class="autor">Joshua Bloch</p>
                <p>Best Practices für die Java-Plattform.</p>
            </article>
            <article class="karte">
                <h3>Spring in Action</h3>
                <p class="autor">Craig Walls</p>
                <p>Praxisnaher Einstieg in Spring und Spring Boot.</p>
            </article>
        </div>
    </section>

    <!-- Aufgabe 3: Interaktion mit JavaScript -->
    <section id="tipps">
        <h2>Lesetipps</h2>
        <form id="tipp-formular">
            <label for="tipp">Ihr Tipp:</label>
            <input id="tipp" placeholder="Buchtitel" required>
            <button type="submit">Hinzufügen</button>
        </form>
        <p id="zaehler">0 Tipps</p>
        <ul id="tipp-liste"></ul>
    </section>
</main>

<aside class="seitenleiste">
    <h2>Öffnungszeiten</h2>
    <dl>
        <dt>Mo–Fr</dt><dd>9–19 Uhr</dd>
        <dt>Sa</dt><dd>10–14 Uhr</dd>
    </dl>
</aside>

<footer id="kontakt" class="fuss">
    <p>Stadtbibliothek · Musterstraße 1 · 12345 Musterstadt</p>
</footer>

<script src="script.js"></script>
</body>
</html>
```

- `lang="de"`: Screenreader lesen deutsch vor, Browser bieten die richtige Silbentrennung und Übersetzung an.
- `meta charset="UTF-8"` muss früh im `head` stehen, sonst erscheinen Umlaute falsch.
- `meta viewport` sorgt dafür, dass Smartphones die Seite in Gerätebreite zeigen, statt eine Desktop-Seite zu verkleinern.
- **Semantische Elemente** (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`) beschreiben die Bedeutung, nicht das Aussehen. Screenreader und Suchmaschinen nutzen sie zur Orientierung. Ein `div` sagt nichts über seinen Inhalt.
- **Überschriften:** genau ein `h1` (Stadtbibliothek), darunter `h2` für die Abschnitte und `h3` für die Karten. Keine Ebene überspringen.
- `dl`/`dt`/`dd` ist eine Beschreibungsliste: Begriff (Tag) und Beschreibung (Uhrzeit).
- Der Abschnitt „Lesetipps“ mit Formular gehört zu Aufgabe 3.

</details>

<details>
<summary><strong>Lösung Aufgabe 2</strong></summary>

`code/frontend-basics/style.css`:

```css
/* Lektion 13, Aufgabe 2 – Layout mit CSS Grid und Flexbox */
:root {
    --primaer: #3d7a26;
    --text: #1f2a2e;
    --hell: #f4f6f5;
    --abstand: 1rem;
}

* { box-sizing: border-box; }

body {
    margin: 0;
    font-family: system-ui, sans-serif;
    color: var(--text);
    background: var(--hell);
    /* Seitenraster: Kopf oben, Inhalt + Seitenleiste, Fuß unten */
    display: grid;
    grid-template-areas:
        "kopf kopf"
        "inhalt seite"
        "fuss fuss";
    grid-template-columns: 1fr 260px;
    min-height: 100vh;
}

.seitenkopf { grid-area: kopf; display: flex; justify-content: space-between; align-items: center;
              padding: var(--abstand) 2rem; background: var(--text); color: white; }
.seitenkopf ul { display: flex; gap: 1.5rem; list-style: none; margin: 0; padding: 0; }
.seitenkopf a { color: white; text-decoration: none; }
.seitenkopf a:hover { text-decoration: underline; }

.inhalt { grid-area: inhalt; padding: 2rem; }
.seitenleiste { grid-area: seite; padding: 2rem 1rem; background: white; }
.fuss { grid-area: fuss; text-align: center; padding: var(--abstand); background: #e3e7e5; }

/* Karten nebeneinander, brechen automatisch um */
.karten { display: flex; flex-wrap: wrap; gap: var(--abstand); }
.karte { flex: 1 1 200px; background: white; padding: var(--abstand); border-radius: 10px;
         box-shadow: 0 1px 3px rgba(0, 0, 0, .1); transition: transform .15s; }
.karte:hover { transform: translateY(-3px); }
.karte h3 { margin-top: 0; color: var(--primaer); }
.autor { font-style: italic; color: #6b7a80; }

button { background: var(--primaer); color: white; border: 0; padding: .4rem .8rem; border-radius: 6px; cursor: pointer; }
input { padding: .4rem; border: 1px solid #cfd8d3; border-radius: 6px; }

/* Responsiv: unter 800px alles untereinander */
@media (max-width: 800px) {
    body {
        grid-template-areas: "kopf" "inhalt" "seite" "fuss";
        grid-template-columns: 1fr;
    }
}
```

1. **Grid:** `grid-template-areas` beschreibt das Raster als Bild: `"kopf kopf"` / `"inhalt seite"` / `"fuss fuss"`. Jeder Bereich bekommt mit `grid-area` seinen Platz. `grid-template-columns: 1fr 260px`: Die Seitenleiste ist 260 px breit, der Inhalt nimmt den Rest.
2. **Flexbox:** `flex-wrap: wrap` erlaubt den Umbruch. `flex: 1 1 200px` heißt: Die Karte ist mindestens etwa 200 px breit, wächst mit (`1`) und schrumpft mit (`1`). Passen keine drei Karten nebeneinander, rutscht eine in die nächste Zeile.
3. **CSS-Variablen:** in `:root` definiert, mit `var(--primaer)` verwendet. Eine Farbänderung an einer Stelle wirkt überall.
4. **Hover:** `transform: translateY(-3px)` hebt die Karte an, `transition` macht die Bewegung weich.
5. **Responsive:** Unter 800 px gilt ein neues Raster mit nur einer Spalte, alle Bereiche stehen untereinander. Zum Testen das Browserfenster schmal ziehen oder in den Entwicklerwerkzeugen (F12) die Geräteansicht einschalten.

</details>

<details>
<summary><strong>Lösung Aufgabe 3</strong></summary>

`code/frontend-basics/script.js`:

```javascript
// Lektion 13, Aufgabe 3 – DOM-Manipulation und Events
const formular = document.querySelector('#tipp-formular');
const eingabe = document.querySelector('#tipp');
const liste = document.querySelector('#tipp-liste');
const zaehler = document.querySelector('#zaehler');

const tipps = [];

function aktualisiereZaehler() {
    zaehler.textContent = tipps.length === 1 ? '1 Tipp' : `${tipps.length} Tipps`;
}

function tippHinzufuegen(titel) {
    tipps.push(titel);

    const li = document.createElement('li');
    li.textContent = titel + ' ';

    const entfernen = document.createElement('button');
    entfernen.textContent = '✕';
    entfernen.setAttribute('aria-label', `${titel} entfernen`);
    entfernen.addEventListener('click', () => {
        tipps.splice(tipps.indexOf(titel), 1);
        li.remove();
        aktualisiereZaehler();
    });

    li.append(entfernen);
    liste.append(li);
    aktualisiereZaehler();
}

formular.addEventListener('submit', (event) => {
    event.preventDefault();          // verhindert das Neuladen der Seite
    const titel = eingabe.value.trim();
    if (titel === '') {
        return;
    }
    if (tipps.includes(titel)) {
        alert(`"${titel}" ist schon in der Liste.`);
        return;
    }
    tippHinzufuegen(titel);
    eingabe.value = '';
    eingabe.focus();
});
```

- `submit` statt `click` auf dem Button: So funktioniert auch die Eingabetaste im Textfeld.
- `event.preventDefault()`: Ein Formular lädt beim Absenden sonst die Seite neu, und die Liste wäre wieder leer.
- `trim()` entfernt Leerzeichen am Rand. Danach wird eine leere Eingabe ignoriert.
- Duplikate werden nicht eingefügt. Die Musterlösung weist zusätzlich mit `alert` darauf hin.
- Das Array `tipps` ist der Zustand, die Liste im DOM zeigt ihn an. Der ✕-Button entfernt beides.
- Zähler: „1 Tipp“ in der Einzahl, sonst „0 Tipps“, „2 Tipps“ …
- Das `<script>` steht am Ende von `body`. So existieren alle Elemente schon, wenn `querySelector` sie sucht. Alternativ: `<script src="script.js" defer>` im `head`.

**Warum `textContent` statt `innerHTML`?** `textContent` fügt die Eingabe als reinen Text ein. `innerHTML` würde sie als HTML auswerten. Gibt jemand `<img src=x onerror="alert(document.cookie)">` als Lesetipp ein, führt der Browser mit `innerHTML` den Code aus. Das ist **Cross-Site-Scripting (XSS)**. Bei einem eigenen Tipp schadet das nur einem selbst. Kommen die Texte aber von anderen Nutzern oder aus der API, kann ein Angreifer damit fremde Sitzungen übernehmen. `textContent` zeigt den Text einfach so an, wie er eingegeben wurde.

</details>

<details>
<summary><strong>Lösung Aufgabe 4</strong></summary>

`code/frontend-basics/buch.ts`:

```typescript
// Lektion 13, Aufgabe 4 – derselbe Code in TypeScript: Typen werden zur Compile-Zeit geprüft.
// Ausprobieren:  npx tsc buch.ts --target es2022 --strict   (oder im TypeScript Playground)

type Genre = 'IT' | 'ROMAN' | 'SACHBUCH' | 'KRIMI' | 'KINDERBUCH';

interface Buch {
    id: number;
    titel: string;
    autor: string;
    erscheinungsjahr: number;
    genre: Genre;
    verfuegbar: boolean;
}

function beschreibe(buch: Buch): string {
    return `${buch.titel} von ${buch.autor} (${buch.erscheinungsjahr})`;
}

function verfuegbare(buecher: Buch[]): Buch[] {
    return buecher.filter((b) => b.verfuegbar);
}

async function ladeBuch(id: number): Promise<Buch> {
    const antwort = await fetch(`/api/buecher/${id}`);
    if (!antwort.ok) {
        throw new Error(`HTTP ${antwort.status}`);
    }
    return (await antwort.json()) as Buch;
}

const beispiel: Buch = {
    id: 1,
    titel: 'Clean Code',
    autor: 'Robert C. Martin',
    erscheinungsjahr: 2008,
    genre: 'IT',
    verfuegbar: true,
};

console.log(beschreibe(beispiel));
console.log(verfuegbare([beispiel]).length);

// Fehler, die TypeScript VOR der Ausführung findet (zum Ausprobieren einkommentieren):
// beschreibe({ titel: 'Ohne Autor' });           // Eigenschaften fehlen
// beispiel.genre = 'COMIC';                       // kein gültiges Genre
// beispiel.erscheinungsjahr = '2008';             // string statt number
export { ladeBuch };
```

- `type Genre = 'IT' | 'ROMAN' | …` ist ein **Union-Type** aus Texten: Nur diese fünf Werte sind erlaubt. Das passt genau zum Java-Enum.
- `interface Buch` beschreibt die Form des JSON aus `GET /api/buecher/{id}`.
- `Promise<Buch>`: `ladeBuch` liefert später ein Buch. `await` wartet darauf.
- `as Buch` ist eine **Behauptung**, keine Prüfung: Zur Laufzeit gibt es keine Typen mehr. Liefert der Server etwas anderes, merkt TypeScript das nicht. Wer das prüfen will, braucht eine Validierungsbibliothek wie Zod.

Mit den drei auskommentierten Zeilen am Ende meldet der Compiler (`tsc --strict`):

```
buch.ts(44,12): error TS2345: Argument of type '{ titel: string; }' is not assignable to parameter of type 'Buch'.
  Type '{ titel: string; }' is missing the following properties from type 'Buch': id, autor, erscheinungsjahr, genre, verfuegbar
buch.ts(45,1): error TS2322: Type '"COMIC"' is not assignable to type 'Genre'.
buch.ts(46,1): error TS2322: Type 'string' is not assignable to type 'number'.
```

Im TypeScript Playground erscheinen dieselben Meldungen als rote Unterstreichung, schon beim Tippen. JavaScript würde alle drei Zeilen ausführen:
- `beschreibe({ titel: 'Ohne Autor' })` liefert „Ohne Autor von undefined (undefined)“, ohne Fehlermeldung.
- `genre = 'COMIC'` fällt erst auf, wenn der Server das Buch ablehnt.
- `erscheinungsjahr = '2008'` kann still falsch rechnen: `'2008' + 1` ergibt `'20081'`.

</details>

<details>
<summary><strong>Lösung Aufgabe 5</strong></summary>

| | Vanilla JS | React | Angular | Vue |
|---|---|---|---|---|
| **Art** | Sprache + Browser-API (DOM) | UI-**Bibliothek**: nur Komponenten und Zustand, Routing und Formulare kommen aus Zusatzpaketen | komplettes **Framework**: Komponenten, Routing, Formulare, HTTP, Dependency Injection, Tests | „progressives“ Framework: klein starten, bei Bedarf Router und Store dazunehmen |
| **Sprache** | JavaScript | JavaScript oder TypeScript, HTML als JSX im Code | TypeScript (Standard) | JavaScript oder TypeScript, HTML-Templates |
| **Lernkurve** | niedrig für kleine Seiten, bei großen Seiten wird der Code schnell unübersichtlich | mittel | hoch: viele Konzepte (Module, DI, RxJS) | niedrig bis mittel |
| **Stärken** | keine Abhängigkeiten, kein Build-Schritt, sehr klein | riesiges Ökosystem, flexibel, viele Entwickler auf dem Markt | feste Struktur, alles aus einer Hand, gut für große Teams | einfacher Einstieg, sehr gute Doku |
| **Typischer Einsatz** | kleine Seiten, einzelne interaktive Elemente, Prototypen | Single Page Apps aller Größen, mit Next.js auch serverseitig | große Unternehmensanwendungen mit langer Lebensdauer | kleine bis mittlere Apps, schrittweise Modernisierung bestehender Seiten |

**Für Java-Teams** ist Angular oft naheliegend, weil Konzepte wie Dependency Injection, Services und starke Typen aus Spring bekannt sind. React hat den größten Markt. Für eine kleine Oberfläche zur eigenen API wie in Lektion 14 reicht Vanilla JS.

</details>
