// Chalk, der Straßenkünstler: reine Regeln ohne Grafik. Zeichenerkennung: chalkzeichen.js, Verbindung zum Spiel: chalkspiel.js
// Werte aus Justins Heldenblatt (30. Dezember), seit dem 30. Dezember, 19 Uhr, mit fünf Zeichnungen, zwei Kombinationen und Spraydose. „eigen“ = unser Startwert.
import { Blaster } from './blaster.js';
export const CHALK = {
  lauf: 6.2, renn: 8.6, sprung: 7.6,
  // Spraydose (Justin, 30. Dezember, 18:43): markiert, macht den Boden bunt, wenig Schaden. farbe und schaden je takt
  spray: { farbe: 1.1, takt: 0.1, schaden: 6, weit: 16, winkel: 0.12, voraus: 0.16 },
  nass: { treffer: 5, dauer: 4, frist: 3, bonus: 1.15, knall: { radius: 2.5, schaden: 30 } },   // treffer: Takte der Dose bis markiert (eigen)
  // Farbe auf dem Boden: er wird schneller, Gegner langsamer (19:02), sie wirkt etwa 20 s (19:59). rutsch: Markierte rutschen aus (18:29). zurueck: so viel Farbe gibt ein Gegner, der darauf fällt
  feld: { dauer: 20, bleibt: 60, radius: 1.15, abstand: 0.75, max: 240, gegner: 0.6, lauf: 1.3, rutsch: { alle: 3.2, liegt: 0.7 }, zurueck: 14 },
  farbe: { max: 200, grenze: 30 },   // grenze: nur gegen Überlast, im Spiel nicht zu erreichen
  // Nichts fließt nach: Ist die Dose leer oder drückt er R, wirft er sie weg und holt eine neue volle (20:07). wechsel: Sekunden, davon wurf: so lange fliegt die alte weg (eigen)
  dose: { wechsel: 1.2, wurf: 0.42 },
  malen: { zeit: 0.35, nah: 16, gegner: 0.45 },   // beim Zeichnen läuft alles langsamer; zu zweit nur die Gegner in der Nähe (19:05)
  groesse: { bezug: 210, min: 0.5, max: 2 },   // größer gemalt = stärker und teurer (19:04). bezug: Bildpunkte für Größe 1 (eigen)
  // Radierer: ein Loch in die Welt (18:46), wischt dabei Geschosse weg. boden: kleine Gegner fallen hinein, große stecken fest
  radierer: { abklingen: 8, weit: 9, winkel: 0.6, zeit: 0.25, breit: 1.8, hoch: 2.4, dauer: 5, tief: 14, nische: 2.2, frei: 6, boden: { radius: 1.35, fall: 0.45, steckt: 2, schaden: 80 } },
  // Gebaut wird nur durch Zeichnen, fünf Formen (18:59). Alle Werte für Größe 1. weit: bis dahin entsteht sie genau am Zielpunkt; weiter weg gezielt: notweit Meter vor ihm (0 = um ihn herum)
  bau: {
    linie: { name: 'WALL', kurz: 'Blocks shots', tut: 'blocks shots for 7 seconds', kosten: 30, dauer: 7, leben: 650, breit: 4, hoch: 2.5, dick: 0.34, weit: 8, notweit: 4 },
    // Der gemalte Kreis wird ein Ball aus Farbe (20:02 und 20:03): rollt los, überrollt Gegner, zieht eine Farbspur, platzt am Ende. gross: Anteil bei großen Gegnern und Bossen, die ihn abprallen lassen. Zahlen eigen
    kreis: { name: 'BALL', kurz: 'Rolls over', tut: 'rolls off, knocks enemies aside and leaves paint', kosten: 45, dauer: 4.5, radius: 1, tempo: 11, lenkt: 1.1, schaden: 200, stoss: 24, hoch: 6, grossStoss: 0.25, platt: 0.9, gross: 0.6, wand: 2, knall: { schaden: 150, radius: 3.5, stoss: 24 }, weit: 4, notweit: 2.2 },
    dreieck: { name: 'BOUNCE', kurz: 'Jump pad', tut: 'step on it and jump 9 metres', kosten: 20, dauer: 12, hoehe: 9, benutzungen: 3, radius: 0.95, weit: 7, notweit: 3 },
    stern: { name: 'POP', kurz: 'Paint bomb', tut: 'grins, then blows up', kosten: 35, dauer: 3, zuender: 0.9, radius: 3.4, schaden: 220, weit: 7, notweit: 5 },   // ohne HAND landet sie nur knapp vor ihm (Justin, 31.12., 00:57); weit wirft die Hand
    hand: { name: 'HAND', kurz: 'Grabs them', tut: 'grabs enemies and squeezes', kosten: 40, dauer: 18, leben: 700, lockt: 14, knack: 0.55, radius: 2.6, zahl: 2, halt: 6, haltGross: 1, schaden: 65, hoch: 1.5, weit: 16, notweit: 5,
      wurf: { weit: 28, ziel: 45, tempo: 32, greifen: 0.3, ausholen: 1.3, schwung: 0.35 }, schnipp: { schaden: 90, stoss: 26, hoch: 7, radius: 3.4, zeit: 0.3 } },
  },
  aufbau: 0.22,
  // Schalter für Infinity (Heldenblatt, Abschnitt 12). Alles 0 = ohne Karten
  karte: { haelt: 0, ansteckung: 0, frei: 0, lebendig: 0, geschwister: 0, meister: 0 },
  auge: { takt: 0.55, weit: 24, schaden: 24, tempo: 85, reicht: 130 },   // Lebendige Kunst: eine Mauer schießt so oft (s) und so weit (eigen)
};
export const ARTEN_C = Object.keys(CHALK.bau);
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// Die Spraydose hat kein Magazin: sie zieht Farbe aus demselben Vorrat wie die Zeichnungen (Justin, 30. Dezember)
export class Spray {
  constructor(blatt) { this.blatt = blatt; this.neu(); }
  neu() { this.uhr = 0; this.an = false; }
  // e: { feuer } → Liste aus 'spruh'. Ist die Dose leer, holt das Blatt von selbst eine neue
  schritt(dt, e) {
    const aus = [], N = CHALK.spray, F = this.blatt; this.uhr -= dt; this.an = false;
    if (!e.feuer || F.wechsel > 0) { this.uhr = Math.max(this.uhr, 0); return aus; }
    this.an = true; for (let n = 0; this.uhr <= 1e-9 && n < 4; n++) { if (!Blaster.endlos && !F.nimm(N.farbe)) { this.an = false; this.uhr = 0; F.wechsle(); break; } this.uhr += N.takt; aus.push('spruh'); }
    return aus;
  }
}

// Farbe auf dem Boden
export class Felder {
  constructor() { this.L = []; }
  // Liefert true, wenn eine neue Stelle dazukam; sonst wird die alte aufgefrischt
  dazu(x, y, z, r = CHALK.feld.radius) {
    const N = CHALK.feld; for (const f of this.L) if (Math.abs(f.y - y) < 0.6 && Math.hypot(f.x - x, f.z - z) < Math.max(N.abstand, f.r - r + 0.3)) { f.rest = N.dauer; f.r = Math.max(f.r, r); return false; }
    if (this.L.length >= N.max) this.L.shift(); this.L.push({ x, y, z, r, rest: N.dauer }); return true;
  }
  an(k, r = 0) { return this.L.some((f) => Math.abs(f.y - k.y) < 0.9 && Math.hypot(f.x - k.x, f.z - k.z) < f.r + r); }
  schritt(dt) { for (let i = this.L.length - 1; i >= 0; i--) if ((this.L[i].rest -= dt) <= 0) this.L.splice(i, 1); }
}

// Wie groß gemalt? p: Strich in Bildpunkten → 0,5 bis 2
export function strichGroesse(p) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of p) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); } const G = CHALK.groesse; return klemm(Math.max(x1 - x0, y1 - y0) / G.bezug, G.min, G.max); }
// Was eine Zeichnung der Größe s kann (Justins Regel, 17:19): Kosten, Haltbarkeit und Schaden wachsen mit s, Reichweite mit der Wurzel
export const kostet = (art, s = 1) => Math.round(CHALK.bau[art].kosten * s);
export function masse(art, s = 1) {
  const B = CHALK.bau[art], w = Math.sqrt(s), m = { s, w };
  if (art === 'linie') return { ...m, breit: B.breit * s, hoch: B.hoch * w, leben: B.leben * s };
  if (art === 'dreieck') return { ...m, radius: B.radius * w, hoehe: B.hoehe * w };
  if (art === 'hand') return { ...m, radius: B.radius * w, schaden: B.schaden * s, zahl: Math.max(1, Math.round(B.zahl * s)), halt: B.halt * w, leben: B.leben * s };
  return { ...m, radius: B.radius * w, schaden: (B.schaden || 0) * s, dauer: B.dauer * (art === 'kreis' ? w : 1) };
}

// WET PAINT: genug Farbe aus der Dose markiert einen Gegner für vier Sekunden
export class Nass {
  constructor() { this.neu(); }
  neu() { this.m = new Map(); }
  an(g) { const x = this.m.get(g); return !!x && x.rest > 0; }
  // sofort: markiert auf einmal (Doodle). Liefert true, wenn der Gegner dadurch neu markiert ist
  treffer(g, sofort = false) {
    const x = this.m.get(g) || { n: 0, frist: 0, rest: 0 }; this.m.set(g, x); if (x.rest > 0) { if (sofort) x.rest = CHALK.nass.dauer; return false; }
    x.n = sofort ? CHALK.nass.treffer : x.n + 1; x.frist = CHALK.nass.frist; if (x.n < CHALK.nass.treffer) return false;
    x.rest = CHALK.nass.dauer; x.n = 0; return true;
  }
  schaden(g, w) { return this.an(g) ? w * CHALK.nass.bonus : w; }
  // Liefert die markierten Gegner, die gerade gefallen sind
  schritt(dt) { const tot = []; for (const [g, x] of this.m) { if (g.leben <= 0) { if (x.rest > 0) tot.push(g); this.m.delete(g); continue; } if (x.rest > 0) x.rest -= dt; else if ((x.frist -= dt) <= 0) this.m.delete(g); } return tot; }
}

let naechste = 1;
// Farbvorrat und alles, was gerade steht
export class Leinwand {
  constructor() { this.neu(); }
  neu() { this.farbe = CHALK.farbe.max; this.wechsel = 0; this.zahl = 0; this.liste = []; this.e = []; }
  nimm(menge) { if (this.wechsel > 0 || this.farbe < menge - 1e-6) return false; this.farbe = Math.max(0, this.farbe - menge); this._leer(); return true; }
  // eine neue Dose holen; die alte ist samt Rest weg
  wechsle() { if (this.wechsel > 0 || this.farbe >= CHALK.farbe.max) return false; this.wechsel = CHALK.dose.wechsel; this.e.push({ typ: 'dose', rest: this.farbe }); return true; }
  _leer() { if (this.farbe < CHALK.spray.farbe) this.wechsle(); }
  get frei() { return CHALK.karte.frei > 0 && this.zahl % 4 === 3; }   // Unbegrenzte Fantasie: jede vierte Zeichnung kostet nichts
  reicht(art, s = CHALK.groesse.min) { return this.frei || this.farbe >= kostet(art, s) - 1e-6; }
  // so groß, wie gemalt; reicht die Farbe dafür nicht, so groß, wie sie reicht. Für die kleinste genügt immer der Rest in der Dose
  passt(art, s = 1) { if (this.frei) return s; const m = Math.min(s, this.farbe / CHALK.bau[art].kosten); return Math.max(CHALK.groesse.min, m); }
  zahle(art, s) { if (this.wechsel > 0 || (s > CHALK.groesse.min && !this.reicht(art, s))) return false; if (!this.frei) this.farbe = Math.max(0, this.farbe - kostet(art, s)); this.zahl++; this._leer(); return true; }
  // ort: { x, y, z, n, gier, dreh }. null: zu wenig Farbe oder er holt gerade eine neue Dose
  zeichne(art, ort, s = 1) {
    if (!CHALK.bau[art] || !this.zahle(art, s)) return null; while (this.liste.length >= CHALK.farbe.grenze) this._ende(this.liste[0], 'platz');
    if (art === 'hand') for (const b of [...this.liste]) if (b.art === 'hand') this._ende(b, 'zeit');   // immer nur eine Hand (19:02)
    return this.stelle(art, ort, 0, s);
  }
  // ohne Farbe hingestellt (Meister aller Farben). rest: Sekunden
  stelle(art, ort, rest = 0, s = 1) {
    const B = CHALK.bau[art], M = masse(art, s), b = { ...M, id: naechste++, art, x: ort.x, y: ort.y, z: ort.z, n: ort.n || { x: 0, y: 1, z: 0 }, gier: ort.gier || 0, dreh: ort.dreh || 0, max: M.leben || 1, leben: M.leben || 1, rest: rest || (M.dauer || B.dauer) * (1 + (art === 'stern' ? 0 : CHALK.karte.haelt)), alter: 0, uebrig: B.benutzungen || 0, uhr: 0 };
    this.liste.push(b); this.e.push({ typ: 'gebaut', b }); return b;
  }
  _ende(b, grund) { const i = this.liste.indexOf(b); if (i < 0) return false; this.liste.splice(i, 1); b.weg = grund; this.e.push({ typ: 'weg', b, grund }); return true; }
  treffe(b, schaden) { if (b.weg || !(schaden > 0) || !CHALK.bau[b.art].leben) return; b.leben -= schaden; if (b.leben <= 0) this._ende(b, 'kaputt'); }
  benutzt(b) { b.uhr = 0.35; if (--b.uebrig <= 0) this._ende(b, 'verbraucht'); }
  zuende(b, grund) { return this._ende(b, grund); }
  dazu(menge) { this.farbe = Math.min(CHALK.farbe.max, this.farbe + menge); }
  raeume() { for (const b of [...this.liste]) this._ende(b, 'raeumen'); }
  schritt(dt) {
    if (this.wechsel > 0) { const D = CHALK.dose, vorher = this.wechsel; this.wechsel = Math.max(0, vorher - dt); if (vorher > D.wechsel - D.wurf && this.wechsel <= D.wechsel - D.wurf) { this.farbe = CHALK.farbe.max; this.e.push({ typ: 'neueDose' }); } }
    for (const b of [...this.liste]) { b.alter += dt; b.uhr = Math.max(0, b.uhr - dt); if ((b.rest -= dt) <= 0) this._ende(b, 'zeit'); }
  }
  ereignisse() { const e = this.e; this.e = []; return e; }
}

// Absprung, damit man hoehe Meter steigt (Schwerkraft wie in kollision.js)
export const absprung = (hoehe, g = 20) => Math.sqrt(2 * g * hoehe);
// Zeichnung auf dem Bild → Richtung auf dem Boden: waagerecht gemalt = quer vor Chalk, senkrecht gemalt = von ihm weg
export const wandDrehung = (gier, winkel) => winkel - gier;
// Steht der Körper k (Radius r) im Grundriss der Wand b?
export function inWand(b, k, r = k.r) { const W = b.breit ? { breit: b.breit, dick: CHALK.bau.linie.dick } : CHALK.bau.linie, c = Math.cos(b.dreh), s = Math.sin(b.dreh), x = k.x - b.x, z = k.z - b.z; return Math.abs(x * c + z * s) < W.breit / 2 + r * 0.5 && Math.abs(-x * s + z * c) < W.dick / 2 + r; }
export const aufbau = (b) => klemm(b.alter / CHALK.aufbau);

// Wie das Zeichnen im Kampf läuft: für den Prototyp-Test mitgezählt
export class Probe {
  constructor() { this.neu(); }
  neu() { this.gemalt = this.erkannt = 0; this.zeit = 0; }
  strich(name, sek) { this.gemalt++; this.zeit += sek; if (name) this.erkannt++; }
  get text() { return this.gemalt ? `DRAWN ${this.gemalt} · READ ${Math.round(this.erkannt / this.gemalt * 100)} % · ${(this.zeit / this.gemalt).toFixed(1)} s` : ''; }
}
