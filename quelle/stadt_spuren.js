// Traces of people (Justin, 31.12.): small things that say somebody lived here. Calm stays the rule, about 70 percent:
// the things sit at kerbs, walls, sills and in sheltered corners. One mesh per field of the city, drawn near by only.
import * as THREE from 'three';
import { Form, F, S, lcg } from './brooklynform.js';
import { sortiere } from './brooklynferne.js';
import { schrift } from './schrift.js';
import { beimBlick } from './sicht.js';
import { hoeheBei, stadtplan, BORD_S, ARTEN } from './stadtplan.js';
import { HAUS_GA, ave, W_AVE } from './stadt_grandavenue.js';
import { SPUREN, LAUB } from './stadt_spuren_plan.js';

const FELD = 80, WEIT = { kartoffel: 30, niedrig: 45, mittel: 70, hoch: 115 };
export const boden = (x, z) => Math.max(hoeheBei(x, z), BORD_S);
const EISEN = '#26333a', HOLZ = '#8a5a36', PETROL = '#1f5a5e', CREME = '#f4ead2', ROT = '#d8372c', GELB = '#ffc63e';
const LAUBF = ['#e9a52c', '#cf7a22', '#f0c04a', '#a8501e', '#c4602a'];

// a flat patch on the ground, n corners, uneven
const fleck = (f, x, y, z, rx, rz, n, c, r, st = S.stein) => { const P = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, k = 0.65 + r() * 0.55; return [x + Math.cos(a) * rx * k, y, z + Math.sin(a) * rz * k]; }); for (let i = 0; i < n; i++) f.dreieck([x, y, z], P[i], P[(i + 1) % n], F(c), st, [0, 1, 0]); };
const linie = (f, a, b, y, c, d = 0.05) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = -(b[1] - a[1]) / l * d / 2, v = (b[0] - a[0]) / l * d / 2; f.quad([a[0] + u, y, a[1] + v], [b[0] + u, y, b[1] + v], [b[0] - u, y, b[1] - v], [a[0] - u, y, a[1] - v], F(c, 1.15), S.lack, [0, 1, 0]); };
const topf = (f, x, y, z, r, c, gruen, bluete) => { f.zyl(x, z, y, y + r * 1.3, r * 0.75, r, 7, F(c), S.stein, ''); f.kugel(x, y + r * 1.75, z, r * 1.15, 6, F(gruen), S.gras, 0.85); if (bluete) for (const [u, v, w] of [[-0.6, 0.5, 0.5], [0.5, 0.7, 0.3], [0.1, 0.4, 0.9]]) f.kugel(x + u * r, y + r * (1.75 + v), z + w * r, r * 0.25, 4, F(bluete), S.lack); };
const rad = (f, x, y, z, r) => { const P = Array.from({ length: 11 }, (_, i) => [x + Math.cos(i * 0.628) * r, y + Math.sin(i * 0.628) * r, z]); for (let i = 0; i < 10; i++) f.stab(P[i], P[i + 1], 0.025, F('#1d1f24'), S.stoff); };

// every thing in its own space: origin on the ground, front to +z
const DINGE = {
  halte(f) {   // bus stop: two posts, a roof, a timetable, a bench
    for (const x of [-1.65, 1.65]) f.k(x - 0.05, x + 0.05, 0, 2.45, -0.65, -0.55, F(PETROL), S.lack, 'u', 0.02);
    f.k(-1.8, 1.8, 2.45, 2.56, -0.75, 0.45, F(PETROL), S.lack, '', 0.03); f.k(-1.6, 1.6, 0.9, 2.1, -0.62, -0.59, F('#5d8b90'), S.lack, ''); f.k(-1.6, 1.6, 2.1, 2.16, -0.64, -0.57, F(CREME), S.lack, '');
    f.k(0.55, 1.4, 1.15, 1.95, -0.59, -0.57, F(CREME), S.lack, 'h'); for (let i = 0; i < 6; i++) f.k(0.62, 1.33 - (i % 3) * 0.12, 1.25 + i * 0.1, 1.28 + i * 0.1, -0.57, -0.565, F(EISEN), S.lack, 'h');
    for (const x of [-1.3, 0.7]) f.k(x - 0.04, x + 0.04, 0, 0.45, -0.45, -0.15, F(EISEN), S.metall, 'u'); f.k(-1.45, 0.85, 0.45, 0.52, -0.52, -0.08, F(HOLZ), S.stein, '', 0.02);
    f.zyl(2.25, 0.3, 0, 2.6, 0.04, 0.04, 6, F(EISEN), S.metall, ''); f.k(1.95, 2.55, 2.2, 2.75, 0.27, 0.33, F('#2a4f8f'), S.lack, '', 0.03); schrift(f, 'BUS', 2.25, 2.38, 0.345, 0.03, F(CREME), S.lack, 0.02);
  },
  busfeld(f) { const w = '#e8e0cc'; for (const z of [-1.3, 1.1]) f.k(-4, 4, 0.012 - BORD_S, 0.018 - BORD_S, z, z + 0.12, F(w), S.stein, 'u'); for (let x = -3.9; x < 4; x += 1.3) f.stab([x, 0.015 - BORD_S, -1.2], [x + 0.6, 0.015 - BORD_S, 1.1], 0.008, F(w), S.stein, 0.1); },
  pfeil(f) { const w = F('#e8e0cc'), y = 0.015 - BORD_S; f.k(-0.13, 0.13, y - 0.003, y, -1.6, 0.6, w, S.stein, 'u'); f.dreieck([-0.55, y, 0.6], [0.55, y, 0.6], [0, y, 1.8], w, S.stein, [0, 1, 0]); },
  tor(f) {   // the factory's roller gate, left half open: dark below, a work light, tools
    f.k(-1.95, 1.95, 0, 1.55, -0.02, 0.01, F('#141722'), S.lack, 'h'); f.k(-2, 2, 1.55, 1.68, 0, 0.1, F('#8c97a3'), S.metall, ''); f.k(-0.25, 0.25, 1.58, 1.65, 0.1, 0.15, F(GELB), S.metall, '');
    f.k(-1.5, -0.8, 0, 0.8, 0.02, 0.4, F('#a83f30'), S.lack, 'u', 0.03); f.k(0.2, 1.4, 0.85, 0.95, 0.02, 0.45, F(HOLZ), S.stein, '', 0.02); for (const x of [0.26, 1.3]) f.k(x, x + 0.06, 0, 0.85, 0.06, 0.38, F(EISEN), S.metall, 'u'); f.zyl(0.6, 0.24, 0.95, 1.2, 0.09, 0.09, 7, F('#2f6f9a'), S.lack);
    f.zyl(-0.3, 0.25, 1.3, 1.42, 0.11, 0.05, 7, F('#ffdf9f'), S.leucht);
  },
  sackkarre(f) { const c = F(ROT); for (const x of [-0.22, 0.22]) { f.stab([x, 0.08, 0.05], [x, 1.25, -0.25], 0.035, c, S.lack); f.zyl(x * 1.35, 0, 0, 0.2, 0.09, 0.09, 8, F('#1d1f24'), S.stoff); } for (const y of [0.45, 0.85]) f.stab([-0.22, y, -0.05 - y * 0.16], [0.22, y, -0.05 - y * 0.16], 0.025, c, S.lack); f.k(-0.26, 0.26, 0.04, 0.07, 0.05, 0.38, F(EISEN), S.metall, ''); f.k(-0.22, 0.22, 0.07, 0.45, 0.04, 0.34, F('#b98a52'), S.stein, '', 0.02); },
  kinderrad(f) { const c = F('#2fa6b0'); rad(f, -0.34, 0.2, 0, 0.19); rad(f, 0.34, 0.2, 0, 0.19); for (const [a, b] of [[[-0.34, 0.2], [-0.1, 0.45]], [[-0.1, 0.45], [0.22, 0.45]], [[0.22, 0.45], [0.34, 0.2]], [[-0.34, 0.2], [0.02, 0.22]], [[0.02, 0.22], [-0.1, 0.45]], [[0.02, 0.22], [0.25, 0.6]]]) f.stab([...a, 0], [...b, 0], 0.02, c, S.lack); f.k(-0.2, 0.0, 0.49, 0.54, -0.05, 0.05, F(ROT), S.stoff); f.stab([0.25, 0.6, -0.16], [0.25, 0.6, 0.16], 0.02, F(EISEN), S.metall); for (const z of [-0.18, 0.18]) f.kugel(0.25, 0.57, z, 0.035, 5, F(GELB), S.lack); },
  rucksack(f) { f.k(-0.19, 0.19, 0, 0.42, -0.12, 0.12, F('#e05a8a'), S.stoff, 'u', 0.08); f.k(-0.13, 0.13, 0.05, 0.22, 0.12, 0.17, F('#b83f6c'), S.stoff, '', 0.04); f.stab([-0.09, 0.42, -0.05], [0.09, 0.42, -0.05], 0.025, F('#3a2a58'), S.stoff); f.kugel(0.19, 0.28, 0.1, 0.05, 5, F(GELB), S.lack); },
  kreide_huepf(f) { const y = 0.012, c = '#f2f0e8'; for (const [x, z] of [[0, 0], [0, 0.5], [0, 1], [-0.25, 1.5], [0.25, 1.5], [0, 2], [-0.25, 2.5], [0.25, 2.5]]) { const P = [[x - 0.25, z - 0.25], [x + 0.25, z - 0.25], [x + 0.25, z + 0.25], [x - 0.25, z + 0.25]]; P.forEach((p, i) => linie(f, p, P[(i + 1) % 4], y, c, 0.035)); } f.zyl(0.7, 0.4, 0, 0.04, 0.05, 0.05, 6, F('#ff8fb0'), S.stein); },
  kreide_sonne(f) { const y = 0.012, r = 0.45; for (let i = 0; i < 12; i++) { const a = i * 0.524, b = a + 0.524; linie(f, [Math.cos(a) * r, Math.sin(a) * r], [Math.cos(b) * r, Math.sin(b) * r], y, '#ffd45a'); linie(f, [Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3], [Math.cos(a) * r * 1.9, Math.sin(a) * r * 1.9], y, '#ffd45a'); } for (const x of [-0.16, 0.16]) linie(f, [x, -0.14], [x, -0.04], y, '#8fd0ff'); linie(f, [-0.2, 0.15], [0, 0.26], y, '#ff8fb0'); linie(f, [0, 0.26], [0.2, 0.15], y, '#ff8fb0'); },
  kreide_haus(f) { const y = 0.012, c = '#8fd0ff', P = [[-0.6, 0.6], [-0.6, -0.2], [0, -0.75], [0.6, -0.2], [0.6, 0.6]]; P.forEach((p, i) => linie(f, p, P[(i + 1) % 5], y, c)); linie(f, [-0.6, -0.2], [0.6, -0.2], y, c); for (const [x, k] of [[1.0, '#f2f0e8'], [1.35, '#ffd45a']]) { linie(f, [x, 0.6], [x, 0.05], y, k); linie(f, [x - 0.18, 0.22], [x + 0.18, 0.22], y, k); linie(f, [x - 0.12, 0], [x + 0.12, 0], y, k, 0.16); } },
  sporttasche(f) { f.k(-0.36, 0.36, 0, 0.3, -0.17, 0.17, F('#1f4a8f'), S.stoff, 'u', 0.1); f.k(-0.37, 0.37, 0.12, 0.17, -0.175, 0.175, F(CREME), S.stoff, 'ou'); f.stab([-0.16, 0.3, 0], [0, 0.42, 0], 0.03, F(EISEN), S.stoff); f.stab([0, 0.42, 0], [0.16, 0.3, 0], 0.03, F(EISEN), S.stoff); },
  flasche(f) { f.zyl(0, 0, 0, 0.2, 0.045, 0.045, 7, F('#4fc3e8'), S.lack); f.zyl(0, 0, 0.2, 0.26, 0.022, 0.022, 6, F(CREME), S.lack); },
  trikot(f) { const c = F('#e8a12c'); for (const z of [-0.075, 0.075]) { f.quad([-0.3, -0.72, z], [0.3, -0.72, z], [0.3, -0.02, z], [-0.3, -0.02, z], c, S.stoff, [0, 0, z]); for (const x of [-0.14, 0.04]) f.k(x, x + 0.09, -0.5, -0.26, z - 0.006, z + 0.006, F('#33246a'), S.stoff, ''); } f.k(-0.3, 0.3, -0.03, 0.04, -0.08, 0.08, c, S.stoff, ''); },
  klappstuhl(f) { const c = F('#2f8f8a'); for (const x of [-0.22, 0.22]) { f.stab([x, 0, -0.2], [x, 0.5, 0.18], 0.028, F(EISEN), S.metall); f.stab([x, 0, 0.22], [x, 0.95, -0.28], 0.028, F(EISEN), S.metall); } f.k(-0.24, 0.24, 0.44, 0.48, -0.16, 0.24, c, S.stoff, ''); f.k(-0.24, 0.24, 0.72, 0.92, -0.29, -0.24, c, S.stoff, ''); },
  grill(f) { const c = F('#2b3040'); for (let i = 0; i < 3; i++) { const a = i * 2.094; f.stab([Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], [Math.cos(a) * 0.12, 0.62, Math.sin(a) * 0.12], 0.035, F(EISEN), S.metall); } f.zyl(0, 0, 0.6, 0.86, 0.2, 0.34, 10, c, S.lack, 'u'); f.zyl(0, 0, 0.87, 0.89, 0.31, 0.31, 10, F('#8c97a3'), S.metall); for (const [x, z, k] of [[-0.12, 0.05, '#a8501e'], [0.08, -0.1, '#8a3a2a'], [0.12, 0.12, '#c4602a']]) f.k(x - 0.08, x + 0.08, 0.89, 0.93, z - 0.03, z + 0.03, F(k), S.lack, 'u', 0.02); },
  lichter(f) {   // a chain of bulbs from the tree to two poles
    for (const [x, z] of [[3.2, -1.6], [2.6, 3.0]]) { f.zyl(x, z, 0, 2.8, 0.04, 0.03, 6, F(EISEN), S.metall); const P = Array.from({ length: 11 }, (_, i) => { const t = i / 10; return [x * t, 3.0 - 0.2 * t - Math.sin(t * 3.1416) * 0.42, z * t]; }); for (let i = 0; i < 10; i++) { f.stab(P[i], P[i + 1], 0.012, F('#1d1f24'), S.stoff); if (i) f.kugel(P[i][0], P[i][1] - 0.07, P[i][2], 0.055, 6, F(['#ffe2a0', '#ffc07a', '#ffd394'][i % 3]), S.leucht); } }
  },
  wandbild(f) {   // an old painted advertisement, faded and flaking
    const r = lcg(12), z = 0.02, q = (x0, x1, y0, y1, c, t = 0) => f.quad([x0, y0, z + t], [x1, y0, z + t], [x1, y1, z + t], [x0, y1, z + t], F(c), S.putz, [0, 0, 1]);
    q(-4.6, 4.6, 4.6, 13.4, '#d8c3a2'); q(-4.3, 4.3, 4.9, 13.1, '#5f8a8c', 0.004); q(-4.3, 4.3, 4.9, 6.9, '#a8584a', 0.008);
    for (let i = 0; i < 9; i++) { const a = -0.2 + i * 0.44; f.dreieck([1.8, 8.6, z + 0.01], [1.8 + Math.cos(a) * 2.4, 8.6 + Math.sin(a) * 2.4, z + 0.01], [1.8 + Math.cos(a + 0.2) * 2.4, 8.6 + Math.sin(a + 0.2) * 2.4, z + 0.01], F('#d9b46a'), S.putz, [0, 0, 1]); }
    q(1.1, 2.5, 7.2, 9.8, '#c86a4a', 0.016); q(1.45, 2.15, 9.8, 11.0, '#c86a4a', 0.016); q(1.55, 2.05, 11.0, 11.3, '#d8c3a2', 0.016); q(1.1, 2.5, 8.0, 9.0, '#e8dcc0', 0.02);
    schrift(f, 'FIZZ', -1.7, 10.0, z + 0.03, 0.2, F('#e8dcc0'), S.putz, 0.012); schrift(f, 'SODA', -1.7, 8.4, z + 0.03, 0.12, F('#e8dcc0'), S.putz, 0.012); schrift(f, 'SINCE 1952', 0, 5.6, z + 0.03, 0.11, F('#e8dcc0'), S.putz, 0.012);
    for (let i = 0; i < 70; i++) { const x = -4.6 + r() * 9, y = 4.6 + r() * 8.6, w = 0.1 + r() * 0.5, h = 0.05 + r() * 0.14; q(x, x + w, y, y + h, ['#a8604c', '#b06a52', '#99523f'][i % 3], 0.04 + (i % 5) * 0.001); }
  },
  decke(f) {   // a picnic that was left
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const x = -1 + i * 0.4, z = -0.8 + j * 0.4; f.quad([x, 0.02, z + 0.4], [x + 0.4, 0.02, z + 0.4], [x + 0.4, 0.02, z], [x, 0.02, z], F((i + j) % 2 ? CREME : ROT), S.stoff, [0, 1, 0]); }
    f.k(-0.7, -0.25, 0.02, 0.28, -0.5, -0.2, F('#b98a52'), S.stein, 'u', 0.05); f.stab([-0.65, 0.28, -0.35], [-0.3, 0.28, -0.35], 0.03, F(HOLZ), S.stein); for (const [x, z] of [[0.25, 0.15], [0.55, -0.25]]) f.zyl(x, z, 0.02, 0.04, 0.14, 0.14, 9, F('#f6f2e8'), S.lack);
    f.kugel(0.1, 0.09, -0.3, 0.07, 6, F('#d8372c'), S.lack); f.kugel(-0.05, 0.08, -0.12, 0.06, 6, F('#7fb23a'), S.lack); f.zyl(0.5, 0.4, 0.02, 0.3, 0.05, 0.05, 7, F('#4fc3e8'), S.lack); f.k(-0.1, 0.25, 0.02, 0.06, 0.3, 0.55, F('#2a4f8f'), S.stoff, 'u');
  },
  blumen(f) { const r = lcg(31); for (let i = 0; i < 46; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 2.2, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.1 + r() * 0.16; f.stab([x, 0, z], [x + 0.02, h, z], 0.012, F('#5f8a34'), S.gras); f.kugel(x + 0.02, h, z, 0.035 + r() * 0.02, 4, F(['#ffffff', '#ffd45a', '#b98af0', '#ff8fb0'][r() * 4 | 0]), S.lack); } },
  boje(f) { f.zyl(0, 0, -0.35, 0.05, 0.3, 0.4, 10, F(ROT), S.lack); f.zyl(0, 0, 0.05, 0.3, 0.4, 0.22, 10, F(CREME), S.lack); f.zyl(0, 0, 0.3, 0.75, 0.05, 0.03, 6, F(EISEN), S.metall); f.kugel(0, 0.8, 0, 0.08, 6, F(GELB), S.leucht); },
  ballon(f) { f.stab([0, 1.05, 0], [0.12, 2.25, 0.05], 0.008, F(CREME), S.stoff); f.kugel(0.13, 2.52, 0.05, 0.25, 10, F(ROT), S.lack, 1.18); f.zyl(0.12, 0.05, 2.2, 2.27, 0.02, 0.05, 6, F('#a8231c'), S.lack); },
  markierung(f) { const y = 0.012, c = '#e6ae2c'; for (const [a, b] of [[[-3, -2], [3, -2]], [[3, -2], [3, 2]], [[3, 2], [-3, 2]], [[-3, 2], [-3, -2]]]) linie(f, a, b, y, c, 0.12); for (let x = -2.4; x < 2.4; x += 1) linie(f, [x, -1.8], [x + 0.7, 1.8], y, c, 0.07); const r = lcg(5); for (let i = 0; i < 6; i++) fleck(f, -4 + r() * 8, 0.008, -3 + r() * 6, 0.3 + r() * 0.5, 0.2 + r() * 0.4, 8, '#8f8578', r); for (const z of [2.8, 3.2]) linie(f, [-4, z], [3.5, z + 0.6], 0.009, '#6a6570', 0.14); },
  container_offen(f) {   // a container, one leaf of its gate open
    const c = F('#2f7a6a'), d = F('#245f54'); f.k(-2.1, 2.1, 2.3, 2.4, -1.15, 1.15, d, S.metall, '', 0.02); f.k(-2.1, 2.1, 0, 0.1, -1.15, 1.15, d, S.metall, 'u');
    for (const z of [-1.15, 1.09]) f.k(-2.1, 2.1, 0.1, 2.3, z, z + 0.06, c, S.metall, 'ou'); f.k(-2.1, -2.04, 0.1, 2.3, -1.1, 1.1, c, S.metall, 'ou'); for (let x = -1.8; x < 2; x += 0.34) for (const z of [-1.17, 1.15]) f.k(x, x + 0.1, 0.15, 2.25, z, z + 0.02, d, S.metall, 'ou');
    f.k(2.04, 2.1, 0.1, 2.3, -1.09, -0.02, c, S.metall, 'ou'); f.stab([2.1, 1.2, 1.1], [2.95, 1.2, 1.75], 2.2, c, S.metall, 0.05); for (const z of [-0.8, -0.3]) f.stab([2.12, 0.15, z], [2.12, 2.25, z], 0.03, F(EISEN), S.metall);
    for (const [x, z, b] of [[1.0, 0.1, 0.8], [0.3, -0.5, 0.6], [1.2, 0.6, 0.45]]) f.k(x - b / 2, x + b / 2, 0.1, 0.1 + b * 0.8, z - b / 2, z + b / 2, F('#b98a52'), S.stein, '', 0.02);
  },
};

// plants, curtains, doors and washing on the brownstones: every fifth or sixth house gets something of its own
function eingaenge(dazu) {
  const P = stadtplan(), H = P.haeuser.filter((h) => ARTEN[h.art].art === 'braun');
  H.forEach((h, i) => {
    const A = ARTEN[h.art], w = A.w * (h.s || 1), r = lcg(101 + i);
    dazu(h.x, h.z, h.y, h.a, (f) => {
      if (i % 2 === 0) for (const [k, u] of [[1, 0.55], [3, 0.55], [2, 1.8], [5, 1.8]]) topf(f, u, 1.5 - k * 0.2, k * 0.3 + 0.62, 0.11 + r() * 0.05, ['#b8553a', '#2f6f7a', '#c98a52'][r() * 3 | 0], r() < 0.5 ? '#5f9a3a' : '#7fae3f', r() < 0.5 ? ['#ff7f6a', GELB, '#e86a9a'][r() * 3 | 0] : null);
      if (i % 3 !== 1) {   // a door of one's own
        const c = ['#2f6f8a', '#8a2f3a', '#2f6a48', '#d9a02c', '#4a3a78'][i % 5]; f.k(0.55, 1.8, 1.5, 3.36, -0.41, -0.385, F(c), S.lack, 'h'); for (const [y0, y1] of [[1.65, 2.2], [2.35, 3.2]]) for (const u of [0.66, 1.24]) f.k(u, u + 0.45, y0, y1, -0.385, -0.375, F(c, y0 > 2 ? 1.35 : 0.75), S.lack, 'h'); f.kugel(1.66, 2.28, -0.36, 0.045, 6, F(GELB), S.metall);
        if (i % 4 === 0) for (let k = 0; k < 9; k++) f.kugel(1.17 + Math.cos(k * 0.7) * 0.2, 2.75 + Math.sin(k * 0.7) * 0.2, -0.35, 0.07, 5, F(k % 3 ? '#4f8a34' : ROT), S.gras);
      }
      const fe = w / (h.s || 1) > 8.2 ? 3 : 2, mitte = (k) => (1.35 * 1.75 + (k + 0.5) * (A.w - 1.35 * 1.75 - 0.3) / fe) * (h.s || 1);
      for (let k = 0; k < fe; k++) {
        const m = mitte(k), art = (i + k * 2) % 5;
        if (art < 3) { const c = F(['#f0d8b0', '#d96a5a', '#6fa8b0', '#b98af0', '#e8b040'][(i * 3 + k) % 5]), breit = art === 1 ? 0.5 : 0.24; for (const s of art === 2 ? [-1] : [-1, 1]) f.quad([m + s * 0.55, 2.1, -0.27], [m + s * (0.55 - breit), 2.1, -0.27], [m + s * (0.55 - breit * 0.7), 3.95, -0.27], [m + s * 0.55, 3.95, -0.27], c, S.stoff, [0, 0, 1]); }
        if ((i + k) % 4 === 0) { f.k(m - 0.55, m + 0.55, 2.1, 2.28, 0.14, 0.36, F(HOLZ), S.stein, '', 0.02); for (let j = 0; j < 6; j++) { f.kugel(m - 0.45 + j * 0.18, 2.34, 0.25, 0.1, 5, F('#5f9a3a'), S.gras); if (j % 2) f.kugel(m - 0.45 + j * 0.18, 2.43, 0.3, 0.05, 4, F(['#ff7f6a', GELB, '#e86a9a'][i % 3]), S.lack); } }
      }
      if (i % 6 === 2) {   // washing on a line under the second floor
        const a = mitte(0) - 0.5, b = mitte(fe - 1) + 0.5, y = 5.0; f.stab([a, y, 0.45], [b, y, 0.45], 0.012, F(EISEN), S.stoff); for (const u of [a, b]) f.stab([u, y, 0], [u, y, 0.45], 0.03, F(EISEN), S.metall);
        for (let u = a + 0.15; u < b - 0.6; u += 0.62) { const bb = 0.28 + r() * 0.25, hh = 0.35 + r() * 0.35; for (const n of [1, -1]) f.quad([u, y - hh, 0.45 + n * 0.006], [u + bb, y - hh, 0.45 + n * 0.006], [u + bb, y, 0.45 + n * 0.006], [u, y, 0.45 + n * 0.006], F(['#f4ead2', '#2f6f9a', '#d8663c', '#8fae5a', '#e86a9a'][r() * 5 | 0]), S.stoff, [0, 0, n]); }
      }
    });
  });
}

// where wall meets pavement: stains and tufts of weed
function raender(dazu) {
  stadtplan().haeuser.forEach((h, i) => {
    const w = ARTEN[h.art].w * (h.s || 1), r = lcg(701 + i);
    dazu(h.x, h.z, h.y, h.a, (f) => {
      for (let u = r() * 3; u < w - 0.6; u += 2 + r() * 4) {
        fleck(f, u + 0.3, BORD_S + 0.006, 0.12, 0.35 + r() * 0.7, 0.1 + r() * 0.14, 7, r() < 0.5 ? '#a8968c' : '#b6a398', r);
        if (r() < 0.35) for (let k = 0; k < 5; k++) { const x = u + r() * 0.4; f.dreieck([x - 0.04, BORD_S, 0.06], [x + 0.04, BORD_S, 0.06], [x + (r() - 0.5) * 0.14, BORD_S + 0.1 + r() * 0.12, 0.1 + r() * 0.08], F(r() < 0.5 ? '#7f9a3a' : '#9aa84a'), S.gras, [0, 0, 1]); }
      }
    });
  });
}

function laub(dazu) {
  LAUB.forEach(([x0, z0, x1, z1, n], i) => {
    const r = lcg(501 + i), l = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / l, dz = (z1 - z0) / l;
    for (let k = 0; k < n; k++) {
      const t = (k + 0.15 + r() * 0.7) / n * l, x = x0 + dx * t, z = z0 + dz * t, lang = 0.8 + r() * 1.6;
      dazu(x, z, 0, 0, (f) => { for (let j = 0; j < 34; j++) { const u = (r() + r() - 1) * lang, v = (r() - 0.5) * 0.5, px = x + dx * u - dz * v, pz = z + dz * u + dx * v, y = hoeheBei(px, pz) + 0.015 + r() * 0.03, a = r() * 6.283, s = 0.09 + r() * 0.08; const c = Math.cos(a) * s, t2 = Math.sin(a) * s; f.quad([px + c, y, pz + t2], [px - t2 * 0.5, y + 0.02, pz + c * 0.5], [px - c, y, pz - t2], [px + t2 * 0.5, y + 0.012, pz - c * 0.5], F(LAUBF[r() * 5 | 0]), S.stoff, [0, 1, 0]); } });
    }
  });
}

// the cinema on Grand Avenue: two lit poster cases beside the doors, spilled popcorn in front
function kino(dazu) {
  const y = HAUS_GA.kino.y;
  [[29.6, 'VOLT'], [39.9, 'NOVA']].forEach(([u, wort], i) => { const [x, z] = ave(u); dazu(x, z, y, W_AVE, (f) => {
    f.k(-0.62, 0.62, 0.8, 2.6, 0.02, 0.16, F('#c9a24a'), S.metall, 'h', 0.04); f.k(-0.52, 0.52, 0.9, 2.5, 0.16, 0.18, F(i ? '#33246a' : '#7a1f2c'), S.lack, 'h');
    f.zyl(0, 0.17, 1.55, 1.57, 0.02, 0.02, 4, F(GELB), S.leucht); for (let k = 0; k < 8; k++) { const a = k * 0.785; f.dreieck([0, 1.65, 0.19], [Math.cos(a) * 0.4, 1.65 + Math.sin(a) * 0.4, 0.19], [Math.cos(a + 0.3) * 0.4, 1.65 + Math.sin(a + 0.3) * 0.4, 0.19], F(i ? '#4fc3e8' : '#ffb52e'), S.leucht, [0, 0, 1]); }
    f.kugel(0, 1.72, 0.19, 0.13, 8, F(CREME), S.lack, 1); schrift(f, wort, 0, 2.15, 0.2, 0.034, F(CREME), S.leucht, 0.015); f.k(-0.4, 0.4, 1.02, 1.08, 0.18, 0.19, F(CREME), S.lack, 'h'); f.k(-0.5, 0.5, 2.58, 2.66, 0.14, 0.22, F('#fff0c0'), S.leucht, 'h');
  }); });
  const [px, pz] = ave(34.2, -1.5), r = lcg(77), py = boden(px, pz);
  dazu(px, pz, 0, 0, (f) => {
    for (let i = 0; i < 90; i++) { const d = r() * r() * 1.3, a = r() * 6.283; f.kugel(px + Math.cos(a) * d, py + 0.02 + r() * 0.015, pz + Math.sin(a) * d * 0.7, 0.022 + r() * 0.012, 4, F(r() < 0.7 ? '#fff0c0' : '#f0c860'), S.lack); }
    f.stab([px - 0.35, py + 0.08, pz], [px - 0.1, py + 0.08, pz + 0.04], 0.16, F(ROT), S.lack); for (const k of [-0.3, -0.18]) f.stab([px + k, py + 0.165, pz], [px + k + 0.05, py + 0.165, pz + 0.01], 0.012, F(CREME), S.lack, 0.14);
  });
}

export function baueSpuren(welt, stoff) {
  const felder = new Map(), dazu = (x, z, y, a, fn) => { const k = Math.floor(x / FELD) + ',' + Math.floor(z / FELD); let f = felder.get(k); if (!f) felder.set(k, f = new Form()); if (y === 0 && a === 0) fn(f); else f.in(x, y, z, a, () => fn(f)); };
  for (const [art, x, z, a, hoch] of SPUREN) { // the park lies a little higher than a pavement, the playground has its mats on top
    const y = art === 'boje' ? -2.45 : hoch !== undefined ? hoch : boden(x, z) + (art === 'decke' || art === 'blumen' ? 0.04 : art.startsWith('kreide') ? 0.03 : 0); const k = Math.floor(x / FELD) + ',' + Math.floor(z / FELD); let f = felder.get(k); if (!f) felder.set(k, f = new Form()); f.in(x, y, z, a, () => DINGE[art](f)); }
  eingaenge(dazu); raender(dazu); laub(dazu); kino(dazu);
  const meshes = [...felder].map(([k, f]) => { const geo = f.geometrie(); sortiere(geo); geo.computeBoundingBox(); const me = new THREE.Mesh(geo, stoff); me.name = 'st_spuren_' + k; me.receiveShadow = true; me.matrixAutoUpdate = false; me.visible = false; welt.add(me); return me; });
  let weit = WEIT.hoch; beimBlick((o) => { for (const me of meshes) { const b = me.geometry.boundingBox; me.visible = Math.hypot(Math.max(b.min.x - o.x, 0, o.x - b.max.x), Math.max(b.min.z - o.z, 0, o.z - b.max.z)) < weit; } });
  return { setzeStufe(s) { weit = WEIT[s] || WEIT.hoch; } };
}
