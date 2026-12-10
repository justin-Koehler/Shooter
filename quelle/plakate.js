// Posters and painted wall ads on the bare side walls (fire walls) of the row houses: the story's firms
// (Brask Bau, Wave 44, KERN, Station 9, …) turn up again and again at street level. Two static meshes for the whole city.
import * as THREE from 'three';
import { waehleTyp } from './haeuserbild.js';
import { uvWerbung } from './texturen.js';
import { LICHTHAFEN, abstandZuLinie, imPolygon } from './lichthafen.js';

const ZELLE = 30;
const h = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
const uvPlakat = (k) => { const c = k % 4, z = Math.floor(k / 4) % 2; return [c / 4, 1 - (z + 1) / 2, (c + 1) / 4, 1 - z / 2]; };

// is the point (x, z) outside every other lot?
function frei(raster, x, z, selbst) {
  const i = Math.floor(x / ZELLE), j = Math.floor(z / ZELLE);
  for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) for (const t of raster.get((i + di) + ',' + (j + dj)) || []) {
    if (t === selbst) continue;
    const c = Math.cos(t.dreh || 0), s = Math.sin(t.dreh || 0), dx = x - t.cx, dz = z - t.cz;
    if (Math.abs(dx * c + dz * s) < t.w / 2 + 0.1 && Math.abs(-dx * s + dz * c) < t.d / 2 + 0.1) return false;
  }
  return true;
}

class Flaechen {
  constructor() { this.p = []; this.n = []; this.uv = []; this.i = []; }
  // a quad on the side wall: t lot, s side (±1), lz centre along the wall, y bottom, b width, hh height, ab distance from the wall
  quad(t, s, lz, y, b, hh, ab, [u0, v0, u1, v1]) {
    const c = Math.cos(t.dreh || 0), sn = Math.sin(t.dreh || 0), lx = s * (t.w / 2 + ab), y0 = (t.y0 || 0) + y;
    const k = this.p.length / 3;
    // left/right as seen from the street in front of this wall: "right" runs along −s·z
    for (const [r, o, u, v] of [[-1, 0, u0, v0], [1, 0, u1, v0], [1, 1, u1, v1], [-1, 1, u0, v1]]) {
      const z = lz - s * r * b / 2;
      this.p.push(t.cx + lx * c - z * sn, y0 + o * hh, t.cz + lx * sn + z * c);
      this.n.push(s * c, 0, s * sn); this.uv.push(u, v);
    }
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  netz(stoff, name) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.i);
    const m = new THREE.Mesh(g, stoff); m.name = name; m.receiveShadow = true;
    return m;
  }
}

// strassen: the street pieces ({ punkte, breite }); in the core the walls facing a street carry awnings, signs and
// air conditioners (strassenplan.js), so they get no poster or mural there
export function plakate(welt, lose, M, strassen = []) {
  const raster = new Map();
  for (const t of lose) { const k = Math.floor(t.cx / ZELLE) + ',' + Math.floor(t.cz / ZELLE); (raster.get(k) || raster.set(k, []).get(k)).push(t); }
  const bild = new Flaechen(), papier = new Flaechen();
  let nBild = 0, nPapier = 0;
  for (const t of lose) {
    const typ = waehleTyp(t) || '', hoch = (t.y1 || 0) - (t.y0 || 0);
    if (!/^(backstein|putz)_/.test(typ) || hoch < 7 || t.d < 6) continue;
    const c = Math.cos(t.dreh || 0), sn = Math.sin(t.dreh || 0);
    for (const s of [-1, 1]) {
      // bare only if nothing stands beside it, close and a little further out
      const offen = [0.7, 2.5].every((a) => { const lx = s * (t.w / 2 + a); return frei(raster, t.cx + lx * c, t.cz + lx * sn, t) && frei(raster, t.cx + lx * c - (t.d / 3) * sn, t.cz + lx * sn + (t.d / 3) * c, t); });
      if (!offen) continue;
      const mx = t.cx + s * (t.w / 2) * c, mz = t.cz + s * (t.w / 2) * sn, vor = { x: mx + s * c * 3, z: mz + s * sn * 3 };
      if (imPolygon({ x: t.cx, z: t.cz }, LICHTHAFEN.kern) && strassen.some((q) => abstandZuLinie(vor, q.punkte) < q.breite / 2 + 6)) continue;
      const r1 = h(t.cx + s * 3.7, t.cz), r2 = h(t.cz - s * 5.1, t.cx);
      if (r1 < 0.5) {   // a big painted ad, kept clear of the front corner and below the coping
        let B = Math.min(t.d - 3, 11);
        const Hm = Math.min(B / 2, hoch - 1.4 - 3.6); B = Math.min(B, Hm * 2);
        if (B >= 4) { bild.quad(t, s, t.d / 2 - 1.5 - B / 2, 3.6, B, B / 2, 0.035, uvWerbung(Math.floor(r1 * 2 * 16))); nBild++; }
      }
      if (r2 < 0.6) {   // two to four paper posters at eye height, near the street
        const n = 2 + Math.floor(r2 * 5) % 3;
        for (let k = 0; k < n; k++) {
          const z = t.d / 2 - 1.3 - k * 0.86;
          if (z < -t.d / 2 + 0.6) break;
          papier.quad(t, s, z, 0.95 + 0.06 * h(k, t.cx), 0.78, 1.1, 0.045 + 0.004 * k, uvPlakat(Math.floor(h(t.cx * 1.7 + k * 13.1, t.cz + k * 7.3 + s) * 8)));
          nPapier++;
        }
      }
    }
  }
  const netze = [];
  if (nBild) netze.push(bild.netz(M.wandbild, 'wandbilder'));
  if (nPapier) netze.push(papier.netz(M.plakat, 'plakate'));
  for (const m of netze) welt.add(m);
  return { wandbilder: nBild, plakate: nPapier };
}
