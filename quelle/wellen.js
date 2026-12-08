// Wellen-Modus (ohne Grafik): Welche Roboter kommen in Welle n, und wann werden sie abgesetzt?
import { ARTEN } from './gegner.js';

// Punkte für einen erledigten Roboter: spätere Wellen zählen mehr, Kopftreffer geben einen Zuschlag.
export const punkteFuer = (art, welle, kopf) => Math.round(ARTEN[art].punkte * (1 + (Math.max(1, welle) - 1) * 0.1) * (kopf ? 1.25 : 1));

export function welle(n) {
  const boss = n % 5 === 0;
  let laeufer = Math.min(14, 3 + n), spaeher = n >= 2 ? Math.min(8, Math.floor(n * 0.8)) : 0, brecher = n >= 3 ? Math.min(6, Math.floor((n - 1) / 2)) : 0;
  if (boss) { laeufer = Math.ceil(laeufer * 0.5); spaeher = Math.ceil(spaeher * 0.5); brecher = Math.floor(brecher * 0.5); }
  return { laeufer, spaeher, brecher, koloss: boss ? 1 + Math.floor(n / 15) : 0 };
}

export class Wellen {
  constructor(r, opt = {}) {
    this.r = r;
    this.gleichzeitig = opt.gleichzeitig || 10;
    this.welle = 0; this.zustand = 'pause'; this.pause = 4; this.offen = []; this.uhr = 0;
  }

  // lebend = Roboter, die gerade auf dem Feld sind. Liefert { setze: [Arten], neu: Nummer | null, geschafft: Nummer | null }.
  schritt(dt, lebend) {
    const aus = { setze: [], neu: null, geschafft: null };
    if (this.zustand === 'pause') {
      this.pause -= dt;
      if (this.pause > 0) return aus;
      this.welle++;
      const w = welle(this.welle), q = [];
      for (const art of ['laeufer', 'spaeher', 'brecher']) for (let k = 0; k < w[art]; k++) q.push(art);
      for (let k = q.length - 1; k > 0; k--) { const j = Math.floor(this.r() * (k + 1)); const t = q[k]; q[k] = q[j]; q[j] = t; }
      for (let k = 0; k < w.koloss; k++) q.splice(Math.min(q.length, 3), 0, 'koloss');
      this.offen = q; this.zustand = 'kampf'; this.uhr = 0;
      aus.neu = this.welle;
      return aus;
    }
    this.uhr -= dt;
    if (this.offen.length && this.uhr <= 0 && lebend < this.gleichzeitig) {
      const n = Math.min(3, this.gleichzeitig - lebend, this.offen.length);
      for (let k = 0; k < n; k++) aus.setze.push(this.offen.shift());
      this.uhr = 2.4;
    } else if (!this.offen.length && lebend === 0) {
      aus.geschafft = this.welle;
      this.zustand = 'pause'; this.pause = 7;
    }
    return aus;
  }
}
