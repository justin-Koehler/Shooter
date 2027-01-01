// Fire Station 9: home of Funke and later the hero base. Stands on the walls, gates and columns of DEPOT (brooklynplan.js):
// brick house with banded stone, two arched gates to the plaza, stepped gable with the nine, hose tower with bell, lived-in roof.
import * as THREE from 'three';
import { S, F, lcg } from './brooklynform.js';
import { BORD, DEPOT } from './brooklynplan.js';
import { SUEDTOR } from './brooklynarena.js';
import { wacheInnen } from './brooklynwacheinnen.js';
import { tafel } from './warenbild.js';

const ZIEGEL = '#c95742', STEIN = '#ead6b6', ROT = '#b8322a', CREME = '#f4e6c8', GOLD = '#e2ac3c', NAVY = '#283d54', PETROL = '#176064', WARM = '#ffd08a', INNEN = '#d3a468', RISS = '#a344ff';
const M4 = () => new THREE.Matrix4(), liegend = (x, y, z) => M4().makeRotationX(Math.PI / 2).setPosition(x, y, z);   // zyl along z
const bogenY = (a, b, u, o) => { const w = (b - a) / 2, h = o - u, R = (w * w + h * h) / (2 * h), cy = o - R; return { R, cy, m: a + w, y: (x) => cy + Math.sqrt(Math.max(0, R * R - (x - a - w) ** 2)), w0: Math.asin(Math.min(1, w / R)) }; };

// strip of width w along a line of points in the plane z, with thickness: letters, the nine, painted lines
export function strich(f, P, w, z0, z1, c, st, zu = false) {
  const n = P.length, q = P.map((p, i) => { const a = P[zu ? (i + n - 1) % n : Math.max(0, i - 1)], b = P[zu ? (i + 1) % n : Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = -(b[1] - a[1]) / l * w / 2, v = (b[0] - a[0]) / l * w / 2; return [[p[0] + u, p[1] + v], [p[0] - u, p[1] - v], [u, v, 0]]; });
  for (let i = 0; i < (zu ? n : n - 1); i++) { const [a, b, o] = q[i], [d, e] = q[(i + 1) % n]; f.quad([...a, z1], [...b, z1], [...e, z1], [...d, z1], c, st, [0, 0, 1]); if (z1 - z0 > 0.012) { f.quad([...a, z0], [...d, z0], [...d, z1], [...a, z1], c, st, o); f.quad([...b, z0], [...e, z0], [...e, z1], [...b, z1], c, st, o.map((k) => -k)); } }
}
export function neun(f, x, y, s, z0, z1, c, st) {
  const L = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 6.2832; return [x + Math.cos(a) * 0.42 * s, y + (0.36 + Math.sin(a) * 0.44) * s]; });
  strich(f, L, 0.3 * s, z0, z1, c, st, true); strich(f, [[0.42, 0.36], [0.42, 0.1], [0.36, -0.2], [0.2, -0.5], [-0.04, -0.72], [-0.3, -0.84]].map(([a, b]) => [x + a * s, y + b * s]), 0.3 * s, z0, z1, c, st);
}
// round-topped hole: the wall above it, the reveal, and a row of wedge stones round it
function bogenfeld(f, [a, b, u, s, o], t, c, st) { const B = bogenY(a, b, s, o), n = 14; for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n; f.quad([p, B.y(p), 0], [q, B.y(q), 0], [q, o, 0], [p, o, 0], c, st, [0, 0, 1]); if (t) f.quad([p, B.y(p), 0], [q, B.y(q), 0], [q, B.y(q), -t], [p, B.y(p), -t], F(STEIN, 0.8), S.stein, [0, -1, 0]); } if (t) for (const [x, r] of [[a, 1], [b, -1]]) f.quad([x, u, 0], [x, u, -t], [x, s, -t], [x, s, 0], F(STEIN, 0.8), S.stein, [r, 0, 0]); }
function keilsteine(f, [a, b, u, s, o], n, d, z) {
  const B = bogenY(a, b, s, o), p = (w, r, q) => [B.m + Math.sin(w) * r, B.cy + Math.cos(w) * r, q];
  for (let i = 0; i < n; i++) { const mitte = i === n >> 1, g = 0.012 / B.R * 2, v = -B.w0 + 2 * B.w0 * i / n + g, w = -B.w0 + 2 * B.w0 * (i + 1) / n - g, r = B.R + d * (mitte ? 1.45 : i % 2 ? 1 : 1.18), Z = z * (mitte ? 1.7 : i % 2 ? 1 : 1.2), c = F(STEIN, mitte ? 1.1 : i % 2 ? 0.94 : 1.03), m = (v + w) / 2, q0 = B.R - (mitte ? 0.1 : 0);
    f.quad(p(v, q0, Z), p(w, q0, Z), p(w, r, Z), p(v, r, Z), c, S.stein, [0, 0, 1]); f.quad(p(v, r, 0), p(w, r, 0), p(w, r, Z), p(v, r, Z), F(STEIN, 1.2), S.stein, [Math.sin(m), Math.cos(m), 0]); f.quad(p(v, q0, 0), p(w, q0, 0), p(w, q0, Z), p(v, q0, Z), c, S.stein, [-Math.sin(m), -Math.cos(m), 0]); for (const [e, k] of [[v, -1], [w, 1]]) f.quad(p(e, q0, 0), p(e, r, 0), p(e, r, Z), p(e, q0, Z), F(STEIN, 0.8), S.stein, [k * Math.cos(m), -k * Math.sin(m), 0]); }
}
const sims = (f, x0, x1, y, h, t, k = 1) => f.k(x0, x1, y, y + h, 0, t, F(STEIN, k), S.stein, 'h', Math.min(0.05, h / 4));

function fenster(f, l, kasten = false) {   // tall sash window: stone lintel with keystone, sill, sometimes a flower box
  const [x0, x1, y0, y1] = l, m = (x0 + x1) / 2, t = 0.32, c = F(PETROL, 1.1); f.laibung(l, t, F(ZIEGEL, 0.75), S.ziegel); f.quad([x0, y0, -t], [x1, y0, -t], [x1, y1, -t], [x0, y1, -t], F('#4f7f98'), S.glas);
  const b = 0.11, z0 = -t, z1 = -t + 0.12; f.k(x0, x0 + b, y0, y1, z0, z1, c, S.lack, 'hlou'); f.k(x1 - b, x1, y0, y1, z0, z1, c, S.lack, 'hrou'); f.k(x0, x1, y1 - b, y1, z0, z1, c, S.lack, 'hlro'); f.k(x0, x1, y0, y0 + b, z0, z1, c, S.lack, 'hlru'); f.k(m - 0.04, m + 0.04, y0, y1, z0, z1 - 0.02, c, S.lack, 'hou');
  const n = Math.max(2, Math.round((y1 - y0) / 1.15)); for (let i = 1; i < n; i++) { const y = y0 + (y1 - y0) * i / n; f.k(x0, x1, y - 0.04, y + 0.04, z0, z1 + (i === n - 1 ? 0.04 : -0.02), c, S.lack, 'hlr'); }
  f.k(x0 - 0.2, x1 + 0.2, y1, y1 + 0.42, -0.05, 0.15, F(STEIN), S.stein, 'h', 0.06); f.k(m - 0.15, m + 0.15, y1 - 0.04, y1 + 0.54, -0.05, 0.24, F(STEIN, 1.1), S.stein, 'h', 0.05); f.k(x0 - 0.16, x1 + 0.16, y0 - 0.22, y0, -0.05, 0.26, F(STEIN, 0.95), S.stein, 'h', 0.06);
  if (kasten) blumen(f, x0 - 0.02, x1 + 0.02, y0, 0.06);
}
function blatt(f, x, y, z, R, n, r, T = ['#2f7a4c', '#4e994a', '#83bb47']) { for (let i = 0; i < n; i++) { const a = r() * 6.283, u = r() * 1.5 - 0.35, s = Math.sqrt(Math.max(0.05, 1 - u * u)), d = [Math.cos(a) * s, u, Math.sin(a) * s], k = R * (0.75 + r() * 0.45), w = R * 0.3, c = F(T[Math.min(2, Math.max(0, Math.floor((u + 0.5) * 2 + r() * 0.8)))]), p = [x + d[0] * k, y + d[1] * k + R * 0.2, z + d[2] * k]; for (const v of [1, -1]) f.quad([x + d[0] * R * 0.2, y + d[1] * R * 0.2, z + d[2] * R * 0.2], [x + d[0] * k * 0.6 - d[2] * w, y + d[1] * k * 0.6, z + d[2] * k * 0.6 + d[0] * w], p, [x + d[0] * k * 0.6 + d[2] * w, y + d[1] * k * 0.6, z + d[2] * k * 0.6 - d[0] * w], c, S.gras, [0, v, 0]); } }
function blumen(f, x0, x1, y, z) {
  const r = lcg(x0 * 91 + y * 17 | 0); f.k(x0, x1, y, y + 0.28, z, z + 0.32, F(ROT, 1.1), S.lack, 'h', 0.04); f.k(x0, x1, y + 0.2, y + 0.24, z + 0.32, z + 0.33, F(CREME), S.lack, 'h');
  for (let x = x0 + 0.12; x < x1; x += 0.2) { blatt(f, x, y + 0.3, z + 0.16, 0.2, 9, r); const c = F(['#f7c33c', '#ff7f5a', '#fff2dc'][r() * 3 | 0]); for (let i = 0; i < 2; i++) f.kugel(x + (r() - 0.5) * 0.16, y + 0.44 + r() * 0.12, z + 0.2 + r() * 0.12, 0.05, 6, c, S.stoff); }
}
function wandlampe(f, x, y) { f.k(x - 0.09, x + 0.09, y - 0.25, y + 0.15, 0, 0.06, F(GOLD), S.metall, 'h', 0.02); f.stab([x, y, 0.04], [x, y + 0.2, 0.42], 0.05, F(NAVY), S.metall); f.zyl(x, 0.42, y + 0.12, y + 0.26, 0.24, 0.06, 12, F(ROT), S.lack, 'ou'); f.kugel(x, y + 0.07, 0.42, 0.13, 10, F(WARM), S.leucht); }
function alarm(f, x, y, s = 1) { f.mit(liegend(x, y, 0), () => { f.zyl(0, 0, 0, 0.12, 0.2 * s, 0.2 * s, 14, F(NAVY), S.metall, 'ou'); f.zyl(0, 0, 0.12, 0.17, 0.17 * s, 0.17 * s, 14, F(GOLD), S.metall); }); f.kugel(x, y, 0.2, 0.15 * s, 12, F('#ff3b28'), S.leucht); for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.78; f.stab([x + Math.cos(a) * 0.17 * s, y + Math.sin(a) * 0.17 * s, 0.14], [x, y, 0.2 + 0.18 * s], 0.025, F(NAVY), S.metall); } }
function glocke(f, x, y, z, R) { const P = [[0, 1.15], [0.36, 1.08], [0.52, 0.8], [0.6, 0.4], [0.78, 0.12], [1, 0]]; for (let i = 0; i + 1 < P.length; i++) f.zyl(x, z, y + P[i + 1][1] * R, y + P[i][1] * R, P[i + 1][0] * R, P[i][0] * R, 16, F(GOLD, i === 4 ? 1.15 : 1), S.metall, i === 4 ? 'u' : ''); f.kugel(x, y, z, R * 0.18, 8, F(NAVY), S.metall); f.k(x - 0.06, x + 0.06, y + R * 1.1, y + R * 1.4, z - 0.06, z + 0.06, F(NAVY), S.metall); }

export function helm(f, x, y, z, a, farbe, s = 1) {   // fire helmet with comb, long neck brim and gold shield
  f.in(x, y, z, a, () => { f.mit(M4().makeScale(s, s, s), () => { f.kugel(0, 0.03, 0, 0.17, 12, F(farbe), S.lack, 0.95); f.zyl(-0.03, 0, -0.01, 0.03, 0.25, 0.2, 14, F(farbe, 1.2), S.lack, 'ou'); f.k(-0.2, 0.15, 0.14, 0.24, -0.025, 0.025, F(farbe, 1.3), S.lack, '', 0.02); f.quad([0.19, 0.04, -0.03], [0.19, 0.04, 0.03], [0.165, 0.17, 0.062], [0.165, 0.17, -0.062], F(GOLD), S.metall, [1, 0, 0]); f.dreieck([0.165, 0.17, -0.062], [0.165, 0.17, 0.062], [0.14, 0.215, 0], F(GOLD, 1.2), S.metall, [1, 0.3, 0]); }); });
}
export function stiefel(f, x, z) { for (const s of [-0.1, 0.1]) { f.k(x + s - 0.075, x + s + 0.075, 0.04, 0.42, z - 0.09, z + 0.09, F('#e8b13a'), S.lack, 'u', 0.04); f.k(x + s - 0.078, x + s + 0.078, 0.0, 0.14, z - 0.1, z + 0.22, F('#2a2733'), S.lack, '', 0.04); f.k(x + s - 0.08, x + s + 0.08, 0.37, 0.43, z - 0.095, z + 0.095, F(ROT), S.stoff, '', 0.02); } }
export function jacke(f, x, y, z, farbe) { const c = F(farbe), g = F('#ffe04a'); f.k(x - 0.23, x + 0.23, y - 0.85, y, z, z + 0.2, c, S.stoff, '', 0.07); for (const s of [-1, 1]) { f.stab([x + s * 0.24, y - 0.08, z + 0.1], [x + s * 0.36, y - 0.7, z + 0.13], 0.15, c, S.stoff); f.stab([x + s * 0.325, y - 0.52, z + 0.12], [x + s * 0.338, y - 0.59, z + 0.123], 0.162, g, S.stoff); } for (const q of [-0.36, -0.7]) f.k(x - 0.235, x + 0.235, y + q, y + q + 0.07, z - 0.005, z + 0.206, g, S.stoff, 'h'); f.k(x - 0.012, x + 0.012, y - 0.8, y, z + 0.2, z + 0.207, F(farbe, 0.6), S.stoff); }

// second skin a finger behind a wall: closes the hairline gaps where rows of different windows meet
const dicht = (f, b, u, v, lo, c, st) => { f.wand(b, u, v, lo, c, st); f.wand(b, u, v, lo.map(([p, q, k, o]) => [p - 0.04, q + 0.04, k - 0.04, o + 0.04]), c, st, -0.02); };

// red gate in sections, hanging from the arch down to y; a row of glowing panes when enough of it shows
function rolltor(f, [a, b, , , o], y) {
  const h = 0.52, n = Math.max(1, Math.round((o - y) / h)), z = -0.4; f.quad([a, y, z - 0.05], [b, y, z - 0.05], [b, o, z - 0.05], [a, o, z - 0.05], F(ROT, 0.8), S.lack, [0, 0, -1]);
  for (let i = 0; i < n; i++) { const u = y + i * h, v = Math.min(o, u + h - 0.02), scheibe = n > 3 && i === 2, m = 6, w = (b - a) / m; f.k(a, b, u, v, z - 0.04, z + 0.04, F(n > 3 && i === 0 ? CREME : ROT), S.lack, 'hlro', 0); for (let j = 0; j < m; j++) { const p = a + j * w + 0.1; if (scheibe) { f.k(p, p + w - 0.2, u + 0.07, v - 0.07, z + 0.04, z + 0.06, F(CREME), S.lack, 'h', 0.015); f.k(p + 0.05, p + w - 0.25, u + 0.12, v - 0.12, z + 0.06, z + 0.065, F(WARM, 0.9), S.leucht, 'h'); } else f.k(p, p + w - 0.2, u + 0.08, v - 0.08, z + 0.04, z + 0.07, F(n > 3 && i === 0 ? CREME : ROT, 1.12), S.lack, 'h', 0.025); } }
  f.k(a, b, y - 0.1, y, z - 0.07, z + 0.09, F(NAVY), S.metall, '', 0.03); f.k((a + b) / 2 - 0.3, (a + b) / 2 + 0.3, y + 0.04, y + 0.1, z + 0.09, z + 0.13, F(GOLD), S.metall, '', 0.015);
  f.mit(M4().makeRotationZ(-Math.PI / 2).setPosition(a, 0, 0), () => f.zyl(-o - 0.1, -1.0, 0, b - a, 0.38, 0.38, 14, F(ROT, 0.9), S.lack, 'ou')); for (const x of [a + 0.06, b - 0.06]) f.k(x - 0.06, x + 0.06, 0, o, -0.5, -0.32, F(NAVY), S.metall, 'uo');
}
function gewaende(f, G) {   // banded stones left and right of a gate, bumper posts, wedge stones
  const [a, b, , s] = G; for (let i = 0, y = 0.12; y < s - 0.05; i++) { const v = Math.min(s, y + 0.66), w = i % 2 ? 0.42 : 0.64; f.k(a - w, a, y, v - 0.02, 0, 0.15, F(STEIN, i % 2 ? 0.94 : 1.03), S.stein, 'h', 0.04); f.k(b, b + w, y, v - 0.02, 0, 0.15, F(STEIN, i % 2 ? 0.94 : 1.03), S.stein, 'h', 0.04); y = v; }
  keilsteine(f, G, 13, 0.55, 0.15); for (const x of [a - 0.18, b + 0.18]) { f.zyl(x, 0.32, BORD, 0.95, 0.13, 0.13, 10, F(ROT), S.lack, 'o'); f.zyl(x, 0.32, 0.62, 0.78, 0.136, 0.136, 10, F(CREME), S.lack, ''); f.kugel(x, 0.95, 0.32, 0.13, 10, F(ROT), S.lack, 0.6); }
}
// one side of the house seen from outside, and its inner face
function seite(f, x, z, a, breit, tore, fen, aussen, hoch = DEPOT.h, kasten = []) {
  f.in(x, 0, z, a, () => {
    const lo = [...tore.map((g) => [g[0], g[1], 0, g[4]]), ...fen]; dicht(f, breit, 0, hoch, lo, F(ZIEGEL), S.ziegel);
    for (const g of tore) { bogenfeld(f, g, 0.5, F(ZIEGEL), S.ziegel); gewaende(f, g); } fen.forEach((l, i) => fenster(f, l, kasten.includes(i))); aussen();
    f.in(breit, 0, -0.5, Math.PI, () => {   // inside: glazed cream tiles, a red line, warm brick, bright windows
      const um = ([p, q, ...r]) => [breit - q, breit - p, ...r], L = lo.map(um); for (const [u, v, c, st] of [[0, 2.1, '#2f6466', S.putz], [2.1, 2.3, ROT, S.lack], [2.3, hoch, INNEN, S.ziegel]]) dicht(f, breit, u, v, L.filter((l) => l[2] < v && l[3] > u), F(c), st);
      for (const g of tore) bogenfeld(f, um(g), 0, F(INNEN), S.ziegel);
      for (const l of fen.map(um)) { { const n = Math.max(2, Math.round((l[3] - l[2]) / 1.1)), hh = (l[3] - l[2]) / n, mm = (l[0] + l[1]) / 2; for (let i = 0; i < n; i++) for (const s of [0, 1]) { const u = s ? mm : l[0], v = u + (l[1] - l[0]) / 2, y = l[2] + i * hh, k = i / (n - 1), c = F(k > 0.7 ? '#a9d2e6' : k > 0.3 ? '#dfe3d2' : '#ffd9a0', 0.6 + 0.07 * ((i + s) % 2)); f.quad([u, y, -0.1], [v, y, -0.1], [v, y + hh, -0.1], [u, y + hh, -0.1], c, S.leucht, [0, 0, 1]); f.quad([u + 0.12, y, -0.095], [u + 0.34, y, -0.095], [u + 0.7, y + hh, -0.095], [u + 0.48, y + hh, -0.095], F(k > 0.7 ? '#d6eef8' : '#fff0d0', 0.68), S.leucht, [0, 0, 1]); if (i) f.k(l[0], l[1], y - 0.04, y + 0.04, -0.1, 0, F(PETROL), S.lack, 'hlr'); } } f.laibung(l, 0.1, F(CREME), S.putz); const m = (l[0] + l[1]) / 2; f.k(m - 0.04, m + 0.04, l[2], l[3], -0.1, 0, F(PETROL), S.lack, 'hou'); f.k(l[0] - 0.1, l[1] + 0.1, l[2] - 0.12, l[2], 0, 0.2, F(CREME), S.holz, 'h', 0.03); }
    });
  });
}
const kranz = (f, x0, x1, y) => { sims(f, x0, x1, y, 0.2, 0.2); for (let x = x0 + 0.25; x < x1 - 0.2; x += 0.62) f.k(x, x + 0.3, y + 0.2, y + 0.5, 0, 0.32, F(STEIN, 0.92), S.stein, 'h', 0.04); f.k(x0 - 0.05, x1 + 0.05, y + 0.5, y + 0.72, 0, 0.5, F(STEIN, 1.05), S.stein, 'h', 0.07); };

// --- what a hundred years of use hang on a house: downpipes, cables, camera, air conditioners, fire escape, bicycles --------
const EISEN = '#23262e', ROST = '#9a5030';
function regenrohr(f, x, oben) {
  f.k(x - 0.17, x + 0.17, oben - 0.3, oben, 0, 0.3, F(PETROL, 0.9), S.metall, 'h', 0.03); f.stab([x, oben - 0.3, 0.17], [x, 0.35, 0.17], 0.13, F(PETROL), S.metall); f.stab([x, 0.4, 0.17], [x, 0.18, 0.42], 0.13, F(PETROL), S.metall);
  for (let y = 0.9; y < oben - 0.6; y += 1.7) { f.k(x - 0.1, x + 0.1, y, y + 0.07, 0, 0.25, F(EISEN), S.metall, 'h'); f.k(x - 0.075, x + 0.075, y - 0.28, y, 0.17, 0.247, F(ROST), S.stein, 'h', 0.01); }   // rust runs from the brackets
}
function kabel(f, P) { for (let i = 0; i + 1 < P.length; i++) f.stab(P[i], P[i + 1], 0.035, F(EISEN), S.lack); for (const [x, y, z] of P) f.kugel(x, y, z, 0.045, 5, F(CREME), S.lack); }
function kamera(f, x, y) { f.stab([x, y, 0], [x, y, 0.22], 0.05, F('#c9d0d4'), S.metall); f.k(x - 0.08, x + 0.08, y - 0.06, y + 0.07, 0.18, 0.46, F('#e4e0d4'), S.lack, '', 0.04); f.k(x - 0.05, x + 0.05, y - 0.04, y + 0.04, 0.46, 0.5, F(EISEN), S.glas, 'h'); f.kugel(x + 0.05, y + 0.04, 0.47, 0.015, 5, F('#ff3b28'), S.leucht); }
function klimaanlage(f, x, y) {   // window unit on its brackets, a drip stain below
  f.k(x - 0.42, x + 0.42, y, y + 0.5, 0, 0.46, F('#c9c5b8'), S.metall, '', 0.04); for (let u = y + 0.08; u < y + 0.44; u += 0.07) f.k(x - 0.34, x + 0.34, u, u + 0.028, 0.46, 0.47, F('#6d7178'), S.metall, 'h'); for (const s of [-0.3, 0.3]) f.stab([x + s, y - 0.3, 0.02], [x + s, y, 0.38], 0.035, F(EISEN), S.metall); f.k(x + 0.16, x + 0.25, y - 0.75, y - 0.22, 0, 0.012, F('#7d3a30'), S.ziegel, 'h');
}
function feuerleiter(f, x0, x1) {   // black iron: two landings, a stair between them, the drop ladder hauled up
  const c = F(EISEN), Z = 0.95, E = [3.25, 6.15];
  for (const y of E) { for (let z = 0.08; z < Z; z += 0.17) f.k(x0, x1, y - 0.05, y, z, z + 0.08, c, S.metall, '', 0); f.k(x0, x1, y - 0.14, y - 0.05, Z - 0.08, Z, c, S.metall); for (const x of [x0 + 0.15, x1 - 0.15]) f.stab([x, y - 0.75, 0.02], [x, y - 0.08, Z - 0.1], 0.06, c, S.metall);
    f.k(x0, x1, y + 0.95, y + 1.01, Z - 0.05, Z, c, S.metall); for (let x = x0; x <= x1; x += (x1 - x0) / 14) f.stab([x, y, Z - 0.025], [x, y + 0.98, Z - 0.025], 0.028, c, S.metall); for (const x of [x0, x1]) { f.stab([x, y + 0.98, 0], [x, y + 0.98, Z], 0.045, c, S.metall); f.stab([x, y, 0.02], [x, y + 0.98, 0.02], 0.03, c, S.metall); } }
  for (const z of [0.25, 0.7]) f.stab([x0 + 0.5, E[0], z], [x1 - 0.7, E[1], z], 0.07, c, S.metall); for (let i = 1; i < 11; i++) { const x = x0 + 0.5 + (x1 - x0 - 1.2) * i / 11, y = E[0] + (E[1] - E[0]) * i / 11; f.k(x - 0.12, x + 0.12, y - 0.02, y + 0.02, 0.22, 0.73, c, S.metall, '', 0); }
  for (const x of [x1 - 0.65, x1 - 0.2]) f.stab([x, 2.3, Z + 0.04], [x, E[0] + 0.9, Z + 0.04], 0.045, c, S.metall); for (let y = 2.4; y < E[0] + 0.8; y += 0.28) f.stab([x1 - 0.65, y, Z + 0.04], [x1 - 0.2, y, Z + 0.04], 0.03, c, S.metall);
}
function fahrrad(f, x, farbe, neig) {   // leaning on the wall
  const R = 0.34, c = F(farbe), z = 0.3, ring = (m) => { const P = (i) => [m + Math.cos(i / 16 * 6.2832) * R, BORD + R + Math.sin(i / 16 * 6.2832) * R, z - neig * Math.sin(i / 16 * 6.2832) * R]; for (let i = 0; i < 16; i++) f.stab(P(i), P(i + 1), 0.045, F('#1c1c22'), S.stoff); for (let i = 0; i < 16; i += 2) f.stab([m, BORD + R, z], P(i), 0.008, F('#c9d0d4'), S.metall); };
  ring(x - 0.55); ring(x + 0.55);
  const H = [x - 0.55, BORD + R, z], T = [x - 0.08, BORD + 0.3, z], S1 = [x - 0.22, BORD + 0.82, z - 0.1], L = [x + 0.36, BORD + 0.84, z - 0.1], V = [x + 0.55, BORD + R, z];
  for (const [a, b] of [[H, T], [H, S1], [T, S1], [T, L], [S1, L], [L, V]]) f.stab(a, b, 0.04, c, S.lack); f.k(x - 0.34, x - 0.1, BORD + 0.84, BORD + 0.9, z - 0.17, z - 0.05, F('#3a241c'), S.stoff, '', 0.025); f.stab(L, [x + 0.34, BORD + 1.0, z - 0.14], 0.035, F('#c9d0d4'), S.metall); f.stab([x + 0.34, BORD + 1.0, z - 0.14], [x + 0.46, BORD + 0.98, z + 0.08], 0.035, F(EISEN), S.lack);
}
function alltag(f) {   // the west wall: local x runs south, +z points out
  for (const x of [0.22, 27.75]) regenrohr(f, x, DEPOT.h - 0.65);
  for (const x of [5.3, 7.8, 24.6]) klimaanlage(f, x, 3.32);
  feuerleiter(f, 17.4, 22.1);
  fahrrad(f, 23.9, '#2f7f9a', 0.14); fahrrad(f, 25.5, '#e8b13a', 0.2);
  f.k(8.7, 9.4, 2.55, 3.15, 0, 0.16, F('#8f979a'), S.metall, '', 0.03); kabel(f, [[9.05, 3.15, 0.08], [9.05, 5.9, 0.24], [9.3, 8.6, 0.06]]); kabel(f, [[9.3, 8.6, 0.06], [16, 8.45, 0.1], [22.7, 8.62, 0.22], [27.6, 8.7, 0.22]]);
}

// --- the plaza side -------------------------------------------------------------------------------------------------
function platzseite(f, tore, schilder, tafeln) {
  const M = 13, h = DEPOT.h; f.k(0, 3.36, 0, 0.9, 0, 0.1, F(STEIN, 0.9), S.stein, 'hu', 0.04); f.k(10.14, 15.86, 0, 0.9, 0, 0.1, F(STEIN, 0.9), S.stein, 'hu', 0.04);
  for (const y of [2.3, 3.7]) for (const [a, b] of [[0, 1.05], [2.75, 3.36], [10.14, 15.86]]) sims(f, a, b, y, 0.28, 0.07); sims(f, 0, 22.6, 5.98, 0.26, 0.2); for (const [a, b] of [[0, 0.5], [3.3, 4.2], [21.8, 22.6]]) { f.k(a, b, 6.24, 8.85, 0, 0.14, F(ZIEGEL, 1.05), S.ziegel, 'h', 0.03); for (const y of [6.9, 7.8]) sims(f, a, b, y, 0.26, 0.19); }
  kranz(f, 0, 9.2, h - 0.65); kranz(f, 16.8, 22.6, h - 0.65);
  // middle bay runs up into a stepped gable
  const st = [[9.3, 6.24, 10.5], [10.35, 10.5, 11.45], [11.4, 11.45, 12.3]]; for (const [a, u, v] of st) { f.k(a, 26 - a, u, v, -0.4, 0.26, F(ZIEGEL), S.ziegel, 'u', 0); for (const s of [0, 1]) { const p = s ? 26 - a - 0.95 : a - 0.1; f.k(p, p + 1.05, v, v + 0.2, -0.5, 0.38, F(STEIN, 1.06), S.stein, '', 0.06); f.kugel(p + 0.52, v + 0.38, -0.06, 0.2, 12, F(STEIN), S.stein); } }
  f.k(11.3, 14.7, 12.3, 12.52, -0.5, 0.4, F(STEIN, 1.06), S.stein, '', 0.06); for (const [a, b, y] of [[9.3, 10.9, 8.1], [15.1, 16.7, 8.1], [9.3, 11, 9.5], [15, 16.7, 9.5]]) f.k(a, b, y, y + 0.3, 0.26, 0.32, F(STEIN), S.stein, 'h', 0.03);
  f.in(M, 12.5, -0.05, -Math.PI / 2, () => { f.k(-0.4, 0.4, 0, 0.18, -0.4, 0.4, F(STEIN), S.stein, 'u', 0.05); }); helm(f, M, 12.95, 0, -Math.PI / 2, GOLD, 3);
  // name board and the nine: round stone with eleven bosses like the subway sign across the plaza
  f.k(9.05, 16.95, 6.28, 7.42, 0.2, 0.42, F(STEIN, 1.02), S.stein, 'h', 0.07); f.k(9.28, 16.72, 6.4, 7.3, 0.42, 0.45, F(GOLD), S.metall, 'h', 0.015); schilder.push({ name: 'depot', m: f.m.clone(), x: M, y: 6.85, z: 0.462, b: 7.28, h: 0.8, neig: 0 });
  const y9 = 9.32; f.mit(liegend(M, y9, 0.2), () => { f.zyl(0, 0, 0, 0.22, 1.72, 1.66, 40, F(STEIN, 1.03), S.stein, 'ou'); f.zyl(0, 0, 0.22, 0.28, 1.4, 1.38, 40, F(GOLD), S.metall, 'ou'); f.zyl(0, 0, 0.28, 0.3, 1.31, 1.31, 40, F(ROT), S.lack, 'ou'); }); const ab = f.i.length; neun(f, M, y9, 1.08, 0.48, 0.66, F(CREME, 1.05), S.stein); (f.halte ||= []).push([ab, f.i.length]);   // never thinned out: the house is known by its nine for (let i = 0; i < 11; i++) { const a = i / 11 * 6.2832 + 1.57; f.kugel(M + Math.cos(a) * 1.54, y9 + Math.sin(a) * 1.54, 0.42, 0.085, 8, F(GOLD), S.metall); }
  for (const [g, y] of [[tore[0], 2.7], [tore[1], 4.62]]) rolltor(f, g, y);
  for (const g of tore) for (const x of [g[0] - 0.42, g[1] + 0.42]) alarm(f, x, 5.1); wandlampe(f, 3.05, 4.75);
  // red steel guards on the gate jambs, rubbed bare where hoses, shoulders and bumpers pass
  for (const [a, b, , s] of tore) for (const [x, r] of [[a, 1], [b, -1]]) { const p = Math.min(x, x + r * 0.09), q = Math.max(x, x + r * 0.09); f.k(p, q, BORD, s, -0.06, 0.18, F(ROT, 0.9), S.lack, 'u', 0.02); for (const [u, h] of [[0.5, 0.16], [0.95, 0.07], [1.35, 0.22]]) f.k(p + 0.015, q - 0.015, u, u + h, 0.18, 0.186, F('#a9aeb2'), S.metall, 'h'); for (let u = 0.35; u < s - 0.2; u += 0.5) f.kugel((p + q) / 2, u, 0.19, 0.02, 5, F('#5a2420'), S.metall); }
  for (const x of [0.28, 22.42]) regenrohr(f, x, DEPOT.h - 0.65);
  kamera(f, 16.2, 4.35);
  kabel(f, [[0.4, 5.9, 0.24], [4.4, 5.82, 0.24], [9, 5.92, 0.24], [17, 5.8, 0.24], [22.3, 5.9, 0.24]]);
  tafel(tafeln, f, 'w_alt', M, 5.62, 0.27, 5.4, 0.56);
  // small red door between the gates, with a fan light
  f.k(12.2, 13.8, 0.1, 3.0, 0, 0.17, F(STEIN), S.stein, 'h', 0.05); f.k(12.1, 13.9, 3.0, 3.24, 0, 0.32, F(STEIN, 1.08), S.stein, 'h', 0.06); f.k(12.42, 13.58, 0.15, 2.4, 0.17, 0.2, F(ROT), S.lack, 'h'); for (const [a, b, c, d] of [[12.54, 12.94, 0.3, 1.1], [13.06, 13.46, 0.3, 1.1]]) f.k(a, b, c, d, 0.2, 0.225, F(ROT, 1.2), S.lack, 'h', 0.02); f.k(12.54, 13.46, 1.28, 2.24, 0.2, 0.22, F(CREME), S.lack, 'h', 0.02); f.k(12.62, 13.38, 1.36, 2.16, 0.22, 0.225, F(WARM, 0.85), S.leucht, 'h'); f.k(12.98, 13.02, 1.36, 2.16, 0.225, 0.24, F(CREME), S.lack, 'h'); f.k(12.42, 13.58, 2.5, 2.88, 0.17, 0.18, F(WARM, 0.85), S.leucht, 'h'); for (const x of [12.7, 13, 13.3]) f.stab([13, 2.48, 0.19], [13 + (x - 13) * 1.7, 2.9, 0.19], 0.03, F(ROT), S.lack); f.kugel(13.5, 1.2, 0.26, 0.05, 8, F(GOLD), S.metall); f.k(12.1, 13.9, 0.1, 0.24, 0, 0.42, F(STEIN, 0.95), S.stein, 'h', 0.03); f.k(12.45, 13.55, 0.24, 0.26, 0.18, 0.4, F('#6a3a2a'), S.stoff);
  // bench under the children's picture
  f.in(11.15, BORD, 0.26, 0, () => { for (const x of [-0.72, 0.72]) f.k(x - 0.05, x + 0.05, 0, 0.44, -0.14, 0.2, F(NAVY), S.metall, 'u', 0.02); for (let i = 0; i < 3; i++) f.k(-0.88, 0.88, 0.44, 0.5, -0.15 + i * 0.125, -0.04 + i * 0.125, F('#b5703a', 1 + i * 0.05), S.holz, '', 0.015); f.zyl(0.62, 0.02, 0.5, 0.62, 0.05, 0.06, 10, F(CREME), S.lack, 'o'); f.zyl(0.62, 0.02, 0.615, 0.622, 0.045, 0.045, 8, F('#4a2a1c'), S.stoff); helm(f, -0.55, 0.52, 0.02, -1.1, '#2a2733', 0.95); });
  f.in(11.13, 1.62, 0.1, 0, () => kinderbild(f));
  // hooks with two helmets, coats and boots, and the brass bell
  f.k(14.2, 15.9, 1.86, 2.02, 0.05, 0.11, F('#8a5236'), S.holz, 'h', 0.02); for (const [x, c, j] of [[14.6, ROT, '#d9a862'], [15.45, '#e9b13a', '#2f3350']]) { f.stab([x, 1.94, 0.1], [x, 1.97, 0.3], 0.04, F(GOLD), S.metall); jacke(f, x, 1.8, 0.1, j); helm(f, x, 2.02, 0.28, -Math.PI / 2, c, 1.15); f.in(x, BORD, 0.24, 0, () => stiefel(f, 0, 0)); }
  f.stab([14.25, 3.35, 0.02], [14.25, 3.35, 0.4], 0.06, F(NAVY), S.metall); f.stab([14.25, 3.0, 0.02], [14.25, 3.32, 0.34], 0.04, F(NAVY), S.metall); glocke(f, 14.25, 2.86, 0.36, 0.23); f.stab([14.25, 2.84, 0.36], [14.25, 2.5, 0.36], 0.025, F(CREME), S.stoff);
}
const BUCHSTABEN = { T: [[[0, 1], [0.8, 1]], [[0.4, 1], [0.42, 0]]], H: [[[0, 1], [0.03, 0]], [[0.7, 1.02], [0.68, 0]], [[0, 0.5], [0.7, 0.52]]], A: [[[0, 0], [0.38, 1], [0.76, 0]], [[0.16, 0.36], [0.62, 0.38]]], N: [[[0, 0], [0.04, 1], [0.66, 0.04], [0.68, 1]]], K: [[[0, 0], [0.02, 1]], [[0.65, 1], [0.04, 0.45], [0.68, 0]]], Y: [[[0, 1], [0.36, 0.5], [0.72, 1]], [[0.36, 0.5], [0.34, 0]]], O: [[[0.38, 1], [0.06, 0.78], [0.02, 0.3], [0.36, 0], [0.7, 0.24], [0.72, 0.74], [0.38, 1]]], U: [[[0, 1], [0.03, 0.26], [0.34, 0], [0.66, 0.24], [0.68, 1]]] };
function kinderbild(f) {   // crayon on paper: sun, fire engine, a firefighter and two children
  const z = 0.02, st = (P, w, c) => strich(f, P, w, z, z + 0.006, F(c), S.stoff), W = ['#d6322c', '#2f7fc0', '#f08a1c', '#3f9d58', '#8f3fa0', '#d6322c', '#2f7fc0', '#3f9d58'];
  f.mit(M4().makeRotationZ(0.035), () => { f.k(-0.78, 0.78, 0, 1.06, 0, z, F('#fff6e2'), S.stoff, 'h'); [['THANK', -0.68, 0.72], ['YOU', -0.68, 0.4]].forEach(([t, x, y], q) => [...t].forEach((b, i) => { for (const P of BUCHSTABEN[b]) st(P.map(([u, v]) => [x + i * 0.275 + u * 0.24, y + v * 0.23 + (i % 2) * 0.03]), 0.042, W[(i + q * 5) % 8]); }));
    f.mit(liegend(0.48, 0.56, 0.02), () => f.zyl(0, 0, 0, 0.007, 0.1, 0.1, 12, F('#ffc42e'), S.stoff)); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; st([[0.48 + Math.cos(a) * 0.13, 0.56 + Math.sin(a) * 0.13], [0.48 + Math.cos(a) * 0.19, 0.56 + Math.sin(a) * 0.19]], 0.025, '#ffc42e'); }
    st([[-0.62, 0.2], [-0.1, 0.2]], 0.18, '#d6322c'); st([[-0.1, 0.17], [0.06, 0.17]], 0.12, '#d6322c'); st([[-0.6, 0.33], [-0.06, 0.35]], 0.03, '#8a8f98'); for (const x of [-0.48, -0.08]) f.mit(liegend(x, 0.1, 0.02), () => f.zyl(0, 0, 0, 0.009, 0.06, 0.06, 10, F('#2a2733'), S.stoff)); st([[-0.74, 0.04], [0.74, 0.05]], 0.03, '#3f9d58');
    for (const [x, h, c] of [[0.24, 0.3, '#f08a1c'], [0.42, 0.2, '#2f7fc0'], [0.58, 0.18, '#8f3fa0']]) { st([[x, 0.06], [x, h]], 0.045, c); st([[x - 0.07, h * 0.8], [x + 0.07, h * 0.86]], 0.02, c); f.mit(liegend(x, h + 0.035, 0.02), () => f.zyl(0, 0, 0, 0.008, 0.04, 0.04, 9, F('#f0b98c'), S.stoff)); } });
  for (const x of [-0.7, 0.7]) f.k(x - 0.07, x + 0.07, 1.0, 1.06, 0.02, 0.03, F('#8fd0e0'), S.stoff);
}

// --- hose tower at the corner: hoses drying in a tall niche, bell under a copper roof, flag ----------------------------
function turm(f) {
  const x0 = DEPOT.x0 - 0.2, z0 = DEPOT.z0 - 0.2, b = 3.6, x1 = x0 + b, z1 = z0 + b, Y = 13, O = 15.1, dach = DEPOT.h + 0.6;
  f.quad([x1, 0, z0], [x1, 0, z0 + 0.2], [x1, dach, z0 + 0.2], [x1, dach, z0], F(ZIEGEL), S.ziegel, [1, 0, 0]); f.quad([x0, 0, z1], [x0 + 0.2, 0, z1], [x0 + 0.2, dach, z1], [x0, dach, z1], F(ZIEGEL), S.ziegel, [0, 0, 1]);
  [[x1, z0, Math.PI, 0], [x0, z0, -Math.PI / 2, 0], [x0, z1, 0, dach], [x1, z1, Math.PI / 2, dach]].forEach(([x, z, a, u], i) => f.in(x, 0, z, a, () => {
    const nische = i < 2 ? [[1.0, 2.6, 4.5, 8.9]] : [], luke = [1.25, 2.35, 10.9, 12.3], B = [0.7, 2.9, Y, Y + 1.1, Y + 1.85];
    f.wand(b, u, Y, [...nische, luke], F(ZIEGEL), S.ziegel); f.wand(b, Y, O, [[B[0], B[1], B[2], B[4]]], F(ZIEGEL), S.ziegel); bogenfeld(f, B, 0.45, F(ZIEGEL), S.ziegel); keilsteine(f, B, 9, 0.28, 0.1); f.in(b, 0, -0.45, Math.PI, () => { f.wand(b, Y, O, [[B[0], B[1], B[2], B[4]]], F(ZIEGEL, 0.8), S.ziegel); bogenfeld(f, B, 0, F(ZIEGEL, 0.8), S.ziegel); });
    f.laibung(luke, 0.25, F(STEIN), S.stein); f.quad([luke[0], luke[2], -0.25], [luke[1], luke[2], -0.25], [luke[1], luke[3], -0.25], [luke[0], luke[3], -0.25], F('#1c2738'), S.lack, [0, 0, 1]); for (let y = luke[2] + 0.1; y < luke[3] - 0.1; y += 0.2) f.quad([luke[0], y, -0.05], [luke[1], y, -0.05], [luke[1], y + 0.15, -0.22], [luke[0], y + 0.15, -0.22], F(PETROL, 1.2), S.lack, [0, 0.5, 1]); sims(f, luke[0] - 0.2, luke[1] + 0.2, luke[3], 0.34, 0.14); sims(f, luke[0] - 0.12, luke[1] + 0.12, luke[2] - 0.16, 0.16, 0.18, 0.95);
    for (const n of nische) {
      f.laibung(n, 0.45, F(STEIN, 0.85), S.stein); f.quad([n[0], n[2], -0.45], [n[1], n[2], -0.45], [n[1], n[3], -0.45], [n[0], n[3], -0.45], F('#5a2f38'), S.ziegel, [0, 0, 1]); f.stab([n[0], n[3] - 0.3, -0.2], [n[1], n[3] - 0.3, -0.2], 0.08, F(NAVY), S.metall); sims(f, n[0] - 0.24, n[1] + 0.24, n[3], 0.42, 0.18); f.k(1.62, 1.98, n[3] - 0.05, n[3] + 0.55, 0, 0.28, F(STEIN, 1.1), S.stein, 'h', 0.05); sims(f, n[0] - 0.18, n[1] + 0.18, n[2] - 0.24, 0.24, 0.3, 0.95);
      ['#f4e6c8', '#e8b13a', '#f4e6c8', '#d6432e'].forEach((c, k) => { const x = n[0] + 0.27 + k * 0.36, L = [0.35, 1.1, 0.7, 1.5][k]; for (const s of [-0.075, 0.075]) { f.k(x + s - 0.055, x + s + 0.055, n[2] + L, n[3] - 0.22, -0.28, -0.12, F(c, s > 0 ? 1.05 : 0.9), S.stoff, 'h', 0.03); f.k(x + s - 0.06, x + s + 0.06, n[2] + L - 0.16, n[2] + L, -0.28, -0.12, F(GOLD), S.metall, 'h', 0.02); } });
    }
    if (!u) { f.k(-0.0, b, 0, 0.9, 0, 0.1, F(STEIN, 0.9), S.stein, 'hu', 0.04); for (const y of [2.55, 3.75]) sims(f, 0, b, y, 0.28, 0.07); for (const y of [5.5, 6.7, 7.9]) for (const [p, q] of [[0, 0.98], [2.62, b]]) sims(f, p, q, y, 0.28, 0.07); }
    for (const [p, q] of [[0, 1.05], [2.55, b]]) sims(f, p, q, 11.5, 0.28, 0.07); f.k(-0.12, b + 0.12, 9.75, 10.05, -0.1, 0.16, F(STEIN), S.stein, 'h', 0.06); f.k(-0.16, b + 0.16, Y - 0.34, Y, -0.45, 0.2, F(STEIN, 1.04), S.stein, '', 0.06); f.k(-0.3, b + 0.3, O, O + 0.26, -0.6, 0.34, F(STEIN, 1.06), S.stein, '', 0.07); for (let x = 0.1; x < b - 0.2; x += 0.52) f.k(x, x + 0.26, O - 0.24, O, 0, 0.2, F(STEIN, 0.92), S.stein, 'h', 0.03);
    for (let x = B[0] + 0.12; x < B[1]; x += 0.22) f.k(x - 0.02, x + 0.02, Y, Y + 0.55, -0.12, -0.08, F(PETROL), S.lack, 'uo'); f.k(B[0], B[1], Y + 0.55, Y + 0.62, -0.14, -0.06, F(PETROL, 1.2), S.lack);
    // copper roof, a little swept out
    const p = (k, y) => [[b / 2 - k, y, k - b / 2], [b / 2 + k, y, k - b / 2]], R = [p(2.12, O + 0.26), p(1.45, O + 0.75), p(0.75, O + 1.6), p(0.1, O + 2.5)]; for (let k = 0; k < 3; k++) { f.quad(R[k][0], R[k][1], R[k + 1][1], R[k + 1][0], F('#2f9a8a', 0.9 + k * 0.1), S.lack, [0, 0.6, 1]); f.stab(R[k][0], R[k + 1][0], 0.12, F('#57bda6'), S.lack); }
  }));
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; f.quad([x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1], F(STEIN, 0.7), S.stein, [0, 1, 0]); f.quad([x0, O, z0], [x1, O, z0], [x1, O, z1], [x0, O, z1], F('#8a5236'), S.holz, [0, -1, 0]); f.k(x0 + 0.2, x1 - 0.2, O - 0.3, O - 0.1, mz - 0.1, mz + 0.1, F('#7a4a30'), S.holz, '', 0.03); glocke(f, mx, Y + 0.72, mz, 0.72); f.kugel(mx, O - 0.22, mz + 0.9, 0.14, 10, F(WARM), S.leucht);
  const T = O + 2.45; f.kugel(mx, T, mz, 0.2, 12, F(GOLD), S.metall); f.stab([mx, T, mz], [mx, T + 2.3, mz], 0.07, F(CREME), S.metall); f.kugel(mx, T + 2.35, mz, 0.1, 10, F(GOLD), S.metall);
  f.in(mx, T + 1.62, mz, -0.35, () => { const w = (u) => Math.sin(u * 5.2) * 0.16 * u, G = (d) => [0, 0.34, 0.66, 1].map((v) => Array.from({ length: 13 }, (_, j) => { const u = j / 12; return [u * 2.1, 0.62 - v * 1.15 - u * 0.12, w(u) + d]; })); for (const s of [1, -1]) f.haut(G(s * 0.004), (i) => F(i === 0 || i === 3 ? '#c22f28' : '#e0483a'), S.tuch, s); for (const q of [0, Math.PI]) f.in(0.95, -0.03, 0.05, q, () => neun(f, 0, 0, 0.42, 0, q ? 0.13 : 0.06, F(CREME), S.stoff)); });
}

// --- roof: parapet, terrace with table, plants and lights ---------------------------------------------------------------
function dachterrasse(f) {
  const D = DEPOT, y = D.h + 0.6, r = lcg(9); f.quad([D.x0, y, D.z0], [D.x1, y, D.z0], [D.x1, y, D.z1], [D.x0, y, D.z1], F('#6a6072'), S.dach, [0, 1, 0]);
  const brust = (x0, x1, z0, z1, h) => { f.k(x0, x1, D.h, y + h, z0, z1, F(ZIEGEL, 1.03), S.ziegel, 'u'); f.k(x0 - 0.08, x1 + 0.08, y + h, y + h + 0.16, z0 - 0.08, z1 + 0.08, F(STEIN, 1.05), S.stein, '', 0.05); };
  brust(33.4, 39.4, D.z0, D.z0 + 0.35, 0.75); brust(46.6, D.x1, D.z0, D.z0 + 0.35, 0.22); brust(D.x0, D.x0 + 0.35, 47.4, D.z1, 0.75); brust(D.x1 - 0.35, D.x1, D.z0 + 0.35, D.z1, 0.22); brust(D.x0 + 0.35, D.x1 - 0.35, D.z1 - 0.35, D.z1, 0.75);
  const gitter = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); f.in(a[0], y + 0.36, a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]), () => { f.k(0, l, 0.78, 0.86, -0.05, 0.05, F(PETROL, 1.5), S.lack, '', 0.02); f.k(0, l, 0.08, 0.13, -0.03, 0.03, F(PETROL), S.lack); for (let x = 0.1; x < l; x += 0.24) f.k(x - 0.02, x + 0.02, 0.08, 0.8, -0.02, 0.02, F(PETROL), S.lack, 'uo'); for (let x = 0; x <= l + 0.01; x += l / Math.round(l / 2.3)) { f.k(x - 0.06, x + 0.06, 0, 0.95, -0.06, 0.06, F(PETROL, 1.2), S.lack, 'u', 0.02); f.kugel(x, 0.99, 0, 0.08, 8, F(GOLD), S.metall); } }); }; gitter([46.7, D.z0 + 0.17], [D.x1 - 0.17, D.z0 + 0.17]); gitter([D.x1 - 0.17, D.z0 + 0.17], [D.x1 - 0.17, D.z0 + 10]);
  for (let i = 0; i < 9; i++) f.k(46.6, 55.4, y, y + 0.06, 45 + i * 0.75, 45.7 + i * 0.75, F('#b5794a', 0.9 + (i % 3) * 0.08), S.holz, 'u');
  f.in(50.6, y + 0.06, 47.9, 0.2, () => { f.k(-1.1, 1.1, 0.7, 0.78, -0.45, 0.45, F('#c98a52'), S.holz, '', 0.03); for (const x of [-0.9, 0.9]) f.k(x - 0.05, x + 0.05, 0, 0.7, -0.35, 0.35, F(NAVY), S.lack); for (const s of [-1, 1]) f.k(-1.0, 1.0, 0.4, 0.46, s * 0.8 - 0.16, s * 0.8 + 0.16, F('#c98a52'), S.holz, '', 0.02); for (const x of [-0.6, 0.1, 0.7]) f.zyl(x, x * 0.3, 0.78, 0.9, 0.05, 0.06, 8, F(x > 0.5 ? ROT : CREME), S.lack); f.zyl(0, 0, 0.78, 3.0, 0.03, 0.03, 6, F(CREME), S.metall); for (let i = 0; i < 10; i++) { const p = (k) => [Math.cos(k / 10 * 6.283) * 1.8, 2.5, Math.sin(k / 10 * 6.283) * 1.8], c = F(i % 2 ? CREME : '#e8b13a'); f.dreieck([0, 3.05, 0], p(i), p(i + 1), c, S.stoff, [0, 1, 0]); f.dreieck([0, 3.02, 0], p(i), p(i + 1), c, S.stoff, [0, -1, 0]); } });
  for (const [x, z, h] of [[47.2, 45, 1], [48.6, 44.95, 0.7], [53.1, 44.95, 0.8], [55, 45.1, 1.1], [55, 47.8, 0.8], [55, 50.4, 1], [38.4, 45.1, 0.9], [35.2, 45.1, 0.7]]) { f.zyl(x, z, y, y + 0.55, 0.26, 0.36, 12, F('#cc7a5a'), S.stein, 'o'); blatt(f, x, y + 0.6 + h * 0.4, z, 0.62 * h, 60, r); f.stab([x, y + 0.4, z], [x, y + 0.8, z], 0.06, F('#6a4638'), S.rinde); }
  const P = [[47, 45.2], [55.3, 45.2], [55.3, 51.4], [47, 51.4]]; for (const [x, z] of P) f.stab([x, y, z], [x, y + 3.1, z], 0.09, F('#8a5236'), S.holz); for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]]) { let v = null; for (let i = 0; i <= 12; i++) { const u = i / 12, p = [P[a][0] + (P[b][0] - P[a][0]) * u, y + 3.05 - Math.sin(u * 3.1416) * 0.5, P[a][1] + (P[b][1] - P[a][1]) * u]; if (v) f.stab(v, p, 0.025, F(NAVY), S.metall); v = p; if (i % 12) f.kugel(p[0], p[1] - 0.11, p[2], 0.085, 7, F('#ffd890'), S.leucht); } }
  f.k(37, 40, y, y + 2.4, 55, 58, F(ZIEGEL), S.ziegel, 'u'); f.k(36.8, 40.2, y + 2.4, y + 2.6, 54.8, 58.2, F(STEIN), S.stein, '', 0.05); f.k(38, 39, y, y + 2.05, 54.93, 55, F(ROT), S.lack, 'v', 0.02); for (const [x, z] of [[44, 60], [50, 64]]) { f.k(x - 1.6, x + 1.6, y, y + 0.5, z - 1, z + 1, F(STEIN, 0.8), S.stein, 'u'); f.quad([x - 1.5, y + 0.52, z - 0.95], [x + 1.5, y + 0.52, z - 0.95], [x + 1.5, y + 1.1, z + 0.95], [x - 1.5, y + 1.1, z + 0.95], F('#4f7f98'), S.glas, [0, 1, 0]); }
}

// --- where the rift touches the house: brick turned violet, one brick has come loose and hangs in the air -------------------
function rissfleck(f, x, y, R, saat, st, farbe, flach = false) { const r = lcg(saat), W = Array.from({ length: 14 }, () => 0.75 + r() * 0.5), z = [farbe, RISS].map((c) => F(c)); [1, 0.78, 0.56, 0.34].forEach((k, j) => { const m = 0.14 + j * 0.13, c = z[0].map((q, i) => q + (z[1][i] * 0.75 - q) * m), p = (i) => { const a = i / 14 * 6.2832, e = R * k * W[i % 14], u = x + Math.cos(a) * e, v = y + Math.sin(a) * e * 0.8; return flach ? [u, 0.004 + j * 0.003, v] : [u, v, 0.006 + j * 0.004]; }, q = flach ? [x, 0.004 + j * 0.003, y] : [x, y, 0.006 + j * 0.004]; for (let i = 0; i < 14; i++) f.dreieck(q, p(i), p(i + 1), c, st, flach ? [0, 1, 0] : [0, 0, 1]); }); }

export function baueWache(zelle, schilder, bilder, tafeln, nachRiss, nachBilder) {
  const D = DEPOT, f = zelle(40, 50), w = D.x1 - D.x0, t = D.z1 - D.z0, o = D.torH, tor = (a, b) => [a, b, 0, o - 1.1, o], N = D.tore.map(([p, q]) => tor(D.x1 - q, D.x1 - p)).reverse();
  const hoch = (x, u = 3.3) => [x - 0.85, x + 0.85, u, 8.0], sock = (tore, b) => { let x = 0; for (const g of [...tore, [b + 0.66, 0]]) { if (g[0] - 0.66 > x) { f.k(x, g[0] - 0.66, 0, 0.9, 0, 0.1, F(STEIN, 0.9), S.stein, 'hu', 0.04); } x = g[1] + 0.66; } }, rest = (b, P, tore) => { sock(tore, b); kranz(f, 0, b, D.h - 0.65); for (const x of P) { f.k(x - 0.4, x + 0.4, 0.9, D.h - 0.65, 0, 0.16, F(ZIEGEL, 1.05), S.ziegel, 'h', 0.03); for (const y of [2.85, 5.1, 7.3]) sims(f, x - 0.4, x + 0.4, y, 0.28, 0.21); } };
  N.sort((a, b) => a[0] - b[0]);
  seite(f, D.x1, D.z0, Math.PI, w, N, [[1.2, 2.6, 1.5, 4.7], ...[5, 6.75, 8.4, 17.6, 19.25, 21].map((x) => [x - 0.55, x + 0.55, 6.75, 8.3]), [1.35, 2.45, 6.75, 8.3]], () => platzseite(f, N, schilder, tafeln), D.h, [0, 2, 5]);
  const Wt = [tor(D.westtor[0] - D.z0, D.westtor[1] - D.z0)]; seite(f, D.x0, D.z0, -Math.PI / 2, t, Wt, [hoch(5.3), hoch(7.8), hoch(11.6, 6.6), hoch(14.4, 6.6), hoch(18.5), hoch(20.9), hoch(24.6)], () => { rest(t, [9.05, 16.95 + 5.75, 27.6], Wt); rolltor(f, Wt[0], 4.62); alltag(f); for (const x of [9.6, 16.4]) alarm(f, x, 5.1); wandlampe(f, 16.95, 3.6); });
  const Su = [[SUEDTOR[0] - D.x0, SUEDTOR[1] - D.x0, 0, SUEDTOR[2], SUEDTOR[3]]]; seite(f, D.x0, D.z1, 0, w, Su, [3, 13, 18, 23].map((x) => hoch(x, 5.4)), () => rest(w, [0.4, 5.5, 9.6, 16.4, 20.5, 25.6], Su));   // door to the Transit Depot
  seite(f, D.x1, D.z1, Math.PI / 2, t, [], [3, 8, 14, 20, 25].map((x) => hoch(x)), () => rest(t, [0.4, 5.5, 11, 17, 22.5, 27.6], []));
  turm(f); dachterrasse(f);
  // loose brick beside the gate, stains on wall and pavement: only after the rift (brooklyn.js shows nachRiss)
  nachRiss.in(33.4, 0, D.z0 - 0.2, Math.PI, () => { const f = nachRiss; rissfleck(f, 1.9, 3.32, 0.62, 5, S.ziegel, ZIEGEL); f.k(1.62, 2.14, 3.24, 3.43, 0.02, 0.03, F(RISS, 0.9), S.leucht); f.mit(M4().makeRotationFromEuler(new THREE.Euler(0.35, 0.5, 0.3)).setPosition(2.0, 3.2, 0.75), () => { f.k(-0.26, 0.26, -0.095, 0.095, -0.13, 0.13, F('#d8694e'), S.putz, '', 0.02); f.k(-0.27, -0.255, -0.07, 0.07, -0.1, 0.1, F(RISS), S.leucht); }); for (const [x, y, z] of [[1.7, 3.55, 0.4], [2.3, 3.0, 0.45], [1.85, 2.95, 0.6]]) f.kugel(x, y, z, 0.035, 5, F('#c98aff'), S.leucht); });
  nachRiss.in(31.5, BORD, D.z0 - 1.1, 0, () => rissfleck(nachRiss, 0, 0, 0.9, 8, S.putz, '#c9ad98', true));
  wacheInnen(f, schilder, bilder, tafeln, nachRiss, nachBilder);
}
