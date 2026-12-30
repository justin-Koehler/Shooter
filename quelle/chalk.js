// Chalk, der Straßenkünstler: reine Regeln ohne Grafik. Zeichenerkennung: chalkzeichen.js, Verbindung zum Spiel: chalkspiel.js
// Werte aus Justins Heldenblatt (30. Dezember), Prototyp mit vier der acht Zeichnungen. „eigen“ = unser Startwert.
import { Blaster } from './blaster.js';
export const CHALK = {
  lauf: 6.2, renn: 8.6, sprung: 7.6,
  scribbler: { farbe: 1.5, wieder: 12, takt: 1 / 6, schaden: 24, tempo: 85, kopf: 1.5, weit: 130 },   // farbe je Schuss, wieder: eigen
  nass: { treffer: 4, dauer: 4, frist: 5, bonus: 1.15, knall: { radius: 2.5, schaden: 30 } },   // frist, knall: eigen
  farbe: { max: 100, jeSek: 20, ruhe: 0.8, ruheSchuss: 0.45, grenze: 30 },   // Heldenblatt: 12 je Sekunde; 20, seit auch die Waffe daraus schießt (eigen). grenze: nur gegen Überlast, im Spiel nicht zu erreichen
  tag: { schaden: 45, weit: 2.6, stoss: 9, pause: 0.75 },
  slide: { weit: 9, dauer: 0.36, ladungen: 2, abklingen: 6, bremse: 0.8, spur: 5, breit: 1.1 },   // spur (s), breit: eigen
  radierer: { abklingen: 8, weit: 7, winkel: 0.75, zeit: 0.25, zurueck: 0.5, schildSchaden: 90, eigenWeit: 25 },   // außer abklingen und zurueck: eigen
  // Gebaut wird nur durch Zeichnen. weit: bis dahin entsteht sie genau am Zielpunkt; weiter weg gezielt: notweit Meter vor ihm (0 = um ihn herum). Beides eigen
  bau: {
    linie: { name: 'WALL', kurz: 'Blocks shots', tut: 'blocks shots for 7 seconds', kosten: 30, dauer: 7, leben: 450, breit: 4, hoch: 2.5, dick: 0.34, weit: 8, notweit: 4 },
    kreis: { name: 'BUBBLE', kurz: 'Shield dome', tut: 'stops every shot from outside', kosten: 45, dauer: 5, leben: 500, radius: 3.5, weit: 6, notweit: 0 },
    dreieck: { name: 'BOUNCE', kurz: 'Jump pad', tut: 'step on it and jump 9 metres', kosten: 20, dauer: 12, hoehe: 9, benutzungen: 3, radius: 0.95, weit: 7, notweit: 3 },
    stern: { name: 'POP', kurz: 'Exploding trap', tut: 'explodes when an enemy gets close', kosten: 35, dauer: 15, scharf: 0.7, radius: 3, schaden: 120, ausloeser: 1.5, zuender: 0.28, weit: 22, notweit: 9 },
  },
  aufbau: 0.22,
  // Schalter für Infinity (Heldenblatt, Abschnitt 12). Alles 0 = ohne Karten
  karte: { haelt: 0, ansteckung: 0, frei: 0, lebendig: 0, geschwister: 0, meister: 0 },
  auge: { takt: 0.55, weit: 24 },   // Lebendige Kunst: eine Mauer schießt so oft (s) und so weit (eigen)
};
export const ARTEN_C = Object.keys(CHALK.bau);
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// Die Waffe hat kein Magazin: jeder Schuss zieht Farbe aus demselben Vorrat wie die Zeichnungen (Justin, 30. Dezember)
export class Scribbler {
  constructor(blatt) { this.blatt = blatt; this.neu(); }
  neu() { this.uhr = 0; this.trocken = false; }
  // e: { feuer } → Liste aus 'schuss' | 'leer' (einmal je Abzug, wenn die Farbe nicht reicht)
  schritt(dt, e) {
    const aus = [], N = CHALK.scribbler, F = this.blatt; this.uhr -= dt;
    if (!e.feuer) { this.uhr = Math.max(this.uhr, 0); this.trocken = false; return aus; }
    if (this.trocken) { if (F.farbe < N.wieder) { this.uhr = Math.max(this.uhr, 0); return aus; } this.trocken = false; }   // leer geschossen: erst wieder ein paar Kugeln sammeln, statt zu stottern
    for (let n = 0; this.uhr <= 1e-9 && n < 4; n++) { if (!Blaster.endlos && !F.nimm(N.farbe)) { this.trocken = true; this.uhr = 0; aus.push('leer'); break; } this.uhr += N.takt; aus.push('schuss'); }
    return aus;
  }
}

// WET PAINT: vier Treffer markieren einen Gegner für vier Sekunden
export class Nass {
  constructor() { this.neu(); }
  neu() { this.m = new Map(); }
  an(g) { const x = this.m.get(g); return !!x && x.rest > 0; }
  // sofort: der TAG-Schlag markiert auf einmal. Liefert true, wenn der Gegner dadurch neu markiert ist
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
  neu() { this.farbe = CHALK.farbe.max; this.ruhe = 0; this.zahl = 0; this.liste = []; this.e = []; }
  nimm(menge) { if (this.farbe < menge - 1e-6) return false; this.farbe = Math.max(0, this.farbe - menge); this.ruhe = Math.max(this.ruhe, CHALK.farbe.ruheSchuss); return true; }
  get frei() { return CHALK.karte.frei > 0 && this.zahl % 4 === 3; }   // Unbegrenzte Fantasie: jede vierte Zeichnung kostet nichts
  reicht(art) { return this.frei || this.farbe >= CHALK.bau[art].kosten - 1e-6; }
  // ort: { x, y, z, n, gier, dreh }. null: zu wenig Farbe. Die Farbe ist die einzige Grenze
  zeichne(art, ort) {
    const B = CHALK.bau[art]; if (!B || !this.reicht(art)) return null;
    if (!this.frei) this.farbe = Math.max(0, this.farbe - B.kosten); this.zahl++; this.ruhe = CHALK.farbe.ruhe; while (this.liste.length >= CHALK.farbe.grenze) this._ende(this.liste[0], 'platz');
    return this.stelle(art, ort);
  }
  // ohne Farbe hingestellt (Meister aller Farben). rest: Sekunden
  stelle(art, ort, rest = 0) {
    const B = CHALK.bau[art], b = { id: naechste++, art, x: ort.x, y: ort.y, z: ort.z, n: ort.n || { x: 0, y: 1, z: 0 }, gier: ort.gier || 0, dreh: ort.dreh || 0, max: B.leben || 1, leben: B.leben || 1, rest: rest || B.dauer * (1 + CHALK.karte.haelt), alter: 0, uebrig: B.benutzungen || 0, uhr: 0 };
    this.liste.push(b); this.e.push({ typ: 'gebaut', b }); return b;
  }
  _ende(b, grund) { const i = this.liste.indexOf(b); if (i < 0) return false; this.liste.splice(i, 1); b.weg = grund; this.e.push({ typ: 'weg', b, grund }); return true; }
  treffe(b, schaden) { if (b.weg || !(schaden > 0) || !CHALK.bau[b.art].leben) return; b.leben -= schaden; if (b.leben <= 0) this._ende(b, 'kaputt'); }
  benutzt(b) { b.uhr = 0.35; if (--b.uebrig <= 0) this._ende(b, 'verbraucht'); }
  zuende(b, grund) { return this._ende(b, grund); }
  radiere(b) { if (!this._ende(b, 'radiert')) return 0; const f = Math.min(CHALK.farbe.max - this.farbe, CHALK.bau[b.art].kosten * CHALK.radierer.zurueck); this.farbe += f; return f; }
  raeume() { for (const b of [...this.liste]) this._ende(b, 'raeumen'); }
  schritt(dt) {
    if (this.ruhe > 0) this.ruhe -= dt; else this.farbe = Math.min(CHALK.farbe.max, this.farbe + CHALK.farbe.jeSek * dt);
    for (const b of [...this.liste]) { b.alter += dt; b.uhr = Math.max(0, b.uhr - dt); if ((b.rest -= dt) <= 0) this._ende(b, 'zeit'); }
  }
  ereignisse() { const e = this.e; this.e = []; return e; }
}

// Zwei Aufladungen, jede kommt einzeln zurück
export class Ladungen {
  constructor(max, zeit) { this.max = max; this.zeit = zeit; this.neu(); }
  neu() { this.zahl = this.max; this.uhr = 0; }
  nimm() { if (this.zahl <= 0) return false; if (this.zahl === this.max) this.uhr = this.zeit; this.zahl--; return true; }
  schritt(dt) { if (this.zahl < this.max && (this.uhr -= dt) <= 0) { this.zahl++; this.uhr = this.zeit; } }
  get anteil() { return this.zahl > 0 ? 1 : 1 - this.uhr / this.zeit; }
}

// Absprung, damit man hoehe Meter steigt (Schwerkraft wie in kollision.js)
export const absprung = (hoehe, g = 20) => Math.sqrt(2 * g * hoehe);
// Zeichnung auf dem Bild → Richtung auf dem Boden: waagerecht gemalt = quer vor Chalk, senkrecht gemalt = von ihm weg
export const wandDrehung = (gier, winkel) => winkel - gier;
// Steht der Körper k (Radius r) im Grundriss der Wand b?
export function inWand(b, k, r = k.r) { const W = CHALK.bau.linie, c = Math.cos(b.dreh), s = Math.sin(b.dreh), x = k.x - b.x, z = k.z - b.z; return Math.abs(x * c + z * s) < W.breit / 2 + r * 0.5 && Math.abs(-x * s + z * c) < W.dick / 2 + r; }
export const aufbau = (b) => klemm(b.alter / CHALK.aufbau);

// Wie das Zeichnen im Kampf läuft: für den Prototyp-Test mitgezählt
export class Probe {
  constructor() { this.neu(); }
  neu() { this.gemalt = this.erkannt = 0; this.zeit = 0; }
  strich(name, sek) { this.gemalt++; this.zeit += sek; if (name) this.erkannt++; }
  get text() { return this.gemalt ? `DRAWN ${this.gemalt} · READ ${Math.round(this.erkannt / this.gemalt * 100)} % · ${(this.zeit / this.gemalt).toFixed(1)} s` : ''; }
}
