// Shared by the tests of the Brooklyn block: a flood fill with the real body and the real collision, half a metre at a time.
import { planeBrooklyn, AUTOS_B } from '../quelle/brooklynplan.js';
import { Raum } from '../quelle/kollision.js';
export const P = planeBrooklyn();
export const raumB = (zu = []) => { const raum = new Raum([...P.kaesten.map((b) => ({ ...b })), ...zu]); for (const b of P.innen) raum.gruben.push(...b.gruben); return raum; };
const k = (x, z, y = 0) => Math.round(x * 2) + ',' + Math.round(z * 2) + ',' + Math.round(y * 2);   // heights in steps of half a metre: one place may have several floors
// zu: boxes that close a way; feld: only inside this field; r, h: size of the body; .ohne(box) walks the same steps again with one way closed
export function erreichbar({ zu = [], ab = P.start, feld = P.grenze, r = 0.35, h = 1.8 } = {}) {
  const raum = raumB([...zu, ...AUTOS_B.map(([, x, z]) => ({ x0: x - 2.4, x1: x + 2.4, z0: z - 2.4, z1: z + 2.4, y0: 0, y1: 1.5 }))]);
  const da = new Map(), st = { x: ab.x, z: ab.z, y: ab.y ?? 0.2 }, reihe = [st], anfang = k(st.x, st.z, st.y), weiter = new Map(); st.key = anfang; da.set(anfang, st.y);
  while (reihe.length) {
    const p = reihe.pop(), W = []; weiter.set(p.key, W);
    for (const [dx, dz] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) {
      const zx = p.x + dx, zz = p.z + dz, b = { x: p.x, y: p.y, z: p.z, vy: 0, r, h, boden: true };
      raum.bewege(b, dx, dz, 0.05, null, feld); if (Math.hypot(b.x - zx, b.z - zz) > 0.12) continue;
      raum.bewege(b, 0, 0, 0.6, null, feld); const key = k(zx, zz, b.y); W.push(key); if (da.has(key)) continue; da.set(key, b.y); reihe.push({ x: zx, z: zz, y: b.y, key });
    }
  }
  const macheHat = (da) => (x, z, r = 1, y = 0) => { for (let a = -r; a <= r; a += 0.5) for (let b = -r; b <= r; b += 0.5) for (const h of [-0.5, 0, 0.5, 1]) if (da.has(k(x + a, z + b, y + h))) return true; return false; };
  const ohne = (B) => {
    const zu = (q) => { const [x, z] = q.split(',').map((v) => v / 2), y = da.get(q); return x > B.x0 - 0.35 && x < B.x1 + 0.35 && z > B.z0 - 0.35 && z < B.z1 + 0.35 && y < B.y1 && y + 1.8 > B.y0; };
    const neu = new Set([anfang]), R = [anfang]; let n = 0; while (R.length) for (const q of weiter.get(R.pop())) if (!neu.has(q)) { if (zu(q)) { n++; continue; } neu.add(q); R.push(q); }
    return { hat: macheHat(neu), n };
  };
  return { hat: macheHat(da), da, ohne };
}
// highest floor that was reached near a place
export const hoehe = (E, x, z, r = 0.5) => { let m = -9; for (const [q, y] of E.da) { const [a, b] = q.split(',').map((v) => v / 2); if (Math.abs(a - x) <= r && Math.abs(b - z) <= r) m = Math.max(m, y); } return m; };
