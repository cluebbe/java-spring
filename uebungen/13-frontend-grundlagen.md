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

Öffnen Sie `index.html` direkt im Browser (Doppelklick). In IntelliJ geht es auch über die Browser-Symbole oben rechts im Editor. Öffnen Sie die Datei direkt im Browser oder z. B. mit der VS-Code-Erweiterung „Live Server“.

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

### Lösung Aufgabe 2 (Kern)

```css
body {
    display: grid;
    grid-template-areas:
        "kopf kopf"
        "inhalt seite"
        "fuss fuss";
    grid-template-columns: 1fr 260px;
    min-height: 100vh;
}
.seitenkopf  { grid-area: kopf; }
.inhalt      { grid-area: inhalt; }
.seitenleiste{ grid-area: seite; }
.fuss        { grid-area: fuss; }

.karten { display: flex; flex-wrap: wrap; gap: var(--abstand); }
.karte  { flex: 1 1 200px; transition: transform .15s; }
.karte:hover { transform: translateY(-3px); }

@media (max-width: 800px) {
    body { grid-template-areas: "kopf" "inhalt" "seite" "fuss"; grid-template-columns: 1fr; }
}
```

### Lösung Aufgabe 3

```js
formular.addEventListener('submit', (event) => {
    event.preventDefault();                 // sonst lädt der Browser die Seite neu
    const titel = eingabe.value.trim();
    if (titel === '' || tipps.includes(titel)) return;
    tippHinzufuegen(titel);
    eingabe.value = '';
});

function tippHinzufuegen(titel) {
    tipps.push(titel);
    const li = document.createElement('li');
    li.textContent = titel + ' ';
    const entfernen = document.createElement('button');
    entfernen.textContent = '✕';
    entfernen.addEventListener('click', () => {
        tipps.splice(tipps.indexOf(titel), 1);
        li.remove();
        aktualisiereZaehler();
    });
    li.append(entfernen);
    liste.append(li);
    aktualisiereZaehler();
}
```

`textContent` fügt Text **als Text** ein. Mit `innerHTML` würde eine Eingabe wie `<img src=x onerror=alert(1)>` als HTML ausgeführt (**Cross-Site Scripting**).

### Lösung Aufgabe 4

[`buch.ts`](../code/frontend-basics/buch.ts):

```ts
type Genre = 'IT' | 'ROMAN' | 'SACHBUCH' | 'KRIMI' | 'KINDERBUCH';

interface Buch {
    id: number;
    titel: string;
    autor: string;
    erscheinungsjahr: number;
    genre: Genre;
    verfuegbar: boolean;
}

async function ladeBuch(id: number): Promise<Buch> {
    const antwort = await fetch(`/api/buecher/${id}`);
    if (!antwort.ok) throw new Error(`HTTP ${antwort.status}`);
    return (await antwort.json()) as Buch;
}
```

TypeScript meldet z. B. fehlende Eigenschaften, ungültige Genres (`'COMIC'`) und `string` statt `number`, und zwar **beim Schreiben**. Es wird zu JavaScript übersetzt. Die Typen existieren zur Laufzeit nicht mehr, daher ist der Cast `as Buch` eine Behauptung, keine Prüfung.

### Lösung Aufgabe 5

| | Vanilla JS | React | Angular | Vue |
|---|---|---|---|---|
| Art | Sprache/DOM-API | UI-**Bibliothek** | komplettes **Framework** | progressives Framework |
| Sprache | JS | JS/TS + JSX | TypeScript (Pflicht) | JS/TS + Templates |
| Lernkurve | niedrig | mittel | hoch | niedrig–mittel |
| Stärken | keine Abhängigkeiten, klein | riesiges Ökosystem, flexibel | Struktur, DI, Routing, Forms „aus einer Hand“, gut für große Teams | einfacher Einstieg, gute Doku |
