// Inhalte Tag 4 (Lektion 13–18): Frontend, Integration, Debugging, Testing, Architektur/KI, Abschluss
const E = require('./engine');

module.exports = async function teil3() {
  // ------------------------------------------------------------ Lektion 13
  await E.chapter({
    nr: 13, tag: 4, titel: 'Frontend-Grundlagen mit HTML, CSS und JavaScript', icon: 'FaHtml5',
    ziele: ['HTML-Struktur für Layouts', 'Basis-CSS und Stylesheets', 'JavaScript und TypeScript im Vergleich', 'Frontend-Frameworks (React, Angular) im Überblick'],
  });

  E.bulletsCode({
    titel: 'Semantisches HTML',
    punkte: [
      '**HTML** beschreibt Struktur und Bedeutung, nicht das Aussehen',
      'Semantische Elemente: header, nav, main, section, article, aside, footer',
      'Gut für **Barrierefreiheit** (Screenreader), SEO und Wartbarkeit',
      'Überschriften hierarchisch: h1 → h2 → h3',
      'Pflicht im head: lang, charset, viewport',
    ],
    label: 'frontend-basics/index.html (Auszug)',
    code: `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Stadtbibliothek</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header><h1>Stadtbibliothek</h1><nav>…</nav></header>
  <main>
    <section id="neu">
      <h2>Neuheiten</h2>
      <article class="karte"><h3>Clean Code</h3>…</article>
    </section>
  </main>
  <aside>Öffnungszeiten</aside>
  <footer>Adresse</footer>
  <script src="script.js"></script>
</body>
</html>`,
    codeSize: 12,
  });

  E.bulletsCode({
    titel: 'CSS: Layout mit Grid und Flexbox',
    punkte: [
      '**Selektoren:** Element, .klasse, #id, :hover, [attr]',
      '**Box-Modell:** content, padding, border, margin – box-sizing: border-box',
      '**Grid:** zweidimensionales Seitenraster',
      '**Flexbox:** eindimensional, z. B. Karten in einer Zeile',
      '**Custom Properties:** --primaer für Farben und Abstände',
      '**Media Queries:** responsive Layouts',
    ],
    label: 'frontend-basics/style.css (Auszug)',
    code: `:root { --primaer: #3d7a26; --abstand: 1rem; }

body {
  display: grid;
  grid-template-areas: "kopf kopf"
                       "inhalt seite"
                       "fuss fuss";
  grid-template-columns: 1fr 260px;
}

.karten { display: flex; flex-wrap: wrap; gap: var(--abstand); }
.karte  { flex: 1 1 200px; }
.karte:hover { transform: translateY(-3px); }

@media (max-width: 800px) {
  body { grid-template-areas: "kopf" "inhalt" "seite" "fuss";
         grid-template-columns: 1fr; }
}`,
    codeSize: 12,
  });

  E.bulletsCode({
    titel: 'JavaScript: DOM und Events',
    punkte: [
      '**querySelector** findet Elemente',
      '**createElement, append, remove** verändern das DOM',
      '**addEventListener** reagiert auf click, submit, input …',
      '**preventDefault()** verhindert das Neuladen bei submit',
      '**textContent statt innerHTML** schützt vor XSS',
      'Moderne Syntax: const/let, Arrow Functions, Template Strings, async/await',
    ],
    label: 'frontend-basics/script.js (Auszug)',
    code: `const formular = document.querySelector('#tipp-formular');
const liste = document.querySelector('#tipp-liste');

formular.addEventListener('submit', (event) => {
  event.preventDefault();
  const titel = eingabe.value.trim();
  if (titel === '') return;

  const li = document.createElement('li');
  li.textContent = titel;          // kein innerHTML!

  const x = document.createElement('button');
  x.textContent = '✕';
  x.addEventListener('click', () => li.remove());

  li.append(x);
  liste.append(li);
});`,
  });

  await E.compare({
    titel: 'JavaScript vs. TypeScript',
    links: { icon: 'FaJs', h: 'JavaScript', items: ['Läuft direkt im Browser', 'Dynamisch typisiert: Fehler erst zur Laufzeit', 'Kein Build-Schritt nötig', 'Gut für kleine Skripte und Prototypen'] },
    rechts: { icon: 'FaFileCode', h: 'TypeScript', codeSize: 12, code: `type Genre = 'IT' | 'ROMAN' | 'KRIMI';

interface Buch {
  id: number;
  titel: string;
  genre: Genre;
  verfuegbar: boolean;
}

function beschreibe(b: Buch): string {
  return \`\${b.titel} (\${b.genre})\`;
}
// beschreibe({ titel: 'x' }) → Compilerfehler` },
    fazit: 'TypeScript = JavaScript + statische Typen. Es wird zu JS übersetzt – Standard in Angular, üblich bei React.',
  });

  await E.cards({
    titel: 'Frontend-Frameworks im Überblick',
    karten: [
      { icon: 'FaJs', h: 'Vanilla JS', t: ['Keine Abhängigkeiten', 'Gut für kleine Oberflächen', 'Bei Wachstum: Zustand selbst verwalten'] },
      { icon: 'FaReact', h: 'React', t: ['UI-Bibliothek von Meta', 'Komponenten + JSX, Hooks', 'Riesiges Ökosystem, sehr verbreitet'] },
      { icon: 'FaAngular', h: 'Angular', t: ['Komplettes Framework von Google', 'TypeScript, DI, Routing, Forms', 'Beliebt in großen Enterprise-Teams'] },
      { icon: 'FaVuejs', h: 'Vue', t: ['Progressives Framework', 'Templates + Reaktivität', 'Leichter Einstieg'] },
    ],
    cols: 4,
  });

  await E.uebung({
    nr: 13, titel: 'Stadtbibliothek-Startseite', dauer: '30 min', datei: 'uebungen/13-frontend-grundlagen.md',
    aufgaben: ['Fertige index.html und style.css übernehmen und verstehen', 'Lesetipps-Liste: submit-Event, li mit ✕-Button', 'Zähler, leere Eingaben und Duplikate abfangen', 'Optional: HTML und CSS-Layout selbst bauen', 'Optional: Buch-Interface in TypeScript'],
  });

  // ------------------------------------------------------------ Lektion 14
  await E.chapter({
    nr: 14, tag: 4, titel: 'Integration von Frontend und Backend', icon: 'FaPlug',
    ziele: ['REST-Abfragen aus dem Frontend', 'Daten darstellen, Benutzerinteraktion', 'POST- und DELETE-Requests', 'Komponentenlogik in Angular, Vue oder React'],
  });

  E.flow({
    titel: 'Wie Browser und Spring Boot zusammenspielen',
    schritte: [
      { h: 'index.html + app.js', t: 'aus dem Ordner static/' },
      { h: 'fetch()', t: 'GET/POST/DELETE /api/…, JSON' },
      { h: 'Controller → Service', t: 'Validierung, Logik, DB' },
      { h: 'JSON / ProblemDetail', t: '200, 201, 204 – oder 400, 404, 409' },
      { h: 'DOM aktualisieren', t: 'Tabelle, Meldungen, Live-Ereignisse' },
    ],
    unten: [
      '**Gleicher Origin** (Frontend unter static/) → keine CORS-Konfiguration nötig',
      'Separates Frontend (z. B. Vite auf Port 5173) → **Dev-Proxy** oder CORS im Backend freigeben',
      'Fehler immer anzeigen: **detail** und **felder** aus dem ProblemDetail',
    ],
  });

  E.bulletsCode({
    titel: 'fetch: GET, POST, DELETE',
    punkte: [
      '**fetch** liefert ein Promise – mit async/await gut lesbar',
      '**response.ok** prüfen: fetch wirft bei 4xx/5xx keinen Fehler!',
      'Bei 204 gibt es keinen Body',
      'POST: **Content-Type: application/json** und JSON.stringify',
      'Eine Hilfsfunktion api() bündelt die Fehlerbehandlung',
    ],
    label: 'static/app.js (Auszug)',
    code: `async function api(pfad, optionen = {}) {
  const antwort = await fetch('/api' + pfad, {
    headers: { 'Content-Type': 'application/json' },
    ...optionen,
  });
  if (antwort.status === 204) return null;
  const daten = await antwort.json();
  if (!antwort.ok) throw new Error(daten.detail);
  return daten;
}

const seite = await api('/buecher?page=0&size=5&sort=titel');
zeigeBuecher(seite.content);

await api('/buecher', { method: 'POST',
                        body: JSON.stringify(neuesBuch) });

await api('/buecher/' + id, { method: 'DELETE' });`,
    codeSize: 12,
  });

  E.bulletsCode({
    titel: 'Komponentenlogik mit React',
    punkte: [
      '**Komponente** = Funktion, die UI aus dem State berechnet',
      '**useState:** lokaler Zustand – Änderung löst neues Rendern aus',
      '**useEffect(…, []):** Daten nach dem ersten Rendern laden',
      'State **unveränderlich** aktualisieren (filter, map, Spread)',
      'Angular: Service + HttpClient + ngOnInit; Vue: ref() + onMounted()',
    ],
    label: 'frontend-basics/react/BuchListe.jsx (Auszug)',
    code: `export default function BuchListe() {
  const [buecher, setBuecher] = useState([]);

  useEffect(() => {
    fetch('/api/buecher?size=50')
      .then((r) => r.json())
      .then((d) => setBuecher(d.content));
  }, []);

  async function loeschen(id) {
    await fetch(\`/api/buecher/\${id}\`, { method: 'DELETE' });
    setBuecher((alt) => alt.filter((b) => b.id !== id));
  }

  return (
    <ul>
      {buecher.map((b) => (
        <li key={b.id}>{b.titel}
          <button onClick={() => loeschen(b.id)}>Löschen</button>
        </li>))}
    </ul>
  );
}`,
    codeSize: 12,
    notes: 'Nur als kurze Live-Demo zeigen, die eigene Komponente ist optional (Übung 14, Aufgabe 4). Bei Zeitdruck überspringen.',
  });

  await E.uebung({
    nr: 14, titel: 'Die Bibliotheks-Oberfläche', dauer: '45 min', datei: 'uebungen/14-integration-frontend-backend.md',
    aufgaben: ['Fertige index.html und style.css übernehmen', 'api()-Hilfsfunktion mit Fehlerbehandlung', 'Bücherliste mit Status-Badge laden', 'Formular „Neues Buch“ (POST) mit Fehleranzeige', 'Optional: Blättern, Suche, Löschen, Live-Update, React'],
  });

  // ------------------------------------------------------------ Lektion 15
  await E.chapter({
    nr: 15, tag: 4, titel: 'Debugging und Logging', icon: 'FaBug',
    ziele: ['Mit dem IDE-Debugger arbeiten', 'Mit SLF4J loggen (Logback oder Log4j2)', 'Log-Level und Log-Ziele konfigurieren'],
  });

  await E.cards({
    titel: 'Der Debugger – Ihr wichtigstes Werkzeug',
    karten: [
      { icon: 'FaCircleXmark', h: 'Breakpoints', t: ['Zeilen-Breakpoint', 'Bedingter Breakpoint (n == 4.0)', 'Exception-Breakpoint'] },
      { icon: 'FaArrowRight', h: 'Schrittweise', t: ['Step Over: Zeile ausführen', 'Step Into: in die Methode', 'Step Out, Resume'] },
      { icon: 'FaMagnifyingGlass', h: 'Untersuchen', t: ['Variablen und Watches', 'Evaluate Expression', 'Call Stack lesen'] },
      { icon: 'FaLightbulb', h: 'Strategie', t: ['Fehler reproduzieren', 'Hypothese bilden und prüfen', 'Mit einem Test absichern'] },
    ],
    notes: 'Live: NotenStatistik (lektion15) debuggen. Im Call Stack der Spring-App die $$SpringCGLIB$$-Proxies zeigen (Transaktionen).',
  });

  E.bulletsCode({
    titel: 'Logging mit SLF4J',
    punkte: [
      '**SLF4J** ist die Fassade, **Logback** die Implementierung (Spring-Boot-Standard); Log4j2 ist austauschbar',
      'Level: **TRACE < DEBUG < INFO < WARN < ERROR**',
      '**Platzhalter {}** statt String-Verkettung',
      'Exception als **letztes Argument** → Stacktrace im Log',
      'Keine Passwörter, Tokens oder personenbezogenen Daten loggen',
    ],
    label: 'BuchService.java + application.properties',
    code: `private static final Logger log =
        LoggerFactory.getLogger(BuchService.class);

log.debug("Suche titel='{}', genre={}", titel, genre);
log.info("Buch angelegt: {}", gespeichert);
log.warn("Senden an {} fehlgeschlagen", sessionId);
log.error("Import von {} fehlgeschlagen", datei, e);

# application.properties
logging.level.root=INFO
logging.level.de.schulung.bibliothek=DEBUG
logging.file.name=logs/bibliothek.log
#logging.level.org.hibernate.SQL=DEBUG
#logging.level.org.hibernate.orm.jdbc.bind=TRACE`,
  });

  await E.uebung({
    nr: 15, titel: 'Fehler finden, sinnvoll loggen', dauer: '30 min', datei: 'uebungen/15-debugging-logging.md',
    aufgaben: ['NotenStatistik: drei Fehler nur mit dem Debugger finden', 'Logger in BuchService einbauen', 'Log-Level und Log-Datei konfigurieren', 'Optional: Spring-App debuggen, SQL-Log', 'Optional: fünf Logging-Fehler erkennen, Log4j2'],
  });

  // ------------------------------------------------------------ Lektion 16
  await E.chapter({
    nr: 16, tag: 4, titel: 'Testing und Clean Code', icon: 'FaVial',
    ziele: ['Unit-Tests mit JUnit', 'Integrationstests mit Spring Boot', 'Lesbarkeit, Duplikate und Benennung verbessern', 'Refactoring nach Clean-Code-Prinzipien'],
  });

  E.flow({
    titel: 'Die Testpyramide in Spring Boot',
    schritte: [
      { h: 'Unit-Tests', t: 'JUnit 5 + AssertJ + Mockito · Millisekunden · viele' },
      { h: '@WebMvcTest', t: 'nur die Web-Schicht, Service als @MockitoBean' },
      { h: '@DataJpaTest', t: 'nur JPA + H2, Rollback nach jedem Test' },
      { h: '@SpringBootTest', t: 'ganze Anwendung · Sekunden · wenige' },
    ],
    unten: [
      'Je weiter rechts, desto **realistischer**, aber **langsamer** und aufwendiger',
      'Struktur jedes Tests: **Arrange – Act – Assert**; ein Verhalten pro Test; sprechende Namen',
      'Spring Boot 4: Test-Starter pro Technologie, z. B. spring-boot-starter-webmvc-test und -data-jpa-test',
    ],
  });

  await E.compare({
    titel: 'Unit-Test und Web-Slice-Test',
    links: { icon: 'FaVial', h: 'Mockito-Unit-Test', codeSize: 11, code: `@ExtendWith(MockitoExtension.class)
class AusleiheServiceTest {
  @Mock AusleiheRepository repo;

  @Test
  void bereitsAusgeliehen_Konflikt() {
    when(repo.existsByBuchIdAnd...(1L))
        .thenReturn(true);

    assertThatThrownBy(() ->
        service.ausleihen(buch, "anna"))
      .isInstanceOf(KonfliktException.class);
    verify(repo, never()).save(any());
  }
}` },
    rechts: { icon: 'FaServer', h: '@WebMvcTest mit MockMvc', codeSize: 11, code: `@WebMvcTest(BuchController.class)
class BuchControllerTest {
  @Autowired MockMvc mockMvc;
  @MockitoBean BuchService buchService;

  @Test
  void unbekannt_404() throws Exception {
    when(buchService.finde(99L)).thenThrow(
      new NichtGefundenException("…"));

    mockMvc.perform(get("/api/buecher/99"))
      .andExpect(status().isNotFound())
      .andExpect(jsonPath("$.detail")
                     .exists());
  }
}` },
  });

  await E.cards({
    titel: 'Clean Code: Smells und Gegenmittel',
    karten: [
      { icon: 'FaPenToSquare', h: 'Benennung', t: ['calc(l), r, p, d, x → gesamtGebuehr(ausleihen)', 'Namen verraten die Absicht'] },
      { icon: 'FaRotate', h: 'Duplikate', t: ['Fast gleicher Buch- und DVD-Zweig', '→ Daten ins Enum, eine Formel'] },
      { icon: 'FaKey', h: 'Magic Values', t: ['"B", 0.5, 10 im Code verteilt', '→ Enum, benannte Konstanten'] },
      { icon: 'FaBroom', h: 'Kleine Methoden', t: ['Parsen, Rechnen, Summieren getrennt', 'Eine Ebene der Abstraktion'] },
      { icon: 'FaCubes', h: 'Typen statt Strings', t: ['"B;3;true" → record Ausleihe', 'Primitive Obsession vermeiden'] },
      { icon: 'FaTriangleExclamation', h: 'Fehler sichtbar machen', t: ['System.out.println("Fehler!!") → Exception', 'Nie still verschlucken'] },
    ],
    notes: 'Refactoring-Regel: erst Charakterisierungstests schreiben, dann in kleinen Schritten umbauen, nach jedem Schritt Tests grün.',
  });

  await E.compare({
    titel: 'Refactoring: vorher und nachher',
    notes: 'Als Live-Demo mit GebuehrenRechnerTest zeigen. Die eigene Umsetzung ist optional (Übung 16, Aufgabe 4).',
    links: { icon: 'FaCircleXmark', h: 'Vorher', codeSize: 11, code: `public double calc(List<String> l) {
  double r = 0;
  for (int i = 0; i < l.size(); i++) {
    String[] p = l.get(i).split(";");
    int d = Integer.parseInt(p[1]);
    if (p[0].equals("B")) {
      if (d > 0) {
        double x = d * 0.5;
        if (x > 10) x = 10;
        if (p[2].equals("true")) x = x * 0.5;
        r = r + x;
      }
    } else if (p[0].equals("D")) {
      … // fast identisch
    } else { System.out.println("Fehler!!"); }
  }
  return r;
}` },
    rechts: { icon: 'FaCircleCheck', h: 'Nachher', codeSize: 11, code: `public double gesamtGebuehr(List<Ausleihe> a) {
  return a.stream()
          .mapToDouble(this::gebuehr)
          .sum();
}

double gebuehr(Ausleihe a) {
  if (a.tageZuSpaet() <= 0) return 0.0;
  double gebuehr = Math.min(
      a.tageZuSpaet() * a.typ().gebuehrProTag(),
      HOECHSTGEBUEHR_PRO_MEDIUM);
  return a.premiumMitglied()
      ? gebuehr * PREMIUM_RABATT
      : gebuehr;
}` },
  });

  await E.uebung({
    nr: 16, titel: 'Tests schreiben und sicher refaktorieren', dauer: '60 min', datei: 'uebungen/16-testing-clean-code.md',
    aufgaben: ['AusleiheTest: Domänenlogik ohne Spring', 'AusleiheServiceTest mit Mockito und fester Clock (Test 1 und 2)', '@WebMvcTest: GET mit 200 und 404', 'Optional: @DataJpaTest, Integrationstest mit MockMvc', 'Optional: Gebuehren schrittweise refaktorieren'],
  });

  // ------------------------------------------------------------ Lektion 17
  await E.chapter({
    nr: 17, tag: 4, titel: 'Architekturgrundlagen und KI-Do\'s und Don\'ts', icon: 'FaRobot',
    ziele: ['Einfache Architekturkonzepte einordnen', 'Pakete nach Fachlichkeit schneiden', 'KI in der Softwareentwicklung verantwortungsvoll nutzen'],
  });

  await E.cards({
    titel: 'Architekturstile im Überblick',
    karten: [
      { icon: 'FaLayerGroup', h: 'Schichten', t: 'Controller → Service → Repository. Einfach und verbreitet; Gefahr: „Anemic Domain Model“.' },
      { icon: 'FaShieldHalved', h: 'Hexagonal', t: 'Domäne im Zentrum, Ports und Adapter für DB, Web und Messaging. Gut testbar, technikunabhängig.' },
      { icon: 'FaCubes', h: 'Modulith', t: 'Ein Deployment, klar getrennte fachliche Module (Spring Modulith). Oft der beste Start.' },
      { icon: 'FaSitemap', h: 'Microservices', t: 'Unabhängig deploybare Dienste. Skalierung und Team-Autonomie – aber verteilte Komplexität.' },
    ],
    notes: 'Kernbotschaft: Architektur folgt den Anforderungen. Für die Bibliotheks-App wäre ein Microservice-Schnitt Overengineering.',
  });

  await E.compare({
    titel: 'Paketstruktur: nach Technik oder nach Fachlichkeit?',
    links: { icon: 'FaLayerGroup', h: 'Package by Layer', code: `controller/
  BuchController
  AusleiheController
service/
  BuchService
  AusleiheService
repository/
  BuchRepository …`, codeSize: 13 },
    rechts: { icon: 'FaPuzzlePiece', h: 'Package by Feature', code: `buch/
  BuchController, BuchService,
  BuchRepository, Buch, BuchDto
ausleihe/
  AusleiheController, AusleiheFacade,
  AusleiheService, Ausleihe …
websocket/
config/`, codeSize: 13 },
    fazit: 'Nach Fachlichkeit: Änderungen bleiben lokal, Interna können package-private werden, Module lassen sich später herauslösen.',
  });

  await E.compare({
    titel: 'KI-Assistenten: Do\'s und Don\'ts',
    links: { icon: 'FaCircleCheck', h: 'Do', items: ['Für Boilerplate, Tests, Regex, Doku und Erklärungen nutzen', 'Kontext geben: Versionen (Spring Boot 4, Java 25), Konventionen', 'Jeden Vorschlag lesen, verstehen, testen und reviewen', 'Kleine, überprüfbare Schritte anfordern', 'Freigegebene Tools mit Firmenvertrag nutzen'] },
    rechts: { icon: 'FaCircleXmark', h: 'Don\'t', items: ['Keine Secrets, Kunden- oder personenbezogenen Daten eingeben', 'Code nicht blind übernehmen – KIs erfinden auch APIs', 'Sicherheitskritisches (Auth, SQL, Krypto) nicht ungeprüft übernehmen', 'Lizenzen und Herkunft nicht ignorieren', 'Das eigene Lernen nicht auslagern'] },
  });

  await E.uebung({
    nr: 17, titel: 'Architektur bewerten, KI-Code reviewen', dauer: '15 min', datei: 'uebungen/17-architektur-ki.md',
    aufgaben: ['KI-generierten SearchController reviewen (≥ 6 Probleme)', 'Funde gemeinsam besprechen', 'Optional: verbesserte Version schreiben', 'Optional: ADR – WebSocket oder STOMP-Broker?'],
  });

  // ------------------------------------------------------------ Lektion 18
  await E.chapter({
    nr: 18, tag: 4, titel: 'Abschluss und Wiederholung', icon: 'FaFlagCheckered',
    ziele: ['Schnellquiz zu allen Themen', 'Abschließendes Code-Beispiel quer durch alle Schichten', 'Feedbackrunde', 'Ausblick auf weiterführende Themen'],
  });

  E.quiz({
    titel: 'Schnellquiz',
    fragen: [
      '== oder equals – was vergleicht was?',
      'Abstrakte Klasse vs. Interface: zwei Unterschiede?',
      'Welche Collection vermeidet Duplikate und sortiert?',
      'Was ergibt List.of(1,2,3).stream().map(x -> x*2).filter(x -> x>2).toList()?',
      'Was ist Dependency Injection – und welche Variante ist empfohlen?',
      'Welcher Bean-Scope ist der Standard?',
      'Warum @Enumerated(EnumType.STRING)?',
      'Status-Codes für: angelegt, gelöscht, Validierungsfehler, Konflikt?',
      'Wann WebSocket statt REST?',
      'Warum textContent statt innerHTML?',
      'Wie loggt man eine Exception mit SLF4J richtig?',
      '@WebMvcTest vs. @SpringBootTest – was startet jeweils?',
    ],
    notes: 'Lösungen in uebungen/18-abschluss-wiederholung.md. Gerne als Teams gegeneinander spielen.',
  });

  E.flow({
    titel: 'Abschlussbeispiel: Ausleihe verlängern',
    notes: 'Ca. 20 Minuten: gemeinsam durch das fertige Feature in code/bibliothek-api gehen und per curl testen. Eigene Umsetzung zum Nacharbeiten.',
    schritte: [
      { h: 'Entity', t: 'kannVerlaengertWerden(), verlaengern()' },
      { h: 'Properties', t: 'verlaengerung-tage=14' },
      { h: 'Service', t: 'Regel prüfen → 409' },
      { h: 'Facade', t: 'WebSocket: VERLAENGERT' },
      { h: 'REST + Test', t: 'POST …/{id}/verlaengerung' },
    ],
    codeUnten: `public boolean kannVerlaengertWerden(LocalDate heute) {
    return istOffen() && !istUeberfaellig(heute) && verlaengerungen < MAX_VERLAENGERUNGEN;
}

curl -i -X POST localhost:8080/api/ausleihen/1/verlaengerung   # 200, faelligAm + 14 Tage
curl -i -X POST localhost:8080/api/ausleihen/1/verlaengerung   # 409, bereits verlängert`,
    codeSize: 13,
  });

  await E.cards({
    titel: 'Ausblick: wie es weitergeht',
    karten: [
      { icon: 'FaShieldHalved', h: 'Spring Security', t: 'Login, Rollen, JWT/OAuth2, Methodensicherheit' },
      { icon: 'FaDatabase', h: 'Migrationen & Testcontainers', t: 'Flyway/Liquibase; echte PostgreSQL im Test per Docker' },
      { icon: 'FaCubes', h: 'Spring Modulith & ArchUnit', t: 'Architekturregeln automatisiert prüfen' },
      { icon: 'FaMagnifyingGlass', h: 'Observability', t: 'Actuator, Micrometer, OpenTelemetry, zentrales Logging' },
      { icon: 'FaCodeBranch', h: 'CI/CD', t: 'Build, Tests und Qualitätsprüfung automatisieren (GitHub Actions, GitLab CI)' },
      { icon: 'FaReact', h: 'Frontend vertiefen', t: 'React oder Angular mit TypeScript, Routing, State-Management' },
    ],
  });

  E.section('Abschluss');
  const s = E.slide('TITEL');
  s.addText('Vielen Dank!', { placeholder: 'title' });
  s.addText('Feedbackrunde: Was nehmen Sie mit? Was hat gefehlt?', { placeholder: 'body' });
  s.addText('Alle Übungen mit Lösungen: uebungen/ · Lösungscode: code/', { placeholder: 'meta' });
  await E.iconCircle(s, 'FaGraduationCap', 10.9, 0.8, 1.5, E.C.accent1, E.HEX.lt1);
  s.addNotes('Erwartungen vom ersten Tag aufgreifen: Was wurde erreicht? Teilnahmezertifikat und Feedbackbogen.');
};
