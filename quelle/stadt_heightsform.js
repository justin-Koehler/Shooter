// The Heights: small building kit shared by its places (stadt_heights.js, stadt_heightshoefe.js, stadt_heightsgarage.js).
// A place is written once as a list of boxes: with a colour they are drawn, and all of them stop a body.
import { S, F } from './brooklynform.js';
import { scheibe } from './brooklynzimmer.js';

export const B = 0.14;   // height of the blocks (BORD_S in stadtplan.js)
export const STEIN = '#f0d9ba', EISEN = '#2b3044', HOLZ = '#c98a4e', NACHT = '#241f4a', TUERKIS = '#42e8da', GELB = '#ffc63e', VIOLETT = '#a344ff', PETROL = '#1f7f88';
export const MAUER = { haus: true, art: 'ziegel' }, TRITT = { tritt: true }, STAHL = { art: 'stahl', stahl: true, deckung: true }, DECK = { deckung: true, art: 'holz' }, DRAHT = { gitter: true, stoff: 'glas', zaun: true }, DING = { ding: true };
// name of a crossing of the street net (netzS in stadtplan.js)
export const kreuz = (x, z) => 's' + Math.round(x + 500) + 'q' + Math.round(z + 500);

// list of boxes -> picture or collision. b(x0, x1, z0, z1, y0, y1, colour | null, surface, collision | null, faces left out, bevel)
export const alsBild = (f) => (x0, x1, z0, z1, y0, y1, c, st, ex, ohne = 'u', fase = 0) => { if (c) f.k(x0, x1, y0, y1, z0, z1, typeof c === 'string' ? F(c) : c, st, ohne, fase); };
export const alsWand = (k) => (x0, x1, z0, z1, y0, y1, c, st, ex = MAUER) => { if (ex) k(x0, x1, z0, z1, y0, y1, ex); };

export const platt = (f, x0, x1, z0, z1, y, c, st = S.stoff) => f.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], F(c), st, [0, 1, 0]);
export const rahmen = (f, x0, x1, z0, z1, y, d, c) => { platt(f, x0, x1, z0, z0 + d, y, c); platt(f, x0, x1, z1 - d, z1, y, c); platt(f, x0, x0 + d, z0 + d, z1 - d, y, c); platt(f, x1 - d, x1, z0 + d, z1 - d, y, c); };
export const ring = (f, x, z, y, r0, r1, c, n = 20, a = 0, b = Math.PI * 2, st = S.stoff) => { for (let i = 0; i < n; i++) { const p = (k, r) => { const w = a + (b - a) * k / n; return [x + Math.cos(w) * r, y, z + Math.sin(w) * r]; }; if (r0 > 0) f.quad(p(i, r0), p(i + 1, r0), p(i + 1, r1), p(i, r1), F(c), st, [0, 1, 0]); else f.dreieck([x, y, z], p(i, r1), p(i + 1, r1), F(c), st, [0, 1, 0]); } };
// soft spot on the ground with a wavy rim
export const klecks = (f, x, z, y, rx, rz, c, s = 1, st = S.stoff, n = 18) => { const p = (i) => { const a = i / n * Math.PI * 2, r = 1 + 0.13 * Math.sin(a * 3 + s) + 0.08 * Math.sin(a * 5 + s * 2.3); return [x + Math.cos(a) * rx * r, y, z + Math.sin(a) * rz * r]; }; for (let i = 0; i < n; i++) f.dreieck([x, y, z], p(i), p(i + 1), F(c), st, [0, 1, 0]); };
// flat painting in the plane z: polygon, disc, line
export const flaeche = (f, P, z, c, st = S.putz) => { const m = [0, 1].map((i) => P.reduce((s, p) => s + p[i], 0) / P.length); P.forEach((p, i) => { const q = P[(i + 1) % P.length]; f.dreieck([...m, z], [...p, z], [...q, z], F(c), st, [0, 0, 1]); }); };
export const scheibchen = (f, x, y, r, z, c, n = 16, st = S.putz, a = 0, b = Math.PI * 2) => { for (let i = 0; i < n; i++) { const p = (k) => { const w = a + (b - a) * k / n; return [x + Math.cos(w) * r, y + Math.sin(w) * r, z]; }; f.dreieck([x, y, z], p(i), p(i + 1), F(c), st, [0, 0, 1]); } };
export const zug = (f, P, d, z, c, st = S.putz, rund = 6) => P.forEach((p, i) => { if (i) { const a = P[i - 1], l = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, u = -(p[1] - a[1]) / l * d / 2, v = (p[0] - a[0]) / l * d / 2; f.quad([a[0] + u, a[1] + v, z], [p[0] + u, p[1] + v, z], [p[0] - u, p[1] - v, z], [a[0] - u, a[1] - v, z], F(c), st, [0, 0, 1]); } if (rund) scheibchen(f, p[0], p[1], d / 2, z, c, rund, st); });

// letters as strokes on a field of 4 x 6, standing in the plane z = 0
const L = { A: [[0, 0, 2, 6], [2, 6, 4, 0], [0.8, 2.2, 3.2, 2.2]], C: [[4, 5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 5], [0, 5, 0, 1], [0, 1, 1, 0], [1, 0, 3, 0], [3, 0, 4, 1]], D: [[0, 0, 0, 6], [0, 6, 2.6, 6], [2.6, 6, 4, 4.4], [4, 4.4, 4, 1.6], [4, 1.6, 2.6, 0], [2.6, 0, 0, 0]], E: [[0, 0, 0, 6], [0, 6, 4, 6], [0, 3.1, 3, 3.1], [0, 0, 4, 0]],
  G: [[4, 5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 5], [0, 5, 0, 1], [0, 1, 1, 0], [1, 0, 4, 0], [4, 0, 4, 2.8], [4, 2.8, 2.4, 2.8]], H: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]], I: [[2, 0, 2, 6]], L: [[0, 0, 0, 6], [0, 0, 4, 0]], N: [[0, 0, 0, 6], [0, 6, 4, 0], [4, 0, 4, 6]], O: [[1, 0, 3, 0], [3, 0, 4, 1], [4, 1, 4, 5], [4, 5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 5], [0, 5, 0, 1], [0, 1, 1, 0]],
  P: [[0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 4, 4.6], [4, 4.6, 3, 3], [3, 3, 0, 3]], R: [[0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 4, 4.6], [4, 4.6, 3, 3], [3, 3, 0, 3], [1.8, 3, 4, 0]], S: [[4, 5.2, 3, 6], [3, 6, 1, 6], [1, 6, 0, 4.7], [0, 4.7, 1, 3.2], [1, 3.2, 3, 2.8], [3, 2.8, 4, 1.5], [4, 1.5, 3, 0], [3, 0, 1, 0], [1, 0, 0, 0.8]], T: [[0, 6, 4, 6], [2, 6, 2, 0]], U: [[0, 6, 0, 1], [0, 1, 1, 0], [1, 0, 3, 0], [3, 0, 4, 1], [4, 1, 4, 6]], W: [[0, 6, 1, 0], [1, 0, 2, 4], [2, 4, 3, 0], [3, 0, 4, 6]], Y: [[0, 6, 2, 3], [4, 6, 2, 3], [2, 3, 2, 0]],
  9: [[4, 3, 1, 3], [1, 3, 0, 4.2], [0, 4.2, 0, 5], [0, 5, 1, 6], [1, 6, 3, 6], [3, 6, 4, 5], [4, 5, 4, 1.4], [4, 1.4, 3, 0], [3, 0, 0.6, 0]], 1: [[0.8, 4.8, 2, 6], [2, 6, 2, 0]], 2: [[0, 5, 1, 6], [1, 6, 3, 6], [3, 6, 4, 4.8], [4, 4.8, 0, 0], [0, 0, 4, 0]], 3: [[0, 6, 4, 6], [4, 6, 2, 3.6], [2, 3.6, 4, 2.4], [4, 2.4, 3, 0], [3, 0, 0, 0.4]], '.': [[1.7, 0.1, 2.3, 0.1]] };
export function schrift(f, wort, x, y, s, c, st = S.lack, z = 0, d = 0.9, tief = 0.08) { [...wort].forEach((q, i) => { for (const [a, b, u, v] of L[q] || []) f.stab([x + ((i - wort.length / 2) * 5.4 + 0.7 + a) * s, y + b * s, z], [x + ((i - wort.length / 2) * 5.4 + 0.7 + u) * s, y + v * s, z], tief, F(c), st, d * s); }); }

// a stretch of wire fence along x, 0..l, seen from both sides
export function maschen(f, l, h, { pfosten = 2.6, farbe = '#a9bccd', rohr = '#6f8398', weite = 0.55, y0 = 0.08 } = {}) {
  const c = F(farbe), p = F(rohr), d = 0.016, draht = (a, b) => { const n = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (b[1] - a[1]) / n * d, v = -(b[0] - a[0]) / n * d; for (const s of [1, -1]) f.quad([a[0] - u, a[1] - v, 0], [b[0] - u, b[1] - v, 0], [b[0] + u, b[1] + v, 0], [a[0] + u, a[1] + v, 0], c, S.metall, [0, 0, s]); };
  const H = h - y0; for (let u = -H; u < l; u += weite) { const a = Math.max(0, u), b = Math.min(l, u + H); if (b - a < 0.08) continue; draht([a, y0 + a - u], [b, y0 + b - u]); draht([l - a, y0 + a - u], [l - b, y0 + b - u]); }
  const n = Math.max(1, Math.round(l / pfosten)); for (let i = 0; i <= n; i++) f.zyl(i * l / n, 0, 0, h + 0.08, 0.05, 0.05, 6, p, S.metall); for (const y of [h, h * 0.5]) f.stab([0, y, 0], [l, y, 0], 0.06, p, S.metall);
}
// railing along x with upright bars
export function gelaender(f, l, h, c, { abstand = 0.2, d = 0.03, knauf = 0, y0 = 0.1 } = {}) {
  const q = F(c); f.k(0, l, h - 0.05, h, -0.03, 0.03, q, S.metall); f.k(0, l, y0, y0 + 0.05, -0.025, 0.025, q, S.metall); const n = Math.max(1, Math.round(l / abstand));
  for (let i = 0; i <= n; i++) f.k(i * l / n - d / 2, i * l / n + d / 2, y0, h + (knauf && i % 2 ? knauf : 0), -d / 2, d / 2, q, S.metall, 'uo');
}
// window in a wall hole: frame with n upright bars, sill and lintel
export function fenster(f, l, farbe, { rahmen: r = '#f4e4cc', n = 2, quer = 0.6, tief = 0.3, st = S.ziegel, sturz = STEIN, bank = STEIN } = {}) {
  const [a, b, u, v] = l, c = F(r), m = u + (v - u) * quer; f.laibung(l, tief, F(farbe, 0.75), st); scheibe(f, [a, u, -tief], [b, u, -tief], [b, v, -tief], [a, v, -tief], b - a);
  for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; f.k(Math.max(a, x - 0.06), Math.min(b, x + 0.06), u, v, -tief, -tief + 0.12, c, S.lack, 'hou'); } for (const [y, d] of [[u + 0.05, 0.05], [m, 0.05], [v - 0.05, 0.05]]) f.k(a, b, y - d, y + d, -tief, -tief + 0.1, c, S.lack, 'hlr');
  if (bank) f.k(a - 0.14, b + 0.14, u - 0.24, u, -0.05, 0.24, F(bank), S.stein, 'h', 0.05); if (sturz) f.k(a - 0.14, b + 0.14, v, v + 0.34, -0.05, 0.12, F(sturz), S.stein, 'h', 0.05);
}
// string of bulbs between two points, hanging through
export function kette(f, a, b, n, tief = 0.7, kabel = NACHT, birne = '#ffd890') { let v = a; for (let i = 1; i <= n; i++) { const u = i / n, p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * tief, a[2] + (b[2] - a[2]) * u]; f.stab(v, p, 0.03, F(kabel), S.stoff); if (i < n) { f.k(p[0] - 0.03, p[0] + 0.03, p[1] - 0.1, p[1], p[2] - 0.03, p[2] + 0.03, F(kabel), S.stoff, 'uo'); f.kugel(p[0], p[1] - 0.17, p[2], 0.1, 6, F(birne), S.leucht); } v = p; } }
// line with washing between two points at the same height; the pieces hang straight down
export function waesche(f, a, b, L2, tief = 0.35) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]), t = [(b[0] - a[0]) / l, (b[2] - a[2]) / l], y = (u) => a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * tief, P = (u, dy = 0, q = 0) => [a[0] + (b[0] - a[0]) * u - t[1] * q, y(u) + dy, a[2] + (b[2] - a[2]) * u + t[0] * q];
  for (let i = 0; i < 8; i++) f.stab(P(i / 8), P((i + 1) / 8), 0.025, F('#e8e2d2'), S.stoff);
  for (const [art, m, c, c2] of L2) { const w = { laken: 1.1, hemd: 0.42, hose: 0.3, tuch: 0.5 }[art] / l, h = { laken: 1.5, hemd: 0.85, hose: 1.05, tuch: 0.8 }[art], stueck = (u0, u1, h0, h1, q, farbe) => { const G = []; for (let i = 0; i <= 3; i++) G.push([0, 1, 2, 3, 4].map((j) => { const u = u0 + (u1 - u0) * j / 4, v = i / 3; return P(u, -h0 - (h1 - h0) * v, q + Math.sin(j * 1.9 + m * 9 + v * 2) * 0.09 * (0.3 + v) + 0.22 * v * v); })); f.haut(G, () => F(farbe), S.stoff, 1); f.haut(G, () => F(farbe, 0.86), S.stoff, -1); };
    if (art === 'hose') { stueck(m - w, m + w, 0.02, 0.3, 0, c); stueck(m - w, m - w * 0.08, 0.3, h, 0, c); stueck(m + w * 0.08, m + w, 0.3, h, 0, c); } else if (art === 'hemd') { stueck(m - w * 0.62, m + w * 0.62, 0.02, h, 0, c); stueck(m - w * 1.25, m - w * 0.6, 0.04, 0.36, 0.01, c); stueck(m + w * 0.6, m + w * 1.25, 0.04, 0.36, 0.01, c); if (c2) stueck(m - w * 0.62, m + w * 0.62, h * 0.35, h * 0.55, 0.02, c2); } else { stueck(m - w, m + w, 0.02, h, 0, c); if (c2) for (const v of [0.55, 0.75]) stueck(m - w, m + w, h * v, h * (v + 0.09), 0.02, c2); }
    for (const e of [-0.8, 0.8]) { const p = P(m + w * e * (art === 'hemd' ? 0.6 : 1)); f.k(p[0] - 0.025, p[0] + 0.025, p[1] - 0.08, p[1] + 0.06, p[2] - 0.025, p[2] + 0.025, F(GELB), S.lack); } }
}
// bench: slats on iron feet, along x, looking to +z
export function bank(f, l = 1.9, holz = HOLZ, eisen = EISEN) {
  for (const x of [-l / 2 + 0.2, l / 2 - 0.2]) { f.k(x - 0.05, x + 0.05, 0, 0.42, -0.2, 0.24, F(eisen), S.metall, 'u'); f.stab([x, 0.4, -0.2], [x, 0.95, -0.34], 0.09, F(eisen), S.metall); }
  for (let i = 0; i < 4; i++) f.k(-l / 2, l / 2, 0.42, 0.48, -0.2 + i * 0.12, -0.1 + i * 0.12, F(holz, 1 - (i % 2) * 0.08), S.holz, '', 0.015); for (let i = 0; i < 3; i++) f.k(-l / 2, l / 2, 0.56 + i * 0.14, 0.68 + i * 0.14, -0.29 - i * 0.03, -0.25 - i * 0.03, F(holz, 1 - (i % 2) * 0.08), S.holz, '', 0.015);
}
export const BANK_K = (P, x, z, a) => P.schraeg(x, z, 1.9, 0.6, a, 0, B + 0.6, { ding: true, deckung: true });
// barrel, bin, lamp post
export const fass = (f, x, z, y, c, r = 0.32, h = 0.95) => { f.zyl(x, z, y, y + h, r, r, 10, F(c), S.lack); for (const q of [0.32, 0.64]) f.zyl(x, z, y + h * q - 0.03, y + h * q + 0.03, r + 0.025, r + 0.025, 10, F(c, 1.25), S.lack, ''); };
export const busch = (f, x, y, z, r, c = '#6fae3c', n = 3) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + x, q = i ? r * 0.55 : 0; f.kugel(x + Math.cos(a) * q, y + r * 0.55 + (i % 2) * r * 0.25, z + Math.sin(a) * q, r * (i ? 0.66 : 0.85), 7, F(c, 0.9 + (i % 3) * 0.14), S.gras, 0.85); } };
// violet crystals of the Fracture
export const kristalle = (f, x, y, z, s, n = 5) => { for (let i = 0; i < n; i++) { const a = i * 2.4, r = i ? s * 0.4 : 0, h = s * (i ? 0.5 + (i % 3) * 0.2 : 1.3), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, o = [px + Math.cos(a) * r * 0.8, y + h, pz + Math.sin(a) * r * 0.8], w = s * 0.17, E = [0, 1, 2, 3].map((k) => [px + Math.cos(k * 1.571 + a) * w, y, pz + Math.sin(k * 1.571 + a) * w]); E.forEach((e, k) => { const q = E[(k + 1) % 4]; f.dreieck(e, q, o, F(k % 2 ? '#7a2fd8' : '#b46bff', 0.8), k === 1 ? S.leucht : S.lack, [(e[0] + q[0]) / 2 - px, 0.2, (e[2] + q[2]) / 2 - pz]); }); } };
// row of steps going up along +x or +z: calls b for each step; h from y0 to y1
export function stufen(b, [x0, x1, z0, z1], achse, y0, y1, n, c, st, dick = 0.3) { for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * (i + 1) / n, q = (a, e) => [a + (e - a) * i / n, a + (e - a) * (i + 1) / n], X = achse === 'x' ? q(x0, x1) : [x0, x1], Z = achse === 'z' ? q(z0, z1) : [z0, z1]; b(Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z), dick ? Math.max(0, y - dick) : 0, y, c, st, TRITT, ''); } }

// Walls with holes, written once for picture and collision: [x, z, angle, width, y0, y1, thickness, holes]; seen from outside x runs
// to the right. A hole is [x0, x1, y0, y1, kind]: 'tuer' lets a body through, 'spitz' is a pointed church window, else a window.
export function mauerKoll(k, [x, z, a, w, y0, y1, t, L2], extra = MAUER) {
  const c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)), L3 = L2.filter((l) => l[4] === 'tuer'), P = (u, v) => [x + u * c + v * s, z - u * s + v * c];
  const kiste = (u0, u1, v0, v1) => { if (u1 - u0 < 0.01 || v1 - v0 < 0.01) return; const p = P(u0, 0), q = P(u1, -t); k(Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[1], q[1]), v0, v1, extra); };
  const us = [...new Set([0, w, ...L3.flatMap((l) => [l[0], l[1]])])].sort((p, q) => p - q);
  for (let i = 0; i + 1 < us.length; i++) { const m = (us[i] + us[i + 1]) / 2; let v = y0; for (const l of L3.filter((q) => m > q[0] && m < q[1]).sort((p, q) => p[2] - q[2])) { kiste(us[i], us[i + 1], v, l[2]); v = l[3]; } kiste(us[i], us[i + 1], v, y1); }
}
// pointed arch: fills the upper corners of a rectangular hole, with a stone moulding; k: height where the curve starts
export function spitzbogen(f, [a, b, u, o], farbe, st, tief, stein, d = 0.24) {
  const w = b - a, k = o - w * 0.866, n = 5, P = (i, s) => { const t = Math.PI - i / n * Math.PI / 3, x = b + Math.cos(t) * w; return [s > 0 ? x : a + b - x, k + Math.sin(t) * w]; };
  for (const s of [1, -1]) for (let i = 0; i < n; i++) { const p = P(i, s), q = P(i + 1, s); f.quad([p[0], p[1], 0], [q[0], q[1], 0], [q[0], o, 0], [p[0], o, 0], F(farbe), st, [0, 0, 1]); f.quad([p[0], p[1], 0], [q[0], q[1], 0], [q[0], q[1], -tief], [p[0], p[1], -tief], F(farbe, 0.7), st, [s, -1, 0]); if (stein) f.stab([p[0] - s * d * 0.4, p[1] + d * 0.2, 0], [q[0] - s * d * 0.4 * (i + 1 < n ? 1 : 0), q[1] + d * 0.3, 0], 0.22, F(stein), S.stein, d); }
  if (stein) for (const x of [a - d * 0.4, b + d * 0.4]) f.stab([x, u, 0], [x, k + 0.05, 0], d, F(stein), S.stein, 0.22);
}
// both faces of such a wall; aussen/innen: colours; what fills the windows is the caller's: fn(f, hole, inside)
const gitterwand = (f, w, y0, y1, L2, c, st, x = 0) => { const xs = [...new Set([x, w, ...L2.flatMap((l) => [l[0], l[1]])])].sort((a, b) => a - b), ys = [...new Set([y0, y1, ...L2.flatMap((l) => [l[2], l[3]])])].sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < ys.length; j++) { const u = (xs[i] + xs[i + 1]) / 2, v = (ys[j] + ys[j + 1]) / 2; if (!L2.some((l) => u > l[0] && u < l[1] && v > l[2] && v < l[3])) f.quad([xs[i], ys[j], 0], [xs[i + 1], ys[j], 0], [xs[i + 1], ys[j + 1], 0], [xs[i], ys[j + 1], 0], c, st); } };   // no corner lies on another's edge, so no light shines through
export function mauerBild(f, [x, z, a, w, y0, y1, t, L2], aussen, innen, st, sti, fn, stein = STEIN) {
  f.in(x, 0, z, a, () => {
    gitterwand(f, w, y0, y1, L2, F(aussen), st); for (const l of L2) { f.laibung(l, t, F(l[4] === 'spitz' || l[4] === 'tuer' ? '#d9bd9a' : aussen, 0.85), S.stein); if (l[4] === 'spitz') spitzbogen(f, l, aussen, st, t / 2, stein); fn(f, l, false); }
    f.in(w, 0, -t, Math.PI, () => { const M = L2.map(([p, q, u, v, art]) => [w - q, w - p, u, v, art]); gitterwand(f, w - t, y0, y1, M, F(innen), sti, t); for (const l of M) { if (l[4] === 'spitz') spitzbogen(f, l, innen, sti, t / 2, stein, 0.16); fn(f, l, true); } });
  });
}
