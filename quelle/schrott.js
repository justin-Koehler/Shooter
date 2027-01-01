// Scrap to pick up in the city and sell at RESTWERT (Justin, 31.12., doku/vorgaben/wirtschaft-und-lieferdienst.md, section 3):
// no menu, no mark on the map, one sees it lying there. Pure rules, no picture; schrottspiel.js puts them into the game,
// tests/schrott.test.mjs checks them. What RESTWERT pays: ANKAUF in waren.js.

// where something can lie: [x, z] on open ground, away from the counters
export const ORTE = [
  [64.6, 20], [62, -18], [62, 8], [63, -27], [66, -60], [62, 104], [9, -20], [0, 60],
  [-23, -47], [-26, -36], [-50, -36], [7.5, -72], [58, -68], [-98, -82], [-96.5, -58], [-120, 84],
  [-150, 38], [-160, 22], [-160, 37], [-160, 68], [-173.5, -44], [-174, -58], [-178, 8], [-164, 53],
];
// how often each kind turns up (a proposal); a rift fragment only once the rift is open
export const FUNDE = { schrott: 30, elektro: 28, uhr: 16, sensor: 12, servo: 10, rissfragment: 3, prototyp: 1 };
export const LIEGT = 8, NACHSCHUB = 40;   // pieces lying about at a time; seconds until the next one
const FERN = 30;                          // nothing appears closer than this

export function fundArt(r, riss = false) {
  const L = Object.entries(FUNDE).filter(([id]) => riss || id !== 'rissfragment');
  let n = r * L.reduce((s, [, g]) => s + g, 0);
  return (L.find(([, g]) => (n -= g) < 0) || L[L.length - 1])[0];
}

export class Schrott {
  constructor(r = Math.random) { this.r = r; this.liegt = new Map(); this.pause = 0; this.voll = false; }
  // → true: something new lies somewhere
  schritt(dt, ort, riss) {
    if (this.voll && (this.liegt.size >= LIEGT || (this.pause -= dt) > 0)) return false;
    const frei = ORTE.map((_, i) => i).filter((i) => !this.liegt.has(i) && Math.hypot(ort[0] - ORTE[i][0], ort[1] - ORTE[i][1]) > FERN);
    if (!frei.length) return false;
    this.liegt.set(frei[Math.floor(this.r() * frei.length)], fundArt(this.r(), riss));
    this.voll ||= this.liegt.size >= LIEGT; this.pause = NACHSCHUB; return true;
  }
  // picked up → the kind, or null
  nimm(i) { const id = this.liegt.get(i) || null; if (id) { if (this.liegt.size >= LIEGT) this.pause = NACHSCHUB; this.liegt.delete(i); } return id; }
}
