// What AEGIS knows about you (Open World 2.0, section 4): who can see you, where you were last seen, and where each unit
// searches. Pure rules, no picture, tests/fahndung.test.mjs. The heat and the levels are Alarm in offenwelt.js.

// weit/flug: range of a robot / a flying one · nah: this close it notices you in any direction · kegel: half the field of view
export const SICHT = { weit: 45, flug: 55, nah: 8, kegel: 70 * Math.PI / 180, blind: 0.4 };
// funk: seconds the squads still follow you after contact is lost · neu: a unit picks a new spot after this long at the latest
export const SUCHE = { funk: 1.5, start: 14, waechst: 1.5, neu: 8, da: 2.5 };

// can this robot see the hero? sicht(ax, ay, az, bx, by, bz) → free line
export function erkennt(g, held, sicht) {
  if (!(g.leben > 0) || g.friedlich || g.starr > 0) return false;
  const k = g.k, dx = held.x - k.x, dz = held.z - k.z, d = Math.hypot(dx, dz);
  if (d > (g.a.flug ? SICHT.flug : SICHT.weit) * (g.blindStreu > 1 ? SICHT.blind : 1)) return false;
  // forward is (−sin gier, −cos gier)
  if (d > SICHT.nah && -(dx * Math.sin(g.gier) + dz * Math.cos(g.gier)) / d < Math.cos(SICHT.kegel)) return false;
  return sicht(k.x, k.y + 1.5, k.z, held.x, held.y + 1.4, held.z);
}

export class Suche {
  constructor(r = Math.random) { this.r = r; this.neu(); }
  neu() { this.letzte = null; this.flucht = { x: 0, z: 0 }; this.seit = 0; this.nr = 0; }
  // somebody sees you right now
  gesehen(held) {
    const a = this.letzte;
    if (a) { const x = held.x - a.x, z = held.z - a.z, l = Math.hypot(x, z); if (l > 0.5) this.flucht = { x: x / l, z: z / l }; }
    this.letzte = { x: held.x, y: held.y || 0, z: held.z }; this.seit = 0; this.nr++;
  }
  // a report without contact (a wreck, a fallen unit): they know the spot, not where you went from it
  melde(ort) { if (this.seit < SUCHE.funk && this.letzte) return; this.letzte = { x: ort.x, y: ort.y || 0, z: ort.z }; this.flucht = { x: 0, z: 0 }; this.seit = SUCHE.funk; this.nr++; }
  schritt(dt) { if (this.letzte) this.seit += dt; }
  // the circle they search, growing with the time since contact, at most `weit`
  radius(weit) { return Math.min(weit, SUCHE.start + SUCHE.waechst * this.seit); }
  // is the hero outside that circle
  entkommen(held, weit) { return !!this.letzte && Math.hypot(held.x - this.letzte.x, held.z - this.letzte.z) > this.radius(weit); }
  // where robot g heads while nobody sees you; null: contact, chase the hero. Each goes to the last known spot first,
  // then they spread around it, more of them the way you fled.
  ziel(g, weit) {
    const L = this.letzte; if (!L || this.seit < SUCHE.funk) return null;
    let z = g.suchZiel;
    if (!z || z.fuer !== this.nr) z = g.suchZiel = this._punkt(L.x, L.y, L.z);
    else if (this.seit - z.ab > SUCHE.neu || Math.hypot(z.x - g.k.x, z.z - g.k.z) < SUCHE.da) {
      const R = this.radius(weit), w = this.r() * Math.PI * 2, d = R * (0.3 + 0.7 * this.r()), v = this.r() < 0.6 ? R * 0.5 : 0;
      z = g.suchZiel = this._punkt(L.x + Math.sin(w) * d + this.flucht.x * v, L.y, L.z + Math.cos(w) * d + this.flucht.z * v);
    }
    return z;
  }
  // a stand-in for the hero: falsch – nothing that lands there hits them · such – nobody mistakes it for the hero
  _punkt(x, y, z) { return { x, y, z, h: 1.8, r: 0.5, vx: 0, vz: 0, falsch: true, such: true, fuer: this.nr, ab: this.seit }; }
}
