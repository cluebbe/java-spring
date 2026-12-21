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
