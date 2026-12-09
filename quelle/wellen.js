// Wellen-Modus (ohne Grafik): Welche Roboter kommen in Welle n, und wann werden sie abgesetzt?
import { ARTEN } from './gegner.js';

// Punkte für einen erledigten Roboter: spätere Wellen zählen mehr, Kopftreffer geben einen Zuschlag.
export const punkteFuer = (art, welle, kopf) => Math.round(ARTEN[art].punkte * (1 + (Math.max(1, welle) - 1) * 0.1) * (kopf ? 1.25 : 1));

// Viele schwache Gegner: Läufer und Späher in Mengen, dazu ein Schwarm Krabbler, der mit jeder Welle wächst.
export function welle(n) {
  const boss = n % 5 === 0;
  let laeufer = Math.min(24, 4 + 2 * n), spaeher = n >= 2 ? Math.min(12, n + 1) : 0, brecher = n >= 3 ? Math.min(6, Math.floor((n - 1) / 2)) : 0;
  let krabbler = Math.min(100, 20 * n);
  if (boss) { laeufer = Math.ceil(laeufer * 0.5); spaeher = Math.ceil(spaeher * 0.5); brecher = Math.floor(brecher * 0.5); krabbler = Math.ceil(krabbler * 0.5); }
  return { laeufer, spaeher, brecher, krabbler, koloss: boss ? 1 + Math.floor(n / 15) : 0 };
}

export class Wellen {
  constructor(r, opt = {}) {
    this.r = r;
    this.gleichzeitig = opt.gleichzeitig || 16;   // große Roboter zugleich
    this.schwarm = opt.schwarm || 110;             // Krabbler zugleich
    this.welle = 0; this.zustand = 'pause'; this.pause = 3; this.offen = []; this.rudel = 0; this.uhr = 0; this.rudelUhr = 0;
  }

  // lebend = alle Roboter auf dem Feld, schwarm = davon Krabbler. Liefert { setze: [Arten], neu: Nummer | null, geschafft: Nummer | null }.
  schritt(dt, lebend, schwarm = 0) {
    const aus = { setze: [], neu: null, geschafft: null };
    if (this.zustand === 'pause') {
      this.pause -= dt;
      if (this.pause > 0) return aus;
      this.welle++;
      const w = welle(this.welle), q = [];
      for (const art of ['laeufer', 'spaeher', 'brecher']) for (let k = 0; k < Math.max(art === 'laeufer' ? 1 : 0, Math.round(w[art] * (this.milde || 1))); k++) q.push(art);   // milde: Bibel, drei Tode an einer Stelle
      for (let k = q.length - 1; k > 0; k--) { const j = Math.floor(this.r() * (k + 1)); const t = q[k]; q[k] = q[j]; q[j] = t; }
      for (let k = 0; k < w.koloss; k++) q.splice(Math.min(q.length, 3), 0, 'koloss');
      this.offen = q; this.rudel = w.krabbler; this.zustand = 'kampf'; this.uhr = 0; this.rudelUhr = 1.2;
      aus.neu = this.welle;
      return aus;
    }
    this.uhr -= dt; this.rudelUhr -= dt;
    const gross = lebend - schwarm;
    if (this.offen.length && this.uhr <= 0 && gross < this.gleichzeitig) {
      const n = Math.min(4, this.gleichzeitig - gross, this.offen.length);
      for (let k = 0; k < n; k++) aus.setze.push(this.offen.shift());
      this.uhr = 1.6;
    }
    // Krabbler kommen in Rudeln
    if (this.rudel > 0 && this.rudelUhr <= 0 && schwarm < this.schwarm) {
      const n = Math.min(this.rudel, 16, this.schwarm - schwarm);
      for (let k = 0; k < n; k++) aus.setze.push('krabbler');
      this.rudel -= n; this.rudelUhr = 3.5;
    }
    if (!this.offen.length && !this.rudel && lebend === 0 && !aus.setze.length) {
      aus.geschafft = this.welle;
      this.zustand = 'pause'; this.pause = 4;
    }
    return aus;
  }
}
