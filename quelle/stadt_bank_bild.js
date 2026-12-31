// The picture of the Meridian Bank (stadt_bank.js): cream stone, dark green marble and gold outside, HELIOS screens bolted
// onto it; inside the hall with its gallery, counters, chandeliers, the manager's office, deposit boxes and the vault.
import { S, F } from './brooklynform.js';
import { schrift } from './schrift.js';
import { WAND, GLATT, LEUCHT } from './stadtfern.js';
import { lampe, stuhl, schirm, tasse, stapel, tastatur, tischlampe, foto, pflanze, regal, tafel, an } from './stadt_revier_innen.js';
import { bankInnen } from './stadt_bank_innen.js';
import { tafelNetz } from './stadt_ga_tafeln.js';
import { FL, OG, DACH, BANK, BAU, CREME, MARMOR, GOLD, INNEN, HOLZF, planBank } from './stadt_bank.js';

const PI = Math.PI, EISEN = '#2a2e36', ROT = '#9a2f34', PAPIER = '#f4ecd8', CYAN = '#6af0e0', STAHLF = '#9aa3b0', BARREN = '#f0bc3c', SCHEIN = '#6fae6a';
const { x0, x1, z0, z1 } = BANK, T = 0.4, IX0 = x0 + T, IX1 = x1 - T, IZ0 = z0 + T, IZ1 = z1 - T, MX = (BANK.tuer[0] + BANK.tuer[1]) / 2;
const boden = (f, a, b, c, d, y, col, st = S.stein) => f.k(a, b, y, y + 0.008, c, d, F(col), st, 'u');
const scheibe = (f, x, y, z, r, col, st = S.messing, n = 24) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI; f.dreieck([x, y, z], [x + Math.sin(b) * r, y + Math.cos(b) * r, z], [x + Math.sin(a) * r, y + Math.cos(a) * r, z], F(col), st, [0, 0, 1]); } };
const ring = (f, x, y, z, r, d, col, st = S.messing, n = 24) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI; f.stab([x + Math.sin(a) * r, y + Math.cos(a) * r, z], [x + Math.sin(b) * r, y + Math.cos(b) * r, z], d, F(col), st); } };

// a tall arched window on a face (u along, out +z): surround, dark glass with mullions; inside the sky shows in it
function fenster(f, u, y, w, h, innen = true) {
  const R = w / 2, o = y + h;
  f.k(u - R - 0.2, u + R + 0.2, y - 0.22, y, 0, 0.2, F(CREME), S.stein, 'h', 0.03);
  for (const s of [-1, 1]) f.k(u + s * (R + 0.09) - 0.09, u + s * (R + 0.09) + 0.09, y, o, 0, 0.12, F('#d5c6a6'), S.stein, 'h', 0.02);
  f.k(u - R, u + R, y, o, 0, 0.025, F('#2c5262'), S.glas, 'h'); scheibe(f, u, o, 0.026, R, '#2c5262', S.glas, 20);
  for (let i = 0; i < 9; i++) { const a = -PI / 2 + i / 8 * PI, b = -PI / 2 + (i + 1) / 8 * PI; if (i < 8) f.stab([u + Math.sin(a) * (R + 0.09), o + Math.cos(a) * (R + 0.09), 0.06], [u + Math.sin(b) * (R + 0.09), o + Math.cos(b) * (R + 0.09), 0.06], 0.18, F(CREME), S.stein); if (i % 2 === 0) f.stab([u, o, 0.04], [u + Math.sin(a) * R, o + Math.cos(a) * R, 0.04], 0.045, F(MARMOR), S.metall); }
  for (const s of [-1, 0, 1]) f.k(u + s * R * 0.66 - 0.035, u + s * R * 0.66 + 0.035, y, o, 0.02, 0.07, F(MARMOR), S.metall, 'h');
  for (let v = y + 1.1; v <= o + 0.01; v += 1.1) f.k(u - R, u + R, v - 0.035, v + 0.035, 0.02, 0.07, F(MARMOR), S.metall, 'h');
  f.k(u - 0.16, u + 0.16, o + R + 0.02, o + R + 0.42, 0, 0.22, F(CREME), S.stein, 'h', 0.05);   // keystone
  if (!innen) return;
  f.k(u - R, u + R, y, o, -0.42, -0.41, F('#cfe6f2'), S.glas, 'v'); for (let i = 0; i < 16; i++) { const a = -PI / 2 + i / 16 * PI, b = -PI / 2 + (i + 1) / 16 * PI; f.dreieck([u, o, -0.42], [u + Math.sin(a) * R, o + Math.cos(a) * R, -0.42], [u + Math.sin(b) * R, o + Math.cos(b) * R, -0.42], F('#cfe6f2'), S.glas, [0, 0, -1]); }
  for (const s of [-1, 0, 1]) f.k(u + s * R * 0.66 - 0.04, u + s * R * 0.66 + 0.04, y, o, -0.47, -0.43, F(MARMOR), S.metall, 'v');
  for (let v = y + 1.1; v <= o + 0.01; v += 1.1) f.k(u - R, u + R, v - 0.04, v + 0.04, -0.47, -0.43, F(MARMOR), S.metall, 'v');
  for (const s of [-1, 1]) f.k(u + s * (R + 0.12) - 0.2, u + s * (R + 0.12) + 0.2, y - 0.1, o + 0.1, -0.52, -0.43, F('#8f2f34'), S.tuch, 'v', 0.04);   // drapes
}
// the bank's mark: a gold ring, a rising sun and the M
const logo = (f, x, y, z, r) => {
  scheibe(f, x, y, z, r, MARMOR, S.stein); ring(f, x, y, z + 0.01, r, r * 0.11, GOLD);
  for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; f.stab([x + Math.sin(a) * r * 0.5, y - r * 0.05 + Math.cos(a) * r * 0.5, z + 0.012], [x + Math.sin(a) * r * 0.82, y - r * 0.05 + Math.cos(a) * r * 0.82, z + 0.012], r * 0.05, F(GOLD), S.messing); }
  schrift(f, 'M', x, y - r * 0.52, z + 0.03, r * 0.14, F('#ffd977'), S.leucht, 0.012, 1.1);
};
// a screen with something on it, facing +z: 'kurse' a rate table with a line, 'kameras' four camera views, 'konto' an account
function monitor(f, x, y, z, b, h, art, n = 0) {
  f.k(x - b / 2, x + b / 2, y, y + h, z - 0.05, z, F(EISEN), S.lack, '', 0.012); const i0 = x - b / 2 + 0.03, B = b - 0.06, q = (u0, u1, v0, v1, c, dz = 0.006) => f.k(i0 + u0 * B, i0 + u1 * B, y + 0.03 + v0 * (h - 0.06), y + 0.03 + v1 * (h - 0.06), z, z + dz, F(c), S.leucht, 'h');
  q(0, 1, 0, 1, art === 'kameras' ? '#0c1418' : '#10303c', 0.002);
  if (art === 'kameras') for (let i = 0; i < 4; i++) { const u = (i % 2) * 0.5, v = (i / 2 | 0) * 0.5; q(u + 0.02, u + 0.48, v + 0.03, v + 0.47, ['#2f4a44', '#3a4a52', '#34424a', '#2a3e3a'][i]); q(u + 0.04, u + 0.46, v + 0.05, v + 0.17, '#1a2a2c', 0.008); for (let k = 0; k < 3; k++) q(u + 0.1 + ((k * 7 + i * 3 + n) % 9) * 0.035, u + 0.13 + ((k * 7 + i * 3 + n) % 9) * 0.035, v + 0.17, v + 0.28, '#b8d0c8', 0.009); q(u + 0.04, u + 0.07, v + 0.4, v + 0.44, '#ff4a3a', 0.009); }
  else if (art === 'kurse') { q(0, 1, 0.84, 1, '#1f5a6a'); for (let r = 0; r < 5; r++) { q(0.05, 0.3 + (r * 3 % 4) * 0.03, 0.68 - r * 0.09, 0.72 - r * 0.09, '#d8f0f4'); q(0.5, 0.62, 0.68 - r * 0.09, 0.72 - r * 0.09, (r + n) % 3 ? '#8fe86a' : '#ff6a4a'); } let h0 = 0.12; for (let i = 0; i < 14; i++) { const h1 = 0.08 + ((i * 5 + n * 3) % 7) * 0.025 + i * 0.008; f.stab([i0 + B * (0.05 + i * 0.064), y + h * h0, z + 0.01], [i0 + B * (0.05 + (i + 1) * 0.064), y + h * h1, z + 0.01], 0.012, F('#6af0e0'), S.leucht); h0 = h1; } }
  else { q(0, 1, 0.8, 1, MARMOR); q(0.06, 0.4, 0.86, 0.93, '#ffd977', 0.008); for (let r = 0; r < 6; r++) { q(0.06, 0.34 + ((r * 5 + n) % 4) * 0.07, 0.64 - r * 0.1, 0.69 - r * 0.1, '#d8f0f4'); q(0.76, 0.94, 0.64 - r * 0.1, 0.69 - r * 0.1, '#8fe86a'); } }
}
const automat = (f, x) => an(f, x, 0.14, z1, 0, () => {
  f.k(-0.55, 0.55, 0, 2, 0, 0.4, F('#24323a'), S.metall, 'u', 0.05); f.k(-0.62, 0.62, 1.96, 2.12, 0, 0.52, F(GOLD), S.messing, '', 0.04);
  monitor(f, 0, 1.18, 0.45, 0.62, 0.44, 'konto', 1); schrift(f, '₵', 0.17, 1.24, 0.47, 0.022, F('#ffd977'), S.leucht, 0.006);
  f.k(-0.26, 0.26, 0.92, 1.0, 0.4, 0.55, F(STAHLF), S.metall, '', 0.02); for (let i = 0; i < 12; i++) f.k(-0.2 + (i % 4) * 0.1, -0.13 + (i % 4) * 0.1, 1.0, 1.02, 0.42 + (i / 4 | 0) * 0.04, 0.45 + (i / 4 | 0) * 0.04, F(EISEN), S.lack, 'u');
  f.k(0.28, 0.44, 0.7, 0.78, 0.4, 0.42, F(CYAN), S.leucht, 'h'); f.k(-0.3, 0.14, 0.55, 0.62, 0.4, 0.42, F('#0c0e14'), S.lack, 'h'); schrift(f, 'CASH', 0, 1.74, 0.42, 0.028, F(CREME), S.leucht, 0.008);
});
const helios = (f, x, y, z, a, b = 1.3, h = 2.2) => an(f, x, y, z, a, () => {
  f.k(-b / 2 - 0.08, b / 2 + 0.08, -0.08, h + 0.08, 0, 0.12, F(EISEN), S.metall, 'h', 0.02); f.k(-b / 2, b / 2, 0, h, 0.12, 0.13, F('#12324a'), S.leucht, 'h');
  scheibe(f, 0, h * 0.68, 0.135, b * 0.19, '#ffb23c', S.leucht, 16); for (let i = 0; i < 10; i++) { const w = i / 10 * 2 * PI; f.stab([Math.sin(w) * b * 0.24, h * 0.68 + Math.cos(w) * b * 0.24, 0.135], [Math.sin(w) * b * 0.34, h * 0.68 + Math.cos(w) * b * 0.34, 0.135], 0.04, F('#ffb23c'), S.leucht); }
  schrift(f, 'HELIOS', 0, h * 0.3, 0.14, b * 0.03, F('#f4f8ff'), S.leucht, 0.008); for (let k = 0; k < 3; k++) f.k(-b * 0.32, b * (0.32 - k * 0.12), h * 0.2 - k * 0.09, h * 0.2 - k * 0.09 + 0.035, 0.13, 0.135, F(CYAN), S.leucht, 'h');
});

function aussen(f) {
  for (const [a, b, y0, y1, c, d, col, st] of BAU) if (col) f.k(a, b, y0, y1, c, d, F(col), st, y0 <= FL ? 'u' : '', Math.min(b - a, y1 - y0, d - c) < 1.3 && y1 - y0 < 1.3 && b - a < 17 ? 0.025 : 0);
  const seiten = [[x0, z1, 0, x1 - x0, [2.0, 4.3, 11.5, 13.8]], [x1, z1, PI / 2, z1 - z0, [2.6, 6.2, 9.8, 13.4, 17.0, 20.6]], [x1, z0, PI, x1 - x0, []], [x0, z0, -PI / 2, z1 - z0, []]];
  seiten.forEach(([x, z, a, l, wo], i) => an(f, x, 0, z, a, () => {
    // the marble foot, the gold band over it, the cornice and its teeth
    for (const [p, q] of i === 0 ? [[0, 5.4], [10.4, l]] : i === 3 ? [[0, 8.8], [10.4, l]] : [[0, l]]) { f.k(p, q, 0.14, 1.3, 0, 0.1, F(MARMOR), S.stein, 'uh', 0.02); f.k(p, q, 1.3, 1.38, 0, 0.14, F(GOLD), S.messing, 'h'); }
    f.k(-0.15, l + 0.15, 6.9, 7.3, 0, 0.18, F(MARMOR), S.stein, 'h', 0.03); f.k(-0.3, l + 0.3, DACH - 0.35, DACH + 0.02, 0, 0.42, F(CREME), S.stein, 'h', 0.05);
    for (let u = 0.3; u < l - 0.2; u += 0.55) f.k(u, u + 0.22, DACH - 0.6, DACH - 0.35, 0, 0.28, F(CREME), S.stein, 'h');
    for (const u of wo) { fenster(f, u, 1.7, 1.6, 3.6, i !== 1 || z1 - u > -73); f.k(u - 0.8, u + 0.8, 7.6, 8.5, 0, 0.03, F('#2c5262'), S.glas, 'h'); f.k(u - 0.95, u + 0.95, 8.5, 8.66, 0, 0.16, F(CREME), S.stein, 'h', 0.02); f.k(u - 0.04, u + 0.04, 7.6, 8.5, 0.02, 0.06, F(MARMOR), S.metall, 'h'); }
    // pilasters between the windows, with a base and a capital
    const P = i === 0 ? [0.55, 5.6, 10.2, l - 0.55] : i === 1 ? [0.55, 4.4, 8, 11.6, 15.2, 18.8, l - 0.55] : [0.55, l / 2, l - 0.55];
    for (const u of P) { f.k(u - 0.3, u + 0.3, 1.38, 6.9, 0, 0.2, F('#f0e5cb'), S.stein, 'h', 0.04); for (const du of [-0.14, 0.02]) f.k(u + du, u + du + 0.12, 1.9, 6.2, 0.2, 0.23, F('#d5c6a6'), S.stein, 'h'); f.k(u - 0.4, u + 0.4, 6.4, 6.9, 0, 0.3, F(CREME), S.stein, 'h', 0.08); f.k(u - 0.36, u + 0.36, 6.5, 6.6, 0.3, 0.33, F(GOLD), S.messing, 'h'); f.k(u - 0.4, u + 0.4, 1.38, 1.7, 0, 0.3, F(CREME), S.stein, 'h', 0.05); }
  }));
  // inside the outer walls: plaster with a dark wainscot of marble and a gold line
  for (const [a, b, c, d] of [[IX0, IX0 + 0.02, -68, IZ1], [IX1 - 0.02, IX1, -68, IZ1], [IX0, BANK.tuer[0], IZ1 - 0.02, IZ1], [BANK.tuer[1], IX1, IZ1 - 0.02, IZ1]]) { f.k(a, b, FL, FL + 1.2, c, d, F(MARMOR), S.stein, 'u'); f.k(a - 0.012, b + 0.012, FL + 1.2, FL + 1.28, c - 0.012, d + 0.012, F(GOLD), S.messing); }
}
function front(f) {
  const u = MX - x0;
  an(f, x0, 0, z1, 0, () => {
    // the portal: two columns, the gable, the clock, the name in gold and both heavy doors standing open
    for (const s of [-1, 1]) { const c = u + s * 2.05; f.zyl(c, 0.42, FL - 0.6, FL - 0.3, 0.42, 0.42, 12, F(MARMOR), S.stein); f.zyl(c, 0.42, FL - 0.3, 4.3, 0.3, 0.25, 12, F('#f4ead2'), S.stein, ''); f.k(c - 0.4, c + 0.4, 4.3, 4.55, 0, 0.84, F(CREME), S.stein, '', 0.06); f.k(c - 0.33, c + 0.33, 4.18, 4.3, 0.1, 0.75, F(GOLD), S.messing); }
    f.k(u - 2.6, u + 2.6, 4.55, 5.35, 0, 0.6, F(CREME), S.stein, '', 0.05); f.k(u - 2.4, u + 2.4, 4.66, 5.24, 0.6, 0.62, F(MARMOR), S.stein, 'h'); schrift(f, 'MERIDIAN BANK', u, 4.8, 0.65, 0.06, F('#ffd977'), S.leucht, 0.03);
    f.dreieck([u - 2.7, 5.35, 0.5], [u + 2.7, 5.35, 0.5], [u, 6.9, 0.5], F(CREME), S.stein, [0, 0, 1]); for (const s of [-1, 1]) f.stab([u + s * 2.75, 5.35, 0.55], [u, 6.95, 0.55], 0.18, F(MARMOR), S.stein);
    // the old clock above the entrance
    scheibe(f, u, 5.95, 0.53, 0.44, PAPIER, S.lack); ring(f, u, 5.95, 0.55, 0.48, 0.1, GOLD); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; f.stab([u + Math.sin(a) * 0.32, 5.95 + Math.cos(a) * 0.32, 0.56], [u + Math.sin(a) * 0.4, 5.95 + Math.cos(a) * 0.4, 0.56], 0.03, F(EISEN), S.metall); } f.stab([u, 5.95, 0.57], [u - 0.17, 6.06, 0.57], 0.045, F(EISEN), S.metall); f.stab([u, 5.95, 0.57], [u + 0.04, 6.29, 0.57], 0.03, F(EISEN), S.metall); f.kugel(u, 5.95, 0.58, 0.04, 6, F(GOLD), S.messing);
    for (const s of [-1, 1]) f.k(u + s * 1.6 - 0.14, u + s * 1.6 + 0.14, FL, 4.14, 0, 0.14, F(CREME), S.stein, 'h', 0.03);
    f.k(u - 1.5, u + 1.5, 4.14, 4.4, 0, 0.16, F(MARMOR), S.stein, 'h', 0.03);
    for (const s of [-1, 1]) { const c = u + s * 1.46; f.k(c - 0.05, c + 0.05, FL, FL + 3.35, -1.7, -0.42, F('#3a2418'), S.holz, 'u', 0.02); for (const [y, h] of [[0.25, 0.9], [1.35, 1.7]]) f.k(c - s * 0.07 - 0.012, c - s * 0.07 + 0.012, FL + y, FL + y + h, -1.56, -0.56, F(HOLZF), S.holz, '', 0.008); f.stab([c - s * 0.12, FL + 1.0, -1.5], [c - s * 0.12, FL + 1.6, -1.5], 0.05, F(GOLD), S.messing); }
    // lanterns, and the plate of the house
    for (const s of [-1, 1]) { const c = u + s * 2.75; f.stab([c, 2.9, 0], [c, 3.1, 0.3], 0.06, F(EISEN), S.metall); f.k(c - 0.14, c + 0.14, 3.1, 3.5, 0.16, 0.44, F('#ffe2a0'), S.leucht, ''); f.k(c - 0.17, c + 0.17, 3.5, 3.58, 0.13, 0.47, F(GOLD), S.messing); f.k(c - 0.17, c + 0.17, 3.04, 3.1, 0.13, 0.47, F(GOLD), S.messing); }
    f.k(u + 2.55, u + 3.35, 1.6, 2.1, 0.02, 0.06, F(GOLD), S.messing, 'h', 0.02); schrift(f, 'EST 1904', u + 2.95, 1.82, 0.07, 0.016, F('#4a3410'), S.lack, 0.008);
  });
  // the steps' golden rails and the red runner up to the door
  for (const x of [-21.45, -16.35]) { for (const z of [z1 + 0.05, z1 + 0.82]) { const y = z > z1 + 0.5 ? 0.14 : FL; f.stab([x, y, z], [x, y + 0.95, z], 0.06, F(GOLD), S.messing); f.kugel(x, y + 1.0, z, 0.075, 7, F(GOLD), S.messing); } f.stab([x, FL + 0.92, z1 + 0.05], [x, 1.09, z1 + 0.82], 0.07, F(GOLD), S.messing); }
  for (const [y, c, d] of [[FL, z1 - 0.4, z1], [FL - 0.2, z1, z1 + 0.4], [FL - 0.4, z1 + 0.4, z1 + 0.8]]) boden(f, MX - 0.9, MX + 0.9, c, d, y, ROT, S.stoff);
  for (const x of BANK.automaten) automat(f, x);
  helios(f, -25.7, 2.2, z1 + 0.22, 0, 1.0, 1.9); helios(f, -12.1, 2.2, z1 + 0.22, 0, 1.0, 1.9); helios(f, x1 + 0.22, 2.4, -77, PI / 2, 1.8, 2.8);
  // the little square: paving, the fountain, two planters and two bollard lamps
  for (let x = x0, i = 0; x < x1 - 0.1; x += 1.05, i++) for (let z = z1, j = 0; z < -51.1; z += 1.05, j++) f.k(x, Math.min(x1, x + 1.02), 0.14, 0.148, z, Math.min(-51, z + 1.02), F((i + j) % 2 ? '#c9bca4' : '#a9a096'), S.stein, 'u');
  const [bx, bz] = BANK.brunnen;
  f.zyl(bx, bz, 0.14, 0.62, 1.2, 1.2, 20, F(CREME), S.stein, ''); f.zyl(bx, bz, 0.62, 0.74, 1.3, 1.3, 20, F(MARMOR), S.stein); f.zyl(bx, bz, 0.741, 0.745, 1.08, 1.08, 20, F('#63c4d8'), S.glas);
  f.zyl(bx, bz, 0.74, 1.6, 0.2, 0.13, 10, F(CREME), S.stein, ''); f.zyl(bx, bz, 1.6, 1.74, 0.25, 0.55, 14, F(CREME), S.stein); f.zyl(bx, bz, 1.741, 1.745, 0.48, 0.48, 14, F('#63c4d8'), S.glas); f.zyl(bx, bz, 1.74, 2.05, 0.08, 0.06, 8, F(GOLD), S.messing); f.kugel(bx, 2.13, bz, 0.12, 9, F(GOLD), S.messing);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI, c = Math.cos(a), s = Math.sin(a); f.stab([bx, 2.2, bz], [bx + c * 0.34, 2.3, bz + s * 0.34], 0.03, F('#d8f8ff'), S.glas); f.stab([bx + c * 0.34, 2.3, bz + s * 0.34], [bx + c * 0.52, 1.76, bz + s * 0.52], 0.035, F('#bfeef8'), S.glas); f.stab([bx + c * 0.55, 1.68, bz + s * 0.55], [bx + c * 0.82, 0.76, bz + s * 0.82], 0.03, F('#bfeef8'), S.glas); }
  for (const x of [-26.1, -11.8]) { f.zyl(x, -51.9, 0.14, 0.7, 0.34, 0.4, 10, F(MARMOR), S.stein); pflanze(f, x, 0.4, -51.9, 1.4); }
  for (const x of [-21.6, -16.2]) { f.zyl(x, -51.5, 0.14, 1.0, 0.09, 0.07, 8, F(EISEN), S.metall); f.kugel(x, 1.1, -51.5, 0.13, 9, F('#ffe2a0'), S.leucht); }
}

const leuchter = (f, x, y, z) => {
  f.stab([x, DACH - 0.3, z], [x, y + 0.6, z], 0.05, F(GOLD), S.messing); f.kugel(x, y + 0.55, z, 0.16, 9, F(GOLD), S.messing);
  for (const [r, v, n] of [[1.15, 0, 12], [0.65, 0.42, 8]]) { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, P = (w) => [x + Math.cos(w) * r, y + v, z + Math.sin(w) * r]; f.stab(P(a), P(b), 0.05, F(GOLD), S.messing); f.stab([x, y + v + 0.35, z], P(a), 0.025, F(GOLD), S.messing); const [px, py, pz] = P(a); f.zyl(px, pz, py, py + 0.18, 0.03, 0.03, 6, F(PAPIER), S.lack); f.zyl(px, pz, py + 0.18, py + 0.31, 0.045, 0.004, 5, F('#ffe9b0'), S.leucht, ''); f.stab([px, py, pz], [px, py - 0.18, pz], 0.022, F('#e8f8ff'), S.glas); f.zyl(px, pz, py - 0.3, py - 0.18, 0.004, 0.038, 5, F('#e8f8ff'), S.glas, ''); } }
  f.kugel(x, y - 0.25, z, 0.13, 9, F('#e8f8ff'), S.glas);
};
// the decorated ceiling: a gilded coffer grid, sunbursts where the chandeliers hang; the fan and the great clock upstairs
function decke(f) {
  const y = DACH - 0.3;
  for (let x = IX0 + 0.1; x < IX1; x += 2.5) f.k(x - 0.09, x + 0.09, y - 0.16, y, -66.6, IZ1, F(CREME), S.stein, 'o');
  for (let z = IZ1 - 0.1; z > -66.7; z -= 2.33) { f.k(IX0, IX1, y - 0.12, y, z - 0.09, z + 0.09, F(CREME), S.stein, 'o'); f.k(IX0, IX1, y - 0.15, y - 0.12, z - 0.02, z + 0.02, F(GOLD), S.messing); }
  for (const z of [-60.6, -64.8]) { f.zyl(MX, z, y - 0.2, y - 0.19, 1.5, 1.5, 24, F(MARMOR), S.stein, 'ou'); for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI; f.stab([MX + Math.cos(a) * 0.3, y - 0.22, z + Math.sin(a) * 0.3], [MX + Math.cos(a) * (i % 2 ? 1.05 : 1.45), y - 0.22, z + Math.sin(a) * (i % 2 ? 1.05 : 1.45)], 0.055, F(GOLD), S.messing); } }
  an(f, MX, 7.0, -73.17, 0, () => {
    for (let i = -6; i <= 6; i++) f.stab([Math.sin(i * 0.22) * 1.05, Math.cos(i * 0.22) * 1.05, 0.02], [Math.sin(i * 0.22) * (i % 2 ? 1.6 : 1.95), Math.cos(i * 0.22) * (i % 2 ? 1.6 : 1.95), 0.02], 0.09, F(GOLD), S.messing);
    scheibe(f, 0, 0, 0.04, 0.92, PAPIER, S.lack, 32); ring(f, 0, 0, 0.07, 0.98, 0.16, GOLD, S.messing, 32); ring(f, 0, 0, 0.08, 1.1, 0.06, MARMOR, S.metall, 32);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; f.stab([Math.sin(a) * 0.68, Math.cos(a) * 0.68, 0.08], [Math.sin(a) * 0.82, Math.cos(a) * 0.82, 0.08], i % 3 ? 0.035 : 0.075, F(EISEN), S.metall); }
    f.stab([0, 0, 0.1], [-0.36, 0.22, 0.1], 0.08, F(EISEN), S.metall); f.stab([0, 0, 0.11], [0.08, 0.66, 0.11], 0.05, F(EISEN), S.metall); f.kugel(0, 0, 0.13, 0.08, 8, F(GOLD), S.messing);
  });
  for (const x of [-23.6, -14.2]) logo(f, x, 7.0, -73.15, 0.7);
  // stepped art deco panels on the side walls
  for (const z of [-59.9, -63, -66]) for (const [x, a] of [[IX0 + 0.02, PI / 2], [IX1 - 0.02, -PI / 2]]) an(f, x, 6.0, z, a, () => { for (const [b, h] of [[0.9, 0], [0.6, 0.35], [0.3, 0.7]]) f.k(-b / 2, b / 2, h, h + 1.3, 0, 0.03 + h * 0.03, F(h ? '#c9a24a' : MARMOR), h ? S.messing : S.stein, 'h'); });
}
function halle(f) {
  // black and white tiles, a gold compass in the middle
  for (let x = IX0, i = 0; x < IX1 - 0.05; x += 0.76, i++) for (let z = IZ1, j = 0; z > -68 + 0.05; z -= 0.76, j++) boden(f, x, Math.min(IX1, x + 0.76), Math.max(-68, z - 0.76), z, FL, (i + j) % 2 ? '#22242c' : '#ece6da');
  f.zyl(MX, -60.7, FL + 0.009, FL + 0.014, 1.15, 1.15, 28, F(GOLD), S.messing); f.zyl(MX, -60.7, FL + 0.014, FL + 0.018, 1.02, 1.02, 28, F(MARMOR), S.stein);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI, r = i % 2 ? 0.55 : 0.96, P = (w, q) => [MX + Math.sin(w) * q, FL + 0.021, -60.7 - Math.cos(w) * q]; f.dreieck(P(a - 0.4, 0.2), P(a, r), P(a + 0.4, 0.2), F(GOLD), S.messing, [0, 1, 0]); }
  for (const [x, z] of [[MX, -60.6], [MX, -64.8]]) leuchter(f, x, 6.6, z);
  decke(f);
  // the three counters: fluted front, brass posts in the glass, a teller's desk behind, a number over each
  for (let x = -23.7; x < IX1 - 0.3; x += 0.42) f.k(x, x + 0.3, FL + 0.18, FL + 0.95, -67.1, -67.06, F('#8a5634'), S.holz, 'h', 0.015);
  f.k(-23.8, IX1, FL, FL + 0.14, -67.1, -67.03, F(MARMOR), S.stein, 'u');
  for (let x = -23.8; x <= IX1; x += 1.23) f.k(x - 0.035, x + 0.035, FL + 1.2, FL + 2.42, -67.54, -67.48, F(GOLD), S.messing);
  f.k(-23.8, IX1, FL + 2.4, FL + 2.5, -67.56, -67.46, F(GOLD), S.messing);
  BANK.schalter.forEach((x, i) => {
    f.k(x - 0.45, x + 0.45, FL + 1.2, FL + 1.21, -67.4, -67.02, F(GOLD), S.messing, 'u'); ring(f, x, FL + 1.75, -67.46, 0.16, 0.035, GOLD);
    an(f, x, FL + 2.55, -67.45, 0, () => { tafel(f, 0.9, 0.3, '#14252c', GOLD); schrift(f, ['1', '2', '4'][i], -0.24, 0.07, 0.04, 0.04, F(CREME), S.leucht, 0.008); f.k(0.02, 0.34, 0.1, 0.2, 0.03, 0.035, F(i === 1 ? '#ff6a4a' : '#8fe86a'), S.leucht, 'h'); });
    an(f, x + 0.55, FL + 1.26, -67.85, PI, () => monitor(f, 0, 0, 0, 0.5, 0.34, 'konto', i)); f.k(x + 0.3, x + 0.8, FL + 1.26, FL + 1.6, -67.83, -67.82, F('#24323a'), S.lack); tastatur(f, x - 0.1, FL + 1.2, -67.82); tischlampe(f, x - 0.8, FL + 1.2, -67.6, MARMOR); stapel(f, x + 0.9, FL + 1.2, -67.7, 3);
    f.kugel(x + 0.35, FL + 1.24, -67.12, 0.06, 8, F(GOLD), S.messing, 0.7); stuhl(f, x, FL, -68.7, 0, MARMOR);
    for (let k = 0; k < 3; k++) f.k(x - 0.6 + k * 0.2, x - 0.45 + k * 0.2, FL + 1.2, FL + 1.24, -67.95, -67.82, F(SCHEIN), S.stoff, 'u');
  });
  // the queue: brass posts with red ropes before the middle window, the ticket machine and the digital board
  for (const x of [-19.1, -16.5]) { let vor = null; for (let z = -66.2; z <= -63.9; z += 1.1) { f.zyl(x, z, FL, FL + 0.05, 0.17, 0.15, 8, F(GOLD), S.messing); f.stab([x, FL, z], [x, FL + 0.98, z], 0.055, F(GOLD), S.messing); f.kugel(x, FL + 1.02, z, 0.055, 6, F(GOLD), S.messing); if (vor !== null) for (let i = 0; i < 6; i++) { const h = (w) => FL + 0.94 - Math.sin(w * PI) * 0.14; f.stab([x, h(i / 6), vor + i / 6 * 1.1], [x, h((i + 1) / 6), vor + (i + 1) / 6 * 1.1], 0.045, F(ROT), S.stoff); } vor = z; } }
  an(f, -16.75, FL, -58.8, 0, () => { f.k(-0.25, 0.25, 0, 1.3, -0.2, 0.2, F('#1f2f3a'), S.metall, 'u', 0.05); schirm(f, 0, 0.82, 0.215, 0.36, 0.3, '#8fe8d8'); f.k(-0.1, 0.1, 0.55, 0.62, 0.2, 0.22, F(PAPIER), S.stoff, 'h'); });
  an(f, MX, 3.95, -66.5, 0, () => { tafel(f, 2.6, 0.5, '#10161e'); schrift(f, 'A-42   2', 0, 0.14, 0.045, 0.055, F('#ffb23c'), S.leucht, 0.008); });
  // red benches, tall plants, a writing desk with forms, the slip bin, paintings of the founders
  for (const [a, b, c] of [[-25.9, -23.9, -57.9], [-16.2, -14.4, -57.9], [-19.8, -18, -62.9]]) { f.k(a, b, FL + 0.28, FL + 0.5, c - 0.3, c + 0.3, F(ROT), S.stoff, '', 0.07); for (const x of [a + 0.1, b - 0.18]) f.k(x, x + 0.08, FL, FL + 0.28, c - 0.24, c + 0.24, F(GOLD), S.messing); if (c > -60) f.k(a, b, FL + 0.5, FL + 1.05, c + 0.18, c + 0.3, F(ROT), S.stoff, '', 0.05); }
  for (const [x, z] of [[-25.8, -59.4], [-20.9, -58], [-16.9, -57.9], [-25.8, -66.4], [-13.9, -66.4], [-11.9, -58.2]]) { f.zyl(x, z, FL, FL + 0.5, 0.2, 0.28, 10, F(MARMOR), S.stein); pflanze(f, x, FL + 0.25, z, 1.5); }
  f.k(-25.4, -23.6, FL + 0.95, FL + 1.05, -64.7, -63.9, F(HOLZF), S.holz, '', 0.03); for (const x of [-25.3, -23.8]) f.k(x, x + 0.1, FL, FL + 0.95, -64.6, -64, F(GOLD), S.messing);
  for (const x of [-25, -24.5, -24]) { stapel(f, x, FL + 1.05, -64.3, 3, 0.2, 0.28); f.stab([x + 0.15, FL + 1.07, -64.2], [x + 0.27, FL + 1.12, -64.35], 0.015, F(EISEN), S.metall); }
  an(f, IX0 + 0.02, 2.4, -60.5, PI / 2, () => { tafel(f, 1.3, 1.6, '#3a4a3a', GOLD); foto(f, 0, 0.25, 0.04, '#27403a', 0.8, 1.1); });
  an(f, IX0 + 0.02, 1.9, -67, PI / 2, () => { monitor(f, 0, 0, 0.06, 1.7, 1.1, 'kurse'); schrift(f, 'RATES', 0, 1.18, 0.05, 0.03, F(GOLD), S.leucht, 0.008); });
  for (const z of [-59.2, -63.4]) helios(f, IX1 - 0.02, 2.3, z, -PI / 2, 0.9, 1.3);
  // sconces along the side walls
  for (const z of [-58.6, -61.6, -65]) for (const [x, s] of [[IX0, 1], [IX1, -1]]) { f.stab([x, 3.7, z], [x + s * 0.22, 3.85, z], 0.05, F(GOLD), S.messing); f.zyl(x + s * 0.22, z, 3.85, 4.1, 0.08, 0.14, 8, F('#ffe9b0'), S.leucht, 'o'); }
}
function galerie(f) {
  // the edge of the upper floor, its gilded rail, the stair's runner and hand rail
  f.k(-23.8, -13.3, OG - 0.32, OG, -66.6, -66.5, F(MARMOR), S.stein); f.k(-23.85, -23.75, OG - 0.32, OG, -66.6, IZ1, F(MARMOR), S.stein);
  for (let x = -23.6; x < -13.3; x += 0.34) f.stab([x, OG, -66.6], [x, OG + 1, -66.6], 0.035, F(GOLD), S.messing);
  f.k(-23.85, -13.3, OG + 0.98, OG + 1.06, -66.65, -66.55, F(GOLD), S.messing, '', 0.02); f.k(-23.85, -23.75, OG + 0.98, OG + 1.06, -66.6, IZ1, F(GOLD), S.messing, '', 0.02);   // hand rail
  for (let z = -66.4; z < IZ1; z += 0.34) f.stab([-23.8, OG, z], [-23.8, OG + 1, z], 0.035, F(GOLD), S.messing);
  for (let k = 0; k < 16; k++) { const l = 7.6 / 16, s = -59 - k * l; boden(f, -12.9, -11.8, s - l, s, FL + (k + 1) * (OG - FL) / 16, ROT, S.stoff); }
  f.stab([-13.3, FL + 1.2, -59], [-13.3, OG + 1, -66.6], 0.08, F(GOLD), S.messing); for (let i = 0; i <= 5; i++) { const z = -59 - i * 1.52, y = FL + i * (OG - FL) / 5; f.stab([-13.3, y, z], [-13.3, y + 1.15, z], 0.05, F(GOLD), S.messing); }
  for (const x of [-25.85, -23.8]) { f.zyl(x, -62.05, FL, FL + 0.2, 0.28, 0.28, 10, F(MARMOR), S.stein); f.zyl(x, -62.05, OG - 0.5, OG - 0.25, 0.18, 0.28, 10, F(GOLD), S.messing, ''); }
  for (const x of [-25, -21.5, -17.8, -14.1]) lampe(f, x, OG - 0.34, -68.6);
  // upstairs: the advisers' desks, shelves of ledgers, armchairs on the west gallery
  for (const x of [-23.4, -19.4, -15.4]) {
    f.k(x, x + 1.9, OG + 0.72, OG + 0.8, -71.4, -70.4, F(HOLZF), S.holz, '', 0.025); for (const p of [x + 0.1, x + 1.72]) f.k(p, p + 0.08, OG, OG + 0.72, -71.3, -70.5, F(EISEN), S.metall);
    monitor(f, x + 0.55, OG + 0.88, -71.1, 0.55, 0.38, x < -20 ? 'konto' : 'kurse', Math.round(-x)); f.stab([x + 0.55, OG + 0.8, -71.15], [x + 0.55, OG + 0.9, -71.15], 0.05, F(EISEN), S.metall); tastatur(f, x + 0.55, OG + 0.8, -70.75); tischlampe(f, x + 1.5, OG + 0.8, -71.1, MARMOR); tasse(f, x + 1.25, OG + 0.8, -70.65, PAPIER); stapel(f, x + 1.6, OG + 0.8, -70.6, 4);
    stuhl(f, x + 0.6, OG, -71.95, 0, MARMOR); stuhl(f, x + 1.1, OG, -69.7, PI, ROT);
  }
  for (const x of [-24.3, -20.3, -16.3, -12.6]) an(f, x, OG, -73.18, 0, () => regal(f, 1.9, 1.6, 3, Math.round(-x)));
  for (const z of [-59.5, -63.8]) { f.k(-25.9, -25.0, OG + 0.15, OG + 0.55, z - 0.45, z + 0.45, F(MARMOR), S.stoff, '', 0.1); f.k(-26.15, -25.85, OG + 0.15, OG + 1.15, z - 0.45, z + 0.45, F(MARMOR), S.stoff, '', 0.1); pflanze(f, -25.7, OG, z - 1.3, 1.1); }
  for (const x of [-22, -15.5]) lampe(f, x, DACH - 0.4, -70);
  lampe(f, -25, DACH - 0.4, -61);
}
function buero(f) {
  // glass walls in brass frames, the manager's desk, a globe, the safe key cabinet
  for (const [a, b] of [[-73.2, -71], [-69.5, -68]]) { for (const z of [a, b]) f.k(-16.45, -16.35, FL, FL + 2.9, z - 0.04, z + 0.04, F(GOLD), S.messing); for (const y of [0.05, 2.86]) f.k(-16.45, -16.35, FL + y, FL + y + 0.08, a, b, F(GOLD), S.messing); }
  an(f, -16.4, FL + 2.5, -70.25, -PI / 2, () => { tafel(f, 1.3, 0.3, '#14252c', GOLD); schrift(f, 'MANAGER', 0, 0.08, 0.04, 0.028, F(CREME), S.leucht, 0.008); });
  boden(f, -15.6, -11.9, -72.6, -69.4, FL, '#7a2a30', S.stoff);
  an(f, -13.9, FL + 0.9, -71.3, 0, () => monitor(f, 0, 0, 0, 0.6, 0.4, 'konto', 2)); tastatur(f, -13.9, FL + 0.82, -70.85); tischlampe(f, -12.7, FL + 0.82, -71.3, MARMOR); stapel(f, -12.9, FL + 0.82, -70.75, 6); foto(f, -14.4, FL + 0.82, -71.2, '#6a9a44');
  stuhl(f, -13.5, FL, -72.2, 0, '#4a2a1c'); stuhl(f, -14.1, FL, -69.8, PI, ROT); stuhl(f, -12.8, FL, -69.8, PI, ROT);
  an(f, -15.3, FL, -73.18, 0, () => regal(f, 1.7, 2.4, 4, 3)); an(f, -12.6, FL + 1.3, -73.18, 0, () => { tafel(f, 1.2, 0.8, '#c9d4c0', GOLD); for (let i = 0; i < 7; i++) f.k(-0.5 + i * 0.15, -0.42 + i * 0.15, 0.1, 0.2 + (i * 3 % 5) * 0.1, 0.03, 0.034, F(MARMOR), S.stoff, 'h'); });
  f.zyl(-11.9, -72.6, FL, FL + 0.9, 0.04, 0.04, 6, F(GOLD), S.messing); f.kugel(-11.9, FL + 1.12, -72.6, 0.26, 12, F('#3f7f9a'), S.lack); ring(f, -11.9, FL + 1.12, -72.6, 0.3, 0.025, GOLD);
  an(f, IX1 - 0.02, FL + 1.3, -71.9, -PI / 2, () => { for (let i = 0; i < 4; i++) monitor(f, (i % 2) * 0.75 - 0.37, (i / 2 | 0) * 0.52, 0.06, 0.72, 0.49, 'kameras', i); });
  lampe(f, -13.9, OG - 0.34, -70.8);
  // staff side of the counters: cabinets and the money trolley
  for (let x = -25.9; x < -24.9; x += 0.5) { f.k(x, x + 0.46, FL, FL + 1.5, -73.18, -72.6, F(STAHLF), S.metall, 'u', 0.03); for (let k = 0; k < 4; k++) f.k(x + 0.12, x + 0.34, FL + 0.2 + k * 0.36, FL + 0.24 + k * 0.36, -72.6, -72.58, F(EISEN), S.metall); }
  an(f, -21, FL, -70.4, 0.3, () => { f.k(-0.55, 0.55, 0.25, 0.33, -0.3, 0.3, F(STAHLF), S.metall); f.k(-0.55, 0.55, 0.75, 0.83, -0.3, 0.3, F(STAHLF), S.metall); for (const [x, z] of [[-0.5, -0.25], [0.46, -0.25], [-0.5, 0.21], [0.46, 0.21]]) { f.k(x, x + 0.04, 0.05, 1.0, z, z + 0.04, F(STAHLF), S.metall); f.kugel(x + 0.02, 0.06, z + 0.02, 0.06, 6, F(EISEN), S.lack); } for (let i = 0; i < 6; i++) f.k(-0.45 + (i % 3) * 0.32, -0.19 + (i % 3) * 0.32, 0.83, 0.95 + (i % 2) * 0.05, -0.18 + (i / 3 | 0) * 0.2, -0.04 + (i / 3 | 0) * 0.2, F(SCHEIN), S.stoff, 'u', 0.02); });
  // the back door and its sign, inside and out
  for (const [x, a] of [[IX0 + 0.02, PI / 2], [x0 - 0.02, -PI / 2]]) an(f, x, FL + 2.7, BANK.hinten.z, a, () => { tafel(f, 0.8, 0.3, '#2f7a4a'); schrift(f, 'EXIT', 0, 0.08, 0.04, 0.035, F('#eafff0'), S.leucht, 0.01); });
  for (const z of [-72.2, -70.6]) f.k(x0 - 0.05, IX0 + 0.05, FL, FL + 2.6, z - 0.07, z + 0.07, F(EISEN), S.metall);
  f.k(x0 - 1.2, x0 - 0.14, FL, FL + 2.5, -70.6, -70.52, F('#2f4a42'), S.metall, '', 0.02);   // the steel door, swung open outside
}

const BOXEN = ['#aab2be', '#9aa3b0', '#b9c0ca'];
function faecher(f, b, reihen, spalten) {   // a wall of deposit boxes: x along, out +z
  const w = b / spalten;
  for (let i = 0; i < spalten; i++) for (let j = 0; j < reihen; j++) { const x = -b / 2 + i * w, y = 0.2 + j * 0.27; f.k(x + 0.015, x + w - 0.015, y, y + 0.25, 0, 0.03, F(BOXEN[(i * 7 + j * 3) % 3]), S.metall, 'h', 0.008); f.k(x + w * 0.5 - 0.02, x + w * 0.5 + 0.02, y + 0.1, y + 0.14, 0.03, 0.045, F(GOLD), S.messing, 'h'); f.k(x + w * 0.3, x + w * 0.7, y + 0.18, y + 0.21, 0.03, 0.033, F(PAPIER), S.lack, 'h'); if ((i + j * 5) % 11 === 0) f.k(x + 0.05, x + w - 0.05, y + 0.18, y + 0.21, 0.03, 0.035, F(CYAN), S.leucht, 'h'); }
}
const barren = (f, x, y, z, n) => { for (let j = 0, k = n; k > 0; j++, k--) for (let i = 0; i < k; i++) f.k(x + (i - k / 2) * 0.2, x + (i - k / 2) * 0.2 + 0.18, y + j * 0.085, y + j * 0.085 + 0.08, z - 0.09, z + 0.09, F(i % 2 ? BARREN : '#ffd15a'), S.messing, 'u', 0.015); };
const geld = (f, x, y, z, nx, nz, ny) => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (let k = 0; k < ny - ((i + j) % 2); k++) { const a = x + i * 0.2, c = z + j * 0.12; f.k(a, a + 0.18, y + k * 0.06, y + k * 0.06 + 0.055, c, c + 0.1, F(SCHEIN), S.stoff, 'u'); f.k(a + 0.07, a + 0.11, y + k * 0.06, y + k * 0.06 + 0.057, c - 0.002, c + 0.102, F(PAPIER), S.stoff, 'u'); } };
function tresor(f) {
  for (let x = IX0, i = 0; x < IX1 - 0.05; x += 0.9, i++) for (let z = IZ0, j = 0; z < -73.65; z += 0.9, j++) boden(f, x, Math.min(IX1, x + 0.9), z, Math.min(-73.6, z + 0.9), FL, (i + j) % 2 ? '#4a5262' : '#5a6274', S.metall);
  // the deposit boxes on two walls, a viewing table with an open box
  an(f, IX0 + 0.5, FL, -77.1, PI / 2, () => faecher(f, 5.8, 8, 14)); an(f, -22.8, FL, IZ0 + 0.5, 0, () => faecher(f, 5.4, 8, 13));
  f.k(-23.2, -21.6, FL + 0.82, FL + 0.9, -77.4, -76.4, F(HOLZF), S.holz); for (const x of [-23.1, -21.8]) f.k(x, x + 0.1, FL, FL + 0.82, -77.3, -76.5, F(GOLD), S.messing);
  f.k(-22.9, -22.3, FL + 0.9, FL + 1.02, -77.1, -76.7, F(STAHLF), S.metall); geld(f, -22.85, FL + 1.02, -77.05, 2, 2, 2); for (let i = 0; i < 7; i++) f.kugel(-22.0 + (i % 3) * 0.08, FL + 0.93, -76.9 + i * 0.04, 0.035, 6, F(['#e8468a', '#6af0e0', '#ffd15a'][i % 3]), S.glas); tischlampe(f, -21.8, FL + 0.9, -77.2, MARMOR);
  an(f, -23.8, FL + 2.85, -73.62, PI, () => { tafel(f, 1.6, 0.32, '#14252c', GOLD); schrift(f, 'DEPOSIT BOXES', 0, 0.09, 0.04, 0.019, F(CREME), S.leucht, 0.008); });
  // the round door: the frame in the thick wall and the leaf standing open into the vault
  const V = BANK.tresorTuer, zm = (V.z0 + V.z1) / 2;
  for (const [x, a] of [[V.x - 0.32, -PI / 2], [V.x + 0.32, PI / 2]]) an(f, x, FL + 1.35, zm, a, () => { ring(f, 0, 0, 0.04, 1.34, 0.22, STAHLF, S.metall, 32); ring(f, 0, 0, 0.1, 1.48, 0.1, GOLD, S.messing, 32); for (let i = 0; i < 16; i++) { const w = i / 16 * 2 * PI; f.kugel(Math.sin(w) * 1.34, Math.cos(w) * 1.34, 0.15, 0.05, 6, F(EISEN), S.metall); } });
  an(f, V.x + 1.6, FL + 1.35, V.z1 + 0.2, PI, () => {
    scheibe(f, 0, 0, 0.16, 1.25, STAHLF, S.metall, 32); scheibe(f, 0, 0, 0.17, 0.92, '#7d8694', S.metall, 32); ring(f, 0, 0, 0.18, 1.2, 0.14, EISEN, S.metall, 32); ring(f, 0, 0, 0.2, 0.92, 0.07, GOLD, S.messing, 32);
    ring(f, 0, 0, 0.3, 0.42, 0.07, GOLD); for (let i = 0; i < 6; i++) { const w = i / 6 * 2 * PI; f.stab([0, 0, 0.3], [Math.sin(w) * 0.55, Math.cos(w) * 0.55, 0.3], 0.06, F(GOLD), S.messing); f.kugel(Math.sin(w) * 0.57, Math.cos(w) * 0.57, 0.3, 0.06, 6, F(GOLD), S.messing); } f.kugel(0, 0, 0.3, 0.13, 10, F(EISEN), S.metall);
    scheibe(f, 0, -0.68, 0.19, 0.13, '#ffb23c', S.leucht, 14);
  });
  // the HELIOS energy lock on the wall beside the door
  an(f, V.x - 0.32, FL + 1.5, V.z1 + 0.75, -PI / 2, () => { f.k(-0.3, 0.3, -0.45, 0.45, 0, 0.14, F(EISEN), S.metall, '', 0.05); scheibe(f, 0, 0.14, 0.15, 0.15, CYAN, S.leucht, 14); ring(f, 0, 0.14, 0.17, 0.2, 0.035, '#ffb23c', S.leucht, 14); for (let i = 0; i < 9; i++) f.k(-0.17 + (i % 3) * 0.13, -0.09 + (i % 3) * 0.13, -0.38 + (i / 3 | 0) * 0.09, -0.32 + (i / 3 | 0) * 0.09, 0.14, 0.15, F(STAHLF), S.metall, 'h'); });
  for (const z of [V.z0 - 0.12, V.z1 + 0.12]) f.k(V.x - 0.36, V.x - 0.31, FL, FL + 2.9, z - 0.025, z + 0.025, F(CYAN), S.leucht);
  // inside: the gold on the table, money on steel racks, jewellery, HELIOS parts and data cores
  f.k(-16.2, -13.8, FL + 0.82, FL + 0.9, -78, -76.6, F(STAHLF), S.metall, '', 0.02); for (const x of [-16.1, -14]) f.k(x, x + 0.1, FL, FL + 0.82, -77.9, -76.7, F(EISEN), S.metall);
  barren(f, -15.4, FL + 0.9, -77.0, 5); barren(f, -14.4, FL + 0.9, -77.5, 4); geld(f, -16.05, FL + 0.9, -77.8, 3, 3, 3);
  an(f, -14.75, FL, IZ0 + 0.55, 0, () => { for (const y of [0.3, 0.95, 1.6, 2.2]) f.k(-2.85, 2.85, y, y + 0.05, -0.55, 0, F(STAHLF), S.metall); for (const x of [-2.85, -0.95, 0.95, 2.8]) f.k(x, x + 0.05, 0, 2.25, -0.55, -0.5, F(EISEN), S.metall); for (let i = 0; i < 5; i++) geld(f, -2.7 + i * 1.12, 0.35, -0.42, 4, 2, 4); for (let i = 0; i < 4; i++) barren(f, -2.2 + i * 1.4, 1.0, -0.26, 3 + i % 2); for (let i = 0; i < 9; i++) { const x = -2.6 + i * 0.64; f.k(x, x + 0.34, 1.65, 1.72, -0.4, -0.12, F(i % 3 ? '#4a2030' : '#20304a'), S.stoff, '', 0.02); for (let k = 0; k < 4; k++) f.kugel(x + 0.07 + k * 0.07, 1.74, -0.26 + (k % 2) * 0.05, 0.028, 5, F(['#ffd15a', '#e8f8ff', '#e8468a'][(i + k) % 3]), S.glas); } });
  an(f, IX1 - 0.6, FL, -77, -PI / 2, () => { for (const y of [0.4, 1.2, 2.0]) f.k(-3, 3, y, y + 0.05, -0.55, 0.05, F(STAHLF), S.metall); for (let i = 0; i < 6; i++) { const x = -2.7 + i * 1.02; f.k(x, x + 0.55, 0.45, 0.85, -0.45, -0.05, F('#e6e8ea'), S.lack, '', 0.07); f.k(x + 0.1, x + 0.45, 0.6, 0.66, -0.05, -0.035, F('#ffb23c'), S.leucht, 'h'); f.zyl(x + 0.27, -0.25, 1.25, 1.65, 0.14, 0.14, 10, F(EISEN), S.metall); f.zyl(x + 0.27, -0.25, 1.33, 1.57, 0.15, 0.15, 10, F(CYAN), S.leucht, ''); f.k(x, x + 0.5, 2.05, 2.35, -0.4, -0.05, F('#2a303c'), S.metall, '', 0.04); for (let k = 0; k < 4; k++) f.k(x + 0.07 + k * 0.1, x + 0.12 + k * 0.1, 2.26, 2.29, -0.05, -0.04, F(k % 2 ? '#8fe86a' : CYAN), S.leucht, 'h'); } });
  for (const [x, z] of [[-13.3, -75], [-17.5, -74.6], [-12.9, -78.9]]) { f.kugel(x, FL + 0.28, z, 0.3, 10, F('#c9b48a'), S.tuch, 0.95); f.kugel(x, FL + 0.6, z, 0.1, 7, F('#c9b48a'), S.tuch); schrift(f, '₵', x, FL + 0.18, z + 0.31, 0.04, F('#4a3410'), S.lack, 0.008); }
  for (const x of [-24.6, -21]) lampe(f, x, OG - 0.34, -77, '#cfeaff'); lampe(f, -15, OG - 0.34, -77, '#ffe2a0');
}

const fern = (f) => {
  f.k(x0, x1, 0, 1.3, z0, z1, F('#1f4a3a'), GLATT, 'u'); f.k(x0, x1, 1.3, DACH + 1, z0, z1, F('#e8dcc0'), WAND, 'u'); f.k(x0 - 0.2, x1 + 0.2, DACH + 1, DACH + 1.2, z0 - 0.2, z1 + 0.2, F('#1f4a3a'), GLATT, 'u');
  f.k(-21, -16.8, 4.55, 5.35, z1, z1 + 0.5, F('#ffd977'), LEUCHT, 'u');
};

export const BANK_TEILE = [
  { id: 'bank', x0, x1, z0, z1: -51, h: 12, glas: true, plan: ({ k, haken }) => planBank(k, haken),
    nah: (f, { glas }) => {
      const tafeln = [];
      bankInnen(f, tafeln); aussen(f); front(f); logo(f, MX + 3.6, 4.9, z1 + 0.14, 0.45); logo(f, MX - 3.6, 4.9, z1 + 0.14, 0.45); halle(f); galerie(f); buero(f); tresor(f);
      glas.k(-23.8, IX1, FL + 1.2, FL + 2.4, -67.52, -67.5, F('#cfeef4'), S.glas);
      for (const [a, b] of [[-73.2, -71], [-69.5, -68]]) glas.k(-16.41, -16.39, FL, FL + 2.9, a, b, F('#cfeef4'), S.glas);
      return [tafelNetz(tafeln)];   // the painted signs, one mesh
    }, fern },
];
