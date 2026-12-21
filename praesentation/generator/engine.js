// Generator-Engine für die Schulungspräsentation (pptxgenjs, strukturierter Aufbau)
const pptxgen = require('pptxgenjs');
const React = require('react');
const ReactDOMServer = require('react-dom/server');
const sharp = require('sharp');
const fa = require('react-icons/fa6');

const THEME = {
  name: 'Java Spring Fullstack',
  headFontFace: 'Arial',
  bodyFontFace: 'Calibri',
  colors: {
    dk1: '1F2A2E', lt1: 'FFFFFF', dk2: '33454B', lt2: 'EEF3EF',
    accent1: '3D7A26', accent2: '6DB33F', accent3: 'E76F00', accent4: '5382A1',
    accent5: 'B3261E', accent6: '8A9A9F', hlink: '3D7A26', folHlink: '5382A1',
  },
};
const HEX = THEME.colors;
const CODE_FONT = 'Courier New';
const W = 13.333;
const H = 7.5;
const MX = 0.6;            // Seitenrand
const CW = W - 2 * MX;     // Inhaltsbreite
const TOP = 1.45;          // Beginn Inhaltsbereich
const BOTTOM = 6.85;       // Ende Inhaltsbereich

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = 'Java/Spring Fullstack – alles für den Praxisalltag';
pres.subject = '4-Tage-Schulung';
pres.author = 'Schulungsteam';
const C = pres.SchemeColor;

// ---------------------------------------------------------------- Icons
const iconCache = new Map();
async function icon(name, color) {
  const key = name + color;
  if (iconCache.has(key)) return iconCache.get(key);
  const Comp = fa[name];
  if (!Comp) throw new Error('Icon fehlt: ' + name);
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: '#' + color, size: 256 }));
  const png = await sharp(Buffer.from(svg)).resize(256, 256, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const data = 'image/png;base64,' + png.toString('base64');
  iconCache.set(key, data);
  return data;
}

// ---------------------------------------------------------------- Layouts
function footer() {
  return [
    { text: { text: 'Java/Spring Fullstack · Schulung', options: { x: MX, y: 7.0, w: 6, h: 0.3, fontSize: 10, color: C.text2, margin: 0 } } },
  ];
}

pres.defineSlideMaster({
  title: 'TITEL',
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: 0.8, y: 2.3, w: 11.7, h: 1.6, fontSize: 44, bold: true, color: C.background1, valign: 'bottom', align: 'left', margin: 0 }, text: '' } },
    { placeholder: { options: { name: 'body', type: 'body', x: 0.8, y: 4.05, w: 11.7, h: 0.9, fontSize: 22, color: C.accent2, valign: 'top', margin: 0 }, text: '' } },
    { placeholder: { options: { name: 'meta', type: 'body', x: 0.8, y: 5.9, w: 11.7, h: 0.6, fontSize: 14, color: C.background2, valign: 'top', margin: 0 }, text: '' } },
  ],
});

pres.defineSlideMaster({
  title: 'KAPITEL',
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: 'kicker', type: 'body', x: 0.8, y: 0.9, w: 8, h: 0.45, fontSize: 16, bold: true, color: C.accent2, margin: 0 }, text: '' } },
    { placeholder: { options: { name: 'title', type: 'title', x: 0.8, y: 1.4, w: 8.4, h: 1.5, fontSize: 38, bold: true, color: C.background1, valign: 'top', align: 'left', margin: 0 }, text: '' } },
    { placeholder: { options: { name: 'body', type: 'body', x: 0.8, y: 3.25, w: 8.2, h: 3.4, fontSize: 17, color: C.background2, valign: 'top', margin: 0 }, text: '' } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.6, h: 0.3, fontSize: 10, color: C.accent6, align: 'right' },
});

pres.defineSlideMaster({
  title: 'INHALT',
  background: { color: C.background1 },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: MX, y: 0.35, w: CW, h: 0.85, fontSize: 32, bold: true, color: C.text1, valign: 'middle', align: 'left', margin: 0 }, text: '' } },
    ...footer(),
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.6, h: 0.3, fontSize: 10, color: C.text2, align: 'right' },
});

pres.defineSlideMaster({
  title: 'UEBUNG',
  background: { color: C.background2 },
  objects: [
    { placeholder: { options: { name: 'kicker', type: 'body', x: MX, y: 0.35, w: 6, h: 0.4, fontSize: 14, bold: true, color: C.accent1, margin: 0 }, text: '' } },
    { placeholder: { options: { name: 'title', type: 'title', x: MX, y: 0.75, w: CW, h: 0.8, fontSize: 32, bold: true, color: C.text1, valign: 'middle', align: 'left', margin: 0 }, text: '' } },
    ...footer(),
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.6, h: 0.3, fontSize: 10, color: C.text2, align: 'right' },
});

// ---------------------------------------------------------------- Sektionen
let currentSection = null;
function section(title) {
  pres.addSection({ title });
  currentSection = title;
}
function slide(masterName) {
  return pres.addSlide({ masterName, sectionTitle: currentSection });
}

// ---------------------------------------------------------------- Bausteine
// **fett** beliebig im Text; alle Runs eines Absatzes tragen dieselben Absatz-Optionen
function inlineRuns(text, base, last) {
  const parts = text.split(/\*\*/);
  const runs = [];
  parts.forEach((part, i) => {
    if (!part) return;
    // Nur der erste Run trägt die Absatz-Optionen (Bullet, Einzug, Abstand)
    const o = runs.length === 0
      ? { ...base, bold: i % 2 === 1, breakLine: false }
      : { fontSize: base.fontSize, color: base.color, bold: i % 2 === 1, breakLine: false };
    runs.push({ text: part, options: o });
  });
  if (!runs.length) runs.push({ text: ' ', options: { ...base } });
  runs[runs.length - 1].options.breakLine = !last;
  return runs;
}

function bulletRuns(items, opts = {}) {
  const size = opts.fontSize || 16;
  const runs = [];
  items.forEach((it, i) => {
    const o = typeof it === 'string' ? { t: it } : it;
    const last = i === items.length - 1;
    const base = {
      bullet: opts.noBullet ? false : { indent: 18 },
      indentLevel: o.sub ? 1 : 0,
      fontSize: o.sub ? size - 2 : size,
      color: o.sub ? (opts.subColor || C.text2) : (opts.color || C.text1),
      paraSpaceAfter: opts.space ?? 8,
    };
    runs.push(...inlineRuns(o.t, base, last));
  });
  return runs;
}

function addBullets(s, items, x, y, w, h, opts = {}) {
  s.addText(bulletRuns(items, opts), { x, y, w, h, valign: 'top', margin: [2, 4, 2, 0], isTextBox: true, objectName: opts.name || 'Aufzählung' });
}

function codeRuns(code, size) {
  const lines = code.replace(/\s+$/, '').split('\n');
  return lines.map((line, i) => {
    const trimmed = line.trim();
    let color = C.background2;
    if (/^(\/\/|#|--|\/\*|\*|<!--)/.test(trimmed)) color = C.accent2;
    else if (/^@[\w.]+(\(.*\))?$/.test(trimmed)) color = C.accent3;
    return { text: line.length ? line : ' ', options: { color, fontFace: CODE_FONT, fontSize: size, breakLine: i < lines.length - 1 } };
  });
}

function addCode(s, code, x, y, w, h, opts = {}) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: C.text1 }, line: { color: C.text1 }, rectRadius: 0.08, objectName: 'Codehintergrund' });
  let ty = y + 0.12;
  let th = h - 0.24;
  if (opts.label) {
    s.addText(opts.label, { x: x + 0.25, y: y + 0.12, w: w - 0.5, h: 0.3, fontSize: 11, bold: true, color: C.accent6, margin: 0, isTextBox: true, objectName: 'Codetitel' });
    ty += 0.32;
    th -= 0.32;
  }
  const lines = code.replace(/\s+$/, '').split('\n');
  const maxLen = Math.max(...lines.map((l) => l.length));
  const byHeight = (th * 72) / (lines.length * 1.05 * 1.2);
  const byWidth = ((w - 0.5) * 72) / (maxLen * 0.6);
  const size = Math.max(9, Math.min(opts.fontSize || 14, Math.floor(byHeight * 2) / 2, Math.floor(byWidth * 2) / 2));
  s.addText(codeRuns(code, size), { x: x + 0.2, y: ty, w: w - 0.4, h: th, valign: 'top', margin: [2, 4, 2, 4], lineSpacingMultiple: 1.05, isTextBox: true, objectName: 'Code' });
}

async function iconCircle(s, name, x, y, d, fillScheme, iconHex) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fillScheme }, line: { color: fillScheme }, objectName: 'Iconkreis' });
  const pad = d * 0.24;
  s.addImage({ data: await icon(name, iconHex), x: x + pad, y: y + pad, w: d - 2 * pad, h: d - 2 * pad, altText: name, objectName: 'Icon' });
}

function title(s, t) {
  s.addText(t, { placeholder: 'title' });
}

// ---------------------------------------------------------------- Folientypen

// Titelfolie
async function titleSlide({ titel, untertitel, meta, notes }) {
  const s = slide('TITEL');
  s.addText(titel, { placeholder: 'title' });
  s.addText(untertitel, { placeholder: 'body' });
  s.addText(meta, { placeholder: 'meta' });
  await iconCircle(s, 'FaMugHot', 10.9, 0.8, 1.5, C.accent1, HEX.lt1);
  if (notes) s.addNotes(notes);
}

// Kapiteltrenner: Nummer groß rechts, Lernziele links
async function chapter({ nr, tag, titel, ziele, icon: ic, notes }) {
  section(`${String(nr).padStart(2, '0')} ${titel}`);
  const s = slide('KAPITEL');
  s.addText(`Tag ${tag} · Lektion ${nr}`, { placeholder: 'kicker' });
  s.addText(titel, { placeholder: 'title' });
  s.addText(bulletRuns(ziele, { color: C.background2, fontSize: 17, space: 10 }), { placeholder: 'body' });
  s.addShape(pres.shapes.OVAL, { x: 9.75, y: 1.6, w: 2.9, h: 2.9, fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: 'Kapitelkreis' });
  s.addText(String(nr).padStart(2, '0'), { x: 9.75, y: 1.6, w: 2.9, h: 2.9, fontSize: 80, bold: true, color: C.background1, align: 'center', valign: 'middle', margin: 0, fontFace: THEME.headFontFace, isTextBox: true, objectName: 'Kapitelnummer' });
  if (ic) {
    s.addShape(pres.shapes.OVAL, { x: 11.75, y: 4.15, w: 1.0, h: 1.0, fill: { color: C.accent3 }, line: { color: C.text1, width: 3 }, objectName: 'Kapitelicon' });
    s.addImage({ data: await icon(ic, HEX.lt1), x: 11.99, y: 4.39, w: 0.52, h: 0.52, altText: ic, objectName: 'Icon' });
  }
  s.addText('Lernziele', { x: 0.8, y: 2.95, w: 4, h: 0.3, fontSize: 12, bold: true, color: C.accent6, margin: 0, isTextBox: true, objectName: 'Lernziele-Label' });
  if (notes) s.addNotes(notes);
}

// Aufzählung links, Code rechts
function bulletsCode({ titel, punkte, code, label, codeSize, split = 0.40, notes }) {
  const s = slide('INHALT');
  title(s, titel);
  const lw = CW * split - 0.15;
  addBullets(s, punkte, MX, TOP + 0.05, lw, BOTTOM - TOP - 0.05, { fontSize: 17, space: 10 });
  addCode(s, code, MX + CW * split + 0.15, TOP, CW * (1 - split) - 0.15, BOTTOM - TOP, { label, fontSize: codeSize });
  if (notes) s.addNotes(notes);
}

// Reine Aufzählung mit Icon-Spalte rechts als Akzent
async function bulletsIcon({ titel, punkte, ic, notes, fontSize }) {
  const s = slide('INHALT');
  title(s, titel);
  addBullets(s, punkte, MX, TOP + 0.05, 8.4, BOTTOM - TOP - 0.05, { fontSize: fontSize || 18, space: 12 });
  s.addShape(pres.shapes.RECTANGLE, { x: 9.6, y: TOP, w: 3.13, h: BOTTOM - TOP, fill: { color: C.background2 }, line: { color: C.background2 }, objectName: 'Akzentfläche' });
  await iconCircle(s, ic, 10.27, 3.05, 1.8, C.accent1, HEX.lt1);
  if (notes) s.addNotes(notes);
}

// Karten-Raster mit Icons
async function cards({ titel, karten, cols, notes, intro }) {
  const s = slide('INHALT');
  title(s, titel);
  const n = karten.length;
  const c = cols || (n <= 3 ? n : n === 4 ? 2 : 3);
  const rows = Math.ceil(n / c);
  const gap = 0.3;
  let top = TOP;
  if (intro) {
    s.addText(intro, { x: MX, y: TOP, w: CW, h: 0.45, fontSize: 16, color: C.text2, margin: 0, isTextBox: true, objectName: 'Einleitung' });
    top += 0.6;
  }
  const cw = (CW - gap * (c - 1)) / c;
  const ch = (BOTTOM - top - gap * (rows - 1)) / rows;
  for (let i = 0; i < n; i++) {
    const k = karten[i];
    const x = MX + (i % c) * (cw + gap);
    const y = top + Math.floor(i / c) * (ch + gap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: cw, h: ch, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.1, objectName: 'Karte ' + (i + 1) });
    const d = 0.62;
    await iconCircle(s, k.icon || 'FaCircleCheck', x + 0.25, y + 0.25, d, k.farbe || C.accent1, HEX.lt1);
    s.addText(k.h, { x: x + 0.25 + d + 0.18, y: y + 0.25, w: cw - d - 0.7, h: d, fontSize: 18, bold: true, color: C.text1, valign: 'middle', margin: 0, isTextBox: true, objectName: 'Kartentitel' });
    const body = Array.isArray(k.t)
      ? bulletRuns(k.t, { fontSize: c >= 4 ? 15 : 16, space: 6 })
      : [{ text: k.t, options: { fontSize: c >= 4 ? 15 : 16, color: C.text2 } }];
    s.addText(body, { x: x + 0.25, y: y + 0.25 + d + 0.12, w: cw - 0.5, h: ch - d - 0.55, valign: 'top', margin: 0, isTextBox: true, objectName: 'Kartentext' });
  }
  if (notes) s.addNotes(notes);
}

// Zwei Spalten gegenüberstellen
async function compare({ titel, links, rechts, notes, fazit }) {
  const s = slide('INHALT');
  title(s, titel);
  const gap = 0.4;
  const w = (CW - gap) / 2;
  const bottom = fazit ? BOTTOM - 0.75 : BOTTOM;
  const cols = [[links, MX, C.accent4], [rechts, MX + w + gap, C.accent1]];
  for (const [col, x, farbe] of cols) {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: TOP, w, h: bottom - TOP, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.1, objectName: 'Spalte' });
    await iconCircle(s, col.icon, x + 0.3, TOP + 0.25, 0.7, farbe, HEX.lt1);
    s.addText(col.h, { x: x + 1.2, y: TOP + 0.25, w: w - 1.5, h: 0.7, fontSize: 22, bold: true, color: C.text1, valign: 'middle', margin: 0, isTextBox: true, objectName: 'Spaltentitel' });
    if (col.code) {
      addCode(s, col.code, x + 0.3, TOP + 1.15, w - 0.6, bottom - TOP - 1.4, { fontSize: col.codeSize || 12 });
    } else {
      addBullets(s, col.items, x + 0.3, TOP + 1.15, w - 0.6, bottom - TOP - 1.35, { fontSize: 18, space: 12 });
    }
  }
  if (fazit) {
    s.addText([{ text: 'Merke: ', options: { bold: true, color: C.accent1 } }, { text: fazit, options: { color: C.text1 } }],
      { x: MX, y: BOTTOM - 0.55, w: CW, h: 0.55, fontSize: 16, valign: 'middle', margin: 0, isTextBox: true, objectName: 'Fazit' });
  }
  if (notes) s.addNotes(notes);
}

// Prozess / Schichten als Kette von Boxen mit Pfeilen
function flow({ titel, schritte, unten, notes, codeUnten, codeSize }) {
  const s = slide('INHALT');
  title(s, titel);
  const n = schritte.length;
  const arrow = 0.45;
  const bw = (CW - arrow * (n - 1)) / n;
  const by = TOP + 0.2;
  const bh = codeUnten ? 1.75 : 2.3;
  schritte.forEach((st, i) => {
    const x = MX + i * (bw + arrow);
    const fill = i % 2 === 0 ? C.accent1 : C.text2;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: by, w: bw, h: bh, fill: { color: fill }, line: { color: fill }, rectRadius: 0.1, objectName: 'Schritt ' + (i + 1) });
    s.addText([
      { text: st.h, options: { bold: true, fontSize: n > 4 ? 17 : 20, color: C.background1, breakLine: true } },
      { text: st.t || '', options: { fontSize: n > 4 ? 13 : 15, color: C.background2 } },
    ], { x: x + 0.12, y: by + 0.1, w: bw - 0.24, h: bh - 0.2, align: 'center', valign: 'middle', margin: 0, isTextBox: true, objectName: 'Schritttext' });
    if (i < n - 1) {
      s.addShape(pres.shapes.RIGHT_ARROW, { x: x + bw + 0.07, y: by + bh / 2 - 0.18, w: arrow - 0.14, h: 0.36, fill: { color: C.accent3 }, line: { color: C.accent3 }, objectName: 'Pfeil' });
    }
  });
  const restY = by + bh + 0.35;
  if (codeUnten) {
    addCode(s, codeUnten, MX, restY, CW, BOTTOM - restY, { fontSize: codeSize || 13 });
  } else if (unten) {
    addBullets(s, unten, MX, restY, CW, BOTTOM - restY, { fontSize: 17, space: 8 });
  }
  if (notes) s.addNotes(notes);
}

// Code über die ganze Breite mit kurzer Erklärung rechts
function codeSlide({ titel, code, label, hinweise, codeSize, notes }) {
  const s = slide('INHALT');
  title(s, titel);
  const cw = hinweise ? CW * 0.66 : CW;
  addCode(s, code, MX, TOP, cw, BOTTOM - TOP, { label, fontSize: codeSize });
  if (hinweise) {
    addBullets(s, hinweise, MX + cw + 0.35, TOP + 0.05, CW - cw - 0.35, BOTTOM - TOP - 0.05, { fontSize: 15, space: 10 });
  }
  if (notes) s.addNotes(notes);
}

// Tabelle
function table({ titel, kopf, zeilen, breiten, notes, fontSize }) {
  const s = slide('INHALT');
  title(s, titel);
  const fs = fontSize || 17;
  const rows = [
    kopf.map((k) => ({ text: k, options: { bold: true, color: C.background1, fill: { color: C.text1 }, fontSize: fs } })),
    ...zeilen.map((z, ri) => z.map((c, ci) => ({ text: c, options: { color: C.text1, fill: { color: ri % 2 ? C.background1 : C.background2 }, fontSize: fs, bold: ci === 0 } }))),
  ];
  s.addTable(rows, { x: MX, y: TOP, w: CW, colW: breiten, border: { type: 'solid', pt: 0.5, color: HEX.lt2 }, margin: [7, 8, 7, 8], valign: 'middle', objectName: 'Tabelle' });
  if (notes) s.addNotes(notes);
}

// Übungsfolie am Kapitelende
async function uebung({ nr, titel, aufgaben, datei, dauer, notes }) {
  const s = slide('UEBUNG');
  s.addText(`Übung · Lektion ${nr}${dauer ? ' · ca. ' + dauer : ''}`, { placeholder: 'kicker' });
  s.addText(titel, { placeholder: 'title' });
  const top = 1.8;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: MX, y: top, w: 8.6, h: BOTTOM - top, fill: { color: C.background1 }, line: { color: C.background1 }, rectRadius: 0.1, objectName: 'Aufgabenkarte' });
  const runs = [];
  aufgaben.forEach((a, i) => {
    runs.push({ text: `${i + 1}.  ${a}`, options: { fontSize: 19, color: C.text1, paraSpaceAfter: 16, breakLine: i < aufgaben.length - 1 } });
  });
  s.addText(runs, { x: MX + 0.35, y: top + 0.3, w: 8.0, h: BOTTOM - top - 0.5, valign: 'top', margin: 0, isTextBox: true, objectName: 'Aufgaben' });
  await iconCircle(s, 'FaLaptopCode', 10.05, top + 0.4, 1.6, C.accent1, HEX.lt1);
  s.addText([
    { text: 'Aufgaben & Lösungen', options: { bold: true, fontSize: 14, color: C.text1, breakLine: true } },
    { text: datei, options: { fontSize: 13, color: C.accent1, fontFace: CODE_FONT } },
  ], { x: 9.55, y: top + 2.3, w: 3.2, h: 1.2, align: 'center', valign: 'top', margin: 0, isTextBox: true, objectName: 'Dateihinweis' });
  if (notes) s.addNotes(notes);
}

// Große Aussage / Agenda-artige Tagesübersicht
function agenda({ titel, tage, notes }) {
  const s = slide('INHALT');
  title(s, titel);
  const gap = 0.22;
  const w = (CW - gap * (tage.length - 1)) / tage.length;
  tage.forEach((t, i) => {
    const x = MX + i * (w + gap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: TOP, w, h: 0.95, fill: { color: i % 2 ? C.text2 : C.accent1 }, line: { color: i % 2 ? C.text2 : C.accent1 }, rectRadius: 0.08, objectName: 'Tageskopf' });
    s.addText([
      { text: t.tag, options: { bold: true, fontSize: 20, color: C.background1, breakLine: true } },
      { text: t.motto, options: { fontSize: 12, color: C.background2 } },
    ], { x: x + 0.1, y: TOP + 0.05, w: w - 0.2, h: 0.85, align: 'center', valign: 'middle', margin: 0, isTextBox: true, objectName: 'Tagestitel' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: TOP + 1.1, w, h: BOTTOM - TOP - 1.1, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.08, objectName: 'Tagesinhalt' });
    const runs = t.lektionen.map((l, j) => ({ text: l, options: { fontSize: 15, color: C.text1, paraSpaceAfter: 12, breakLine: j < t.lektionen.length - 1 } }));
    s.addText(runs, { x: x + 0.15, y: TOP + 1.25, w: w - 0.3, h: BOTTOM - TOP - 1.4, valign: 'top', margin: 0, isTextBox: true, objectName: 'Lektionen' });
  });
  if (notes) s.addNotes(notes);
}

// Quiz-Folie: Fragen in zwei Spalten mit Nummernkreisen
function quiz({ titel, fragen, notes }) {
  const s = slide('INHALT');
  title(s, titel);
  const half = Math.ceil(fragen.length / 2);
  const colW = (CW - 0.4) / 2;
  const rowH = (BOTTOM - TOP) / half;
  fragen.forEach((f, i) => {
    const col = i < half ? 0 : 1;
    const row = i % half;
    const x = MX + col * (colW + 0.4);
    const y = TOP + row * rowH;
    s.addShape(pres.shapes.OVAL, { x, y: y + 0.06, w: 0.42, h: 0.42, fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: 'Fragennummer' });
    s.addText(String(i + 1), { x, y: y + 0.06, w: 0.42, h: 0.42, fontSize: 12, bold: true, color: C.background1, align: 'center', valign: 'middle', margin: 0, isTextBox: true, objectName: 'Nummer' });
    s.addText(f, { x: x + 0.55, y, w: colW - 0.55, h: rowH - 0.05, fontSize: 17, color: C.text1, valign: 'top', margin: [3, 0, 0, 0], isTextBox: true, objectName: 'Frage' });
  });
  if (notes) s.addNotes(notes);
}

module.exports = {
  pres, THEME, C, HEX, section, slide, titleSlide, chapter, bulletsCode, bulletsIcon, cards, compare, flow, codeSlide, table, uebung, agenda, quiz,
  addBullets, addCode, iconCircle, title, MX, CW, TOP, BOTTOM,
};
