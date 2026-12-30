// Brooklyn: marks of use on the road, placed by hand and cut into the one ground mesh. Every mark is an opaque island whose
// corners carry numbers instead of a colour: r = way from the rim inwards, g = tone, b = seed or strength. The ground shader
// (grundStoff) paints the asphalt below and the mark on top, so there is no blending and no texture.
import { F, lcg } from './brooklynform.js';
import { BORD, QUERGASSE, biege, mitte } from './brooklynplan.js';

export const M = { flicken: 8, pfuetze: 9, loch: 10, oel: 11, naht: 12, reifen: 13, platte: 14 };
const HOCH = { 8: 0.006, 9: 0.0085, 10: 0.0095, 11: 0.0075, 12: 0.0105, 13: 0.0135 };   // paint lies at 0.012: only tyre marks cover it
const NAHT = 0.3;                                                                      // metres that r = 0..1 spans on a repair patch

export function strassenbild(f) {
  const r = lcg(41), W = (x, z, y) => [biege(x, z), y, z];
  // repair patch: a clean cut shape with an even seam; P in the patch's own metres
  const flicken = (x, z, w, l, ton, { a = 0, saat = r(), y = HOCH[8], P = null } = {}) => {
    const c = Math.cos(a), s = Math.sin(a), e = P || [[-w / 2, -l / 2], [w / 2, -l / 2], [w / 2, l / 2], [-w / 2, l / 2]], n = e.length, t = Math.min(NAHT, Math.min(w, l) * 0.42), o = (p, k) => f._ecke(W(x + p[0] * c + p[1] * s, z - p[0] * s + p[1] * c, y), [0, 1, 0], [k, ton, saat], M.flicken);
    const ein = e.map((p, i) => { const q = e[(i + n - 1) % n], m = e[(i + 1) % n], u = [p[0] - q[0], p[1] - q[1]], v = [m[0] - p[0], m[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), n1 = [-u[1] / lu, u[0] / lu], n2 = [-v[1] / lv, v[0] / lv], k = t / (1 + n1[0] * n2[0] + n1[1] * n2[1]); return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k]; });
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, q = [o(e[i], 0), o(ein[i], t / NAHT), o(ein[j], t / NAHT), o(e[j], 0)]; f.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
    const i0 = ein.map((p) => o(p, t / NAHT)); for (let i = 1; i + 1 < n; i++) f.i.push(i0[0], i0[i + 1], i0[i]);
  };
  // round mark with a soft uneven outline; g tells the side that looks at the sun
  const klecks = (art, x, z, w, l, { a = 0, n = 14, unruhe = 0.24, y = HOCH[art], saat = r() } = {}) => {
    const c = Math.cos(a), s = Math.sin(a), ph = r() * 6, m = f._ecke(W(x, z, y), [0, 1, 0], [1, 0.5, saat], art), R = [];
    for (let i = 0; i < n; i++) { const e = i / n * 6.2832, k = 1 + unruhe * (0.6 * Math.sin(e * 2 + ph) + 0.4 * Math.sin(e * 3 + ph * 2.3)), u = Math.cos(e) * w / 2 * k, v = Math.sin(e) * l / 2 * k; R.push(f._ecke(W(x + u * c + v * s, z - u * s + v * c, y), [0, 1, 0], [0, 0.5 + 0.5 * Math.cos(e - a - 2.2), saat], art)); }
    for (let i = 0; i < n; i++) f.i.push(m, R[(i + 1) % n], R[i]);
  };
  // ribbon along points [x, z, strength]; r runs across it
  const band = (art, P, b, y = HOCH[art]) => {
    const v = P.map((p, i) => { const q = P[Math.max(0, i - 1)], m = P[Math.min(P.length - 1, i + 1)], dx = m[0] - q[0], dz = m[1] - q[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l * b / 2, nz = dx / l * b / 2, k = p[2] === undefined ? 1 : p[2], s = (i * 0.37) % 1; return [f._ecke(W(p[0] + nx, p[1] + nz, y), [0, 1, 0], [0, s, k], art), f._ecke(W(p[0] - nx, p[1] - nz, y), [0, 1, 0], [1, s, k], art)]; });
    for (let i = 0; i + 1 < v.length; i++) f.i.push(v[i][0], v[i + 1][0], v[i + 1][1], v[i][0], v[i + 1][1], v[i][1]);
  };
  const bezier = (a, b, c, d, n) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [0, 1].map((k) => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]); });
  // a car's two rear tyres along a curve; strong in the middle, thin at the ends
  const reifen = (a, b, c, d, { n = 14, stark = 1, spur = 1.45, w = 0.2, y } = {}) => { const L = bezier(a, b, c, d, n); for (const s of [-1, 1]) band(M.reifen, L.map((p, i) => { const q = L[Math.max(0, i - 1)], m = L[Math.min(n, i + 1)], l = Math.hypot(m[0] - q[0], m[1] - q[1]); return [p[0] - (m[1] - q[1]) / l * s * spur / 2, p[1] + (m[0] - q[0]) / l * s * spur / 2, stark * Math.min(1, 3.2 * Math.min(i / n, 1 - i / n) + 0.12)]; }), w, y); };
  // sealed crack: a wandering line of bitumen
  const naht = (x, z, a, l, zweig = true) => { const P = [], n = Math.max(5, Math.round(l / 0.55)); let q = a; for (let i = 0; i <= n; i++) { P.push([x, z, 1]); q += (r() - 0.5) * 1.1 + (a - q) * 0.35; x += Math.cos(q) * l / n; z += Math.sin(q) * l / n; } band(M.naht, P, 0.13); if (zweig) { const p = P[(n * 0.4) | 0]; naht(p[0], p[1], a + (r() < 0.5 ? 0.9 : -0.9), l * 0.36, false); } };

  // --- Fulton Avenue, south to north: patches (tone 0.5 = like the road, darker below, lighter above)
  const T = [[-5.7, 63.2, 7.6, 1.15, 0.2], [-2.5, 51.4, 2.3, 2.7, 0.24], [2.4, 42.2, 2.1, 3.2, 0.72], [-1.7, 36.2, 1.7, 4.4, 0.3], [2.0, 33.2, 1.5, 2.0, 0.66], [-3.9, 27.4, 2.5, 2.0, 0.7], [0.1, 18.6, 9.6, 0.95, 0.22], [-1.8, 9.4, 2.0, 3.4, 0.68], [2.7, 5.4, 2.4, 1.9, 0.26], [2.3, -3.6, 1.8, 3.4, 0.7], [-3.4, -5.6, 2.2, 1.7, 0.28], [-2.3, -18.4, 2.0, 3.6, 0.27], [2.6, -22.8, 2.4, 2.2, 0.7],
    [0.6, 70.5, 2.2, 3, 0.3], [-3, 78, 2.6, 3, 0.7], [2.5, -56.5, 2.2, 3.2, 0.7]];
  T.forEach(([x, z, w, l, ton], i) => { const g = i === 0 ? { P: [[0, -l / 2], [w, -l / 2], [w, l / 2], [0, l / 2]] } : i % 4 === 3 ? { P: [[-w / 2, -l / 2], [w * 0.22, -l / 2], [w / 2, -l * 0.3], [w / 2, l / 2], [-w / 2, l / 2]] } : {}; flicken(x, z, w, l, ton, { a: i ? (r() - 0.5) * 0.07 : 0, ...g }); });
  // a patch on a patch, and the cut of a cable that goes to the kerb
  flicken(-1.9, 50.5, 1.0, 0.9, 0.66, { y: 0.0072 }); flicken(-1.4, 37.3, 0.9, 1.5, 0.7, { y: 0.0072 }); flicken(-3.9, 44.6, 4.2, 0.5, 0.2, { a: 0.03 }); flicken(3.7, 24.6, 4.4, 0.5, 0.22, { a: -0.04 }); flicken(-4.3, -1.2, 3.2, 0.5, 0.2, { a: 0.02 });
  // the crossing and the cross street
  for (const [x, z, w, l, ton, a] of [[-3.1, -37.6, 3.6, 2.4, 0.26, 0], [3.4, -42.6, 2.6, 3.0, 0.7, 0], [-15.4, -42.8, 3.4, 1.9, 0.68, 0], [-27, -42.6, 1.0, 6.4, 0.22, 0.04], [-34, -36.6, 3.6, 2.0, 0.7, 0], [-47, -42.4, 3, 2.2, 0.26, 0], [15.6, -37.4, 3.8, 2.1, 0.27, 0], [24.4, -42.4, 2.8, 2.2, 0.7, 0], [30.4, -40, 0.95, 10.4, 0.22, -0.03], [45, -37.4, 3.2, 2.2, 0.68, 0]]) flicken(x, z, w, l, ton, { a });

  // sealed cracks
  for (const q of [[-5.2, 49.2, 0.2, 5.2], [1.0, 60.6, 1.3, 5], [0.9, 38.5, 1.75, 6], [-4.4, 31.2, 0.1, 4.6], [3.9, 20.6, -1.7, 5.2], [-0.9, 15.4, 2.8, 4.4], [1.1, 1.6, -1.4, 5.4], [-1.2, -8.4, -1.9, 5], [1.0, -16.2, 0.1, 4.6], [-5, -26, 0.15, 5.5], [-9.4, -39, 2.9, 6], [9.6, -42.6, 0.1, 6], [-21, -37.2, 2.9, 5], [-41, -41.6, 3.3, 5], [21.5, -35.8, -0.6, 4.2], [37, -43.4, 0.2, 5]]) naht(...q);

  // tyre marks: braking and turning through both crossings, the cab's swerve to the kerb, the police car's stop
  reifen([-2.2, -21], [-2.0, -32], [-4.4, -37.8], [-15, -38.4], { n: 18 }); reifen([13.5, -42.2], [3.6, -41.8], [1.9, -45.5], [1.9, -56], { n: 16, stark: 0.9 }); reifen([-11, -43.0], [-2, -43.6], [5, -40.6], [15, -36.8], { n: 16, stark: 0.75, y: 0.0145 });
  reifen([2.4, 64.6], [2.2, 58], [-0.5, 54], [-1.1, 48.2], { n: 16 });
  reifen([-1.1, 49.9], [-1.1, 47.6], [-3.1, 46.4], [-3.3, 42.4], { n: 12, y: 0.0155 }); reifen([0.9, 27.2], [0.9, 22.5], [-0.6, 20.4], [-3.2, 16.6], { n: 12 });
  reifen([1.9, -4], [2.0, -10], [0.6, -13], [0.4, -20], { n: 12, stark: 0.8 }); reifen([10.6, 3.7], [5.5, 5.4], [2.4, 7.6], [1.9, 15.5], { n: 14, stark: 0.8 });

  // small holes, oil where cars stand, puddles at the kerbs
  for (const [x, z, w, l] of [[3.4, 51, 0.7, 0.5], [-0.9, 45.4, 0.55, 0.44], [2.5, 38.6, 0.85, 0.58], [-4.7, 24.8, 0.7, 0.9], [1.5, 13.8, 0.6, 0.5], [-2.7, 3.6, 0.8, 0.55], [3.6, -8.2, 0.7, 0.55], [-1.0, -24.6, 0.9, 0.6], [6.6, -37.8, 0.8, 0.6], [-7.6, -42, 0.75, 0.6], [-31, -39.4, 0.7, 0.5], [22, -39, 0.8, 0.55]]) klecks(M.loch, x, z, w, l, { n: 9, unruhe: 0.3, a: r() * 3 });
  for (const [x, z, w, l] of [[-3.0, 43.6, 0.85, 0.7], [-4.5, 30.4, 0.8, 1.0], [4.6, 37.2, 0.7, 0.6], [4.5, 15.6, 0.9, 0.75], [-4.4, 5.2, 0.75, 0.95], [-26.6, -36, 0.95, 0.7], [-54.6, -44.2, 0.8, 0.7], [-3.1, 17.8, 0.6, 0.7], [3.2, 58.9, 0.5, 0.45]]) klecks(M.oel, x, z, w, l, { n: 12, a: r() * 3 });
  for (const [x, z, w, l, a] of [[-4.75, 47.4, 1.7, 3.6, 0.06], [4.8, 41.2, 1.5, 3.0, 0], [-4.75, 21.6, 1.6, 3.8, -0.05], [4.7, 7.6, 1.6, 3.2, 0.1], [2.3, 0.4, 1.5, 2.6, 0.5], [-4.6, -7.6, 1.8, 3.0, 0.1], [4.7, -19.4, 1.7, 4.2, 0], [-4.7, -25.6, 1.5, 2.6, 0], [-4.8, 60.8, 1.4, 2.8, 0], [8.4, -44.9, 4.2, 1.5, 0], [-19.4, -35.2, 4.0, 1.5, 0.04], [-44, -45, 3.4, 1.4, 0], [27, -34.9, 3.4, 1.3, 0]]) klecks(M.pfuetze, x, z, w, l, { n: 20, a, unruhe: 0.3 });

  // Water Street lies level with the pavement
  { const G = QUERGASSE, dx = G.b[0] - G.a[0], dz = G.b[1] - G.a[1], l = Math.hypot(dx, dz), a = Math.atan2(-dz, dx), hin = (u, q) => [G.a[0] + (u * dx - q * dz) / l, G.a[1] + (u * dz + q * dx) / l], y = BORD + 0.006;
    for (const [u, q, w, d, ton] of [[11.5, -1.6, 2.6, 1.7, 0.7], [23, 1.4, 3.4, 1.8, 0.26], [36.5, 0, 0.7, 5.8, 0.22], [41.5, -1.4, 2.4, 1.6, 0.7]]) flicken(...hin(u, q), w, d, ton, { a, y: y + HOCH[8] });
    klecks(M.oel, ...hin(31.5, 1.2), 0.9, 0.7, { n: 12, y: y + HOCH[11] }); klecks(M.pfuetze, ...hin(28.5, -2.3), 3, 1.2, { n: 20, a, unruhe: 0.3, y: y + HOCH[9] }); klecks(M.loch, ...hin(19.6, -0.9), 0.75, 0.55, { n: 9, y: y + HOCH[10] }); reifen(hin(20, 0.9), hin(26, 0.9), hin(30, -1.2), hin(39, -1.1), { n: 10, y: y + 0.014 }); }

  // worn arrows in front of the crossings
  { const WEISS = F('#e8e0cc'), pfeil = (x, z, d, ab) => { const q = (P) => f.quad(...P.map(([u, v]) => W(x + u * d, z - v * d, 0.0118)), WEISS, 3, [0, 1, 0]); q([[-0.08, 0], [0.08, 0], [0.08, 1.7], [-0.08, 1.7]]); q([[-0.32, 1.7], [0.32, 1.7], [0, 2.5], [0, 2.5]]); if (ab) { q([[0, 0.55], [0.72 * ab, 0.95], [0.72 * ab, 1.13], [0, 0.78]]); q([[0.66 * ab, 0.72], [0.66 * ab, 1.36], [1.12 * ab, 1.2], [1.12 * ab, 1.2]]); } }; pfeil(1.75, -23.6, 1, 1); pfeil(-1.75, -56.8, -1, 1); pfeil(-1.8, 63.9, -1, 0); }

  // --- pavement: single slabs pushed up or sunk at one side, with real edges
  const reihe = (z) => Math.floor(z / 2.1) * 2.1 + 0.525 + (Math.round(z) & 1) * 1.05;   // in the rows of the painted slabs (2.1 m, half ones)
  const platte = (x, z, w, l, a, h, kipp, ton) => { const d = mitte(z), c = Math.cos(a), s = Math.sin(a), q = (u, v, y) => [x + d + u * c + v * s, y, z - u * s + v * c], y = (u, v) => BORD + h + kipp[0] * u / w + kipp[1] * v / l, e = [[-w / 2, -l / 2], [w / 2, -l / 2], [w / 2, l / 2], [-w / 2, l / 2]], C = F('#d2c0ab', ton), D = F('#6d6070', 0.8), t = 0.02;
    const P = e.map(([u, v]) => q(u * (1 - 2 * t / w), v * (1 - 2 * t / l), y(u, v))), B = e.map(([u, v]) => q(u * (1 + 0.05 / w), v * (1 + 0.05 / l), BORD + 0.003));
    f.quad(...P, C, M.platte, [0, 1, 0]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, m = [(e[i][0] + e[j][0]) * c + (e[i][1] + e[j][1]) * s, 0.6, -(e[i][0] + e[j][0]) * s + (e[i][1] + e[j][1]) * c]; f.quad(P[i], P[j], B[j], B[i], D, M.platte, m); } };
  for (const [x, z, k] of [[-9.9, 52.4, 0], [-8.1, 45.8, 1], [-9.8, 34.9, 2], [-7.4, 38.4, 0], [-9.4, 14.8, 1], [-7.6, 12.2, 2], [-9.9, 1.2, 0], [-7.4, -3.4, 1], [-9.7, -10.6, 2], [-7.7, -18.8, 0], [-9.6, -25, 1], [8.2, 63, 1], [7.8, 38, 0], [8.4, 29, 2], [8.1, -8, 1], [9.6, -17, 0], [-9.8, 66.4, 2], [7.6, 47, 2]]) platte(x, reihe(z), 1.15 + (k % 2) * 0.35, 1.03, 0, 0.012 + r() * 0.006, [[0.02, -0.014], [-0.022, 0.01], [0.008, 0.022]][k], [0.84, 0.68, 0.76][k]);
  for (const [x, z, k] of [[-22, -31.4, 0], [-38, -32.2, 1], [-31, -48.4, 2], [-46, -49, 0], [16, -48.2, 1], [29, -48.8, 2], [22, -31.6, 0], [47, -31.2, 1]]) platte(x, reihe(z), 1.3, 1.03, 0, 0.014, [[0.02, -0.014], [-0.022, 0.01], [0.008, 0.022]][k], [0.84, 0.68, 0.76][k]);
}
