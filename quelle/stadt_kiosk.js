// Nora's Kiosk as the heart of the block (Justin, 31.12., phase 1): awning, what stands outside, her own things inside, and the
// lived-in windows of the three houses in the row. Frame as in stadt_laeden_innen.js: x along the front, z > 0 to the street.
import { S, F, lcg } from './brooklynform.js';
import { H0, HS } from './stadt_grandavenue.js';
import { TAFELN, satz, grund, plakat, kreis, eck } from './stadt_ga_tafeln.js';
import { fahrrad } from './brooklyngehweg.js';
import { schrift } from './schrift.js';

const EISEN = '#23262b', GOLD = '#e8b04a', CREME = '#fff0d2', HOLZ = '#9a6238', HELL = '#c98a4a', PI = Math.PI;
const GRUEN = ['#4a7f62', '#efe6cc'];   // a green that the sun has faded
const BUNT = ['#e0452f', '#ffc63e', '#2f8fd0', '#e8468a', '#3f9d58', '#7a4fc0'], bunt = (i) => F(BUNT[i % BUNT.length]);

// ---- painted boards of the kiosk
const HAND = '"Comic Sans MS", "Segoe Print", "Barlow Condensed", cursive';
const zettel = (c, zeilen, w = 256, h = 192, tinte = '#2a2438') => [w, h, (x) => { grund(x, w, h, c); zeilen.forEach((t, i) => satz(x, t, w, h / zeilen.length, { y: h * (i + 0.55) / zeilen.length, c: tinte, gr: h * 0.62 / zeilen.length, f: HAND, dick: 700 })); }];
const helm = (x, a, b, c) => { kreis(x, a, b + 34, 17, '#d8a078'); eck(x, c, [a - 24, b + 28], [a - 16, b + 6], [a + 16, b + 6], [a + 24, b + 28]); x.fillStyle = '#2b2838'; x.fillRect(a - 24, b + 52, 48, 52); x.fillStyle = '#ffd23e'; x.fillRect(a - 24, b + 76, 48, 7); };
Object.assign(TAFELN, {
  kreide: [256, 384, (x, w, h) => { grund(x, w, h, '#24332e', '#b8905a'); [['TODAY', '#ffe27a', 58], ['Coffee  1.20', '#f2ede0', 38], ['Bagel  2.00', '#f2ede0', 38], ['Lemonade  1.50', '#ff9ac0', 36], ['Ice  2.00', '#8fd8ff', 38], ['say hi to Oskar', '#b8e08a', 30]].forEach(([t, c, gr], i) => satz(x, t, w * 0.9, h, { y: 52 + i * 56, c, gr, f: HAND, dick: 600 })); }],
  schuld: zettel('#ffe27a', ['Funke,', 'du schuldest mir', 'noch 12,50!', '– Nora']),
  zeiten: zettel('#f6f0dc', ['OPEN', 'Mon – Sat  6 – late', 'Sun  8 – late', 'ring the bell'], 192, 256),
  angebot: zettel('#cfe8f0', ['FRESH BAGELS', 'every morning', '3 for 5'], 256, 160, '#a8283a'),
  lostcat: zettel('#ffd0d0', ['PIANO LESSONS', 'Mrs. Aydin, Willow St', 'ask inside'], 256, 160),
  chalk: [160, 160, (x, w, h) => { kreis(x, 80, 80, 78, '#2b2350'); eck(x, '#42dccb', [30, 104], [36, 52], [60, 78], [80, 40], [100, 78], [124, 52], [130, 104]); satz(x, 'CHALK', w * 0.8, h, { y: 126, c: '#ff5a9a', gr: 34, dick: 900 }); }],
  foto9: [256, 192, (x, w, h) => { grund(x, w, h, '#c9a878'); x.fillStyle = '#8a3a2a'; x.fillRect(14, 26, w - 28, 80); for (let i = 0; i < 4; i++) helm(x, 50 + i * 52, 44 + (i % 2) * 8, ['#c4322c', '#ffc63e', '#c4322c', '#f4efe2'][i]); x.fillStyle = '#f6f0dc'; x.fillRect(14, 152, w - 28, 30); satz(x, 'FIRE STATION 9', w * 0.86, h, { y: 168, c: '#2a2438', gr: 26 }); }],
  kind9: [256, 192, (x, w, h) => { grund(x, w, h, '#fbf7ea'); x.fillStyle = '#e0452f'; x.fillRect(58, 56, 130, 100); eck(x, '#8a2430', [48, 58], [123, 16], [198, 58]); x.fillStyle = '#5a3420'; x.fillRect(102, 104, 42, 52); satz(x, '9', w, 40, { y: 80, c: '#ffd23e', gr: 44, f: HAND }); kreis(x, 222, 34, 20, '#ffc63e'); x.fillStyle = '#3f9d58'; x.fillRect(0, 156, w, 10); for (const a of [20, 40]) { kreis(x, a, 122, 8, '#2f5fb0'); x.fillStyle = '#2f5fb0'; x.fillRect(a - 2, 128, 4, 28); } satz(x, 'for Nora', w, 24, { y: 180, c: '#7a4fc0', gr: 20, f: HAND }); }],
  kindbahn: [256, 192, (x, w, h) => { grund(x, w, h, '#fbf7ea'); x.fillStyle = '#2a2438'; x.fillRect(0, 128, w, 7); for (let i = 20; i < w; i += 70) x.fillRect(i, 134, 8, 50); ['#2f8f9a', '#2f8f9a', '#e0452f'].forEach((c, i) => { x.fillStyle = c; x.fillRect(18 + i * 76, 72, 68, 50); x.fillStyle = '#ffe9a8'; for (const d of [8, 40]) x.fillRect(18 + i * 76 + d, 82, 20, 18); kreis(x, 34 + i * 76, 124, 8, '#2a2438'); kreis(x, 70 + i * 76, 124, 8, '#2a2438'); }); kreis(x, 40, 30, 18, '#ffc63e'); satz(x, 'THE TRAIN', w, 30, { y: 30, c: '#7a4fc0', gr: 28, f: HAND }); }],
  eiskunst: [384, 160, (x, w, h) => { grund(x, w, h, '#8fd0e0'); for (let i = 0; i < 3; i++) { const a = 60 + i * 72; x.fillStyle = '#c98a4a'; x.fillRect(a - 5, 100, 10, 40); x.fillStyle = ['#ff8fb0', '#ffcf4a', '#a878e0'][i]; x.fillRect(a - 26, 24, 52, 84); kreis(x, a, 26, 26, ['#ff8fb0', '#ffcf4a', '#a878e0'][i]); } satz(x, "NORA'S ICE", 140, h, { y: 62, c: '#fff', gr: 40, dick: 900 }); x.save(); x.translate(240, 30); satz(x, "Nora's", 136, 50, { c: '#a8283a', gr: 46, f: HAND }); satz(x, 'ICE POPS', 136, 140, { y: 92, c: '#1f4f6a', gr: 40, dick: 900 }); x.restore(); }],
  kalender: [192, 256, (x, w, h) => { grund(x, w, h, '#f6f4ee'); x.fillStyle = '#c4322c'; x.fillRect(0, 0, w, 62); satz(x, 'DECEMBER', w, 62, { y: 32, c: '#fff', gr: 36 }); x.fillStyle = '#4a4458'; for (let i = 0; i < 31; i++) x.fillRect(14 + (i % 7) * 25, 84 + (i / 7 | 0) * 32, 15, 18); x.strokeStyle = '#c4322c'; x.lineWidth = 4; x.beginPath(); x.arc(21 + 2 * 25, 93 + 4 * 32, 17, 0, 7); x.stroke(); }],
  marken: plakat('#c4322c', 0, 'FIZZ!', "BOLT · BUNNY'S", (x) => { for (let i = 0; i < 3; i++) { const a = 62 + i * 66; x.fillStyle = ['#ffcf4a', '#42dccb', '#fff0d2'][i]; x.fillRect(a - 24, 150 + i % 2 * 24, 48, 110); kreis(x, a, 150 + i % 2 * 24, 24, '#e6edf0'); } }),
});

const tafel = (T, f, name, x, y, z, b, h) => T.push({ name, m: f.m.clone(), x, y, z, b, h });
// a tin can with a small plant
function dose(f, x, y, z, i) { f.zyl(x, z, y, y + 0.17, 0.085, 0.085, 10, F(['#c4322c', '#2f8fd0', '#c9d0da'][i % 3]), S.metall, 'o'); f.zyl(x, z, y + 0.05, y + 0.12, 0.088, 0.088, 10, F(CREME), S.stoff, ''); for (let k = 0; k < 6; k++) f.kugel(x + Math.cos(k * 1.9 + i) * 0.06, y + 0.21 + (k % 3) * 0.045, z + Math.sin(k * 1.9 + i) * 0.05, 0.055, 6, F(k % 2 ? '#5f8f35' : '#3f7a3a'), S.gras); if (i % 2) for (let k = 0; k < 3; k++) f.kugel(x - 0.06 + k * 0.06, y + 0.32, z + 0.03, 0.028, 5, F(['#ff6a5a', '#ffd23e', '#fff0e0'][k]), S.stoff); }
// a crate of drinks, b wide: two sizes on the pavement
function kiste(f, x, y, z, b, c, a) { f.in(x, y, z, a, () => { const k = F(c); f.k(-b, b, 0, 0.06, -0.22, 0.22, k, S.lack, 'u'); for (const [p, q] of [[-b, -b + 0.05], [b - 0.05, b]]) f.k(p, q, 0.06, 0.27, -0.22, 0.22, k, S.lack); for (const w of [-0.22, 0.17]) f.k(-b + 0.05, b - 0.05, 0.17, 0.27, w, w + 0.05, k, S.lack); for (let p = -b + 0.13; p < b - 0.08; p += 0.15) for (const w of [-0.09, 0.09]) { const g = F(['#7ab8a0', '#c98a3a', '#e0665a'][Math.round((p + w) * 17 + 30) % 3]); f.zyl(p, w, 0.06, 0.28, 0.048, 0.048, 7, g, S.glas, ''); f.zyl(p, w, 0.28, 0.36, 0.02, 0.018, 6, g, S.glas); } }); }
// a cat curled up asleep
function katze(f, x, y, z) {
  const c = F('#d98a3a'), hell = F('#f4dcb0'), dunkel = F('#a85a24');
  f.kugel(x, y + 0.095, z, 0.15, 10, c, S.stoff, 0.66); f.kugel(x - 0.06, y + 0.09, z + 0.02, 0.11, 9, c, S.stoff, 0.75); f.kugel(x + 0.13, y + 0.09, z + 0.07, 0.082, 9, c, S.stoff, 0.9);
  for (const q of [-0.045, 0.045]) f.dreieck([x + 0.1 + q, y + 0.15, z + 0.08], [x + 0.16 + q, y + 0.15, z + 0.08], [x + 0.13 + q * 1.5, y + 0.22, z + 0.08], dunkel, S.stoff, [0, 0, 1]);
  f.kugel(x + 0.14, y + 0.065, z + 0.14, 0.035, 7, hell, S.stoff, 0.7); for (const q of [-0.028, 0.028]) f.k(x + 0.13 + q - 0.018, x + 0.13 + q + 0.018, y + 0.105, y + 0.112, z + 0.148, z + 0.152, F(EISEN), S.lack, 'h');
  for (let i = 0; i < 9; i++) { const P = (k) => [x - 0.14 + k * 0.036, y + 0.035, z + 0.02 + Math.sin(k / 9 * PI) * 0.17]; f.stab(P(i), P(i + 1), 0.05, i % 2 ? dunkel : c, S.stoff); } for (const q of [-0.07, 0.0, 0.07]) f.stab([x + q, y + 0.19, z - 0.07], [x + q, y + 0.19, z + 0.07], 0.022, dunkel, S.stoff);
}
// striped cloth: folds between the ribs, a belly in the middle, a hem and scallops that the wind moves (S.tuch)
function markise(f, x0, x1, y, seed) {
  const n = Math.round((x1 - x0) / 0.4) | 1, b = (x1 - x0) / n, t = 1.25, h = 0.66, K = 8, Q = 4, r = lcg(seed), falte = Array.from({ length: n + 1 }, () => 0.02 + r() * 0.035);
  const p = (i, q, k, d = 0) => { const u = k / K, v = q / Q, x = x0 + (i + v) * b, bauch = Math.sin(u * PI), durch = bauch * (0.07 + 0.06 * Math.sin((x - x0) / (x1 - x0) * PI)) + Math.sin(v * PI) * bauch * falte[i] + Math.sin(u * PI * 3 + x * 5) * 0.008; return [x, y - h * u - durch - d, 0.04 + (t - 0.04) * u]; };
  for (let i = 0; i < n; i++) {
    const c = GRUEN[i % 2], G = [], D = [];
    for (let k = 0; k <= K; k++) { G.push([0, 1, 2, 3, 4].map((q) => p(i, q, k))); D.push([0, 1, 2, 3, 4].map((q) => p(i, q, k, 0.035))); }
    f.haut(G, (k, q) => F(c, q === 0 || q === Q - 1 ? 0.9 : 1.02), S.tuch, 1); f.haut(D, () => F(c, 0.55), S.tuch, -1);
    const Z = [[], []]; for (let q = 0; q <= 6; q++) { const v = q / 6, a = p(i, v * Q, K), tief = 0.09 + 0.14 * Math.sqrt(Math.max(0, 1 - (v * 2 - 1) ** 2)); Z[0].push(a); Z[1].push([a[0], a[1] - tief, t + 0.02 + 0.035 * Math.sin(v * PI)]); }
    f.haut(Z, () => F(c, 0.93), S.tuch, -1); f.haut(Z, () => F(c, 0.6), S.tuch, 1);
    for (let q = 0; q < 6; q++) f.stab([Z[0][q][0], Z[0][q][1] - 0.012, t + 0.012], [Z[0][q + 1][0], Z[0][q + 1][1] - 0.012, t + 0.012], 0.028, F(c, 0.72), S.stoff);
  }
  for (const [x, s] of [[x0, -1], [x1, 1]]) { for (let k = 0; k < K; k++) { const a = p(s < 0 ? 0 : n - 1, s < 0 ? 0 : Q, k), e = p(s < 0 ? 0 : n - 1, s < 0 ? 0 : Q, k + 1); for (const o of [s, -s]) f.quad([x, y - h, a[2]], [x, y - h, e[2]], e, a, F(GRUEN[0], o === s ? 0.85 : 0.55), S.tuch, [o, 0, 0]); } f.stab([x, y - h - 0.06, 0], [x, y - h - 0.02, t], 0.035, F(EISEN), S.metall); }
  f.stab([x0, y - h - 0.02, t - 0.01], [x1, y - h - 0.02, t - 0.01], 0.035, F('#5f6f7c'), S.metall);
}
// small warm bulbs on a sagging wire
function lichterkette(f, x0, x1, y, z) { const n = Math.round((x1 - x0) / 0.27), P = (i) => [x0 + (x1 - x0) * i / n, y - Math.abs(Math.sin(i / n * PI * 4)) * 0.07, z]; for (let i = 0; i < n; i++) { f.stab(P(i), P(i + 1), 0.012, F(EISEN), S.stoff); const [a, b] = P(i + 0.5); f.zyl(a, z, b - 0.05, b - 0.015, 0.016, 0.016, 6, F(EISEN), S.metall); f.kugel(a, b - 0.075, z, 0.032, 6, F('#ffd27a'), S.leucht, 1.25); } }

// ---- the street side; Y: the pavement lies a step below the shop floor
export function kioskAussen(f, T) {
  const Y = -0.16, H = F(HOLZ), E = F(EISEN);
  markise(f, 0.35, 3.55, 3.3, 41); markise(f, 5.45, 8.65, 3.3, 97); lichterkette(f, 0.45, 3.45, 2.5, 1.2); lichterkette(f, 5.55, 8.55, 2.5, 1.2);
  // a little gold around her sign: corners and two flourishes
  for (const x of [1.8, 7.2]) { for (const y of [3.4, 3.94]) f.kugel(x, y, 0.2, 0.045, 8, F(GOLD), S.metall); for (let i = 0; i < 10; i++) { const P = (k) => [x + (x < 4.5 ? -1 : 1) * (0.12 + k * 0.035), 3.67 + Math.sin(k * 0.75) * 0.13 * (1 - k / 12), 0.2]; f.stab(P(i), P(i + 1), 0.022, F(GOLD), S.metall); } }
  // the door: a frame of its own, hinges, a handle plate, the bell above
  for (const x of [3.62, 5.3]) f.k(x, x + 0.08, 0, 2.86, 0, 0.09, F('#7a4228'), S.holz, 'h', 0.015); f.k(3.62, 5.38, 2.8, 2.92, 0, 0.1, F('#7a4228'), S.holz, 'h', 0.015);
  for (const y of [0.35, 1.2, 2.05]) f.k(3.74, 3.79, y, y + 0.14, -0.26, -0.2, F(GOLD), S.metall, 'h');
  f.stab([5.34, 2.72, 0.06], [5.1, 2.72, 0.28], 0.025, E, S.metall); f.zyl(5.1, 0.28, 2.5, 2.64, 0.085, 0.035, 10, F(GOLD), S.metall, 'ou'); f.kugel(5.1, 2.48, 0.28, 0.025, 6, F(GOLD), S.metall);
  // house number and a mended tile in the pavement
  f.k(5.42, 5.62, 2.2, 2.42, 0.14, 0.16, F('#1f4f6a'), S.lack, 'h'); schrift(f, '22', 5.52, 2.25, 0.172, 0.018, F(CREME), S.lack, 0.006); f.k(4.0, 4.55, Y, Y + 0.012, 0.35, 0.9, F('#b8705a'), S.stein, 'u');
  // left of the door: two crates of different size, the bicycle with its basket, tin-can plants, the newspaper stand with the cat
  kiste(f, 0.62, Y, 0.34, 0.38, '#2f5fb0', 0.03); kiste(f, 0.6, Y + 0.33, 0.34, 0.38, '#c4322c', -0.08); kiste(f, 0.66, Y + 0.66, 0.34, 0.24, '#3f9d58', 0.2);
  f.in(1.9, Y, 0.3, 0, () => fahrrad(f, '#d8582c', true));
  f.in(3.12, Y, 0.3, 0, () => { f.k(-0.42, 0.42, 0, 0.3, -0.22, 0.22, H, S.holz, 'u', 0.02); for (let j = 0; j < 2; j++) { const y = 0.42 + j * 0.34, z = 0.14 - j * 0.16; f.k(-0.4, 0.4, y - 0.12, y - 0.08, z - 0.1, z + 0.08, H, S.holz); tafel(T, f, 'zeitung1', -0.2, y + 0.11, z, 0.34, 0.38); tafel(T, f, 'zeitung2', 0.2, y + 0.11, z, 0.34, 0.38); } for (const x of [-0.4, 0.4]) f.stab([x, 0, -0.18], [x, 1.02, -0.18], 0.04, E, S.metall);
    f.k(-0.44, 0.44, 0.98, 1.02, -0.24, 0.1, H, S.holz, '', 0.008); for (let i = 0; i < 3; i++) f.k(-0.34 + i * 0.012, 0.3 + i * 0.012, 1.02 + i * 0.018, 1.035 + i * 0.018, -0.22, 0.08, F('#e8dfc8'), S.stoff, 'u'); katze(f, -0.04, 1.07, -0.09); schrift(f, 'DAILY PULSE', 0, 0.1, 0.232, 0.02, F(CREME), S.lack, 0.006); });
  for (const [x, i] of [[0.95, 0], [1.2, 1], [3.1, 2]]) dose(f, x, 0.71, 0.1, i); for (const [x, i] of [[7.75, 3], [8.1, 4]]) dose(f, x, 0.71, 0.1, i);
  // by the door: a water bowl for dogs, the chalk board with today's prices
  f.zyl(5.48, 0.32, Y, Y + 0.09, 0.17, 0.14, 12, F('#c9d0da'), S.metall, 'u'); f.zyl(5.48, 0.32, Y + 0.075, Y + 0.082, 0.14, 0.14, 12, F('#7fc8e0'), S.glas, 'o'); schrift(f, 'DOGS', 5.48, Y + 0.012, 0.47, 0.012, F('#2f5fb0'), S.lack, 0.004);
  f.in(5.95, Y, 0.85, -0.35, () => { f.k(-0.33, 0.33, 0.08, 1.02, -0.04, 0.02, H, S.holz, '', 0.02); tafel(T, f, 'kreide', 0, 0.55, 0.028, 0.57, 0.86); for (const x of [-0.29, 0.29]) f.stab([x, 0.96, -0.03], [x, 0, -0.36], 0.035, E, S.metall); });
  // a regulars' bench with a worn cushion and her chipped cup, the notice board above it
  f.in(7.25, Y, 0.36, 0, () => { for (const x of [-0.72, 0.72]) f.k(x - 0.05, x + 0.05, 0, 0.44, -0.2, 0.22, E, S.metall, 'u'); for (let i = 0; i < 3; i++) f.k(-0.85, 0.85, 0.44, 0.49, -0.2 + i * 0.15, -0.08 + i * 0.15, F(i === 1 ? '#3f8a5c' : '#2f7a52'), S.holz, '', 0.01); for (const y of [0.64, 0.8]) f.k(-0.85, 0.85, y, y + 0.11, -0.26, -0.22, F('#2f7a52'), S.holz, '', 0.008);
    f.k(-0.7, -0.22, 0.49, 0.56, -0.18, 0.2, F('#c4523a'), S.stoff, 'u', 0.03); f.zyl(0.5, 0.02, 0.49, 0.61, 0.05, 0.055, 10, F('#f4efe2'), S.lack, 'o'); f.zyl(0.5, 0.02, 0.6, 0.612, 0.042, 0.042, 10, F('#5a3420'), S.lack, 'o'); f.k(0.535, 0.56, 0.59, 0.615, -0.005, 0.045, F('#8a6a5a'), S.stein, ''); f.k(0.55, 0.59, 0.52, 0.58, 0.01, 0.03, F('#f4efe2'), S.lack); });
  f.k(6.35, 7.45, 1.25, 2.15, -0.1, -0.06, H, S.holz, 'h', 0.02); tafel(T, f, 'brett', 6.9, 1.7, -0.05, 0.98, 0.78);
  // her ice chest, painted by herself
  f.in(8.5, Y, 0.42, 0, () => { f.k(-0.4, 0.4, 0, 0.84, -0.3, 0.3, F('#eef0f4'), S.lack, 'u', 0.07); f.k(-0.38, 0.38, 0.84, 0.9, -0.28, 0.28, F('#c9ccd8'), S.lack, '', 0.025); f.stab([-0.2, 0.92, 0.24], [0.2, 0.92, 0.24], 0.03, F('#8a8f9a'), S.metall); tafel(T, f, 'eiskunst', 0, 0.46, 0.305, 0.72, 0.3); });
  // on the glass: hours, offers, neighbours' notes, the debt, a child's train, a sticker
  for (const [n, x, y, b, h] of [['zeiten', 5.52, 1.55, 0.22, 0.3], ['angebot', 1.0, 2.1, 0.5, 0.31], ['lostcat', 2.95, 1.25, 0.42, 0.26], ['schuld', 6.15, 1.3, 0.4, 0.3], ['kindbahn', 8.0, 2.05, 0.46, 0.34], ['chalk', 3.0, 0.85, 0.17, 0.17]]) { tafel(T, f, n, x, y, n === 'zeiten' ? 0.17 : -0.1, b, h); if (n !== 'chalk' && n !== 'zeiten') f.k(x - 0.05, x + 0.05, y + h / 2 - 0.02, y + h / 2 + 0.03, -0.1, -0.095, F('#f4ecc8'), S.stoff, 'h'); }
  tafel(T, f, 'spaet2', 4.5, 3.08, 0.2, 1.6, 0.2);
}

// ---- inside: what is hers
export function kioskInnen(f, M, T) {
  const [tx0, , tz0, tz1, th] = M.theke, x = tx0 + 0.22;
  // on the counter: free sweets, a small lamp, her cup, the debt slip by the till
  f.zyl(x, tz1 - 1.25, th, th + 0.09, 0.09, 0.16, 12, F('#cfe6ea'), S.glas, 'u'); for (let i = 0; i < 16; i++) f.kugel(x + Math.cos(i * 2.4) * 0.09 * (i % 3) / 2, th + 0.09 + (i % 3) * 0.016, tz1 - 1.25 + Math.sin(i * 2.4) * 0.09 * (i % 3) / 2, 0.026, 6, bunt(i), S.lack);
  f.zyl(x + 0.25, tz0 + 0.55, th, th + 0.03, 0.09, 0.08, 10, F(GOLD), S.metall, 'u'); f.stab([x + 0.25, th + 0.03, tz0 + 0.55], [x + 0.25, th + 0.34, tz0 + 0.55], 0.022, F(GOLD), S.metall); f.zyl(x + 0.25, tz0 + 0.55, th + 0.28, th + 0.45, 0.14, 0.07, 10, F('#3f8a5c'), S.lack, ''); f.kugel(x + 0.25, th + 0.3, tz0 + 0.55, 0.04, 6, F('#ffe6a0'), S.leucht);
  f.zyl(x + 0.1, tz1 - 0.95, th, th + 0.11, 0.045, 0.05, 10, F('#f4efe2'), S.lack, 'o');
  f.in(tx0 - 0.04, 0, tz0 + 0.7, -PI / 2, () => { tafel(T, f, 'schuld', 0, th - 0.22, 0.02, 0.3, 0.23); tafel(T, f, 'angebot', 0.55, th - 0.3, 0.02, 0.36, 0.22); });
  // on the fridge a sticker of Chalk; the crew of Station 9, a child's picture, the calendar and the brands on the walls
  const [kx0, , , kz1] = M.kuehl; tafel(T, f, 'chalk', kx0 + 1.6, 1.72, kz1 + 0.05, 0.22, 0.22);
  f.in(8.68, 0.82, -3.2, -PI / 2, () => { f.k(-0.42, 0.42, 1.98, 2.62, 0, 0.03, F(GOLD), S.metall, 'h', 0.012); tafel(T, f, 'foto9', 0, 2.3, 0.035, 0.74, 0.56); tafel(T, f, 'kind9', 0.8, 2.2, 0.02, 0.5, 0.38); tafel(T, f, 'kalender', -0.72, 2.2, 0.02, 0.36, 0.48); });
  f.in(0.31, 0, -5.6, PI / 2, () => tafel(T, f, 'marken', 0, 2.3, 0.02, 0.7, 1.0));
  // a little fan on the newspaper shelf
  f.in(0.55, 1.45, -0.8, PI / 2 - 0.4, () => { f.zyl(0, 0, 0, 0.04, 0.11, 0.1, 10, F('#2f8f9a'), S.lack, 'u'); f.stab([0, 0.04, 0], [0, 0.2, 0], 0.03, F('#2f8f9a'), S.lack); for (let i = 0; i < 14; i++) { const P = (k) => [Math.cos(k / 7 * PI) * 0.17, 0.33 + Math.sin(k / 7 * PI) * 0.17, 0.05]; f.stab(P(i), P(i + 1), 0.014, F('#c9d0da'), S.metall); if (i % 2) f.stab([0, 0.33, 0.05], P(i), 0.008, F('#c9d0da'), S.metall); } for (let i = 0; i < 3; i++) { const a = i * 2.1; f.dreieck([0, 0.33, 0.02], [Math.cos(a) * 0.14, 0.33 + Math.sin(a) * 0.14, 0.02], [Math.cos(a + 0.9) * 0.14, 0.33 + Math.sin(a + 0.9) * 0.14, 0.02], F('#7fc8d0'), S.lack, [0, 0, 1]); } f.kugel(0, 0.33, 0.05, 0.035, 6, F(GOLD), S.metall); });
}

// ---- the windows above: each flat tells who lives there. Drawn in the reveal, before the pane (z -0.34 .. 0)
const vorhang = (f, x0, x1, y0, y1, c, links = true, rechts = true) => { for (const [a, s] of [[x0 + 0.14, 1], [x1 - 0.14, -1]]) { if (s > 0 ? !links : !rechts) continue; const G = []; for (let i = 0; i <= 5; i++) { const v = i / 5, y = y1 - 0.14 - v * (y1 - y0 - 0.3), w = 0.3 - Math.sin(v * PI * 0.8) * 0.14; G.push([0, 1, 2, 3].map((j) => [a + s * w * j / 3, y, -0.185 + (j % 2) * 0.03])); } f.haut(G, (i, j) => F(c, j % 2 ? 0.86 : 1), S.stoff, s); f.haut(G, () => F(c, 0.8), S.stoff, -s); } };
const poster = (f, x, y, w, h, c, d) => { f.k(x, x + w, y, y + h, -0.2, -0.19, F(c), S.stoff, 'h'); f.kugel(x + w / 2, y + h * 0.6, -0.19, w * 0.22, 7, F(d), S.stoff, 1); f.k(x + w * 0.15, x + w * 0.85, y + h * 0.1, y + h * 0.2, -0.19, -0.185, F(d), S.stoff, 'h'); };
const PROFILE = [
  (f, x0, x1, y0, y1, m) => {   // family: bright curtains, drawings on the glass, toys on the sill
    vorhang(f, x0, x1, y0, y1, '#f0b23a'); poster(f, m - 0.34, y0 + 0.9, 0.26, 0.3, '#fbf7ea', '#e0452f'); poster(f, m + 0.06, y0 + 0.75, 0.3, 0.24, '#fbf7ea', '#2f8fd0'); for (let i = 0; i < 3; i++) f.k(m - 0.3 + i * 0.16, m - 0.18 + i * 0.16, y0 + 0.02, y0 + 0.14 + (i % 2) * 0.1, -0.04, 0.1, bunt(i), S.lack, 'u', 0.015); f.kugel(m + 0.3, y0 + 0.11, 0.04, 0.09, 9, F('#e0452f'), S.lack); },
  (f, x0, x1, y0, y1, m) => {   // old lady: lace, geraniums, her cat
    vorhang(f, x0, x1, y0, y1, '#fbf6ea'); for (let x = x0 + 0.16; x < x1 - 0.2; x += 0.16) f.dreieck([x, y1 - 0.14, -0.18], [x + 0.16, y1 - 0.14, -0.18], [x + 0.08, y1 - 0.3, -0.18], F('#fbf6ea'), S.stoff, [0, 0, 1]); dose(f, m - 0.32, y0, 0.12, 1); dose(f, m - 0.08, y0, 0.12, 3); katze(f, m + 0.22, y0, -0.02); },
  (f, x0, x1, y0, y1, m) => {   // student: posters, desk lamp, monitor
    poster(f, x0 + 0.17, y0 + 0.95, 0.3, 0.42, '#2b2350', '#ffcf4a'); poster(f, x1 - 0.45, y0 + 0.8, 0.28, 0.36, '#d8483a', '#fff0d2'); f.k(m - 0.22, m + 0.22, y0 + 0.14, y0 + 0.46, -0.2, -0.17, F(EISEN), S.lack); f.k(m - 0.18, m + 0.18, y0 + 0.18, y0 + 0.42, -0.17, -0.165, F('#8fd8ff'), S.leucht, 'h'); f.stab([m + 0.36, y0, -0.1], [m + 0.3, y0 + 0.36, -0.08], 0.022, F(EISEN), S.metall); f.zyl(m + 0.26, -0.08, y0 + 0.32, y0 + 0.44, 0.09, 0.03, 9, F('#3f9d58'), S.lack, ''); f.kugel(m + 0.26, y0 + 0.33, -0.08, 0.035, 6, F('#ffe6a0'), S.leucht); },
  (f, x0, x1, y0, y1, m) => {   // musician: guitar, amp, records
    vorhang(f, x0, x1, y0, y1, '#6a3a78', true, false); const g = F('#c9642c'); f.kugel(m + 0.2, y0 + 0.28, -0.14, 0.19, 10, g, S.lack, 1); f.kugel(m + 0.2, y0 + 0.55, -0.14, 0.13, 10, g, S.lack, 1); f.kugel(m + 0.2, y0 + 0.36, 0.0, 0.05, 7, F(EISEN), S.stoff); f.stab([m + 0.2, y0 + 0.6, -0.1], [m + 0.2, y0 + 1.15, -0.1], 0.05, F('#5a3420'), S.holz); f.k(m - 0.42, m - 0.08, y0, y0 + 0.34, -0.14, 0.06, F('#2a2630'), S.stoff, 'u', 0.02); for (let i = 0; i < 3; i++) { f.kugel(m - 0.32 + i * 0.09, y0 + 0.9 + (i % 2) * 0.22, -0.19, 0.13, 10, F('#1a1626'), S.lack, 1); f.kugel(m - 0.32 + i * 0.09, y0 + 0.9 + (i % 2) * 0.22, -0.1 + i * 0.01, 0.035, 6, bunt(i), S.lack); } },
  (f, x0, x1, y0, y1, m) => {   // plant lover: the sill is full, two baskets hang
    for (let i = 0; i < 5; i++) dose(f, x0 + 0.2 + i * 0.22, y0, 0.08 + (i % 2) * 0.1, i); for (const x of [m - 0.28, m + 0.26]) { f.stab([x, y1 - 0.14, -0.08], [x, y1 - 0.48, -0.08], 0.008, F(EISEN), S.stoff); f.zyl(x, -0.08, y1 - 0.62, y1 - 0.48, 0.07, 0.11, 9, F('#8a4a2c'), S.holz, 'u'); for (let k = 0; k < 9; k++) f.kugel(x + Math.sin(k * 2.2) * 0.13, y1 - 0.5 - (k % 4) * 0.1, -0.06 + Math.cos(k * 2.2) * 0.07, 0.055, 6, F(k % 2 ? '#5f8f35' : '#3f7a3a'), S.gras); } },
  (f, x0, x1, y0, y1, m) => {   // fire fighter: the work jacket on its hanger, the helmet, a crew photo
    f.k(m - 0.42, m - 0.02, y0 + 0.45, y0 + 1.2, -0.2, -0.13, F('#3a3658'), S.stoff, '', 0.04); for (const s of [-1, 1]) f.stab([m - 0.22 + s * 0.2, y0 + 1.15, -0.16], [m - 0.22 + s * 0.3, y0 + 0.55, -0.16], 0.09, F('#3a3658'), S.stoff); f.k(m - 0.42, m - 0.02, y0 + 0.62, y0 + 0.69, -0.13, -0.12, F('#ffd23e'), S.leucht, 'h'); f.kugel(m + 0.22, y0 + 0.11, 0.02, 0.14, 10, F('#c4322c'), S.lack, 0.75); f.zyl(m + 0.22, 0.02, y0 + 0.02, y0 + 0.05, 0.18, 0.18, 12, F('#c4322c'), S.lack); f.k(m + 0.1, m + 0.44, y0 + 0.75, y0 + 1.02, -0.2, -0.18, F(GOLD), S.metall, 'h'); f.k(m + 0.13, m + 0.41, y0 + 0.78, y0 + 0.99, -0.18, -0.175, F('#8a6a5a'), S.stoff, 'h'); },
  (f, x0, x1, y0, y1, m) => {   // night shift: blind down, one strip of light at the side
    f.k(x0 + 0.14, x1 - 0.22, y0 + 0.14, y1 - 0.14, -0.19, -0.17, F('#3a3a58'), S.stoff, 'h'); f.k(x1 - 0.22, x1 - 0.17, y0 + 0.14, y1 - 0.14, -0.2, -0.19, F('#ffcf7a'), S.leucht, 'h'); },
  (f, x0, x1, y0, y1, m) => {   // to let: blinds closed, a yellowed sign
    for (let y = y0 + 0.16; y < y1 - 0.18; y += 0.1) f.k(x0 + 0.14, x1 - 0.14, y, y + 0.075, -0.2, -0.17, F('#d8d0b8'), S.holz, 'h'); f.k(m - 0.3, m + 0.3, y0 + 0.55, y0 + 0.92, -0.17, -0.16, F('#f0dc8a'), S.stoff, 'h'); schrift(f, 'TO LET', m, y0 + 0.66, -0.155, 0.03, F('#a8283a'), S.lack, 0.006); },
];
// which flat sits behind which window: per house, floor by floor from left to right
const WOHNUNG = { spaetschicht: [0, 5, 4, 1, 2, 3], restwert: [6, 3, 7], pixel: [2, 7, 0, 4, 6, 1] };
// w: width of the front, n: floors
export function wohnungen(f, id, w, n) {
  const k = Math.max(1, Math.round(w / 3.1)), W = WOHNUNG[id];
  for (let s = 0; s < n; s++) for (let i = 0; i < k; i++) { const m = (i + 0.5) * w / k, x0 = m - 0.625, y0 = H0 + s * HS + 0.95; PROFILE[W[(s * k + i) % W.length]](f, x0, x0 + 1.25, y0, y0 + 1.9, m); }
  // what a house front collects over the years: a downpipe, the wire across, a small balcony on one floor
  const oben = H0 + n * HS - 0.2, x = id === 'restwert' ? w - 0.14 : 0.14;
  f.stab([x, H0 + 0.2, 0.14], [x, oben, 0.14], 0.11, F('#6a6e72'), S.metall); f.k(x - 0.13, x + 0.13, oben, oben + 0.22, 0.02, 0.28, F('#5a5e64'), S.metall, 'h', 0.03); for (let y = H0 + 1; y < oben; y += 1.6) f.k(x - 0.08, x + 0.08, y, y + 0.06, 0, 0.2, F(EISEN), S.metall, 'h');
  for (let i = 0; i < 10; i++) { const P = (t) => [w * t / 10, H0 + 0.5 - Math.sin(t / 10 * PI) * 0.12 + t * 0.012, 0.06]; f.stab(P(i), P(i + 1), 0.018, F(EISEN), S.stoff); }
  if (id === 'spaetschicht') { const m = w / 2, y = H0 + HS + 0.62; f.k(m - 0.95, m + 0.95, y, y + 0.1, 0, 0.55, F('#8d8078'), S.stein, '', 0.03); for (const u of [-0.75, 0.75]) f.stab([m + u, y - 0.4, 0], [m + u, y, 0.45], 0.06, F(EISEN), S.metall); for (let i = 0; i <= 12; i++) f.stab([m - 0.92 + i * 0.153, y + 0.1, 0.52], [m - 0.92 + i * 0.153, y + 0.82, 0.52], 0.022, F(EISEN), S.metall); for (const z of [0.52, 0.02]) f.stab([m - 0.93, y + 0.84, z], [m + 0.93, y + 0.84, z], 0.045, F(EISEN), S.metall); for (const u of [-0.93, 0.93]) f.stab([m + u, y + 0.84, 0.02], [m + u, y + 0.84, 0.52], 0.045, F(EISEN), S.metall); dose(f, m - 0.7, y + 0.1, 0.3, 1); dose(f, m + 0.68, y + 0.1, 0.3, 4); }
}
