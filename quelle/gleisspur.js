// Which ground the rail plan needs: the sample points of all tracks that run at street level. Pure numbers.
import PLAN from './gleisplan.json' with { type: 'json' };
import { netz } from './gleisnetz.js';
import { HUEGEL, strassenHoehe } from './gelaende.js';

export const SPUR = 2.6;   // free half width either side of a track
let _e = null;
// [track, [point …]] in runs that lie on level ground; cuttings, bridges and the hill come later
export function ebeneGleise() {
  if (_e) return _e;
  _e = [];
  for (const g of netz(PLAN).gleise.values()) {
    let lauf = [];
    for (const p of g.punkte) {
      if (Math.abs(p.y) < 0.3 && strassenHoehe(p.x, p.z) === 0) { lauf.push(p); continue; }
      if (lauf.length > 1) _e.push([g, lauf]); lauf = [];
    }
    if (lauf.length > 1) _e.push([g, lauf]);
  }
  return _e;
}
// is a train in the way of a house (left end of the front x/z, turned by a, w wide, d deep), or of a thing at (x, z)?
export function imHaus(x, z, a, w, d, r = SPUR) {
  const c = Math.cos(a), s = Math.sin(a);
  return ebeneGleise().some(([, L]) => L.some((p) => { const u = (p.x - x) * c - (p.z - z) * s, v = (p.x - x) * s + (p.z - z) * c; return u > -r && u < w + r && v > -d - r && v < r; }));
}
export const imGleis = (x, z, r = SPUR) => ebeneGleise().some(([, L]) => L.some((p) => Math.hypot(p.x - x, p.z - z) < r));
