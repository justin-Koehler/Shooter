// The workshop on Station Street, inside (Justin, 31.12.: every room as good as Nora's Kiosk): real vehicle shapes, a two-post
// lift, tool cart, oil, labelled drawers, parts taken off and laid out. World coordinates. Walls, windows, skylight, beams and
// floor stand in stadt_heightsgarage.js, the light in raumlicht_werkstatt.js, the collision here (werkInnenPlan).
import * as THREE from 'three';
import { S, F, lcg } from './brooklynform.js';
import { TAFELN, satz, grund, kreis, eck } from './stadt_ga_tafeln.js';
import { B } from './stadt_heightsform.js';
import { raumStoff } from './raumlicht.js';
import { WERK_LAMPEN } from './raumlicht_werkstatt.js';
import { ladeFahrzeuge, fahrzeugStoff, FAHRZEUGE, STUFE } from './fahrzeuge.js';
import { jedesBild } from './sicht.js';
import { nachMenue } from './spaeter.js';

const PI = Math.PI, O = PI / 2, W = -PI / 2;
const EISEN = '#23262b', GELB = '#ffc63e', ROT = '#c8342a', CHROM = '#c9d0da', STAHL = '#5a626e', HOLZ = '#9a6238', DUNKEL = '#4a2e1c', CREME = '#fff0d2', PETROL = '#1f5f66', GUMMI = '#1d1a22', PAPPE = '#a87c4a';
const AUTO = [-73.8, 45.8], HOCH = 1.05;              // the car on the lift, its nose to the north; its tyres hang this high
const KRAD = [-78.0, 39.5];                           // the motorbike in the north west corner, under the window
const REIFEN = [[-78.6, 51.9, 5, 0.42], [-77.6, 52, 3, 0.36], [-78.3, 51, 2, 0.46], [-80.55, 50.6, 3, 0.4], [-80.5, 51.6, 2, 0.34]];
const SCHUB = ['BOLTS M8', 'BOLTS M10', 'NUTS', 'WASHERS', 'FUSES', 'BULBS', 'SPARK PLUGS', 'BELTS', 'GASKETS', 'HOSE CLIPS', 'SPRINGS', 'VALVES', 'BEARINGS', 'SEALS', 'RELAYS', 'WIPERS', 'BRAKE PADS', 'CABLES', 'FILTERS', 'KEYS ???', 'DO NOT ASK', 'PATCH’S', 'ODD SCREWS', 'MORE ODD'];
const HAND = '"Comic Sans MS", "Segoe Print", "Barlow Condensed", cursive';

// ---- painted things: drawer labels, notes, the family's photographs, the job board
const zettel = (w, h, c, zeilen, bild = null) => [w, h, (x) => { grund(x, w, h, c); if (bild) bild(x, w, h); zeilen.forEach(([t, y, gr, farbe = '#2a2028']) => satz(x, t, w * 0.92, h, { y, gr, c: farbe, f: HAND, dick: 700 })); }];
const leute = (x, L, boden) => { for (const [a, gr, c] of L) { x.fillStyle = c; x.fillRect(a - gr * 0.3, boden - gr, gr * 0.6, gr); kreis(x, a, boden - gr - gr * 0.22, gr * 0.24, '#c48a60'); } };
Object.assign(TAFELN, {
  ...Object.fromEntries(SCHUB.map((t, i) => [`wk_s${i}`, zettel(192, 56, '#f2e8cc', [[t, 29, 28]])])),
  wk_foto68: [192, 144, (x, w, h) => { grund(x, w, h, '#e8d8b8'); x.fillStyle = '#a88a64'; x.fillRect(10, 10, w - 20, h - 38); x.fillStyle = '#5a4030'; x.fillRect(40, 30, 112, 70); leute(x, [[76, 46, '#4a3424'], [118, 40, '#6a4a30']], 106); satz(x, 'OPENING DAY ’68', w, h, { y: 128, c: '#4a3424', gr: 17, f: HAND }); }],
  wk_foto_auto: [192, 144, (x, w, h) => { grund(x, w, h, '#f4f0e8'); x.fillStyle = '#8fc0d8'; x.fillRect(10, 10, w - 20, h - 38); x.fillStyle = '#c8302c'; x.fillRect(32, 66, 128, 30); x.fillRect(62, 46, 62, 24); kreis(x, 60, 98, 13, '#241c28'); kreis(x, 134, 98, 13, '#241c28'); leute(x, [[166, 44, '#2f6a58']], 106); satz(x, 'first paint job', w, h, { y: 128, c: '#3a2a40', gr: 18, f: HAND }); }],
  wk_kind: [192, 160, (x, w, h) => { grund(x, w, h, '#fbf8ee'); x.lineWidth = 6; x.strokeStyle = '#3a6ac8'; x.strokeRect(36, 62, 120, 42); x.strokeStyle = '#d8382c'; x.strokeRect(62, 34, 60, 30); for (const a of [62, 130]) { x.beginPath(); x.arc(a, 108, 15, 0, 7); x.strokeStyle = '#2a2438'; x.stroke(); } kreis(x, 164, 26, 16, '#ffc63e'); satz(x, 'DADS CAR', w, h, { y: 142, c: '#2f8a5a', gr: 24, f: HAND }); }],
  wk_opa: zettel(224, 128, '#fbf2b0', [['Grandpa’s sedan.', 30, 24], ['Finish it.', 64, 26], ['Not this week either.', 102, 19, '#b02828']]),
  wk_nicht: zettel(192, 56, '#c8302c', [['DAD’S. DO NOT TOUCH', 30, 20, '#fff4e0']]),
  wk_jobs: [384, 288, (x, w, h) => { grund(x, w, h, '#b88a54', '#5a3a20'); satz(x, 'JOBS', w, h, { y: 28, c: '#2a1a10', gr: 34, f: HAND }); [['Mrs. Okafor', 'brakes'], ['Nora', 'the van. again.'], ['Aydin', 'battery'], ['Ruiz', 'left mirror'], ['Levin', 'bike chain'], ['Mr. Oskar', 'just listen to it']].forEach(([a, b], i) => { const u = 16 + (i % 3) * 122, v = 54 + (i / 3 | 0) * 114; x.fillStyle = ['#fbf6e6', '#fbf2b0', '#d8ecf4'][i % 3]; x.fillRect(u, v, 108, 96); kreis(x, u + 54, v + 8, 6, '#c8302c'); x.save(); x.translate(u, v); satz(x, a, 100, 40, { y: 34, c: '#2a2028', gr: 19, f: HAND }); satz(x, b, 100, 40, { y: 64, c: '#3a3448', gr: 16, f: HAND }); x.restore(); }); }],
  wk_schalt: zettel(256, 192, '#2a5a8a', [['FRONT BRAKE', 26, 22, '#e8f0ff'], ['torque 115 – don’t guess', 172, 16, '#e8f0ff']], (x) => { x.strokeStyle = '#e8f0ff'; x.lineWidth = 2; for (const r of [58, 40, 14]) { x.beginPath(); x.arc(100, 100, r, 0, 7); x.stroke(); } x.strokeRect(130, 58, 40, 56); x.beginPath(); x.moveTo(170, 86); x.lineTo(228, 86); x.stroke(); eck(x, '#e8f0ff', [228, 86], [214, 80], [214, 92]); }),
});

// ---- what one bumps into
export function werkInnenPlan(b) {
  const [ax, az] = AUTO;
  b(ax - 1.05, ax + 1.05, az - 2.6, az + 2.6, B + HOCH + 0.25, B + HOCH + 1.55);                    // the car, up high
  for (const s of [-1, 1]) b(ax + s * 1.35 - 0.16, ax + s * 1.35 + 0.16, az - 0.18, az + 0.18, 0, B + 3.1);   // the two posts
  b(-77.1, -76.1, 47.6, 48.25, 0, B + 1); b(-71.6, -70.7, 51.2, 52.4, 0, B + 1); b(-76.1, -75, 51.1, 52.3, 0, B + 1.1);   // tool cart, compressor, engine
  b(-74.9, -72, 52.05, 52.6, 0, B + 1.35);                                                          // the drawer cabinet
  b(KRAD[0] - 0.8, KRAD[0] + 0.8, KRAD[1] - 0.35, KRAD[1] + 0.35, 0, B + 1.3);
  for (const [x, z, n, r] of REIFEN) b(x - r, x + r, z - r, z + r, 0, B + n * 0.23);
}

// ---- small shared shapes
const reifen = (f, x, y, z, r, i) => { f.zyl(x, z, y, y + 0.21, r, r, 14, F(i % 2 ? '#2a2630' : GUMMI), S.stoff, 'o'); f.zyl(x, z, y + 0.07, y + 0.1, r * 1.025, r * 1.025, 14, F('#3e3a46'), S.stoff, ''); f.zyl(x, z, y + 0.205, y + 0.215, r * 0.52, r * 0.52, 10, F('#6a6e7a'), S.metall, 'o'); };
const kanne = (f, x, y, z, c) => { f.k(x - 0.13, x + 0.13, y, y + 0.3, z - 0.08, z + 0.08, F(c), S.lack, 'u', 0.03); f.stab([x - 0.06, y + 0.34, z], [x + 0.07, y + 0.34, z], 0.025, F(EISEN), S.metall); f.stab([x + 0.1, y + 0.3, z], [x + 0.17, y + 0.4, z], 0.035, F(c), S.lack); };
// a flat disc standing across the x axis (brake disc, hub, pulley)
const scheibe = (f, x, y, z, r, d, c, st, seg = 14) => f.mit(f.m.clone().identity().makeRotationZ(O).setPosition(x, y, z), () => f.zyl(0, 0, -d / 2, d / 2, r, r, seg, F(c), st, 'ou'));
const feder = (f, x, y0, y1, z, r, c) => { for (let i = 0; i < 40; i++) { const P = (k) => [x + Math.cos(k * 0.79) * r, y0 + (y1 - y0) * k / 40, z + Math.sin(k * 0.79) * r]; f.stab(P(i), P(i + 1), 0.022, F(c), S.metall); } };
// a motor: block, two banks of cylinders, pulleys, the manifold
function motor(f, x, y, z) {
  f.k(x - 0.36, x + 0.36, y, y + 0.3, z - 0.24, z + 0.24, F('#5a626e'), S.metall, '', 0.07); f.k(x - 0.3, x + 0.3, y - 0.14, y, z - 0.18, z + 0.18, F(EISEN), S.metall, '', 0.06);
  for (const s of [-1, 1]) { f.k(x - 0.32, x + 0.32, y + 0.3, y + 0.42, z + s * 0.16 - 0.09, z + s * 0.16 + 0.09, F('#7a828e'), S.metall, 'u', 0.03); f.k(x - 0.3, x + 0.3, y + 0.42, y + 0.5, z + s * 0.16 - 0.08, z + s * 0.16 + 0.08, F(ROT), S.lack, 'u', 0.035); for (let i = 0; i < 3; i++) f.stab([x - 0.2 + i * 0.2, y + 0.24, z + s * 0.26], [x - 0.13 + i * 0.2, y + 0.05, z + s * 0.34], 0.055, F('#8a5a3a'), S.metall); f.stab([x - 0.2, y + 0.06, z + s * 0.34], [x + 0.4, y, z + s * 0.32], 0.07, F('#8a5a3a'), S.metall); }
  f.zyl(x, z, y + 0.42, y + 0.53, 0.13, 0.13, 12, F(CHROM), S.metall); for (const [v, w, r] of [[0.05, 0, 0.13], [0.29, 0.13, 0.07], [0.27, -0.14, 0.08]]) scheibe(f, x + 0.4, y + v, z + w, r, 0.05, CHROM, S.metall, 10);
}

function hebebuehne(f) {
  const [ax, az] = AUTO, y = B + HOCH + 0.3;   // the sills rest here
  for (const s of [-1, 1]) {
    const x = ax + s * 1.35;
    f.k(x - 0.24, x + 0.24, B, B + 0.035, az - 0.32, az + 0.32, F(EISEN), S.metall, 'u', 0.008); for (const u of [-0.17, 0.17]) for (const v of [-0.25, 0.25]) f.zyl(x + u, az + v, B + 0.035, B + 0.07, 0.025, 0.025, 6, F(CHROM), S.metall);
    f.k(x - 0.12, x + 0.12, B, B + 3.1, az - 0.15, az + 0.15, F(ROT), S.lack, 'u', 0.03); f.k(x - s * 0.125, x - s * 0.12, B + 0.1, B + 3.0, az - 0.04, az + 0.04, F(EISEN), S.metall);
    f.k(x - 0.16, x + 0.16, y - 0.25, y + 0.1, az - 0.19, az + 0.19, F(GELB), S.lack, '', 0.03);   // the carriage
    for (const v of [-1, 1]) { const E = [ax + s * 0.62, y - 0.07, az + v * 0.95]; f.stab([x - s * 0.1, y - 0.14, az + v * 0.1], E, 0.1, F(GELB), S.lack); f.zyl(E[0], E[2], E[1], y + 0.01, 0.085, 0.085, 10, F(EISEN), S.stoff); }
    for (let i = 0; i < 4; i++) f.k(x + s * 0.122, x + s * 0.126, B + 0.3 + i * 0.16, B + 0.38 + i * 0.16, az - 0.151, az + 0.151, F(EISEN), S.lack);
  }
  f.k(ax - 1.47, ax + 1.47, B + 3.1, B + 3.24, az - 0.08, az + 0.08, F(ROT), S.lack, '', 0.02); for (const [d, c] of [[0.11, EISEN], [-0.11, '#3a3a44']]) for (let i = 0; i < 10; i++) { const P = (k) => [ax - 1.3 + k * 0.26, B + 3.07 - Math.sin(k / 10 * PI) * 0.12, az + d]; f.stab(P(i), P(i + 1), 0.025, F(c), S.stoff); }
  f.k(ax - 1.62, ax - 1.47, B + 1.1, B + 1.5, az - 0.13, az + 0.13, F(GELB), S.lack, '', 0.03); for (const [v, c] of [[1.38, '#3fbf6a'], [1.22, ROT]]) f.kugel(ax - 1.63, B + v, az, 0.04, 8, F(c), S.lack);
}
// under the car and around it: what the job in hand needs
function arbeit(f) {
  const [ax, az] = AUTO;
  // the front wheel is off: hub, brake disc, caliper, spring
  { const x = ax - 0.82, y = B + HOCH + 0.36, z = az - 1.55; scheibe(f, x + 0.04, y, z, 0.2, 0.04, '#8a8f98', S.metall, 18); scheibe(f, x, y, z, 0.075, 0.09, EISEN, S.metall); for (let i = 0; i < 5; i++) f.kugel(x - 0.05, y + Math.sin(i * 1.257) * 0.045, z + Math.cos(i * 1.257) * 0.045, 0.014, 6, F(CHROM), S.metall); f.k(x - 0.01, x + 0.09, y + 0.07, y + 0.21, z + 0.06, z + 0.18, F(ROT), S.lack, '', 0.035); feder(f, x + 0.22, y - 0.05, y + 0.34, z, 0.07, ROT); f.stab([x + 0.05, y, z], [ax + 0.2, y - 0.02, z], 0.05, F(EISEN), S.metall); }
  // exhaust and drive shaft under the floor pan
  f.stab([ax + 0.35, B + HOCH + 0.2, az - 1.3], [ax + 0.35, B + HOCH + 0.2, az + 2.3], 0.08, F('#6a4a3a'), S.metall); f.stab([ax + 0.35, B + HOCH + 0.2, az + 0.9], [ax + 0.35, B + HOCH + 0.2, az + 1.7], 0.2, F('#8a8f98'), S.metall); f.stab([ax - 0.05, B + HOCH + 0.24, az - 1.2], [ax - 0.05, B + HOCH + 0.24, az + 1.5], 0.06, F(EISEN), S.metall);
  // the oil pan on its stand, the drip still coming
  f.zyl(ax + 0.05, az - 0.9, B, B + 0.05, 0.3, 0.3, 10, F(EISEN), S.metall); f.zyl(ax + 0.05, az - 0.9, B + 0.05, B + 0.62, 0.035, 0.035, 6, F(CHROM), S.metall, ''); f.zyl(ax + 0.05, az - 0.9, B + 0.62, B + 0.74, 0.14, 0.3, 14, F(GELB), S.lack, ''); f.zyl(ax + 0.05, az - 0.9, B + 0.69, B + 0.7, 0.23, 0.23, 14, F('#140d10'), S.lack); f.stab([ax + 0.05, B + 0.74, az - 0.9], [ax + 0.05, B + HOCH + 0.22, az - 0.9], 0.012, F('#2a1a14'), S.lack);
  // the work lamp on the floor, its cable back to the wall
  { const x = -74.55, z = 46.5; f.k(x - 0.16, x + 0.16, B, B + 0.04, z - 0.12, z + 0.12, F(EISEN), S.metall, 'u'); f.zyl(x, z, B + 0.04, B + 0.34, 0.06, 0.06, 8, F('#fff2c0'), S.leucht); for (let i = 0; i < 6; i++) { const u = x + Math.cos(i * 1.047) * 0.085, v = z + Math.sin(i * 1.047) * 0.085; f.stab([u, B + 0.04, v], [u, B + 0.38, v], 0.012, F(GELB), S.metall); } f.zyl(x, z, B + 0.36, B + 0.42, 0.1, 0.05, 8, F(GELB), S.lack); const K = [[x, B + 0.42, z], [x + 0.1, B + 0.03, z + 0.5], [-73.9, B + 0.03, 47.9], [-74.6, B + 0.03, 49.4], [-73.6, B + 0.03, 50.8], [-73.4, B + 0.03, 52]]; for (let i = 0; i + 1 < K.length; i++) f.stab(K[i], K[i + 1], 0.022, F('#d86a1f'), S.stoff); }
  // the mechanic's legs on a creeper
  f.in(ax - 0.55, B, az - 0.55, -0.55, () => {   // local: the hip at 0, feet towards -x
    const y = 0.1, jeans = F('#2f5a9a'), schuh = F('#7a4a28');
    f.k(-0.85, 0.55, y, y + 0.06, -0.34, 0.34, F(ROT), S.lack, '', 0.02); for (const [u, v] of [[-0.75, -0.3], [-0.75, 0.3], [0.45, -0.3], [0.45, 0.3]]) f.kugel(u, y - 0.04, v, 0.055, 7, F(EISEN), S.metall);
    f.k(-0.1, 0.6, y + 0.06, y + 0.36, -0.25, 0.25, F('#6a7a4a'), S.stoff, 'u', 0.1);
    f.stab([-0.1, 0.22, -0.13], [-0.62, 0.58, -0.16], 0.19, jeans, S.stoff); f.stab([-0.62, 0.58, -0.16], [-1.05, 0.1, -0.18], 0.16, jeans, S.stoff);
    f.stab([-0.1, 0.22, 0.14], [-0.82, 0.19, 0.2], 0.19, jeans, S.stoff); f.stab([-0.82, 0.19, 0.2], [-1.45, 0.13, 0.26], 0.16, jeans, S.stoff);
    for (const [x, v] of [[-1.1, -0.18], [-1.5, 0.27]]) { f.k(x - 0.16, x + 0.08, 0, 0.15, v - 0.1, v + 0.1, schuh, S.stoff, 'u', 0.05); f.k(x - 0.17, x - 0.09, 0, 0.23, v - 0.08, v + 0.08, schuh, S.stoff, 'u', 0.03); }
    f.stab([-0.9, 0.03, -0.55], [-0.45, 0.03, -0.62], 0.035, F(CHROM), S.metall); f.kugel(-0.42, 0.03, -0.625, 0.055, 7, F(CHROM), S.metall);
  });
  // parts taken off, laid out in order on cardboard, each with its chalk number
  f.in(-73.9, B, 42.0, 0.06, () => {
    f.k(-1.15, 1.15, 0.015, 0.03, -0.65, 0.65, F(PAPPE), S.stoff, 'u');
    f.stab([-1.0, 0.09, -0.45], [0.5, 0.09, -0.45], 0.08, F('#8a5a3a'), S.metall); f.stab([-0.55, 0.11, -0.45], [0.1, 0.11, -0.45], 0.19, F('#7a7e86'), S.metall);
    scheibe(f, -0.85, 0.09, 0.02, 0.14, 0.12, STAHL, S.metall, 12); scheibe(f, -0.77, 0.09, 0.02, 0.06, 0.07, CHROM, S.metall, 8);   // alternator
    for (const x of [-0.45, -0.2]) f.in(x, 0, 0.05, 0, () => { scheibe(f, 0, 0.055, 0, 0.05, 0.05, EISEN, S.metall, 8); for (let i = 0; i < 9; i++) f.zyl(0, -0.16 + i * 0.035, 0.05, 0.062, 0.04, 0.04, 7, F(CHROM), S.metall); });
    f.k(0.05, 0.6, 0.03, 0.05, -0.18, 0.3, F(STAHL), S.metall, 'u'); for (let i = 0; i < 18; i++) f.zyl(0.11 + (i % 6) * 0.085, -0.11 + (i / 6 | 0) * 0.16, 0.05, 0.075, 0.022, 0.022, 6, F(i % 4 ? CHROM : '#8a5a3a'), S.metall);
    f.stab([0.75, 0.05, -0.45], [0.95, 0.05, 0.4], 0.05, F(CHROM), S.metall); for (const [a, c] of [[0.78, -0.45], [0.95, 0.42]]) f.kugel(a, 0.06, c, 0.055, 7, F(CHROM), S.metall);
    for (let i = 0; i < 5; i++) f.k(-0.98 + i * 0.42, -0.9 + i * 0.42, 0.031, 0.034, 0.43, 0.56, F(CREME), S.lack, 'u');
  });
}
// red tool cart with labelled drawers, two open
function werkzeugwagen(f, T) {
  f.in(-76.6, B, 47.9, 0, () => {
    f.k(-0.48, 0.48, 0.14, 0.92, -0.26, 0.26, F(ROT), S.lack, '', 0.05);
    for (const x of [-0.4, 0.4]) for (const z of [-0.2, 0.2]) { scheibe(f, x, 0.07, z, 0.07, 0.05, GUMMI, S.stoff, 10); f.k(x - 0.04, x + 0.04, 0.09, 0.15, z - 0.03, z + 0.03, F(CHROM), S.metall, 'u'); }
    for (let i = 0; i < 4; i++) { const y = 0.19 + i * 0.18, auf = i === 2 ? 0.2 : i === 3 ? 0.11 : 0; f.k(-0.44, 0.44, y, y + 0.14, -0.29 - auf, -0.25, F('#a82a22'), S.lack, '', 0.012); f.k(-0.3, 0.3, y + 0.095, y + 0.12, -0.32 - auf, -0.29 - auf, F(CHROM), S.metall, '', 0.006); if (auf) for (let k = 0; k < 6; k++) f.stab([-0.36 + k * 0.14, y + 0.145, -0.27 - auf], [-0.33 + k * 0.14, y + 0.145, -0.26], 0.028, F(k % 3 ? CHROM : GELB), S.metall); f.in(0, y, -0.293 - auf, PI, () => T('wk_s' + [8, 10, 1, 13][i], -0.27, 0.05, 0.002, 0.2, 0.058)); }
    f.k(-0.51, 0.51, 0.92, 0.95, -0.29, 0.29, F(EISEN), S.stoff, '', 0.008); for (const x of [-0.53, 0.53]) f.stab([x, 0.88, -0.22], [x, 0.88, 0.22], 0.025, F(CHROM), S.metall);
    for (let k = 0; k < 5; k++) { const x = -0.38 + k * 0.13; f.stab([x, 0.965, -0.16], [x + 0.05, 0.965, 0.12 + k * 0.015], 0.028, F(CHROM), S.metall); for (const [u, v] of [[x, -0.17], [x + 0.052, 0.14 + k * 0.015]]) scheibe(f, u, 0.965, v, 0.028, 0.025, CHROM, S.metall, 8); }
    f.zyl(0.32, -0.08, 0.95, 1.12, 0.055, 0.055, 10, F('#2f6a58'), S.lack); f.zyl(0.32, -0.08, 1.12, 1.19, 0.02, 0.012, 7, F(CHROM), S.metall); f.k(0.2, 0.44, 0.95, 0.99, 0.05, 0.22, F(CREME), S.stoff, 'u', 0.012);
  });
}
// the long bench on the east wall, the tool board above it, the family's wall
function werkbank(f, T) {
  f.in(-70.41, 0, 43, W, () => {   // local: x from the north end southwards, z into the room
    const h = B + 0.94, L = 5.4;
    f.k(0, L, h - 0.08, h, 0.03, 1.0, F(HOLZ), S.holz, '', 0.02); f.k(0, L, h - 0.1, h - 0.08, 0.96, 1.01, F(STAHL), S.metall);
    for (const x of [0.06, 1.8, 3.6, L - 0.06]) for (const z of [0.1, 0.92]) f.k(x - 0.04, x + 0.04, B, h - 0.08, z - 0.04, z + 0.04, F(PETROL), S.metall, 'u', 0.008);
    f.k(0.1, L - 0.1, B + 0.14, B + 0.18, 0.08, 0.9, F(DUNKEL), S.holz);
    // drawers hung under the top, labelled
    for (let i = 0; i < 5; i++) { const x = 1.86 + i * 0.7; if (x > L - 0.6) break; for (let j = 0; j < 2; j++) { const y = h - 0.34 - j * 0.24; f.k(x, x + 0.64, y, y + 0.22, 0.45, 0.93, F(PETROL), S.metall, 'h', 0.012); f.k(x + 0.22, x + 0.42, y + 0.035, y + 0.06, 0.93, 0.955, F(CHROM), S.metall); T('wk_s' + [4, 5, 6, 7, 14, 15, 16, 18, 19, 2][i * 2 + j], x + 0.32, y + 0.14, 0.933, 0.3, 0.088); } }
    for (const [x, c] of [[0.35, ROT], [0.72, '#2f6a9a'], [1.12, STAHL]]) f.k(x - 0.16, x + 0.16, B + 0.18, B + 0.45, 0.3, 0.8, F(c), S.metall, 'u', 0.03);
    // vice
    f.in(0.45, h, 0.82, 0, () => { f.k(-0.1, 0.1, 0, 0.08, -0.12, 0.1, F('#2f5f9a'), S.metall, 'u', 0.015); for (const z of [-0.08, 0.07]) { f.k(-0.12, 0.12, 0.08, 0.19, z - 0.035, z + 0.035, F('#2f5f9a'), S.metall, '', 0.012); f.k(-0.11, 0.11, 0.17, 0.2, z - 0.012, z + 0.012, F(CHROM), S.metall); } f.stab([0, 0.07, 0.1], [0, 0.07, 0.24], 0.028, F(CHROM), S.metall); f.stab([-0.11, 0.07, 0.24], [0.11, 0.07, 0.24], 0.018, F(CHROM), S.metall); });
    // the carburettor in pieces on its rag
    f.in(1.25, h, 0.62, 0.15, () => { f.k(-0.36, 0.36, 0.002, 0.012, -0.24, 0.26, F('#c8b090'), S.stoff, 'u'); f.k(-0.11, 0.07, 0.012, 0.11, -0.09, 0.07, F('#9aa0a8'), S.metall, '', 0.025); for (const x of [-0.07, 0.03]) f.zyl(x, -0.01, 0.11, 0.17, 0.035, 0.03, 9, F(CHROM), S.metall); for (let i = 0; i < 9; i++) f.zyl(0.14 + (i % 3) * 0.07, -0.14 + (i / 3 | 0) * 0.12, 0.012, 0.028, 0.02, 0.02, 7, F(i % 3 ? CHROM : '#c8a050'), S.metall); feder(f, -0.22, 0.03, 0.09, 0.14, 0.025, CHROM); f.stab([-0.25, 0.03, -0.17], [0.05, 0.03, -0.2], 0.022, F(GELB), S.lack); });
    // bench grinder
    f.in(2.25, h, 0.45, 0, () => { f.k(-0.14, 0.14, 0, 0.05, -0.1, 0.1, F(EISEN), S.metall, 'u'); f.stab([-0.2, 0.16, 0], [0.2, 0.16, 0], 0.11, F('#2f6a58'), S.lack); for (const s of [-1, 1]) { scheibe(f, s * 0.23, 0.16, 0, 0.11, 0.05, '#8a8478', S.stein, 14); f.k(s * 0.23 - 0.04, s * 0.23 + 0.04, 0.22, 0.29, -0.11, 0.03, F(STAHL), S.metall, '', 0.012); } });
    // the old radio, the coffee machine, two cups, a sandwich tin
    f.in(2.95, h, 0.3, -0.12, () => { f.k(-0.24, 0.24, 0, 0.27, -0.14, 0.05, F('#8a5a38'), S.holz, 'u', 0.055); f.k(-0.2, 0.05, 0.05, 0.22, 0.05, 0.058, F('#c8a46a'), S.stoff); f.k(0.1, 0.2, 0.15, 0.2, 0.05, 0.058, F('#ffd27a'), S.leucht); for (const x of [0.11, 0.19]) f.kugel(x, 0.08, 0.06, 0.024, 7, F(CHROM), S.metall); f.stab([0.2, 0.27, -0.05], [0.38, 0.7, -0.1], 0.01, F(CHROM), S.metall); });
    for (const [x, z, c] of [[3.42, 0.62, CREME], [3.62, 0.45, '#2f9a9c']]) { f.zyl(x, z, h, h + 0.11, 0.045, 0.05, 10, F(c), S.lack, ''); f.zyl(x, z, h, h + 0.085, 0.04, 0.043, 10, F('#3a2014'), S.lack, 'o'); }
    // the lamp on its arm
    f.in(3.9, h, 0.22, 0, () => { f.zyl(0, 0, 0, 0.035, 0.11, 0.1, 10, F(EISEN), S.metall); f.stab([0, 0.02, 0], [-0.04, 0.5, 0.05], 0.025, F(PETROL), S.lack); f.stab([-0.04, 0.5, 0.05], [0, 0.72, 0.34], 0.025, F(PETROL), S.lack); f.zyl(0, 0.36, 0.6, 0.73, 0.12, 0.05, 12, F(PETROL), S.lack, ''); f.kugel(0, 0.62, 0.36, 0.045, 8, F('#ffe6b0'), S.leucht); });
    // a wheel rim in the middle of being trued, oil cans
    f.zyl(4.45, 0.55, h, h + 0.09, 0.27, 0.27, 16, F(CHROM), S.metall, ''); f.zyl(4.45, 0.55, h + 0.03, h + 0.06, 0.07, 0.07, 10, F(STAHL), S.metall); for (let i = 0; i < 5; i++) f.stab([4.45, h + 0.045, 0.55], [4.45 + Math.cos(i * 1.257) * 0.26, h + 0.045, 0.55 + Math.sin(i * 1.257) * 0.26], 0.04, F(CHROM), S.metall);
    for (const [x, c] of [[4.95, GELB], [5.2, '#2f9a9c']]) kanne(f, x, h, 0.35, c);
    // the tool board: dark, every tool has its outline, some are out
    f.k(0.1, 3.3, B + 1.12, B + 2.42, 0, 0.045, F('#2a3a40'), S.holz, 'h', 0.012); for (const y of [B + 1.09, B + 2.42]) f.k(0.06, 3.34, y, y + 0.035, 0, 0.07, F(HOLZ), S.holz, 'h', 0.008);
    const stiel = (a, b, d = 0.028, c = CHROM) => f.stab([a[0], a[1], 0.075], [b[0], b[1], 0.075], d, F(c), S.metall), leer = (P) => { for (let i = 0; i + 1 < P.length; i++) f.stab([P[i][0], P[i][1], 0.05], [P[i + 1][0], P[i + 1][1], 0.05], 0.014, F(CREME), S.lack); };
    for (let i = 0; i < 7; i++) { const x = 0.28 + i * 0.14, l = 0.5 - i * 0.04; if (i === 4) { leer([[x - 0.035, B + 1.9], [x - 0.035, B + 2.2], [x + 0.035, B + 2.2], [x + 0.035, B + 1.9], [x - 0.035, B + 1.9]]); continue; } stiel([x, B + 2.22 - l], [x, B + 2.22]); for (const y of [B + 2.22 - l, B + 2.22]) f.mit(f.m.clone().identity().makeRotationX(O).setPosition(x, y, 0.08), () => f.zyl(0, 0, -0.012, 0.012, 0.045 - i * 0.003, 0.045 - i * 0.003, 9, F(CHROM), S.metall, 'ou')); }   // spanners, by size
    for (let i = 0; i < 6; i++) { const x = 1.36 + i * 0.12; stiel([x, B + 1.96], [x, B + 2.22], 0.018); f.k(x - 0.028, x + 0.028, B + 1.78, B + 1.96, 0.05, 0.11, F([ROT, GELB, PETROL][i % 3]), S.lack, '', 0.016); }   // screwdrivers
    for (const x of [2.2, 2.5]) { stiel([x, B + 1.78], [x, B + 2.18], 0.035, HOLZ); f.k(x - 0.1, x + 0.1, B + 2.16, B + 2.25, 0.05, 0.12, F(EISEN), S.metall, '', 0.015); }   // hammers
    leer([[2.72, B + 1.75], [2.72, B + 2.12], [2.62, B + 2.12], [2.62, B + 2.26], [2.94, B + 2.26], [2.94, B + 2.12], [2.84, B + 2.12], [2.84, B + 1.75], [2.72, B + 1.75]]);   // the mallet is out
    { const x = 3.12, y = B + 2.02; for (let i = 0; i < 12; i++) { const P = (k) => [x + Math.cos(k / 6 * PI) * 0.13, y + Math.sin(k / 6 * PI) * 0.13]; stiel(P(i), P(i + 1), 0.022, GELB); } }   // a coil
    T('wk_nicht', 2.78, B + 1.62, 0.052, 0.42, 0.12);
    for (let i = 0; i < 4; i++) { const x = 0.35 + i * 0.26; for (const s of [-1, 1]) { f.stab([x + s * 0.06, B + 1.22, 0.07], [x - s * 0.015, B + 1.45, 0.07], 0.028, F(i % 2 ? ROT : PETROL), S.lack); stiel([x - s * 0.015, B + 1.45], [x - s * 0.04, B + 1.58], 0.022); } }   // pliers
    T('wk_schalt', 1.8, B + 1.42, 0.052, 0.62, 0.46);
    // the family's wall: photographs, a child's drawing, the note about the car
    f.k(3.5, 5.3, B + 2.06, B + 2.09, 0, 0.2, F(DUNKEL), S.holz, 'h'); for (const [x, c] of [[3.7, GELB], [4.05, '#2f9a9c'], [5.05, ROT]]) kanne(f, x, B + 2.09, 0.1, c); f.zyl(4.55, 0.1, B + 2.09, B + 2.24, 0.04, 0.04, 8, F('#c8a050'), S.messing); f.zyl(4.55, 0.1, B + 2.24, B + 2.36, 0.09, 0.06, 10, F('#c8a050'), S.messing);   // the cup from the rally
    for (const [n, x, y, b, hh] of [['wk_foto68', 3.78, 1.74, 0.46, 0.345], ['wk_foto_auto', 4.34, 1.66, 0.4, 0.3]]) { f.k(x - b / 2 - 0.035, x + b / 2 + 0.035, B + y - hh / 2 - 0.035, B + y + hh / 2 + 0.035, 0, 0.03, F(DUNKEL), S.holz, 'h', 0.008); T(n, x, B + y, 0.032, b, hh); }
    T('wk_kind', 4.95, B + 1.62, 0.012, 0.46, 0.38); T('wk_opa', 4.05, B + 1.27, 0.012, 0.46, 0.263); T('w_kalender', 5.2, B + 2.62, 0.012, 0.42, 0.56); T('w_plate1', 0.55, B + 2.72, 0.012, 0.55, 0.28); T('w_plate2', 1.2, B + 2.7, 0.012, 0.55, 0.28); T('w_plate2', 4.3, B + 2.68, 0.012, 0.55, 0.28);
    T('w_schild', 2.75, B + 3.2, 0.012, 3.0, 0.375);
    // wall fan
    f.in(2.45, B + 2.72, 0.2, 0, () => { f.stab([0, 0, -0.2], [0, 0, 0], 0.07, F(EISEN), S.metall); for (let i = 0; i < 14; i++) { const P = (k) => [Math.cos(k / 7 * PI) * 0.27, Math.sin(k / 7 * PI) * 0.27, 0.07]; f.stab(P(i), P(i + 1), 0.022, F(CHROM), S.metall); if (i % 2) f.stab([0, 0, 0.09], P(i), 0.01, F(CHROM), S.metall); } for (let i = 0; i < 3; i++) { const a = i * 2.1; f.dreieck([0, 0, 0.03], [Math.cos(a) * 0.23, Math.sin(a) * 0.23, 0.03], [Math.cos(a + 0.9) * 0.23, Math.sin(a + 0.9) * 0.23, 0.03], F(PETROL), S.lack, [0, 0, 1]); } f.kugel(0, 0, 0.09, 0.055, 7, F(ROT), S.lack); });
  });
}
// south wall: the drawer cabinet, everything labelled, what did not fit on top
function schubladen(f, T) {
  f.in(-72, 0, 52.6, PI, () => {   // local: x westwards, z into the room
    const L = 2.9, b = L / 6, c = F('#3f5a54');
    f.k(0, L, B + 0.08, B + 1.3, 0.02, 0.5, c, S.metall, 'u', 0.02); f.k(-0.03, L + 0.03, B + 1.3, B + 1.35, 0, 0.55, F(HOLZ), S.holz, '', 0.012); f.k(0.04, L - 0.04, B, B + 0.08, 0.04, 0.46, F(EISEN), S.metall, 'u');
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = i * b + 0.025, y = B + 0.11 + j * 0.295, auf = i === 4 && j === 3 ? 0.18 : i === 1 && j === 1 ? 0.07 : 0; f.k(x, x + b - 0.05, y, y + 0.265, 0.45, 0.515 + auf, F((i + j) % 5 ? '#55766c' : '#b8622a'), S.metall, 'h', 0.012); f.k(x + 0.13, x + b - 0.18, y + 0.06, y + 0.09, 0.515 + auf, 0.545 + auf, F(CHROM), S.metall, '', 0.006); T('wk_s' + (i + j * 6), x + (b - 0.05) / 2, y + 0.175, 0.519 + auf, 0.3, 0.088); if (auf) for (let k = 0; k < 8; k++) f.zyl(x + 0.06 + (k % 4) * 0.1, 0.53 + (k / 4 | 0) * 0.07, y + 0.24, y + 0.28, 0.022, 0.022, 6, F(CHROM), S.metall); }
    const t = B + 1.35; for (let i = 0; i < 4; i++) f.k(0.1 + i * 0.3, 0.36 + i * 0.3, t, t + 0.17 + (i % 2) * 0.08, 0.08, 0.36, F([ROT, '#2f6a9a', GELB, PETROL][i]), S.lack, 'u', 0.025);
    feder(f, 1.45, t, t + 0.3, 0.25, 0.07, ROT); feder(f, 1.65, t, t + 0.26, 0.3, 0.07, GELB); scheibe(f, 1.98, t + 0.2, 0.2, 0.2, 0.05, '#8a8f98', S.metall); f.stab([2.2, t + 0.04, 0.2], [2.8, t + 0.04, 0.34], 0.07, F('#8a5a3a'), S.metall);
  });
  // between the windows: a hose reel and the fire extinguisher
  f.in(-74.95, 0, 52.6, PI, () => { for (const z of [0.05, 0.2]) f.mit(f.m.clone().identity().makeRotationX(O).setPosition(0, B + 2.3, z), () => f.zyl(0, 0, -0.012, 0.012, 0.3, 0.3, 16, F(ROT), S.lack, 'ou')); for (let i = 0; i < 16; i++) { const P = (k) => [Math.cos(k / 8 * PI) * 0.23, B + 2.3 + Math.sin(k / 8 * PI) * 0.23, 0.125]; f.stab(P(i), P(i + 1), 0.09, F(EISEN), S.stoff); } f.stab([0.23, B + 2.3, 0.125], [0.27, B + 1.55, 0.13], 0.035, F(EISEN), S.stoff); f.zyl(0.27, 0.13, B + 1.42, B + 1.58, 0.028, 0.028, 7, F(GELB), S.messing); });
}
function lager(f, T) {
  // the engine on its stand, the hoist chain still hooked in
  { const x = -75.55, z = 51.65; for (const s of [-0.4, 0.4]) { f.stab([x + s, B + 0.06, z - 0.5], [x + s, B + 0.06, z + 0.45], 0.09, F('#2f6a9a'), S.metall); for (const v of [-0.5, 0.45]) f.kugel(x + s, B + 0.05, z + v, 0.055, 7, F(EISEN), S.stoff); f.stab([x + s * 0.7, B + 0.06, z], [x + s * 0.7, B + 0.66, z], 0.07, F('#2f6a9a'), S.metall); } f.stab([x - 0.4, B + 0.06, z], [x + 0.4, B + 0.06, z], 0.09, F('#2f6a9a'), S.metall); motor(f, x, B + 0.68, z);
    f.stab([x, B + 1.22, z], [x, B + 2.6, z], 0.02, F(STAHL), S.metall); for (let y = 2.6; y < 4.9; y += 0.16) f.zyl(x, z, B + y, B + y + 0.11, 0.028, 0.028, 6, F(EISEN), S.metall, ''); f.k(x - 0.14, x + 0.14, B + 2.45, B + 2.65, z - 0.08, z + 0.08, F(GELB), S.lack, '', 0.04); f.k(x - 0.1, x + 0.1, B + 4.9, B + 5.1, z - 0.1, z + 0.1, F(GELB), S.lack, '', 0.03); f.stab([x, 5.1, 48.8], [x, 5.1, z], 0.1, F('#c9604a'), S.metall); }
  // compressor with its hose, rolled out to the car
  f.in(-71.15, B, 51.8, 0, () => { f.stab([0, 0.42, -0.55], [0, 0.42, 0.45], 0.46, F(ROT), S.lack); f.k(-0.18, 0.18, 0.65, 0.95, -0.3, 0.15, F('#4a5058'), S.metall, '', 0.05); f.zyl(0, 0.3, 0.66, 0.9, 0.12, 0.12, 10, F(EISEN), S.metall, 'o'); for (const s of [-0.22, 0.22]) f.kugel(s, 0.14, -0.4, 0.13, 8, F(EISEN), S.stoff); f.kugel(-0.2, 0.75, -0.45, 0.07, 8, F(CREME), S.glas); });
  const P = [[-71.2, B + 0.5, 51.1]]; for (let i = 0; i <= 32; i++) { const a = i / 32 * PI * 6, r = 0.45 - i * 0.003; P.push([-72.1 + Math.cos(a) * r, B + 0.03 + i * 0.0018, 50.4 + Math.sin(a) * r]); } P.push([-72.4, B + 0.03, 49.4], [-72.6, B + 0.03, 48.4], [-72.5, B + 0.03, 47.4]); for (let i = 0; i + 1 < P.length; i++) f.stab(P[i], P[i + 1], 0.04, F(GELB), S.stoff);
  // the steel rack on the west wall: tyres above, labelled bins, batteries and canisters
  { for (const x of [-79.55, -78.95]) for (const z of [48.4, 50.4, 52.4]) f.k(x - 0.028, x + 0.028, 0, B + 2.3, z - 0.028, z + 0.028, F(PETROL), S.metall, 'u', 0.006);
    for (const y of [0.18, 0.82, 1.46, 2.1]) { f.k(-79.56, -78.93, B + y - 0.04, B + y, 48.4, 52.4, F(PETROL), S.metall, '', 0.006); f.k(-78.93, -78.92, B + y - 0.055, B + y - 0.015, 48.4, 52.4, F('#e8a838'), S.lack, 'l'); }
    for (let i = 0; i < 5; i++) { const z = 48.75 + i * 0.76; f.k(-79.45, -79.0, B + 0.18, B + 0.52, z - 0.26, z + 0.26, F(i % 2 ? '#2a3a4a' : EISEN), S.lack, 'u', 0.03); for (const v of [-0.12, 0.12]) f.zyl(-79.2, z + v, B + 0.52, B + 0.57, 0.035, 0.035, 7, F(v < 0 ? ROT : CHROM), S.metall); }
    for (let i = 0; i < 6; i++) { const z = 48.72 + i * 0.66; f.k(-79.45, -78.97, B + 0.82, B + 1.1 + (i % 3) * 0.05, z - 0.26, z + 0.26, F(['#b8622a', '#55766c', '#c8a030'][i % 3]), S.lack, 'u', 0.035); f.in(-78.966, B + 0.96, z, O, () => T('wk_s' + [0, 1, 2, 3, 17, 18][i], 0, 0, 0.002, 0.34, 0.1)); }
    for (let i = 0; i < 4; i++) f.in(-79.2, B + 1.46, 48.8 + i * 1.02, 0, () => { if (i % 2) kanne(f, 0, 0, 0, i === 1 ? ROT : GELB); else { f.k(-0.18, 0.18, 0, 0.42, -0.3, 0.3, F(i ? '#2f6a58' : ROT), S.lack, 'u', 0.07); f.zyl(0, -0.17, 0.42, 0.5, 0.045, 0.045, 8, F(EISEN), S.metall); } });
    for (let i = 0; i < 5; i++) f.mit(f.m.clone().identity().makeRotationX(O).setPosition(-79.22, B + 2.44, 48.8 + i * 0.78), () => { f.zyl(0, 0, -0.11, 0.11, 0.34, 0.34, 14, F(i % 2 ? '#2a2630' : GUMMI), S.stoff, 'ou'); f.zyl(0, 0, -0.115, 0.115, 0.18, 0.18, 10, F('#6a6e7a'), S.metall, 'ou'); }); }
  for (const [x, z, n, r] of REIFEN) for (let i = 0; i < n; i++) reifen(f, x + (i % 2) * 0.03, B + i * 0.23, z - (i % 3) * 0.02, r, i + n);
  // a car door and a bumper wait against the rack
  f.in(-78.8, B, 48.0, O - 0.12, () => { f.k(-0.55, 0.55, 0.02, 0.62, -0.02, 0.05, F('#2f8f9a'), S.lack, '', 0.08); f.k(-0.42, 0.26, 0.64, 1.0, 0, 0.025, F('#9fd0e8'), S.glas); for (const [a, b] of [[[-0.5, 0.62], [-0.4, 1.04]], [[-0.4, 1.04], [0.3, 1.04]], [[0.3, 1.04], [0.53, 0.62]]]) f.stab([...a, 0.01], [...b, 0.01], 0.05, F('#2f8f9a'), S.lack); f.k(0.22, 0.38, 0.45, 0.5, 0.05, 0.08, F(CHROM), S.metall); });
  f.stab([-77.9, B + 0.08, 49.0], [-76.7, B + 0.08, 50.1], 0.12, F(CHROM), S.metall);
  // oil cans and the drum by the bench
  for (const [x, z, c] of [[-71.75, 42.7, GELB], [-71.4, 42.55, '#2f9a9c'], [-71.7, 42.2, ROT]]) kanne(f, x, B, z, c); f.zyl(-70.85, 42.55, B, B + 0.85, 0.3, 0.3, 14, F('#2f5f9a'), S.lack, 'o'); for (const y of [0.25, 0.58]) f.zyl(-70.85, 42.55, B + y, B + y + 0.05, 0.32, 0.32, 14, F('#1f4068'), S.lack, ''); f.k(-71.0, -70.7, B + 0.85, B + 0.89, 42.4, 42.7, F('#d8b84a'), S.stoff, 'u', 0.012);
}
// north end: the motorbike's corner, the job board, and the corner where Patch was built
function nord(f, T) {
  // the stand under the motorbike, its front wheel off, tools on a cloth
  { const [x, z] = KRAD; f.k(x - 0.45, x + 0.45, B, B + 0.06, z - 0.3, z + 0.3, F(EISEN), S.metall, 'u', 0.01); f.k(x - 0.3, x + 0.3, B + 0.06, B + 0.3, z - 0.14, z + 0.14, F(GELB), S.lack, 'u', 0.03);
    f.k(x - 0.9, x - 0.2, B + 0.012, B + 0.022, z + 0.42, z + 0.92, F('#8a3a30'), S.stoff, 'u'); for (let i = 0; i < 6; i++) { const u = x - 0.82 + i * 0.1; f.stab([u, B + 0.04, z + 0.52], [u + 0.02, B + 0.04, z + 0.82 - i * 0.025], 0.028, F(CHROM), S.metall); } }
  T('wk_jobs', -74.35, B + 1.75, 37.415, 1.1, 0.825); for (let i = 0; i < 7; i++) { const x = -74.75 + i * 0.13; f.stab([x, B + 1.24, 37.4], [x, B + 1.24, 37.47], 0.015, F(CHROM), S.metall); f.k(x - 0.02, x + 0.02, B + 1.1, B + 1.23, 37.455, 37.47, F([ROT, GELB, CREME, '#2f9a9c'][i % 4]), S.lack); }
  f.zyl(-73.4, 37.9, B + 0.5, B + 0.55, 0.26, 0.26, 12, F(HOLZ), S.holz, 'ou'); for (let i = 0; i < 3; i++) f.stab([-73.4 + Math.cos(i * 2.09) * 0.2, B, 37.9 + Math.sin(i * 2.09) * 0.2], [-73.4, B + 0.5, 37.9], 0.04, F(EISEN), S.metall);
  // Patch's corner: the little bench, drawings on the wall, small robots that did not make it, a warm light still on
  f.k(-72.6, -70.45, B + 0.72, B + 0.8, 37.45, 38.3, F('#5a6a88'), S.lack, '', 0.02); for (const x of [-72.55, -70.5]) f.k(x - 0.04, x + 0.04, B, B + 0.72, 37.5, 38.2, F(EISEN), S.metall, 'u');
  for (const [x, y, w, h, c, a] of [[-73.8, 2.55, 0.7, 0.5, '#1f4a9a', -0.04], [-72.6, 1.9, 1.0, 0.75, '#1f4a9a', 0.03], [-71.6, 2.3, 0.6, 0.45, CREME, 0.05]]) { f.in(x, B + y, 37.415, 0, () => f.mit(f.m.clone().identity().makeRotationZ(a), () => { f.k(-w / 2, w / 2, -h / 2, h / 2, 0, 0.01, F(c), S.stoff, 'h'); const L = c === CREME ? '#2f6ac8' : '#a8f0ff'; for (const s of [-1, 1]) { f.stab([0, 0.02, 0.015], [s * w * 0.32, h * 0.22, 0.015], 0.012, F(L), S.stoff); f.kugel(s * w * 0.34, h * 0.24, 0.012, h * 0.1, 8, F(L), S.stoff, 1); f.stab([s * w * 0.1, -h * 0.1, 0.015], [s * w * 0.18, -h * 0.36, 0.015], 0.012, F(L), S.stoff); } f.kugel(0, 0, 0.01, h * 0.17, 9, F(L), S.stoff); })); }
  const robo = (x, z, a, c, licht) => f.in(x, B + 0.8, z, a, () => { f.k(-0.16, 0.16, 0.14, 0.42, -0.12, 0.12, F(c), S.lack, '', 0.05); f.k(-0.13, 0.13, 0.45, 0.66, -0.11, 0.11, F(CREME), S.lack, '', 0.05); f.kugel(0, 0.56, 0.11, 0.045, 8, F(licht || EISEN), licht ? S.leucht : S.lack); for (const s of [-1, 1]) { f.stab([s * 0.16, 0.36, 0], [s * 0.28, 0.16, 0.06], 0.05, F('#8f9aa8'), S.metall); f.stab([s * 0.08, 0.14, 0], [s * 0.09, 0, 0.02], 0.06, F('#8f9aa8'), S.metall); } f.stab([0.06, 0.66, 0], [0.1, 0.85, 0], 0.02, F(EISEN), S.metall); });
  robo(-72.1, 37.85, 0.3, '#ff6a4a', null); robo(-71.4, 37.8, -0.2, GELB, null); robo(-70.95, 38.0, -0.5, '#2fc8c0', '#42e8da');
  f.stab([-70.6, B + 0.8, 38.2], [-70.75, B + 1.45, 38.1], 0.04, F(EISEN), S.metall); f.zyl(-70.75, 38.1, B + 1.38, B + 1.58, 0.18, 0.06, 10, F(GELB), S.lack, ''); f.kugel(-70.75, B + 1.39, 38.1, 0.065, 8, F('#ffe2a8'), S.leucht);
}
function decke(f) {
  for (const [x, z] of WERK_LAMPEN) { f.stab([x, 5.1, z], [x, 3.75, z], 0.02, F(EISEN), S.metall); f.zyl(x, z, 3.45, 3.78, 0.36, 0.08, 14, F('#2f6a58'), S.lack, 'o'); f.zyl(x, z, 3.43, 3.47, 0.28, 0.28, 14, F('#ffe6b0'), S.leucht, 'ou'); }
  // an air duct along the west wall, conduits, a cable reel hanging over the lift
  for (let z = 37.5; z < 52.4; z += 1.5) { f.stab([-78.9, 4.75, z], [-78.9, 4.75, z + 1.42], 0.42, F('#8a929c'), S.metall); f.stab([-78.9, 4.75, z + 1.4], [-78.9, 4.75, z + 1.5], 0.47, F('#6a707c'), S.metall); }
  for (const [x, c] of [[-71.3, EISEN], [-71.15, '#c4622a']]) f.stab([x, 4.95, 37.45], [x, 4.95, 52.55], 0.05, F(c), S.metall);
  scheibe(f, -75.7, 4.3, 44.6, 0.2, 0.1, GELB, S.lack); f.stab([-75.7, 5.1, 44.6], [-75.7, 4.45, 44.6], 0.03, F(EISEN), S.metall); f.stab([-75.7, 4.1, 44.6], [-75.6, 2.7, 44.6], 0.018, F('#d86a1f'), S.stoff); f.zyl(-75.6, 44.6, 2.5, 2.72, 0.07, 0.04, 8, F(GELB), S.lack); f.kugel(-75.6, 2.48, 44.6, 0.05, 8, F('#ffe6b0'), S.leucht);
}

// ---- the vehicles: the painted models of the street (fahrzeuge.js), under the room's own light. Full detail only close by and
// on the two upper graphics levels (22k triangles against 3k), nothing beyond the street's corner.
const NAH = { hoch: 12, mittel: 8, niedrig: 0, kartoffel: 0 };
function fahrzeuge() {
  const g = new THREE.Group(); g.name = 'werkstatt_fahrzeuge';
  nachMenue.then(ladeFahrzeuge).then((netze) => {
    const imRaum = (farbe) => {
      const m = fahrzeugStoff({ schmutz: 0.6 }), davor = m.onBeforeCompile; m.userData.lack.value.set(farbe); raumStoff(m); const raum = m.onBeforeCompile;
      m.onBeforeCompile = (sh, r) => { davor(sh, r); raum(sh, r); }; m.customProgramCacheKey = () => 'werkfahrzeug'; return m;
    };
    const setze = (typ, stoff, x, y, z, a, ohne = []) => {
      const lod = new THREE.LOD(), p = FAHRZEUGE[typ];
      for (const [s, ab] of [[0, 0], [1, NAH.hoch]]) {
        const w = new THREE.Group(), teil = (n) => { const q = new THREE.Mesh(netze[n], stoff); q.receiveShadow = true; w.add(q); return q; };
        teil(typ + '_' + s); p.rad.forEach((r, i) => { if (ohne.includes(i)) return; const q = teil(typ + '_rad_' + s); q.position.set(...r); if (r[2] < 0) q.rotation.y = PI; });
        lod.addLevel(w, ab);
      }
      lod.addLevel(new THREE.Object3D(), 55); jedesBild(() => { lod.levels[1].distance = NAH[STUFE.jetzt] ?? NAH.hoch; }); lod.position.set(x, y, z); lod.rotation.y = a; g.add(lod); return lod;
    };
    const auto = imRaum('#ffd27a'), krad = imRaum('#2f8f9a');
    setze('limousine', auto, AUTO[0], B + HOCH, AUTO[1], O, [3]);                       // the west front wheel is off …
    const los = new THREE.Mesh(netze.limousine_rad_0, auto); los.position.set(-75.35, B + 0.14, 43.7); los.rotation.set(-O, 0, 0.4); g.add(los);   // … and lies beside the car
    setze('motorrad', krad, KRAD[0], B + 0.22, KRAD[1], 0.12, [1]);                      // on its stand, front wheel out
    const vorn = new THREE.Mesh(netze.motorrad_rad_0, krad); vorn.position.set(-76.75, B + 0.31, 39.05); vorn.rotation.set(-0.22, 0.5, 0); g.add(vorn);
  }).catch((e) => console.warn('werkstatt: fahrzeuge', e));
  return g;
}

// T: the list of painted boards of the workshop (stadt_werkstatt.js makes one mesh of them). Returns the vehicles.
export function werkInnen(f, T) {
  const tafel = (name, x, y, z, b, h) => T.push({ name, m: f.m.clone(), x, y, z, b, h });
  hebebuehne(f); arbeit(f); werkzeugwagen(f, tafel); werkbank(f, tafel); schubladen(f, tafel); lager(f, tafel); nord(f, tafel); decke(f);
  return typeof document === 'undefined' ? [] : [fahrzeuge()];
}
