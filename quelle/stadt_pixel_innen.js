// Pixel & Pappe inside (Justin, 31.12.: every room as good as Nora's Kiosk): comic shop, retro arcade, tabletop and collectors'
// corner in one. Dark violet, turquoise, pink, sun yellow, warm wood, a few neon lines. Frame as in stadt_laeden_innen.js: x along
// the front, z < 0 inwards. Light: raumlicht.js. Furniture stands where MOEBEL_LAEDEN says. The arcade machines and the table
// game are things to look at; playing them comes later.
import * as THREE from 'three';
import { S, F, lcg } from './brooklynform.js';
import { TAFELN, satz, grund, kreis, eck } from './stadt_ga_tafeln.js';
import { LAMPEN_PIXEL } from './raumlicht.js';
import { schrift } from './schrift.js';

const PI = Math.PI, HAND = '"Comic Sans MS", "Segoe Print", "Barlow Condensed", cursive';
const VIOLETT = '#3a2470', LILA = '#7a4fc0', TUERKIS = '#2fd0c8', PINK = '#ff5a9a', GELB = '#ffd23e', HOLZ = '#8a5230', DUNKEL = '#4a2a1c', CREME = '#fff0d2', EISEN = '#23262b', CHROM = '#c9d0da', NACHT = '#1a1030';
const BUNT = ['#e0452f', '#ffc63e', '#2f8fd0', '#ff5a9a', '#3f9d58', '#7a4fc0', '#2fd0c8', '#f0e6d0'];

// ---- painted things: the seven PANTHEON issues, screens, game boxes, cards, the little Brooklyn
const strahlen = (x, a, b, n, c) => { for (let i = 0; i < n; i++) { const w = i / n * 2 * PI; eck(x, c, [a, b], [a + Math.cos(w) * 320, b + Math.sin(w) * 320], [a + Math.cos(w + PI / n) * 320, b + Math.sin(w + PI / n) * 320]); } };
const haus = (x, a, b, w, h, c, licht) => { x.fillStyle = c; x.fillRect(a, b - h, w, h); if (!licht) return; x.fillStyle = licht; for (let j = 8; j < h - 8; j += 16) for (let i = 6; i < w - 8; i += 13) if ((i * 7 + j * 3 + a) % 5) x.fillRect(a + i, b - h + j, 5, 8); };
const HEFTE = [   // [title lines, ground, the picture]
  [['SEVEN', 'SECONDS'], '#c8432a', (x) => { strahlen(x, 96, 176, 12, '#e8702a'); kreis(x, 96, 170, 56, '#2a1830'); kreis(x, 96, 170, 47, '#fff0d2'); for (let i = 0; i < 12; i++) kreis(x, 96 + Math.sin(i / 6 * PI) * 38, 170 - Math.cos(i / 6 * PI) * 38, 3, '#2a1830'); eck(x, '#c8302c', [93, 170], [96, 126], [99, 170]); eck(x, '#2a1830', [96, 167], [122, 186], [96, 175]); satz(x, '7', 192, 40, { y: 196, c: '#c8302c', gr: 30, dick: 900 }); }],
  [['THE BOY WHO', 'DREW A DOOR'], '#1f4a5a', (x) => { for (let j = 0; j < 9; j++) for (let i = 0; i < 7; i++) { x.fillStyle = (i + j) % 3 ? '#7a3a30' : '#8a4636'; x.fillRect(i * 32 - (j % 2) * 16, 80 + j * 20, 30, 18); } x.fillStyle = '#ffe9a0'; x.fillRect(100, 104, 58, 130); x.strokeStyle = '#fff'; x.lineWidth = 5; x.strokeRect(100, 104, 58, 132); kreis(x, 146, 172, 5, '#fff'); kreis(x, 58, 168, 17, '#c48a60'); eck(x, '#2a1c24', [40, 166], [46, 146], [72, 148], [78, 164]); eck(x, '#2fd0c8', [40, 236], [46, 188], [72, 186], [78, 236]); x.strokeStyle = '#c48a60'; x.lineWidth = 8; x.beginPath(); x.moveTo(68, 194); x.lineTo(100, 180); x.stroke(); }],
  [['PAPER', 'WINGS'], '#e8c890', (x) => { kreis(x, 130, 130, 44, '#ff8a5a'); eck(x, '#fff8ec', [96, 176], [20, 96], [78, 186]); eck(x, '#e8e0d0', [96, 176], [174, 92], [114, 188]); eck(x, '#fff8ec', [52, 190], [96, 164], [140, 190], [96, 206]); eck(x, '#d8cfbc', [140, 190], [176, 150], [160, 152], [128, 180]); eck(x, '#c8302c', [176, 150], [188, 162], [166, 158]); haus(x, 0, 256, 60, 34, '#6a3a4a'); haus(x, 62, 256, 70, 22, '#4a2a44'); haus(x, 134, 256, 58, 44, '#6a3a4a'); }],
  [['THE LAST', 'TRAIN'], '#141c48', (x) => { for (let i = 0; i < 30; i++) kreis(x, (i * 67) % 192, 84 + (i * 29) % 90, 1.5, '#fff'); eck(x, 'rgba(255,230,150,0.35)', [118, 182], [0, 140], [0, 226]); x.fillStyle = '#2fd0c8'; x.fillRect(96, 140, 110, 78); x.fillStyle = '#ffe9a0'; for (let i = 0; i < 3; i++) x.fillRect(124 + i * 24, 154, 16, 24); kreis(x, 112, 190, 9, '#fff6c0'); x.fillStyle = '#0a0e20'; x.fillRect(0, 218, 192, 8); for (let i = 0; i < 5; i++) x.fillRect(12 + i * 44, 226, 9, 30); }],
  [['THE GIRL WHO', 'NEVER CAME HOME'], '#5a2a5a', (x) => { haus(x, 24, 240, 144, 160, '#2a1830'); x.fillStyle = '#ffd86a'; x.fillRect(66, 104, 60, 74); x.fillStyle = '#2a1830'; x.fillRect(94, 104, 4, 74); x.fillRect(66, 138, 60, 4); eck(x, '#c8302c', [118, 182], [142, 190], [136, 226], [150, 238], [126, 236], [122, 204]); kreis(x, 156, 66, 14, '#f4efe2'); }],
  [['SOMETHING', 'BEHIND THE SKY'], '#2a7ac0', (x) => { kreis(x, 46, 120, 20, '#e8f4ff'); kreis(x, 70, 126, 26, '#e8f4ff'); eck(x, '#1a0e30', [110, 74], [128, 112], [112, 126], [150, 170], [122, 156], [130, 140], [92, 112], [116, 104]); x.strokeStyle = '#ffd23e'; x.lineWidth = 5; x.beginPath(); [[108, 70], [128, 112], [112, 126], [154, 176]].forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); kreis(x, 121, 124, 11, '#ffd23e'); kreis(x, 121, 124, 4, '#1a0e30'); haus(x, 0, 256, 50, 52, '#1c2c4a', '#ffd86a'); haus(x, 54, 256, 64, 34, '#14203a', '#ffd86a'); haus(x, 122, 256, 70, 60, '#1c2c4a', '#ffd86a'); }],
  [['THE OTHER', 'BROOKLYN'], '#ff6f7a', (x) => { x.fillStyle = '#3a2470'; x.fillRect(0, 164, 192, 92); for (const [a, w, h] of [[4, 34, 66], [42, 28, 44], [74, 40, 82], [118, 30, 52], [152, 36, 70]]) { haus(x, a, 164, w, h, '#2a1a48', '#ffd86a'); x.save(); x.translate(0, 328); x.scale(1, -1); haus(x, 192 - a - w, 164, w, h, '#2fd0c8', '#fff'); x.restore(); } x.fillStyle = '#ffd23e'; x.fillRect(0, 162, 192, 5); }],
];
const heft = (i, t, c, malen) => [192, 288, (x, w, h) => { grund(x, w, h, c); malen(x); x.fillStyle = '#fff4dc'; x.fillRect(0, 0, w, 66); x.fillStyle = '#1a1030'; x.fillRect(0, 66, w, 4); satz(x, t[0], w, 30, { y: 20, c: '#1a1030', gr: 30, dick: 900 }); satz(x, t[1], w, 30, { y: 48, c: '#c8302c', gr: 30, dick: 900 }); x.fillStyle = '#1a1030'; x.fillRect(0, h - 30, w, 30); satz(x, `PANTHEON COMICS  #0${i + 1}`, w, 30, { y: h - 15, c: '#ffd23e', gr: 17 }); }];
const schirm = (titel, c, malen) => [192, 160, (x, w, h) => { x.fillStyle = '#10081e'; x.fillRect(0, 0, w, h); malen(x, c); satz(x, titel, w, 26, { y: 18, c, gr: 24, dick: 900 }); satz(x, 'INSERT COIN', w, 20, { y: 148, c: '#ffffff', gr: 15 }); }];
const kopfschild = (titel, grundf, c) => [256, 72, (x, w, h) => { grund(x, w, h, grundf, c); satz(x, titel, w, h, { c, gr: 42, dick: 900 }); }];
const karteBild = (c, m) => [64, 96, (x, w, h) => { grund(x, w, h, c, '#ffd23e'); x.fillStyle = '#fff4dc'; x.fillRect(8, 16, 48, 48); m(x); x.fillStyle = '#1a1030'; x.fillRect(10, 72, 44, 6); x.fillRect(10, 82, 30, 5); }];
const schild = (w, h, c, zeilen) => [w, h, (x) => { grund(x, w, h, c, '#1a1030'); zeilen.forEach(([t, y, gr, farbe = '#1a1030']) => satz(x, t, w * 0.94, h, { y, gr, c: farbe, f: HAND, dick: 700 })); }];
Object.assign(TAFELN, {
  ...Object.fromEntries(HEFTE.map(([t, c, m], i) => [`pp_heft${i + 1}`, heft(i, t, c, m)])),
  pp_paper: schirm('PAPER RUN', '#5af0e8', (x) => { eck(x, '#fff', [50, 72], [96, 62], [66, 88], [64, 78]); x.fillStyle = '#3f9d58'; for (const [a, t, b] of [[110, 34, 60], [110, 110, 132], [156, 34, 86], [156, 128, 132]]) x.fillRect(a, t, 18, b - t); for (let i = 0; i < 4; i++) x.fillRect(10 + i * 10, 76 + i, 5, 2); }),
  pp_doodle: schirm('DOODLE RUSH', '#ff7ab0', (x) => { x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(96, 34); x.lineTo(96, 132); x.stroke(); for (const [a, b, c] of [[44, 56, '#ffd23e'], [60, 108, '#5af0e8'], [140, 80, '#ff5a7a'], [160, 118, '#8ee0a0']]) { kreis(x, a, b, 14, c); for (const d of [-5, 5]) kreis(x, a + d, b - 3, 3, '#10081e'); x.fillStyle = c; x.fillRect(a - 10, b + 10, 4, 10); x.fillRect(a + 6, b + 10, 4, 10); } }),
  pp_train: schirm('LAST TRAIN', '#ffd23e', (x) => { x.strokeStyle = '#7a7aa0'; x.lineWidth = 4; for (const P of [[[0, 60], [60, 60], [110, 112], [192, 112]], [[0, 112], [70, 112], [120, 60], [192, 60]]]) { x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); } x.fillStyle = '#5af0e8'; x.fillRect(20, 52, 40, 16); kreis(x, 160, 112, 10, '#ff5a7a'); }),
  pp_kopf1: kopfschild('PAPER RUN', '#0f5a68', '#fff4dc'), pp_kopf2: kopfschild('DOODLE RUSH', '#a8285a', '#fff4dc'), pp_kopf3: kopfschild('LAST TRAIN', '#1a1030', '#ffd23e'),
  pp_neu: [256, 320, (x, w, h) => { grund(x, w, h, '#14204a', '#5af0e8'); satz(x, 'NEW THIS WEEK', w, 40, { y: 34, c: '#5af0e8', gr: 30 }); x.save(); x.translate(64, 62); x.scale(2 / 3, 2 / 3); heft(6, ...HEFTE[6])[2](x, 192, 288); x.restore(); satz(x, '#07 IS HERE', w, 40, { y: 290, c: '#ffd23e', gr: 34, dick: 900 }); }],
  pp_abend: schild(256, 192, '#fff4dc', [['GAME NIGHT', 40, 40, '#a8285a'], ['every Friday, 7 pm', 86, 24], ['bring snacks', 118, 24], ['no flipping the table', 156, 22, '#3a2470']]),
  pp_tausch: schild(224, 160, '#ffd23e', [['CARD SWAP', 36, 34], ['Sat. at the big table', 82, 22], ['no grown-up prices', 118, 22]]),
  pp_best: schild(192, 128, '#e8f4ff', [['HIGH SCORES', 24, 24, '#a8285a'], ['NOA   042700', 54, 20], ['BEN   039150', 80, 20], ['???   038900', 106, 20]]),
  pp_res: schild(128, 56, '#1a1030', [['reserved', 28, 30, '#ffd23e']]),
  pp_ltd: schild(160, 56, '#ffd23e', [['LIMITED 7/77', 28, 28]]),
  ...Object.fromEntries(['FUNKE', 'ORI', 'CHALK', 'BUTTON', 'RUSTY', 'MOON CADET', 'GRUB', 'THE KNIGHT'].map((t, i) => [`pp_name${i}`, schild(160, 40, '#e8d8b0', [[t, 21, 24]])])),
  ...Object.fromEntries(['DRAGON DELIVERY', 'HARBOR HEIST', 'MOON CAFÉ', 'CRANE & CROWN', 'ROOFTOP RACE', 'NIGHT OWLS'].map((t, i) => [`pp_spiel${i}`, [256, 80, (x, w, h) => { const c = BUNT[(i * 3 + 2) % 7]; grund(x, w, h, c); kreis(x, 34, 40, 22, BUNT[(i * 3 + 4) % 7]); eck(x, '#fff4dc', [22, 52], [34, 22], [46, 52]); x.fillStyle = '#1a1030'; x.fillRect(64, 14, 184, 52); satz(x, t, 176, h, { c: '#fff4dc', gr: 28, dick: 900 }); x.save(); x.restore(); }]])),
  pp_karte1: karteBild('#c8432a', (x) => kreis(x, 32, 40, 16, '#ff8a4a')), pp_karte2: karteBild('#2f6aa0', (x) => eck(x, '#2fd0c8', [32, 20], [50, 56], [14, 56])), pp_karte3: karteBild('#5a2a7a', (x) => eck(x, '#ffd23e', [38, 20], [20, 44], [32, 44], [26, 62], [46, 34], [34, 34])),
  pp_stadt: [384, 288, (x, w, h) => { grund(x, w, h, '#5a7a4a'); x.fillStyle = '#4a4a5a'; for (const a of [70, 200, 318]) x.fillRect(a, 0, 26, h); for (const b of [62, 178]) x.fillRect(0, b, w, 24); x.fillStyle = '#e8d890'; for (let i = 0; i < w; i += 22) for (const b of [73, 189]) x.fillRect(i, b, 10, 2); x.fillStyle = '#2f7a9a'; x.fillRect(0, h - 34, w, 34); x.strokeStyle = '#ffd23e'; x.lineWidth = 5; x.beginPath(); x.moveTo(250, 0); x.lineTo(232, 90); x.lineTo(266, 130); x.lineTo(246, 190); x.stroke(); }],
  pp_fuss: [256, 128, (x, w, h) => { grund(x, w, h, '#3a2470', '#ffd23e'); satz(x, 'PLAYER 1, COME IN', w, h, { c: '#ffd23e', gr: 30, dick: 900 }); }],
});

export function pixelRaum(f, M, r0, ort) {
  const T = ort.tafeln, r = lcg(1138);   // its own seed: the shelves look the same at every visit
  const tafel = (n, x, y, z, b, h, hell = false) => T.push({ name: n, m: f.m.clone(), x, y, z, b, h, hell });
  const liegend = (x, y, z, a, n, b, h) => f.in(x, y, z, a, () => f.mit(new THREE.Matrix4().makeRotationX(-PI / 2), () => tafel(n, 0, 0, 0, b, h)));
  const c = (i) => F(BUNT[i % BUNT.length]);
  const wuerfel = (x, y, z, s, col) => f.in(x, y, z, r() * 3, () => { f.k(-s, s, 0, s * 2, -s, s, F(col), S.lack, 'u', s * 0.3); f.k(-s * 0.3, s * 0.3, s * 2, s * 2.05, -s * 0.3, s * 0.3, F(CREME), S.lack, 'u'); });
  // ---- little figures, stand on y 0, front to +z: the three heroes, then what the comics and games brought along
  const sockel = (col = EISEN) => f.zyl(0, 0, 0, 0.025, 0.085, 0.075, 9, F(col), S.lack);
  const beine = (col, w = 0.035) => { for (const s of [-1, 1]) f.stab([s * w, 0.025, 0], [s * w * 0.6, 0.13, 0], 0.04, F(col), S.lack); };
  const arm = (s, x, y, col, z = 0.02) => f.stab([s * 0.045, 0.23, 0], [s * x, y, z], 0.028, F(col), S.lack);
  const rumpf = (col) => f.stab([0, 0.12, 0], [0, 0.25, 0], 0.09, F(col), S.lack, 0.065);
  const kopf = (col, y = 0.3, R = 0.047) => f.kugel(0, y, 0, R, 7, F(col), S.lack);
  // Button, the plush cat of the block: on a base as a figure, without one in the basket
  const knopf = () => { for (const s of [-1, 1]) f.kugel(s * 0.035, 0.05, 0.02, 0.03, 6, F('#c89a64'), S.stoff); f.kugel(0, 0.14, 0, 0.085, 9, F('#8a5a3c'), S.stoff); f.kugel(0, 0.27, 0, 0.07, 9, F('#8a5a3c'), S.stoff); for (const s of [-1, 1]) { f.dreieck([s * 0.02, 0.32, 0.02], [s * 0.075, 0.31, 0.02], [s * 0.065, 0.38, 0], F('#8a5a3c'), S.stoff, [0, 0, 1]); f.kugel(s * 0.027, 0.28, 0.064, 0.014, 5, F(EISEN), S.lack); } };
  const FIGUREN = [
    () => { sockel(); beine('#2b2838'); rumpf('#c4322c'); arm(-1, 0.12, 0.14, '#c4322c'); arm(1, 0.1, 0.3, '#c4322c'); kopf('#d8a078'); kopf('#ffc63e', 0.33, 0.04); f.stab([0.1, 0.24, 0.02], [0.14, 0.4, 0.02], 0.014, F(HOLZ), S.holz); f.k(0.1, 0.18, 0.37, 0.42, 0.012, 0.03, F(CHROM), S.metall); },   // firefighter with axe
    () => { sockel(); beine('#6a5a78'); rumpf('#f4efe2'); arm(-1, 0.12, 0.28, '#f4efe2'); arm(1, 0.11, 0.16, '#f4efe2'); kopf('#d8a078'); kopf('#2a1c24', 0.325, 0.045); f.dreieck([-0.13, 0.29, 0.03], [-0.19, 0.33, 0.02], [-0.11, 0.34, 0.03], F('#fff8ec'), S.lack, [0, 0, 1]); },   // the paper folder with a crane
    () => { sockel(); beine('#3a3658'); rumpf('#2f8fd0'); arm(-1, 0.1, 0.14, '#2f8fd0'); arm(1, 0.12, 0.24, '#2f8fd0'); kopf('#c48a60'); kopf('#e8468a', 0.33, 0.045); f.zyl(0.13, 0.03, 0.22, 0.29, 0.022, 0.022, 7, F(GELB), S.metall); },   // the kid with the spray can
    () => { sockel(LILA); knopf(); },   // Button
    () => { sockel(); beine('#5a6272', 0.045); f.k(-0.07, 0.07, 0.13, 0.27, -0.04, 0.045, F('#8a94a8'), S.metall, '', 0.015); arm(-1, 0.13, 0.15, '#8a94a8'); arm(1, 0.13, 0.15, '#8a94a8'); f.k(-0.055, 0.055, 0.275, 0.36, -0.045, 0.045, F('#c9d0da'), S.metall, '', 0.018); f.k(-0.035, 0.035, 0.31, 0.33, 0.045, 0.05, F('#ff5a4a'), S.leucht, 'h'); f.stab([0, 0.36, 0], [0, 0.4, 0], 0.01, F(EISEN), S.metall); f.kugel(0, 0.405, 0, 0.013, 5, F(PINK), S.leucht); },   // robot
    () => { sockel(); beine('#c9d0da'); rumpf('#e8ecf2'); arm(-1, 0.11, 0.18, '#e8ecf2'); arm(1, 0.13, 0.3, '#e8ecf2'); kopf('#e8ecf2', 0.31, 0.06); f.kugel(0, 0.31, 0.03, 0.038, 7, F('#2fd0c8'), S.glas); f.k(-0.045, 0.045, 0.15, 0.26, -0.09, -0.04, F('#ff7a2a'), S.lack, '', 0.012); },   // astronaut
    () => { sockel(); beine('#3f6a44', 0.05); f.kugel(0, 0.17, 0, 0.09, 9, F('#3f9d58'), S.lack); f.kugel(0, 0.29, 0.02, 0.065, 8, F('#3f9d58'), S.lack); for (const s of [-1, 1]) { f.kugel(s * 0.03, 0.315, 0.07, 0.018, 6, F(CREME), S.lack); f.dreieck([s * 0.02, 0.34, 0], [s * 0.06, 0.33, 0], [s * 0.07, 0.42, -0.01], F(GELB), S.lack, [0, 0, 1]); arm(s, 0.14, 0.24, '#3f9d58', 0.05); } f.stab([0, 0.1, -0.07], [0.09, 0.04, -0.13], 0.035, F('#3f9d58'), S.lack, 0.012); },   // little monster
    () => { sockel(); beine('#7a808c'); rumpf('#9aa4b4'); arm(-1, 0.11, 0.17, '#9aa4b4'); arm(1, 0.11, 0.17, '#9aa4b4'); kopf('#c9d0da', 0.31, 0.052); f.stab([0, 0.33, -0.01], [0, 0.41, -0.05], 0.025, F('#c8302c'), S.stoff, 0.008); f.k(-0.17, -0.09, 0.12, 0.25, 0.035, 0.055, F('#2f5fb0'), S.metall, '', 0.008); f.stab([0.11, 0.1, 0.03], [0.13, 0.36, 0.03], 0.012, F(CHROM), S.metall); },   // knight
  ];
  const figur = (i, x, y, z, a = 0, s = 1) => f.in(x, y, z, a, () => s === 1 ? FIGUREN[i]() : f.mit(new THREE.Matrix4().makeScale(s, s, s), FIGUREN[i]));
  // a figure still in its printed box, with a window
  const schachtel = (i, col, s = 1) => { f.k(-0.13 * s, 0.13 * s, 0, 0.44 * s, -0.12 * s, -0.09 * s, F(col), S.stoff, 'u'); for (const a of [-1, 1]) f.k(a * 0.115 * s - 0.015 * s, a * 0.115 * s + 0.015 * s, 0, 0.38 * s, -0.09 * s, 0.07 * s, F(col), S.stoff, 'u'); f.k(-0.13 * s, 0.13 * s, 0.38 * s, 0.44 * s, -0.09 * s, 0.075 * s, F(col), S.stoff); f.k(-0.09 * s, 0.09 * s, 0.395 * s, 0.425 * s, 0.075 * s, 0.08 * s, F(GELB), S.lack, 'h'); figur(i, 0, 0, -0.02, 0, s); };
  const karton = (x, y, z, b, h, d, col, a = 0) => f.in(x, y, z, a, () => { f.k(-b / 2, b / 2, 0, h, -d, 0, F(col, 0.9), S.stoff, 'u', 0.008); f.k(-b / 2 - 0.004, b / 2 + 0.004, h - 0.025, h + 0.004, -d - 0.004, 0.004, F(col, 1.3), S.stoff); });
  // a stack of board games, lids painted on the side that faces the room
  const stapel = (x, y, z, n, b = 0.5) => { let h = y; for (let i = 0; i < n; i++) { const k = (r() * 6) | 0, hh = 0.085 + r() * 0.05, bb = b * (0.82 + r() * 0.18), dx = x + (r() - 0.5) * 0.05; f.k(dx - bb / 2, dx + bb / 2, h, h + hh - 0.006, z - 0.3, z, F(BUNT[(k * 3 + 2) % 7], 0.75), S.stoff, 'u', 0.008); tafel(`pp_spiel${k}`, dx, h + hh / 2 - 0.003, z + 0.002, bb * 0.96, (hh - 0.006) * 0.9); h += hh; } return h; };
  const buecher = (x0, x1, y, z, hoch) => { for (let x = x0; x < x1 - 0.03;) { const b = 0.028 + r() * 0.04, h = hoch * (0.65 + r() * 0.35), col = c((r() * 8) | 0); if (r() > 0.93 && x < x1 - 0.2) { f.stab([x + 0.03, y + 0.015, z - 0.1], [x + 0.14, y + h * 0.93, z - 0.1], 0.05, col, S.stoff); x += 0.19; continue; } f.k(x, x + b, y, y + h, z - 0.22, z - r() * 0.03, col, S.stoff, 'uh', 0); f.k(x + b * 0.2, x + b * 0.8, y + h * 0.7, y + h * 0.78, z - 0.04, z + 0.001, F(CREME, 0.9), S.stoff, 'h'); x += b + 0.004; } };
  const neon = (P, col) => { for (let i = 0; i + 1 < P.length; i++) f.stab(P[i], P[i + 1], 0.022, F(col), S.leucht); };

  // ---- ceiling: wooden beams, neon along the walls, paper garlands, paper lanterns, the lamps
  for (const z of [-2.0, -5.1, -8.2]) f.k(0.3, 7.6, 3.76, 3.95, z - 0.09, z + 0.09, F(DUNKEL), S.holz, 'o', 0.02);
  neon([[0.33, 3.55, -0.4], [0.33, 3.55, -11.6]], TUERKIS); neon([[7.57, 3.55, -0.4], [7.57, 3.55, -11.6]], PINK);
  for (const [z, v] of [[-3.3, 0], [-6.4, 3], [-9.7, 5]]) { const P = (t) => [0.35 + t * 7.2, 3.62 - Math.sin(t * PI) * 0.3, z]; for (let i = 0; i < 18; i++) { const a = P(i / 18), b = P((i + 1) / 18); f.stab(a, b, 0.008, F(EISEN), S.stoff); f.dreieck([a[0] + 0.05, a[1], z], [b[0] - 0.05, b[1], z], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.24, z], c(i + v), S.stoff, [0, 0, 1]); } }
  for (const [x, z, y, R, col] of [[1.4, -4.6, 3.25, 0.19, PINK], [6.0, -3.0, 3.3, 0.16, GELB], [3.0, -7.4, 3.35, 0.22, TUERKIS], [4.6, -2.0, 3.4, 0.13, LILA]]) { f.stab([x, 3.95, z], [x, y + R, z], 0.008, F(EISEN), S.stoff); f.kugel(x, y, z, R, 9, F(col), S.stoff, 0.85); for (const s of [-1, 1]) f.zyl(x, z, y + s * R * 0.82 - 0.012, y + s * R * 0.82 + 0.012, R * 0.4, R * 0.4, 9, F(DUNKEL), S.holz, ''); }
  for (const [x, y, z, , k] of LAMPEN_PIXEL) { if (y > 3.1 || y < 2.0) continue; const R = k > 1.3 ? 0.26 : 0.2, col = z < -8.5 ? TUERKIS : k > 1.3 ? GELB : PINK; f.stab([x, 3.95, z], [x, y + 0.24, z], 0.016, F(EISEN), S.metall); f.zyl(x, z, y, y + 0.24, R, 0.06, 10, F(col), S.lack, 'o'); f.zyl(x, z, y - 0.01, y + 0.012, R * 0.75, R * 0.75, 10, F('#ffe9b8'), S.leucht, 'ou'); }

  // ---- the door: its bell, the mat, a screen on a post with the newest issue
  f.stab([3.9, 3.05, -0.34], [3.9, 3.05, -0.62], 0.03, F(EISEN), S.metall); f.zyl(3.9, -0.62, 2.84, 3.0, 0.13, 0.05, 10, F('#e8b04a'), S.metall, 'ou'); f.kugel(3.9, 2.83, -0.62, 0.035, 6, F('#e8b04a'), S.metall);
  f.k(3.4, 4.6, 0.012, 0.026, -1.15, -0.45, F(VIOLETT), S.stoff, 'u'); liegend(4.0, 0.03, -0.8, PI, 'pp_fuss', 1.1, 0.6);
  f.in(5.02, 0, -0.62, PI - 0.5, () => { f.zyl(0, 0, 0, 0.03, 0.16, 0.14, 10, F(EISEN), S.metall); f.stab([0, 0.02, 0], [0, 1.1, 0], 0.035, F(EISEN), S.metall); f.k(-0.22, 0.22, 1.08, 1.6, -0.04, 0, F(EISEN), S.lack, '', 0.015); tafel('pp_neu', 0, 1.34, 0.002, 0.39, 0.49, true); });
  // the windows: collectors' pieces on turned stands under glass
  [[0.95, 0], [1.95, 4], [6.0, 7], [7.0, 6]].forEach(([x, i], n) => { const h = 0.5 + (n % 2) * 0.16; f.zyl(x, -0.55, 0, 0.05, 0.24, 0.22, 12, F(DUNKEL), S.holz); f.zyl(x, -0.55, 0.05, h - 0.04, 0.08, 0.1, 9, F(HOLZ), S.holz, ''); f.zyl(x, -0.55, h - 0.04, h, 0.24, 0.24, 12, F(VIOLETT), S.lack, 'ou'); figur(i, x, h, -0.55, 0, 1.5); f.zyl(x, -0.55, h, h + 0.012, 0.2, 0.2, 14, F(TUERKIS), S.leucht, 'o'); });

  // ---- left wall, front: long boxes full of back issues on trestles, the seven PANTHEON issues above them
  { const [x0, x1, z0, z1, h] = M.kisten, l = z1 - z0, t = x1 - x0; f.in(x0, 0, z1, PI / 2, () => {
    for (const x of [0.1, l / 2, l - 0.1]) for (const z of [0.1, t - 0.1]) f.k(x - 0.035, x + 0.035, 0, h - 0.3, z - 0.035, z + 0.035, F(DUNKEL), S.holz, 'u');
    f.k(0, l, 0.3, 0.34, 0.06, t - 0.06, F(HOLZ), S.holz); for (let i = 0; i < 6; i++) karton(0.4 + i * 0.74, 0.34, t - 0.1, 0.62, 0.26 + (i % 2) * 0.07, 0.6, ['#c89a64', '#e8e0d0', '#b98a54'][i % 3], (r() - 0.5) * 0.12);
    f.k(0, l, h - 0.3, h - 0.26, 0, t, F(HOLZ), S.holz, '', 0.008);
    const n = 5, w = l / n; for (let i = 0; i < n; i++) { const a = i * w + 0.03, b = (i + 1) * w - 0.03; f.k(a, b, h - 0.26, h - 0.06, t - 0.035, t, F('#f4efe2'), S.stoff, 'u'); for (const x of [a, b - 0.02]) f.k(x, x + 0.02, h - 0.26, h - 0.08, 0.05, t - 0.035, F('#e8e0d0'), S.stoff, 'u'); f.k(a, b, h - 0.26, h - 0.04, 0.03, 0.05, F('#f4efe2'), S.stoff, 'u');
      f.k((a + b) / 2 - 0.09, (a + b) / 2 + 0.09, h - 0.19, h - 0.12, t, t + 0.004, F(BUNT[i]), S.lack, 'h');
      for (let z = 0.09, k = 0; z < t - 0.09; z += 0.042, k++) { const hoch = h - 0.035 + r() * 0.06, col = (r() * 8) | 0; f.stab([(a + b) / 2, h - 0.25, z], [(a + b) / 2, hoch, z - 0.035], 0.012, c(col), S.stoff, 0.012); f.quad([a + 0.035, h - 0.2, z + 0.012], [b - 0.035, h - 0.2, z + 0.012], [b - 0.035, hoch, z - 0.026], [a + 0.035, hoch, z - 0.026], c(col), S.stoff, [0, 0.2, 1]); if (k % 6 === 3) f.k((a + b) / 2 - 0.07, (a + b) / 2 + 0.07, hoch, hoch + 0.055, z - 0.04, z - 0.03, F(CREME), S.stoff); } }
    // the seven issues, framed, each under its own strip of light
    for (let i = 0; i < 7; i++) { const x = 0.34 + i * (l - 0.68) / 6, y = 1.92 + (i % 2) * 0.05; f.k(x - 0.29, x + 0.29, y - 0.43, y + 0.43, 0.01, 0.045, F(i % 2 ? TUERKIS : GELB, 0.85), S.lack, 'h', 0.008); tafel(`pp_heft${i + 1}`, x, y, 0.048, 0.52, 0.78); f.k(x - 0.2, x + 0.2, y + 0.46, y + 0.485, 0.05, 0.14, F(EISEN), S.metall); f.k(x - 0.19, x + 0.19, y + 0.452, y + 0.46, 0.07, 0.13, F('#ffe9b8'), S.leucht, 'o'); }
    f.k(0, l, 2.62, 2.66, 0, 0.3, F(HOLZ), S.holz, 'h', 0.008); for (const x of [0.4, l - 0.4]) f.stab([x, 2.4, 0.02], [x, 2.62, 0.24], 0.03, F(EISEN), S.metall);
    schrift(f, 'PANTHEON', l / 2, 3.12, 0.05, 0.047, F(PINK), S.leucht, 0.02); for (const x of [0.25, 0.75, l - 0.95]) stapel(x + 0.15, 2.66, 0.28, 3, 0.46); figur(3, 1.22, 2.66, 0.18, 0, 1.3); figur(4, l - 0.38, 2.66, 0.18, -0.2, 1.3); });
  }
  // ---- left wall, behind the boxes: a shelf of old games, a small old television with a console
  { const [x0, x1, z0, z1, H] = M.spiele, l = z1 - z0, t = x1 - x0; f.in(x0, 0, z1, PI / 2, () => {
    for (const x of [0, l / 2, l]) f.k(x - 0.025, x + 0.025, 0, H, 0, t, F(HOLZ), S.holz, 'u', 0.008); f.k(0, l, 0, H, 0, 0.02, F(VIOLETT, 0.7), S.holz, 'h');
    for (const y of [0.08, 0.62, 1.16, 1.7, 2.24]) f.k(0, l, y, y + 0.035, 0, t, F(HOLZ), S.holz, 'h', 0.006);
    for (const x of [0.3, 0.82]) { stapel(x, 0.115, t - 0.02, 3, 0.48); stapel(x, 1.735, t - 0.02, 2 + (x > 0.5 ? 1 : 0), 0.48); }
    stapel(l / 2 + 0.3, 0.115, t - 0.02, 2, 0.48); buecher(l / 2 + 0.05, l - 0.06, 0.655, t - 0.02, 0.4); buecher(0.06, l / 2 - 0.05, 1.195, t - 0.02, 0.4); buecher(l / 2 + 0.05, l - 0.4, 1.735, t - 0.02, 0.38);
    f.in(l / 4, 0.655, t - 0.02, 0.06, () => { f.k(-0.25, 0.25, 0, 0.38, -0.3, 0, F('#d8d2c0'), S.lack, 'u', 0.045); tafel('pp_paper', -0.04, 0.2, 0.003, 0.3, 0.26, true); for (const y of [0.24, 0.14]) f.kugel(0.18, y, 0.01, 0.022, 6, F(EISEN), S.lack); });
    f.in(l * 0.75, 1.195, t - 0.1, -0.1, () => { f.k(-0.17, 0.17, 0, 0.07, -0.2, 0.02, F(EISEN), S.lack, 'u', 0.015); f.k(-0.12, 0.02, 0.07, 0.1, -0.17, -0.05, F('#8a8f9a'), S.lack, 'u'); for (const x of [0.07, 0.12]) f.zyl(x, -0.03, 0.07, 0.085, 0.015, 0.015, 6, F(x > 0.1 ? PINK : TUERKIS), S.lack); });
    figur(5, l - 0.22, 1.735, t - 0.12, -0.3, 1.1); figur(7, 0.3, H + 0.035, t / 2, 0.2, 1.2); karton(l - 0.5, H + 0.035, t - 0.04, 0.5, 0.26, 0.3, '#c89a64', 0.1); });
  }
  // ---- right wall: the collectors' cabinet, dark wood, glass boards, light under each, name plates, a few places still empty
  { const [x0, x1, z0, z1, H] = M.figuren, l = z1 - z0, t = x1 - x0; f.in(x1, 0, z0, -PI / 2, () => {
    f.k(0, l, 0, 0.52, 0, t, F(DUNKEL), S.holz, 'u', 0.025); for (let i = 0; i < 6; i++) { const x = (i + 0.5) * l / 6; f.k(x - 0.4, x + 0.4, 0.07, 0.45, t, t + 0.015, F(HOLZ), S.holz, 'h', 0.01); f.k(x - 0.08, x + 0.08, 0.35, 0.38, t + 0.015, t + 0.035, F('#e8b04a'), S.metall, 'h'); }
    f.k(0, l, 0.52, H, 0, 0.03, F(NACHT), S.stoff, 'h'); for (let i = 0; i <= 4; i++) { const x = Math.min(l - 0.025, Math.max(0.025, i * l / 4)); f.k(x - 0.025, x + 0.025, 0.52, H, t - 0.06, t, F(DUNKEL), S.holz, 'h'); }
    for (const x of [0, l - 0.04]) f.k(x, x + 0.04, 0.52, H, 0.03, t - 0.06, F(DUNKEL), S.holz);
    const BRETT = [0.56, 1.08, 1.62];
    BRETT.forEach((y, j) => { f.k(0.03, l - 0.03, y - 0.018, y, 0.03, t - 0.05, F('#a8d8e8'), S.glas); f.k(0.05, l - 0.05, y - 0.03, y - 0.02, t - 0.09, t - 0.06, F(j % 2 ? PINK : TUERKIS), S.leucht, 'o');
      for (let i = 0; i < 12; i++) { const x = 0.3 + i * (l - 0.6) / 11, k = (i * 3 + j * 5) % 8, z = t - 0.26 - (i % 3) * 0.05;
        if ((i + j * 4) % 11 === 7) { f.zyl(x, z, y, y + 0.025, 0.09, 0.08, 9, F(EISEN), S.lack); tafel('pp_res', x, y + 0.06, z + 0.09, 0.17, 0.075); continue; }
        if ((i + j * 2) % 4 === 1) f.in(x, y, z - 0.02, (r() - 0.5) * 0.3, () => schachtel(k, BUNT[(i + j) % 6], 0.95)); else figur(k, x, y, z, (r() - 0.5) * 0.9, 0.9 + r() * 0.3);
        if (i % 2 === 0) tafel(`pp_name${k}`, x, y + 0.028, t - 0.055, 0.2, 0.05); } });
    f.k(-0.02, l + 0.02, 2.14, H, 0, t + 0.02, F(DUNKEL), S.holz, '', 0.02);
    ort.g.m = f.m; ort.g.quad([0.03, 0.52, t - 0.01], [l - 0.03, 0.52, t - 0.01], [l - 0.03, 2.14, t - 0.01], [0.03, 2.14, t - 0.01], F('#cfe6ea'), 0);
    // on top: the big boxes and the one limited piece under its dome
    for (const [x, i, col] of [[0.45, 4, '#2f6aa0'], [0.85, 6, '#3f7a4a'], [l - 0.95, 5, '#c8432a'], [l - 0.45, 7, LILA]]) f.in(x, H, t / 2 + 0.1, (r() - 0.5) * 0.3, () => schachtel(i, col, 1.35));
    f.zyl(l / 2, t / 2, H, H + 0.08, 0.3, 0.28, 14, F('#e8b04a'), S.metall); figur(1, l / 2, H + 0.08, t / 2, 0, 1.8); tafel('pp_ltd', l / 2, H + 0.035, t / 2 + 0.3, 0.3, 0.1);
    for (let i = 0; i < 4; i++) { const a = i / 4 * 2 * PI + PI / 4; f.stab([l / 2 + Math.cos(a) * 0.27, H + 0.08, t / 2 + Math.sin(a) * 0.27], [l / 2 + Math.cos(a) * 0.2, H + 0.8, t / 2 + Math.sin(a) * 0.2], 0.008, F(CHROM), S.glas); } f.zyl(l / 2, t / 2, H + 0.8, H + 0.83, 0.21, 0.05, 14, F('#cfe6ea'), S.glas, 'o');
    schrift(f, 'COLLECT', l * 0.5, 3.12, 0.05, 0.042, F(TUERKIS), S.leucht, 0.02); });
    f.zyl(5.7, -1.4, 0, 0.45, 0.42, 0.5, 12, F('#c89a64'), S.stoff, 'u');
    for (let i = 0; i < 7; i++) f.in(5.7 + Math.cos(i * 0.9) * 0.24, 0.36 + (i % 2) * 0.1, -1.4 + Math.sin(i * 0.9) * 0.24, i, () => f.mit(new THREE.Matrix4().makeScale(1.25, 1.25, 1.25), knopf));
  }
  // ---- the middle: the case of single cards, packs on top
  { const [x0, x1, z0, z1, h] = M.vitrine, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    f.k(x0, x1, 0.16, h - 0.3, z0, z1, F(VIOLETT), S.lack, '', 0.04); for (const x of [x0 + 0.08, x1 - 0.08]) for (const z of [z0 + 0.08, z1 - 0.08]) f.zyl(x, z, 0, 0.16, 0.035, 0.05, 8, F('#e8b04a'), S.metall, '');
    f.k(x0 + 0.06, x1 - 0.06, h - 0.3, h - 0.285, z0 + 0.06, z1 - 0.06, F('#1f4a50'), S.stoff, 'u'); for (const x of [x0 + 0.02, x1 - 0.02]) for (const z of [z0 + 0.02, z1 - 0.02]) f.k(x - 0.02, x + 0.02, h - 0.3, h, z - 0.02, z + 0.02, F(HOLZ), S.holz);
    for (const [a, b, d, e] of [[x0, x1, z0, z0 + 0.05], [x0, x1, z1 - 0.05, z1], [x0, x0 + 0.05, z0 + 0.05, z1 - 0.05], [x1 - 0.05, x1, z0 + 0.05, z1 - 0.05]]) f.k(a, b, h - 0.035, h, d, e, F(HOLZ), S.holz, '', 0.01);
    ort.g.m = f.m; ort.g.quad([x0 + 0.05, h - 0.004, z1 - 0.05], [x1 - 0.05, h - 0.004, z1 - 0.05], [x1 - 0.05, h - 0.004, z0 + 0.05], [x0 + 0.05, h - 0.004, z0 + 0.05], F('#cfe6ea'), 0);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) liegend(x0 + 0.18 + i * 0.21, h - 0.27, z0 + 0.25 + j * 0.34, (r() - 0.5) * 0.2, `pp_karte${1 + (i + j) % 3}`, 0.15, 0.22);
    for (let j = 0; j < 4; j++) f.k(x0, x1, 0.22 + j * 0.0, 0.24, z1, z1 + 0.012, F('#e8b04a'), S.metall, 'h');
    f.in(mx - 0.3, h, mz, 0.15, () => { f.k(-0.19, 0.19, 0, 0.05, -0.1, 0.1, F(PINK), S.stoff, 'u'); for (let i = 0; i < 6; i++) f.in(-0.14 + i * 0.056, 0.05, -0.02 + (i % 2) * 0.02, 0, () => { f.k(-0.025, 0.025, 0, 0.14, -0.012, 0, c(i), S.lack, 'u'); tafel(`pp_karte${1 + i % 3}`, 0, 0.072, 0.002, 0.048, 0.13); }); });
    f.in(mx + 0.3, h, mz - 0.1, -0.3, () => { f.k(-0.13, 0.13, 0, 0.06, -0.17, 0.17, F('#1f5f66'), S.stoff, 'u', 0.01); f.k(-0.13, -0.11, 0.06, 0.07, -0.17, 0.17, F(EISEN), S.lack, 'u'); });
    for (let i = 0; i < 7; i++) wuerfel(mx + 0.1 + (i % 4) * 0.075, h, mz + 0.2 + (i >> 2) * 0.09, 0.022, BUNT[i % 7]); }
  // ---- the tabletop corner: the big table with a little Brooklyn, two chairs, what a game leaves lying round
  { const [a0, a1, z0, z1, h] = M.tisch, x0 = a0 + 0.5, x1 = a1 - 0.5, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, w = (x1 - x0) / 2, d = (z1 - z0) / 2;
    f.k(x0 - 0.25, x1 + 0.25, 0.008, 0.016, z0 - 0.25, z1 + 0.25, F('#5a2a6a'), S.stoff, 'u'); f.k(x0 - 0.15, x1 + 0.15, 0.016, 0.019, z0 - 0.15, z1 + 0.15, F('#1f4a50'), S.stoff, 'u');
    f.k(x0, x1, h - 0.09, h - 0.02, z0, z1, F(HOLZ), S.holz, '', 0.02); for (const x of [x0 + 0.12, x1 - 0.12]) for (const z of [z0 + 0.12, z1 - 0.12]) f.zyl(x, z, 0, h - 0.09, 0.05, 0.075, 8, F(DUNKEL), S.holz, '');
    for (const [a, b, e, g] of [[x0, x1, z0, z0 + 0.09], [x0, x1, z1 - 0.09, z1], [x0, x0 + 0.09, z0 + 0.09, z1 - 0.09], [x1 - 0.09, x1, z0 + 0.09, z1 - 0.09]]) f.k(a, b, h - 0.02, h + 0.025, e, g, F(DUNKEL), S.holz, 'u', 0.012);
    liegend(mx, h - 0.016, mz, 0, 'pp_stadt', w * 2 - 0.2, d * 2 - 0.2);
    f.in(mx, h - 0.015, mz, 0, () => f.mit(new THREE.Matrix4().makeScale((x1 - x0) / 1.8, 1, 1), () => {
      // blocks of the little city, a water tower, the elevated line, trees
      [[-0.55, -0.34, 0.16, 0.16, '#b8573f'], [-0.34, -0.36, 0.13, 0.11, '#d8a060'], [-0.5, 0.02, 0.2, 0.09, '#8a94a8'], [-0.08, -0.34, 0.14, 0.2, '#6a5a9a'], [-0.04, 0.04, 0.12, 0.13, '#b8573f'], [0.46, -0.34, 0.2, 0.12, '#4f8f8a'], [0.52, 0.02, 0.13, 0.19, '#d8a060'], [0.36, 0.06, 0.1, 0.08, '#c8432a']].forEach(([x, z, b, hh, col], i) => { f.k(x - b / 2, x + b / 2, 0, hh, z - 0.07, z + 0.07, F(col), S.stein, 'u', 0.008); f.k(x - b / 2 - 0.008, x + b / 2 + 0.008, hh, hh + 0.018, z - 0.078, z + 0.078, F(EISEN), S.stein, 'u'); for (let k = 0; k < 3; k++) f.k(x - b / 2 + 0.02 + k * (b - 0.06) / 2, x - b / 2 + 0.04 + k * (b - 0.06) / 2, hh * 0.45, hh * 0.72, z + 0.07, z + 0.072, F('#ffd86a'), S.leucht, 'h'); if (i % 3 === 0) { f.zyl(x, z, hh + 0.05, hh + 0.1, 0.035, 0.035, 8, F(HOLZ), S.holz, 'ou'); f.zyl(x, z, hh + 0.1, hh + 0.13, 0.04, 0.005, 8, F(DUNKEL), S.holz, ''); f.stab([x, hh, z], [x, hh + 0.05, z], 0.012, F(EISEN), S.metall); } });
      f.k(-0.75, 0.75, 0.085, 0.105, 0.2, 0.25, F('#287d80'), S.metall); for (let i = -3; i <= 3; i++) f.stab([i * 0.22, 0, 0.225], [i * 0.22, 0.085, 0.225], 0.018, F('#287d80'), S.metall); f.k(-0.3, 0.0, 0.105, 0.16, 0.2, 0.25, F('#e8b04a'), S.lack, 'u', 0.012);
      for (const [x, z] of [[-0.66, -0.12], [-0.24, 0.06], [0.14, -0.3], [0.28, 0.34], [-0.6, 0.38], [0.66, 0.3]]) { f.stab([x, 0, z], [x, 0.04, z], 0.014, F(DUNKEL), S.holz); f.zyl(x, z, 0.035, 0.12, 0.04, 0.004, 7, F('#e8802a'), S.stoff, ''); }
      // the painted miniatures on their bases
      for (const [x, z, col] of [[-0.3, -0.12, '#c4322c'], [-0.18, -0.16, '#f4efe2'], [-0.34, 0.12, '#2f8fd0'], [0.2, -0.1, '#3f9d58'], [0.3, 0.0, '#3f9d58'], [0.24, 0.12, '#3f9d58'], [0.62, -0.14, LILA]]) { f.zyl(x, z, 0, 0.012, 0.028, 0.026, 8, F(EISEN), S.lack); f.stab([x, 0.012, z], [x, 0.062, z], 0.03, F(col), S.lack, 0.016); f.kugel(x, 0.076, z, 0.016, 5, F('#d8a078'), S.lack); }
    }));
    for (const [x, z, col] of [[x0 + 0.2, z1 - 0.16, PINK], [x0 + 0.27, z1 - 0.21, GELB], [x1 - 0.22, z0 + 0.18, TUERKIS], [x1 - 0.3, z0 + 0.14, CREME], [x1 - 0.18, z0 + 0.27, LILA]]) wuerfel(x, h - 0.015, z, 0.024, col);
    for (let i = 0; i < 4; i++) liegend(x0 + 0.42 + i * 0.09, h - 0.012 + i * 0.002, z1 - 0.19, (i - 1.5) * 0.18, `pp_karte${1 + i % 3}`, 0.085, 0.125);
    f.in(x1 - 0.38, h - 0.015, z1 - 0.18, -0.2, () => { f.k(-0.07, 0.07, 0, 0.2, -0.06, 0.06, F(VIOLETT), S.holz, 'uv', 0.01); f.k(-0.07, 0.07, 0, 0.035, 0.06, 0.13, F(VIOLETT), S.holz, 'u'); });
    // chairs at both ends
    for (const [x, a] of [[x0 - 0.3, PI / 2], [x1 + 0.3, -PI / 2]]) f.in(x, 0, mz, a, () => { f.k(-0.22, 0.22, 0.42, 0.47, -0.22, 0.2, F(HOLZ), S.holz, '', 0.015); for (const s of [-1, 1]) for (const z of [-0.19, 0.17]) f.stab([s * 0.18, 0, z], [s * 0.18, 0.42, z], 0.04, F(DUNKEL), S.holz); for (const s of [-1, 1]) f.stab([s * 0.18, 0.47, -0.2], [s * 0.19, 1.0, -0.26], 0.04, F(DUNKEL), S.holz); f.k(-0.21, 0.21, 0.8, 0.98, -0.28, -0.23, F(HOLZ), S.holz, '', 0.02); f.k(-0.18, 0.18, 0.47, 0.5, -0.16, 0.17, F(PINK, 0.7), S.stoff, 'u', 0.012); }); }
  // ---- three old machines against the back wall (to look at; playing comes later), stools, neon over them
  { const [x0, x1, z0, z1, H] = M.automat, w = (x1 - x0 - 0.3) / 3;
    [['pp_paper', 'pp_kopf1', '#1f8f92', GELB], ['pp_doodle', 'pp_kopf2', '#a8285a', TUERKIS], ['pp_train', 'pp_kopf3', '#3a2a78', PINK]].forEach(([bild, titel, col, zier], i) => f.in(x0 + w / 2 + i * (w + 0.15), 0, z1, 0, () => {
      const b = w / 2, d = z1 - z0, C = F(col);
      f.k(-b, b, 0, 0.92, -d, -0.08, C, S.lack, 'u', 0.025); f.k(-b, b, 0.92, H - 0.3, -d, -0.42, C, S.lack, 'u', 0.02); f.k(-b - 0.015, b + 0.015, H - 0.3, H, -d, -0.16, C, S.lack, '', 0.04);
      for (const s of [-1, 1]) { f.k(s * b - 0.025, s * b + 0.025, 0.92, H - 0.3, -0.42, -0.2, C, S.lack); for (let k = 0; k < 3; k++) f.stab([s * (b + 0.004), 0.15 + k * 0.13, -0.6], [s * (b + 0.004), 0.75 + k * 0.13, -0.2], 0.035, F(k === 1 ? CREME : zier), S.lack); }
      f.k(-b + 0.03, b - 0.03, 1.08, 1.56, -0.425, -0.41, F(EISEN), S.lack, 'h', 0.02); tafel(bild, 0, 1.32, -0.405, w - 0.14, 0.42, true);
      f.quad([-b, 0.92, 0.04], [b, 0.92, 0.04], [b, 1.04, -0.42], [-b, 1.04, -0.42], F(NACHT), S.lack, [0, 1, 0.3]); f.k(-b, b, 0.86, 0.92, -0.1, 0.04, F(zier), S.lack, 'h', 0.012);
      f.stab([-0.16, 0.95, -0.12], [-0.16, 1.09, -0.13], 0.022, F(CHROM), S.metall); f.kugel(-0.16, 1.11, -0.13, 0.04, 7, F('#e0452f'), S.lack); for (let k = 0; k < 3; k++) f.zyl(0.02 + k * 0.09, -0.12 - (k % 2) * 0.03, 0.96, 0.985, 0.03, 0.03, 8, F([GELB, '#5af0e8', PINK][k]), S.leucht);
      tafel(titel, 0, H - 0.15, -0.155, w - 0.08, 0.22, true); f.k(-b + 0.02, b - 0.02, H - 0.33, H - 0.31, -0.3, -0.18, F('#fff0c8'), S.leucht, 'o');
      f.k(-0.17, 0.17, 0.3, 0.62, -0.08, -0.065, F(EISEN), S.metall, 'h'); f.k(-0.06, -0.02, 0.45, 0.53, -0.065, -0.055, F('#ff8a3a'), S.leucht, 'h'); f.k(0.04, 0.08, 0.45, 0.53, -0.065, -0.055, F('#ff8a3a'), S.leucht, 'h');
    }));
    for (const [x, z] of [[x0 + w / 2, z1 + 0.35], [x0 + w * 1.5 + 0.2, z1 + 0.5]]) { f.zyl(x, z, 0, 0.03, 0.17, 0.15, 10, F(EISEN), S.metall); f.stab([x, 0.02, z], [x, 0.55, z], 0.04, F(CHROM), S.metall); f.zyl(x, z, 0.55, 0.62, 0.18, 0.18, 12, F(PINK, 0.8), S.stoff, 'ou'); }
    schrift(f, 'PLAY', (x0 + x1) / 2, 2.45, -11.66, 0.085, F(GELB), S.leucht, 0.02); neon([[x0 + 0.1, 2.3, -11.67], [x1 - 0.1, 2.3, -11.67]], PINK); neon([[x0 + 0.3, 3.15, -11.67], [x1 - 0.3, 3.15, -11.67]], TUERKIS);
    tafel('pp_best', 7.3, 2.72, -11.66, 0.42, 0.28); }
  // a cardboard stand of a comic hero, taped together in the shop
  f.in(4.05, 0, -11.25, 0.35, () => { f.k(-0.22, 0.22, 0, 0.05, -0.18, 0.12, F('#b98a54'), S.stoff, 'u'); f.k(-0.31, 0.31, 0.05, 1.55, -0.02, 0, F('#b98a54'), S.stoff, 'u'); tafel('pp_heft3', 0, 0.82, 0.003, 0.58, 1.45); f.stab([0, 0.05, -0.16], [0, 0.9, -0.03], 0.035, F('#a87c4a'), S.stoff); });
  // ---- the counter: wood, stickers, the till, packs, badges, the things a shopkeeper leaves out
  { const [x0, x1, z0, z1, h] = M.theke, mz = (z0 + z1) / 2;
    f.k(x0, x1, 0, h - 0.08, z0, z1, F(VIOLETT), S.lack, 'u', 0.03); f.k(x0 - 0.07, x1 + 0.07, h - 0.08, h, z0 - 0.07, z1 + 0.09, F(HOLZ), S.holz, '', 0.025);
    for (let x = x0 + 0.08; x < x1 - 0.1; x += 0.19) f.k(x, x + 0.15, 0.08, h - 0.18, z1, z1 + 0.02, F(HOLZ, 0.85 + r() * 0.3), S.holz, 'h', 0.006);
    for (let i = 0; i < 6; i++) f.in(x0 + 0.3 + i * 0.36 + (r() - 0.5) * 0.08, 0.3 + r() * 0.35, z1 + 0.022, 0, () => f.mit(new THREE.Matrix4().makeRotationZ((r() - 0.5) * 0.7), () => tafel(`pp_spiel${i}`, 0, 0, i * 0.001, 0.24, 0.085)));
    tafel('pp_abend', x0 + 0.42, 0.66, z1 + 0.03, 0.4, 0.3);
    f.in(x0 + 0.35, h, mz, 0, () => { f.k(-0.2, 0.2, 0, 0.12, -0.18, 0.18, F(EISEN), S.lack, 'u', 0.02); f.k(-0.17, 0.17, 0.17, 0.42, -0.08, -0.04, F(EISEN), S.lack, '', 0.015); tafel('pp_neu', 0, 0.295, -0.082, 0.17, 0.21, true); f.stab([0, 0.1, -0.06], [0, 0.2, -0.06], 0.04, F(EISEN), S.lack); });
    f.in(x0 + 0.82, h, z1 - 0.12, 0, () => { f.k(-0.17, 0.17, 0, 0.05, -0.12, 0.05, F(PINK), S.stoff, 'u'); for (let i = 0; i < 5; i++) f.in(-0.12 + i * 0.06, 0.05, -0.02, (r() - 0.5) * 0.2, () => { f.k(-0.026, 0.026, 0, 0.13, -0.014, 0, c(i + 1), S.metall, 'u'); tafel(`pp_karte${1 + i % 3}`, 0, 0.066, 0.002, 0.048, 0.11); }); });
    f.in(x0 + 1.27, h, z1 - 0.16, 0, () => { f.k(-0.2, 0.2, 0, 0.025, -0.14, 0.14, F(NACHT), S.stoff, 'u', 0.006); for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) f.zyl(-0.13 + i * 0.065, -0.08 + j * 0.08, 0.025, 0.04, 0.026, 0.02, 7, c(i + j * 3), S.metall); });
    f.in(x0 + 1.7, h, z1 - 0.22, 0.25, () => { let y = 0; for (let i = 0; i < 7; i++) { f.in((r() - 0.5) * 0.03, y, (r() - 0.5) * 0.03, (r() - 0.5) * 0.3, () => f.k(-0.11, 0.11, 0, 0.016, -0.16, 0.16, c(i * 3), S.stoff, 'u')); y += 0.018; } liegend(0, y + 0.002, 0, 0, 'pp_heft1', 0.22, 0.32); });
    figur(3, x1 - 0.14, h, z0 + 0.2, -0.3, 1.5); f.in(x1 - 0.16, h, z1 - 0.1, 0, () => { f.zyl(0, 0, 0, 0.11, 0.045, 0.055, 9, F(TUERKIS), S.lack, ''); for (let i = 0; i < 4; i++) f.stab([0, 0.02, 0], [(i - 1.5) * 0.03, 0.2, (i % 2) * 0.03 - 0.015], 0.012, c(i), S.lack); }); }
  // ---- the back wall behind the counter: the shop's name in light, two shelves of games, a note
  { const zr = -11.69; f.in(0, 0, zr, 0, () => {
    tafel('pixel', 2.3, 3.2, 0.06, 3.1, 0.42, true); neon([[0.7, 3.47, 0.06], [3.9, 3.47, 0.06]], TUERKIS); neon([[0.7, 2.93, 0.06], [3.9, 2.93, 0.06]], PINK);
    for (const y of [1.35, 1.95]) { f.k(0.5, 3.7, y - 0.035, y, 0, 0.36, F(HOLZ), S.holz, 'h', 0.008); for (const x of [0.7, 2.1, 3.5]) f.stab([x, y - 0.24, 0.02], [x, y - 0.035, 0.28], 0.03, F(EISEN), S.metall); }
    for (const x of [0.82, 1.38]) stapel(x, 1.35, 0.33, 3 + (x > 1 ? 1 : 0), 0.5); buecher(1.72, 2.62, 1.35, 0.33, 0.42); figur(6, 2.85, 1.35, 0.18, 0, 1.4); stapel(3.35, 1.35, 0.33, 2, 0.5);
    buecher(0.55, 1.3, 1.95, 0.33, 0.4); figur(4, 1.55, 1.95, 0.18, 0.2, 1.4); stapel(2.15, 1.95, 0.33, 3, 0.5); figur(7, 2.7, 1.95, 0.18, -0.2, 1.4); buecher(2.95, 3.65, 1.95, 0.33, 0.4);
    tafel('pp_tausch', 4.05, 1.75, 0.02, 0.4, 0.29); }); }
}
