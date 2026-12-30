// Dinge auf der Straße (ohne Grafik): zerstörbare Ziele der Stahllegion, Aufsammler, Startplätze der Roboter.
import { strassenPunkte } from './pfad.js';

// Grundfläche (halbe Breite) und Höhe der Ziele – so groß ist auch ihr Kasten für Schüsse und Zusammenstöße.
export const ZIELE = {
  stoersender: { r: 0.7, h: 2.6 },
  sendemast: { r: 1.0, h: 8.5 },
  kapsel: { r: 1.3, h: 2.8 },
  kristall: { r: 0.55, h: 1.7 },    // Infinity: treasure room
  generator: { r: 1.1, h: 2.6 },    // Infinity: defense room
  stahltuer: { r: 0.95, rx: 0.3, h: 2.8, nur: 'axt' },   // steel door across a shop door that looks east (Lockdown): only the axe opens it, life = strikes
  puppe: { r: 0.5, h: 1.9 },   // old Station 9 training dummy (prologue tutorial, Station 9 yard)
};
const NAH = 1.7;   // so nah muss der Held an einen Aufsammler heran

export class Dinge {
  constructor() { this.liste = []; this.kaesten = []; this.alle = new Map(); this.nr = 0; this.e = []; }

  objekt(art, x, z, leben) {
    const m = ZIELE[art] || ZIELE.stoersender;
    const d = { id: ++this.nr, ziel: true, art, x, z, leben, max: leben, getroffen: 0 };
    d.kasten = { x0: x - (m.rx || m.r), x1: x + (m.rx || m.r), z0: z - m.r, z1: z + m.r, y0: 0, y1: m.h, ding: d.id };
    this.liste.push(d); this.kaesten.push(d.kasten); this.alle.set(d.id, d);
    return d.id;
  }
  lebt(id) { const d = this.alle.get(id); return !!d && !d.weg && d.leben > 0; }
  // art: what hit it ('axt'); things that only one tool opens shrug off the rest
  treffe(id, schaden, art = '') {
    const d = this.alle.get(id), nur = d && (ZIELE[d.art] || {}).nur;
    if (!d || !d.ziel || d.weg || d.leben <= 0 || d.eigen) return;   // eigen: the player's own thing, his shots do nothing to it
    if (nur && nur !== art) { d.getroffen = 0.15; if (!(d.haeltUhr > 0)) { d.haeltUhr = 3; this.e.push({ typ: 'haelt', ding: d }); } return; }
    d.leben -= schaden; d.getroffen = 0.15;
    if (d.leben <= 0) { d.leben = 0; this._weg(d); this.e.push({ typ: 'zerstoert', ding: d }); }
  }

  // dauer: nach so vielen Sekunden verschwindet der Aufsammler wieder (0 = bleibt liegen)
  // y: floor height (residents inside a building), name: who it is
  sammler(art, x, z, dauer = 0, y = 0, name = '', satz = '') {
    const d = { id: ++this.nr, ziel: false, art, x, z, y, name, satz, rest: dauer, genommen: false };
    this.liste.push(d); this.alle.set(d.id, d);
    return d.id;
  }
  gesammelt(id) { const d = this.alle.get(id); return !!d && d.genommen; }

  // taken away without a bang (a door that opens with another one)
  entferne(id) { const d = this.alle.get(id); if (d && !d.weg) { this._weg(d); this.e.push({ typ: 'verfallen', ding: d }); } }

  _weg(d) {
    d.weg = true;
    const i = this.liste.indexOf(d); if (i >= 0) this.liste.splice(i, 1);
    if (d.kasten) { const k = this.kaesten.indexOf(d.kasten); if (k >= 0) this.kaesten.splice(k, 1); }
  }

  leeren() {
    for (const d of this.liste.slice()) this._weg(d);
    this.e.length = 0;
  }

  // sp = Ort des Helden. Liefert Ereignisse: zerstoert, gesammelt, verfallen (je mit ding).
  schritt(sp, dt = 0) {
    const e = this.e; this.e = [];
    for (const d of this.liste.slice()) {
      if (d.ziel) { d.getroffen = Math.max(0, d.getroffen - dt); if (d.haeltUhr > 0) d.haeltUhr -= dt; continue; }
      if (!(sp.nur && sp.nur !== d.art) && Math.hypot(d.x - sp.x, d.z - sp.z) < NAH && Math.abs(sp.y - (d.y || 0)) < (d.y ? 1.6 : 3)) { d.genommen = true; this._weg(d); e.push({ typ: 'gesammelt', ding: d }); continue; }
      if (d.rest > 0) { d.rest -= dt; if (d.rest <= 0) { this._weg(d); e.push({ typ: 'verfallen', ding: d }); } }
    }
    return e;
  }
}

let PUNKTE = null;
// n Startplätze auf der Fahrbahn: min..max Meter von 'um' ([x, z]) entfernt, mindestens 12 m vom Helden.
// Findet sich zu wenig, wird der Ring geweitet – es kommen immer n Plätze zurück.
export function plaetze(r, n, um, min, max, held) {
  if (n <= 0) return [];
  if (!PUNKTE) PUNKTE = strassenPunkte(5);
  let fern = 12, wahl = [];
  for (let runde = 0; runde < 8; runde++) {
    wahl = PUNKTE.filter((p) => {
      const d = Math.hypot(p.x - um[0], p.z - um[1]);
      return d >= min && d <= max && (!held || Math.hypot(p.x - held.x, p.z - held.z) >= fern);
    });
    if (wahl.length >= n) break;
    min *= 0.7; max = max * 1.5 + 6; if (runde > 3) fern *= 0.6;
  }
  const aus = [];
  for (let k = 0; k < n && wahl.length; k++) aus.push(wahl.splice(Math.floor(r() * wahl.length), 1)[0]);
  return aus;
}
