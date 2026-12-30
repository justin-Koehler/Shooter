// Brooklyn: the vacant lot with the street court, its mural, and the back alley behind n3 (numbers: brooklynhof.js).
import { S, F, lcg } from './brooklynform.js';
import { BORD } from './brooklynplan.js';
import { LOT, ZAUN, KORB, TRIBUENE, MASTEN, BALL, TONNEN, HINTEN, STAHLTOR } from './brooklynhof.js';
import { eul } from './brooklynriss.js';
import { plakate } from './brooklynbilder.js';
import { scheibe } from './brooklynzimmer.js';
import { wassertank } from './brooklynhaus.js';
import { bauePlatten } from './brooklynplatten.js';
import { baueHindernisse } from './brooklynhindernis.js';

const NAVY = '#283d54', DUNKEL = '#1d1a38', CREME = '#f4e6c8', ORANGE = '#f0792a', DRAHT = '#a9bccd', STEIN = '#d2bd98';

// --- flat painting in the plane z = const
const VOR = [0, 0, 1];
export const flaeche = (f, P, z, c, st = S.putz) => { const m = [0, 1].map((i) => P.reduce((s, p) => s + p[i], 0) / P.length); P.forEach((p, i) => { const q = P[(i + 1) % P.length]; f.dreieck([...m, z], [...p, z], [...q, z], F(c), st, VOR); }); };
const rund = (f, x, y, R, z, c, n = 24, a = 0, b = Math.PI * 2, st = S.putz) => { for (let i = 0; i < n; i++) { const p = (k) => { const w = a + (b - a) * k / n; return [x + Math.cos(w) * R, y + Math.sin(w) * R, z]; }; f.dreieck([x, y, z], p(i), p(i + 1), F(c), st, VOR); } };
const zug = (f, P, d, z, c, ecken = 7) => { P.forEach((p, i) => { if (i) { const a = P[i - 1], l = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, nx = -(p[1] - a[1]) / l * d / 2, ny = (p[0] - a[0]) / l * d / 2; f.quad([a[0] + nx, a[1] + ny, z], [p[0] + nx, p[1] + ny, z], [p[0] - nx, p[1] - ny, z], [a[0] - nx, a[1] - ny, z], F(c), S.putz, VOR); } if (ecken) rund(f, p[0], p[1], d / 2, z, c, ecken); }); };

function wandbild(f, W, H, schilder, bilder) {   // two gloved hands hold the city in front of a sun that is a basketball
  const r = lcg(31), mx = W / 2, my = H * 0.56, R = 4.55; let z = 0.02;
  f.k(0, W, 0, H, 0, z, F('#3a2f7a'), S.putz, 'h');
  const ecke = (a) => { const c = Math.cos(a), s = Math.sin(a), t = Math.min(c ? (c > 0 ? W - mx : -mx) / c : 1e9, s ? (s > 0 ? H - my : -my) / s : 1e9); return [mx + c * t, my + s * t]; };
  const E = [[W, H], [0, H], [0, 0], [W, 0]].map(([x, y]) => { const a = Math.atan2(y - my, x - mx); return a < 0 ? a + Math.PI * 2 : a; });
  for (let i = 0; i < 22; i += 2) { const a = i / 22 * 6.2832, b = (i + 1) / 22 * 6.2832, A = [a, ...E.filter((q) => q > a && q < b), b].map(ecke); for (let j = 0; j + 1 < A.length; j++) f.dreieck([mx, my, z + 0.02], [...A[j], z + 0.02], [...A[j + 1], z + 0.02], F(i % 4 ? '#5a3fa8' : '#a83f8a'), S.putz, VOR); }
  z = 0.06; rund(f, mx, my, R + 0.35, z, '#ffd28a', 36); z += 0.02; rund(f, mx, my, R, z, ORANGE, 36); z += 0.02; rund(f, mx - 0.5, my + 0.6, R * 0.8, z, '#ff9a3c', 30);
  z += 0.02; { const naht = (P) => zug(f, P, 0.2, z, DUNKEL), bogen = (s) => Array.from({ length: 11 }, (_, i) => { const y = -0.8 + 1.6 * i / 10; return [mx + s * R * (0.36 + 0.33 * y * y * 1.4), my + y * R]; }); naht(bogen(1)); naht(bogen(-1)); naht([[mx - R, my], [mx + R, my]]); naht([[mx, my - R], [mx, my + R]]); }
  // the city on its rock, skyline in three tones with lit windows
  z += 0.02; const yb = 4.9; flaeche(f, [[mx - 4.3, yb + 0.1], [mx + 4.3, yb + 0.1], [mx + 2.9, yb - 0.8], [mx + 0.6, yb - 1.5], [mx - 1.2, yb - 1.4], [mx - 3.2, yb - 0.7]], z, '#4a3a5e');
  const haus = (x, w, h, c, k = 1) => { f.quad([x, yb, z], [x + w, yb, z], [x + w, yb + h, z], [x, yb + h, z], F(c), S.putz, VOR); f.quad([x + w * 0.72, yb, z + 0.008], [x + w, yb, z + 0.008], [x + w, yb + h, z + 0.008], [x + w * 0.72, yb + h, z + 0.008], F(c, 0.7), S.putz, VOR); if (k) for (let y = yb + 0.3; y < yb + h - 0.35; y += 0.55) for (const u of [0.12, 0.42]) if (r() < 0.75) f.quad([x + w * u, y, z + 0.008], [x + w * (u + 0.18), y, z + 0.008], [x + w * (u + 0.18), y + 0.28, z + 0.008], [x + w * u, y + 0.28, z + 0.008], F('#ffe58b'), S.putz, VOR); };
  z += 0.02; for (const [x, w, h] of [[-3.6, 0.9, 2.6], [-2.3, 1, 3.5], [-0.6, 1.2, 5.2], [1.3, 0.9, 3.9], [2.7, 0.9, 2.9]]) haus(mx + x, w, h, '#2b2360', 0); zug(f, [[mx, yb + 5.2], [mx, yb + 6.3]], 0.1, z, '#2b2360');
  z += 0.03; for (const [x, w, h, c] of [[-4.0, 1.1, 1.7, '#c95742'], [-2.8, 0.95, 2.5, '#1f8f92'], [-1.7, 1.2, 1.9, CREME], [-0.35, 1.0, 3.3, '#42c8c0'], [0.8, 1.15, 2.2, '#c95742'], [2.1, 0.9, 2.7, '#f5ad38'], [3.1, 0.95, 1.6, '#1f8f92']]) haus(mx + x, w, h, c);
  // hands: every stroke has its own dark outline, the mirrored one belongs to somebody else (other glove)
  for (const [s, c, hell, stulpe] of [[1, '#42e8da', '#a8fff0', '#e0453a'], [-1, '#ffc63e', '#fff0b0', '#2f5fb0']]) {
    const X = (x) => (s > 0 ? x : W - x), strich = (P, d) => { z += 0.012; const Q = P.map(([x, y]) => [X(x), y]); zug(f, Q, d + 0.3, z, DUNKEL, 8); z += 0.012; zug(f, Q, d, z, c, 8); zug(f, Q.map(([x, y]) => [x - s * d * 0.2, y + d * 0.16]), d * 0.16, z + 0.008, hell, 0); }, z0 = z;
    for (let i = 3; i >= 0; i--) strich([[2.5 + i * 0.5, 3.5 + i * 0.1], [1.0 + i * 0.62, 4.7 + i * 0.42], [1.15 + i * 0.66, 5.9 + i * 0.42], [1.75 + i * 0.68, 6.5 + i * 0.36]], 0.68);
    strich([[1.9, 1.5], [3.1, 2.9], [4.8, 3.6]], 1.9); strich([[4.4, 3.2], [5.7, 3.9], [6.1, 4.7]], 0.8);
    z += 0.02; { const P = [[0.35, 0.75], [2.7, 0.05], [3.35, 1.6], [1.0, 2.6]].map(([x, y]) => [X(x), y]); flaeche(f, P.map(([x, y]) => [x, y]), z, stulpe); zug(f, [P[2], P[3]], 0.22, z + 0.01, CREME); } z = s > 0 ? z0 : z;
  }
  for (const [x, y, q] of [[1.2, 12.6, 0.28], [11.6, 11.4, 0.34], [2.6, 14, 0.2], [10.3, 13.7, 0.24], [0.8, 9.6, 0.2], [12.4, 8.4, 0.2]]) { flaeche(f, Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.2832, k = i % 2 ? q * 0.35 : q; return [x + Math.cos(a) * k * 1.4, y + Math.sin(a) * k * 1.4]; }), 0.07, '#ffe58b'); }
  schilder.push({ name: 'hof_hier', m: f.m.clone(), x: mx, y: 0.62, z: 0.34, b: 6.4, h: 0.8, neig: 0 });
  bilder.push({ name: 'tag_kite', m: f.m.clone(), x: W - 1.6, y: H - 1.1, z: 0.09, b: 2.6, h: 1.25, schief: 0.06 });
}

// wire mesh between x = 0 and l: flat wires seen from both sides, posts, rail; los: how the torn end hangs (-1 left, 1 right)
function maschen(f, l, h, r, los = 0) {
  const c = F(DRAHT), d = 0.02, draht = (a, b) => { const n = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (b[1] - a[1]) / n * d, v = -(b[0] - a[0]) / n * d; for (const s of [1, -1]) f.quad([a[0] - u, a[1] - v, 0], [b[0] - u, b[1] - v, 0], [b[0] + u, b[1] + v, 0], [a[0] + u, a[1] + v, 0], c, S.metall, [0, 0, s]); };
  for (let u = -h + 0.1; u < l; u += 0.5) { const a = Math.max(0, u), b = Math.min(l, u + h), k = los && r() < 0.5 ? r() * 0.25 : 0; if (b - a < 0.05) continue; draht([a, a - u], [b - k, b - k - u]); draht([l - a, a - u], [l - b + k, b - k - u]); }
}
function zaun(f, l, h, r, offen = [0, 0]) {
  const p = F('#7f93a8'), n = Math.max(1, Math.round(l / 2.4)); maschen(f, l, h - 0.08, r, 1);
  for (let i = 0; i <= n; i++) { const x = i * l / n; f.zyl(x, 0, 0, h + 0.06, 0.045, 0.045, 7, p, S.metall); f.zyl(x, 0, h + 0.06, h + 0.12, 0.06, 0.02, 7, F(ORANGE), S.lack); }
  for (const y of [h, h * 0.5]) f.stab([0, y, 0], [l, y, 0], 0.05, p, S.metall);
  offen.forEach((o, i) => { if (!o) return; f.mit(eul(i ? l : 0, 0.05, 0, i ? -0.95 : Math.PI + 0.95, 0, i ? -0.1 : 0.1), () => maschen(f, 0.85, 2.1, r, 1)); });   // torn flap, bent into the lot
}
function rahmen(f, x0, x1, z0, z1, y, b, c) { const q = (a, e, g, h) => f.quad([a, y, g], [e, y, g], [e, y, h], [a, y, h], c, S.putz, [0, 1, 0]); q(x0, x1, z0, z0 + b); q(x0, x1, z1 - b, z1); q(x0, x0 + b, z0, z1); q(x1 - b, x1, z0, z1); }

function boden(f, g) {   // g: the part of the alley west of the court (its own city cell, so that cells stay small)
  const L = LOT, r = lcg(9), Y = BORD, q = (x0, x1, z0, z1, y, c, st = S.beton) => f.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], F(c), st, [0, 1, 0]), K = KORB, WEISS = F(CREME), qg = (x0, x1, z0, z1, y, c) => g.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], F(c), S.beton, [0, 1, 0]);
  qg(L.west, L.x0, L.z0, L.hinten, Y + 0.003, '#565a78'); qg(L.west, L.gasse, L.hinten, L.z1 - 0.4, Y + 0.003, '#5d6080'); q(L.x0, L.ost, L.z0, L.hinten, Y + 0.003, '#6a5a70'); q(L.x0, L.x1, L.hinten, L.z1 - 0.4, Y + 0.003, '#6a5a70');
  const x0 = -40.2, x1 = -29.6, z0 = -72, z1 = -52.5, m = K.x, ring = (cx, cz, R0, R1, a, b, n, y, c) => { for (let i = 0; i < n; i++) { const p = (k, R) => { const w = a + (b - a) * k / n; return [cx + Math.cos(w) * R, y, cz + Math.sin(w) * R]; }; f.quad(p(i, R0), p(i + 1, R0), p(i + 1, R1), p(i, R1), c, S.putz, [0, 1, 0]); } };
  q(x0, x1, z0, z1, Y + 0.008, '#3aa3a6', S.putz);
  // inside of the three point line, key, circles
  const R = 5.0; q(m - R, m + R, z0, K.ring, Y + 0.013, '#c95742', S.putz); ring(m, K.ring, 0, R, 0, Math.PI, 24, Y + 0.013, F('#c95742')); ring(m, K.ring, R - 0.1, R, 0, Math.PI, 24, Y + 0.018, WEISS); for (const s of [-1, 1]) q(m + s * R - (s > 0 ? 0.1 : 0), m + s * R + (s > 0 ? 0 : 0.1), z0, K.ring, Y + 0.018, CREME, S.putz);
  q(m - 1.8, m + 1.8, z0, K.brett + 5.8, Y + 0.018, '#f5ad38', S.putz); rahmen(f, m - 1.8, m + 1.8, z0, K.brett + 5.8, Y + 0.023, 0.1, WEISS); ring(m, K.brett + 5.8, 0, 1.8, 0, Math.PI, 16, Y + 0.018, F('#ffc95a')); ring(m, K.brett + 5.8, 1.7, 1.8, 0, Math.PI, 16, Y + 0.023, WEISS);
  rahmen(f, x0, x1, z0, z1, Y + 0.018, 0.1, WEISS); ring(m, z1, 1.9, 2.0, Math.PI, Math.PI * 2, 16, Y + 0.023, WEISS); ring(m, z1, 0, 1.9, Math.PI, Math.PI * 2, 16, Y + 0.018, F('#f5ad38')); for (let i = 0; i < 5; i++) { const a = Math.PI * (1.1 + i * 0.2); ring(m, z1, 0, 1.6, a - 0.12, a + 0.12, 1, Y + 0.023, F(ORANGE)); }
  // worn through: bare patches with a lighter rim, and cracks
  for (const [x, z, s] of [[-37.6, -56.2, 1.1], [-33.0, -66.7, 0.8], [-36.0, -61.5, 0.7], [-30.6, -59.4, 0.9], [-39.2, -66.8, 0.8], [-34.4, -53.6, 0.7]]) { const n = 9, P = Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, k = s * (0.6 + r() * 0.6); return [Math.cos(a) * k * 1.35, Math.sin(a) * k]; }); for (const [k, y, c] of [[1.12, 0.028, '#8f86a0'], [1, 0.033, '#6a6884']]) P.forEach((p, i) => { const e = P[(i + 1) % n]; f.dreieck([x, Y + y, z], [x + p[0] * k, Y + y, z + p[1] * k], [x + e[0] * k, Y + y, z + e[1] * k], F(c), S.beton, [0, 1, 0]); }); }
  for (const P of [[[-40.4, -58], [-38.8, -58.7], [-37.6, -58.2], [-36.4, -59.6]], [[-29.5, -69], [-31, -68.2], [-31.8, -68.7], [-33.4, -67.4]], [[-46, -65.4], [-47, -67.6], [-46.4, -69], [-48, -72]]]) for (let i = 0; i + 1 < P.length; i++) (P[0][0] < -41 ? g : f).stab([P[i][0], Y + 0.03, P[i][1]], [P[i + 1][0], Y + 0.03, P[i + 1][1]], 0.03, F('#4a4668'), S.stoff, 0.02);
  // drain down the middle of the alley, grate, leaves blown into the corners
  qg(L.west, L.x0, -69.35, -69.05, Y + 0.008, '#444663'); for (const x of [-56.4, -47.6]) { qg(x - 0.45, x + 0.45, -69.6, -68.8, Y + 0.013, '#2a2c44'); for (let i = 0; i < 5; i++) g.k(x - 0.4 + i * 0.18, x - 0.32 + i * 0.18, Y, Y + 0.03, -69.55, -68.85, F('#8292a4'), S.metall, 'uhv'); }
  const LAUB = ['#e9a52c', '#cf6a22', '#f0c04a', '#a8421e']; for (const [cx, cz, w, d, n] of [[-40.3, -53, 0.5, 1, 26], [-29.6, -72, 1, 0.6, 26], [-40, -71.6, 0.7, 0.8, 22], [-58.6, -52.4, 0.4, 1.2, 20], [-62.4, -70.4, 0.5, 1.4, 22]]) for (let i = 0; i < n; i++) { const x = cx + (r() + r() - 1) * w, z = cz + (r() + r() - 1) * d, a = r() * 6, s = 0.08 + r() * 0.05, C = Math.cos(a) * s, D = Math.sin(a) * s, y = Y + 0.03 + r() * 0.06; (cx < -41 ? g : f).quad([x - C, y, z - D], [x + D * 0.6, y + 0.012, z - C * 0.6], [x + C, y + 0.02, z + D], [x - D * 0.6, y + 0.012, z + C * 0.6], F(LAUB[i % 4]), S.stoff, [0, 1, 0]); }
}

function korb(f, dunst) {
  const K = KORB, x = K.x, st = F('#5f7488'), O = F('#ff6a2a'), y = K.y;
  f.k(x - 0.3, x + 0.3, BORD, BORD + 0.12, K.z - 0.3, K.z + 0.3, F('#a9a2b4'), S.beton, 'u', 0.03); f.zyl(x, K.z, BORD, y + 0.55, 0.1, 0.085, 10, st, S.metall); f.k(x - 0.17, x + 0.17, BORD + 0.12, BORD + 2, K.z - 0.17, K.z + 0.17, F('#c95742'), S.stoff, 'u', 0.05);   // padding
  for (const s of [-0.3, 0.3]) f.stab([x, y + 0.5, K.z], [x + s, y + 0.62, K.brett - 0.05], 0.07, st, S.metall); f.stab([x, y - 0.35, K.z], [x, y + 0.05, K.brett - 0.05], 0.06, st, S.metall);
  f.k(x - 0.92, x + 0.92, y - 0.15, y + 0.95, K.brett - 0.05, K.brett, F('#f6efe0'), S.lack, '', 0.02); const b = (x0, x1, y0, y1, c) => f.k(x + x0, x + x1, y + y0, y + y1, K.brett, K.brett + 0.012, F(c), S.lack, 'h');
  b(-0.92, 0.92, 0.87, 0.95, '#e0453a'); b(-0.92, 0.92, -0.15, -0.07, '#e0453a'); b(-0.92, -0.84, -0.07, 0.87, '#e0453a'); b(0.84, 0.92, -0.07, 0.87, '#e0453a'); b(-0.32, 0.32, 0.55, 0.61, DUNKEL); b(-0.32, 0.32, 0.12, 0.18, DUNKEL); b(-0.32, -0.26, 0.18, 0.55, DUNKEL); b(0.26, 0.32, 0.18, 0.55, DUNKEL);
  const p = (i, R, h, n = 14) => { const a = i / n * 6.2832; return [x + Math.cos(a) * R, y + h, K.ring + Math.sin(a) * R]; }; for (let i = 0; i < 14; i++) f.stab(p(i, 0.24, 0), p(i + 1, 0.24, 0), 0.035, O, S.lack); f.k(x - 0.08, x + 0.08, y - 0.06, y + 0.03, K.brett, K.ring - 0.22, O, S.lack);
  for (let i = 0; i < 9; i++) for (const s of [1, -1]) { let v = p(i, 0.235, -0.02, 9); [[0.2, -0.17], [0.155, -0.32], [0.14, -0.47]].forEach(([R, h], j) => { const q = p(i + s * (j + 1) * 0.5, R, h, 9); if (!(i === 4 && j === 2)) f.stab(v, q, 0.016, F('#dfe8f0'), S.metall); v = q; }); }   // chain net, one strand short
}
function tribuene(f, bilder) {
  const T = TRIBUENE, t = (T.x1 - T.x0) / T.stufen; for (let i = 0; i < T.stufen; i++) { const x = T.x0 + i * t, y = BORD + (i + 1) * T.h; f.k(x + 0.06, T.x1, y - T.h, y - 0.07, T.z0 + 0.05, T.z1 - 0.05, F(['#1f6f78', '#1a6470', '#165866'][i]), S.lack, 'ur'); for (const u of [0, 1]) f.k(x + u * t * 0.5, x + u * t * 0.5 + t * 0.47, y - 0.07, y, T.z0, T.z1, F('#c98a4a', 1 - (i + u) % 2 * 0.12), S.holz, 'u', 0.015); }
  f.in(T.x0 + 0.05, BORD, (T.z0 + T.z1) / 2, -Math.PI / 2, () => bilder.push({ name: 'tag_moth', m: f.m.clone(), x: 1.6, y: 0.2, z: 0.02, b: 1.2, h: 0.36 }));
  // what the last players left: jacket, bottle, radio
  f.k(-27.95, -27.6, BORD + 0.8, BORD + 1.02, -57.3, -56.7, F('#e0453a'), S.lack, 'u', 0.04); f.k(-27.96, -27.95, BORD + 0.84, BORD + 0.98, -57.25, -57.05, F('#2a2838'), S.stoff); f.k(-27.96, -27.95, BORD + 0.84, BORD + 0.98, -56.95, -56.75, F('#2a2838'), S.stoff); f.stab([-27.8, BORD + 1.0, -56.75], [-27.7, BORD + 1.5, -56.6], 0.015, F('#dfe8f0'), S.metall);
  f.zyl(-28.6, -58.2, BORD + 0.4, BORD + 0.64, 0.045, 0.04, 7, F('#42c8c0'), S.glas); f.in(-28.1, BORD + 0.8, -61.4, 0.4, () => { f.k(-0.3, 0.3, 0, 0.1, -0.24, 0.24, F('#2f5fb0'), S.stoff, 'u', 0.04); f.k(0.05, 0.4, 0, 0.07, 0.1, 0.34, F('#2f5fb0', 1.2), S.stoff, 'u', 0.03); });
}
function mast(f, [x, z, s], dunst) {
  const c = F(NAVY, 1.5); f.k(x - 0.22, x + 0.22, BORD, BORD + 0.35, z - 0.22, z + 0.22, F('#a9a2b4'), S.beton, 'u', 0.05); f.zyl(x, z, BORD + 0.35, 7, 0.1, 0.06, 8, c, S.metall); f.stab([x, 6.7, z], [x + s * 0.9, 6.95, z], 0.08, c, S.metall);
  f.mit(eul(x + s * 0.95, 6.9, z, s * Math.PI / 2, 0.65), () => { f.k(-0.62, 0.62, -0.3, 0.3, -0.12, 0.06, c, S.lack, '', 0.04); for (const u of [-0.31, 0.31]) f.k(u - 0.25, u + 0.25, -0.22, 0.22, 0.06, 0.075, F('#ffe9b8'), S.leucht, 'h'); });
  const p = [x + s * 0.7, 6.2]; for (let i = 0; i < 10; i++) { const e = (k) => [p[0], p[1] + Math.sin(k / 10 * 6.2832) * 0.18, z + Math.cos(k / 10 * 6.2832) * 0.18]; f.stab(e(i), e(i + 1), 0.06, F('#f2b134'), S.metall); } f.stab([p[0], 6.38, z], [p[0], 6.85, z], 0.05, F('#f2b134'), S.metall);   // hook ring for Ballast
  dunst.schein(x + s * 1.3, 6.5, z, 2.0, '#8a6a34');
}

function rueckwand(g, ost, r, schilder, bilder) {   // the backs that close the alley to the north
  const L = LOT, z = L.z0, f = g;
  for (const [x0, x1, h, farbe, fe] of [[L.west - 0.5, -41, 9.4, '#9c4a3e', '#b98a6a'], [-41, L.ost, 7.6, '#c07a5c', '#6f9aa0']]) ((f) => f.in(x0, 0, z, 0, () => {
    const w = x1 - x0, lo = []; for (let u = 1.6; u < w - 2; u += 3.4) lo.push([u, u + 1.7, h - 3.4, h - 1.7]);
    f.wand(w, 0, h, lo, F(farbe), S.ziegel); for (const l of lo) { f.laibung(l, 0.25, F(farbe, 0.7), S.ziegel); scheibe(f, [l[0], l[2], -0.25], [l[1], l[2], -0.25], [l[1], l[3], -0.25], [l[0], l[3], -0.25], 1.7); for (const u of [0.33, 0.67]) f.k(l[0] + 1.7 * u - 0.03, l[0] + 1.7 * u + 0.03, l[2], l[3], -0.25, -0.18, F(fe), S.lack, 'hou'); f.k(l[0], l[1], (l[2] + l[3]) / 2 - 0.03, (l[2] + l[3]) / 2 + 0.03, -0.25, -0.18, F(fe), S.lack, 'hlr'); f.k(l[0] - 0.12, l[1] + 0.12, l[2] - 0.2, l[2], 0, 0.12, F(STEIN), S.stein, 'h', 0.04); }
    f.k(-0.1, w, h, h + 0.22, -6, 0.14, F(STEIN), S.stein, 'u', 0.05); f.quad([0, h + 0.225, -6], [w, h + 0.225, -6], [w, h + 0.225, -0.3], [0, h + 0.225, -0.3], F('#6a6478'), S.dach, [0, 1, 0]); for (let u = 0; u <= w + 0.01; u += w / 3) f.k(Math.max(0, u - 0.25), Math.min(w, u + 0.25), 0, h, 0, 0.1, F(farbe, 1.12), S.ziegel, 'hou');
    f.quad([w, 0, -6], [w, 0, 0], [w, h, 0], [w, h, -6], F(farbe, 0.9), S.ziegel, [1, 0, 0]); f.quad([0, 0, -6], [0, 0, 0], [0, h, 0], [0, h, -6], F(farbe, 0.9), S.ziegel, [-1, 0, 0]);
  }))(x0 < -41 ? g : ost);
  wassertank(f, -50.6, 9.6, z - 3.2);
  f.k(L.west - 0.5, L.west, 0, 5, z, L.hinten, F('#9c4a3e'), S.ziegel, 'uvh'); f.k(L.west - 0.6, L.west + 0.1, 5, 5.2, z, L.hinten, F(STEIN), S.stein, '', 0.03);
  const bild = (name, x, y, b, h, schief = 0) => bilder.push({ name, m: f.m.clone(), x, y, z: z + 0.11, b, h, schief });
  bild('tag_kite', -38.6, 2.5, 4.5, 2.15, 0.05); bild('tag_moth', -30.4, 2.4, 4.4, 2.1, -0.04); bild('tag_moth', -54.2, 2.1, 3.2, 1.5, 0.05); bild('brawlers', -47.8, 2.3, 3.0, 1.5); plakate(bilder, f.m, -45, -41.3, 1.95, z + 0.03, ['basket', 'festival', 'iron', 'taube'], 21, 0.85);
  // steel gate for Ballast's ricochets and Patch's wall walk
  { const [x, b, h] = STAHLTOR; f.in(x, BORD, z, 0, () => { const c = '#2f8a92'; f.k(-b / 2 - 0.16, b / 2 + 0.16, 0, h + 0.2, 0, 0.09, F(NAVY), S.lack, 'hu', 0.02); f.k(-b / 2, b / 2, 0, h, 0.09, 0.12, F(c), S.metall, 'hu'); for (let i = 0; i < 6; i++) f.k(-b / 2 + 0.12, b / 2 - 0.12, 0.14 + i * 0.7, 0.68 + i * 0.7, 0.12, 0.15, F(c, 1.25), S.metall, 'h', 0.03); f.k(-b / 2, b / 2, 0.02, 0.12, 0.15, 0.17, F('#e9b23a'), S.lack, 'h'); }); }
  // back door with a lamp
  f.in(-52, BORD, z, 0, () => { f.k(-0.75, 0.75, 0, 2.5, 0, 0.12, F('#3f3a5c'), S.lack, 'hu', 0.03); f.k(-0.6, 0.6, 0, 2.35, 0.12, 0.15, F('#8a3f5a'), S.lack, 'hu', 0.02); f.k(-0.4, 0.4, 2.75, 2.85, 0, 0.5, F(NAVY), S.lack, '', 0.02); f.k(-0.3, 0.3, 2.68, 2.75, 0.1, 0.42, F('#ffdf9a'), S.leucht); });
}
const DINGE = {
  kisten(f, w, d, h) { const c = ['#c98a4a', '#b0743a', '#d9a05c']; f.k(-w / 2, w / 2, 0, h * 0.55, -d / 2, d / 2, F(c[0]), S.holz, 'u', 0.04); f.in(0.05, h * 0.55, 0, 0.12, () => f.k(-w * 0.36, w * 0.36, 0, h * 0.45, -d * 0.36, d * 0.36, F(c[2]), S.holz, 'u', 0.04)); for (const u of [-w / 2 + 0.05, w / 2 - 0.17]) f.k(u, u + 0.12, 0, h * 0.55, d / 2, d / 2 + 0.03, F(c[1]), S.holz, 'h'); },
  paletten(f, w, d, h) { for (let i = 0; i < 6; i++) f.in((i % 2) * 0.05, i * h / 6, 0, (i % 3 - 1) * 0.05, () => { f.k(-w / 2, w / 2, h / 6 - 0.05, h / 6 - 0.01, -d / 2, d / 2, F('#c08a52', i % 2 ? 0.85 : 1), S.holz); for (const u of [-w / 2, -0.07, w / 2 - 0.14]) f.k(u, u + 0.14, 0, h / 6 - 0.05, -d / 2, d / 2, F('#8a5a34'), S.holz, 'uo'); }); },
  kuehl(f, w, d, h) { f.k(-w / 2, w / 2, 0.05, h, -d / 2, d / 2, F('#e8e2d2'), S.lack, 'u', 0.08); f.k(-w / 2 + 0.03, w / 2 - 0.03, h * 0.62, h * 0.64, d / 2, d / 2 + 0.01, F(NAVY), S.lack); f.k(w / 2 - 0.2, w / 2 - 0.14, 0.6, 1.05, d / 2, d / 2 + 0.06, F('#8292a4'), S.metall); },
};
function container(f, farbe) {   // dumpster, one lid open
  const c = F(farbe), h = 1.15; f.quad([-1.05, 0.12, 0.5], [1.05, 0.12, 0.5], [1.15, h, 0.65], [-1.15, h, 0.65], c, S.metall, VOR); f.quad([-1.05, 0.12, -0.5], [1.05, 0.12, -0.5], [1.15, h, -0.65], [-1.15, h, -0.65], c, S.metall, [0, 0, -1]); for (const s of [-1, 1]) { f.quad([s * 1.05, 0.12, -0.5], [s * 1.05, 0.12, 0.5], [s * 1.15, h, 0.65], [s * 1.15, h, -0.65], F(farbe, 0.85), S.metall, [s, 0, 0]); f.k(s * 1.02 - 0.12, s * 1.02 + 0.12, 0, 0.16, -0.5, 0.5, F(DUNKEL), S.stoff, 'u', 0.03); f.k(s * 1.2 - 0.08, s * 1.2 + 0.08, 0.6, 0.78, -0.4, 0.4, F(farbe, 1.2), S.metall, '', 0.02); }
  f.k(-1.2, 1.2, h - 0.08, h, -0.7, 0.7, F(farbe, 1.25), S.metall, 'u', 0.03); f.k(-1.15, -0.03, h, h + 0.1, -0.66, 0.66, F('#3a3f5e'), S.lack, 'u', 0.04); f.quad([0.05, h + 0.005, -0.6], [1.12, h + 0.005, -0.6], [1.12, h + 0.005, 0.6], [0.05, h + 0.005, 0.6], F('#2a2440'), S.stoff, [0, 1, 0]); f.mit(eul(0, h, 0.64, 0, 0.12), () => f.k(0.03, 1.15, 0, 1.1, 0, 0.06, F('#3a3f5e'), S.lack, '', 0.03)); for (const [x, z, R, k] of [[0.35, -0.1, 0.3, '#5a4a8a'], [0.8, 0.1, 0.27, '#d9c7a0'], [0.6, -0.35, 0.24, '#3f8f92']]) f.kugel(x, h + 0.05, z, R, 7, F(k), S.stoff, 0.7);
  for (let i = 0; i < 4; i++) f.k(-0.8 + i * 0.5, -0.72 + i * 0.5, 0.2, h - 0.1, -0.68, -0.56, F(farbe, 1.12), S.metall, 'h');
}

export function baueHof(ort) {
  const { zelle, schilder, bilder, dunst } = ort, r = lcg(5), f = zelle(-34, -60), g = zelle(-52, -69);
  boden(f, g); korb(f, dunst); tribuene(f, bilder); for (const m of MASTEN) mast(f, m, dunst);
  for (const [i, [a, b]] of ZAUN.teile.entries()) f.in(a, BORD, ZAUN.front, 0, () => zaun(f, b - a, ZAUN.h, r, [i > 0, i < 2])); for (const [i, [a, b]] of ZAUN.seite.entries()) f.in(LOT.x0, BORD, a, Math.PI / 2, () => zaun(f, a - b, ZAUN.h, r, [i === 1, i === 0]));
  { const [x, z] = BALL, R = 0.125, y = BORD + 0.03 + R; f.mit(eul(x, y, z, 0.5, 0.4, 0.3), () => { f.kugel(0, 0, 0, R, 12, F(ORANGE), S.stoff); for (const m of [eul(0, 0, 0), eul(0, 0, 0, 0, Math.PI / 2), eul(0, 0, 0, 0, 0, Math.PI / 2)]) f.mit(m, () => f.zyl(0, 0, -0.006, 0.006, R + 0.002, R + 0.002, 14, F(DUNKEL), S.stoff, '')); }); }
  f.in(LOT.x0, 0, LOT.z1, Math.PI / 2, () => f.in(0.45, 1.35, 0, 0, () => wandbild(f, 13.1, 15.2, schilder, bilder)));
  f.in(LOT.x1, 0, LOT.hinten, -Math.PI / 2, () => { bilder.push({ name: 'tag_moth', m: f.m.clone(), x: 5.4, y: 3.1, z: 0.02, b: 4.2, h: 2.0, schief: 0.05 }); });
  rueckwand(g, f, r, schilder, bilder);
  TONNEN.forEach(([x, z, a], i) => g.in(x, BORD, z, a, () => container(g, ['#1f7f88', '#7a4fa8'][i]))); for (const [art, x, z, w, d, h] of HINTEN) zelle(x, z).in(x, BORD, z, art === 'kuehl' ? Math.PI : 0, (q) => DINGE[art](q, w, d, h));
  // way out to the west: tags that lead in, bulbs across, steam from the drain
  g.in(LOT.gasse, 0, LOT.hinten, -Math.PI / 2, () => bilder.push({ name: 'tag_kite', m: g.m.clone(), x: 11, y: 2.5, z: 0.02, b: 3.6, h: 1.7, schief: 0.05 })); g.in(LOT.west, 0, LOT.z1, Math.PI / 2, () => bilder.push({ name: 'pfeil', m: g.m.clone(), x: 1.8, y: 1.9, z: 0.02, b: 1.1, h: 1.1 }, { name: 'tag_moth', m: g.m.clone(), x: 8, y: 2.4, z: 0.02, b: 3.6, h: 1.7 }));
  const kette = (a, b, n) => { let v = a; for (let i = 1; i <= n; i++) { const u = i / n, p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 0.6, a[2] + (b[2] - a[2]) * u]; g.stab(v, p, 0.025, F(DUNKEL), S.stoff); if (i < n) g.kugel(p[0], p[1] - 0.09, p[2], 0.085, 7, F('#ffd890'), S.leucht); v = p; } };
  kette([LOT.west, 5.2, -56], [LOT.gasse, 5.4, -57], 6); kette([-43, 5.0, -65], [-45, 5.4, LOT.z0], 8); kette([-56, 5.4, -65], [-54, 5.2, LOT.z0], 8);
  dunst.dampf(-56.4, BORD, -69.2, 0.6, 2.8, 6); dunst.schein(-52, 2.6, LOT.z0 + 0.6, 1.6, '#8a6a34');
  bauePlatten(ort); baueHindernisse(ort);
}
