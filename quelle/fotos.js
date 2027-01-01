// Photos for The Brooklyn Signal (Justin, 31.12., doku/vorgaben/wirtschaft-und-lieferdienst.md, "Fotojournalismus"): what a
// picture is worth. The paper judges motif, perspective, rarity and composition. Pure rules, no picture; fotospiel.js is the
// camera, tests/fotos.test.mjs checks this file. All numbers are a first proposal.

// preis: for an average shot · einmal: a place, bought once · nah: metres at which it fills the frame well · weit: too far beyond
export const MOTIVE = {
  manhattan: { name: 'Manhattan skyline', preis: 20, einmal: true, nah: 900, weit: 1200 },
  bruecke: { name: 'Brooklyn Bridge', preis: 25, einmal: true, nah: 400, weit: 800 },
  wache: { name: 'Fire Station 9', preis: 15, einmal: true, nah: 20, weit: 60 },
  bank: { name: 'Meridian Bank', preis: 15, einmal: true, nah: 20, weit: 60 },
  wandbild: { name: 'Street art', preis: 20, einmal: true, nah: 6, weit: 22 },
  szene: { name: 'Life on the street', preis: 30, nah: 7, weit: 30 },
  unfall: { name: 'Accident', preis: 45, nah: 7, weit: 30 },
  aegis: { name: 'AEGIS in action', preis: 40, nah: 10, weit: 60 },
  carrier: { name: 'AEGIS carrier', preis: 60, nah: 30, weit: 160 },
  hollow: { name: 'Rare creature', preis: 80, nah: 8, weit: 45 },
  riss: { name: 'The rift', preis: 50, nah: 2000, weit: 3000 },
};
export const FRISCH = 300, ALBUM = 6, GUT = 2;   // seconds until a motif is news again; photos kept; stars from which the city screen shows one

// where in the frame (-1..1 both ways): 1 in the middle or on a third, 0 at the rim
export function aufbau(x, y) {
  const d = Math.min(...[[0, 0], [-1 / 3, -1 / 3], [1 / 3, -1 / 3], [-1 / 3, 1 / 3], [1 / 3, 1 / 3]].map(([a, b]) => Math.hypot(x - a, y - b)));
  return Math.max(0, 1 - d / 0.6);
}
// 1 at the right distance, less the further the camera is from it
export const abstand = (m, d) => (d <= m.nah ? Math.max(0.4, Math.min(1, d / m.nah * 1.5)) : Math.max(0, 1 - (d - m.nah) / (m.weit - m.nah)));

export class Fotos {
  constructor(json) {
    let s = {}; try { s = JSON.parse(json) || {}; } catch { /* no photo yet */ }
    this.album = Array.isArray(s.album) ? s.album.filter((f) => MOTIVE[f?.motiv] && typeof f.bild === 'string').slice(0, ALBUM) : [];
    this.gehabt = new Set(Array.isArray(s.gehabt) ? s.gehabt : []); this.zuletzt = new Map(); this.uhr = 0;   // zuletzt: motif → [when, how often]
  }
  // 1: new, 0.5 and 0.25: seen just now, 0: the paper has it
  neuheit(motiv) {
    if (MOTIVE[motiv].einmal) return this.gehabt.has(motiv) ? 0 : 1;
    const q = this.zuletzt.get(motiv); return !q || this.uhr - q[0] > FRISCH ? 1 : [1, 0.5, 0.25][q[1]] || 0;
  }
  // sicht: [{ motiv, x, y (in the frame), d (metres), wer (id of the one thing) }] → the shot that sells best, or null
  werte(sicht) {
    let best = null;
    for (const s of sicht) {
      const m = MOTIVE[s.motiv], q = 0.65 * aufbau(s.x, s.y) + 0.35 * abstand(m, s.d), lohn = Math.round(m.preis * (0.5 + q) * this.neuheit(s.motiv) / 5) * 5;
      const w = { ...s, name: m.name, sterne: q > 0.72 ? 3 : q > 0.42 ? 2 : 1, lohn };
      if (!best || w.lohn > best.lohn || (w.lohn === best.lohn && m.preis > MOTIVE[best.motiv].preis)) best = w;
    }
    return best;
  }
  // a shot from werte() with something to pay → it is the paper's now
  verkaufe(w, bild) {
    if (!w?.lohn) return false;
    if (MOTIVE[w.motiv].einmal) this.gehabt.add(w.motiv);
    else { const q = this.zuletzt.get(w.motiv), frisch = q && this.uhr - q[0] <= FRISCH; this.zuletzt.set(w.motiv, [this.uhr, frisch ? q[1] + 1 : 1]); }
    this.album = [{ motiv: w.motiv, sterne: w.sterne, lohn: w.lohn, bild }, ...this.album].slice(0, ALBUM); return true;
  }
  stand() { return { album: this.album, gehabt: [...this.gehabt] }; }
}
