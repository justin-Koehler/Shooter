// What the rift and the evacuation left lying in the streets, instead of concrete barriers: every piece is cover and
// keeps to the bodies in FORMEN (brooklynhof.js). Space of a piece: x along it, z across, y = 0 is the ground.
import * as THREE from 'three';
import { S, F, lcg } from './brooklynform.js';
import { hindernisse } from './brooklynhof.js';
import { DING } from './brooklynauslage.js';
import { markise } from './brooklynhaus.js';
import { eul, scholle } from './brooklynriss.js';

const ASPHALT = '#565b74', ERDE = '#6a4634', STAHL = '#8fa0b4', NAVY = '#1f2f5f', WEISS = '#e9edf2', DUNKEL = '#23212f', RINDE = '#8a5c4c', HOLZ = '#c98a4a';
const liegt = (f, x0, x1, y, z, r0, r1, n, c, st, deckel = '') => f.mit(eul(x0, y, z, 0, 0, -Math.PI / 2), () => f.zyl(0, 0, 0, x1 - x0, r0, r1, n, F(c), st, deckel));   // round bar along x
const brocken = (f, r, liste, c) => { for (const [x, z, s] of liste) f.in(x, 0, z, r() * 6, () => f.zyl(0, 0, 0, s * 0.85, s * 1.1, s * 0.65, 5, F(c, 0.8 + r() * 0.3), S.beton)); };

const BAU = {
  // the road broke and one slab came up, earth and pipes under it
  platte(f, { r, schein }) {
    f.mit(eul(0, 0.02, 1.08, 0, 0.53), () => { f.in(0, 0, -1.08, 0, () => { scholle(f, 3.3, 2.2, 0.24, r, ASPHALT, S.beton); for (const x of [-0.12, 0.12]) f.k(x - 0.06, x + 0.06, 0.24, 0.252, -0.82, 0.86, F('#f5b731'), S.putz, 'u'); }); });
    f.quad([-1.5, 0, -0.86], [1.5, 0, -0.86], [1.32, 0.98, -0.8], [-1.32, 0.98, -0.8], F(ERDE), S.rinde, [0, 0, -1]);
    for (const s of [-1, 1]) f.dreieck([s * 1.5, 0, -0.86], [s * 1.5, 0, 0.8], [s * 1.36, 0.95, -0.8], F(ERDE, 0.85), S.rinde, [s, 0, 0]);
    for (const [y, h, c] of [[0.18, 0.05, '#8a6248'], [0.55, 0.04, '#4e3428']]) f.quad([-1.42, y, -0.88], [1.42, y + 0.06, -0.88], [1.4, y + h + 0.06, -0.88], [-1.4, y + h, -0.88], F(c), S.rinde, [0, 0, -1]);
    liegt(f, -1.3, 0.35, 0.36, -0.82, 0.11, 0.11, 9, '#2f8a92', S.metall, 'ou'); f.stab([0.35, 0.36, -0.82], [0.62, 0.22, -1.1], 0.05, F(DUNKEL), S.stoff); f.stab([0.62, 0.22, -1.1], [0.8, 0.03, -1.2], 0.05, F(DUNKEL), S.stoff);
    brocken(f, r, [[-1.75, 0.3, 0.19], [1.8, -0.4, 0.22], [1.72, 0.55, 0.13], [-0.7, -1.15, 0.17], [1.1, -1.1, 0.14], [-1.75, -0.7, 0.14]], ASPHALT); schein(0.4, 0.25, -1.1, 1.5, '#5a22a8');
  },
  // a piece of scaffold came down on its corner
  geruest(f, { r }) {
    const st = F(STAHL), or = F('#f0792a');
    f.mit(eul(-0.1, 0.52, 0, 0, 0, 0.24), () => { for (const z of [-0.5, 0.5]) { for (const y of [-0.2, 0.42]) f.stab([-1.75, y, z], [1.75, y, z], 0.07, st, S.metall); for (const x of [-1.6, 0, 1.6]) f.stab([x, -0.42, z], [x, 0.62, z], 0.075, st, S.metall); f.stab([-1.6, -0.2, z], [0, 0.42, z], 0.045, or, S.lack); f.stab([1.6, -0.2, z], [0, 0.42, z], 0.045, or, S.lack); for (const x of [-1.6, 0, 1.6]) for (const y of [-0.2, 0.42]) f.k(x - 0.07, x + 0.07, y - 0.06, y + 0.06, z - 0.06, z + 0.06, or, S.lack, 'u'); }
      for (const x of [-1.6, 0, 1.6]) for (const y of [-0.2, 0.42]) f.stab([x, y, -0.5], [x, y, 0.5], 0.06, st, S.metall);
      for (let i = 0; i < 4; i++) f.k(-1.8 + (i % 2) * 0.12, 1.55 + (i % 3) * 0.1, -0.14, -0.08, -0.54 + i * 0.27, -0.29 + i * 0.27, F(HOLZ, 0.85 + i * 0.07), S.holz); });
    // planks that slid off, and the green net
    for (const [x, y, z, a, c, l] of [[0.5, 0.62, 0.12, 0.12, 0.42, 1.3], [0.2, 0.5, -0.2, -0.16, 0.36, 1.45], [0.75, 0.3, 0.32, 0.05, 0.2, 1.1]]) f.mit(eul(x, y, z, a, 0, c), () => f.k(-l, l * 0.7, 0, 0.055, -0.13, 0.13, F(HOLZ, 0.8 + r() * 0.35), S.holz));
    const G = []; for (let i = 0; i <= 5; i++) G.push([0, 1, 2, 3].map((j) => [0.45 + i * 0.24 + j * 0.05, [1.12, 0.78, 0.36, 0.02][j] + 0.03 * Math.sin(i * 2 + j) + (j < 2 ? (i - 5) * 0.045 : 0), 0.56 + [0, 0.07, 0.03, 0.16][j] + 0.05 * Math.sin(i * 1.9 + j)])); f.haut(G, (i, j) => F('#2f9a6a', 0.75 + 0.12 * ((i + j) % 3)), S.tuch, -1); f.haut(G.map((q) => q.map(([x, y, z]) => [x, y, z - 0.02])), () => F('#1f6a4a'), S.tuch, 1);
    brocken(f, r, [[-1.95, 0.35, 0.13], [-1.2, -0.7, 0.15], [1.75, -0.65, 0.17]], '#c8785a');
  },
  // autumn tree, thrown over with its root plate and the slab of pavement it stood in
  baum(f, { r, welt, gruen }) {
    f.haut(Array.from({ length: 8 }, (_, i) => { const u = i / 7; return Array.from({ length: 11 }, (_, j) => { const a = j / 10 * 6.2832, R = (0.28 - 0.1 * u) * (1 + 0.08 * Math.sin(a * 3 + u * 5)) + 0.3 * Math.pow(Math.max(0, 1 - u * 5), 2); return [-1.75 + u * 2.9, 0.62 + 0.1 * Math.sin(u * 3) + Math.sin(a) * R, 0.06 * Math.sin(u * 5) + Math.cos(a) * R]; }); }), (i) => F(RINDE, 0.8 + i * 0.05), S.rinde, -1, true);
    // plate of earth, roots out of it
    f.mit(eul(-1.78, 0.72, 0, 0, 0, 1.45), () => scholle(f, 1.35, 1.6, 0.34, r, '#7d5540', S.rinde, '#8f6348'));
    for (let i = 0; i < 10; i++) {   // roots grip the rim of the plate and stick out all round
      const a = i / 10 * 6.2832 + r() * 0.4, c = Math.cos(a), h = Math.sin(a), p = (R, x) => [x, Math.max(0.05, 0.74 + h * R * 0.88), c * R], k = F(RINDE, 0.95 + r() * 0.35); f.stab([-1.62, 0.72, 0], p(0.55, -1.66), 0.16, k, S.rinde); f.stab(p(0.55, -1.66), p(0.86, -1.85), 0.11, k, S.rinde); f.stab(p(0.86, -1.85), p(1.02 + r() * 0.3, -2.02 - r() * 0.3), 0.055, k, S.rinde);
    }
    f.mit(eul(-2.62, 0.02, 0.1, 0.2, 0, -0.32), () => scholle(f, 0.9, 1.7, 0.15, r, '#b7a6b8', S.beton)); brocken(f, r, [[-2.75, -0.95, 0.17], [-1.3, 0.75, 0.13], [-1.35, -0.8, 0.16]], '#a596ae');
    const aeste = [[0.9, 1.0, 0.5, 1.75, 1.02, 0.62], [0.9, 0.7, -0.4, 1.8, 0.75, -0.66], [1.0, 0.75, 0, 2.1, 0.95, 0.05], [0.1, 0.8, 0.2, 0.4, 1.35, 0.55]]; for (const [x, y, z, a, b, c] of aeste) { f.stab([x - 0.35, 0.72, 0], [x, y, z], 0.17, F(RINDE), S.rinde); f.stab([x, y, z], [a, b, c], 0.09, F(RINDE, 1.1), S.rinde); }
    const K = welt(1.5, 0.7, 0); for (const [x, y, z, R, c, n] of [[1.3, 0.62, 0.42, 0.68, 'gold', 46], [1.85, 0.66, -0.4, 0.68, 'rost', 44], [2.25, 0.6, 0.4, 0.58, 'rost', 32], [0.95, 0.6, -0.5, 0.5, 'gold', 26], [1.65, 1.1, 0.02, 0.6, 'gold', 40]]) gruen.ballen(...welt(x, y, z), R, 0.82, c, K, 1.0, r, { karten: n, blatt: 0.33 });
    for (let i = 0; i < 18; i++) { const x = 1.5 + (r() + r() - 1) * 2.1, z = (r() + r() - 1) * 1.9, a = r() * 6, s = 0.1, C = Math.cos(a) * s, D = Math.sin(a) * s; f.quad([x - C, 0.03, z - D], [x + D * 0.6, 0.05, z - C * 0.6], [x + C, 0.03, z + D], [x - D * 0.6, 0.04, z + C * 0.6], F(['#e9a52c', '#cf6a22', '#f0c04a', '#a8421e'][i % 4]), S.stoff, [0, 1, 0]); }
  },
  // HELIOS delivery van on its side: wheels and underbody to the road, roof to the houses
  van(f, { r, bild, dampf }) {
    const w = F(WEISS), n = F(NAVY), d = F(DUNKEL);
    f.k(-2.3, 1.5, 0.02, 1.86, -0.68, 0.98, w, S.lack, '', 0.13); f.k(-2.31, 1.51, 0.35, 0.62, -0.1, 0.99, n, S.lack, 'ouh'); f.k(-2.2, 1.4, 1.862, 1.87, 0.0, 0.26, n, S.lack, 'u'); f.k(-2.2, 1.4, 1.862, 1.87, 0.3, 0.36, F('#ffc63e'), S.lack, 'u');
    // cab: nose, windscreen, side window that now looks up
    f.k(1.45, 2.33, 0.04, 1.82, -0.68, -0.05, w, S.lack, 'l', 0.12); f.quad([1.5, 0.1, 0.94], [2.05, 0.1, -0.05], [2.05, 1.76, -0.05], [1.5, 1.76, 0.94], F('#2f4a70'), S.glas, [1, 0, 1]); for (const [y0, y1] of [[0.04, 0.12], [1.74, 1.84]]) f.quad([1.5, y0, 0.97], [2.1, y0, -0.05], [2.1, y1, -0.05], [1.5, y1, 0.97], w, S.lack, [1, 0, 1]);
    f.dreieck([1.5, 1.83, 0.95], [2.08, 1.83, -0.06], [1.5, 1.83, -0.06], w, S.lack, [0, 1, 0]); f.dreieck([1.5, 1.836, 0.72], [1.92, 1.836, -0.02], [1.5, 1.836, -0.02], F('#2f4a70'), S.glas, [0, 1, 0]);
    let v = [1.58, 0.9, 0.82]; for (const q of [[1.72, 1.15, 0.56], [1.8, 0.8, 0.42], [1.95, 1.1, 0.14]]) { f.stab(v, q, 0.018, F('#dff2ff'), S.lack); v = q; }
    f.k(2.33, 2.36, 0.3, 1.55, -0.42, -0.24, d, S.stoff, 'l'); for (const y of [0.16, 1.5]) f.k(2.33, 2.37, y, y + 0.22, -0.3, -0.1, F('#ffe9b0'), S.leucht, 'l'); f.k(2.24, 2.4, 0.06, 1.8, -0.7, -0.54, F('#4a5068'), S.stoff, '', 0.03);
    // underbody: frame, axles, exhaust, four wheels
    f.k(-2.1, 2.1, 0.2, 1.66, -0.74, -0.66, F('#3a3d52'), S.metall, 'v'); for (const y of [0.52, 1.28]) f.k(-2.0, 2.0, y, y + 0.1, -0.84, -0.74, F('#5a607a'), S.metall, 'v'); f.k(-0.7, 0.4, 0.68, 1.2, -0.9, -0.74, F('#7a4a3a'), S.metall, 'v', 0.05); liegt(f, -2.2, 0.9, 0.36, -0.82, 0.055, 0.055, 7, '#a9b4c4', S.metall, 'ou');
    for (const x of [-1.45, 1.45]) { f.mit(eul(x, 0.2, -0.76), () => f.zyl(0, 0, 0, 1.5, 0.07, 0.07, 7, F('#8292a4'), S.metall, '')); for (const [a, b] of [[0.04, 0.3], [1.58, 1.88]]) { f.zyl(x, -0.7, a, b, 0.35, 0.35, 11, d, S.stoff, 'ou'); for (const [y, s] of [[b, 0.012], [a - 0.012, 0.012]]) f.zyl(x, -0.7, y, y + s, 0.2, 0.2, 8, F('#c9d0da'), S.metall, y > a ? 'o' : 'u'); } }
    // rear doors: one hangs open to the ground
    f.k(-2.33, -2.3, 0.92, 0.95, -0.55, 0.88, d, S.stoff, 'r'); for (const y of [0.16, 1.62]) f.k(-2.34, -2.3, y, y + 0.14, -0.6, -0.3, F('#e0453a'), S.leucht, 'r'); f.k(-2.36, -2.3, 0.72, 0.86, 0.1, 0.16, d, S.metall, 'r');
    f.in(-2.32, 0, 0.15, -Math.PI / 2, () => bild('l_logo', 0.1, 1.32, 0.01, 1.05, 0.6, 0.02)); bild('l_logo', -0.5, 1.12, 1.0, 1.9, 1.08, 0);
    f.k(-2.0, -1.2, 0.3, 0.33, 0.98, 1.0, F('#9aa4b4'), S.lack, 'h'); for (let i = 0; i < 3; i++) f.stab([1.0 + i * 0.12, 0.25, 0.995], [-0.4 + i * 0.3, 0.12 + i * 0.05, 0.995], 0.018, F('#9aa4b4'), S.metall);   // scratches
    for (let i = 0; i < 14; i++) { const x = 1.9 + r() * 1.0, z = -0.5 + r() * 1.5, s = 0.04 + r() * 0.05; f.dreieck([x, 0.02, z], [x + s, 0.03, z + s * 0.4], [x + s * 0.3, 0.02, z + s], F('#bfe6f4'), S.glas, [0, 1, 0]); } dampf(2.2, 0.9, -0.4, 0.35, 2.2, 5);
  },
  // white AEGIS drone, nose down in the road, one duct torn up, the other in the ground
  drohne(f, { r, dampf, schein }) {
    const w = F(WEISS), d = F('#39405c'), rot = F('#ff4a35');
    f.mit(eul(0, 0.55, 0, 0, 0.26, -0.13), () => {
      f.k(-0.85, 0.85, -0.42, 0.34, -0.62, 0.58, w, S.lack, '', 0.2); f.k(-0.6, 0.6, 0.3, 0.54, -0.5, 0.3, w, S.lack, 'u', 0.14); f.k(-0.9, 0.9, -0.12, 0.02, -0.66, 0.4, d, S.lack, '', 0.03); f.k(-0.5, 0.5, 0.5, 0.56, -0.36, -0.1, F('#3a72d8'), S.lack, 'u', 0.02);
      f.k(-0.5, 0.5, -0.26, 0.2, 0.54, 0.64, d, S.lack, 'h', 0.05); f.mit(eul(0, -0.02, 0.64, 0, Math.PI / 2), () => { f.zyl(0, 0, 0, 0.05, 0.2, 0.17, 14, F('#14121c'), S.metall); f.zyl(0, 0, 0.05, 0.07, 0.11, 0.09, 12, rot, S.leucht); }); for (const s of [-1, 1]) f.k(s * 0.36 - 0.06, s * 0.36 + 0.06, 0.04, 0.09, 0.64, 0.66, rot, S.leucht, 'h');
      for (const x of [-0.3, 0, 0.3]) f.k(x - 0.1, x + 0.1, -0.2, 0.16, -0.68, -0.6, d, S.metall, 'v', 0.02); f.stab([0.42, 0.5, -0.35], [0.55, 0.95, -0.5], 0.03, d, S.metall);
    });
    const rotor = (R) => { const n = 12; for (const [Ra, y0, y1, c, s] of [[R, 0, 0.24, WEISS, 1], [R - 0.07, 0, 0.24, '#39405c', -1]]) for (let i = 0; i < n; i++) { const p = (k, y) => [Math.cos(k / n * 6.2832) * Ra, y, Math.sin(k / n * 6.2832) * Ra], q = (i + 0.5) / n * 6.2832; f.quad(p(i, y0), p(i + 1, y0), p(i + 1, y1), p(i, y1), F(c), S.lack, [Math.cos(q) * s, 0, Math.sin(q) * s]); if (s > 0) for (const [y, o] of [[y0, -1], [y1, 1]]) { const g = (k) => [Math.cos(k / n * 6.2832) * (R - 0.07), y, Math.sin(k / n * 6.2832) * (R - 0.07)]; f.quad(p(i, y), p(i + 1, y), g(i + 1), g(i), F('#3a72d8'), S.lack, [0, o, 0]); } } for (let i = 0; i < 3; i++) f.mit(eul(0, 0.12, 0, i * 2.094 + 0.4, 0.2), () => f.k(0.05, R - 0.12, -0.012, 0.012, -0.05, 0.05, d, S.metall)); f.zyl(0, 0, 0.04, 0.2, 0.09, 0.06, 9, w, S.lack, 'ou'); };
    f.mit(eul(-1.36, 0.4, 0, 0, 0.1, -0.62), () => rotor(0.5)); f.stab([-0.8, 0.5, 0], [-1.05, 0.48, 0], 0.16, d, S.metall); f.mit(eul(1.38, 0.1, 0.02, 0, -0.12, 0.3), () => rotor(0.5)); f.stab([0.8, 0.36, 0], [1.05, 0.26, 0], 0.16, d, S.metall);
    brocken(f, r, [[0.55, 0.85, 0.2], [-0.5, 0.92, 0.16], [1.15, 0.72, 0.14], [0.1, 1.05, 0.11], [-1.2, -0.7, 0.12]], ASPHALT); dampf(0.3, 1.05, -0.3, 0.5, 3.4, 7, '#8a7f98'); schein(0, 0.5, 0.95, 0.8, '#a8281a');
  },
  // two staggered rows, five layers; the top one is not complete
  sand(f, { r }) {
    const sack = (x, y, z, a, k) => f.mit(eul(x, y, z, a, 0, (r() - 0.5) * 0.06), () => { const c = F(['#d2b27a', '#c4a168', '#dcc08c'][r() * 3 | 0], 0.85 + r() * 0.2); f.k(-0.32, 0.32, 0, 0.225, -k, k, c, S.tuch, 'u', 0.085); });
    for (let j = 0; j < 5; j++) { const n = j === 4 ? 3 : 5 - (j % 2), t = 3.2 / 5; for (let i = 0; i < n; i++) sack(-1.6 + t * (i + 0.5 + (j % 2) * 0.5) + (j === 4 ? 0.4 : 0), j * 0.212, (r() - 0.5) * 0.05, (r() - 0.5) * 0.16, 0.36 - j * 0.015); }
    sack(1.95, 0, 0.35, 0.9, 0.34); f.zyl(-0.7, 0.42, 0, 0.012, 0.5, 0.1, 9, F('#d8bd86'), S.stoff);
  },
  // market stand that nobody packed up
  stand(f, { r }) {
    f.k(-1.5, 1.5, 0.08, 0.86, -0.36, 0.3, F('#8a5a38'), S.holz, 'uo'); for (let i = 0; i < 6; i++) f.k(-1.5 + i * 0.5, -1.03 + i * 0.5, 0.1, 0.82, 0.3, 0.34, F(['#1f8f92', '#2aa0a0'][i % 2]), S.lack, 'hu'); for (let i = 0; i < 6; i++) f.k(-1.5 + i * 0.5, -1.03 + i * 0.5, 0.1, 0.82, -0.4, -0.36, F(['#fff0d2', '#c95742'][i % 2]), S.lack, 'vu'); f.k(-1.55, 1.55, 0.86, 0.92, -0.42, 0.44, F(HOLZ), S.holz, '', 0.015);
    for (const x of [-1.48, 1.48]) for (const [z, h] of [[-0.4, 2.5], [0.4, 2.36]]) f.k(x - 0.04, x + 0.04, 0, h, z - 0.04, z + 0.04, F(HOLZ, 0.85), S.holz, 'u');
    for (const [i, c] of ['#f28a1e', '#d9432c', '#8fc043'].entries()) f.mit(eul(-1.05 + i * 0.735, 0.93, 0.1, 0, 0.22), () => DING.kiste(f, S.lack, r, c));
    f.in(0, 0, -0.55, 0, () => markise(f, -1.7, 1.7, 2.66, ['#c95742', '#fff0d2'], 1.3, 0.24, true)); f.quad([-1.7, 2.62, -0.55], [1.7, 2.62, -0.55], [1.7, 2.35, -0.55], [-1.7, 2.35, -0.55], F('#a8452f'), S.tuch, [0, 0, -1]);
    for (const [z, a] of [[0.42, 0], [-0.42, Math.PI]]) f.in(-0.3, 1.5, z, a, () => { f.k(-0.36, 0.36, -0.16, 0.16, -0.01, 0.01, F('#2a3a4a'), S.lack); for (const [x0, x1, y0, y1, c] of [[-0.28, 0.28, 0.02, 0.08, '#fff0d2'], [-0.2, 0.12, -0.08, -0.03, '#ffc63e']]) f.quad([x0, y0, 0.012], [x1, y0, 0.012], [x1, y1, 0.012], [x0, y1, 0.012], F(c), S.putz, [0, 0, 1]); for (const x of [-0.3, 0.3]) f.stab([x, 0.16, 0], [x, 0.85, 0], 0.012, F(DUNKEL), S.stoff); });
    for (let i = 0; i < 3; i++) f.mit(eul(1.13, 0.92 + i * 0.1, 0.02, 0.1 - i * 0.13), () => f.k(-0.3 + i * 0.03, 0.3 - i * 0.03, 0, 0.095, -0.24, 0.24, F(['#d8bd86', '#e8d3a0', '#c98a4a'][i]), S.tuch, 'u', 0.03));   // folded sacks
    for (const [x, z] of [[-0.6, 1.0], [0.4, 0.85]]) f.kugel(x, 0.075, z, 0.075, 7, F('#f28a1e'), S.lack);
  },
};

export function baueHindernisse({ zelle, bilder, dunst, gruen }) {
  hindernisse().forEach(([art, x, z, a, y], i) => zelle(x, z).in(x, y, z, a, (f) => {
    const m = f.m.clone(), welt = (u, v, w) => new THREE.Vector3(u, v, w).applyMatrix4(m).toArray();
    BAU[art](f, { r: lcg(i * 37 + 5), welt, gruen, bild: (name, u, v, w, b, h, schief) => bilder.push({ name, m: f.m.clone(), x: u, y: v, z: w, b, h, schief }), dampf: (u, v, w, ...q) => dunst.dampf(...welt(u, v, w), ...q), schein: (u, v, w, ...q) => dunst.schein(...welt(u, v, w), ...q) });
  }));
}
