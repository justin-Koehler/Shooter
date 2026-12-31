// The picture of the flats (data: wohnung.js): one mesh per level, what each hero leaves lying there, the sale board on the pavement. Frame as in the data,
// y 0 = floor of the room.
import * as THREE from 'three';
import { Form, S, F, lcg } from './brooklynform.js';
import { DING } from './brooklynauslage.js';
import { bauStoff } from './brooklynstoff.js';
import { schrift } from './schrift.js';
import { LAMPEN, lampe, licht } from './stadt_ga_innen.js';
import { HAUS_GA } from './stadt_grandavenue.js';

const EISEN = '#23262b', HOLZ = '#7a4228', HELL = '#c98a4a', CREME = '#fff0d2', GOLD = '#e8b04a', PI = Math.PI;
const BUNT = ['#c4322c', '#2f6a7a', '#e8a03a', '#5a7a3a', '#7a4a8a'];
const pflanze = (f, x, y, z, s) => { f.zyl(x, z, y, y + 0.3 * s, 0.14 * s, 0.19 * s, 10, F('#b8643a'), S.stein); for (let i = 0; i < 9; i++) f.kugel(x + Math.cos(i * 2.4) * 0.13 * s, y + (0.42 + (i % 4) * 0.13) * s, z + Math.sin(i * 2.4) * 0.13 * s, (0.11 + (i % 3) * 0.02) * s, 7, F(['#4f7a35', '#6f9a35', '#3f6a30'][i % 3]), S.gras); };
// a lamp on its cord from the ceiling (the light is painted in by licht)
function haenge(f, x, z, y, decke, c, R, k = 1) { lampe(f, x, y - 0.2, z, k); f.stab([x, decke, z], [x, y + 0.25, z], 0.02, F(EISEN), S.metall); f.zyl(x, z, y, y + 0.28, R, 0.06, 10, F(c), S.lack, 'o'); f.zyl(x, z, y - 0.02, y + 0.02, R * 0.7, R * 0.7, 10, F('#ffe6b0'), S.leucht, 'ou'); }
// the painted evening over the roofs: a window in the back wall
function fenster(f, x, z, b) {
  f.k(x - b, x + b, 0.95, 2.45, z, z + 0.05, F(HOLZ), S.holz, 'h', 0.02);
  ['#ffb46a', '#f58a6a', '#b86a8a', '#6a5a9a'].forEach((c, i) => f.k(x - b + 0.08, x + b - 0.08, 1.03 + i * 0.335, 1.37 + i * 0.335, z + 0.05, z + 0.056, F(c), S.leucht, 'h'));
  const r = lcg(9); for (let u = x - b + 0.1; u < x + b - 0.24; u += 0.22) { const h = 0.2 + r() * 0.5; f.k(u, u + 0.2, 1.03, 1.03 + h, z + 0.056, z + 0.06, F('#2a2444'), S.lack, 'h'); for (let j = 0.08; j < h - 0.06; j += 0.13) if (r() < 0.6) f.k(u + 0.06, u + 0.1, 1.03 + j, 1.08 + j, z + 0.06, z + 0.062, F('#ffd86a'), S.leucht, 'h'); }
  f.k(x - 0.03, x + 0.03, 1.0, 2.4, z + 0.06, z + 0.08, F(HOLZ), S.holz, 'h'); f.k(x - b, x + b, 1.7, 1.76, z + 0.06, z + 0.08, F(HOLZ), S.holz, 'h'); f.k(x - b - 0.1, x + b + 0.1, 0.9, 0.97, z, z + 0.2, F(CREME), S.stein, 'h', 0.02);
}

function raum(f, w, n) {
  const [x0, x1, z0, z1] = w.raum, D = w.decke, M = w.moebel, voll = n > 1, r = lcg(31), c = (x0 + x1) / 2;
  // floor boards, ceiling, four walls, skirting
  for (let z = z0, i = 0; z < z1 - 0.01; z += 0.35, i++) for (let x = x0, j = 0; x < x1 - 0.01; x += 1.06, j++) f.k(x, Math.min(x + 1.06, x1), -0.05, 0.002, z, Math.min(z + 0.35, z1), F(voll ? '#b07c48' : '#8a6a4a', 0.82 + ((i * 7 + j * 5) % 5) * 0.09), S.holz, 'u');
  for (let z = z0; z < z1 - 0.01; z += 1.2) f.k(x0, x1, D, D + 0.05, z, Math.min(z + 1.2, z1), F(voll ? '#f4e6c8' : '#cfc4b0'), voll ? S.lack : S.putz, 'o');
  const unten = voll ? '#2f5a5a' : '#8a8078', oben = voll ? '#e8b98a' : '#b9ae9c';
  const wand = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az); f.in(ax, 0, az, Math.atan2(-(bz - az), bx - ax), () => { for (let u = 0; u < l - 0.01; u += 1) { const v = Math.min(u + 1, l); f.quad([u, 0, 0], [v, 0, 0], [v, 1.0, 0], [u, 1.0, 0], F(unten), voll ? S.lack : S.putz, [0, 0, 1]); f.quad([u, 1.0, 0], [v, 1.0, 0], [v, D, 0], [u, D, 0], F(oben), voll ? S.stoff : S.putz, [0, 0, 1]); } f.k(0, l, 0, 0.1, 0, 0.03, F(HOLZ), S.holz, 'h'); f.k(0, l, 0.98, 1.04, 0, 0.04, F(voll ? CREME : '#6a6058'), S.lack, 'h'); }); };
  wand(x0, z0, x1, z0); wand(x1, z0, x1, z1); wand(x1, z1, x0, z1); wand(x0, z1, x0, z0);
  // the door to the stairs
  const [tx] = w.innen; f.k(tx - 0.55, tx + 0.55, 0, 2.25, z1 - 0.07, z1 - 0.01, F('#2f5a48'), S.lack, 'v', 0.02); f.k(tx - 0.65, tx + 0.65, 2.25, 2.36, z1 - 0.1, z1 - 0.01, F(CREME), S.stein, 'v'); f.kugel(tx - 0.38, 1.05, z1 - 0.11, 0.045, 7, F(GOLD), S.metall); for (const y of [0.35, 1.3]) f.k(tx - 0.38, tx + 0.38, y, y + 0.75, z1 - 0.085, z1 - 0.07, F('#3a6a58'), S.lack, 'v', 0.02);
  fenster(f, 2.45, z0, 0.7);
  // the bed: a mattress on the floor, or a real one
  { const [a, b, d, e] = M.bett;
    if (voll) { f.k(a, b, 0.06, 0.34, d, e, F(HOLZ), S.holz, 'u', 0.04); f.k(a, b, 0.34, 1.2, d, d + 0.1, F(HOLZ), S.holz, '', 0.04); f.k(a + 0.05, b - 0.05, 0.34, 0.55, d + 0.1, e - 0.04, F(CREME), S.stoff, 'u', 0.08); f.k(a + 0.03, b - 0.03, 0.45, 0.59, d + 0.75, e - 0.02, F('#c4522c'), S.tuch, '', 0.05); f.k(a + 0.03, b - 0.03, 0.59, 0.6, e - 0.5, e - 0.34, F(GOLD), S.tuch, 'u'); for (const x of [a + 0.42, b - 0.42]) f.k(x - 0.3, x + 0.3, 0.55, 0.68, d + 0.16, d + 0.56, F('#f6f2ea'), S.stoff, '', 0.08);
      f.k(b + 0.08, b + 0.5, 0, 0.5, d + 0.08, d + 0.5, F(HELL), S.holz, 'u', 0.03); DING.lampe && f.in(b + 0.29, 0.5, d + 0.28, 0, () => DING.lampe(f, S.lack, r)); lampe(f, b + 0.29, 0.95, d + 0.35, 0.5); }
    else { f.k(a + 0.15, b - 0.15, 0, 0.18, d + 0.1, e - 0.1, F('#c9c0b0'), S.stoff, 'u', 0.07); f.k(a + 0.2, b - 0.25, 0.18, 0.24, d + 0.9, e - 0.15, F('#5a6a7a'), S.tuch, '', 0.03); f.k(a + 0.4, b - 0.5, 0.18, 0.3, d + 0.18, d + 0.55, F('#e6ded0'), S.stoff, '', 0.06); } }
  // the kitchen corner
  { const [a, b, d, e, h] = M.kueche;
    if (voll) { f.k(a, b, 0, h - 0.07, d, e - 0.05, F('#2f6a7a'), S.lack, 'u', 0.02); f.k(a - 0.03, b, h - 0.07, h, d, e, F('#e8d8c0'), S.stein, '', 0.02); for (let i = 0; i < 3; i++) { const x = a + 0.08 + i * 0.77; f.k(x, x + 0.68, 0.14, h - 0.16, e - 0.05, e - 0.03, F('#3a7a8a'), S.lack, 'h', 0.02); f.k(x + 0.54, x + 0.58, 0.42, 0.62, e - 0.03, e, F(GOLD), S.metall); }
      f.in(a + 0.4, h, d + 0.3, 0, () => { f.k(-0.25, 0.25, 0, 0.04, -0.2, 0.2, F(EISEN), S.metall); f.kugel(0, 0.14, 0, 0.12, 10, F('#c4322c'), S.lack, 0.09); f.stab([0.09, 0.13, 0], [0.22, 0.22, 0], 0.035, F('#c4322c'), S.lack); }); for (let i = 0; i < 3; i++) f.in(a + 1.1 + i * 0.16, h, d + 0.36, i, () => DING.tasse(f, S.lack)); f.zyl(b - 0.3, d + 0.3, h, h + 0.12, 0.13, 0.18, 12, F('#f6f2ea'), S.lack); for (let i = 0; i < 4; i++) f.kugel(b - 0.3 + Math.cos(i * 1.6) * 0.07, h + 0.14, d + 0.3 + Math.sin(i * 1.6) * 0.07, 0.06, 7, F(i % 2 ? '#e8a03a' : '#c4322c'), S.lack);
      f.k(a, b, 1.75, 1.8, d, d + 0.3, F(HOLZ), S.holz, 'h'); for (let i = 0; i < 9; i++) f.zyl(a + 0.16 + i * 0.25, d + 0.16, 1.8, 1.98 + (i % 3) * 0.04, 0.07, 0.07, 8, F(BUNT[i % 5]), i % 2 ? S.glas : S.lack); }
    else { for (const [u, y] of [[0.1, 0], [0.75, 0], [0.3, 0.34], [1.5, 0]]) f.k(a + u, a + u + 0.55, y, y + 0.33, d + 0.05, e - 0.05, F('#b98a5a', 0.9 + u * 0.1), S.stoff, 'u', 0.015); f.zyl(a + 1.77, d + 0.33, 0.33, 0.55, 0.11, 0.1, 10, F('#8a8f9a'), S.metall); } }
  // sofa, or two crates with a blanket
  { const [a, b, d, e] = M.sofa;
    if (voll) { f.k(a, b, 0.08, 0.45, d, e, F('#8a2f3f'), S.stoff, '', 0.12); f.k(a, a + 0.28, 0.45, 1.0, d, e, F('#8a2f3f'), S.stoff, '', 0.1); for (const z of [d, e - 0.2]) f.k(a + 0.1, b, 0.45, 0.66, z, z + 0.2, F('#7a2636'), S.stoff, '', 0.08); for (const [z, k] of [[d + 0.5, '#e8a03a'], [e - 0.5, '#2f6a7a']]) f.in(a + 0.42, 0.45, z, 0.15, () => f.k(-0.07, 0.07, 0, 0.36, -0.2, 0.2, F(k), S.tuch, '', 0.06)); }
    else for (const z of [d + 0.5, e - 0.9]) { f.k(a + 0.1, a + 0.7, 0, 0.36, z - 0.3, z + 0.3, F('#8a5a38'), S.holz, 'u', 0.02); f.k(a + 0.12, a + 0.68, 0.36, 0.4, z - 0.28, z + 0.28, F('#5a6a58'), S.tuch, 'u'); } }
  // table
  { const [a, b, d, e, h] = M.tisch, x = (a + b) / 2, z = (d + e) / 2;
    if (voll) { f.k(a, b, h - 0.07, h, d, e, F(HELL), S.holz, '', 0.03); for (const u of [a + 0.07, b - 0.07]) for (const v of [d + 0.07, e - 0.07]) f.stab([u, 0, v], [u, h - 0.07, v], 0.05, F(HOLZ), S.holz); f.in(x - 0.2, h, z + 0.15, 0.4, () => DING.tasse(f, S.lack)); for (let i = 0; i < 3; i++) f.k(x + 0.02, x + 0.34, h + i * 0.035, h + 0.033 + i * 0.035, z - 0.28 + i * 0.02, z - 0.02 + i * 0.02, F(BUNT[i + 1]), S.stoff, 'u'); }
    else { f.k(a + 0.15, b - 0.15, 0, h - 0.05, d + 0.15, e - 0.15, F('#8a5a38'), S.holz, 'u', 0.02); f.k(a, b, h - 0.05, h, d + 0.05, e - 0.05, F('#b98a5a'), S.holz, '', 0.01); f.zyl(x, z, h, h + 0.11, 0.05, 0.05, 8, F('#c4322c'), S.lack); } }
  // the plan board on the right wall: what is still to come
  { const [a, b, d, e, h] = M.brett; f.k(a, b, h - 0.06, h, d, e, F(HOLZ), S.holz, '', 0.02); for (const z of [d + 0.08, e - 0.08]) f.k(a + 0.04, b - 0.04, 0, h - 0.06, z - 0.04, z + 0.04, F(EISEN), S.metall, 'u'); f.k(b - 0.05, b - 0.01, 1.25, 2.15, d + 0.1, e - 0.1, F('#c8a46a'), S.holz, 'r');
    for (let i = 0; i < 6; i++) f.k(b - 0.062, b - 0.05, 1.35 + (i % 2) * 0.38 + r() * 0.05, 1.62 + (i % 2) * 0.38, d + 0.18 + (i >> 1) * 0.36, d + 0.46 + (i >> 1) * 0.36, F(['#f4f0e4', '#9fd0e8', '#ffe27a'][i % 3]), S.stoff, 'r'); f.in((a + b) / 2, h, d + 0.4, 0.3, () => DING.tasse(f, S.lack)); }
  if (voll) {
    // rug, plants, pictures, curtains, a shelf of books by the door
    for (const [o, k, y] of [[0, '#8a2f3f', 0.03], [0.14, GOLD, 0.045], [0.28, '#2f5a5a', 0.06]]) f.k(1.55 + o, 4.3 - o, 0.002, y, -4.4 + o, -1.6 - o, F(k), S.tuch, 'u');
    for (const [x, z, s] of [[x0 + 0.3, z1 - 0.35, 1.5], [x1 - 0.3, z0 + 1.1, 1.1], [x0 + 0.3, -4.5, 0.8]]) pflanze(f, x, 0, z, s); pflanze(f, 3.0, 0.97, z0 + 0.14, 0.4);
    for (const [z, y, b, i] of [[-3.3, 1.45, 0.32, 0], [-2.55, 1.6, 0.26, 1], [-1.95, 1.4, 0.2, 2], [-4.0, 1.7, 0.18, 3]]) { f.k(x0, x0 + 0.035, y, y + b * 2.3, z - b, z + b, F(i % 2 ? GOLD : '#5a3420'), S.holz, 'l'); f.k(x0 + 0.035, x0 + 0.04, y + 0.05, y + b * 2.3 - 0.05, z - b + 0.05, z + b - 0.05, F(BUNT[i]), S.stoff, 'l'); f.kugel(x0 + 0.04, y + b * 1.4, z, b * 0.35, 8, F(CREME), S.stoff); }
    for (const x of [1.5, 3.4]) for (let i = 0; i < 3; i++) f.k(x + i * 0.09 - (x > 2 ? 0.02 : 0.18), x + i * 0.09 + (x > 2 ? 0.07 : -0.09), 0.5, 2.55, z0 + 0.08, z0 + 0.12 + (i % 2) * 0.05, F('#c4664a'), S.tuch, 'h');
    f.stab([1.25, 2.57, z0 + 0.12], [3.65, 2.57, z0 + 0.12], 0.025, F(GOLD), S.metall);
    for (const y of [1.55, 1.95]) { f.k(x1 - 0.24, x1, y - 0.04, y, -2.3, -1.0, F(HOLZ), S.holz, 'r'); for (let i = 0; i < 11; i++) f.k(x1 - 0.2, x1 - 0.04, y, y + 0.2 + ((i * 5) % 3) * 0.04, -2.26 + i * 0.1, -2.18 + i * 0.1, F(BUNT[(i + (y > 1.6 ? 2 : 0)) % 5]), S.stoff, 'u'); }
    schrift(f, 'HOME', x1 - 1.1, 2.55, z1 - 0.06, 0.035, F('#ffcf5a'), S.leucht, 0.02);
    haenge(f, 2.6, -2.8, 2.15, D, '#e8a03a', 0.34, 1.3); haenge(f, 1.4, -6.2, 2.25, D, '#c4522c', 0.24, 0.8); haenge(f, 4.4, -5.6, 2.3, D, '#2f6a58', 0.26, 0.9);
  } else {
    // a bare bulb, a suitcase, newspapers, a broom
    lampe(f, c, 2.2, -3.6, 1.1); f.stab([c, D, -3.6], [c, 2.35, -3.6], 0.012, F(EISEN), S.metall); f.kugel(c, 2.28, -3.6, 0.07, 8, F('#fff2c0'), S.leucht); lampe(f, c, 2.0, -5.8, 0.4);
    f.k(3.7, 4.4, 0, 0.45, -5.2, -4.75, F('#7a4a2a'), S.stoff, 'u', 0.06); f.k(3.95, 4.15, 0.45, 0.52, -5.0, -4.94, F(EISEN), S.metall);
    for (let i = 0; i < 4; i++) f.k(x0 + 0.1, x0 + 0.55, i * 0.09, 0.085 + i * 0.09, -1.1 + (i % 2) * 0.05, -0.55, F('#d8cfb8'), S.stoff, 'u', 0.01);
    f.stab([x1 - 0.1, 0, z0 + 0.95], [x1 - 0.03, 1.5, z0 + 0.9], 0.03, F(HOLZ), S.holz); f.k(x1 - 0.22, x1 - 0.04, 0, 0.16, z0 + 0.8, z0 + 1.1, F('#c8a44a'), S.stoff, 'u');
  }
}

// what a hero leaves in the room (Justin, 31.12.): on the left wall over the bed
const HELD = {
  funke(f, x) {
    f.k(x, x + 0.06, 1.85, 1.91, -6.95, -6.75, F(HOLZ), S.holz, 'l'); f.kugel(x + 0.17, 1.92, -6.85, 0.16, 10, F('#c4322c'), S.lack, 0.12); f.zyl(x + 0.17, -6.85, 1.86, 1.9, 0.21, 0.21, 12, F('#a8241f'), S.lack); f.k(x + 0.3, x + 0.33, 1.9, 2.0, -6.9, -6.8, F(GOLD), S.metall);
    for (const [z, y] of [[-6.2, 1.6], [-5.75, 1.75]]) { f.k(x, x + 0.03, y, y + 0.42, z - 0.18, z + 0.18, F(EISEN), S.lack, 'l'); f.k(x + 0.03, x + 0.036, y + 0.03, y + 0.39, z - 0.15, z + 0.15, F('#e8d8c0'), S.stoff, 'l'); f.k(x + 0.036, x + 0.04, y + 0.08, y + 0.2, z - 0.1, z + 0.1, F('#c4322c'), S.lack, 'l'); }
  },
  ori(f, x) {
    const kranich = (cx, cy, cz, c) => { const k = F(c), P = (a, b, d) => [cx + a, cy + b, cz + d]; for (const e of [-1, 1]) f.dreieck(P(0, 0, -0.07), P(0, 0, 0.07), P(e * 0.2, 0.11, 0), k, S.stoff, [0, 1, 0]); f.dreieck(P(0, 0, 0.05), P(0, 0.03, 0.2), P(0, -0.03, 0.05), k, S.stoff, [1, 0, 0]); f.dreieck(P(0, 0, -0.05), P(0, 0.13, -0.17), P(0, -0.03, -0.05), k, S.stoff, [1, 0, 0]); };
    ['#f6f2e8', '#e8a0a0', '#9fd0e8', '#ffe27a', '#f6f2e8'].forEach((c, i) => { const z = -7.0 + i * 0.36, y = 2.2 - (i % 3) * 0.22; f.stab([x + 0.35, 3.0, z], [x + 0.35, y, z], 0.005, F(CREME), S.stoff); kranich(x + 0.35, y, z, c); });
  },
  chalk(f, x) {
    const strich = (p, q, c) => f.stab([x + 0.012, p[1], p[0]], [x + 0.012, q[1], q[0]], 0.045, F(c), S.leucht), zug = (P, c) => { for (let i = 1; i < P.length; i++) strich(P[i - 1], P[i], c); };
    zug([[-7.1, 1.55], [-7.2, 2.15], [-6.85, 1.85], [-6.6, 2.3], [-6.35, 1.85], [-6.0, 2.15], [-6.1, 1.55], [-7.1, 1.55]], '#ffd23e'); zug([[-5.9, 1.7], [-5.5, 1.9], [-5.65, 2.02]], '#4ae0e8'); zug([[-5.5, 1.9], [-5.68, 1.76]], '#4ae0e8');
    ['#e8468a', '#4ae0e8', '#ffd23e'].forEach((c, i) => { const z = -5.15 + i * 0.16; f.zyl(x + 0.14, z, 0, 0.24, 0.055, 0.055, 9, F(c), S.lack); f.zyl(x + 0.14, z, 0.24, 0.28, 0.025, 0.025, 7, F('#c9d0da'), S.metall); });
  },
};

const netz = (f) => { const m = new THREE.Mesh(f.geometrie(), bauStoff()); m.receiveShadow = true; return m; };
// → { id: { stufen: [mesh, …], helden: { id: mesh }, schild } }, all invisible; o: the group they hang in
export function bauWohnungen(o, W) {
  return Object.fromEntries(Object.entries(W).map(([id, w]) => {
    const h = HAUS_GA[w.haus], s = h.S[0];
    const stufen = w.stufen.map((_, i) => { const f = new Form(); LAMPEN.length = 0; f.in(s.a[0], h.y + w.hoch, s.a[1], s.w, () => raum(f, w, i + 1)); licht(f, 0); return netz(f); });
    const helden = Object.fromEntries(Object.entries(HELD).map(([held, male]) => { const f = new Form(); LAMPEN.length = 0; f.in(s.a[0], h.y + w.hoch, s.a[1], s.w, () => { lampe(f, 2.4, 2.4, -6.4, 1.6); male(f, w.raum[0]); }); licht(f, 0); return [held, netz(f)]; }));
    // the sale board stands on the pavement beside the door
    const g = new Form(); g.in(s.a[0], h.y, s.a[1], s.w, () => { const x = w.tuer[0] + 1.0; for (const e of [-0.3, 0.3]) g.stab([x + e, -0.2, 0.9], [x + e, 1.15, 0.9], 0.05, F(EISEN), S.metall); g.k(x - 0.42, x + 0.42, 0.45, 1.15, 0.89, 0.95, F('#c4322c'), S.lack, '', 0.02); schrift(g, 'ROOM', x, 0.87, 0.96, 0.028, F(CREME), S.leucht, 0.01); schrift(g, 'FOR SALE', x, 0.62, 0.96, 0.019, F('#ffe9a8'), S.leucht, 0.01); });
    const schild = netz(g); for (const m of [...stufen, ...Object.values(helden), schild]) { m.visible = false; o.add(m); }
    return [id, { stufen, helden, schild }];
  }));
}
