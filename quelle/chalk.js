// Chalk, der Straßenkünstler: reine Regeln ohne Grafik. Zeichenerkennung: chalkzeichen.js, Verbindung zum Spiel: chalkspiel.js
// Werte aus Justins Heldenblatt (30. Dezember), Prototyp mit vier der acht Zeichnungen. „eigen“ = unser Startwert.
import { Blaster } from './blaster.js';
export const CHALK = {
  lauf: 6.2, renn: 8.6, sprung: 7.6,
  scribbler: { groesse: 24, takt: 1 / 6, schaden: 24, ladezeit: 1.4, tempo: 85, kopf: 1.5, weit: 130 },
  nass: { treffer: 4, dauer: 4, frist: 5, bonus: 1.15, knall: { radius: 2.5, schaden: 30 } },   // frist, knall: eigen
  farbe: { max: 100, jeSek: 12, ruhe: 0.8, plaetze: 3 },   // ruhe: eigen
  tag: { schaden: 45, weit: 2.6, stoss: 9, pause: 0.75 },
  slide: { weit: 9, dauer: 0.36, ladungen: 2, abklingen: 6, bremse: 0.8, spur: 5, breit: 1.1 },   // spur (s), breit: eigen
  radierer: { abklingen: 8, weit: 7, winkel: 0.75, zeit: 0.25, zurueck: 0.5, schildSchaden: 90, eigenWeit: 25 },   // außer abklingen und zurueck: eigen
  // Reihenfolge = Tasten 1 bis 4. weit: bis dahin entsteht sie genau am Zielpunkt; weiter weg gezielt: notweit Meter vor ihm (0 = um ihn herum). Beides eigen
  bau: {
    linie: { name: 'WALL', kurz: 'Cover', kosten: 30, dauer: 7, leben: 450, breit: 4, hoch: 2.5, dick: 0.34, weit: 8, notweit: 4 },
    kreis: { name: 'BUBBLE', kurz: 'Shield', kosten: 45, dauer: 5, leben: 500, radius: 3.5, weit: 6, notweit: 0 },
    dreieck: { name: 'BOUNCE', kurz: 'Jump pad', kosten: 20, dauer: 12, hoehe: 9, benutzungen: 3, radius: 0.95, weit: 7, notweit: 3 },
    stern: { name: 'POP', kurz: 'Trap', kosten: 35, dauer: 15, scharf: 0.7, radius: 3, schaden: 120, ausloeser: 1.5, zuender: 0.28, weit: 22, notweit: 9 },
  },
  aufbau: 0.22,
};
export const ARTEN_C = Object.keys(CHALK.bau);
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export class Scribbler {
  constructor() { this.neu(); }
  neu() { this.zahl = CHALK.scribbler.groesse; this.uhr = 0; this.laedt = 0; }
  get fortschritt() { return this.laedt > 0 ? 1 - this.laedt / CHALK.scribbler.ladezeit : 0; }
  lade() { if (this.laedt > 0 || this.zahl >= CHALK.scribbler.groesse) return false; this.laedt = CHALK.scribbler.ladezeit; return true; }
  // e: { feuer, nachladen } → Liste aus 'schuss' | 'leer' | 'laden' | 'geladen'
  schritt(dt, e) {
    const aus = [], N = CHALK.scribbler; this.uhr -= dt;
    if (this.laedt > 0 && (this.laedt -= dt) <= 0) { this.laedt = 0; this.zahl = N.groesse; aus.push('geladen'); }
    if (e.nachladen && this.lade()) aus.push('laden');
    if (!e.feuer || this.laedt > 0) { this.uhr = Math.max(this.uhr, 0); return aus; }
    for (let n = 0; this.uhr <= 1e-9 && this.zahl > 0 && n < 4; n++) { if (!Blaster.endlos) this.zahl--; this.uhr += N.takt; aus.push('schuss'); }
    if (this.zahl <= 0 && this.lade()) aus.push('leer', 'laden');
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
  neu() { this.farbe = CHALK.farbe.max; this.ruhe = 0; this.liste = []; this.e = []; }
  reicht(art) { return this.farbe >= CHALK.bau[art].kosten - 1e-6; }
  // ort: { x, y, z, n, gier, dreh }. null: zu wenig Farbe. Steht schon das Höchstmaß, verblasst die älteste Zeichnung
  zeichne(art, ort) {
    const B = CHALK.bau[art]; if (!B || !this.reicht(art)) return null;
    this.farbe -= B.kosten; this.ruhe = CHALK.farbe.ruhe; while (this.liste.length >= CHALK.farbe.plaetze) this._ende(this.liste[0], 'platz');
    const b = { id: naechste++, art, x: ort.x, y: ort.y, z: ort.z, n: ort.n || { x: 0, y: 1, z: 0 }, gier: ort.gier || 0, dreh: ort.dreh || 0, max: B.leben || 1, leben: B.leben || 1, rest: B.dauer, alter: 0, uebrig: B.benutzungen || 0, uhr: 0 };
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
  neu() { this.gemalt = this.erkannt = this.tasten = 0; this.zeit = 0; }
  strich(name, sek) { this.gemalt++; this.zeit += sek; if (name) this.erkannt++; }
  get text() { return this.gemalt || this.tasten ? `DRAWN ${this.gemalt} · READ ${this.gemalt ? Math.round(this.erkannt / this.gemalt * 100) : 0} % · ${this.gemalt ? (this.zeit / this.gemalt).toFixed(1) : '0.0'} s · KEYS ${this.tasten}` : ''; }
}
