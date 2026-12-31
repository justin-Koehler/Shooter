// The elevated railway beyond the hand-made line: from the west end of Water Street on, out of the city (behind the facades that
// close the map) and back to Fulton Avenue from the south. Its only station, Station 9, stands on the hand-made part.
// No graphics library here.
import { S, F, lcg } from './brooklynform.js';
import { GLATT, LEUCHT } from './stadtfern.js';

const U = 6.3, DECK = 7.7, OBEN = 7.87, H = 4.3, BO = 0.14, R = 16, STUECK = 60;   // as HB in brooklynplan.js (not imported: circle)
const WEG = [[-244, -40], [-330, -40], [-330, 250], [13.5, 250], [13.5, 230]];
const GRUEN = '#177a80', DUNKEL = '#115a66', HOLZ = '#8a5446', LACKE = [GRUEN, '#68938b', '#14606a', '#0b929f', '#537f75'];

// centre line with rounded corners, a point every two metres: { x, z, s, dx, dz, nx, nz }, n: right of travel
function linie() {
  const roh = [], gerade = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2)); for (let i = 0; i < n; i++) roh.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); };
  let von = WEG[0];
  for (let i = 1; i + 1 < WEG.length; i++) {
    const [a, b, c] = [WEG[i - 1], WEG[i], WEG[i + 1]], e = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }, u = e(a, b), v = e(b, c), w = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))), t = R * Math.tan(w / 2), k = [b[0] - u[0] * t, b[1] - u[1] * t], sinn = Math.sign(u[0] * v[1] - u[1] * v[0]), m = [k[0] - u[1] * R * sinn, k[1] + u[0] * R * sinn], n = Math.ceil(R * w / 2);
    gerade(von, k); for (let j = 0; j < n; j++) { const q = w * j / n * sinn, x = k[0] - m[0], z = k[1] - m[1]; roh.push([m[0] + x * Math.cos(q) - z * Math.sin(q), m[1] + x * Math.sin(q) + z * Math.cos(q)]); }
    von = [b[0] + v[0] * t, b[1] + v[1] * t];
  }
  gerade(von, WEG[WEG.length - 1]); roh.push(WEG[WEG.length - 1]); let s = 0;
  return roh.map(([x, z], i) => { const a = roh[Math.max(0, i - 1)], b = roh[Math.min(roh.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; if (i) s += Math.hypot(x - roh[i - 1][0], z - roh[i - 1][1]); return { x, z, s, dx, dz, nx: -dz, nz: dx }; });
}
export const RING = linie();
const bei = (s) => { let i = 1; while (i < RING.length - 1 && RING[i].s < s) i++; const a = RING[i - 1], b = RING[i], u = (s - a.s) / (b.s - a.s); return { ...b, x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u, s, a: Math.atan2(b.dz, b.dx) }; };
const naechste = (x, z) => RING.reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a));
// what stands in the way of the railway: trees under it, everything where a stair comes down
export function bahnFrei(x, z, art) {
  const q = naechste(x, z), d = Math.abs((x - q.x) * q.nx + (z - q.z) * q.nz), l = Math.abs((x - q.x) * q.dx + (z - q.z) * q.dz); if (l > 3 || d > 11) return true;
  if (art === 'baum') return d > 8.6; if (_stuetzen.some((t) => Math.hypot(t.x - x, t.z - z) < (art.startsWith('auto') ? 2 : 1.1))) return false;
  return true;
}
let _stuetzen = [];
// columns stand at the kerbs of the street below, never in a carriageway or a house
export function legeBahn(strassen, haeuser) {
  const fahrbahn = (x, z, r) => strassen.some(([ax, p, h, a, b]) => { const [q, t] = ax === 'x' ? [x, z] : [z, x]; return Math.abs(q - p) < h + r && t > a - r && t < b + r; }); _stuetzen = [];
  for (let s = 6; s < RING[RING.length - 1].s - 4; s += 12.2) for (const sd of [-1, 1]) {
    const c = bei(s); let q = 4; const P = () => [c.x + c.nx * sd * q, c.z + c.nz * sd * q]; while (q < 6.3 && fahrbahn(...P(), 0.6)) q += 0.25;
    const [x, z] = P(); if ((fahrbahn(x, z, 0.5) || haeuser.some((b) => x > b.x0 - 0.7 && x < b.x1 + 0.7 && z > b.z0 - 0.7 && z < b.z1 + 0.7))) continue;
    _stuetzen.push({ x, z, s, sd, q, a: c.a, c });
  }
  return _stuetzen;
}

const drin = (s, a, b) => s >= a && s < b;
function plan(a, b) {
  return ({ schraeg, haken }) => {
    const quer = (s0, s1, q0, q1, y0, y1, extra) => { const p = bei((s0 + s1) / 2), q = (q0 + q1) / 2; schraeg(p.x + p.nx * q, p.z + p.nz * q, s1 - s0, Math.abs(q1 - q0), -p.a, y0, y1, extra); };
    for (let s = a; s < b - 0.01; s += 6) { quer(s - 0.3, Math.min(b, s + 6) + 0.3, -H, H, U, OBEN, { viadukt: true, art: 'stahl', tritt: true }); }
    for (const t of _stuetzen) if (drin(t.s, a, b)) { schraeg(t.x, t.z, 0.72, 0.72, -t.a, 0, U, { stuetze: true, art: 'stahl', stahl: true }); haken.push({ x: t.x - t.c.nx * t.sd * 0.7, y: 5.2, z: t.z - t.c.nz * t.sd * 0.7, r: 9 }); }
  };
}

function stuetze(f, t, nr) {
  const c = F(LACKE[nr % 5]), d = F(DUNKEL), st = S.lack; f.in(t.x, 0, t.z, -t.a, () => {
    { f.k(-0.78, 0.78, 0, 0.32, -0.78, 0.78, F('#b3a99c'), S.beton, 'u', 0.09); f.k(-0.6, 0.6, 0.32, 0.55, -0.6, 0.6, F('#c0b5a6'), S.beton, 'u', 0.08); }
    for (const s of [-1, 1]) f.k(-0.36, 0.36, 0.5, U, s > 0 ? 0.26 : -0.36, s > 0 ? 0.36 : -0.26, c, st, 'uo', 0.03); f.k(-0.09, 0.09, 0.5, U, -0.27, 0.27, d, st, 'uovh');
    for (const y of [1.15, 4.6]) for (const s of [-1, 1]) f.k(-0.42, 0.42, y - 0.3, y + 0.3, s > 0 ? 0.36 : -0.4, s > 0 ? 0.4 : -0.36, F(GRUEN, 1.15), st, '', 0.018);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const p = (k) => { const q = k / 4 * Math.PI / 2; return [s * (0.3 + 1.7 - 1.7 * Math.cos(q)), U - 1.75 + 1.7 * Math.sin(q), 0]; }, u = p(i), v = p(i + 1); f.stab(u, v, 0.1, c, st, 0.45); }
    for (let i = 0; i < 8; i++) { const p = (k) => [Math.cos(k / 8 * 6.2832) * 0.2, 5.2 + Math.sin(k / 8 * 6.2832) * 0.2, -t.sd * 0.55]; f.stab(p(i), p(i + 1), 0.07, F('#f2b134'), S.metall); }
  });
}
function nah(a, b, nr) {
  return (f) => {
    const L = RING, i0 = L.findIndex((q) => q.s >= a - 0.01), e = L.findIndex((q) => q.s >= b), i1 = e < 0 ? L.length - 1 : e, c = F(LACKE[nr % 5]), d = F(DUNKEL), r = lcg(50 + nr), st = S.lack;
    for (const s of [-1, 1]) {
      const q = s * H; f.balken(L, i0, i1, Math.min(q, q - s * 0.08), Math.max(q, q - s * 0.08), U, U + 1.35, c, st, 'uo'); f.balken(L, i0, i1, q - 0.24, q + 0.24, U - 0.05, U + 0.04, F(LACKE[nr % 5], 1.12), st); f.balken(L, i0, i1, q - 0.24, q + 0.24, U + 1.32, U + 1.42, F(LACKE[nr % 5], 1.25), st);
      f.balken(L, i0, i1, s * 2 - 0.16, s * 2 + 0.16, U + 0.35, U + 1.0, d, st, 'o'); for (const g of [1.28, 2.72]) f.balken(L, i0, i1, s * g - 0.05, s * g + 0.05, DECK + 0.02, DECK + 0.17, F('#8a6f5c'), S.metall, 'u');
    }
    f.balken(L, i0, i1, -0.9, 0.9, DECK, DECK + 0.13, F(HOLZ, 0.95), S.holz, 'u');
    for (let s = a, k = 0; s < b; s += 0.74, k++) { const p = bei(s); f.in(p.x, 0, p.z, -p.a, () => { f.k(-0.13, 0.13, DECK - 0.2, DECK, -H - 0.3 - r() * 0.3, H + 0.3 + r() * 0.3, F(HOLZ, 0.75 + r() * 0.5), S.holz, 'u'); if (k % 3 === 0) for (const q of [-1, 1]) f.k(-0.05, 0.05, U + 0.04, U + 1.32, q > 0 ? H : -H - 0.13, q > 0 ? H + 0.13 : -H, F(LACKE[nr % 5], 1.12), st, 'uo'); if (k % 6 === 0) { f.k(-0.14, 0.14, U + 0.1, U + 0.8, -H, H, c, st, 'vh'); f.stab([0, U + 0.25, -H], [4.4, U + 0.25, H], 0.09, d, st); } }); }
    _stuetzen.forEach((t) => { if (!drin(t.s, a, b)) return; stuetze(f, t, nr); if (t.q > H) f.in(t.c.x, 0, t.c.z, -t.a, () => { const x = t.sd * t.q; f.k(-0.22, 0.22, U - 0.7, U - 0.02, Math.min(0, x) - 0.3, Math.max(0, x) + 0.3, c, st, '', 0.03); }); });
  };
}
function fern(a, b, nr) {
  return (f) => {
    const L = RING.filter((q, i) => (q.s >= a - 0.01 && q.s <= b + 0.01 && (i % 5 === 0 || q.s < a + 2 || q.s > b - 2))), c = F(LACKE[nr % 5]); f.balken(L, 0, L.length - 1, -H, H, U, OBEN, c, GLATT);
    for (const t of _stuetzen) if (drin(t.s, a, b)) f.k(t.x - 0.4, t.x + 0.4, 0, U, t.z - 0.4, t.z + 0.4, c, GLATT, 'uo');
  };
}
const ENDE = RING[RING.length - 1].s, ANZAHL = Math.round(ENDE / STUECK);
export const BAHN = Array.from({ length: ANZAHL }, (_, i) => {
  const a = ENDE * i / ANZAHL, b = ENDE * (i + 1) / ANZAHL, L = RING.filter((q) => q.s >= a - 2 && q.s <= b + 2), g = (k, f) => f(...L.map((q) => q[k]));
  return { id: 'bahn' + i, x0: g('x', Math.min) - 6, x1: g('x', Math.max) + 6, z0: g('z', Math.min) - 6, z1: g('z', Math.max) + 6, h: 12, plan: plan(a, b), nah: nah(a, b, i), fern: fern(a, b, i) };
});
