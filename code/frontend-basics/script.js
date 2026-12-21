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
