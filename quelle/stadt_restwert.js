// RESTWERT as a second-hand shop with a character of its own (Justin, 31.12., Kiosk block, phase 2): dark wood, brass, warm
// orange and brown, a little petrol; two windows full of things from the city. Frame as in stadt_laeden_innen.js: x along the
// front, z < 0 inwards, y 0 = shop floor.
import { S, F } from './brooklynform.js';
import { TAFELN, satz, grund, kreis } from './stadt_ga_tafeln.js';

const DUNKEL = '#3a2416', HOLZ = '#6a4228', MESSING = '#d8a848', PETROL = '#1f6a70', CREME = '#fff0d2', EISEN = '#23262b', PI = Math.PI;
const SERIF = 'Georgia, "Times New Roman", serif';
const preis = (t) => [128, 72, (x, w, h) => { grund(x, w, h, '#f2e2b8', '#6a3a22'); satz(x, t, w * 0.86, h, { c: '#3a2416', gr: 46, f: '"Comic Sans MS", "Segoe Print", cursive' }); }];
Object.assign(TAFELN, {
  r_schild: [1024, 192, (x, w, h) => { grund(x, w, h, '#2e1a10', '#d8a848'); x.strokeStyle = '#d8a848'; x.lineWidth = 3; x.strokeRect(20, 20, w - 40, h - 40); satz(x, 'RESTWERT', w, h, { breit: 0.68, y: 84, c: '#f4c862', gr: 108, f: SERIF, dick: 700 }); satz(x, 'CAMERAS  ·  RECORDS  ·  RADIOS  ·  ODDS AND ENDS', w, h, { breit: 0.8, y: 154, c: '#e8dcc0', gr: 30, f: SERIF }); for (const a of [74, w - 74]) { kreis(x, a, h / 2, 26, '#1f6a70'); kreis(x, a, h / 2, 10, '#f4c862'); } }],
  r_p5: preis('5 $'), r_p12: preis('12 $'), r_p40: preis('40 $'), r_frag: preis('ask me'),
});
const tafel = (T, f, name, x, y, z, b, h) => T.push({ name, m: f.m.clone(), x, y, z, b, h });
const platte = (f, x, y, z, R, c) => { for (let i = 0; i < 16; i++) { const P = (k, r, d) => [x + Math.cos(k / 8 * PI) * r, y + Math.sin(k / 8 * PI) * r, z + d]; f.dreieck([x, y, z], P(i, R, 0), P(i + 1, R, 0), F('#1a1622'), S.lack, [0, 0, 1]); f.dreieck([x, y, z + 0.004], P(i, R * 0.36, 0.004), P(i + 1, R * 0.36, 0.004), F(c), S.lack, [0, 0, 1]); } f.kugel(x, y, z + 0.01, 0.012, 6, F(CREME), S.metall); };
const kamera = (f, x, y, z, c) => { f.k(x - 0.12, x + 0.12, y, y + 0.14, z - 0.05, z + 0.05, F(c), S.lack, 'u', 0.02); f.k(x - 0.12, x + 0.12, y + 0.14, y + 0.17, z - 0.05, z + 0.05, F('#c9d0da'), S.metall); f.stab([x, y + 0.07, z + 0.05], [x, y + 0.07, z + 0.12], 0.09, F(EISEN), S.metall); f.kugel(x, y + 0.07, z + 0.12, 0.032, 8, F('#7fc8e0'), S.glas); f.k(x - 0.09, x - 0.05, y + 0.17, y + 0.2, z - 0.02, z + 0.02, F(MESSING), S.metall); };
const buecher = (f, x, y, z, n) => { let v = y; for (let i = 0; i < n; i++) { const d = 0.035 + (i % 3) * 0.012, b = 0.17 - (i % 2) * 0.025, u = (i % 3 - 1) * 0.02; f.k(x - b + u, x + b + u, v, v + d, z - 0.09, z + 0.09, F(['#8a2f2a', PETROL, '#c9842c', '#4a3a6a', '#5a6a3a'][i % 5]), S.stoff, 'u'); f.k(x - b + u + 0.02, x + b + u - 0.02, v + 0.006, v + d - 0.006, z + 0.09, z + 0.095, F(CREME), S.stoff, 'h'); v += d; } return v; };
const figur = (f, x, y, z, c, k) => { f.zyl(x, z, y, y + 0.025, 0.055, 0.05, 9, F(EISEN), S.lack); for (const q of [-0.022, 0.022]) f.stab([x + q, y + 0.025, z], [x + q * 0.6, y + 0.1, z], 0.028, F('#3a3658'), S.lack); f.stab([x, y + 0.09, z], [x, y + 0.18, z], 0.065, F(c), S.lack); for (const q of [-1, 1]) f.stab([x + q * 0.03, y + 0.17, z], [x + q * 0.075, y + (k ? 0.23 : 0.1), z], 0.02, F(c), S.lack); f.kugel(x, y + 0.22, z, 0.034, 8, F('#d8a078'), S.lack); f.kugel(x, y + 0.24, z - 0.006, 0.035, 7, F(k ? MESSING : '#c4322c'), S.lack); };

// a window: a dark table on turned legs, a narrow brass-edged shelf above it at the back
function gestell(f, x0, x1) {
  f.k(x0, x1, 0.66, 0.72, -0.78, -0.34, F(DUNKEL), S.holz, '', 0.015); for (const x of [x0 + 0.06, x1 - 0.06]) for (const z of [-0.73, -0.39]) f.zyl(x, z, 0, 0.66, 0.025, 0.04, 8, F(DUNKEL), S.holz, '');
  f.k(x0 + 0.05, x1 - 0.05, 1.22, 1.26, -0.82, -0.62, F(HOLZ), S.holz, '', 0.008); f.stab([x0 + 0.05, 1.24, -0.615], [x1 - 0.05, 1.24, -0.615], 0.018, F(MESSING), S.metall); for (const x of [x0 + 0.08, x1 - 0.08]) f.stab([x, 0.72, -0.8], [x, 1.55, -0.8], 0.022, F(MESSING), S.metall);
  f.k(x0 + 0.1, x1 - 0.1, 0.72, 0.728, -0.74, -0.38, F(PETROL), S.stoff, 'u');   // a cloth
}

export function restwertFenster(f, T) {
  // left window: music and light
  gestell(f, 0.68, 2.68);
  [['#c4522c', 0.95, 1.46], [PETROL, 1.32, 1.47], [MESSING, 1.69, 1.46]].forEach(([c, x, y]) => platte(f, x, y, -0.78, 0.2, c));
  for (let i = 0; i < 7; i++) f.k(2.05 + i * 0.05, 2.09 + i * 0.05, 1.26, 1.58 - (i % 3) * 0.015, -0.8, -0.66, F(['#c4522c', PETROL, '#e8c270', '#4a3a6a'][i % 4]), S.stoff, 'u');
  f.in(1.55, 0.728, -0.55, 0.12, () => { f.k(-0.3, 0.3, 0, 0.36, -0.12, 0.12, F('#8a5a30'), S.holz, 'u', 0.08); f.k(-0.24, 0.04, 0.07, 0.29, 0.12, 0.128, F('#c8a46a'), S.stoff); for (let i = 0; i < 5; i++) f.k(-0.23, 0.03, 0.09 + i * 0.042, 0.103 + i * 0.042, 0.128, 0.134, F(HOLZ), S.holz); f.k(0.08, 0.26, 0.19, 0.29, 0.12, 0.128, F('#ffd27a'), S.leucht); for (const x of [0.11, 0.23]) f.kugel(x, 0.09, 0.13, 0.032, 7, F(MESSING), S.metall); });
  { const x = 0.95, z = -0.55; f.zyl(x, z, 0.728, 0.76, 0.11, 0.09, 10, F(MESSING), S.metall, 'u'); f.stab([x, 0.76, z], [x - 0.06, 1.02, z], 0.022, F(MESSING), S.metall); f.stab([x - 0.06, 1.02, z], [x + 0.08, 1.14, z + 0.04], 0.022, F(MESSING), S.metall); f.zyl(x + 0.1, z + 0.05, 1.04, 1.15, 0.11, 0.05, 10, F(PETROL), S.lack, ''); f.kugel(x + 0.1, 1.05, z + 0.05, 0.04, 7, F('#ffe2a0'), S.leucht); }
  { const oben = buecher(f, 2.3, 0.728, -0.55, 6); f.kugel(2.3, oben + 0.07, -0.55, 0.075, 9, F(MESSING), S.metall); f.kugel(2.3, oben + 0.07, -0.482, 0.052, 9, F(CREME), S.lack, 1); for (const q of [-0.05, 0.05]) f.kugel(2.3 + q, oben + 0.14, -0.55, 0.033, 7, F('#c9d0da'), S.metall); f.stab([2.3, oben + 0.07, -0.425], [2.3, oben + 0.11, -0.425], 0.008, F(EISEN), S.metall); }   // alarm clock on old books
  // right window: the city's keepsakes
  gestell(f, 5.32, 7.32);
  { const x = 5.72, z = -0.55; f.kugel(x, 0.86, z, 0.18, 12, F('#c4322c'), S.lack, 0.8); f.zyl(x, z, 0.73, 0.77, 0.24, 0.24, 14, F('#a8281f'), S.lack); f.stab([x, 0.95, z - 0.16], [x, 1.02, z], 0.035, F(MESSING), S.metall); f.stab([x, 1.02, z], [x, 0.95, z + 0.16], 0.035, F(MESSING), S.metall); f.k(x - 0.05, x + 0.05, 0.84, 0.95, z + 0.165, z + 0.18, F(MESSING), S.metall); }   // an old fire helmet
  kamera(f, 6.25, 0.728, -0.55, '#3a3a44'); kamera(f, 6.6, 0.728, -0.46, '#8a4a2c'); kamera(f, 6.0, 1.26, -0.72, PETROL);
  [['#c4322c', 0], ['#f4efe2', 1], ['#2f8fd0', 0], ['#e8468a', 1]].forEach(([c, k], i) => figur(f, 6.35 + i * 0.22, 1.26, -0.72, c, k));
  f.in(7.0, 0.728, -0.54, -0.2, () => { f.k(-0.2, 0.2, 0, 0.07, -0.13, 0.13, F('#d8d2c4'), S.lack, 'u', 0.02); f.k(-0.08, 0.08, 0.07, 0.085, -0.09, 0.02, F('#5a5e68'), S.lack); f.kugel(0.12, 0.085, 0.04, 0.025, 7, F('#e0452f'), S.lack); f.stab([-0.1, 0.02, 0.13], [-0.22, 0.01, 0.2], 0.012, F(EISEN), S.stoff); f.k(-0.34, -0.2, 0.0, 0.035, 0.16, 0.23, F('#3a3a44'), S.lack, 'u', 0.01); });   // games console with its pad
  for (const [n, x] of [['r_p40', 1.55], ['r_p5', 2.34], ['r_p12', 0.98], ['r_frag', 5.72], ['r_p40', 6.44], ['r_p12', 7.02]]) tafel(T, f, n, x, 0.69, -0.335, 0.17, 0.096);
  // brass lamp rail and a warm strip over each window
  for (const [a, b] of [[0.62, 2.74], [5.26, 7.38]]) { f.stab([a, 2.96, -0.42], [b, 2.96, -0.42], 0.03, F(MESSING), S.metall); f.k(a + 0.1, b - 0.1, 2.9, 2.93, -0.44, -0.4, F('#ffcf7a'), S.leucht, 'o'); }
}
// outside: the sign, petrol frames of brass lanterns beside the door
export function restwertFront(f, T) {
  f.k(1.85, 6.15, 3.3, 4.12, 0.14, 0.24, F(DUNKEL), S.holz, 'h', 0.03); tafel(T, f, 'r_schild', 4, 3.71, 0.246, 4.16, 0.78);
  for (const x of [3.02, 4.98]) { f.stab([x, 2.45, 0.05], [x, 2.45, 0.24], 0.025, F(MESSING), S.metall); f.k(x - 0.07, x + 0.07, 2.18, 2.4, 0.18, 0.32, F('#ffc76a'), S.leucht, '', 0.02); f.k(x - 0.1, x + 0.1, 2.4, 2.45, 0.15, 0.35, F(MESSING), S.metall); f.k(x - 0.08, x + 0.08, 2.14, 2.18, 0.17, 0.33, F(MESSING), S.metall); }
}
