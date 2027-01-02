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
