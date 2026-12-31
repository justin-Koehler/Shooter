// The garage on Station Street as a family business, and the T-junction in front of it (Justin, 31.12., Kiosk block, phase 2).
// World coordinates. Hung into stadt_heightsgarage.js: collision (werkstattPlan) and picture (werkstattBild).
import { S, F, lcg } from './brooklynform.js';
import { hoeheBei } from './stadtplan.js';
import { TAFELN, satz, grund, tafelNetz } from './stadt_ga_tafeln.js';
import { B } from './stadt_heightsform.js';
import { werkInnen, werkInnenPlan } from './stadt_werkstatt_innen.js';

const PI = Math.PI, W = -PI / 2, EISEN = '#23262b', GELB = '#ffc63e', ROT = '#d8382c', CHROM = '#c9d0da', NACHT = '#1a1624', HOLZ = '#9a6238', CREME = '#fff0d2';
const SIGNALE = [[-85.5, 30.5, 0], [-94.5, 41.7, PI]], POLLER = [[-85.4, 32.3, 0], [-85.4, 33.6, 0.28]], HYDRANT = [-85.6, 28.6], KASTEN = [-80.6, 34.6], TONNE = [-84.6, 35.6];
export const TOR_UNTEN = 2.35;                                  // the roller door hangs half way down

// ---- painted boards
const HAND = '"Comic Sans MS", "Segoe Print", "Barlow Condensed", cursive';
const zeilen = (grundfarbe, rand, Z) => (x, w, h) => { grund(x, w, h, grundfarbe, rand); let y = 0; for (const [t, c, gr] of Z) { satz(x, t, w * 0.92, h, { y: y + gr * 0.75, c, gr, f: HAND, dick: 700 }); y += gr * 1.4; } };
Object.assign(TAFELN, {
  w_preise: [384, 256, zeilen('#24332e', '#e8b04a', [['PRICES', '#ffe27a', 44], ['Oil change ........ 25', '#f2ede0', 30], ['Tyre patch ........ 8', '#f2ede0', 30], ['Brakes ........ from 60', '#f2ede0', 30], ['Looking is free', '#8fd8ff', 28]])],
  w_schild: [768, 96, (x, w, h) => { grund(x, w, h, '#f2e6c8', '#2a3a6a'); satz(x, 'FAMILY AUTO REPAIR  ·  SINCE 1968', w * 0.94, h, { c: '#2a3a6a', gr: 56 }); }],
  w_kalender: [192, 256, (x, w, h) => { grund(x, w, h, '#f6f4ee'); x.fillStyle = '#2f9a9c'; x.fillRect(0, 0, w, 120); x.fillStyle = '#d8382c'; x.fillRect(40, 62, 112, 34); x.fillRect(66, 40, 56, 26); x.fillStyle = '#1a1624'; for (const a of [66, 126]) { x.beginPath(); x.arc(a, 98, 14, 0, 7); x.fill(); } satz(x, 'DECEMBER', w, 30, { y: 138, c: '#2a2438', gr: 26 }); x.fillStyle = '#4a4458'; for (let i = 0; i < 31; i++) x.fillRect(16 + (i % 7) * 24, 162 + (i / 7 | 0) * 18, 14, 10); }],
  w_plate1: [256, 128, (x, w, h) => { grund(x, w, h, '#f4c838', '#1a2450'); satz(x, 'NEW YORK', w, 36, { y: 24, c: '#1a2450', gr: 28 }); satz(x, 'BKN 1968', w, 80, { y: 82, c: '#1a2450', gr: 62 }); }],
  w_plate2: [256, 128, (x, w, h) => { grund(x, w, h, '#f4f4ee', '#1f5a78'); satz(x, 'NEW YORK', w, 36, { y: 24, c: '#c8302c', gr: 28 }); satz(x, '9 · FIRE', w, 80, { y: 82, c: '#1f5a78', gr: 58 }); }],
  w_getraenk: [192, 320, (x, w, h) => { grund(x, w, h, '#c8302c'); satz(x, 'ICE COLD', w, 60, { y: 40, c: '#fff0d2', gr: 44 }); x.fillStyle = '#fff0d2'; x.beginPath(); x.arc(w / 2, 170, 70, 0, 7); x.fill(); x.fillStyle = '#c8302c'; x.fillRect(78, 130, 36, 90); x.fillRect(88, 104, 16, 28); satz(x, '75¢', w, 60, { y: 282, c: '#ffe36a', gr: 56 }); }],
});
const tafel = (T, f, name, x, y, z, b, h) => T.push({ name, m: f.m.clone(), x, y, z, b, h });

// ---- what one bumps into
export function werkstattPlan(b) {
  b(-79.95, -79.6, 43, 47, TOR_UNTEN, 3.7);                                                             // the door, half way down
  werkInnenPlan(b);
  b(-80.75, -80, 48.4, 49.3, 0, B + 1.95);                                                              // drinks machine
  for (const [x, z] of SIGNALE) b(x - 0.08, x + 0.08, z - 0.08, z + 0.08, 0, B + 2.9);
  for (const [x, z] of POLLER) b(x - 0.12, x + 0.12, z - 0.12, z + 0.12, 0, B + 0.9);
  b(HYDRANT[0] - 0.22, HYDRANT[0] + 0.22, HYDRANT[1] - 0.22, HYDRANT[1] + 0.22, 0, B + 0.85);
  b(KASTEN[0] - 0.3, KASTEN[0] + 0.3, KASTEN[1] - 0.5, KASTEN[1] + 0.5, 0, B + 1.25); b(TONNE[0] - 0.33, TONNE[0] + 0.33, TONNE[1] - 0.33, TONNE[1] + 0.33, 0, B + 1.05);
}

// ---- the street side of the workshop and of the garages
function fassade(f, T) {
  // local: x along the front from the north corner, z > 0 to the street
  f.in(-80, 0, 37, W, () => {
    // the door: four slats hanging half way, guide rails, the tracks running in under the roof
    for (let k = 0; k < 4; k++) { const y = TOR_UNTEN + k * 0.338; f.k(6, 10, y + 0.012, y + 0.326, -0.3, -0.2, F(k % 2 ? '#8f9a94' : '#a4aea8'), S.lack, '', 0.03); } f.k(6, 10, TOR_UNTEN - 0.04, TOR_UNTEN + 0.03, -0.31, -0.19, F(GELB), S.lack); f.k(7.85, 8.15, TOR_UNTEN + 0.08, TOR_UNTEN + 0.14, -0.2, -0.14, F(CHROM), S.metall);
    for (const u of [5.98, 10.02]) { f.k(u - 0.05, u + 0.05, 0, 3.75, -0.34, -0.16, F('#4a5058'), S.metall); f.stab([u, 3.75, -0.3], [u, 4.15, -1.0], 0.07, F('#4a5058'), S.metall); f.stab([u, 4.15, -1.0], [u, 4.15, -2.6], 0.07, F('#4a5058'), S.metall); }
    tafel(T, f, 'w_schild', 8, 3.92, 0.22, 4.4, 0.34);
    // hand painted prices, the old drinks machine
    f.k(1.75, 3.65, 0.42, 1.66, 0.12, 0.17, F(HOLZ), S.holz, 'h', 0.03); tafel(T, f, 'w_preise', 2.7, 1.04, 0.178, 1.74, 1.1);
    f.k(11.4, 12.3, 0, B + 1.9, 0.12, 0.72, F('#b82a22'), S.lack, 'u', 0.08); tafel(T, f, 'w_getraenk', 11.72, B + 1.12, 0.73, 0.5, 1.2); f.k(12.04, 12.2, B + 0.95, B + 1.45, 0.72, 0.75, F(CHROM), S.metall); for (let i = 0; i < 4; i++) f.k(12.07, 12.17, B + 1.02 + i * 0.1, B + 1.08 + i * 0.1, 0.75, 0.765, F(i ? CREME : '#7fe0d8'), S.leucht); f.k(11.55, 12.0, B + 0.2, B + 0.42, 0.72, 0.73, F(NACHT), S.lack);
    // bell, letter box, house number; downpipes, an air conditioner with its drip, a cable
    f.k(4.95, 5.35, 1.0, 1.32, 0.14, 0.24, F('#2f5f9a'), S.lack, '', 0.03); f.k(5.0, 5.3, 1.22, 1.25, 0.24, 0.245, F(NACHT), S.lack); f.kugel(5.15, 1.55, 0.17, 0.05, 8, F('#e8b04a'), S.metall);
    for (const u of [0.42, 15.55]) { f.stab([u, B, 0.22], [u, 5.1, 0.22], 0.12, F('#6a6e72'), S.metall); f.k(u - 0.14, u + 0.14, 5.0, 5.2, 0.08, 0.36, F('#5a5e64'), S.metall, 'h', 0.03); f.stab([u, B + 0.1, 0.22], [u + 0.18, B + 0.02, 0.42], 0.11, F('#6a6e72'), S.metall); for (let y = 1; y < 5; y += 1.4) f.k(u - 0.09, u + 0.09, y, y + 0.06, 0.1, 0.3, F(EISEN), S.metall, 'h'); }
    f.k(2.0, 3.0, 4.06, 4.62, 0.05, 0.42, F('#d8d4c8'), S.lack, '', 0.05); for (let i = 0; i < 5; i++) f.k(2.08, 2.66, 4.14 + i * 0.09, 4.18 + i * 0.09, 0.42, 0.43, F('#7a7a80'), S.metall); f.stab([2.95, 4.1, 0.2], [3.0, 3.9, 0.2], 0.03, F(EISEN), S.stoff);
    for (let i = 0; i < 12; i++) { const P = (k) => [0.4 + k * 0.42, 4.82 - Math.sin(k / 12 * PI) * 0.16, 0.2]; f.stab(P(i), P(i + 1), 0.018, F(EISEN), S.stoff); }
  });
  // the garage row: every owner's own door gets a lamp and a number, every third a pipe, two an air conditioner
  for (let i = 0; i < 12; i++) f.in(-80, 0, -12 + i * 3.75, W, () => { if (i === 5) return; f.k(1.75, 2.0, 3.0, 3.06, 0.1, 0.34, F(EISEN), S.metall); f.zyl(1.87, 0.34, 2.9, 3.03, 0.11, 0.04, 8, F(['#2f6a58', '#7a2520', '#2b2350'][i % 3]), S.lack, ''); f.kugel(1.87, 2.9, 0.34, 0.045, 6, F('#ffdf9f'), S.leucht); f.k(0.55, 0.85, 2.74, 2.94, 0.12, 0.16, F('#1f4f6a'), S.lack, 'h'); for (let k = 0; k <= i % 3; k++) f.k(0.61 + k * 0.07, 0.64 + k * 0.07, 2.79, 2.89, 0.16, 0.17, F(CREME), S.lack);
    if (i % 3 === 0) { f.stab([0.16, B, 0.2], [0.16, 3.7, 0.2], 0.1, F('#6a6e72'), S.metall); f.k(0.04, 0.28, 3.55, 3.72, 0.06, 0.32, F('#5a5e64'), S.metall, 'h', 0.03); }
    if (i === 2 || i === 8) { f.k(2.5, 3.35, 2.9, 3.25, 0.05, 0.4, F('#d8d4c8'), S.lack, '', 0.04); for (let k = 0; k < 3; k++) f.k(2.57, 3.05, 2.96 + k * 0.09, 3.0 + k * 0.09, 0.4, 0.41, F('#7a7a80'), S.metall); } });
}

// ---- the junction: flat things lie on whatever is there
function strasse(f, T) {
  const r = lcg(236), Y = (x, z, e = 0) => hoeheBei(x, z) + 0.022 + e;
  const flach = (x, z, a, b, c, dreh = 0, e = 0, st = S.stoff) => { const C = Math.cos(dreh), D = Math.sin(dreh), P = (u, v) => { const q = x + u * C - v * D, w = z + u * D + v * C; return [q, Y(q, w, e), w]; }; f.quad(P(-a / 2, b / 2), P(a / 2, b / 2), P(a / 2, -b / 2), P(-a / 2, -b / 2), F(c), st, [0, 1, 0]); };
  const rund = (x, z, R, c, e, n = 16, st = S.metall) => { for (let i = 0; i < n; i++) { const P = (k) => [x + Math.cos(k / n * 2 * PI) * R, Y(x, z, e), z + Math.sin(k / n * 2 * PI) * R]; f.dreieck([x, Y(x, z, e), z], P(i), P(i + 1), F(c), st, [0, 1, 0]); } };
  // repairs of different age, each with its tar seam
  // mended places in the road (visual overhaul, phase 4): close to the asphalt's own tone, broken edges, no frame, so none of them reads as a plate lying there
  [[-92.2, 21, 2.2, 3.6, '#44454f', 0.04], [-88, 29.5, 1.6, 1.3, '#55565f', -0.2], [-90.6, 38.8, 3.1, 1.4, '#43444e', 0.3], [-87, 47, 1.2, 4.2, '#53545d', 0.02], [-92.6, 55.5, 2.6, 2.1, '#575862', -0.08], [-97.6, 34, 2.4, 1.7, '#454650', 0.12], [-88.7, 12, 2.0, 2.6, '#464751', -0.04], [-105, 38.2, 3.4, 1.2, '#54555e', 0.06]].forEach(([x, z, a, b, c, d], i) => {
    const C = Math.cos(d), D = Math.sin(d), P = [[-1, -1], [-0.3, -1], [0.4, -1], [1, -1], [1, -0.2], [1, 0.5], [1, 1], [0.3, 1], [-0.4, 1], [-1, 1], [-1, 0.4], [-1, -0.4]].map(([u, v]) => { const q = u * a / 2 + (r() - 0.5) * 0.28, s = v * b / 2 + (r() - 0.5) * 0.28, px = x + q * C - s * D, pz = z + q * D + s * C; return [px, Y(px, pz, 0.003 + i * 0.0003), pz]; });
    const m = [x, Y(x, z, 0.003 + i * 0.0003), z]; for (let k = 0; k < P.length; k++) f.dreieck(m, P[k], P[(k + 1) % P.length], F(c), S.beton, [0, 1, 0]); });
  // cracks
  for (const [x0, z0, n, a] of [[-86.4, 22, 9, 1.9], [-93.8, 40, 8, -0.5], [-89.5, 52, 11, 1.45], [-100, 33, 7, 0.3], [-91, 31, 6, 2.6]]) { let x = x0, z = z0; for (let i = 0; i < n; i++) { const w = a + (r() - 0.5) * 1.5, l = 0.3 + r() * 0.25; flach(x + Math.cos(w) * l / 2, z + Math.sin(w) * l / 2, l + 0.02, 0.025 + r() * 0.02, '#1c1826', w, 0.008); x += Math.cos(w) * l; z += Math.sin(w) * l; } }
  // where tyres turn from Station Street into Orange Street
  for (const R of [5.6, 7.2]) for (let i = 0; i < 16; i++) { const a = -PI / 2 + i / 16 * PI / 2, x = -95 + Math.cos(a) * R, z = 40.5 + Math.sin(a) * R; flach(x, z, R * PI / 32 + 0.02, 0.22, i % 5 ? '#4a4656' : '#56525f', a + PI / 2, 0.01); }
  // manhole covers and drains at the kerbs
  for (const [x, z] of [[-91.6, 25.5], [-88.2, 44], [-92, 52.5], [-87.4, 15], [-100.5, 37.4]]) { rund(x, z, 0.48, '#24202e', 0.012); rund(x, z, 0.42, '#6a6674', 0.015); rund(x, z, 0.3, '#54505e', 0.018); for (let i = -2; i <= 2; i++) flach(x + i * 0.11, z, 0.035, 0.46 - Math.abs(i) * 0.08, '#77737f', 0, 0.021, S.metall); }
  for (const [x, z, a] of [[-85.3, 24, 0], [-85.3, 50, 0], [-94.7, 29.3, 0], [-94.7, 44, 0], [-102, 31.3, PI / 2], [-102, 40.7, PI / 2]]) { flach(x, z, 0.5, 0.95, '#2a2634', a, 0.012, S.metall); for (let i = 0; i < 6; i++) flach(x - Math.sin(a) * (i * 0.14 - 0.35), z + Math.cos(a) * (i * 0.14 - 0.35), 0.4, 0.05, '#7a7884', a, 0.016, S.metall); }
  // dirt and leaves along the kerbs
  const BLATT = ['#d98a2f', '#e8a838', '#c9622f', '#8fa03f'];
  for (let i = 0; i < 150; i++) { const q = r(), [x, z] = q < 0.4 ? [-85.25 - r() * r() * 0.9, 12 + r() * 46] : q < 0.75 ? [-94.75 + r() * r() * 0.9, i % 2 ? 12 + r() * 18 : 42 + r() * 18] : [-96 - r() * 10, i % 2 ? 31.25 + r() * r() : 40.75 - r() * r()], a = r() * 2 * PI, l = 0.07 + r() * 0.06, y = Y(x, z, 0.014 + (i % 4) * 0.001); f.dreieck([x + Math.cos(a) * l, y, z + Math.sin(a) * l], [x + Math.cos(a + 2.3) * l * 0.6, y, z + Math.sin(a + 2.3) * l * 0.6], [x + Math.cos(a - 2.3) * l * 0.6, y, z + Math.sin(a - 2.3) * l * 0.6], F(BLATT[i % 4]), S.stoff, [0, 1, 0]); }
  for (let i = 0; i < 26; i++) { const z = 14 + i * 1.7; flach(i % 2 ? -85.15 : -94.85, z > 30 && z < 42 && !(i % 2) ? z + 14 : z, 0.14 + r() * 0.1, 0.5 + r() * 0.8, '#544a58', 0, 0.002); }
  // the drive to the workshop: its own concrete, a worn yellow edge, oil and prints into the gate
  flach(-82.5, 45, 4.9, 4.2, '#a89aa0', 0, 0.001, S.beton); for (const z of [42.85, 47.15]) flach(-82.5, z, 4.9, 0.14, '#d8a838', 0, 0.006);
  for (const z of [44.1, 45.9]) for (let x = -84.8; x < -79.7; x += 0.22) flach(x, z, 0.1, 0.34, '#7a6870', 0, 0.008);
  for (const [x, z, R] of [[-81.2, 45.3, 0.34], [-83.1, 44.4, 0.18], [-80.6, 43.6, 0.22]]) rund(x, z, R, '#4a3c4c', 0.01, 11, S.lack);
  // people's lights at the crossing, two bollards (one bent), a hydrant with its paint chipped
  for (const [x, z, a] of SIGNALE) f.in(x, B, z, a + PI, () => { f.zyl(0, 0, 0, 0.3, 0.12, 0.09, 9, F('#1f4a4c'), S.metall); f.zyl(0, 0, 0.3, 2.5, 0.055, 0.05, 8, F('#1f4a4c'), S.metall, ''); f.k(-0.2, 0.2, 2.45, 2.9, -0.11, 0.11, F('#2a2630'), S.lack, '', 0.04); for (const s of [1, -1]) { f.k(-0.11, 0.11, 2.53, 2.83, s * 0.11 - 0.006, s * 0.11 + 0.006, F('#3a2420'), S.lack); for (const [u, v, b, h] of [[-0.05, 2.58, 0.1, 0.11], [-0.05, 2.69, 0.022, 0.09], [-0.015, 2.69, 0.022, 0.11], [0.02, 2.69, 0.022, 0.1], [0.055, 2.66, 0.022, 0.09]]) f.k(u, u + b, v, v + h, s * 0.12 - 0.004, s * 0.12 + 0.004, F('#ff6a3a'), S.leucht); } f.k(-0.06, 0.06, 1.05, 1.22, 0.04, 0.1, F(GELB), S.lack, '', 0.02); });
  POLLER.forEach(([x, z, k]) => { const p = [x + k * 0.5, B + 0.85 - k * 0.2, z + k * 0.9]; f.zyl(x, z, B, B + 0.04, 0.13, 0.13, 9, F(EISEN), S.metall); f.stab([x, B, z], p, 0.14, F('#2a2a34'), S.metall); f.kugel(p[0], p[1], p[2], 0.09, 8, F('#2a2a34'), S.metall); f.stab([x + k * 0.38, B + 0.66 - k * 0.15, z + k * 0.68], [x + k * 0.42, B + 0.73 - k * 0.17, z + k * 0.76], 0.155, F(GELB), S.lack); });
  { const [x, z] = HYDRANT, c = F(ROT), d = F('#f4e4c4'), alt = F('#8a5a44'); f.zyl(x, z, B, B + 0.08, 0.2, 0.2, 12, c, S.lack); f.zyl(x, z, B + 0.08, B + 0.58, 0.13, 0.13, 12, c, S.lack, ''); f.zyl(x, z, B + 0.58, B + 0.64, 0.18, 0.18, 12, d, S.lack); f.kugel(x, B + 0.66, z, 0.15, 10, c, S.lack); f.zyl(x, z, B + 0.78, B + 0.86, 0.04, 0.04, 6, d, S.lack); for (const s of [-1, 1]) f.stab([x, B + 0.44, z], [x, B + 0.44, z + s * 0.24], 0.13, d, S.lack); f.stab([x, B + 0.4, z], [x - 0.24, B + 0.4, z], 0.17, d, S.lack); for (const [a, y, s] of [[2.6, 0.22, 0.05], [3.5, 0.5, 0.035], [4.1, 0.14, 0.045], [2.1, 0.68, 0.04]]) f.kugel(x + Math.cos(a) * 0.125, B + y, z + Math.sin(a) * 0.125, s, 6, alt, S.metall, 0.8); }
  // the green box of the street's cables, stickers on it; a full litter bin
  { const [x, z] = KASTEN; f.k(x - 0.28, x + 0.28, B, B + 1.2, z - 0.48, z + 0.48, F('#4f7a64'), S.lack, 'u', 0.04); f.k(x - 0.31, x + 0.31, B + 1.2, B + 1.25, z - 0.51, z + 0.51, F('#3f6452'), S.lack); f.k(x - 0.285, x - 0.28, B + 0.1, B + 1.1, z - 0.01, z + 0.01, F(EISEN), S.metall); for (const [u, v, b, h, c] of [[-0.3, 0.7, 0.2, 0.16, '#ffd23e'], [0.12, 0.45, 0.24, 0.2, '#e8468a'], [-0.1, 0.9, 0.16, 0.12, CREME]]) f.k(x - 0.29, x - 0.284, B + v, B + v + h, z + u, z + u + b, F(c), S.stoff); }
  { const [x, z] = TONNE; for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI; f.stab([x + Math.cos(a) * 0.24, B + 0.08, z + Math.sin(a) * 0.24], [x + Math.cos(a) * 0.31, B + 0.95, z + Math.sin(a) * 0.31], 0.035, F('#1f4a4c'), S.lack); } f.zyl(x, z, B + 0.05, B + 0.8, 0.21, 0.26, 10, F('#3a3f4a'), S.stoff); f.zyl(x, z, B + 0.93, B + 0.99, 0.33, 0.33, 14, F('#1f4a4c'), S.lack, ''); for (let k = 0; k < 6; k++) f.kugel(x + Math.cos(k * 2.4) * 0.13, B + 0.84 + (k % 3) * 0.05, z + Math.sin(k * 2.4) * 0.13, 0.09, 6, F([CREME, ROT, '#c9a878', '#8fc0c8'][k % 4]), S.stoff); }
  // event posters round the street lamps
  [[-96, 48, 0.14, 'p5'], [-95.8, 17, 0.14, 'p3'], [-104.5, 42, 0.54, 'p5'], [-96, 76.5, 0.14, 'p3']].forEach(([x, z, y, n]) => { for (const a of [PI / 2, -PI / 2]) f.in(x, y, z, a, () => { tafel(T, f, n, 0, 1.75, 0.135, 0.34, 0.5); for (const v of [1.52, 1.98]) f.k(-0.13, 0.13, v - 0.015, v + 0.015, 0, 0.13, F('#d8cdb4'), S.stoff); }); });
}

// returns the meshes of the painted boards (one mesh); in the far picture and in tests f stays without them
export function werkstattBild(f) {
  const T = [], wagen = werkInnen(f, T); fassade(f, T); strasse(f, T);
  return typeof document === 'undefined' ? [] : [tafelNetz(T), ...wagen];
}
