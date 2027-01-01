// Brick & Bean and the bodega inside, in the quality of Nora's kiosk (Justin, 31.12.: every interior like that).
// Three meshes per room: the furniture stays in the house's own cell (all levels), the small goods and their labels are
// drawn only on hoch and mittel, and the weak levels get a few coloured blocks in their place (brooklynferne.js `nur`).
// Data: stadt_brooklyn_raeume.js. Light: raumlicht.js.
import { S, F, lcg } from './brooklynform.js';
import { eul } from './brooklynriss.js';
import { DING } from './brooklynauslage.js';
import { cafe as grundriss } from './brooklynplan.js';
import { TAFELN, satz, grund, kreis, eck } from './stadt_ga_tafeln.js';
import { fach, ware, tafel } from './warenbild.js';
import { katze, obst } from './stadt_kiosk_innen.js';
import { BODEN_B, DECKE_B, CAFE_R as R, SCHRAEG, SCHRAEG_A, HAUS_CAFE, HAUS_BODEGA, MOEBEL_B, LAMPEN_CAFE, LAMPEN_BODEGA } from './stadt_brooklyn_raeume.js';

const WARE = ['#c8402e', '#e0a02a', '#2f8f7a', '#3a6ab0', '#b04a8a', '#e8d8b0', '#6a8a3a', '#d8663a'];
const PI = Math.PI, HAND = '"Comic Sans MS", "Segoe Print", "Barlow Condensed", cursive';
const HOLZ = '#4a2a1c', HOLZ2 = '#6a3a24', CREME = '#f4e8c8', MESSING = '#d8a04a', EISEN = '#23262b', KUPFER = '#c06a3a', PETROL = '#1f5a58';

// ---- the painted things on the walls
const tafelbild = (w, h, c, zeilen, rand, bild) => [w, h, (x) => { grund(x, w, h, c, rand); if (bild) bild(x, w, h); zeilen.forEach(([t, y, gr, farbe = '#f4ecd8']) => satz(x, t, w, h, { y, gr, c: farbe, f: HAND, dick: 700 })); }];
const bohne = (x, a, b, s) => { x.save(); x.translate(a, b); x.rotate(-0.6); kreis(x, 0, 0, s, '#5a2e18'); x.strokeStyle = '#d8a870'; x.lineWidth = s * 0.16; x.beginPath(); x.moveTo(0, -s * 0.85); x.quadraticCurveTo(s * 0.4, 0, 0, s * 0.85); x.stroke(); x.restore(); };
Object.assign(TAFELN, {
  c_menu1: tafelbild(384, 256, '#1f2a28', [['COFFEE', 30, 38, '#ffd27a'], ['Espresso ...... 4', 78, 28], ['Flat White ... 6', 116, 28], ['Filter ......... 3', 154, 28], ['Cold Brew ... 7', 192, 28], ['oat milk, no fee', 232, 22, '#b8e08a']], '#b8864a'),
  c_menu2: tafelbild(384, 256, '#1f2a28', [['FROM THE CASE', 30, 34, '#ff9ac0'], ['Croissant .... 5', 78, 28], ['Donut ......... 6', 116, 28], ['Sandwich ... 12', 154, 28], ['Banana bread 5', 192, 28], ['baked at 5 am', 232, 22, '#8fd8ff']], '#b8864a'),
  c_name: tafelbild(512, 192, '#7a2a20', [['BRICK & BEAN', 78, 68, '#fff0d2'], ['roasted in this room', 146, 34, '#ffd27a']], '#fff0d2', (x) => { bohne(x, 34, 96, 20); bohne(x, 478, 96, 20); }),
  c_tuete_a: tafelbild(96, 128, '#c89a64', [['B&B', 30, 30, '#3a1c14'], ['HOUSE', 98, 22, '#3a1c14']], '#3a1c14', (x) => bohne(x, 48, 64, 15)),
  c_tuete_b: tafelbild(96, 128, '#2f6a58', [['B&B', 30, 30], ['NIGHT', 98, 22]], '#f4ecd8', (x) => bohne(x, 48, 64, 15)),
  c_tuete_c: tafelbild(96, 128, '#b0402a', [['B&B', 30, 30], ['DECAF', 98, 22]], '#f4ecd8', (x) => bohne(x, 48, 64, 15)),
  c_woche: tafelbild(256, 128, '#f4e8c8', [['BEAN OF THE WEEK', 34, 25, '#7a2a20'], ['Huila, washed', 72, 30, '#3a2030'], ['plum · cocoa', 104, 22, '#3a2030']], '#7a2a20'),
  c_zeitung: [128, 160, (x, w, h) => { grund(x, w, h, '#ece4d0'); satz(x, 'DAILY PULSE', w, h, { y: 14, c: '#2a2438', gr: 17, f: 'Georgia, serif' }); x.fillStyle = '#2a2438'; x.fillRect(8, 26, w - 16, 2); satz(x, 'SEVEN SECONDS', w, h, { y: 44, c: '#2a2438', gr: 17, dick: 900 }); x.fillStyle = '#9a90a0'; x.fillRect(8, 58, 66, 44); for (let i = 0; i < 20; i++) x.fillRect(i < 8 ? 80 : i < 14 ? 8 : 68, 60 + (i < 8 ? i : (i - 8) % 6 + 6) * 7.4, i < 8 ? 40 : 52, 3); }],
  c_bild_stadt: [192, 144, (x, w, h) => { grund(x, w, h, '#ffb86a', '#2a1c18'); x.fillStyle = '#5a3a6a'; for (let i = 0; i < 9; i++) x.fillRect(10 + i * 20, 60 + (i * 37 % 40), 18, 74 - (i * 37 % 40)); kreis(x, 140, 44, 18, '#fff0c0'); x.strokeStyle = '#2a1c24'; x.lineWidth = 3; for (const a of [60, 96]) { x.beginPath(); x.moveTo(8, 96); x.quadraticCurveTo(a, 130, 184, 96); x.stroke(); } }],
  c_bild_tasse: [144, 192, (x, w, h) => { grund(x, w, h, '#2f6a58', '#2a1c18'); eck(x, '#f4ecd8', [34, 92], [104, 92], [94, 148], [44, 148]); x.strokeStyle = '#f4ecd8'; x.lineWidth = 9; x.beginPath(); x.arc(106, 114, 16, -1.4, 1.4); x.stroke(); x.lineWidth = 5; for (const a of [52, 70, 88]) { x.beginPath(); x.moveTo(a, 80); x.bezierCurveTo(a - 14, 64, a + 14, 52, a, 30); x.stroke(); } satz(x, 'slow down', w, h, { y: 170, c: '#f4ecd8', gr: 22, f: HAND }); }],
  c_lesen: tafelbild(192, 128, '#f4eeda', [['BOOK SWAP', 30, 30, '#7a2a20'], ['take one,', 68, 24, '#2a2438'], ['leave one', 100, 24, '#2a2438']], '#7a2a20'),
  b_deli: tafelbild(512, 144, '#14605a', [['DELI · SANDWICHES', 62, 52, '#fff0d2'], ['made while you wait', 114, 28, '#ffd27a']], '#fff0d2'),
  b_preise: tafelbild(256, 288, '#1f2a28', [['TODAY', 28, 34, '#ffd27a'], ['Bodega roll  8', 78, 28], ['Pastrami   14', 118, 28], ['Egg & cheese 7', 158, 28], ['Coffee        3', 198, 28], ['pay the cat', 250, 24, '#ff9ac0']], '#b8864a'),
  b_kaffee: tafelbild(256, 96, '#7a2a20', [['HOT COFFEE 3', 36, 34], ['pour it yourself', 72, 22, '#ffd27a']], '#fff0d2'),
  b_lotto: tafelbild(192, 224, '#ffd23e', [['LOTTO', 40, 48, '#7a2a20'], ['7 SECONDS', 168, 28, '#2a2438'], ['jackpot', 200, 24, '#2a2438']], '#7a2a20', (x) => { kreis(x, 96, 106, 40, '#e0452f'); satz(x, '7', 192, 224, { y: 108, c: '#fff', gr: 58 }); }),
  b_atm: tafelbild(192, 96, '#16305a', [['ATM INSIDE', 34, 30], ['cash · no fee*', 70, 20, '#8fd8ff']], '#8fd8ff'),
  b_obst: tafelbild(192, 80, '#f4e8c8', [['apples · oranges', 26, 20, '#3a2030'], ['4 for 5', 56, 28, '#a8283a']], '#a8a078'),
  b_kalt: tafelbild(512, 80, '#16305a', [['COLD DRINKS · MILK · ICE', 40, 38, '#bff4ff']], '#8fd8ff'),
  b_katze: tafelbild(192, 96, '#fbf7ea', [['do not wake', 30, 26, '#2a2438'], ['MANAGER', 66, 30, '#a8283a']], '#a8a0b8'),
});

// ---- shared pieces
const lampe = (f, [x, y, z], c, R = 0.24) => { f.stab([x, DECKE_B, z], [x, y + 0.26, z], 0.02, F(EISEN), S.metall); f.zyl(x, z, y, y + 0.28, R, 0.06, 10, F(c), S.lack, 'o'); f.zyl(x, z, y - 0.015, y + 0.015, R * 0.82, R * 0.82, 10, F('#ffe6b0'), S.leucht, 'ou'); f.kugel(x, y - 0.03, z, 0.07, 8, F('#fff2d0'), S.leucht); };
// a framed or pinned picture on a wall: a turns it (0 faces +z, PI/2 faces +x)
const haengt = (f, T, name, x, y, z, a, b, h) => f.in(x, y, z, a, () => { f.k(-b / 2 - 0.03, b / 2 + 0.03, -h / 2 - 0.03, h / 2 + 0.03, -0.03, 0, F(HOLZ), S.holz, 'h', 0.008); tafel(T, f, name, 0, 0, 0.006, b, h); });
// the same place in all three meshes of a room
const alle = (f, fein, grob) => (x, y, z, a, fn) => f.in(x, y, z, a, () => fein.in(x, y, z, a, () => grob.in(x, y, z, a, fn)));
// one run of shelving, front at z 0, goods going back: boards always, goods on fine levels, blocks on weak ones
function regal(f, fein, grob, T, x0, x1, hoch, sorten, r, c = HOLZ2) {
  for (const x of [x0 + 0.02, x1 - 0.02]) f.k(x - 0.025, x + 0.025, 0, hoch, -0.3, 0.02, F(c), S.holz, 'u', 0.006);
  f.k(x0, x1, 0, hoch, -0.33, -0.3, F('#3a2418'), S.holz, 'uh');
  sorten.forEach((ids, j) => { const y = 0.14 + j * 0.44; f.k(x0, x1, y - 0.035, y, -0.3, 0.015, F(c), S.holz, 'h', 0.005); f.k(x0, x1, y - 0.05, y - 0.01, 0.008, 0.018, F(CREME), S.lack, 'h'); if (!ids) return;
    fach(fein, T, x0 + 0.05, x1 - 0.05, y, ids, r, { tief: 0.22, leer: 0.06 });
    for (let x = x0 + 0.06; x < x1 - 0.3; x += 0.36) grob.k(x, x + 0.3, y, y + 0.16 + r() * 0.16, -0.22, -0.02, F(WARE[r() * WARE.length | 0], 0.9), S.stoff, 'uh'); });
}
function kiste(f, x, y, z, a) { f.in(x, y, z, a, () => { f.k(-0.3, 0.3, 0, 0.36, -0.22, 0.22, F('#a8743f'), S.holz, 'u', 0.02); for (const h of [0.08, 0.22]) f.k(-0.31, 0.31, h, h + 0.04, 0.22, 0.232, F('#7a4a28'), S.holz, 'h'); }); }

// ---- Brick & Bean
const stuhl = (f, x, z, a) => f.in(x, 0, z, a, () => {   // bentwood, its back to -z
  const c = F('#5a2a1c'); f.zyl(0, 0, 0.43, 0.47, 0.2, 0.2, 12, F('#b5402a'), S.stoff, 'ou'); for (const u of [-0.14, 0.14]) for (const v of [-0.14, 0.14]) f.stab([u, 0, v], [u * 0.8, 0.44, v * 0.8], 0.03, c, S.holz);
  for (const u of [-0.15, 0.15]) f.stab([u, 0.45, -0.15], [u, 0.86, -0.2], 0.032, c, S.holz); for (let i = 0; i < 6; i++) { const P = (k) => [-0.15 + k * 0.05, 0.86 + Math.sin(k / 6 * PI) * 0.09, -0.2]; f.stab(P(i), P(i + 1), 0.032, c, S.holz); } f.stab([-0.15, 0.68, -0.18], [0.15, 0.68, -0.18], 0.022, c, S.holz); });
const tasse = (f, x, y, z, a = 0) => f.in(x, y, z, a, () => { f.zyl(0, 0, 0, 0.008, 0.08, 0.085, 10, F('#f6f0e0'), S.lack, 'o'); f.zyl(0, 0, 0.008, 0.085, 0.032, 0.044, 10, F('#f6f0e0'), S.lack, ''); f.zyl(0, 0, 0.07, 0.076, 0.039, 0.039, 10, F('#6a3a1c'), S.lack, 'o'); for (const [a0, b0, a1, b1] of [[0.04, 0.068, 0.07, 0.062], [0.07, 0.062, 0.068, 0.032], [0.068, 0.032, 0.036, 0.028]]) f.stab([a0, b0, 0], [a1, b1, 0], 0.012, F('#f6f0e0'), S.lack); });
const tuete = (f, fein, T, x, y, z, a, art) => { f.in(x, y, z, a, () => f.k(-0.085, 0.085, 0, 0.24, -0.08, 0, F({ a: '#c89a64', b: '#2f6a58', c: '#b0402a' }[art], 0.85), S.stoff, 'u', 0.02)); fein.in(x, y, z, a, () => { tafel(T, fein, `c_tuete_${art}`, 0, 0.115, 0.003, 0.145, 0.19); fein.k(-0.07, 0.07, 0.235, 0.265, -0.055, -0.035, F('#d8b27a'), S.stoff, '', 0.006); }); };
const bohnenglas = (f, x, y, z, r) => { f.zyl(x, z, y, y + 0.24, 0.085, 0.085, 10, F(['#4a2414', '#6a3418', '#3a1c12'][r() * 3 | 0]), S.holz, 'o'); f.zyl(x, z, y + 0.24, y + 0.3, 0.09, 0.09, 10, F('#a8c8cc'), S.glas, ''); f.zyl(x, z, y + 0.3, y + 0.33, 0.095, 0.08, 10, F(HOLZ), S.holz); };

function cafe(f, fein, grob, T, schilder) {
  const M = MOEBEL_B.cafe, r = lcg(4107), H = DECKE_B, drei = alle(f, fein, grob);
  // ---- ceiling and walls
  for (const z of [-3.5, -7.1, -10.7]) f.k(0.4, R, H - 0.2, H, z - 0.11, z + 0.11, F(HOLZ2), S.holz, 'o', 0.025);
  for (const x of [0.75, R - 0.4]) f.stab([x, H - 0.3, -0.5], [x, H - 0.3, -13.5], 0.09, F('#8a8c96'), S.metall);
  for (const [x0, x1, z] of [[0.4, 0.46, -0.4], [R - 0.06, R, -11.0]]) { f.k(x0, x1, 1.15, 1.22, -13.6, z, F(HOLZ), S.holz, '', 0.012); f.k(x0, x1, 0, 0.1, -13.6, z, F(HOLZ), S.holz, 'u', 0.012); }
  for (const [x, y, z, , k] of LAMPEN_CAFE) lampe(f, [x, y, z], k > 1.6 ? '#b0402a' : y > 2.5 ? PETROL : '#d9a21f', y > 2.5 ? 0.2 : 0.26);
  // ---- the counter: slatted front, stone top, the machine, grinder, cake case, till
  const [t0, t1, z0, z1, th] = M.theke;
  f.k(t0, t1, 0, th - 0.07, z0, z1, F(PETROL), S.lack, 'u', 0.02); for (let x = t0 + 0.07; x < t1 - 0.05; x += 0.16) f.k(x, x + 0.09, 0.1, th - 0.14, z1, z1 + 0.025, F(HOLZ2), S.holz, 'h', 0.008);
  f.k(t0 - 0.08, t1 + 0.08, th - 0.07, th, z0 - 0.08, z1 + 0.1, F('#e6dccb'), S.stein, '', 0.02); f.stab([t0, 0.16, z1 + 0.14], [t1, 0.16, z1 + 0.14], 0.045, F(MESSING), S.metall);
  haengt(f, schilder, 'c_woche', 2.55, 0.56, z1 + 0.06, 0, 0.8, 0.4);
  f.in(1.75, th, -9.05, 0, () => {   // the espresso machine, copper, facing the barista
    f.k(-0.5, 0.5, 0.1, 0.52, -0.2, 0.22, F(KUPFER), S.metall, '', 0.08); f.k(-0.5, 0.5, 0, 0.1, -0.25, 0.22, F(EISEN), S.metall, 'u', 0.02); for (const x of [-0.42, 0.42]) f.k(x - 0.05, x + 0.05, 0.02, 0.12, -0.24, 0.2, F(KUPFER), S.metall);
    for (const x of [-0.24, 0.18]) { f.zyl(x, -0.23, 0.22, 0.3, 0.07, 0.07, 10, F('#c9d0da'), S.metall); f.stab([x, 0.24, -0.25], [x - 0.04, 0.2, -0.46], 0.03, F(EISEN), S.lack); }
    f.k(-0.46, 0.46, 0.52, 0.545, -0.17, 0.19, F('#c9d0da'), S.metall); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) f.zyl(-0.35 + i * 0.14, -0.06 + j * 0.15, 0.545, 0.61 + (i % 2) * 0.05 * j, 0.042, 0.052, 8, F(j ? '#f6f0e0' : '#e0a02a'), S.lack);
    f.k(-0.22, 0.22, 0.2, 0.44, 0.22, 0.232, F(MESSING), S.metall, 'h'); for (let i = 0; i < 3; i++) f.kugel(-0.12 + i * 0.12, 0.32, 0.24, 0.035, 8, F(i === 1 ? '#f6f0e0' : '#b0222e'), S.lack); });
  f.in(2.72, th, -9.0, 0.15, () => { f.k(-0.12, 0.12, 0, 0.34, -0.14, 0.14, F('#b0222e'), S.lack, 'u', 0.04); f.zyl(0, 0, 0.34, 0.38, 0.06, 0.06, 10, F(EISEN), S.metall); f.zyl(0, 0, 0.38, 0.56, 0.05, 0.13, 10, F('#5a2e18'), S.holz, ''); f.zyl(0, 0, 0.56, 0.6, 0.135, 0.11, 10, F(EISEN), S.lack); f.k(-0.05, 0.05, 0.04, 0.14, 0.14, 0.19, F(EISEN), S.metall, 'h'); });
  f.in(3.42, th, -8.92, 0, () => {   // the cake case: open to the customer, brass posts, two tiers
    f.k(-0.38, 0.38, 0, 0.05, -0.24, 0.24, F(HOLZ), S.holz, 'u'); for (const x of [-0.37, 0.37]) for (const z of [-0.23, 0.23]) f.stab([x, 0.05, z], [x, 0.5, z], 0.022, F(MESSING), S.metall); f.k(-0.39, 0.39, 0.5, 0.525, -0.25, 0.25, F('#cfe8ea'), S.glas); f.k(-0.36, 0.36, 0.26, 0.275, -0.21, 0.21, F('#cfe8ea'), S.glas); f.kugel(0, 0.55, 0, 0.03, 8, F(MESSING), S.metall);
    for (let i = 0; i < 3; i++) { f.zyl(-0.23 + i * 0.23, 0.02, 0.05, 0.065, 0.1, 0.1, 10, F('#f6f0e0'), S.lack, 'o'); }
  });
  for (let i = 0; i < 3; i++) { fein.in(3.19 + i * 0.23, th + 0.065, -8.9, i * 0.7, () => ware(fein, T, 'donut')); fein.in(3.2 + i * 0.23, th + 0.277, -8.92, i * 1.3, () => DING.croissant(fein, S.stoff)); grob.k(3.12 + i * 0.23, 3.26 + i * 0.23, th + 0.065, th + 0.12, -8.99, -8.85, F('#c8802a'), S.stoff, 'u'); }
  f.in(4.0, th, -9.0, -0.25, () => { f.k(-0.15, 0.15, 0, 0.07, -0.14, 0.14, F(EISEN), S.lack, 'u', 0.015); f.k(-0.14, 0.14, 0.1, 0.34, -0.03, 0, F(EISEN), S.lack, '', 0.012); f.k(-0.12, 0.12, 0.12, 0.32, 0, 0.004, F('#7fe0d8'), S.leucht, 'h'); f.stab([0, 0.05, -0.02], [0, 0.12, -0.02], 0.04, F(EISEN), S.lack); });
  f.zyl(1.05, -8.75, th, th + 0.17, 0.07, 0.07, 10, F('#a8c8cc'), S.glas, ''); for (let i = 0; i < 5; i++) f.k(1.0 + (i % 3) * 0.035, 1.07 + (i % 3) * 0.035, th + 0.005 + i * 0.012, th + 0.018 + i * 0.012, -8.78, -8.72, F(i % 2 ? '#8ac07a' : MESSING), S.stoff);
  // ---- the back bar: cupboards, beans in jars and bags, cups; the menu boards above
  const [b0, b1, , bz] = M.rueck;
  f.k(b0, b1, 0, 0.92, -13.6, bz, F(HOLZ2), S.holz, 'u', 0.02); f.k(b0, b1 + 0.05, 0.92, 0.98, -13.6, bz + 0.05, F('#e6dccb'), S.stein, '', 0.015); for (let x = b0 + 0.1; x < b1 - 0.5; x += 0.72) { f.k(x, x + 0.62, 0.1, 0.82, bz, bz + 0.018, F(PETROL), S.lack, 'h', 0.012); f.kugel(x + 0.54, 0.5, bz + 0.035, 0.022, 7, F(MESSING), S.metall); }
  for (const y of [1.5, 1.98]) { f.k(b0, b1, y - 0.04, y, -13.6, -13.32, F(HOLZ), S.holz, 'h', 0.008); f.k(b0 + 0.1, b1 - 0.1, y - 0.065, y - 0.045, -13.4, -13.34, F('#ffd08a'), S.leucht, 'o'); }
  for (let i = 0; i < 9; i++) bohnenglas(f, 0.68 + i * 0.22, 0.98, -13.35, r);
  for (let i = 0; i < 17; i++) { const x = 0.62 + i * 0.238, art = 'aabbcc'[(i / 2 | 0) % 6]; if (i % 6 !== 5) tuete(f, fein, T, x, 1.5, -13.36, (r() - 0.5) * 0.25, art); }
  for (let i = 0; i < 20; i++) { const x = 0.62 + i * 0.2; if (i % 7 === 6) continue; fein.zyl(x, -13.46, 1.98, 2.08 + (i % 3) * 0.02, 0.05, 0.062, 8, F(['#f6f0e0', '#e0a02a', '#2f6a58', '#b0402a'][(i / 3 | 0) % 4]), S.lack); grob.k(x - 0.05, x + 0.05, 1.98, 2.08, -13.5, -13.42, F('#f6f0e0'), S.lack, 'uh'); }
  f.in(3.3, 0.98, -13.3, 0, () => { f.k(-0.22, 0.22, 0, 0.06, -0.2, 0.2, F(EISEN), S.metall, 'u'); for (const x of [-0.11, 0.11]) { f.zyl(x, 0, 0.06, 0.24, 0.085, 0.085, 10, F('#a8c8cc'), S.glas, ''); f.zyl(x, 0, 0.06, 0.16, 0.078, 0.078, 10, F('#4a2010'), S.lack, 'o'); f.zyl(x, 0, 0.24, 0.28, 0.07, 0.05, 10, F(EISEN), S.lack); } });
  f.zyl(4.2, -13.3, 0.98, 1.3, 0.14, 0.14, 12, F(KUPFER), S.metall); f.stab([4.2, 1.3, -13.3], [4.2, 1.4, -13.18], 0.025, F('#c9d0da'), S.metall);
  haengt(f, schilder, 'c_menu1', 1.45, 2.78, -13.56, 0, 1.5, 1.0); haengt(f, schilder, 'c_menu2', 3.35, 2.78, -13.56, 0, 1.5, 1.0);
  // ---- what one sees from the door: the roaster in copper, its pipe, the sacks
  const [o0, o1] = M.roester, om = (o0 + o1) / 2;
  f.k(o0 + 0.2, o1 - 0.3, 0, 0.16, -12.9, -11.9, F(EISEN), S.metall, 'u', 0.03); for (const x of [om - 0.6, om + 0.4]) for (const z of [-12.75, -12.05]) f.stab([x, 0.1, z], [x, 0.8, z], 0.09, F(EISEN), S.metall);
  f.mit(eul(om - 0.1, 1.15, -12.4, 0, PI / 2), () => { f.zyl(0, 0, -0.5, 0.5, 0.52, 0.52, 18, F(KUPFER), S.metall); for (const y of [-0.5, -0.18, 0.18, 0.46]) f.zyl(0, 0, y, y + 0.05, 0.545, 0.545, 18, F(MESSING), S.metall); f.zyl(0, 0, 0.5, 0.56, 0.36, 0.36, 16, F(EISEN), S.metall); f.zyl(0, 0, 0.56, 0.6, 0.11, 0.11, 12, F('#ff9a3a'), S.leucht); });
  f.stab([om - 0.1, 1.15, -11.8], [om + 0.28, 1.15, -11.72], 0.05, F(MESSING), S.metall); f.kugel(om + 0.3, 1.15, -11.71, 0.06, 8, F(EISEN), S.lack);
  f.zyl(om - 0.45, -12.4, 1.65, 2.15, 0.08, 0.3, 14, F(KUPFER), S.metall, ''); f.zyl(om - 0.45, -12.4, 2.15, 2.19, 0.31, 0.31, 14, F(MESSING), S.metall, 'o'); f.zyl(om - 0.45, -12.4, 2.16, 2.2, 0.27, 0.27, 14, F('#5a2e18'), S.holz, 'o');
  f.zyl(om + 0.2, -12.55, 1.6, H, 0.13, 0.13, 12, F(EISEN), S.metall, ''); for (const y of [2.3, 3.1]) f.zyl(om + 0.2, -12.55, y, y + 0.07, 0.16, 0.16, 12, F(MESSING), S.metall);
  f.zyl(o1 - 0.35, -11.95, 0.55, 0.68, 0.36, 0.4, 16, F('#c9d0da'), S.metall, ''); f.zyl(o1 - 0.35, -11.95, 0.52, 0.58, 0.36, 0.36, 16, F('#4a2414'), S.holz); for (let i = 0; i < 3; i++) f.stab([o1 - 0.35, 0.6, -11.95], [o1 - 0.35 + Math.cos(i * 2.1) * 0.33, 0.61, -11.95 + Math.sin(i * 2.1) * 0.33], 0.03, F(EISEN), S.metall); f.stab([o1 - 0.35, 0, -11.95], [o1 - 0.35, 0.55, -11.95], 0.09, F(EISEN), S.metall);
  for (let i = 0; i < 30; i++) { const a = r() * PI * 2, q = Math.sqrt(r()) * 0.3; fein.kugel(o1 - 0.35 + Math.cos(a) * q, 0.59, -11.95 + Math.sin(a) * q, 0.028, 5, F(r() > 0.5 ? '#6a3418' : '#8a4a20'), S.holz, 0.6); }
  const sack = (x, y, z, a, s = 1) => f.in(x, y, z, a, () => { f.kugel(0, 0.3 * s, 0, 0.32 * s, 10, F('#b8925a'), S.stoff, 1.05); f.zyl(0, 0, 0.55 * s, 0.68 * s, 0.14 * s, 0.2 * s, 10, F('#a8824c'), S.stoff, ''); f.zyl(0, 0, 0.62 * s, 0.66 * s, 0.17 * s, 0.17 * s, 10, F('#5a2e18'), S.holz, 'o'); f.k(-0.12 * s, 0.12 * s, 0.24 * s, 0.36 * s, 0.3 * s, 0.325 * s, F('#7a2a20'), S.stoff, 'h'); });
  sack(R - 0.75, 0, -13.2, 0.2, 1.1); sack(R - 0.4, 0, -12.6, -0.5); sack(R - 0.9, 0, -12.35, 0.4, 0.85);
  // ---- tables: bentwood chairs, and on each what somebody left
  const tische = grundriss({ w: HAUS_CAFE.w }).tische;
  tische.forEach(([x, z], i) => { const o = 0.76;
    f.zyl(x, z, 0, 0.04, 0.27, 0.23, 14, F(EISEN), S.metall); f.zyl(x, z, 0.04, o - 0.06, 0.045, 0.045, 8, F(EISEN), S.metall, ''); f.zyl(x, z, o - 0.06, o - 0.01, 0.42, 0.42, 20, F(MESSING), S.metall, 'u'); f.zyl(x, z, o - 0.01, o, 0.41, 0.41, 20, F('#e6dccb'), S.stein, 'o');
    for (const s of [-1, 1]) stuhl(f, x + s * (0.66 + (i % 2) * 0.06), z + (r() - 0.5) * 0.25, -s * PI / 2 + (r() - 0.5) * 0.5);
    tasse(f, x + 0.16, o, z + 0.05, i); if (i % 2) tasse(f, x - 0.18, o, z - 0.12, i * 2);
    f.zyl(x - 0.04, z - 0.2, o, o + 0.1, 0.03, 0.04, 8, F(['#2f6a58', '#b0402a', '#e0a02a'][i % 3]), S.lack); for (let k = 0; k < 3; k++) { fein.stab([x - 0.04, o + 0.09, z - 0.2], [x - 0.1 + k * 0.06, o + 0.22, z - 0.2 + (k - 1) * 0.03], 0.008, F('#3f8a4a'), S.stoff); fein.kugel(x - 0.1 + k * 0.06, o + 0.23, z - 0.2 + (k - 1) * 0.03, 0.025, 6, F(['#ffd23e', '#ff6a8a', '#f6f0e0'][k]), S.stoff); } });
  f.in(1.46, 0.76, -2.1, 0.4, () => DING.laptop(f, S.stoff));
  fein.in(3.25, 0.762, -4.5, 0.3, () => fein.mit(eul(0, 0, 0, 0, -PI / 2), () => tafel(T, fein, 'c_zeitung', 0, 0, 0.004, 0.3, 0.375)));
  for (const [x, z, a] of [[9.5, -2.2, 0.5], [9.05, -5.55, 2.1]]) { f.zyl(x, z, 0.76, 0.775, 0.11, 0.12, 12, F('#f6f0e0'), S.lack, 'o'); fein.in(x, 0.775, z, a, () => DING.croissant(fein, S.stoff)); }
  // ---- walls: book swap on the left, pictures, clock, hooks, plants
  const [g0, g1] = [M.regal[2], M.regal[3]];
  drei(0.75, 0, (g0 + g1) / 2, PI / 2, () => { const l = (g1 - g0) / 2; for (const x of [-l + 0.02, 0, l - 0.02]) f.k(x - 0.022, x + 0.022, 0, 2.0, -0.35, 0.01, F(HOLZ2), S.holz, 'u', 0.006);
    for (let j = 0; j < 5; j++) { const y = 0.08 + j * 0.42; f.k(-l, l, y - 0.03, y, -0.35, 0.012, F(HOLZ2), S.holz, 'h', 0.005); if (j === 4) continue; for (let x = -l + 0.06; x < l - 0.09;) { const b = 0.028 + r() * 0.04, h = 0.2 + r() * 0.13, c = F(WARE[r() * WARE.length | 0], 0.75); fein.k(x, x + b, y, y + h, -0.24, -0.02 - r() * 0.04, c, S.stoff, 'uh'); x += b + (r() > 0.93 ? 0.14 : 0.003); } grob.k(-l + 0.07, l - 0.07, y, y + 0.22, -0.22, -0.05, F(WARE[j * 3 % WARE.length], 0.7), S.stoff, 'uh'); } });
  haengt(f, schilder, 'c_lesen', 0.43, 2.4, (g0 + g1) / 2, PI / 2, 0.72, 0.48);
  haengt(f, schilder, 'c_bild_stadt', 0.43, 2.2, -2.2, PI / 2, 0.96, 0.72); haengt(f, schilder, 'c_bild_tasse', 0.43, 2.25, -3.7, PI / 2, 0.57, 0.76); haengt(f, schilder, 'fest', 0.43, 2.1, -9.6, PI / 2, 0.8, 0.6);
  for (const [n, y, z, b, h] of [['c_bild_tasse', 2.2, -1.9, 0.57, 0.76], ['c_bild_stadt', 2.3, -4.0, 0.9, 0.68], ['c_name', 2.5, -6.9, 2.4, 0.9], ['nachhilfe', 1.75, -8.9, 0.5, 0.375], ['basket', 1.8, -9.6, 0.5, 0.57]]) haengt(f, schilder, n, SCHRAEG(z) - 0.05, y, z, SCHRAEG_A, b, h);
  f.in(SCHRAEG(-5.4) - 0.04, 0, -5.4, SCHRAEG_A, () => { f.k(-4.9, 4.9, 1.15, 1.22, -0.02, 0.05, F(HOLZ), S.holz, '', 0.012); f.k(-4.9, 4.9, 0, 0.1, -0.02, 0.05, F(HOLZ), S.holz, 'u', 0.012); });
  f.in(8.6, 2.9, -13.57, 0, () => { f.mit(eul(0, 0, 0, 0, PI / 2), () => { f.zyl(0, 0, 0, 0.05, 0.3, 0.3, 20, F(MESSING), S.metall); f.zyl(0, 0, 0.05, 0.055, 0.26, 0.26, 20, F('#f6f0dc'), S.lack, 'o'); }); f.stab([0, 0, 0.065], [0, 0.18, 0.065], 0.018, F(EISEN), S.lack); f.stab([0, 0, 0.07], [0.12, -0.04, 0.07], 0.024, F(EISEN), S.lack); });
  for (let i = 0; i < 4; i++) { f.stab([4.75 + i * 0.12, 1.75, -0.42], [4.75 + i * 0.12, 1.72, -0.52], 0.025, F(MESSING), S.metall); } f.k(4.7, 5.15, 1.72, 1.8, -0.43, -0.4, F(HOLZ), S.holz, 'h'); f.k(4.88, 5.14, 0.95, 1.72, -0.55, -0.45, F('#3a4a70'), S.stoff, '', 0.06);
  const topf = (x, y, z, s) => { f.zyl(x, z, y, y + 0.22 * s, 0.1 * s, 0.14 * s, 10, F('#c4633a'), S.stein, 'u'); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = (0.06 + (i % 3) * 0.05) * s; f.kugel(x + Math.cos(a) * q, y + (0.28 + (i % 4) * 0.07) * s, z + Math.sin(a) * q, 0.08 * s, 6, F(['#3f8a4a', '#2f6a3a', '#5fa050'][i % 3]), S.stoff, 0.75); } };
  topf(10.8, 0, -1.0, 1.7); topf(0.95, 0, -0.95, 1.5); topf(4.5, 0.98, -13.3, 0.9);
  for (const [x, z] of [[2.2, -0.9], [10.3, -0.9], [5.0, -10.8]]) { f.stab([x, H, z], [x, 2.85, z], 0.012, F(EISEN), S.metall); topf(x, 2.65, z, 1); for (let k = 0; k < 4; k++) { const a = k * 1.7; let p = [x + Math.cos(a) * 0.13, 2.85, z + Math.sin(a) * 0.13]; for (let j = 1; j < 5; j++) { const q = [p[0] + Math.cos(a) * 0.02, 2.85 - j * 0.14, p[2] + Math.sin(a) * 0.02]; f.stab(p, q, 0.014, F('#2f6a3a'), S.stoff); fein.kugel(q[0], q[1], q[2], 0.04, 5, F('#4f9a4a'), S.stoff, 0.7); p = q; } } }
  // ---- the floor: a round rug under the window table, a mat at each door
  f.zyl(3.4, -4.6, 0.002, 0.012, 1.3, 1.3, 28, F('#8a2a30'), S.stoff, 'o'); f.zyl(3.4, -4.6, 0.012, 0.016, 1.0, 1.0, 28, F('#d8a04a'), S.stoff, 'o'); f.zyl(3.4, -4.6, 0.016, 0.019, 0.9, 0.9, 28, F('#1f5a58'), S.stoff, 'o');
  for (const z of [-1.05, -12.95]) f.k(5.7, 7.05, 0.002, 0.018, z - 0.35, z + 0.35, F('#6a4a30'), S.stoff, 'u');
}

// ---- the bodega
const CHIPS = ['chips_salz', 'chips_scharf', 'chips_kraeuter'], FRUEH = ['muesli', 'flakes'], DOSEN = ['bohnen', 'suppe', 'honig'], TRINK = ['wasser', 'fizz', 'fizzlime', 'bolt', 'fizzkirsch'], SUESS = ['riegel', 'nimbusriegel', 'kaugummi'], KRAM = ['zellen', 'lader', 'kerzen', 'notfall'];

function bodega(f, fein, grob, T, schilder) {
  const M = MOEBEL_B.bodega, r = lcg(8802), H = DECKE_B, reg = (...a) => regal(f, fein, grob, T, ...a), drei = alle(f, fein, grob);
  // ---- ceiling: the tubes the light comes from, a pipe, two mirrors
  for (const [x, , z] of LAMPEN_BODEGA.slice(0, 5)) { f.k(x - 1, x + 1, H - 0.05, H, z - 0.19, z + 0.19, F('#c9c9c0'), S.lack, 'o'); for (const s of [-0.08, 0.08]) f.k(x - 0.92, x + 0.92, H - 0.11, H - 0.05, z + s - 0.035, z + s + 0.035, F('#fff6d8'), S.leucht, 'o'); }
  f.stab([0.7, H - 0.25, -0.5], [0.7, H - 0.25, -12.5], 0.08, F('#8a8c96'), S.metall); for (const [x, z] of [[0.75, -0.75], [13.25, -12.25]]) f.kugel(x, 3.2, z, 0.22, 14, F('#c9d8e0'), S.metall);
  // ---- the counter: deli case, till, jars, lotto, the cat
  const [t0, t1, z0, z1, th] = M.theke;
  f.k(t0, t1, 0, th - 0.07, z0, z1, F('#b0362a'), S.lack, 'u', 0.025); f.k(t0 - 0.05, t1 + 0.05, th - 0.07, th, z0 - 0.06, z1 + 0.06, F(CREME), S.stein, '', 0.02); for (let x = t0 + 0.05; x < t1; x += 0.22) f.k(x, x + 0.18, 0.1, 0.22, z1, z1 + 0.012, F((x * 9 | 0) % 2 ? CREME : '#14605a'), S.stein, 'h');
  // the deli case: a lit shelf of cheese, sausage and sandwiches under a pane
  f.k(1.3, 3.2, th, th + 0.04, -4.35, -3.65, F('#c9d0da'), S.metall, 'u'); for (const x of [1.31, 2.25, 3.19]) for (const z of [-4.34, -3.66]) f.stab([x, th, z], [x, th + 0.42, z], 0.022, F('#c9d0da'), S.metall); f.k(1.28, 3.22, th + 0.42, th + 0.45, -4.38, -3.62, F('#bfe0e8'), S.glas); f.k(1.34, 3.16, th + 0.39, th + 0.41, -4.28, -4.2, F('#fff2d0'), S.leucht, 'o');
  for (const [x, c] of [[1.55, '#e8b838'], [1.9, '#f0d070']]) { f.zyl(x, -3.92, th + 0.04, th + 0.17, 0.15, 0.15, 14, F(c), S.lack); f.zyl(x, -3.92, th + 0.17, th + 0.25, 0.13, 0.13, 14, F(c, 0.9), S.lack); }
  for (let i = 0; i < 3; i++) { f.stab([2.4 + i * 0.03, th + 0.09 + i * 0.07, -4.2], [2.4 - i * 0.03, th + 0.09 + i * 0.07, -3.8], 0.09 - i * 0.012, F(['#8a2a24', '#a8402c', '#6a1c20'][i]), S.lack); fein.in(2.65 + i * 0.22, th + 0.04, -3.88, (i - 1) * 0.3, () => ware(fein, T, i === 1 ? 'slice' : 'sandwich')); grob.k(2.57 + i * 0.22, 2.73 + i * 0.22, th + 0.04, th + 0.14, -3.95, -3.82, F('#e8c078'), S.stoff, 'u'); }
  f.in(3.7, th, -4.0, 0.15, () => { const m = F('#a86a34'); f.k(-0.24, 0.24, 0, 0.14, -0.22, 0.22, m, S.lack, 'u', 0.02); f.mit(eul(0, 0.14, 0, 0, -0.45), () => { f.k(-0.22, 0.22, 0, 0.26, -0.18, 0.07, m, S.lack, '', 0.03); for (let i = 0; i < 12; i++) f.k(-0.18 + (i % 4) * 0.1, -0.12 + (i % 4) * 0.1, 0.04 + (i >> 2) * 0.07, 0.085 + (i >> 2) * 0.07, 0.07, 0.1, F(i % 5 ? '#fff0d2' : '#b0222e'), S.lack, 'hulr'); }); f.k(-0.23, 0.23, 0.36, 0.52, -0.22, -0.09, F('#e0b04a'), S.metall, '', 0.04); f.k(-0.15, 0.15, 0.39, 0.49, -0.09, -0.08, F('#ffe9b0'), S.leucht, 'h'); });
  for (let i = 0; i < 3; i++) { const x = 4.2 + i * 0.18; f.zyl(x, -3.72, th, th + 0.16, 0.07, 0.07, 10, F('#a8c8cc'), S.glas, ''); f.zyl(x, -3.72, th + 0.16, th + 0.19, 0.075, 0.06, 10, F('#b0222e'), S.lack); for (let k = 0; k < 5; k++) fein.kugel(x + Math.cos(k * 2.3) * 0.032, th + 0.03 + k * 0.025, -3.72 + Math.sin(k * 2.3) * 0.032, 0.028, 5, F(['#ff5a8a', '#ffd23e', '#42c8c0'][(i + k) % 3]), S.lack); }
  f.in(4.9, th, -4.1, -0.7, () => katze(f));
  haengt(f, schilder, 'b_katze', 4.9, 0.62, z1 + 0.04, 0, 0.5, 0.25); haengt(f, schilder, 'b_lotto', 3.9, 0.55, z1 + 0.04, 0, 0.44, 0.51); haengt(f, schilder, 'b_preise', 0.43, 2.05, -3.4, PI / 2, 0.85, 0.96);
  // hanging over the counter: the rail with salami and garlic, the lit sign
  for (const x of [1.4, 5.0]) f.stab([x, H, -4.0], [x, 2.75, -4.0], 0.018, F(EISEN), S.metall); f.stab([1.3, 2.75, -4.0], [5.1, 2.75, -4.0], 0.04, F(MESSING), S.metall);
  for (let i = 0; i < 9; i++) { const x = 1.55 + i * 0.42; if (i === 2) continue; f.stab([x, 2.74, -4.0], [x, 2.55, -4.0], 0.008, F('#d8b27a'), S.stoff); if (i % 3) f.stab([x, 2.56, -4.0], [x, 2.14 + (i % 2) * 0.1, -4.0], 0.085, F('#8a2a24'), S.lack, 0.07); else for (let k = 0; k < 4; k++) f.kugel(x, 2.5 - k * 0.09, -4.0, 0.06, 8, F('#f0e8d8'), S.stoff, 0.85); }
  lampe(f, [2.3, 2.45, -4.0], '#14605a', 0.2);
  haengt(f, schilder, 'b_deli', 2.9, 3.28, -12.57, 0, 2.6, 0.73);
  // ---- shelves: two gondolas (both sides), one behind the counter, one on either wall
  for (const [x0, x1, z0, z1g, hoch] of [M.gondel1, M.gondel2]) { const m = (z0 + z1g) / 2;
    drei(0, 0, z1g - 0.03, 0, () => reg(x0, x1, hoch, z1g > -5 ? [CHIPS, SUESS, CHIPS] : [DOSEN, DOSEN, FRUEH], r));
    drei(x0 + x1, 0, z0 + 0.03, PI, () => reg(x0, x1, hoch, z1g > -5 ? [FRUEH, DOSEN, SUESS] : [KRAM, CHIPS, KRAM], r));
    f.k(x0 - 0.02, x1 + 0.02, hoch - 0.06, hoch, m - 0.42, m + 0.42, F(HOLZ2), S.holz, '', 0.01);
    for (let i = 0; i < 4; i++) { const x = x0 + 0.45 + i * 0.9; f.k(x - 0.28, x + 0.28, hoch, hoch + 0.18, m - 0.18, m + 0.18, F(['#c89a64', '#b07c48'][i % 2]), S.stoff, 'u', 0.02); f.k(x - 0.29, x + 0.29, hoch + 0.07, hoch + 0.11, m - 0.185, m + 0.185, F('#7a5232'), S.stoff, 'u'); } }
  { const [x0, x1, , z1h, hoch] = M.hinten; drei(0, 0, z1h - 0.03, 0, () => reg(x0, x1, hoch, [FRUEH, KRAM, TRINK], r)); for (let i = 0; i < 6; i++) { const x = x0 + 0.35 + i * 0.66; fein.in(x, hoch, z1h - 0.18, (r() - 0.5) * 0.4, () => ware(fein, T, 'brot')); grob.k(x - 0.09, x + 0.09, hoch, hoch + 0.2, z1h - 0.24, z1h - 0.12, F('#c89a64'), S.stoff, 'u'); } }
  drei(0.76, 0, -10.9, PI / 2, () => reg(-1.1, 1.1, 2.3, [DOSEN, FRUEH, DOSEN, CHIPS, KRAM], r));
  drei(13.18, 0, -9.7, -PI / 2, () => reg(-1.2, 1.2, 2.3, [TRINK, DOSEN, CHIPS, FRUEH, KRAM], r));
  // ---- straight ahead from the door: the drinks fridges, lit from inside
  { const [x0, x1, z0, z1k, hoch] = M.kuehl, b = (x1 - x0) / 3;
    f.k(x0, x1, 0, 0.16, z0, z1k, F(EISEN), S.metall, 'u', 0.02); f.k(x0, x1, hoch - 0.28, hoch, z0, z1k, F('#b0222e'), S.lack, '', 0.04); f.k(x0, x1, 0.16, hoch - 0.28, z0, z0 + 0.06, F('#bfeaf4', 0.75), S.leucht, 'uh');
    for (let i = 0; i <= 3; i++) { const x = x0 + i * b; f.k(x - 0.035, x + 0.035, 0.16, hoch - 0.28, z0, z1k, F('#c9d0da'), S.metall, '', 0.008); if (i === 3) break; f.stab([x + 0.1, 0.8, z1k + 0.03], [x + 0.1, 1.35, z1k + 0.03], 0.03, F('#e6ecf4'), S.metall);
      for (let j = 0; j < 4; j++) { const y = 0.2 + j * 0.44, sorten = [['milch'], ['wasser', 'wasser6'], ['fizz', 'fizzlime', 'fizzkirsch'], ['bolt', 'energie', 'fizz']][j]; f.k(x + 0.035, x + b - 0.035, y - 0.02, y, z0 + 0.06, z1k - 0.02, F('#dfe8f0'), S.lack, 'h');
        drei(0, 0, z1k - 0.04, 0, () => { fach(fein, T, x + 0.06, x + b - 0.06, y, sorten, r, { tief: 0.3, leer: 0.05, preis: false }); for (let q = x + 0.1; q < x + b - 0.15; q += 0.24) grob.k(q, q + 0.16, y, y + 0.24, -0.24, -0.08, F(WARE[(j + (q * 7 | 0)) % WARE.length]), S.lack, 'uh'); }); } }
  }
  haengt(f, schilder, 'b_kalt', (M.kuehl[0] + M.kuehl[1]) / 2, 2.6, -12.57, 0, 3.6, 0.56);
  // ---- the coffee you pour yourself
  { const [x0, x1, z0, z1c, hoch] = M.kaffee; f.k(x0, x1, 0, hoch - 0.06, z0, z1c, F('#14605a'), S.lack, 'u', 0.02); f.k(x0, x1 + 0.04, hoch - 0.06, hoch, z0 - 0.04, z1c + 0.04, F('#e6dccb'), S.stein, '', 0.015);
    for (const z of [-7.15, -6.55]) { f.zyl(0.68, z, hoch, hoch + 0.42, 0.17, 0.17, 14, F('#c9d0da'), S.metall); f.zyl(0.68, z, hoch + 0.42, hoch + 0.5, 0.18, 0.09, 14, F(EISEN), S.lack); f.k(0.84, 0.92, hoch + 0.08, hoch + 0.14, z - 0.025, z + 0.025, F(EISEN), S.metall); f.k(0.84, 0.856, hoch + 0.22, hoch + 0.32, z - 0.06, z + 0.06, F('#b0222e'), S.lack, 'h'); }
    for (let i = 0; i < 3; i++) for (let k = 0; k < 4 - i; k++) f.zyl(0.62 + i * 0.13, -5.85, hoch + k * 0.028, hoch + 0.1 + k * 0.028, 0.035, 0.045, 8, F('#f6f0e0'), S.stoff);
    haengt(f, schilder, 'b_kaffee', 0.43, 1.9, -6.5, PI / 2, 1.1, 0.41); }
  // ---- at the windows: bread on the left, fruit on the right
  { const [x0, x1, z0, z1b, hoch] = M.brot; f.k(x0, x1, 0, hoch - 0.05, z0 + 0.08, z1b, F(HOLZ2), S.holz, 'u', 0.02); f.k(x0 - 0.04, x1 + 0.04, hoch - 0.05, hoch, z0, z1b, F(HOLZ), S.holz, '', 0.012);
    for (let i = 0; i < 6; i++) { const x = x0 + 0.34 + i * 0.66; f.zyl(x, -0.68, hoch, hoch + 0.1, 0.2, 0.25, 14, F('#b8864a'), S.holz, 'u'); for (let k = 0; k < 4; k++) f.kugel(x - 0.1 + (k % 2) * 0.2 + r() * 0.02, hoch + 0.12 + (k > 1) * 0.04, -0.75 + (k >> 1) * 0.13, 0.085, 10, F(['#c87a30', '#d89a48', '#a85a20'][(i + k) % 3]), S.stoff, 0.65); }
    for (let i = 0; i < 4; i++) { f.k(x0 + 0.1 + i * 1.0, x0 + 0.9 + i * 1.0, 0.1, 0.4 + (i % 2) * 0.06, z0 + 0.03, z0 + 0.1, F('#e8e0cc'), S.stoff, 'h'); } }
  { const [x0, x1] = M.obst; for (let i = 0; i < 6; i++) { const x = x0 + 0.36 + i * 0.66; kiste(f, x, 0, -0.9, 0); f.mit(eul(x, 0.38, -0.88, PI, 0.22), () => obst(f, ['#c4322c', '#f28a1e', '#8fb83a', '#ffd23e', '#c4322c', '#7a2a6a'][i], lcg(30 + i), i === 3 ? 0.044 : 0.052)); }
    haengt(f, schilder, 'b_obst', (x0 + x1) / 2, 0.28, -1.15, PI, 0.72, 0.3); lampe(f, [10.8, 2.6, -1.1], '#e0a02a', 0.22); }
  // ---- the rest: crates and cartons behind the back shelf, posters, the ATM, a mat, a bucket
  for (const [x, y, z, a] of [[1.6, 0, -12.2, 0.1], [2.3, 0, -12.15, -0.15], [1.9, 0.36, -12.2, 0.3], [3.4, 0, -12.25, 0], [4.5, 0, -12.1, 0.5]]) kiste(f, x, y, z, a);
  f.in(13.25, 0, -6.0, -PI / 2, () => { f.k(-0.3, 0.3, 0, 1.45, -0.3, 0.2, F('#16305a'), S.lack, 'u', 0.05); f.k(-0.22, 0.22, 0.95, 1.3, 0.2, 0.21, F('#8fd8ff'), S.leucht, 'h'); f.k(-0.18, 0.18, 0.68, 0.84, 0.2, 0.25, F('#c9d0da'), S.metall, 'h'); });
  haengt(f, schilder, 'b_atm', 13.57, 1.9, -6.0, -PI / 2, 0.8, 0.4); haengt(f, schilder, 'basket', 13.57, 2.0, -3.0, -PI / 2, 0.6, 0.69); haengt(f, schilder, 'vermisst1', 13.57, 1.65, -4.1, -PI / 2, 0.42, 0.56); haengt(f, schilder, 'fest', 13.57, 2.7, -4.0, -PI / 2, 0.8, 0.6);
  f.k(6.35, 7.85, 0.002, 0.018, -1.5, -0.55, F('#6a2a24'), S.stoff, 'u'); f.zyl(9.5, -12.2, 0, 0.35, 0.16, 0.2, 12, F('#e0a02a'), S.lack, 'u'); f.stab([9.5, 0.1, -12.2], [9.45, 1.4, -12.5], 0.03, F('#b9854c'), S.holz);
}

export function brooklynRaeume({ zelle, nahe, wandTafeln, feinTafeln }) {
  for (const [bau, haus] of [[cafe, HAUS_CAFE], [bodega, HAUS_BODEGA]]) {
    const [x, z] = haus.S[0].a, M = eul(x, BODEN_B, z, haus.a), f = zelle(x, z), fein = nahe(30, 'fein'), grob = nahe(20, 'grob');
    f.mit(M, () => fein.mit(M, () => grob.mit(M, () => bau(f, fein, grob, feinTafeln, wandTafeln))));
  }
}
