// How the AEGIS squads work together on somebody wanted (Open World 2.0, sections 5 and 6; Justin's wanted table, 31 Dec):
// checkpoints and road blocks on the streets out of the search, and roles in the chase — one presses, one flanks, one runs
// ahead to the next crossing. Rules only, no picture, tests/einsatz.test.mjs. Numbers are our proposal.
import { STRASSEN } from './stadtplan.js';

export const EINSATZ = {
  // per wanted level: how many posts, how far from where you were last seen, who mans one, whether the road is closed
  sperre: { 4: { zahl: 2, weit: 78, arten: ['bulwark', 'trooper'], zu: false }, 5: { zahl: 3, weit: 80, arten: ['bulwark', 'marksman'], zu: true }, 6: { zahl: 5, weit: 85, arten: ['bulwark', 'marksman'], zu: true } },
  nah: 35, fern: 75,   // m: a post never appears nearer than nah, and not in view within fern
  weg: 120,            // m from the last known spot: a post this far behind is given up
  pause: 40,           // s until a post you have shot down is manned again
  wach: 30,            // m: from here on the crew watches for you
  abfangAb: 3,         // wanted level from which units run ahead
  abfang: [20, 70],    // m: how far ahead the crossing lies
};
const ENDE = 18;   // m: no post right before the end of a street, where the map is shut anyway

// ax 'x': the street lies at x = p and runs along z
export const KREUZUNGEN = STRASSEN.filter((s) => s[0] === 'x').flatMap(([, x, , v, b]) =>
  STRASSEN.filter((s) => s[0] === 'z' && s[1] >= v && s[1] <= b && x >= s[3] && x <= s[4]).map((s) => [x, s[1]]));

// where the streets leave a circle of `weit` m round `mitte`, the way you fled first, at least 25 m apart
export function sperrstellen(mitte, weit, flucht = { x: 0, z: 0 }) {
  const L = [];
  for (const [ax, p, h, v, b, name] of STRASSEN) {
    const quer = ax === 'x' ? mitte.x - p : mitte.z - p, laengs = ax === 'x' ? mitte.z : mitte.x;
    if (Math.abs(quer) >= weit) continue;
    const d = Math.sqrt(weit * weit - quer * quer);
    for (const l of [laengs - d, laengs + d]) {
      const x = ax === 'x' ? p : l, z = ax === 'x' ? l : p;
      if (l < v + ENDE || l > b - ENDE) continue;
      L.push({ id: `${ax}${p}:${Math.round(l / 8)}`, x, z, ax, h, name, wert: ((x - mitte.x) * flucht.x + (z - mitte.z) * flucht.z) / weit });
    }
  }
  return L.sort((a, b) => b.wert - a.wert).filter((s, i, A) => !A.slice(0, i).some((q) => Math.hypot(q.x - s.x, q.z - s.z) < 25));
}

// the crossing ahead of somebody fleeing from `ort` towards `flucht`, or null
export function abfangpunkt(ort, flucht) {
  if (!flucht.x && !flucht.z) return null;
  let best = null, bw = 0.5;   // within 60° of the way you run
  for (const [x, z] of KREUZUNGEN) {
    const dx = x - ort.x, dz = z - ort.z, d = Math.hypot(dx, dz);
    if (d < EINSATZ.abfang[0] || d > EINSATZ.abfang[1]) continue;
    const w = (dx * flucht.x + dz * flucht.z) / d;
    if (w > bw) { bw = w; best = [x, z]; }
  }
  return best;
}

// roles in the chase: heavy ones and the commander stay as they are, of the rest every third flanks, every third cuts you off
const FEST = ['bulwark', 'commander', 'marksman', 'jagddrohne', 'warden', 'breacher'];
export function rollen(gegner, held) {
  const fern = (g) => Math.hypot(g.k.x - held.x, g.k.z - held.z);
  gegner.filter((g) => !FEST.includes(g.art)).sort((a, b) => fern(a) - fern(b)).forEach((g, i) => { g.einsatzRolle = ['druck', 'flanke', 'abfangen'][i % 3]; });
}

export class Sperren {
  constructor() { this.L = []; this.pause = 0; }
  // o: { stufe, mitte, flucht, held } · d: { setze(art, x, z), sieht(x, z), auf(s), ab(s), frei(g): this unit is on its own again }
  schritt(dt, o, d) {
    const q = EINSATZ.sperre[o.stufe], fern = (s) => Math.hypot(s.x - o.held.x, s.z - o.held.z);
    const verdeckt = (s) => fern(s) > EINSATZ.fern || (fern(s) > EINSATZ.nah && !d.sieht(s.x, s.z));
    this.pause -= dt;
    for (const s of [...this.L]) {
      const lebt = s.leute.filter((g) => g.leben > 0);
      if (s.leute.length && !lebt.length && !s.gefallen) { s.gefallen = true; this.pause = EINSATZ.pause; }
      s.leute = lebt;
      // called off, outgrown or left behind: the crew goes hunting, the barriers go once nobody sees them go
      const fort = !q || s.zu !== q.zu || !o.mitte || Math.hypot(s.x - o.mitte.x, s.z - o.mitte.z) > EINSATZ.weg;
      if (fort) { for (const g of lebt) d.frei(g); s.leute = []; s.gefallen = true; }   // given up for good: it does not count any more
      if ((fort || s.gefallen) && verdeckt(s)) { d.ab(s); this.L.splice(this.L.indexOf(s), 1); continue; }
      for (const g of s.leute) g.ruht = !g.gereizt && Math.hypot(g.k.x - o.held.x, g.k.z - o.held.z) > EINSATZ.wach;
    }
    if (!q || !o.mitte || this.pause > 0 || this.L.filter((s) => !s.gefallen).length >= q.zahl) return null;
    const s = sperrstellen(o.mitte, q.weit, o.flucht).find((s) => verdeckt(s) && !this.L.some((b) => Math.hypot(b.x - s.x, b.z - s.z) < 25));
    if (!s) return null;
    // the crew stands behind the barrier and looks back at where you were
    const nx = s.ax === 'x' ? 0 : Math.sign(s.x - o.mitte.x) || 1, nz = s.ax === 'x' ? Math.sign(s.z - o.mitte.z) || 1 : 0;
    s.zu = q.zu; s.nx = nx; s.nz = nz;
    s.leute = q.arten.map((art, i) => {
      const seit = (i - (q.arten.length - 1) / 2) * 3.2, x = s.x + nx * 2 + nz * seit, z = s.z + nz * 2 + nx * seit, g = d.setze(art, x, z);
      if (g) { g.streife = 'sperre'; g.runde = { x, z, blick: [o.mitte.x, o.mitte.z] }; g.ruht = true; g.zustand = 'jagt'; g.gier = Math.atan2(nx, nz); }
      return g;
    }).filter(Boolean);
    this.L.push(s); d.auf(s); return s;
  }
  leere(d) { for (const s of this.L) d.ab(s); this.L = []; this.pause = 0; }
}
