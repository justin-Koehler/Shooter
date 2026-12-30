// The background army (Justin, performance concept): third and cheapest stage of the enemy simulation, pure rules.
//   stage 1  fighters near you        full brain every tick (aegis.js)
//   stage 2  the ones moving up       fewer thoughts per second, shared paths (denkTakt, naechsterWeg in aegiskern.js)
//   stage 3  this file                columns that share one path and one direction; a soldier is only a number in a list
// A soldier steps up into stage 1/2 as soon as he matters: you come close, you shoot him, or the director calls a group (hol).
// The army never attacks: nothing you cannot see coming ever hurts you from here.
import { AEGIS_ARTEN } from './aegis.js';

export const ARMEE = { hoechst: 240, reihe: 4, abstand: 1.7, tempo: 2.6, halt: 62, nah: 44, takt: 2.5, echt: 5 };

export class Armee {
  // weg(von, nach) → next point on the street network; it is asked once per column, not once per soldier
  constructor(weg) { this.weg = weg; this.leeren(); }
  leeren() { this.kolonnen = []; this.uhr = 0; this.zahl = 0; }
  // arten: list, front to back; von: where the column stands; ziehtAb: { x, z } where it goes when released
  kolonne(arten, von, opt = {}) {
    const n = Math.min(arten.length, ARMEE.hoechst - this.zahl); if (n <= 0) return null;
    const R = opt.reihe || ARMEE.reihe, K = { x: von.x, z: von.z, w: opt.winkel || 0, von: { x: von.x, z: von.z }, halt: opt.halt || ARMEE.halt, gang: 0, geht: false, ab: false, zielUhr: 0, ziel: null, L: [] };
    for (let i = 0; i < n; i++) {
      const s = (i % R - (R - 1) / 2) * ARMEE.abstand, t = Math.floor(i / R) * ARMEE.abstand;
      K.L.push({ art: arten[i], a: AEGIS_ARTEN[arten[i]], s, t, leben: AEGIS_ARTEN[arten[i]].leben, x: von.x, z: von.z, w: K.w, versatz: (i * 0.37) % 1 });
    }
    this.zahl += n; this.kolonnen.push(K); this._stelle(K, 1); return K;
  }
  abziehen() { for (const K of this.kolonnen) { K.ab = true; K.zielUhr = 0; } }
  *alle() { for (const K of this.kolonnen) for (const m of K.L) yield m; }
  _raus(K, m) { K.L.splice(K.L.indexOf(m), 1); this.zahl--; return m; }
  // everybody has a place in the block; the block turns, they follow a little late
  _stelle(K, f) {
    const c = Math.cos(K.w), s = Math.sin(K.w);
    for (const m of K.L) { const x = K.x + c * m.s + s * m.t, z = K.z - s * m.s + c * m.t; m.x += (x - m.x) * f; m.z += (z - m.z) * f; m.w = K.w; }
  }
  // sp: the player; frei: how many more real robots the field can take. → [{ art, x, z, w, leben }] who step up now
  schritt(dt, sp, frei = 99) {
    const auf = []; this.uhr -= dt;
    for (let i = this.kolonnen.length - 1; i >= 0; i--) {
      const K = this.kolonnen[i], d = Math.hypot(sp.x - K.x, sp.z - K.z);
      if (!K.L.length || (K.ab && (d > 130 || (K.zeitAb = (K.zeitAb || 0) + dt) > 25))) { this.zahl -= K.L.length; this.kolonnen.splice(i, 1); continue; }
      const nach = K.ab ? K.von : sp;
      if ((K.zielUhr -= dt) <= 0) { K.zielUhr = 0.6; K.ziel = this.weg({ x: K.x, z: K.z }, nach); }
      const zx = K.ziel.x - K.x, zz = K.ziel.z - K.z, l = Math.hypot(zx, zz);
      K.geht = l > 0.5 && (K.ab || d > K.halt);
      if (l > 0.01 || !K.ab) { const w = K.geht ? Math.atan2(-zx, -zz) : Math.atan2(K.x - sp.x, K.z - sp.z); let q = w - K.w; q = Math.atan2(Math.sin(q), Math.cos(q)); K.w += Math.max(-1.2 * dt, Math.min(1.2 * dt, q)); }
      if (K.geht) { const v = ARMEE.tempo * dt; K.x += zx / l * Math.min(l, v); K.z += zz / l * Math.min(l, v); K.gang += v; }
      this._stelle(K, Math.min(1, 3 * dt));
      if (!K.ab && this.uhr <= 0 && auf.length < frei) {   // you came close: the nearest one steps up, one after the other
        let best = null, bd = ARMEE.nah; for (const m of K.L) { const e = Math.hypot(m.x - sp.x, m.z - sp.z); if (e < bd) { bd = e; best = m; } }
        if (best) { this.uhr = ARMEE.takt; auf.push(this._raus(K, best)); }
      }
    }
    return auf;
  }
  // the director calls: takes the wanted kinds from the front rows. → those it has; the rest has to come another way
  hol(arten) { const aus = []; for (const art of arten) { suche: for (const K of this.kolonnen) for (const m of K.L) if (m.art === art) { aus.push(this._raus(K, m)); break suche; } } return aus; }
  // a shot: the first soldier on the ray (an upright cylinder is enough at this distance). → { K, m, t } or null
  strahl(ox, oy, oz, dx, dy, dz, max) {
    let best = null; const l2 = dx * dx + dz * dz; if (l2 < 1e-6) return null;
    for (const K of this.kolonnen) for (const m of K.L) {
      const px = m.x - ox, pz = m.z - oz, t = (px * dx + pz * dz) / l2; if (t < 0 || t > max || (best && t > best.t)) continue;
      const q = Math.hypot(ox + dx * t - m.x, oz + dz * t - m.z), y = oy + dy * t; if (q < m.a.r + 0.1 && y > 0 && y < m.a.h) best = { K, m, t };
    }
    return best;
  }
  // damage while he is still scenery. → true when he falls
  treffe(h, schaden) { h.m.leben -= schaden; if (h.m.leben > 0) return false; this._raus(h.K, h.m); return true; }
}
