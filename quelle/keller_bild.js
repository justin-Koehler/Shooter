// The picture of The Basement (data: wohnung.js): the room in its pit, the closed and the open windows, the glasses that dance when
// a train passes, what each hero leaves lying there, and outside on the facade the two low windows, the cellar doors and the board.
// Frame: x along the front, z < 0 inwards, y 0 = floor of the room. Its light is painted by raumlicht.js.
import * as THREE from 'three';
import { Form, S, F, lcg } from './brooklynform.js';
import { bauStoff } from './brooklynstoff.js';
import { schrift } from './schrift.js';

const EISEN = '#23262b', HOLZ = '#6a3f28', HELL = '#b98a5a', LEDER = '#7a4326', CREME = '#efe2c4', ROHR = '#8a8f8a', GOLD = '#d8a648', PI = Math.PI;
const BUNT = ['#a8382c', '#2f6a7a', '#d8962e', '#5a7a3a', '#6a4a7a'];

// an old mug / glass
const glas = (f, x, y, z, i) => f.zyl(x, z, y, y + 0.11 + (i % 2) * 0.03, 0.035, 0.042, 8, F(['#bfe0dc', '#d8c890', '#a8c8e0'][i % 3]), S.glas);

function raum(f, w) {
  const [x0, x1, z0, z1] = w.raum, D = w.decke, M = w.moebel, r = lcg(47), oben = w.boden + D;
  // floor boards and ceiling with joists and pipes
  for (let x = x0, j = 0; x < x1 - 0.01; x += 0.22, j++) f.k(x, Math.min(x + 0.215, x1), -0.05, 0.002, z0, z1, F('#6a4a34', 0.8 + ((j * 7) % 5) * 0.09), S.holz, 'u');
  f.k(x0, x1, D, D + 0.02, z0, z1, F('#8a7a66'), S.putz, 'o');
  for (let z = z0 + 0.55; z < z1 - 0.2; z += 1.05) f.k(x0, x1, D - 0.12, D, z, z + 0.14, F('#4a3426'), S.holz, 'o', 0.015);
  for (const [z, y, rr] of [[z0 + 0.16, D - 0.2, 0.07], [z0 + 0.34, D - 0.18, 0.04], [z1 - 0.95, D - 0.17, 0.05]]) { f.stab([x0, y, z], [x1, y, z], rr * 1.6, F(ROHR), S.metall); for (let x = x0 + 0.6; x < x1; x += 1.4) f.k(x, x + 0.06, y - rr, y + rr, z - rr, z + rr, F('#5a5048'), S.metall); }
  f.stab([x1 - 0.1, 0, z0 + 0.16], [x1 - 0.1, D - 0.2, z0 + 0.16], 0.1, F('#7a3a2c'), S.metall); f.zyl(x1 - 0.1, z0 + 0.16, 1.2, 1.26, 0.13, 0.13, 10, F('#c4322c'), S.lack);
  // walls; the front one with the two low windows
  const wand = (ax, az, bx, bz, loecher = []) => { const l = Math.hypot(bx - ax, bz - az); f.in(ax, 0, az, Math.atan2(-(bz - az), bx - ax), () => { f.wand(l, 0, D, loecher, F('#8a4a36'), S.ziegel); for (const q of loecher) f.laibung(q, 0.1, F(CREME, 0.8), S.stein); }); };
  wand(x0, z0, x1, z0); wand(x1, z0, x1, z1); wand(x1, z1, x0, z1, w.fenster.map(([a, b, u, o]) => [x1 - b, x1 - a, u, o])); wand(x0, z1, x0, z0);
  for (const [a, b, u] of w.fenster) f.k(a - 0.08, b + 0.08, u - 0.07, u, z1 - 0.12, z1, F(HOLZ), S.holz, '', 0.015);   // sills
  // the bricked-up supply tunnel behind the bed: an arch of other stones
  { const zm = z0 + 1.0; for (let i = 0; i <= 8; i++) { const a = i / 8 * PI, z = zm - Math.cos(a) * 0.62, y = 1.0 + Math.sin(a) * 0.62; f.k(x0, x0 + 0.05, y - 0.1, y + 0.1, z - 0.11, z + 0.11, F('#b3a590'), S.stein, 'l', 0.015); }
    for (const s of [-0.62, 0.62]) f.k(x0, x0 + 0.05, 0.55, 1.0, zm + s - 0.11, zm + s + 0.11, F('#b3a590'), S.stein, 'l', 0.015);
    for (let y = 0.6, j = 0; y < 1.45; y += 0.14, j++) for (let z = zm - 0.45 + (j % 2) * 0.1; z < zm + 0.3; z += 0.24) f.k(x0, x0 + 0.02, y, y + 0.12, z, z + 0.22, F('#5a5a56', 0.85 + r() * 0.3), S.stein, 'l'); }
  // the bed: a mattress on a frame nailed together from pallets
  { const [a, b, d, e] = M.bett;
    for (const y of [0.0, 0.14]) { for (let z = d + 0.05; z < e - 0.1; z += 0.22) f.k(a + 0.03, b - 0.03, y + 0.09, y + 0.12, z, z + 0.16, F(HELL, 0.8 + r() * 0.3), S.holz); for (const x of [a + 0.08, (a + b) / 2, b - 0.14]) f.k(x, x + 0.08, y, y + 0.09, d + 0.05, e - 0.05, F(HELL, 0.7), S.holz); }
    f.k(a + 0.06, b - 0.06, 0.26, 0.46, d + 0.06, e - 0.08, F(CREME), S.stoff, 'u', 0.07); f.k(a + 0.04, b - 0.04, 0.4, 0.5, d + 0.8, e - 0.05, F('#3f5a6a'), S.tuch, '', 0.04); for (let z = d + 1.0; z < e - 0.3; z += 0.34) f.k(a + 0.035, b - 0.035, 0.502, 0.508, z, z + 0.07, F('#c8862e'), S.tuch, 'u');
    f.k(a + 0.3, b - 0.35, 0.46, 0.6, d + 0.14, d + 0.55, F('#e8dccb'), S.stoff, '', 0.08); }
  // the worn leather sofa, facing the television and the windows
  { const [a, b, d, e] = M.sofa, c = F(LEDER), c2 = F(LEDER, 0.82);
    f.k(a, b, 0.08, 0.3, d, e, c2, S.lack, '', 0.06); for (let i = 0; i < 2; i++) { const x = a + 0.16 + i * (b - a - 0.32) / 2; f.k(x, x + (b - a - 0.34) / 2, 0.3, 0.47, d + 0.2, e + 0.02, c, S.lack, '', 0.08); }
    f.k(a, b, 0.3, 0.98, d, d + 0.24, c, S.lack, '', 0.11); for (const x of [a, b - 0.17]) f.k(x, x + 0.17, 0.08, 0.66, d + 0.05, e + 0.02, c2, S.lack, '', 0.08);
    for (const [x, y, z] of [[a + 0.45, 0.47, e - 0.2], [b - 0.6, 0.47, e - 0.35]]) f.k(x, x + 0.14, y, y + 0.006, z, z + 0.1, F(HELL), S.stoff, 'u');   // taped tears
    f.in(b - 0.33, 0.47, d + 0.34, -0.3, () => f.k(-0.17, 0.17, 0, 0.32, -0.06, 0.06, F('#c8862e'), S.tuch, '', 0.05));
    for (const x of [a + 0.08, b - 0.12]) f.k(x, x + 0.05, 0, 0.08, e - 0.1, e - 0.05, F(EISEN), S.metall); }
  // a rug
  for (const [o, k, y] of [[0, '#6a2a30', 0.012], [0.12, GOLD, 0.016], [0.24, '#3f4a5a', 0.02]]) f.k(10.5 + o, 12.9 - o, 0.002, y, -4.0 + o, -2.0 - o, F(k), S.tuch, 'u');
  // a cable drum for a table
  { const [a, b, d, e, h] = M.tisch, x = (a + b) / 2, z = (d + e) / 2; f.zyl(x, z, 0, 0.06, 0.34, 0.34, 14, F(HELL, 0.8), S.holz, 'ou'); f.zyl(x, z, 0.06, h - 0.06, 0.14, 0.14, 8, F(HOLZ), S.holz, ''); f.zyl(x, z, h - 0.06, h, 0.43, 0.43, 16, F(HELL), S.holz, 'ou');
    glas(f, x - 0.18, h, z + 0.05, 1); for (let i = 0; i < 3; i++) f.k(x + 0.02, x + 0.28, h + i * 0.028, h + 0.026 + i * 0.028, z - 0.2 + i * 0.02, z + 0.02 + i * 0.02, F(BUNT[i + 2]), S.stoff, 'u'); }
  // the old television on two crates
  { const [a, b, d, e] = M.fernseher; for (let i = 0; i < 2; i++) f.k(a + 0.08, b - 0.08, i * 0.2, i * 0.2 + 0.18, d + 0.04, e - 0.04, F(i ? '#3f6a5a' : '#8a5a30'), S.holz, '', 0.01);
    f.k(a + 0.16, b - 0.16, 0.4, 0.94, d + 0.02, e - 0.02, F('#4a3a30'), S.lack, '', 0.05); f.k(a + 0.22, b - 0.36, 0.47, 0.87, d, d + 0.02, F('#2a4a5a'), S.glas, 'v');
    for (let i = 0; i < 5; i++) f.k(a + 0.25, b - 0.39 - (i % 3) * 0.05, 0.5 + i * 0.07, 0.53 + i * 0.07, d - 0.004, d, F(i === 3 ? '#e8b060' : '#7ac0d8'), S.leucht, 'vlrou');
    for (const y of [0.76, 0.64]) f.kugel(b - 0.26, y, d, 0.028, 7, F('#c9c4b4'), S.metall);
    for (const s of [-1, 1]) f.stab([(a + b) / 2, 0.94, d + 0.25], [(a + b) / 2 + s * 0.3, 1.32, d + 0.3], 0.012, F(ROHR), S.metall); }
  // the kitchen: whatever cupboards the building had left
  { const [a, b, d, e, h] = M.kueche, farben = ['#3f6a5a', '#c8a24a', '#8a3a2c'];
    for (let i = 0; i < 3; i++) { const x = a + i * (b - a) / 3, u = x + (b - a) / 3 - 0.02; f.k(x, u, 0, h - 0.06 - (i === 1 ? 0.04 : 0), d, e - 0.04, F(farben[i]), S.lack, 'u', 0.015); f.k(x + 0.07, u - 0.07, 0.14, h - 0.2, e - 0.04, e - 0.025, F(farben[i], 1.2), S.lack, 'h', 0.01); f.k(u - 0.14, u - 0.11, 0.42, 0.56, e - 0.025, e, F(GOLD), S.metall); }
    f.k(a - 0.02, b, h - 0.06, h, d, e, F('#c8b8a0'), S.stein, '', 0.015);
    f.in(a + 0.33, h, d + 0.3, 0, () => { f.k(-0.22, 0.22, 0, 0.05, -0.19, 0.19, F(EISEN), S.metall); for (const x of [-0.11, 0.11]) f.zyl(x, 0, 0.05, 0.06, 0.07, 0.07, 10, F('#5a4a44'), S.metall); f.zyl(-0.11, 0, 0.06, 0.17, 0.09, 0.09, 10, F('#c9c9c4'), S.metall); f.stab([-0.11, 0.14, 0.09], [-0.11, 0.14, 0.24], 0.025, F(EISEN), S.metall); });
    f.k(a + 1.02, a + 1.38, h - 0.02, h + 0.005, d + 0.14, e - 0.1, F('#8a8f9a'), S.metall); f.stab([a + 1.2, h, d + 0.1], [a + 1.2, h + 0.24, d + 0.1], 0.025, F('#c9d0da'), S.metall); f.stab([a + 1.2, h + 0.24, d + 0.1], [a + 1.2, h + 0.2, d + 0.26], 0.025, F('#c9d0da'), S.metall);
    f.k(a, b, 1.62, 1.66, d, d + 0.3, F(HOLZ), S.holz, '', 0.01); for (const x of [a + 0.2, b - 0.24]) f.k(x, x + 0.04, 1.48, 1.62, d, d + 0.2, F(EISEN), S.metall); }
  { const [a, b, d, e, h] = M.kuehlschrank; f.k(a, b, 0.04, h, d, e, F('#d8d4c4'), S.lack, '', 0.08); f.k(a - 0.012, a, 1.05, 1.065, d + 0.03, e - 0.03, F('#8a8a80'), S.metall); for (const [y, l] of [[1.14, 0.28], [0.62, 0.34]]) f.k(a - 0.05, a - 0.015, y, y + l, e - 0.12, e - 0.08, F('#c9d0da'), S.metall);
    for (const [y, z, k] of [[1.3, d + 0.18, BUNT[0]], [0.9, d + 0.34, BUNT[1]], [1.22, d + 0.42, BUNT[2]]]) f.k(a - 0.008, a, y, y + 0.1, z, z + 0.08, F(k), S.lack, 'r'); }
  // wardrobe and workbench on the left wall
  { const [a, b, d, e, h] = M.schrank; f.k(a, b - 0.03, 0.08, h, d, e, F('#5a3a2a'), S.holz, 'u', 0.025); for (const s of [0, 1]) f.k(b - 0.03, b - 0.012, 0.18, h - 0.1, d + 0.04 + s * 0.33, d + 0.33 + s * 0.33, F('#6a4632'), S.holz, 'l', 0.01); for (const z of [(d + e) / 2 - 0.06, (d + e) / 2 + 0.04]) f.k(b - 0.012, b + 0.01, 0.95, 1.15, z, z + 0.025, F(GOLD), S.metall);
    for (const z of [d + 0.03, e - 0.08]) f.k(a, b - 0.1, 0, 0.08, z, z + 0.05, F(EISEN), S.metall); }
  { const [a, b, d, e, h] = M.werkbank; f.k(a, b, h - 0.09, h, d, e, F(HELL), S.holz, '', 0.015); for (const x of [a + 0.03, b - 0.1]) for (const z of [d + 0.03, e - 0.1]) f.k(x, x + 0.07, 0, h - 0.09, z, z + 0.07, F(EISEN), S.metall, 'u'); f.k(a + 0.05, b - 0.05, 0.22, 0.26, d + 0.05, e - 0.05, F(HOLZ), S.holz);
    f.k(a, a + 0.03, h + 0.18, h + 0.92, d + 0.05, e - 0.05, F('#9a7a4a'), S.holz, 'l'); for (let i = 0; i < 6; i++) { const z = d + 0.2 + i * 0.22; f.stab([a + 0.06, h + 0.82, z], [a + 0.06, h + 0.44 + (i % 3) * 0.1, z], 0.028, F(i % 2 ? ROHR : BUNT[i % 5]), S.metall); f.k(a + 0.04, a + 0.09, h + 0.76, h + 0.86, z - 0.05, z + 0.05, F(EISEN), S.metall); }
    f.k(b - 0.22, b - 0.04, h, h + 0.13, e - 0.3, e - 0.12, F('#3f6a5a'), S.metall, '', 0.02); f.k(a + 0.12, a + 0.44, h, h + 0.12, d + 0.14, d + 0.36, F('#a8382c'), S.lack, '', 0.02); f.zyl(a + 0.3, d + 0.8, h, h + 0.05, 0.09, 0.09, 9, F(ROHR), S.metall);
    f.stab([a + 0.1, h, d + 0.55], [a + 0.34, h + 0.4, d + 0.6], 0.02, F(EISEN), S.metall); f.zyl(a + 0.37, d + 0.61, h + 0.34, h + 0.45, 0.09, 0.04, 9, F('#c8862e'), S.lack, 'o'); }
  // the bathroom: painted boards, a toilet, a basin under a spotted mirror, a curtain for a door
  for (const [a, b, d, e, h] of [M.badwand_hinten, M.badwand_vorn, M.badwand]) { const lang = b - a > e - d; for (let q = lang ? a : d; q < (lang ? b : e) - 0.01; q += 0.16) f.k(lang ? q : a, lang ? Math.min(b, q + 0.152) : b, 0, h - 0.12, lang ? d : q, lang ? e : Math.min(e, q + 0.152), F('#7a9a8c', 0.82 + r() * 0.26), S.holz, 'u'); }
  { const [a, b, d, e] = M.klo, z = (d + e) / 2; f.zyl(a + 0.2, z, 0, 0.3, 0.11, 0.14, 10, F('#e8e4d8'), S.lack); f.zyl(a + 0.2, z, 0.3, 0.42, 0.14, 0.19, 12, F('#e8e4d8'), S.lack); f.k(b - 0.16, b - 0.02, 0.42, 0.8, z - 0.2, z + 0.2, F('#e8e4d8'), S.lack, '', 0.03); }
  f.k(14.2, x1, 0.78, 0.9, -2.6, -2.1, F('#e8e4d8'), S.lack, '', 0.05); f.stab([14.42, 0.3, -2.35], [14.42, 0.78, -2.35], 0.05, F(ROHR), S.metall); f.k(x1 - 0.03, x1, 1.2, 1.9, -2.58, -2.12, F(HOLZ), S.holz, 'r'); f.k(x1 - 0.036, x1 - 0.03, 1.25, 1.85, -2.54, -2.16, F('#b8d0d8'), S.glas, 'r');
  f.stab([13.04, 2.12, -3.27], [13.04, 2.12, -2.45], 0.02, F(ROHR), S.metall); for (let i = 0; i < 4; i++) f.k(13.0 + (i % 2) * 0.05, 13.04 + (i % 2) * 0.05, 0.12, 2.1, -3.26 + i * 0.1, -3.16 + i * 0.1, F('#c8b890', 0.9 + (i % 2) * 0.15), S.tuch);
  // up to the street: four steps and the door in the right wall
  for (let i = 0; i < 3; i++) f.k(x1 - 0.14 * (3 - i), x1, 0, 0.14 * (i + 1), -1.55, -0.45, F('#7a7468', 0.9 + i * 0.08), S.beton, 'u', 0.015);
  f.k(x1 - 0.05, x1, 0.42, 2.32, -1.48, -0.52, F('#2f5a48'), S.lack, 'r', 0.015); f.kugel(x1 - 0.08, 1.35, -0.66, 0.04, 7, F(GOLD), S.metall); f.k(x1 - 0.08, x1, 2.32, 2.42, -1.56, -0.44, F(HOLZ), S.holz, 'r');
  // things of a life: coat hooks, posters, a radiator under the windows, a plant that survives, the neon tube
  for (const z of [-4.2, -3.6]) { f.k(x1 - 0.03, x1, 1.25, 1.95, z - 0.28, z + 0.28, F(CREME), S.stoff, 'r'); f.k(x1 - 0.036, x1 - 0.03, 1.55, 1.86, z - 0.22, z + 0.22, F(BUNT[z < -4 ? 1 : 0]), S.lack, 'r'); }
  for (let i = 0; i < 10; i++) f.k(9.5 + i * 0.09, 9.55 + i * 0.09, 0.14, 0.7, z1 - 0.14, z1 - 0.05, F('#b0a890'), S.metall, '', 0.012);
  f.zyl(12.35, -0.35, 0, 0.28, 0.12, 0.16, 10, F('#a85a38'), S.stein); for (let i = 0; i < 8; i++) f.kugel(12.35 + Math.cos(i * 2.4) * 0.11, 0.36 + (i % 4) * 0.09, -0.35 + Math.sin(i * 2.4) * 0.11, 0.08, 7, F(['#4f6a35', '#6f8a35'][i % 2]), S.gras);
  f.k(11.05, 12.35, D - 0.15, D - 0.12, -2.48, -2.32, F('#d8d8d0'), S.lack); f.stab([11.12, D - 0.17, -2.4], [12.28, D - 0.17, -2.4], 0.045, F('#dff8ee'), S.leucht); for (const x of [11.15, 12.25]) f.stab([x, D, -2.4], [x, D - 0.13, -2.4], 0.01, F(EISEN), S.metall);
  // lamps one can see: by the sofa, beside the bed, over the stove
  f.stab([12.82, 0, -4.7], [12.75, 1.45, -4.55], 0.03, F(EISEN), S.metall); f.zyl(12.75, -4.55, 1.38, 1.62, 0.19, 0.11, 10, F('#c8702e'), S.stoff, ''); f.kugel(12.75, 1.45, -4.55, 0.06, 8, F('#ffdf9f'), S.leucht);
  f.k(8.72, 9.12, 0, 0.5, -2.98 - 0.0, -2.92, F(HOLZ), S.holz); f.stab([9.05, 0.5, -4.8], [9.05, 1.0, -4.72], 0.02, F(EISEN), S.metall); f.zyl(9.05, -4.7, 1.0, 1.18, 0.12, 0.07, 10, F('#d8a648'), S.stoff, ''); f.kugel(9.05, 1.06, -4.7, 0.045, 8, F('#ffe6b0'), S.leucht);
  f.k(13.2, 13.6, 1.56, 1.62, -4.9, -4.5, F(EISEN), S.metall); f.kugel(13.4, 1.55, -4.6, 0.05, 8, F('#ffe6b0'), S.leucht);
  return oben;
}

// what a hero leaves about the place (Justin, 31.12.)
const HELD = {
  funke(f, w) {
    const x1 = w.raum[1];   // the axe by the door, the station jacket on its hook
    f.stab([x1 - 0.16, 0, -1.72], [x1 - 0.04, 0.98, -1.74], 0.04, F(HOLZ), S.holz); f.k(x1 - 0.12, x1 - 0.02, 0.82, 1.02, -1.9, -1.68, F('#c4322c'), S.lack, '', 0.02); f.k(x1 - 0.11, x1 - 0.03, 0.84, 1.0, -1.97, -1.9, F('#c9d0da'), S.metall);
    f.kugel(x1 - 0.05, 1.82, -0.28, 0.035, 7, F(GOLD), S.metall); f.k(x1 - 0.14, x1 - 0.02, 0.95, 1.78, -0.46, -0.12, F('#2f3a4a'), S.tuch, '', 0.06); for (const y of [1.12, 1.45]) f.k(x1 - 0.146, x1 - 0.14, y, y + 0.05, -0.45, -0.13, F('#e8d84a'), S.lack, 'r');
  },
  chalk(f, w) {
    const z = w.raum[2] + 0.014, strich = (p, q, c) => f.stab([p[0], p[1], z], [q[0], q[1], z], 0.028, F(c), S.leucht), zug = (P, c) => { for (let i = 1; i < P.length; i++) strich(P[i - 1], P[i], c); };
    zug([[11.0, 1.2], [10.92, 1.82], [11.22, 1.58], [11.45, 1.98], [11.68, 1.58], [11.98, 1.82], [11.9, 1.2], [11.0, 1.2]], '#ffd23e'); zug([[12.15, 1.4], [12.5, 1.62], [12.3, 1.74]], '#4ae0e8'); zug([[12.5, 1.62], [12.32, 1.5]], '#4ae0e8');
    ['#e8468a', '#4ae0e8', '#ffd23e'].forEach((c, i) => f.stab([11.82 + i * 0.07, 0.44, -2.95 + i * 0.03], [11.95 + i * 0.07, 0.44, -2.9], 0.022, F(c), S.lack));
  },
  ori(f, w) {
    const D = w.decke, kranich = (cx, cy, cz, c) => { const k = F(c), P = (a, b, d) => [cx + a, cy + b, cz + d]; for (const e of [-1, 1]) f.dreieck(P(0, 0, -0.05), P(0, 0, 0.05), P(e * 0.14, 0.08, 0), k, S.stoff, [0, 1, 0]); f.dreieck(P(0, 0, 0.04), P(0, 0.02, 0.14), P(0, -0.02, 0.04), k, S.stoff, [1, 0, 0]); f.dreieck(P(0, 0, -0.04), P(0, 0.09, -0.12), P(0, -0.02, -0.04), k, S.stoff, [1, 0, 0]); };
    ['#f6f2e8', '#e8a0a0', '#9fd0e8', '#ffe27a', '#f6f2e8'].forEach((c, i) => { const x = 9.5 + i * 0.27, z = -3.4 - (i % 2) * 0.25, y = 1.95 - (i % 3) * 0.14; f.stab([x, D, z], [x, y, z], 0.004, F(CREME), S.stoff); kranich(x, y, z, c); });
    f.kugel(11.9, 0.5, -2.7, 0.09, 10, F('#4a6a5a'), S.lack, 0.075); f.stab([11.97, 0.5, -2.7], [12.08, 0.57, -2.7], 0.02, F('#4a6a5a'), S.lack);
  },
};

// outside: the two low windows behind their bars, the cellar doors in the pavement, a house number
function fassade(f, w, gehweg) {
  const u = -w.boden + gehweg;   // the pavement, in the frame of the room
  for (const [a, b, y0, y1] of w.fenster) { for (const [p, q, s, t] of [[a - 0.09, b + 0.09, y0 - 0.06, y0], [a - 0.09, b + 0.09, y1, y1 + 0.07], [a - 0.09, a, y0, y1], [b, b + 0.09, y0, y1]]) f.k(p, q, s, t, 0.122, 0.17, F('#d8c8a8'), S.stein, 'h'); for (let x = a + 0.2; x < b - 0.05; x += 0.28) f.k(x, x + 0.025, y0, y1, 0.14, 0.165, F(EISEN), S.metall, 'h'); }
  const [tx] = w.tuer;
  for (const s of [-1, 1]) { const a = s < 0 ? tx - 0.55 : tx + 0.01; f.k(a, a + 0.54, u - 0.02, u + 0.035, 0.16, 1.2, F('#4a524e'), S.metall, 'u', 0.012); for (let z = 0.3; z < 1.1; z += 0.2) f.k(a + 0.06, a + 0.48, u + 0.035, u + 0.045, z, z + 0.05, F('#6a726e'), S.metall, 'u'); f.kugel(tx + s * 0.1, u + 0.06, 0.72, 0.035, 7, F(ROHR), S.metall); }
  for (const x of [tx - 0.62, tx + 0.58]) for (const z of [0.18, 1.2]) f.stab([x, u, z], [x, u + 0.85, z], 0.035, F(EISEN), S.metall);
  for (const x of [tx - 0.62, tx + 0.58]) f.stab([x, u + 0.85, 0.18], [x, u + 0.85, 1.2], 0.035, F(EISEN), S.metall);
  f.k(tx - 0.56, tx + 0.52, u + 1.35, u + 1.66, 0.125, 0.16, F('#23333a'), S.lack, 'h', 0.01); schrift(f, 'BASEMENT', tx - 0.02, u + 1.43, 0.172, 0.021, F(CREME), S.leucht, 0.01);
}

// → the same shape as bauWohnungen: { stufen, helden, schild } plus the windows and the glasses; gehweg: world height of the pavement
export function bauKeller(o, w, gehweg) {
  const s = w.s, netz = (male) => { const f = new Form(); f.in(s.a[0], w.boden, s.a[1], s.w, () => male(f)); const m = new THREE.Mesh(f.geometrie(), bauStoff()); m.receiveShadow = true; o.add(m); return m; };
  netz((f) => { raum(f, w); fassade(f, w, gehweg); });
  const helden = Object.fromEntries(Object.entries(HELD).map(([id, male]) => { const m = netz((f) => male(f, w)); m.visible = false; return [id, m]; }));
  const schild = netz((f) => { const x = w.tuer[0] - 1.35, u = -w.boden + gehweg; for (const e of [-0.3, 0.3]) f.stab([x + e, u - 0.2, 0.7], [x + e, u + 0.95, 0.7], 0.045, F(EISEN), S.metall); f.k(x - 0.44, x + 0.44, u + 0.35, u + 0.95, 0.69, 0.74, F('#c4322c'), S.lack, '', 0.015); schrift(f, 'FOR SALE', x, u + 0.66, 0.75, 0.018, F(CREME), S.leucht, 0.01); schrift(f, 'BASEMENT', x, u + 0.45, 0.75, 0.017, F('#ffe9a8'), S.leucht, 0.01); });
  // closed: a pane and a cross in each window; open: the casements tipped into the room
  const fluegel = (offen) => (f) => { for (const [a, b, y0, y1] of w.fenster) f.in((a + b) / 2, y0, w.raum[3] - 0.015, 0, () => { const h = y1 - y0, l = (b - a) / 2, c = F(HOLZ), dz = offen ? -h * 0.7 : 0, dy = offen ? h * 0.72 : h;
    for (const [p, q] of [[[-l, 0, 0], [l, 0, 0]], [[-l, dy, dz], [l, dy, dz]], [[-l, 0, 0], [-l, dy, dz]], [[l, 0, 0], [l, dy, dz]], [[0, 0, 0], [0, dy, dz]]]) f.stab(p, q, 0.035, c, S.holz); }); };
  const fenster = netz(fluegel(false)), offen = netz(fluegel(true)); offen.visible = false;
  const scheiben = new THREE.MeshBasicMaterial({ color: 0x9fc4d0, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide });
  for (const [a, b, y0, y1] of w.fenster) { const p = new THREE.Mesh(new THREE.PlaneGeometry(b - a, y1 - y0), scheiben); p.position.set(s.a[0] + s.dx * (a + b) / 2 - s.nx * -(w.raum[3] - 0.01), w.boden + (y0 + y1) / 2, s.a[1] + s.dz * (a + b) / 2 - s.nz * -(w.raum[3] - 0.01)); p.rotation.y = s.w; fenster.add(p); }
  const [ka, kb, kd] = w.moebel.kueche;
  const glaeser = netz((f) => { for (let i = 0; i < 9; i++) glas(f, ka + 0.16 + i * (kb - ka - 0.3) / 8, 1.66, kd + 0.15 + (i % 2) * 0.05, i); });
  return { stufen: [], helden, schild, fenster, offen, glaeser };
}
