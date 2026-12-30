// The elevated railway as a ring round the city: from the west end of the hand-made line (Water Street) north along Heights Avenue,
// east along HELIOS Boulevard, south over the park and the water to the quay, back to Fulton Avenue. Five stations; the sixth,
// Station 9, stands on the hand-made part. One walks on the whole deck; every station has two stairs. No graphics library here.
import { S, F, lcg } from './brooklynform.js';
import { GLATT, LEUCHT } from './stadtfern.js';
import { schrift } from './stadt_zentrum.js';

const U = 6.3, DECK = 7.7, OBEN = 7.87, H = 4.3, BO = 0.14, R = 16, STUECK = 60;   // as HB in brooklynplan.js (not imported: circle)
const WEG = [[-244, -40], [-270, -40], [-270, -295], [200, -295], [200, -52], [130, 104], [130, 290], [13.5, 290], [13.5, 230]];
const GRUEN = '#177a80', DUNKEL = '#115a66', HOLZ = '#8a5446', LACKE = [GRUEN, '#68938b', '#14606a', '#0b929f', '#537f75'], NACHT = F('#283d54'), CREME = F('#f4ecd8'), GELB = F('#ffc63e'), LICHT = F('#ffdf9a');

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
// treppen: [side (1: right of travel), end (1: the far one)]
export const HALTE = [
  { name: 'DOWNTOWN', x: -45, z: -295, l: 19, treppen: [[1, -1], [-1, 1]] }, { name: 'HELIOS', x: 150, z: -295, l: 19, treppen: [[1, -1], [-1, 1]] },
  { name: 'RIVERSIDE', x: 200, z: -145, l: 17, treppen: [[1, -1], [-1, 1]] }, { name: 'HARBOR', x: 130, z: 200, l: 19, treppen: [[1, -1], [-1, 1]] }, { name: 'DEPOT', x: 13.5, z: 240.2, l: 9, treppen: [[-1, -1]], seiten: [-1] },
].map((h) => ({ ...h, ...bei(naechste(h.x, h.z).s) }));
const N = 26, HOCH = (OBEN - BO) / N, TIEF = 0.46, Q0 = 5.3, Q1 = 7.5, KANTE = 7.7;   // stairs: number, rise, tread; across the line from Q0 to Q1; edge of the platform
const amWasser = (z) => z > -78 && z < 127;

// what stands in the way of the railway: trees under it, everything where a stair comes down
export function bahnFrei(x, z, art) {
  const q = naechste(x, z), d = Math.abs((x - q.x) * q.nx + (z - q.z) * q.nz), l = Math.abs((x - q.x) * q.dx + (z - q.z) * q.dz); if (l > 3 || d > 11) return true;
  if (art === 'baum') return d > 8.6; if (_stuetzen.some((t) => Math.hypot(t.x - x, t.z - z) < (art.startsWith('auto') ? 2 : 1.1))) return false;
  return !HALTE.some((h) => Math.abs(q.s - h.s) < h.l + N * TIEF + 2 && d > Q0 - 1.2 && d < KANTE + 0.8);
}
let _stuetzen = [];
// columns stand at the kerbs of the street below, never in a carriageway or a house
export function legeBahn(strassen, haeuser) {
  const fahrbahn = (x, z, r) => strassen.some(([ax, p, h, a, b]) => { const [q, t] = ax === 'x' ? [x, z] : [z, x]; return Math.abs(q - p) < h + r && t > a - r && t < b + r; }); _stuetzen = [];
  for (let s = 6; s < RING[RING.length - 1].s - 4; s += 12.2) for (const sd of [-1, 1]) {
    const c = bei(s); if (c.x > 60 && (Math.abs(c.z + 80) < 3 || Math.abs(c.z - 127.5) < 2)) continue; const wasser = amWasser(c.z) && c.x > 60; let q = 4; const P = () => [c.x + c.nx * sd * q, c.z + c.nz * sd * q]; if (!wasser) while (q < 6.3 && fahrbahn(...P(), 0.6)) q += 0.25;
    const [x, z] = P(); if (!wasser && (fahrbahn(x, z, 0.5) || haeuser.some((b) => x > b.x0 - 0.7 && x < b.x1 + 0.7 && z > b.z0 - 0.7 && z < b.z1 + 0.7))) continue;
    if (HALTE.some((h) => h.treppen.some(([t, e]) => t === sd && (s - h.s) * e > h.l - 1 && (s - h.s) * e < h.l + N * TIEF + 1)) && q > Q0 - 0.7) continue;
    _stuetzen.push({ x, z, s, sd, q, a: c.a, wasser, c });
  }
  return _stuetzen;
}

const drin = (s, a, b) => s >= a && s < b;
function plan(a, b) {
  return ({ schraeg, haken }) => {
    const quer = (s0, s1, q0, q1, y0, y1, extra) => { const p = bei((s0 + s1) / 2), q = (q0 + q1) / 2; schraeg(p.x + p.nx * q, p.z + p.nz * q, s1 - s0, Math.abs(q1 - q0), -p.a, y0, y1, extra); };
    for (let s = a; s < b - 0.01; s += 6) { quer(s - 0.3, Math.min(b, s + 6) + 0.3, -H, H, U, OBEN, { viadukt: true, art: 'stahl', tritt: true }); for (let u = s; u < Math.min(b, s + 6); u += 2) { const c = bei(u + 1); if (c.x > 60 && c.z > -84 && c.z < 131) for (const q of [-H + 0.1, H - 0.1]) quer(u - 0.5, u + 2.5, q - 0.15, q + 0.15, OBEN - 0.4, 14, { rand: true }); } }
    for (const t of _stuetzen) if (drin(t.s, a, b)) { schraeg(t.x, t.z, 0.72, 0.72, -t.a, t.wasser ? -4 : 0, U, { stuetze: true, art: 'stahl', stahl: true }); if (!t.wasser) haken.push({ x: t.x - t.c.nx * t.sd * 0.7, y: 5.2, z: t.z - t.c.nz * t.sd * 0.7, r: 9 }); }
    for (const h of HALTE) if (drin(h.s, a, b)) {
      for (const sd of h.seiten || [-1, 1]) { const t = h.treppen.find((q) => q[0] === sd); quer(h.s - h.l, h.s + h.l, sd * H, sd * KANTE, OBEN - 0.5, OBEN, { tritt: true, art: 'holz', hochpunkt: true }); quer(h.s - h.l, h.s + h.l, sd * (KANTE - 0.1), sd * KANTE, OBEN, OBEN + 1.1, { gitter: true, art: 'stahl' }); for (const e of [-1, 1]) { const x = h.s + e * h.l; if (t && t[1] === e) quer(x - 0.05, x + 0.05, sd * H, sd * Q0, OBEN, OBEN + 1.1, { gitter: true, art: 'stahl' }); else quer(x - 0.05, x + 0.05, sd * H, sd * KANTE, OBEN, OBEN + 1.1, { gitter: true, art: 'stahl' }); } }
      for (const [sd, e] of h.treppen) for (let i = 0; i < N - 1; i++) { const x = h.s + e * (h.l + i * TIEF), y = OBEN - (i + 1) * HOCH; quer(Math.min(x, x + e * TIEF), Math.max(x, x + e * TIEF), sd * Q0, sd * Q1, Math.max(0, y - 0.45), y, { tritt: true, art: 'stahl' }); }
    }
  };
}

function stuetze(f, t, nr) {
  const c = F(LACKE[nr % 5]), d = F(DUNKEL), st = S.lack; f.in(t.x, 0, t.z, -t.a, () => {
    if (t.wasser) { f.k(-1.5, 1.5, -16, 0.9, -1.5, 1.5, F('#b3a99c'), S.beton, 'u', 0.2); f.k(-1.1, 1.1, 0.9, 1.5, -1.1, 1.1, F('#c0b5a6'), S.beton, 'u', 0.12); } else { f.k(-0.78, 0.78, 0, 0.32, -0.78, 0.78, F('#b3a99c'), S.beton, 'u', 0.09); f.k(-0.6, 0.6, 0.32, 0.55, -0.6, 0.6, F('#c0b5a6'), S.beton, 'u', 0.08); }
    for (const s of [-1, 1]) f.k(-0.36, 0.36, 0.5, U, s > 0 ? 0.26 : -0.36, s > 0 ? 0.36 : -0.26, c, st, 'uo', 0.03); f.k(-0.09, 0.09, 0.5, U, -0.27, 0.27, d, st, 'uovh');
    for (const y of [1.15, 4.6]) for (const s of [-1, 1]) f.k(-0.42, 0.42, y - 0.3, y + 0.3, s > 0 ? 0.36 : -0.4, s > 0 ? 0.4 : -0.36, F(GRUEN, 1.15), st, '', 0.018);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const p = (k) => { const q = k / 4 * Math.PI / 2; return [s * (0.3 + 1.7 - 1.7 * Math.cos(q)), U - 1.75 + 1.7 * Math.sin(q), 0]; }, u = p(i), v = p(i + 1); f.stab(u, v, 0.1, c, st, 0.45); }
    for (let i = 0; i < 8; i++) { const p = (k) => [Math.cos(k / 8 * 6.2832) * 0.2, 5.2 + Math.sin(k / 8 * 6.2832) * 0.2, -t.sd * 0.55]; f.stab(p(i), p(i + 1), 0.07, F('#f2b134'), S.metall); }
  });
}
function halt(f, h) {   // local: x along the line, z to the right of it
  f.in(h.x, 0, h.z, -h.a, () => {
    const l = h.l, st = S.lack, g = F(GRUEN), hell = F('#2f9a9c');
    for (const sd of h.seiten || [-1, 1]) {
      const z = (a, b) => (sd > 0 ? [a, b] : [-b, -a]), t = h.treppen.find((q) => q[0] === sd);
      f.k(-l, l, OBEN - 0.32, OBEN - 0.06, ...z(H, KANTE), F(DUNKEL), st); for (let i = 0; i < 12; i++) f.k(-l, l, OBEN - 0.06, OBEN, ...z(H + i * 0.283, H + i * 0.283 + 0.26), F(HOLZ, 1.05 + (i % 3) * 0.12), S.holz, 'ulr'); f.k(-l, l, OBEN, OBEN + 0.015, ...z(H + 0.05, H + 0.4), GELB, st, 'u');
      for (let x = -l + 3; x < l; x += 6.1) f.stab([x, U + 0.2, sd * H], [x, OBEN - 0.35, sd * (KANTE - 0.3)], 0.18, g, st);
      // railing, roof on posts with a scalloped edge, benches, lamps, name boards
      for (const y of [1.08, 0.6, 0.14]) f.k(-l, l, OBEN + y - 0.05, OBEN + y + 0.03, ...z(KANTE - 0.08, KANTE), y > 1 ? hell : g, st); for (let x = -l; x <= l + 0.01; x += 0.5) f.k(x - 0.02, x + 0.02, OBEN, OBEN + 1.05, ...z(KANTE - 0.06, KANTE - 0.02), g, st, 'uo');
      const m = l - 4; for (let x = -m; x <= m + 0.01; x += m / 3) { f.k(x - 0.1, x + 0.1, OBEN, OBEN + 3.2, ...z(KANTE - 0.35, KANTE - 0.15), g, st, 'u', 0.03); f.stab([x, OBEN + 2.3, sd * (KANTE - 0.25)], [x, OBEN + 3.25, sd * (H + 1.1)], 0.09, hell, st); }
      f.quad(...[[-m - 1, OBEN + 3.2, sd * (KANTE + 0.3)], [m + 1, OBEN + 3.2, sd * (KANTE + 0.3)], [m + 1, OBEN + 3.75, sd * (H + 0.3)], [-m - 1, OBEN + 3.75, sd * (H + 0.3)]], F('#d9583f'), S.lack, [0, 1, 0]); f.quad(...[[-m - 1, OBEN + 3.12, sd * (KANTE + 0.3)], [m + 1, OBEN + 3.12, sd * (KANTE + 0.3)], [m + 1, OBEN + 3.67, sd * (H + 0.3)], [-m - 1, OBEN + 3.67, sd * (H + 0.3)]], F('#e8cfa8'), S.holz, [0, -1, 0]);
      f.k(-m - 1, m + 1, OBEN + 3.5, OBEN + 3.8, ...z(H + 0.22, H + 0.32), CREME, st); for (let x = -m - 1; x < m + 0.9; x += 0.5) f.dreieck([x, OBEN + 3.5, sd * (H + 0.27)], [x + 0.5, OBEN + 3.5, sd * (H + 0.27)], [x + 0.25, OBEN + 3.28, sd * (H + 0.27)], CREME, st, [0, 0, -sd]);
      for (let x = -m + m / 6; x < m; x += m / 3) { f.k(x - 0.5, x + 0.5, OBEN + 3.28, OBEN + 3.36, ...z(H + 1.4, H + 1.62), LICHT, S.leucht); f.k(x - 1, x + 1, OBEN + 0.42, OBEN + 0.5, ...z(KANTE - 0.85, KANTE - 0.4), F('#c98a4a'), S.holz, '', 0.02); f.k(x - 1, x + 1, OBEN + 0.62, OBEN + 1.0, ...z(KANTE - 0.38, KANTE - 0.32), F('#c98a4a'), S.holz, '', 0.02); for (const e of [-0.8, 0.8]) f.k(x + e - 0.04, x + e + 0.04, OBEN, OBEN + 0.42, ...z(KANTE - 0.8, KANTE - 0.45), NACHT, S.metall); }
      const tafel = (x, y, zz, a, s) => f.in(x, y, zz, a, () => { const b = h.name.length * 2.7 * s + 0.35; f.k(-b, b, -0.3, 6 * s + 0.3, -0.1, 0, NACHT, st, '', 0.04); f.k(-b + 0.08, b - 0.08, 6 * s + 0.12, 6 * s + 0.2, 0, 0.02, GELB, st); schrift(f, h.name, 0, 0, 0.02, s, CREME, S.leucht, 0.05); });
      for (const x of [-m / 2, m / 2]) tafel(x, OBEN + 2.0, sd * (KANTE - 0.4), sd > 0 ? Math.PI : 0, 0.09);
      tafel(0, OBEN + 1.2, sd * (KANTE + 0.12), sd > 0 ? 0 : Math.PI, 0.16);
      if (!t) continue; const e = t[1];
      for (let i = 0; i < N - 1; i++) { const x = e * (l + i * TIEF), y = OBEN - (i + 1) * HOCH, a = Math.min(x, x + e * TIEF), b = Math.max(x, x + e * TIEF); f.k(a, b, y - 0.07, y, ...z(Q0, Q1), F('#8f979a'), S.metall, 'u'); f.k(e > 0 ? b - 0.05 : a, e > 0 ? b : a + 0.05, y - 0.004, y + 0.006, ...z(Q0, Q1), GELB, st, 'u'); }
      const w = N * TIEF; for (const q of [Q0, Q1]) { f.stab([e * l, OBEN - 0.25, sd * q], [e * (l + w), BO - 0.1, sd * q], 0.12, g, st, 0.34); f.stab([e * l, OBEN + 1.0, sd * q], [e * (l + w), BO + 1.0, sd * q], 0.09, hell, st); for (let i = 0; i <= 13; i++) { const x = e * (l + w * i / 13), y = OBEN - (OBEN - BO) * i / 13; f.k(x - 0.03, x + 0.03, y, y + 1, sd * q - 0.03, sd * q + 0.03, g, st, 'uo'); } }
      for (const q of [Q0, Q1]) { const x = e * (l + w); f.k(x - 0.13, x + 0.13, BO, BO + 2.7, sd * q - 0.13, sd * q + 0.13, g, st, 'u', 0.03); f.kugel(x, BO + 2.95, sd * q, 0.27, 8, F('#7fe08a'), S.leucht); }   // green globes: way in
      f.in(e * (l + w), BO + 2.3, sd * (Q0 + Q1) / 2, e * Math.PI / 2, () => { f.k(-1.1, 1.1, 0, 0.55, -0.06, 0.06, NACHT, st, '', 0.03); for (const a of [0, Math.PI]) f.in(0, 0.1, 0, a, () => schrift(f, h.name, 0, 0, 0.08, 0.06, GELB, S.leucht, 0.04)); });
    }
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
    for (const h of HALTE) if (drin(h.s, a, b)) halt(f, h);
  };
}
function fern(a, b, nr) {
  return (f) => {
    const L = RING.filter((q, i) => (q.s >= a - 0.01 && q.s <= b + 0.01 && (i % 5 === 0 || q.s < a + 2 || q.s > b - 2))), c = F(LACKE[nr % 5]); f.balken(L, 0, L.length - 1, -H, H, U, OBEN, c, GLATT);
    for (const t of _stuetzen) if (drin(t.s, a, b)) f.k(t.x - 0.4, t.x + 0.4, t.wasser ? 1 : 0, U, t.z - 0.4, t.z + 0.4, c, GLATT, 'uo'), t.wasser && f.k(t.x - 1.4, t.x + 1.4, -16, 1.2, t.z - 1.4, t.z + 1.4, F('#b3a99c'), GLATT, 'u');
    for (const h of HALTE) if (drin(h.s, a, b)) f.in(h.x, 0, h.z, -h.a, () => { for (const s of h.seiten || [-1, 1]) { const z = (p, q) => (s > 0 ? [p, q] : [-q, -p]); f.k(-h.l, h.l, OBEN - 0.4, OBEN + 1, ...z(KANTE - 0.2, KANTE), F(GRUEN), GLATT); f.k(-h.l, h.l, OBEN - 0.4, OBEN, ...z(H, KANTE), F(HOLZ), GLATT); f.k(-h.l + 3, h.l - 3, OBEN + 3.2, OBEN + 3.6, ...z(H + 0.3, KANTE + 0.3), F('#d9583f'), GLATT); f.k(-h.l + 4, h.l - 4, OBEN + 3.1, OBEN + 3.2, ...z(H + 1.4, H + 1.7), LICHT, LEUCHT); } });
  };
}
const ENDE = RING[RING.length - 1].s, ANZAHL = Math.round(ENDE / STUECK);
export const BAHN = Array.from({ length: ANZAHL }, (_, i) => {
  const a = ENDE * i / ANZAHL, b = ENDE * (i + 1) / ANZAHL, L = RING.filter((q) => q.s >= a - 2 && q.s <= b + 2), g = (k, f) => f(...L.map((q) => q[k]));
  return { id: 'bahn' + i, x0: g('x', Math.min) - 6, x1: g('x', Math.max) + 6, z0: g('z', Math.min) - 6, z1: g('z', Math.max) + 6, h: 12, plan: plan(a, b), nah: nah(a, b, i), fern: fern(a, b, i) };
});
