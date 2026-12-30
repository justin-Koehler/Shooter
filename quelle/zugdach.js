// What lies on the roof of a subway car, for the open car of the station and for the train that drives in Infinity.
// Local space: x along the car from -l to l, z across from -b to b, y0 = the flat top. Flat things only: nothing stands
// higher than 0.36 m, so a body can run across without a collision box (steps up to 0.5 m are climbed anyway).
import { S, F } from './brooklynform.js';

const HELL = '#c9d3dc', GRAU = '#8d99a6', DUNKEL = '#3a4258', GELB = '#ffc63e', ROST = '#9a5a3c';
// digits and tags as strokes on a field of 2 x 4
const Z = { 0: [[0, 0, 0, 4], [0, 4, 2, 4], [2, 4, 2, 0], [2, 0, 0, 0]], 2: [[0, 4, 2, 4], [2, 4, 2, 2], [2, 2, 0, 2], [0, 2, 0, 0], [0, 0, 2, 0]], 4: [[0, 4, 0, 2], [0, 2, 2, 2], [2, 4, 2, 0]], 7: [[0, 4, 2, 4], [2, 4, 0.8, 0]], 9: [[2, 0, 2, 4], [2, 4, 0, 4], [0, 4, 0, 2], [0, 2, 2, 2]], 1: [[1, 4, 1, 0]] };
const platt = (f, y, P, c, st = S.lack) => f.quad(...P.map(([x, z]) => [x, y, z]), c, st, [0, 1, 0]);
const strich = (f, y, x0, z0, x1, z1, d, c) => { const l = Math.hypot(x1 - x0, z1 - z0) || 1, a = (z1 - z0) / l * d / 2, b = (x1 - x0) / l * d / 2, u = (x1 - x0) / l * d * 0.45, v = (z1 - z0) / l * d * 0.45; platt(f, y, [[x0 - u + a, z0 - v - b], [x1 + u + a, z1 + v - b], [x1 + u - a, z1 + v + b], [x0 - u - a, z0 - v + b]], c); };

export function klima(f, x, z, y) {   // air conditioner: low housing, two round fans, grille at the side
  f.k(x - 1.15, x + 1.15, y, y + 0.3, z - 0.62, z + 0.62, F('#b4bfc8'), S.lack, 'u', 0.05);
  for (const u of [-0.55, 0.55]) { f.zyl(x + u, z, y + 0.3, y + 0.35, 0.42, 0.4, 14, F(GRAU), S.metall, ''); f.zyl(x + u, z, y + 0.3, y + 0.315, 0.38, 0.38, 14, F(DUNKEL), S.metall); for (let i = 0; i < 4; i++) f.in(x + u, y + 0.32, z, i * 0.785, () => f.k(-0.4, 0.4, 0, 0.02, -0.035, 0.035, F('#dfe6ec'), S.metall, 'u')); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) f.k(x - 1 + i * 0.36, x - 0.8 + i * 0.36, y + 0.07, y + 0.23, z + s * 0.625 - 0.006, z + s * 0.625 + 0.006, F(DUNKEL), S.metall, 'lruo');
}
export const gitter = (f, x, z, y) => { f.k(x - 0.55, x + 0.55, y, y + 0.09, z - 0.36, z + 0.36, F(GRAU), S.metall, 'u'); for (let i = 0; i < 6; i++) f.k(x - 0.46 + i * 0.17, x - 0.38 + i * 0.17, y + 0.09, y + 0.115, z - 0.3, z + 0.3, F(DUNKEL), S.metall, 'u'); };
export const klappe = (f, x, z, y) => { f.k(x - 0.42, x + 0.42, y, y + 0.05, z - 0.42, z + 0.42, F('#aab5bf'), S.lack, 'u', 0.03); f.k(x - 0.12, x + 0.12, y + 0.05, y + 0.1, z + 0.22, z + 0.28, F(GELB), S.metall, 'u'); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) f.zyl(x + i * 0.33, z + j * 0.33, y + 0.05, y + 0.07, 0.04, 0.04, 6, F(DUNKEL), S.metall); };
export const antenne = (f, x, z, y) => { f.k(x - 0.2, x + 0.2, y, y + 0.1, z - 0.12, z + 0.12, F(DUNKEL), S.lack, 'u', 0.03); f.stab([x + 0.05, y + 0.1, z], [x - 0.3, y + 1.0, z], 0.025, F(DUNKEL), S.metall); f.kugel(x - 0.3, y + 1.0, z, 0.045, 6, F('#ff5a3a'), S.leucht); };
export const nummer = (f, text, x, z, y, s, c) => [...text].forEach((q, i) => { for (const [a, b, d, e] of Z[q] || []) strich(f, y, x + (i * 3 + a) * s, z - (b - 2) * s, x + (i * 3 + d) * s, z - (e - 2) * s, 0.55 * s, c); });
const TAG = [[0, 0, 0.5, 3.6], [0.5, 3.6, 1.5, 0.4], [1.5, 0.4, 2.4, 3.8], [2.4, 3.8, 3.2, 0.2], [3.2, 0.2, 4.6, 2.2], [4.6, 2.2, 3.6, 3.4], [3.6, 3.4, 5.4, 3.6], [5.4, 3.6, 5.2, 0.2], [5.2, 0.2, 7, 1.2]];
export function graffito(f, x, z, y, s, c, rand = '#2a1f5c') { for (const [d, q, h] of [[1.25, rand, 0], [0.72, c, 0.004]]) for (const [a, b, e, g] of TAG) strich(f, y + h, x + a * s, z - (b - 2) * s, x + e * s, z - (g - 2) * s, d * s, F(q)); }
// torn open: a jagged dark hole with bent plates round it; u: middle, breite: half length
export function riss(f, u, z, y, breite = 1.1) { const P = Array.from({ length: 10 }, (_, i) => { const a = i * 0.628, r = i % 2 ? 0.72 : 1; return [u + Math.cos(a) * breite * r, z + Math.sin(a) * 0.72 * r]; }); P.forEach((p, i) => { const q = P[(i + 1) % 10], d = [p[0] - u, p[1] - z], w = 1.28; f.dreieck([u, y + 0.006, z], [p[0], y + 0.006, p[1]], [q[0], y + 0.006, q[1]], F('#1c1836'), S.lack, [0, 1, 0]); if (i % 2 === 0) { const s = [u + d[0] * w, y + 0.3, z + d[1] * w], v = P[(i + 9) % 10]; f.dreieck([v[0], y, v[1]], [q[0], y, q[1]], s, F(HELL), S.lack, [0, 1, 0]); f.dreieck([v[0], y, v[1]], [q[0], y, q[1]], s, F(GRAU), S.lack, [0, -1, 0]); } }); }

// everything together; nr: number of the car, art 0..3: another order of things on every car
export function zugdach(f, l, b, y0, { nr = '9204', art = 0, loch = false } = {}) {
  const y = y0 + 0.012, c = F(GRAU), m = art % 2 ? -1 : 1;
  for (let u = -l + 1.6, i = 0; u < l - 0.8; u += 1.6, i++) f.k(u - 0.02, u + 0.02, y0, y0 + 0.02, -b + 0.1, b - 0.1, c, S.metall, 'u');   // seams of the sheets
  for (const s of [-1, 1]) f.k(-l, l, y0, y0 + 0.07, s * (b - 0.09) - 0.05, s * (b - 0.09) + 0.05, c, S.metall, 'u');   // rain gutter
  for (let i = 0; i < 7; i++) { const u = -l + 0.9 + i * (2 * l - 1.8) / 6 + ((i * 7 + art * 3) % 5 - 2) * 0.16, s = i % 2 ? 1 : -1, t = 0.4 + (i * 3 + art) % 4 * 0.12; platt(f, y, [[u - 0.07, s * (b - 0.15)], [u + 0.09, s * (b - 0.15)], [u + 0.03, s * (b - 0.15 - t)], [u - 0.03, s * (b - 0.15 - t)]], F(i % 3 ? '#a3adb5' : ROST)); }   // streaks of rain and rust
  klima(f, m * l * 0.55, 0, y0); if (!loch) klima(f, -m * l * 0.42, 0, y0); else riss(f, -m * l * 0.42, 0, y0);
  gitter(f, m * l * 0.27, 0.3, y0); gitter(f, -m * l * 0.87, -0.3, y0); klappe(f, -m * l * 0.22, -0.3, y0); klappe(f, m * l * 0.86, 0.35, y0); antenne(f, -m * (l - 0.5), 0.7, y0);
  const K = [[-l + 0.4, 0.98], [-l * 0.3, 0.98], [-l * 0.22, 0.86], [l * 0.32, 0.86], [l * 0.4, 0.98], [l - 0.4, 0.98]]; for (let i = 0; i + 1 < K.length; i++) for (const [d, q] of [[0, DUNKEL], [0.1, '#b0503c']]) f.stab([K[i][0], y0 + 0.05, -K[i][1] - d], [K[i + 1][0], y0 + 0.05, -K[i + 1][1] - d], 0.06, F(q), S.lack);   // cables with clamps
  for (let i = 0; i < 6; i++) f.k(-l + 1 + i * l / 3 - 0.04, -l + 1 + i * l / 3 + 0.04, y0, y0 + 0.1, -1.14, -0.8, F(GELB, 0.9), S.metall, 'u');
  nummer(f, nr, -nr.length * 0.28, 0.1, y, 0.19, F('#22305a')); graffito(f, -m * l * 0.68 - 0.6, 0.15, y + 0.004, 0.17, ['#ff5fa8', '#42e8da', '#ffc63e', '#a86bff'][art % 4]);
}
