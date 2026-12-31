// The three small shops on the east side of the model block, as a picture: rooms, what stands outside, the people behind the
// counters. Data: stadt_laeden.js; hung in by stadt_ga_innen.js and stadt_ga_bild.js. Frame: x along the front, z < 0 inwards.
import * as THREE from 'three';
import { S, F } from './brooklynform.js';
import { DING } from './brooklynauslage.js';
import { waren } from './brooklynhaus.js';
import { schrift } from './schrift.js';
import { fahrrad } from './brooklyngehweg.js';
import { figurNetz } from './leute.js';
import { HAUS_GA, lokalGA } from './stadt_grandavenue.js';

const EISEN = '#23262b', GOLD = '#e8b04a', CREME = '#fff0d2', HOLZ = '#9a6238', HELL = '#c98a4a', PI = Math.PI;
const BUNT = ['#e0452f', '#ffc63e', '#2f8fd0', '#e8468a', '#3f9d58', '#7a4fc0'], bunt = (i) => F(BUNT[i % BUNT.length]);
export const STIL_LAEDEN = {   // floor [colour, surface], lower wall, upper wall, ceiling
  spaetschicht: [['#c98a4a', 'holz'], '#1f4f6a', '#f0b860', '#f6dca8'], restwert: [['#7a6a5c', 'stein'], '#4a3424', '#a87a52', '#6a5444'], pixel: [['#8a5a9a', 'stoff'], '#2b2350', '#f0b86a', '#3a2a5a'],
};

// things used more than once
const ding = (f, n, x, y, z, a, r, ...e) => f.in(x, y, z, a, () => DING[n](f, S.lack, r, ...e));
function glocke(f, x) { f.stab([x, 3.05, -0.34], [x, 3.05, -0.62], 0.03, F(EISEN), S.metall); f.zyl(x, -0.62, 2.84, 3.0, 0.13, 0.05, 10, F(GOLD), S.metall, 'ou'); f.kugel(x, 2.83, -0.62, 0.035, 6, F(GOLD), S.metall); }
function bord(f, l, y, t = 0.34) { f.k(0, l, y - 0.05, y, 0, t, F('#7a4228'), S.holz, 'h', 0.01); }
function kisten(f, x, z, n, r) { for (let i = 0; i < n; i++) f.in(x + (r() - 0.5) * 0.08, i * 0.3, z, (r() - 0.5) * 0.3, () => { const c = bunt(i * 2 + 1); f.k(-0.28, 0.28, 0, 0.06, -0.2, 0.2, c, S.lack, 'u'); for (const [a, b, d, e] of [[-0.28, -0.24, -0.2, 0.2], [0.24, 0.28, -0.2, 0.2], [-0.24, 0.24, -0.2, -0.16], [-0.24, 0.24, 0.16, 0.2]]) f.k(a, b, 0.06, 0.27, d, e, c, S.lack); for (let k = 0; k < 6; k++) f.zyl(-0.15 + (k % 3) * 0.15, -0.07 + (k / 3 | 0) * 0.14, 0.06, 0.34, 0.035, 0.015, 7, F('#3f7a3a'), S.glas); }); }

export const RAUM_LAEDEN = {
  // the kiosk: narrow aisles, a radio, fridges, newspapers
  spaetschicht(f, M, r, ort, { tresen, kasse, haenge, roehre }) {
    glocke(f, 4.5);
    // partition to the store room with its door and a bead curtain
    { const [x0, x1, z0, z1, h] = M.lager; f.k(x0, 6.2, 0, h, z0, z1, F('#f0b860'), S.putz, 'u'); f.k(7.4, M.lager2[1], 0, h, z0, z1, F('#f0b860'), S.putz, 'u'); f.k(6.2, 7.4, 2.4, h, z0, z1, F('#f0b860'), S.putz); f.k(6.2, 7.4, 0, 2.4, z0, z0 + 0.04, F('#4a2a1c'), S.holz, 'hu'); for (let i = 0; i < 9; i++) f.stab([6.27 + i * 0.133, 2.4, z1], [6.27 + i * 0.133, 0.7 + (i % 3) * 0.12, z1], 0.035, bunt(i), S.lack); }
    // counter with radio, gum stand, lottery tickets, till; behind it sweets up to the ceiling
    tresen(f, M.theke, '#c4322c', '#e6d0a8'); { const [x0, x1, z0, z1, h] = M.theke, m = (x0 + x1) / 2; kasse(f, m, h, z0 + 0.75, -PI / 2);
      f.in(m, h, z1 - 0.55, -PI / 2 + 0.25, () => { f.k(-0.3, 0.3, 0, 0.3, -0.1, 0.1, F('#2f8f9a'), S.lack, 'u', 0.04); for (const x of [-0.17, 0.17]) f.kugel(x, 0.15, 0.1, 0.085, 8, F(EISEN), S.stoff); f.k(-0.06, 0.06, 0.19, 0.25, 0.1, 0.11, F('#ffe6a0'), S.leucht, 'h'); f.stab([0.24, 0.3, 0], [0.42, 0.75, -0.05], 0.015, F('#c9d0da'), S.metall); });
      f.in(m - 0.1, h, z0 + 1.35, -PI / 2, () => { f.k(-0.36, 0.36, 0, 0.08, -0.16, 0.16, F(HELL), S.holz, 'u'); for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) f.k(-0.34 + i * 0.115, -0.24 + i * 0.115, 0.08 + j * 0.09, 0.16 + j * 0.09, -0.1, 0.1, bunt(i + j * 3), S.lack, 'u', 0.01); });
      f.in(m, h, z0 + 0.25, -PI / 2, () => { f.k(-0.22, 0.22, 0, 0.42, -0.04, 0.02, F('#f5e663'), S.lack, 'u', 0.02); for (let i = 0; i < 6; i++) f.k(-0.18 + (i % 3) * 0.13, -0.07 + (i % 3) * 0.13, 0.06 + (i / 3 | 0) * 0.17, 0.2 + (i / 3 | 0) * 0.17, 0.02, 0.035, bunt(i), S.lack, 'h'); }); }
    f.in(8.68, 0, -6.3, -PI / 2, () => { waren(f, 0, 5.4, 1.1, 2.7, 0.0, r, 0.3); f.k(0, 5.4, 0, 1.0, 0, 0.45, F('#7a4228'), S.holz, 'hu', 0.02); for (let i = 0; i < 8; i++) ding(f, 'glas', 0.35 + i * 0.66, 1.0, 0.25, 0, r); });
    // fridges along the partition
    { const [x0, x1, z0, z1, H] = M.kuehl, n = 4, b = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + i * b, e = a + b; f.k(a, e, 0, H, z0, z0 + 0.1, F('#e6e2ea'), S.lack, 'u'); f.k(a, a + 0.06, 0, H, z0 + 0.1, z1, F('#c4322c'), S.lack); f.k(e - 0.06, e, 0, H, z0 + 0.1, z1, F('#c4322c'), S.lack); f.k(a, e, 0, 0.22, z0 + 0.1, z1, F('#c4322c'), S.lack, 'u'); f.k(a, e, H - 0.26, H, z0 + 0.1, z1, F('#c4322c'), S.lack); f.k(a + 0.1, e - 0.1, H - 0.21, H - 0.06, z1, z1 + 0.012, F('#fff6dc'), S.leucht, 'h');
        f.quad([a + 0.06, 0.22, z0 + 0.12], [e - 0.06, 0.22, z0 + 0.12], [e - 0.06, H - 0.26, z0 + 0.12], [a + 0.06, H - 0.26, z0 + 0.12], F('#d8f0ff'), S.leucht, [0, 0, 1]); for (let j = 0; j < 4; j++) { const y = 0.3 + j * 0.44; f.k(a + 0.06, e - 0.06, y - 0.03, y, z0 + 0.12, z1 - 0.08, F('#c9d0da'), S.metall); for (let q = 0; q < 8; q++) { const x = a + 0.15 + q * (b - 0.3) / 7, c = bunt(q + j * 2 + i); if (j % 2) { f.zyl(x, z1 - 0.2, y, y + 0.17, 0.05, 0.05, 7, c, S.lack); } else { f.zyl(x, z1 - 0.2, y, y + 0.2, 0.052, 0.052, 7, c, S.glas); f.zyl(x, z1 - 0.2, y + 0.2, y + 0.3, 0.02, 0.02, 5, c, S.glas); } } } f.stab([e - 0.14, 0.7, z1 + 0.03], [e - 0.14, 1.5, z1 + 0.03], 0.035, F('#c9d0da'), S.metall); ort.g.m = f.m; ort.g.quad([a + 0.06, 0.22, z1], [e - 0.06, 0.22, z1], [e - 0.06, H - 0.26, z1], [a + 0.06, H - 0.26, z1], F('#cfe6ea'), 0); } }
    // ice chest with a glass lid, a postcard spinner by the door, bundled papers
    { const [x0, x1, z0, z1, h] = M.truhe; f.k(x0, x1, 0, h - 0.06, z0, z1, F('#eef0f4'), S.lack, 'u', 0.08); f.k(x0 + 0.04, x1 - 0.04, h - 0.06, h, z0 + 0.04, z1 - 0.04, F('#9fd0e8'), S.glas, '', 0.02); f.k(x0, x1, 0.34, 0.5, z1, z1 + 0.015, F('#2f8fd0'), S.lack, 'h'); schrift(f, 'ICE', (x0 + x1) / 2, 0.55, z1 + 0.02, 0.045, F('#c4322c'), S.lack, 0.01); }
    f.zyl(2.6, -1.5, 0, 1.5, 0.025, 0.025, 6, F(EISEN), S.metall); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) f.in(2.6, 0.55 + j * 0.25, -1.5, i * PI / 2 + j * 0.4, () => f.k(-0.09, 0.09, 0, 0.2, 0.14, 0.155, bunt(i + j * 2), S.stoff));
    for (let i = 0; i < 4; i++) f.in(1.2 + (i % 2) * 0.1, i * 0.13, -7.3, i * 0.4, () => { f.k(-0.22, 0.22, 0, 0.12, -0.3, 0.3, F('#d8cfb8'), S.stoff, 'u', 0.015); f.k(-0.02, 0.02, 0.12, 0.128, -0.3, 0.3, F('#c4322c'), S.stoff); });
    // newspapers on a slanted rack
    { const [x0, , z0, z1] = M.zeitungen, l = z1 - z0; f.in(x0, 0, z1, PI / 2, () => { f.k(0, l, 0, 0.35, 0, 0.45, F('#7a4228'), S.holz, 'u', 0.02); for (let j = 0; j < 3; j++) { const y = 0.35 + j * 0.36; f.k(0, l, y, y + 0.06, 0, 0.42 - j * 0.1, F(HELL), S.holz, 'h'); for (let i = 0; i < 6; i++) ort.tafeln.push({ name: ['zeitung1', 'zeitung2', 'zeitung3'][(i + j) % 3], m: f.m.clone(), x: 0.3 + i * 0.56, y: y + 0.27, z: 0.34 - j * 0.1, b: 0.3, h: 0.4 }); } }); }
    // the snack shelf in the middle, drink crates, a coffee machine
    for (const [x0, x1, z0, z1, h] of M.regale) { const l = z1 - z0; f.k(x0, x1, 0, 0.16, z0, z1, F('#1f4f6a'), S.lack, 'u'); f.k((x0 + x1) / 2 - 0.02, (x0 + x1) / 2 + 0.02, 0.16, h, z0, z1, F(CREME), S.lack); f.in(x0 + 0.3, 0, z0, -PI / 2, () => waren(f, 0, l, 0.2, h, 0.0, r, 0.28)); f.in(x1 - 0.3, 0, z1, PI / 2, () => waren(f, 0, l, 0.2, h, 0.0, r, 0.28)); f.k(x0, x1, h, h + 0.04, z0, z1, F(HOLZ), S.holz); for (let i = 0; i < 4; i++) ding(f, 'tuete', (x0 + x1) / 2, h + 0.04, z0 + 0.4 + i * 0.7, 0.4 * i, r, BUNT[i]); }
    kisten(f, 5.75, -8.2, 4, r); kisten(f, 0.7, -5.2, 3, r); kisten(f, 0.7, -5.75, 2, r); kisten(f, 8.2, -6.6, 3, r);
    f.in(8.2, 0, -7.7, -PI / 2, () => { f.k(-0.4, 0.4, 0, 0.9, -0.3, 0.3, F('#7a4228'), S.holz, 'u', 0.02); f.k(-0.28, 0.28, 0.9, 1.5, -0.24, 0.2, F('#c4322c'), S.lack, 'u', 0.06); f.k(-0.1, 0.1, 1.28, 1.38, 0.2, 0.22, F('#7fe0d8'), S.leucht, 'h'); for (let i = 0; i < 3; i++) ding(f, 'tasse', -0.2 + i * 0.2, 0.9, 0.26, 0, r); });
    // in the window: cans, crates and the evening paper, seen from the street
    for (const x of [1.0, 1.9, 2.8, 6.4, 7.3]) { f.k(x - 0.38, x + 0.38, 0, 0.62, -0.75, -0.36, F(HOLZ), S.holz, 'u', 0.02); if (x < 3) ding(f, 'dosen', x, 0.62, -0.55, 0, r, BUNT[x * 3 % 6 | 0]); else ding(f, 'stapel', x, 0.62, -0.55, 0.2, r, 3); }
    f.in(2.0, 0, -8.38, 0, () => ort.tafeln.push({ name: 'brett', m: f.m.clone(), x: 5.6, y: 2.9, z: 0.04, b: 0.9, h: 0.68 })); ort.tafeln.push({ name: 'p5', m: f.m.clone(), x: 5.75, y: 1.9, z: -8.47, b: 0.6, h: 0.9 });
    // Nora's things: photos over the newspapers, a small television, price tags, the regulator for Oskar, a can lid on a shelf
    f.in(0.31, 0, -1.2, PI / 2, () => { for (const [x, y, b, h] of [[0.1, 2.05, 0.42, 0.32], [0.65, 2.25, 0.3, 0.4], [1.1, 1.95, 0.46, 0.34], [1.7, 2.2, 0.34, 0.26], [2.2, 2.0, 0.3, 0.42], [2.65, 2.3, 0.44, 0.3]]) { f.k(x, x + b, y, y + h, 0, 0.03, F(GOLD), S.metall, 'h', 0.01); f.k(x + 0.035, x + b - 0.035, y + 0.035, y + h - 0.035, 0.03, 0.035, F('#e8d8c0'), S.lack, 'h'); f.kugel(x + b / 2, y + h * 0.52, 0.04, h * 0.14, 6, F('#c4785a'), S.stoff); f.k(x + b * 0.28, x + b * 0.72, y + 0.04, y + h * 0.36, 0.035, 0.045, bunt(x * 7 | 0), S.stoff, 'h'); } });
    f.in(8.4, 2.75, -0.75, -PI / 4, () => { f.stab([0, 0.2, -0.35], [0, 0.2, 0], 0.06, F(EISEN), S.metall); f.k(-0.34, 0.34, -0.04, 0.46, -0.05, 0.14, F('#2a2630'), S.lack, '', 0.04); f.k(-0.28, 0.28, 0.03, 0.39, 0.14, 0.145, F('#8fd8ff'), S.leucht, 'h'); });
    for (const [x0, x1, z0, z1, h] of M.regale) for (let i = 0; i < 4; i++) for (const x of [x0 - 0.012, x1 + 0.012]) f.k(x - 0.006, x + 0.006, 0.34 + (i % 2) * 0.55, 0.42 + (i % 2) * 0.55, z0 + 0.3 + i * 0.65, z0 + 0.52 + i * 0.65, F('#fff6d8'), S.stoff);
    f.in(6.55, M.theke[4], -2.3, -PI / 2, () => { f.k(-0.16, 0.16, 0, 0.14, -0.12, 0.12, F('#b98a5a'), S.stoff, 'u', 0.01); schrift(f, 'OSKAR', 0, 0.035, 0.122, 0.012, F('#2a2438'), S.lack, 0.004); });
    { const [x0, x1, z0] = M.regale[0]; f.zyl((x0 + x1) / 2, z0 + 0.5, M.regale[0][4], M.regale[0][4] + 0.035, 0.06, 0.06, 10, F('#42dccb'), S.lack); }
    // the delivery door to the yard and the little store behind the bead curtain
    for (const [x, z, n] of [[1.0, -12.0, 3], [1.8, -12.1, 2], [2.7, -12.2, 4], [3.6, -12.0, 1], [8.1, -11.9, 3], [8.1, -10.9, 2]]) kisten(f, x, z, n, r);
    f.k(6.15, 7.45, 2.82, 3.05, -12.68, -12.62, F('#3f9d58'), S.leucht, 'h'); schrift(f, 'YARD', 6.8, 2.86, -12.6, 0.022, F('#fff6dc'), S.leucht, 0.008);
    for (const z of [-1.8, -4.4, -6.8]) haenge(f, 4.4, z, '#e8a03a', 2.6, 0.32); for (const z of [-2.6, -5.8]) haenge(f, 7.6, z, '#c4322c'); for (const z of [-2.4, -6]) haenge(f, 1.4, z, '#e8b04a');
  },
  // the junk shop: a rummage crate, a workbench, old machines
  restwert(f, M, r, ort, { tresen, kasse, haenge, roehre }) {
    glocke(f, 4);
    // the rummage crate: planks, junk heaped high, a sign
    { const [x0, x1, z0, z1, h] = M.wuehl, m = (x0 + x1) / 2; for (const [a, b, c, d] of [[x0, x1, z0, z0 + 0.07], [x0, x1, z1 - 0.07, z1], [x0, x0 + 0.07, z0, z1], [x1 - 0.07, x1, z0, z1]]) for (let j = 0; j < 3; j++) f.k(a, b, 0.14 + j * 0.24, 0.34 + j * 0.24, c, d, F('#b98a5a', 0.85 + j * 0.1), S.holz, '', 0.01); f.k(x0 + 0.05, x1 - 0.05, 0.1, 0.55, z0 + 0.05, z1 - 0.05, F('#5a4a40'), S.stoff, 'u');
      for (let i = 0; i < 60; i++) f.in(x0 + 0.2 + r() * (x1 - x0 - 0.4), 0.55 + r() * 0.28, z0 + 0.2 + r() * (z1 - z0 - 0.4), r() * PI, () => { const k = i % 5, c = bunt(i); if (k === 0) f.zyl(0, 0, 0, 0.05, 0.11, 0.11, 9, F('#c9a24a'), S.metall); else if (k === 1) f.stab([-0.16, 0, 0], [0.16, 0.08 * r(), 0], 0.035, F('#c9d0da'), S.metall); else if (k === 2) f.kugel(0, 0.04, 0, 0.07, 7, c, S.lack); else f.k(-0.1, 0.1, 0, 0.06 + r() * 0.08, -0.07, 0.07, c, S.lack, 'u', 0.015); });
      f.stab([m, h, z1 - 0.05], [m, h + 0.45, z1 - 0.05], 0.03, F(HOLZ), S.holz); f.k(m - 0.4, m + 0.4, h + 0.32, h + 0.6, z1 - 0.07, z1 - 0.03, F('#2a2438'), S.holz); schrift(f, 'RUMMAGE', m, h + 0.4, z1 - 0.02, 0.02, F('#ffe9a8'), S.leucht, 0.015); }
    // workbench with vice and lamp, tools on the wall
    { const [x0, x1, z0, z1, h] = M.bank, l = z1 - z0; f.k(x0, x1, h - 0.1, h, z0, z1, F(HELL), S.holz, '', 0.02); for (const z of [z0 + 0.1, (z0 + z1) / 2, z1 - 0.1]) for (const x of [x0 + 0.08, x1 - 0.08]) f.k(x - 0.05, x + 0.05, 0, h - 0.1, z - 0.05, z + 0.05, F(EISEN), S.metall); f.k(x0 + 0.05, x1 - 0.05, 0.28, 0.33, z0 + 0.1, z1 - 0.1, F('#8a5a38'), S.holz); for (let i = 0; i < 6; i++) f.k(x0 + 0.15, x1 - 0.15, 0.33, 0.45 + r() * 0.25, z0 + 0.25 + i * 0.75, z0 + 0.8 + i * 0.75, bunt(i + 1), S.metall, 'u', 0.03);
      f.k(x1 - 0.32, x1 - 0.06, h, h + 0.16, z1 - 0.6, z1 - 0.3, F('#2f5f9a'), S.metall, 'u', 0.02); f.stab([x1 - 0.5, h + 0.12, z1 - 0.45], [x1 + 0.08, h + 0.12, z1 - 0.45], 0.03, F('#c9d0da'), S.metall); ding(f, 'lampe', x0 + 0.35, h, z0 + 0.5, 0.5, r); ding(f, 'oel', x0 + 0.3, h, z0 + 1.2, 0, r); ding(f, 'spieler', x0 + 0.42, h, z0 + 2.3, PI / 2, r);
      f.in(0.31, 0, z1, PI / 2, () => { f.k(0, l, 1.25, 2.55, 0, 0.04, F('#c8a46a'), S.holz, 'h'); for (let i = 0; i < 4; i++) ding(f, 'werkzeug', 0.6 + i * 1.2, 1.55, 0.06, 0, r); bord(f, l, 2.95); for (let i = 0; i < 9; i++) ding(f, 'dose', 0.25 + i * 0.52, 2.95, 0.17, 0, r, BUNT[i % 6]); }); }
    // shelves of old sets: tubes, radios, a toy robot
    for (const [x0, x1, z0, z1, H] of M.regale) { const l = z1 - z0; f.in(x1, 0, z0, -PI / 2, () => { for (const x of [0, l / 2, l]) f.k(x - 0.04, x + 0.04, 0, H, 0, x1 - x0, F(EISEN), S.metall); for (const y of [0.25, 0.95, 1.65, 2.35]) f.k(0, l, y - 0.05, y, 0, x1 - x0, F('#7a5232'), S.holz, 'h', 0.01);
        for (const [j, y] of [0.25, 0.95, 1.65].entries()) for (let i = 0; i < 6; i++) { const x = 0.45 + i * (l - 0.9) / 5, k = (i + j * 2) % 4; if (k < 2) f.in(x, y, 0.4, 0, () => { f.k(-0.32, 0.32, 0, 0.5, -0.25, 0.22, F(['#8a6a4a', '#c9c2b0', '#4a6a78'][(i + j) % 3]), S.lack, 'u', 0.05); f.k(-0.24, 0.12, 0.09, 0.41, 0.22, 0.235, F((i + j) % 3 ? '#35505a' : '#7fe0d8'), (i + j) % 3 ? S.glas : S.leucht, 'h'); for (const q of [0.33, 0.17]) f.kugel(0.22, q, 0.23, 0.035, 6, F(EISEN), S.metall); }); else if (k === 2) ding(f, 'verstaerker', x, y, 0.4, 0.15, r); else ding(f, 'kartons', x, y, 0.4, 0, r, 6); } });
      f.in((x0 + x1) / 2, H, z1 - 0.5, -PI / 2, () => { f.k(-0.18, 0.18, 0.22, 0.62, -0.12, 0.12, F('#c9d0da'), S.metall, '', 0.05); f.k(-0.14, 0.14, 0.64, 0.88, -0.1, 0.1, F('#c9d0da'), S.metall, '', 0.04); for (const x of [-0.06, 0.06]) f.kugel(x, 0.77, 0.11, 0.035, 6, F('#ff7a4a'), S.leucht); f.stab([0, 0.88, 0], [0, 1.02, 0], 0.015, F(EISEN), S.metall); f.kugel(0, 1.04, 0, 0.035, 6, F('#ff5a5a'), S.leucht); for (const x of [-0.09, 0.09]) f.k(x - 0.05, x + 0.05, 0, 0.22, -0.07, 0.09, F('#8a8f9a'), S.metall, 'u'); }); }
    // the old vending machine at the back, the counter with parts drawers behind
    { const [x0, x1, z0, z1, H] = M.automat, m = (x0 + x1) / 2; f.k(x0, x1, 0, H, z0, z1, F('#2f8f6a'), S.lack, 'u', 0.12); f.k(x0 + 0.12, x1 - 0.3, 0.7, H - 0.3, z1, z1 + 0.02, F('#e8f4d8'), S.leucht, 'h'); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) f.kugel(x0 + 0.22 + i * 0.19, 0.85 + j * 0.23, z1 + 0.04, 0.05, 6, bunt(i + j), S.lack); f.k(x1 - 0.22, x1 - 0.08, 0.9, 1.3, z1, z1 + 0.05, F(GOLD), S.metall); schrift(f, 'FIXIT', m, H - 0.22, z1 + 0.02, 0.03, F('#ffe9a8'), S.leucht, 0.02); }
    tresen(f, M.theke, '#6a3a22', '#c9a26a'); kasse(f, M.theke[1] - 0.45, 1.05, -10.15); ding(f, 'lampe', M.theke[0] + 0.3, 1.05, -10.2, 0, r); ding(f, 'spieler', 3.2, 1.05, -10.2, 0, r);
    f.in(2.0, 0, -12.68, 0, () => { f.k(0, 4.6, 0.3, 2.3, 0, 0.3, F('#7a4228'), S.holz, 'hu', 0.02); for (let j = 0; j < 6; j++) for (let i = 0; i < 12; i++) { f.k(0.06 + i * 0.376, 0.4 + i * 0.376, 0.4 + j * 0.31, 0.66 + j * 0.31, 0.3, 0.33, F(HELL, 0.8 + ((i * 5 + j * 3) % 4) * 0.12), S.holz, 'h'); f.kugel(0.23 + i * 0.376, 0.53 + j * 0.31, 0.35, 0.025, 5, F(GOLD), S.metall); } });
    // on the floor, on the wall, from the ceiling
    ding(f, 'reifen', 7.2, 0, -11.6, 0, r, 5); ding(f, 'reifen', 7.0, 0, -4.6, 0, r, 3); ding(f, 'kiste', 7.1, 0, -3.3, 0.4, r, '#8fa82c'); ding(f, 'kartons', 1.0, 0, -10.4, 0.3, r, 9); ding(f, 'werkbank', 1.0, 0, -2.4, PI / 2, r);
    for (const x of [1.0, 2.0, 6.0, 7.0]) { f.k(x - 0.4, x + 0.4, 0, 0.6, -0.8, -0.38, F(HOLZ), S.holz, 'u', 0.02); ding(f, ['lampe', 'spieler', 'verstaerker', 'kopfhoerer'][x % 4 | 0] || 'lampe', x, 0.6, -0.58, 0.3, r); }
    f.in(7.68, 0, -5.2, -PI / 2, () => { for (const [x, y] of [[1.2, 2.4], [3.6, 2.7]]) f.in(x, y, 0.08, 0, () => { for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, b = (i + 1) / 16 * 2 * PI; f.stab([Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0], [Math.cos(b) * 0.6, Math.sin(b) * 0.6, 0], 0.07, F(EISEN), S.stoff); if (i % 2) f.stab([0, 0, 0], [Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0], 0.015, F('#c9d0da'), S.metall); } }); });
    for (const [x, z] of [[2.6, -3], [5.6, -7], [3.2, -8.6]]) haenge(f, x, z, '#4a6a58', 2.6, 0.34); roehre(f, 2.6, 5.4, -11.4); haenge(f, 1.6, -6.4, '#e8a03a', 2.3, 0.2); haenge(f, 5.7, -2.2, '#c4522c');
  },
  // comics and toys: long boxes, a wall of covers, figures, plush, one arcade machine
  pixel(f, M, r, ort, { tresen, kasse, haenge }) {
    glocke(f, 3.9);
    { const [x0, x1, z0, z1, h] = M.kisten, l = z1 - z0; f.k(x0, x1, 0, h - 0.25, z0, z1, F('#2b2350'), S.lack, 'u', 0.02); f.k(x0, x0 + 0.05, h - 0.25, h, z0, z1, F(HELL), S.holz); f.k(x1 - 0.05, x1, h - 0.25, h - 0.08, z0, z1, F(HELL), S.holz); for (let z = z0 + 0.08, i = 0; z < z1 - 0.08; z += 0.07, i++) f.k(x0 + 0.1, x1 - 0.1, h - 0.25, h - 0.04 + (i % 3) * 0.025, z, z + 0.04, bunt(i * 5 + (i >> 2)), S.stoff, 'u');
      f.in(0.31, 0, z1, PI / 2, () => { for (let i = 0; i < 2; i++) { f.k(i * 2.3 + 0.05, i * 2.3 + 2.25, 1.2, 2.86, 0, 0.04, F(GOLD), S.metall, 'h'); ort.tafeln.push({ name: 'comicwand', m: f.m.clone(), x: i * 2.3 + 1.15, y: 2.03, z: 0.06, b: 2.1, h: 1.575 }); } }); }
    // shelf of hero figures, each on a little base
    { const [x0, x1, z0, z1, H] = M.figuren, l = z1 - z0; f.in(x1, 0, z0, -PI / 2, () => { const t = x1 - x0; f.k(0, l, 0, 0.5, 0, t, F('#3a2a78'), S.lack, 'u', 0.02); for (const x of [0, l / 3, l * 2 / 3, l]) f.k(x - 0.03, x + 0.03, 0.5, H, 0, t, F(CREME), S.lack); for (const [j, y] of [0.54, 1.1, 1.66].entries()) { f.k(0, l, y - 0.04, y, 0, t, F(CREME), S.lack, 'h'); for (let i = 0; i < 12; i++) figur(f, 0.25 + i * (l - 0.5) / 11, y, t - 0.25, (i + j) % 3); } f.k(0, l, H, H + 0.06, 0, t, F(CREME), S.lack); for (let i = 0; i < 5; i++) pluesch(f, 0.5 + i * (l - 1) / 4, H + 0.06, t / 2, 0.55, i); }); }
    // glass case with packs of cards
    { const [x0, x1, z0, z1, h] = M.vitrine; f.k(x0, x1, 0, h - 0.3, z0, z1, F('#2b2350'), S.lack, 'u', 0.04); f.k(x0, x1, h - 0.04, h, z0, z1, F(GOLD), S.metall); for (const x of [x0 + 0.03, x1 - 0.03]) for (const z of [z0 + 0.03, z1 - 0.03]) f.k(x - 0.025, x + 0.025, h - 0.3, h - 0.04, z - 0.025, z + 0.025, F(GOLD), S.metall); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) f.k(x0 + 0.14 + i * 0.2, x0 + 0.27 + i * 0.2, h - 0.3, h - 0.27, z0 + 0.18 + j * 0.32, z0 + 0.38 + j * 0.32, bunt(i + j * 2), S.lack, 'u'); ort.g.m = f.m; ort.g.quad([x0, h - 0.3, z1], [x1, h - 0.3, z1], [x1, h - 0.04, z1], [x0, h - 0.04, z1], F('#cfe6ea'), 0); }
    // the arcade machine: cabinet, lit screen and marquee, stick and buttons
    { const [x0, x1, z0, z1, H] = M.automat, m = (x0 + x1) / 2; f.k(x0, x1, 0, 0.95, z0, z1, F('#c4322c'), S.lack, 'u', 0.03); f.k(x0, x1, 0.95, H, z0, z1 - 0.45, F('#c4322c'), S.lack, '', 0.03); for (const x of [x0, x1 - 0.08]) f.k(x, x + 0.08, 0.95, H, z1 - 0.45, z1 - 0.2, F('#8a2430'), S.lack); ort.tafeln.push({ name: 'arcade', m: f.m.clone(), x: m, y: 1.36, z: z1 - 0.44, b: 0.78, h: 0.65, hell: true }); f.k(x0, x1, 0.95, 1.03, z1 - 0.45, z1 + 0.06, F('#2b2350'), S.lack, '', 0.02); f.stab([m - 0.2, 1.03, z1 - 0.15], [m - 0.2, 1.17, z1 - 0.15], 0.025, F('#c9d0da'), S.metall); f.kugel(m - 0.2, 1.19, z1 - 0.15, 0.045, 8, F('#e0452f'), S.lack); for (let i = 0; i < 3; i++) f.zyl(m + 0.05 + i * 0.13, z1 - 0.15, 1.03, 1.06, 0.04, 0.04, 8, F(['#ffc63e', '#5af0e8', '#e8468a'][i]), S.leucht, 'o'); f.k(x0 - 0.02, x1 + 0.02, H - 0.02, H + 0.3, z0, z1 - 0.2, F('#3a2a78'), S.lack, '', 0.05); schrift(f, 'PIXEL', m, H + 0.06, z1 - 0.18, 0.035, F('#5af0e8'), S.leucht, 0.02); f.k(m - 0.2, m + 0.2, 0.35, 0.65, z1, z1 + 0.02, F(EISEN), S.metall, 'h'); }
    tresen(f, M.theke, '#3a2a78', '#ffcf6a'); kasse(f, M.theke[0] + 0.45, 1.05, -9.4); ding(f, 'reihe', 2.2, 1.05, -9.35, 0, r, 8); pluesch(f, 3.2, 1.05, -9.35, 0.8, 0);
    // a basket of plush by the window, figures in the window, posters on the back wall
    f.zyl(5.7, -1.4, 0, 0.45, 0.42, 0.5, 12, F('#c89a64'), S.stoff, 'u'); for (let i = 0; i < 7; i++) pluesch(f, 5.7 + Math.cos(i * 0.9) * 0.26, 0.42 + (i % 2) * 0.12, -1.4 + Math.sin(i * 0.9) * 0.26, 0.75, i);
    for (const x of [0.9, 1.9, 6.0, 7.0]) { f.k(x - 0.38, x + 0.38, 0, 0.62, -0.75, -0.36, F('#f5e663'), S.lack, 'u', 0.03); if (x < 3) { figur(f, x - 0.18, 0.62, -0.55, x | 0, 1.6); figur(f, x + 0.18, 0.62, -0.55, (x | 0) + 1, 1.6); } else pluesch(f, x, 0.62, -0.55, 1.1, x | 0); }
    for (const [n, x] of [['p4', 1.2], ['p3', 2.5], ['p6', 4.0], ['p1', 5.2]]) ort.tafeln.push({ name: n, m: f.m.clone(), x, y: 2.3, z: -11.68, b: 0.95, h: 1.42 });
    for (const z of [-2.6, -5.6, -8.4]) haenge(f, 3.9, z, z === -5.6 ? '#2f8fd0' : '#e0452f'); haenge(f, 1.8, -10.6, '#e8b04a'); haenge(f, 6.3, -8.8, '#7a4fc0');
  },
};
// an action figure, 30 cm: a fire fighter, a paper folder, a kid with a spray can
function figur(f, x, y, z, k, s = 1) {
  const c = F(['#c4322c', '#f4efe2', '#2f8fd0'][k % 3]), b = F(['#2b2838', '#6a5a78', '#3a3658'][k % 3]), haut = F('#d8a078'); f.in(x, y, z, 0, () => { f.zyl(0, 0, 0, 0.03 * s, 0.09 * s, 0.08 * s, 10, F(EISEN), S.lack); for (const q of [-0.035, 0.035]) f.stab([q * s, 0.03 * s, 0], [q * 0.6 * s, 0.14 * s, 0], 0.04 * s, b, S.lack); f.stab([0, 0.13 * s, 0], [0, 0.25 * s, 0], 0.09 * s, c, S.lack, 0.06 * s); for (const q of [-1, 1]) f.stab([q * 0.04 * s, 0.23 * s, 0], [q * 0.1 * s, (k === 1 ? 0.3 : 0.14) * s, 0.02 * s], 0.028 * s, c, S.lack); f.kugel(0, 0.3 * s, 0, 0.045 * s, 8, haut, S.lack); f.kugel(0, 0.325 * s, -0.008 * s, 0.047 * s, 7, F(['#ffc63e', '#c9d0da', '#e8468a'][k % 3]), S.lack); });
}
// plush toy: round head and belly, ears, button eyes
function pluesch(f, x, y, z, s, k) {
  const c = F(['#8a5a3c', '#c89a64', '#8a6ab8', '#4f8f8a', '#d8a0a8'][k % 5]), h = F('#efdcc0'); f.in(x, y, z, (k % 3 - 1) * 0.3, () => { f.kugel(0, 0.14 * s, 0, 0.14 * s, 9, c, S.stoff); f.kugel(0, 0.36 * s, 0.01 * s, 0.12 * s, 9, c, S.stoff); f.kugel(0, 0.12 * s, 0.09 * s, 0.075 * s, 8, h, S.stoff); f.kugel(0, 0.33 * s, 0.1 * s, 0.045 * s, 7, h, S.stoff); for (const q of [-1, 1]) { f.kugel(q * 0.09 * s, 0.47 * s, 0, 0.045 * s, 7, c, S.stoff); f.kugel(q * 0.12 * s, 0.19 * s, 0.05 * s, 0.05 * s, 7, c, S.stoff); f.kugel(q * 0.09 * s, 0.04 * s, 0.1 * s, 0.055 * s, 7, c, S.stoff); f.kugel(q * 0.045 * s, 0.39 * s, 0.11 * s, 0.022 * s, 6, F(EISEN), S.lack); } });
}

// what makes each house its own, seen from the street (frame of the front, y 0 = shop floor)
const aufFront = (f, h, fn) => { const s = h.S[0]; f.in(s.a[0], h.y, s.a[1], s.w, fn); };
export function aussenSpaetschicht(f, h, g, tafeln) { aufFront(f, h, () => { f.in(8.2, 5.4, 0.1, 0, () => { f.stab([0, 0, 0], [0, 0, 1.0], 0.07, F(EISEN), S.metall); for (const s of [1, -1]) f.in(s * 0.09, 0, 1.0, s * PI / 2, () => { f.k(-0.42, 0.42, -0.5, 0.35, -0.05, 0.03, F('#ffd86a'), S.leucht, '', 0.12); f.k(0.42, 0.62, -0.28, 0.14, -0.04, 0.02, F('#ffd86a'), S.leucht); for (const x of [-0.2, 0, 0.2]) f.stab([x, 0.45, 0], [x + 0.08, 0.75, 0], 0.06, F('#fff6dc'), S.leucht); }); });
  const Y = -0.16, H = F(HOLZ), E = F(EISEN);   // Y: the pavement lies a step below the shop floor
  // crates of drinks (Nora knows hers again: the red one), a regular's bicycle, the newspaper stand
  for (let i = 0; i < 3; i++) f.in(0.55 + (i % 2) * 0.04, Y + i * 0.3, 0.32, i * 0.07, () => { const c = F(['#2f5fb0', '#3f9d58', '#c4322c'][i]); f.k(-0.36, 0.36, 0, 0.07, -0.24, 0.24, c, S.lack, 'u'); for (const [a, b] of [[-0.36, -0.3], [0.3, 0.36]]) f.k(a, b, 0.07, 0.28, -0.24, 0.24, c, S.lack); for (const z of [-0.24, 0.18]) f.k(-0.3, 0.3, 0.18, 0.28, z, z + 0.06, c, S.lack); for (let n = 0; n < 6; n++) f.zyl(-0.18 + (n % 3) * 0.18, -0.09 + (n / 3 | 0) * 0.18, 0.07, 0.27, 0.05, 0.02, 7, F('#7ab8a0'), S.glas); });
  f.in(1.85, Y, 0.3, 0, () => fahrrad(f, '#d8582c', true));
  f.in(3.15, Y, 0.28, 0, () => { f.k(-0.4, 0.4, 0, 0.3, -0.22, 0.22, H, S.holz, 'u', 0.02); for (let j = 0; j < 2; j++) { const y = 0.42 + j * 0.34, z = 0.14 - j * 0.16; f.k(-0.4, 0.4, y - 0.12, y - 0.08, z - 0.1, z + 0.08, H, S.holz); for (const [n, x] of [['zeitung1', -0.2], ['zeitung2', 0.2]]) tafeln.push({ name: n, m: f.m.clone(), x, y: y + 0.11, z, b: 0.34, h: 0.38 }); } for (const x of [-0.4, 0.4]) f.stab([x, 0, -0.18], [x, 1.0, -0.18], 0.04, E, S.metall); });
  // the little bench under the window, the notice board above it, the ice-cream board at the door, the bell
  f.in(7.2, Y, 0.35, 0, () => { for (const x of [-0.85, 0.85]) f.k(x - 0.05, x + 0.05, 0, 0.45, -0.2, 0.22, E, S.metall, 'u'); for (let i = 0; i < 3; i++) f.k(-1, 1, 0.45, 0.5, -0.2 + i * 0.15, -0.08 + i * 0.15, F('#2f7a52'), S.holz, '', 0.01); f.k(-1, 1, 0.68, 0.86, -0.25, -0.21, F('#2f7a52'), S.holz, '', 0.01); });
  f.k(6.45, 7.55, 1.3, 2.2, 0.02, 0.06, H, S.holz, 'h', 0.02); tafeln.push({ name: 'brett', m: f.m.clone(), x: 7.0, y: 1.75, z: 0.07, b: 0.98, h: 0.78 });
  f.in(5.75, Y, 0.95, -0.35, () => { f.k(-0.28, 0.28, 0.06, 0.9, -0.03, 0.02, H, S.holz, '', 0.02); tafeln.push({ name: 'eis', m: f.m.clone(), x: 0, y: 0.5, z: 0.03, b: 0.48, h: 0.72 }); for (const x of [-0.24, 0.24]) f.stab([x, 0.85, -0.02], [x, 0, -0.32], 0.035, E, S.metall); });
  tafeln.push({ name: 'spaet2', m: f.m.clone(), x: 4.5, y: 3.08, z: 0.2, b: 1.6, h: 0.2 });
  f.in(8.65, Y, 0.5, 0, () => { f.k(-0.28, 0.28, 0, 1.0, -0.22, 0.22, F('#c4322c'), S.lack, 'u', 0.05); for (let i = 0; i < 4; i++) f.k(-0.22 + (i % 2) * 0.24, -0.02 + (i % 2) * 0.24, 0.35 + (i >> 1) * 0.32, 0.6 + (i >> 1) * 0.32, 0.22, 0.24, F(CREME), S.stoff, 'h'); }); }); }
export function aussenRestwert(f, h) { aufFront(f, h, () => { f.in(4, 5.8, 0.2, 0, () => { for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; f.stab([Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0], [Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0], 0.22, F('#c9842c'), S.metall); const b = (i + 1) / 12 * 2 * PI; f.stab([Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0], [Math.cos(b) * 0.75, Math.sin(b) * 0.75, 0], 0.22, F('#e8a83a'), S.metall); } schrift(f, 'R', 0, -0.35, 0.14, 0.1, F('#ffe9a8'), S.leucht, 0.05); });
  for (const [x, i] of [[0.9, 0], [6.9, 1]]) f.in(x, -0.15, 0.6, i ? -0.3 : 0.25, () => { f.k(-0.36, 0.36, 0, 0.3, -0.25, 0.25, F('#8a5a38'), S.holz, 'u', 0.02); if (i) { f.k(-0.28, 0.28, 0.3, 0.76, -0.22, 0.2, F('#c9c2b0'), S.lack, 'u', 0.06); f.k(-0.2, 0.1, 0.39, 0.66, 0.2, 0.215, F('#35505a'), S.glas, 'h'); } else for (let k = 0; k < 8; k++) f.stab([-0.25 + k * 0.07, 0.3, 0], [-0.3 + k * 0.09, 0.62 + (k % 3) * 0.1, (k % 2) * 0.12 - 0.06], 0.035, F(['#c9d0da', '#c9842c', '#8a8f9a'][k % 3]), S.metall); }); }); }
export function aussenPixel(f, h) { aufFront(f, h, () => f.in(6.7, 5.5, 0.3, 0, () => { f.k(-0.95, 0.95, -0.55, 0.65, -0.08, 0.06, F('#fff6dc'), S.lack, '', 0.2); f.dreieck([-0.5, -0.5, 0.06], [-0.1, -0.5, 0.06], [-0.6, -0.95, 0.06], F('#fff6dc'), S.lack, [0, 0, 1]); schrift(f, 'POW!', 0, -0.18, 0.08, 0.075, F('#ff4a5a'), S.leucht, 0.05); })); }

// the people behind the counters: figures from leute.glb, hung in once main.js has loaded the models
const WIRTE = [   // [shop, x, z, facing x, z, variant, coat, lean]
  ['spaetschicht', 7.6, -3.0, -1, 0.15, 3, 0x4a6a5a, 0.1], ['restwert', 3.4, -11.3, 0, 1, 4, 0x8a5a2a, 0.03], ['pixel', 2.4, -10.6, 0.15, 1, 1, 0x7a3a8a, 0],
];
const gruppe = new THREE.Group(); gruppe.name = 'ga_wirte'; let modelle = null;
function stelle() {
  if (!modelle || gruppe.children.length) return;
  for (const [id, x, z, dx, dz, i, farbe, lehne] of WIRTE) {
    const h = HAUS_GA[id], s = h.S[0], o = figurNetz(farbe, modelle, null, i), [wx, wz] = lokalGA(s, x, z), [vx, vz] = lokalGA(s, x + dx, z + dz), T = o.children[0].teil;
    o.position.set(wx, h.y, wz); o.rotation.y = Math.atan2(vx - wx, vz - wz); gruppe.add(o);
    if (!T?.arm_l) continue; T.rumpf.rotation.x = lehne; T.arm_l.rotation.x = 0.35; T.arm_r.rotation.x = id === 'spaetschicht' ? 0.8 : 0.3;   // elbows towards the counter
  }
}
export function keeperGruppe() { stelle(); return gruppe; }
export function richteLaedenEin(leute) { modelle = leute; stelle(); }
