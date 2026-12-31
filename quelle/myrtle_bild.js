// The picture of Myrtle Apartment (data: wohnung.js): the top storey on its roof with real windows onto the street, the rooms, the
// closed and the open casements, what each hero leaves there, and outside the fire escape, the street door and the sale board.
// Frame: x along the front, z < 0 inwards, y 0 = floor of the room. Its light is painted by raumlicht.js.
import * as THREE from 'three';
import { Form, S, F, lcg } from './brooklynform.js';
import { bauStoff } from './brooklynstoff.js';
import { schrift } from './schrift.js';
import { feuerleiter } from './wohnung.js';

const EISEN = '#23262b', HOLZ = '#4a2c1e', HELL = '#a9764a', CREME = '#f2e6cc', ROHR = '#b9bcb6', GOLD = '#d8a648', PI = Math.PI;
const BUNT = ['#a8382c', '#2f6a7a', '#d8962e', '#5a7a3a', '#6a4a7a'];

const pflanze = (f, x, y, z, s) => { f.zyl(x, z, y, y + 0.3 * s, 0.13 * s, 0.18 * s, 10, F('#a85a38'), S.stein); for (let i = 0; i < 9; i++) f.kugel(x + Math.cos(i * 2.4) * 0.12 * s, y + (0.4 + (i % 4) * 0.13) * s, z + Math.sin(i * 2.4) * 0.12 * s, (0.1 + (i % 3) * 0.02) * s, 7, F(['#4f7a35', '#6f9a35', '#3f6a30'][i % 3]), S.gras); };
const buecher = (f, x0, x1, y, z0, z1, i) => { for (let x = x0, j = i; x < x1 - 0.06; x += 0.08, j++) f.k(x, x + 0.065, y, y + 0.2 + ((j * 5) % 4) * 0.035, z0, z1, F(BUNT[(j * 3 + i) % 5]), S.stoff, 'u'); };
// the windows of a wall as [x, z, turn, width, sill, head]: middle of the opening and the way into the room
function oeffnungen(w) {
  const [x0, x1, , z1] = w.raum;
  return [...w.luken.vorn.map(([a, b, u, o]) => [x0 + (a + b) / 2, z1, PI, b - a, u, o]), ...w.luken.links.map(([a, b, u, o]) => [x0, z1 - (a + b) / 2, PI / 2, b - a, u, o])];
}

function raum(f, w) {
  const [x0, x1, z0, z1] = w.raum, D = w.decke, M = w.moebel, r = lcg(53), L = w.luken;
  // dark boards, ceiling
  for (let z = z0, i = 0; z < z1 - 0.01; z += 0.24, i++) f.k(x0, x1, -0.05, 0.002, z, Math.min(z + 0.234, z1), F('#6a4632', 0.75 + ((i * 7) % 5) * 0.09), S.holz, 'u');
  f.k(x0, x1, D - 0.02, D, z0, z1, F('#e8dfcc'), S.putz, 'o');
  const wand = (ax, az, bx, bz, loecher) => { const l = Math.hypot(bx - ax, bz - az); f.in(ax, 0, az, Math.atan2(-(bz - az), bx - ax), () => { f.wand(l, 0, D, loecher, F(ax === x0 && bx === x0 ? '#8a4a36' : '#d9c4a0'), ax === x0 && bx === x0 ? S.ziegel : S.putz); f.k(0, l, D - 0.14, D - 0.02, 0, 0.06, F(CREME), S.lack, 'h'); for (const q of loecher) f.laibung(q, 0.08, F(CREME), S.stein); }); };
  wand(x0, z0, x1, z0, L.hinten); wand(x1, z0, x1, z1, L.rechts); wand(x1, z1, x0, z1, L.vorn.map(([a, b, u, o]) => [x1 - x0 - b, x1 - x0 - a, u, o])); wand(x0, z1, x0, z0, L.links);
  // old radiators and sills with plants
  for (const [x, z, g, b, u] of oeffnungen(w)) f.in(x, 0, z, g, () => { if (u < 0.5) return; for (let i = -5; i <= 5; i++) f.k(i * 0.1 - 0.035, i * 0.1 + 0.035, 0.12, 0.66, 0.05, 0.16, F('#d8d2c0'), S.metall, '', 0.02); f.k(-0.56, 0.56, 0.2, 0.25, 0.08, 0.13, F(ROHR), S.metall); f.k(-b / 2 - 0.08, b / 2 + 0.08, u - 0.07, u, 0, 0.22, F(HOLZ), S.holz, '', 0.015); pflanze(f, -b / 2 + 0.22, u, 0.11, 0.42); });
  // the wall of the bedroom, its door open
  { const [a, b, d, e, h] = M.trennwand; f.k(a, b, 0, h, d, e, F('#d9c4a0'), S.putz, 'u'); f.k(a - 0.04, b + 0.04, 0, h, e - 0.08, e, F(HOLZ), S.holz, 'u'); f.k(b, b + 0.03, 1.3, 2.2, -5.0, -4.0, F(HOLZ), S.holz, 'l'); f.k(b + 0.03, b + 0.036, 1.36, 2.14, -4.94, -4.06, F('#c8862e'), S.stoff, 'l'); f.kugel(b + 0.04, 1.75, -4.5, 0.18, 10, F('#2f6a7a'), S.stoff, 0.02); }
  // bed and wardrobe
  { const [a, b, d, e] = M.bett; f.k(a, b, 0.08, 0.34, d, e, F(HOLZ), S.holz, 'u', 0.03); f.k(a, b, 0.34, 1.25, d, d + 0.09, F(HOLZ), S.holz, '', 0.03); f.k(a + 0.05, b - 0.05, 0.34, 0.54, d + 0.1, e - 0.04, F(CREME), S.stoff, 'u', 0.08); f.k(a + 0.03, b - 0.03, 0.44, 0.58, d + 0.8, e - 0.02, F('#2f5a6a'), S.tuch, '', 0.05); for (const x of [a + 0.44, b - 0.44]) f.k(x - 0.3, x + 0.3, 0.54, 0.68, d + 0.16, d + 0.55, F('#f6f2ea'), S.stoff, '', 0.08);
    f.k(b + 0.04, b + 0.34, 0, 0.5, d + 0.05, d + 0.4, F(HELL), S.holz, 'u', 0.02); f.zyl(b + 0.19, d + 0.22, 0.86, 1.04, 0.13, 0.08, 10, F(GOLD), S.stoff, ''); f.stab([b + 0.19, 0.5, d + 0.22], [b + 0.19, 0.9, d + 0.22], 0.02, F(EISEN), S.metall); f.kugel(b + 0.19, 0.92, d + 0.22, 0.045, 8, F('#ffe6b0'), S.leucht); }
  { const [a, b, d, e, h] = M.schrank; f.k(a, b, 0.08, h, d, e - 0.03, F('#5a3a2a'), S.holz, 'u', 0.025); for (const s of [0, 1]) f.k(a + 0.04 + s * 0.5, a + 0.5 + s * 0.5, 0.18, h - 0.1, e - 0.03, e - 0.012, F('#6a4632'), S.holz, 'h', 0.01); for (const x of [(a + b) / 2 - 0.07, (a + b) / 2 + 0.04]) f.k(x, x + 0.025, 1.0, 1.22, e - 0.012, e + 0.01, F(GOLD), S.metall); }
  // sofa along the bedroom wall, rug, coffee table with books
  { const [a, b, d, e] = M.sofa, c = F('#3f6a58'), c2 = F('#3f6a58', 0.85);
    f.k(a, b, 0.1, 0.3, d, e, c2, S.stoff, '', 0.06); for (let i = 0; i < 3; i++) { const z = d + 0.18 + i * (e - d - 0.36) / 3; f.k(a + 0.22, b + 0.02, 0.3, 0.48, z, z + (e - d - 0.4) / 3, c, S.stoff, '', 0.08); }
    f.k(a, a + 0.24, 0.3, 0.95, d, e, c, S.stoff, '', 0.11); for (const z of [d, e - 0.18]) f.k(a + 0.05, b + 0.02, 0.1, 0.66, z, z + 0.18, c2, S.stoff, '', 0.08);
    for (const [z, k] of [[d + 0.45, '#d8962e'], [e - 0.45, '#a8382c']]) f.in(a + 0.36, 0.48, z, 0.12, () => f.k(-0.06, 0.06, 0, 0.34, -0.18, 0.18, F(k), S.tuch, '', 0.05)); }
  for (const [o, k, y] of [[0, '#7a2a30', 0.016], [0.14, GOLD, 0.032], [0.28, '#2f4a5a', 0.048]]) f.k(5.9 + o, 8.7 - o, 0.002, y, -5.0 + o, -2.1 - o, F(k), S.tuch, 'u');
  { const [a, b, d, e, h] = M.tisch; f.k(a, b, h - 0.06, h, d, e, F(HELL), S.holz, '', 0.02); for (const x of [a + 0.07, b - 0.07]) for (const z of [d + 0.07, e - 0.07]) f.stab([x, 0, z], [x, h - 0.06, z], 0.04, F(EISEN), S.metall);
    for (let i = 0; i < 3; i++) f.k(a + 0.14 + i * 0.015, a + 0.48, h + i * 0.03, h + 0.028 + i * 0.03, d + 0.2 + i * 0.02, d + 0.46, F(BUNT[i + 1]), S.stoff, 'u'); f.zyl(b - 0.22, e - 0.3, h, h + 0.11, 0.04, 0.05, 8, F(CREME), S.lack); }
  // books to the ceiling of the back wall
  { const [a, b, d, e, h] = M.regal; for (const x of [a, b - 0.06]) f.k(x, x + 0.06, 0, h, d, e, F(HOLZ), S.holz, 'u'); for (let j = 0; j < 5; j++) { const y = 0.12 + j * 0.45; f.k(a, b, y - 0.04, y, d, e, F(HOLZ), S.holz); if (j < 4) buecher(f, a + 0.09, b - 0.09 - (j % 2) * 0.5, y, d + 0.06, e - 0.04, j); } pflanze(f, b - 0.3, h - 0.04, (d + e) / 2, 0.7); }
  // the open kitchen and the fridge
  { const [a, b, d, e, h] = M.kueche;
    for (let i = 0; i < 3; i++) { const x = a + i * (b - a) / 3, u = x + (b - a) / 3 - 0.02; f.k(x, u, 0, h - 0.06, d, e - 0.04, F('#2f4a5a'), S.lack, 'u', 0.015); f.k(x + 0.07, u - 0.07, 0.14, h - 0.2, e - 0.04, e - 0.025, F('#3a5a6a'), S.lack, 'h', 0.01); f.k(u - 0.14, u - 0.11, 0.45, 0.6, e - 0.025, e, F(GOLD), S.metall); }
    f.k(a - 0.02, b, h - 0.06, h, d, e, F(HELL), S.holz, '', 0.015);
    f.in(a + 0.4, h, d + 0.32, 0, () => { f.k(-0.26, 0.26, 0, 0.04, -0.2, 0.2, F(EISEN), S.metall); f.kugel(0, 0.14, 0, 0.12, 10, F('#c4322c'), S.lack, 0.09); f.stab([0.09, 0.13, 0], [0.22, 0.22, 0], 0.035, F('#c4322c'), S.lack); });
    f.k(a + 1.1, a + 1.5, h - 0.02, h + 0.005, d + 0.14, e - 0.1, F('#8a8f9a'), S.metall); f.stab([a + 1.3, h, d + 0.1], [a + 1.3, h + 0.26, d + 0.1], 0.025, F(ROHR), S.metall); f.stab([a + 1.3, h + 0.26, d + 0.1], [a + 1.3, h + 0.22, d + 0.28], 0.025, F(ROHR), S.metall);
    for (const y of [1.6, 2.05]) { f.k(a, b, y - 0.04, y, d, d + 0.26, F(HOLZ), S.holz, 'h'); for (let i = 0; i < 8; i++) f.zyl(a + 0.16 + i * 0.27, d + 0.13, y, y + 0.14 + (i % 3) * 0.04, 0.06, 0.06, 8, F(BUNT[(i + (y > 1.8 ? 2 : 0)) % 5]), i % 2 ? S.glas : S.lack); }
    f.zyl(b - 0.3, d + 0.3, h, h + 0.3, 0.1, 0.1, 10, F(EISEN), S.lack); f.kugel(b - 0.3, h + 0.33, d + 0.3, 0.07, 8, F(ROHR), S.metall); }
  { const [a, b, d, e, h] = M.kuehlschrank; f.k(a, b - 0.02, 0.04, h, d, e, F('#d8d4c4'), S.lack, '', 0.08); f.k(a + 0.03, b - 0.05, 1.12, 1.135, e, e + 0.012, F('#8a8a80'), S.metall); for (const [y, l] of [[1.2, 0.3], [0.68, 0.36]]) f.k(a + 0.08, a + 0.12, y, y + l, e + 0.012, e + 0.05, F(ROHR), S.metall); for (const [x, y, k] of [[a + 0.3, 1.45, BUNT[0]], [a + 0.45, 1.3, BUNT[2]]]) f.k(x, x + 0.1, y, y + 0.1, e, e + 0.012, F(k), S.lack, 'v'); }
  // the television on a low board, the workbench, the door to the stairs
  { const [a, b, d, e] = M.fernseher; f.k(a + 0.05, b, 0.08, 0.45, d, e, F(HOLZ), S.holz, '', 0.02); for (const z of [d + 0.06, e - 0.1]) f.k(a + 0.1, a + 0.16, 0, 0.08, z, z + 0.04, F(EISEN), S.metall);
    f.k(b - 0.14, b - 0.06, 0.55, 1.25, d + 0.1, e - 0.1, F('#1c1e24'), S.lack, '', 0.02); f.k(b - 0.146, b - 0.14, 0.59, 1.21, d + 0.14, e - 0.14, F('#3a5a7a'), S.leucht, 'l'); f.k(b - 0.14, b - 0.1, 0.45, 0.55, (d + e) / 2 - 0.08, (d + e) / 2 + 0.08, F(EISEN), S.metall); }
  { const [a, b, d, e, h] = M.werkbank; f.k(a, b, h - 0.09, h, d, e, F(HELL), S.holz, '', 0.015); for (const x of [a + 0.03, b - 0.1]) for (const z of [d + 0.03, e - 0.1]) f.k(x, x + 0.07, 0, h - 0.09, z, z + 0.07, F(EISEN), S.metall, 'u'); f.k(b - 0.03, b, h + 0.15, h + 0.95, d, e, F('#9a7a4a'), S.holz, 'r'); for (let i = 0; i < 5; i++) { const z = d + 0.18 + i * 0.2; f.stab([b - 0.06, h + 0.82, z], [b - 0.06, h + 0.46 + (i % 3) * 0.1, z], 0.028, F(i % 2 ? ROHR : BUNT[i]), S.metall); }
    f.k(a + 0.1, a + 0.4, h, h + 0.13, d + 0.12, d + 0.36, F('#a8382c'), S.lack, '', 0.02); f.zyl(a + 0.28, e - 0.28, h, h + 0.16, 0.08, 0.08, 9, F(ROHR), S.metall); }
  f.k(x1 - 0.05, x1, 0, 2.3, -1.4, -0.56, F('#2f5a48'), S.lack, 'r', 0.015); f.kugel(x1 - 0.08, 1.05, -1.28, 0.04, 7, F(GOLD), S.metall); f.k(x1 - 0.08, x1, 2.3, 2.4, -1.48, -0.5, F(HOLZ), S.holz, 'r');
  // green, a floor lamp by the sofa, pendants over the table and the stove
  for (const [x, z, s] of [[x1 - 0.35, z1 - 4.6 + 0.0, 1.5], [1.95, -0.95, 1.6], [4.35, -0.85, 1.1]]) pflanze(f, x, 0, z, s);
  f.stab([5.1, 0, -2.3], [5.1, 1.5, -2.3], 0.03, F(EISEN), S.metall); f.zyl(5.1, -2.3, 1.45, 1.75, 0.22, 0.13, 10, F('#c8702e'), S.stoff, ''); f.kugel(5.1, 1.55, -2.3, 0.07, 8, F('#ffdf9f'), S.leucht);
  for (const [x, y, z, c] of [[7.25, 2.4, -3.55, '#2f6a58'], [8.6, 2.2, -5.4, '#c8702e']]) { f.stab([x, D, z], [x, y + 0.25, z], 0.015, F(EISEN), S.metall); f.zyl(x, z, y, y + 0.26, 0.27, 0.07, 12, F(c), S.lack, 'o'); f.kugel(x, y + 0.04, z, 0.08, 8, F('#ffe6b0'), S.leucht); }
}

// what a hero leaves about the place (Justin, 31.12.)
const HELD = {
  funke(f, w) {
    const x1 = w.raum[1];   // the axe by the door, the station jacket on its hook, a pot on the stove
    f.stab([x1 - 0.2, 0, -1.5], [x1 - 0.04, 0.98, -1.5], 0.04, F(HELL), S.holz); f.k(x1 - 0.14, x1 - 0.02, 0.82, 1.02, -1.62, -1.44, F('#c4322c'), S.lack, '', 0.02); f.k(x1 - 0.12, x1 - 0.04, 0.84, 1.0, -1.68, -1.62, F('#c9d0da'), S.metall);
    f.k(x1 - 0.14, x1 - 0.02, 0.95, 1.78, -0.55, -0.51, F('#2f3a4a'), S.tuch, '', 0.02); f.k(x1 - 0.16, x1 - 0.04, 0.95, 1.8, -0.54, -0.5, F('#2f3a4a'), S.tuch, '', 0.02); for (const y of [1.12, 1.45]) f.k(x1 - 0.165, x1 - 0.03, y, y + 0.05, -0.56, -0.49, F('#e8d84a'), S.lack);
    f.zyl(8.55, -5.95, 0.99, 1.17, 0.14, 0.14, 12, F('#8a8f9a'), S.metall);
  },
  chalk(f, w) {
    const z = w.raum[3] - 0.012, strich = (p, q, c) => f.stab([p[0], p[1], z], [q[0], q[1], z], 0.022, F(c), S.leucht), zug = (P, c) => { for (let i = 1; i < P.length; i++) strich(P[i - 1], P[i], c); };
    // little figures on a window pane, chalk left on the table
    zug([[5.3, 1.1], [5.3, 1.35], [5.2, 1.0]], '#ffd23e'); zug([[5.3, 1.1], [5.4, 1.0]], '#ffd23e'); zug([[5.18, 1.25], [5.42, 1.25]], '#ffd23e'); zug([[5.3, 1.35], [5.22, 1.45], [5.3, 1.54], [5.38, 1.45], [5.3, 1.35]], '#ffd23e'); zug([[5.75, 1.2], [5.9, 1.4], [6.05, 1.2], [5.9, 1.12], [5.75, 1.2]], '#4ae0e8');
    ['#e8468a', '#4ae0e8', '#ffd23e'].forEach((c, i) => f.stab([7.3 + i * 0.07, 0.44, -3.3 + i * 0.03], [7.43 + i * 0.07, 0.44, -3.24], 0.022, F(c), S.lack));
  },
  ori(f, w) {
    const D = w.decke, kranich = (cx, cy, cz, c) => { const k = F(c), P = (a, b, d) => [cx + a, cy + b, cz + d]; for (const e of [-1, 1]) f.dreieck(P(0, 0, -0.05), P(0, 0, 0.05), P(e * 0.14, 0.08, 0), k, S.stoff, [0, 1, 0]); f.dreieck(P(0, 0, 0.04), P(0, 0.02, 0.14), P(0, -0.02, 0.04), k, S.stoff, [1, 0, 0]); f.dreieck(P(0, 0, -0.04), P(0, 0.09, -0.12), P(0, -0.02, -0.04), k, S.stoff, [1, 0, 0]); };
    ['#f6f2e8', '#e8a0a0', '#9fd0e8', '#ffe27a', '#f6f2e8'].forEach((c, i) => { const x = 2.0 + i * 0.36, z = -3.0 - (i % 2) * 0.3, y = 2.4 - (i % 3) * 0.18; f.stab([x, D, z], [x, y, z], 0.004, F(CREME), S.stoff); kranich(x, y, z, c); });
    f.kugel(7.05, 0.5, -3.25, 0.09, 10, F('#4a6a5a'), S.lack, 0.075); f.stab([7.12, 0.5, -3.25], [7.23, 0.57, -3.25], 0.02, F('#4a6a5a'), S.lack);
  },
};

// outside: the window frames, the fire escape, the street door and the name over it
function aussen(f, w, gehweg) {
  const u = -w.boden + gehweg;
  for (const [x0, x1, z0, z1, y0, y1] of feuerleiter(w)) f.k(x0 + 0.01, x1 - 0.01, y1 - 0.06 - w.boden, y1 - w.boden + 0.005, z0, z1, F('#3a3f46'), S.metall);
  // rails along the flights and the balcony, stringers under the steps
  const n = 8, dh = w.boden / 40, a = 4.0, b = a + n * 0.42;
  for (let i = 0; i < 5; i++) { const y0 = i * n * dh - w.boden, y1 = y0 + n * dh, [p, q] = i % 2 ? [b, a] : [a, b], z = i % 2 ? 0.86 : 1.7;
    for (const h of [0, 1.0]) f.stab([p, y0 + h, z], [q, y1 + h, z], h ? 0.045 : 0.09, F(EISEN), S.metall); for (const t of [0.15, 0.5, 0.85]) f.stab([p + (q - p) * t, y0 + n * dh * t, z], [p + (q - p) * t, y0 + n * dh * t + 1, z], 0.025, F(EISEN), S.metall);
    const [c, d] = i % 2 ? [a - 1.1, a] : [b, b + 1.1]; f.stab([c, y1 + 1, 1.7], [d, y1 + 1, 1.7], 0.045, F(EISEN), S.metall); for (const x of [c, d]) f.stab([x, y1, 1.7], [x, y1 + 1, 1.7], 0.035, F(EISEN), S.metall); }
  for (const [p, q] of [[0.1, b - 0.1], [b + 1.1, 12.0]]) { f.stab([p, 1.0, 0.9], [q, 1.0, 0.9], 0.045, F(EISEN), S.metall); for (let x = p; x <= q; x += 0.55) f.stab([x, 0, 0.9], [x, 1.0, 0.9], 0.025, F(EISEN), S.metall); }
  f.k(-0.1, 12.2, -0.75, -0.08, -0.28, 0.3, F('#1f5a78', 1.3), S.stein, '', 0.05); for (let x = 0.3; x < 12; x += 0.6) f.k(x, x + 0.16, -0.95, -0.75, 0, 0.22, F('#1f5a78'), S.stein, 'u');   // the cornice, outside the room
  const [tx] = w.tuer;
  f.k(tx - 0.55, tx + 0.55, u, u + 2.3, 0.05, 0.14, F('#2f5a48'), S.lack, 'h', 0.02); f.k(tx - 0.68, tx + 0.68, u + 2.3, u + 2.45, 0.02, 0.26, F(CREME), S.stein, 'h', 0.02); f.kugel(tx - 0.36, u + 1.05, 0.17, 0.045, 7, F(GOLD), S.metall);
  f.k(tx - 0.56, tx + 0.56, u + 2.55, u + 2.86, 0.125, 0.16, F('#23333a'), S.lack, 'h', 0.01); schrift(f, 'MYRTLE', tx, u + 2.63, 0.172, 0.022, F(CREME), S.leucht, 0.01);
}

// → the same shape as bauKeller; gehweg: world height of the pavement; huelle(f, w): the brick outside of a room on a roof
export function bauMyrtle(o, w, gehweg, huelle) {
  const s = w.s, netz = (male, wirft = false) => { const f = new Form(); f.in(s.a[0], w.boden, s.a[1], s.w, () => male(f)); const m = new THREE.Mesh(f.geometrie(), bauStoff()); m.receiveShadow = true; m.castShadow = wirft; o.add(m); return m; };
  netz((f) => raum(f, w));
  netz((f) => { huelle(f, w); aussen(f, w, gehweg); }, true);
  const helden = Object.fromEntries(Object.entries(HELD).map(([id, male]) => { const m = netz((f) => male(f, w)); m.visible = false; return [id, m]; }));
  const schild = netz((f) => { const x = w.tuer[0] + 1.25, u = -w.boden + gehweg; for (const e of [-0.3, 0.3]) f.stab([x + e, u - 0.2, 0.9], [x + e, u + 0.95, 0.9], 0.045, F(EISEN), S.metall); f.k(x - 0.44, x + 0.44, u + 0.35, u + 0.95, 0.89, 0.94, F('#c4322c'), S.lack, '', 0.015); schrift(f, 'FOR SALE', x, u + 0.66, 0.95, 0.018, F(CREME), S.leucht, 0.01); schrift(f, 'MYRTLE', x, u + 0.45, 0.95, 0.019, F('#ffe9a8'), S.leucht, 0.01); });
  // closed: frame and cross in each window; open: the casements swung into the room
  const fluegel = (offen) => (f) => { for (const [x, z, g, b, y0, y1] of oeffnungen(w)) f.in(x, y0, z, g, () => { const h = y1 - y0, l = b / 2, c = F(HOLZ);
    const rahmen = (p, q) => { for (const [a, e] of [[[p, 0], [q, 0]], [[p, h], [q, h]], [[p, 0], [p, h]], [[q, 0], [q, h]], [[p, h * 0.68], [q, h * 0.68]]]) f.stab([a[0], a[1], 0], [e[0], e[1], 0], 0.05, c, S.holz); };
    if (!offen) { rahmen(-l, 0); rahmen(0, l); } else for (const e of [-1, 1]) f.in(e * l, 0, 0, e * 1.9, () => rahmen(e < 0 ? 0 : -l, e < 0 ? l : 0)); }); };
  const fenster = netz(fluegel(false)), offen = netz(fluegel(true)); offen.visible = false;
  return { stufen: [], helden, schild, fenster, offen };
}
