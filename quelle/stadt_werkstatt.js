// The garage on Station Street as a family business, and the T-junction in front of it (Justin, 31.12., Kiosk block, phase 2).
// World coordinates. Hung into stadt_heightsgarage.js: collision (werkstattPlan) and picture (werkstattBild).
import { S, F, lcg } from './brooklynform.js';
import { hoeheBei } from './stadtplan.js';
import { TAFELN, satz, grund, tafelNetz } from './stadt_ga_tafeln.js';
import { B } from './stadt_heightsform.js';

const PI = Math.PI, W = -PI / 2, EISEN = '#23262b', GELB = '#ffc63e', ROT = '#d8382c', CHROM = '#c9d0da', NACHT = '#1a1624', HOLZ = '#9a6238', CREME = '#fff0d2';
const RAUM = [-79.65, -70.35, 37.35, 52.65];                    // inside of the workshop
const AUTO = [-73.8, 45.8];                                     // the car on the lift, seen from the gate
const REIFEN = [[-78.6, 51.9, 5, 0.42], [-77.6, 52, 3, 0.36], [-78.3, 51, 2, 0.46], [-72.9, 52, 4, 0.38], [-80.55, 50.6, 3, 0.4], [-80.5, 51.6, 2, 0.34]];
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
  const [ax, az] = AUTO;
  b(-79.95, -79.6, 43, 47, TOR_UNTEN, 3.7);                                                             // the door, half way down
  b(ax - 0.95, ax + 0.95, az - 2.35, az + 2.35, B + 0.75, B + 2); b(ax - 0.3, ax + 0.3, az - 0.3, az + 0.3, 0, B + 0.75);   // the car and its ram
  b(-77.1, -76.1, 47.6, 48.25, 0, B + 1); b(-71.6, -70.7, 51.2, 52.4, 0, B + 1); b(-76.1, -75, 51.1, 52.3, 0, B + 0.8);   // tool cart, compressor, engine
  b(-80.75, -80, 48.4, 49.3, 0, B + 1.95);                                                              // drinks machine
  for (const [x, z, n, r] of REIFEN) b(x - r, x + r, z - r, z + r, 0, B + n * 0.23);
  for (const [x, z] of SIGNALE) b(x - 0.08, x + 0.08, z - 0.08, z + 0.08, 0, B + 2.9);
  for (const [x, z] of POLLER) b(x - 0.12, x + 0.12, z - 0.12, z + 0.12, 0, B + 0.9);
  b(HYDRANT[0] - 0.22, HYDRANT[0] + 0.22, HYDRANT[1] - 0.22, HYDRANT[1] + 0.22, 0, B + 0.85);
  b(KASTEN[0] - 0.3, KASTEN[0] + 0.3, KASTEN[1] - 0.5, KASTEN[1] + 0.5, 0, B + 1.25); b(TONNE[0] - 0.33, TONNE[0] + 0.33, TONNE[1] - 0.33, TONNE[1] + 0.33, 0, B + 1.05);
}

// ---- the workshop
const reifen = (f, x, y, z, r, i) => { f.zyl(x, z, y, y + 0.21, r, r, 16, F(i % 2 ? '#2a2630' : '#1d1a22'), S.stoff, 'o'); f.zyl(x, z, y + 0.06, y + 0.09, r * 1.02, r * 1.02, 16, F('#3e3a46'), S.stoff, ''); if (i % 2) f.zyl(x, z, y + 0.13, y + 0.16, r * 1.02, r * 1.02, 16, F('#3e3a46'), S.stoff, ''); f.zyl(x, z, y + 0.205, y + 0.215, r * 0.52, r * 0.52, 12, F('#6a6e7a'), S.metall, 'o'); };
const kanne = (f, x, y, z, c) => { f.k(x - 0.13, x + 0.13, y, y + 0.3, z - 0.08, z + 0.08, F(c), S.lack, 'u', 0.03); f.stab([x - 0.06, y + 0.34, z], [x + 0.07, y + 0.34, z], 0.025, F(EISEN), S.metall); f.stab([x + 0.1, y + 0.3, z], [x + 0.17, y + 0.4, z], 0.035, F(c), S.lack); };
function mechaniker(f) {   // legs that look out from under the car, on a creeper; turned so that one sees them side on from the gate
  const [ax, az] = AUTO, y = 0.1, jeans = F('#2f5a9a'), schuh = F('#7a4a28');
  f.in(ax - 0.55, B, az - 1.2, -0.85, () => {   // local: the hip at 0, feet towards -x
    f.k(-0.85, 0.55, y, y + 0.06, -0.34, 0.34, F('#c4322c'), S.lack, '', 0.02); for (const [u, v] of [[-0.75, -0.3], [-0.75, 0.3], [0.45, -0.3], [0.45, 0.3]]) f.kugel(u, y - 0.04, v, 0.055, 7, F(EISEN), S.metall);
    f.k(-0.1, 0.6, y + 0.06, y + 0.36, -0.25, 0.25, F('#6a7a4a'), S.stoff, 'u', 0.1);
    f.stab([-0.1, 0.22, -0.13], [-0.62, 0.58, -0.16], 0.19, jeans, S.stoff); f.stab([-0.62, 0.58, -0.16], [-1.05, 0.1, -0.18], 0.16, jeans, S.stoff);   // one knee up
    f.stab([-0.1, 0.22, 0.14], [-0.82, 0.19, 0.2], 0.19, jeans, S.stoff); f.stab([-0.82, 0.19, 0.2], [-1.45, 0.13, 0.26], 0.16, jeans, S.stoff);
    for (const [x, v] of [[-1.1, -0.18], [-1.5, 0.27]]) { f.k(x - 0.16, x + 0.08, 0, 0.15, v - 0.1, v + 0.1, schuh, S.stoff, 'u', 0.05); f.k(x - 0.17, x - 0.09, 0, 0.23, v - 0.08, v + 0.08, schuh, S.stoff, 'u', 0.03); }
    f.stab([-0.9, 0.03, -0.55], [-0.45, 0.03, -0.62], 0.035, F(CHROM), S.metall); f.kugel(-0.42, 0.03, -0.625, 0.055, 7, F(CHROM), S.metall);   // the spanner he dropped
  });
}
function innen(f, T) {
  const [ax, az] = AUTO;
  // one ram under the car, two yellow runways
  f.zyl(ax, az, B, B + 0.08, 0.55, 0.55, 14, F('#4a5058'), S.metall, 'u'); f.zyl(ax, az, B + 0.08, B + 0.78, 0.16, 0.16, 12, F(CHROM), S.metall, ''); f.zyl(ax, az, B + 0.08, B + 0.42, 0.22, 0.22, 12, F(GELB), S.lack, 'o');
  for (const x of [ax - 0.55, ax + 0.55]) f.k(x - 0.13, x + 0.13, B + 0.72, B + 0.8, az - 1.9, az + 1.9, F(GELB), S.lack, '', 0.02); f.k(ax - 0.55, ax + 0.55, B + 0.68, B + 0.76, az - 0.25, az + 0.25, F(GELB), S.lack);
  mechaniker(f);
  // work lamp in its cage, hooked under the car
  f.stab([ax - 0.7, B + 0.8, az + 1.0], [ax - 0.85, B + 0.55, az + 1.0], 0.012, F(EISEN), S.stoff); f.kugel(ax - 0.85, B + 0.48, az + 1.0, 0.075, 8, F('#ffe2a0'), S.leucht); for (let i = 0; i < 4; i++) { const a = i * PI / 2; f.stab([ax - 0.85 + Math.cos(a) * 0.1, B + 0.4, az + 1.0 + Math.sin(a) * 0.1], [ax - 0.85, B + 0.6, az + 1.0], 0.012, F(GELB), S.metall); }
  // red tool cart, two drawers open
  f.in(-76.6, B, 47.9, 0, () => { f.k(-0.48, 0.48, 0.12, 0.92, -0.26, 0.26, F(ROT), S.lack, '', 0.04); for (const x of [-0.4, 0.4]) for (const z of [-0.2, 0.2]) f.kugel(x, 0.07, z, 0.07, 7, F(EISEN), S.stoff); for (let i = 0; i < 4; i++) { const y = 0.19 + i * 0.18, auf = i === 2 ? 0.2 : i === 3 ? 0.12 : 0; f.k(-0.44, 0.44, y, y + 0.14, -0.28 - auf, -0.25, F('#b82a22'), S.lack); f.k(-0.3, 0.3, y + 0.09, y + 0.115, -0.31 - auf, -0.28 - auf, F(CHROM), S.metall); if (auf) for (let k = 0; k < 5; k++) f.stab([-0.34 + k * 0.17, y + 0.14, -0.26 - auf], [-0.3 + k * 0.17, y + 0.14, -0.27], 0.03, F(k % 2 ? CHROM : GELB), S.metall); } f.k(-0.5, 0.5, 0.92, 0.95, -0.28, 0.28, F(EISEN), S.metall); for (let k = 0; k < 4; k++) f.stab([-0.35 + k * 0.2, 0.97, -0.15], [-0.25 + k * 0.2, 0.97, 0.15], 0.035, F(CHROM), S.metall); });
  // on the bench along the back wall: radio, coffee machine, a cup; the chair in front of it
  f.k(-71.1, -70.75, B + 0.94, B + 1.2, 43.7, 44.3, F('#8a5a38'), S.holz, 'u', 0.05); f.k(-71.12, -71.1, B + 1.0, B + 1.13, 43.78, 44.02, F('#c8a46a'), S.stoff); f.kugel(-71.13, B + 1.08, 44.17, 0.045, 7, F(CHROM), S.metall); f.stab([-70.9, B + 1.2, 44.25], [-70.9, B + 1.55, 44.5], 0.012, F(CHROM), S.metall);
  f.k(-71.1, -70.7, B + 0.94, B + 1.36, 47.85, 48.25, F('#2a2630'), S.lack, 'u', 0.04); f.k(-71.12, -71.1, B + 1.24, B + 1.3, 47.95, 48.15, F('#7fe0d8'), S.leucht); f.zyl(-71.0, 48.05, B + 0.96, B + 1.13, 0.07, 0.08, 8, F('#cfe6ea'), S.glas, ''); f.zyl(-71.0, 48.05, B + 0.96, B + 1.06, 0.065, 0.07, 8, F('#4a2a18'), S.lack, 'o'); f.zyl(-71.0, 47.6, B + 0.94, B + 1.05, 0.05, 0.055, 9, F(CREME), S.lack, 'o');
  f.in(-72.2, B, 48.9, 0.7, () => { for (let i = 0; i < 5; i++) { const a = i * 1.257; f.stab([0, 0.12, 0], [Math.cos(a) * 0.32, 0.05, Math.sin(a) * 0.32], 0.045, F(EISEN), S.metall); } f.zyl(0, 0, 0.1, 0.46, 0.035, 0.035, 6, F(CHROM), S.metall, ''); f.zyl(0, 0, 0.46, 0.55, 0.26, 0.25, 12, F('#5a3a28'), S.stoff, 'ou'); f.k(-0.22, 0.22, 0.62, 1.02, -0.28, -0.22, F('#5a3a28'), S.stoff, '', 0.05); f.k(0.02, 0.14, 0.545, 0.556, -0.04, 0.1, F('#c9a27c'), S.stoff, 'u'); });   // worn chair, the foam shows
  // oil cans and a drum by the bench, rags
  for (const [x, z, c] of [[-71.6, 42.7, GELB], [-71.25, 42.55, '#2f9a9c'], [-71.55, 42.2, ROT]]) kanne(f, x, B, z, c); f.zyl(-71.0, 41.6, B, B + 0.85, 0.3, 0.3, 12, F('#2f5f9a'), S.lack, 'o'); for (const y of [0.25, 0.58]) f.zyl(-71.0, 41.6, B + y, B + y + 0.05, 0.32, 0.32, 12, F('#1f4068'), S.lack, ''); f.k(-71.15, -70.85, B + 0.85, B + 0.89, 41.45, 41.75, F('#d8b84a'), S.stoff, 'u', 0.01);
  // compressor with its hose, half rolled out to the car
  f.in(-71.15, B, 51.8, 0, () => { f.stab([0, 0.42, -0.55], [0, 0.42, 0.45], 0.46, F(ROT), S.lack); f.k(-0.18, 0.18, 0.65, 0.95, -0.3, 0.15, F('#4a5058'), S.metall, '', 0.05); f.zyl(0, 0.3, 0.66, 0.9, 0.12, 0.12, 10, F(EISEN), S.metall, 'o'); for (const s of [-0.22, 0.22]) f.kugel(s, 0.14, -0.4, 0.13, 8, F(EISEN), S.stoff); f.kugel(-0.2, 0.75, -0.45, 0.07, 8, F(CREME), S.glas); });
  const P = [[-71.2, B + 0.5, 51.1]]; for (let i = 0; i <= 40; i++) { const a = i / 40 * PI * 6, r = 0.45 - i * 0.003; P.push([-72.1 + Math.cos(a) * r, B + 0.03 + i * 0.0015, 50.6 + Math.sin(a) * r]); } P.push([-72.4, B + 0.03, 49.6], [-72.9, B + 0.03, 48.7], [-72.75, B + 0.03, 48.1]); for (let i = 0; i + 1 < P.length; i++) f.stab(P[i], P[i + 1], 0.04, F(GELB), S.stoff);
  // spare parts: an engine on a pallet, a car door and a bumper
  for (let i = 0; i < 4; i++) f.k(-76.1, -75, B + 0.08, B + 0.13, 51.15 + i * 0.3, 51.35 + i * 0.3, F('#b98a5a'), S.holz); for (const x of [-76, -75.1]) f.k(x - 0.06, x + 0.06, B, B + 0.08, 51.15, 52.25, F('#8a5a38'), S.holz);
  f.k(-75.9, -75.2, B + 0.13, B + 0.55, 51.35, 52, F('#6a707c'), S.metall, 'u', 0.08); for (let i = 0; i < 4; i++) f.zyl(-75.78 + i * 0.16, 51.68, B + 0.55, B + 0.72, 0.06, 0.06, 9, F(CHROM), S.metall, 'o'); f.stab([-75.9, B + 0.4, 51.4], [-75.2, B + 0.62, 51.4], 0.05, F(EISEN), S.stoff);
  f.in(-74.2, B, 52.3, 0.04, () => { f.k(-0.6, 0.6, 0.02, 0.62, -0.03, 0.05, F('#2f8f9a'), S.lack, '', 0.08); f.k(-0.48, 0.3, 0.64, 1.02, -0.01, 0.02, F('#9fd0e8'), S.glas); for (const [a, b] of [[-0.55, 0.62], [-0.45, 1.06], [0.35, 1.06], [0.58, 0.62]].map((p, i, L) => [p, L[i + 1]]).slice(0, 3)) f.stab([a[0], a[1], 0], [b[0], b[1], 0], 0.05, F('#2f8f9a'), S.lack); f.k(0.25, 0.42, 0.45, 0.5, 0.05, 0.08, F(CHROM), S.metall); });
  f.stab([-77.6, B + 0.08, 49.9], [-76.2, B + 0.08, 50.35], 0.13, F(CHROM), S.metall);
  // tyres of different treads
  for (const [x, z, n, r] of REIFEN) for (let i = 0; i < n; i++) reifen(f, x + (i % 2) * 0.03, B + i * 0.23, z - (i % 3) * 0.02, r, i + n);
  // back wall: calendar, old plates, a wall fan
  f.in(-70.42, 0, 48.4, W, () => { tafel(T, f, 'w_kalender', 6, B + 1.9, 0.04, 0.5, 0.66); tafel(T, f, 'w_plate1', -0.75, B + 2.3, 0.04, 0.6, 0.3); tafel(T, f, 'w_plate2', -0.75, B + 1.9, 0.04, 0.6, 0.3); tafel(T, f, 'w_plate2', 2.2, B + 2.85, 0.04, 0.6, 0.3); tafel(T, f, 'w_plate1', 3, B + 2.9, 0.04, 0.6, 0.3);
    f.in(2.6 + 1.7, 3.55, 0.2, 0, () => { f.stab([0, 0, -0.2], [0, 0, 0], 0.07, F(EISEN), S.metall); for (let i = 0; i < 16; i++) { const P = (k) => [Math.cos(k / 8 * PI) * 0.34, Math.sin(k / 8 * PI) * 0.34, 0.07]; f.stab(P(i), P(i + 1), 0.022, F(CHROM), S.metall); if (i % 2) f.stab([0, 0, 0.09], P(i), 0.01, F(CHROM), S.metall); } for (let i = 0; i < 3; i++) { const a = i * 2.1; f.dreieck([0, 0, 0.03], [Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0.03], [Math.cos(a + 0.9) * 0.28, Math.sin(a + 0.9) * 0.28, 0.03], F('#2f9a9c'), S.lack, [0, 0, 1]); } f.kugel(0, 0, 0.09, 0.07, 7, F(ROT), S.lack); }); });
  // north wall: plates over the small door
  f.in(-70.4, 0, 37.42, 0, () => { for (const [x, y, n] of [[-8.5, 1.9, 1], [-8.4, 2.3, 2], [-7.7, 2.1, 1], [-5.6, 3.3, 2], [-4.9, 3.2, 1]]) tafel(T, f, 'w_plate' + n, x, y, 0.03, 0.55, 0.28); });
  // oil under the car, the tools and the machine; tyre prints from the gate to the lift
  const fleck = (x, z, r, c, s) => { for (let i = 0; i < 11; i++) { const P = (k) => { const a = k / 11 * 2 * PI, q = r * (0.7 + 0.4 * Math.abs(Math.sin(k * 2.7 + s))); return [x + Math.cos(a) * q, B + 0.022 + s * 0.0004, z + Math.sin(a) * q]; }; f.dreieck([x, B + 0.022 + s * 0.0004, z], P(i), P((i + 1) % 11), F(c), S.lack, [0, 1, 0]); } };
  [[-73.9, 46.4, 0.55], [-74.6, 45.4, 0.22], [-73.3, 44.2, 0.3], [-71.9, 42.6, 0.35], [-71.8, 51.2, 0.4], [-75.4, 50.8, 0.28], [-76.9, 47.2, 0.18]].forEach(([x, z, r], i) => fleck(x, z, r, i % 3 ? '#4a3c4c' : '#3a3042', i + 1));
  for (const z of [44.1, 45.9]) for (let x = -79.6; x < -75.2; x += 0.22) f.k(x, x + 0.1, B + 0.016, B + 0.019, z - 0.17, z + 0.17, F('#6a5660'), S.stoff, 'uhv');
  // warm lamps from the beams
  for (const [x, z] of LAMPEN) { f.stab([x, 5.1, z], [x, 3.75, z], 0.02, F(EISEN), S.metall); f.zyl(x, z, 3.45, 3.78, 0.36, 0.08, 12, F('#2f6a58'), S.lack, 'o'); f.zyl(x, z, 3.43, 3.47, 0.28, 0.28, 12, F('#ffe6b0'), S.leucht, 'ou'); }
}
const LAMPEN = [[-76.6, 43.4], [-74, 45.8], [-72, 49.8], [-77, 49.6], [-72, 40.5]];
// the lamps' light painted into the colours (as in the shops of Grand Avenue): warm near a lamp, and the violet of the shade taken back
function licht(f) {
  const L = [...LAMPEN.map(([x, z]) => [x, 3.3, z, 1]), [AUTO[0] - 0.85, B + 0.5, AUTO[1] + 1, 0.6]], leer = [1.75, 1.5, 0.92];
  for (let i = 0; i < f.s.length; i++) { const px = f.p[i * 3], py = f.p[i * 3 + 1], pz = f.p[i * 3 + 2]; if (f.s[i] === S.leucht || px < RAUM[0] || px > RAUM[1] || pz < RAUM[2] || pz > RAUM[3] || py > 5.3) continue; let e = 0; for (const [x, y, z, k] of L) e += k / (1 + ((px - x) ** 2 + ((py - y) * 0.8) ** 2 + (pz - z) ** 2) * 0.32); e = Math.min(1.4, e); for (let q = 0; q < 3; q++) f.c[i * 3 + q] *= leer[q] * (0.6 + e * [1, 0.76, 0.42][q]); }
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
  [[-92.2, 21, 2.2, 3.6, '#4a4654', 0.04], [-88, 29.5, 1.6, 1.3, '#6e6a78', -0.2], [-90.6, 38.8, 3.1, 1.4, '#423e4e', 0.3], [-87, 47, 1.2, 4.2, '#5c5866', 0.02], [-92.6, 55.5, 2.6, 2.1, '#76727e', -0.08], [-97.6, 34, 2.4, 1.7, '#4e4a58', 0.12], [-88.7, 12, 2.0, 2.6, '#514d5b', -0.04], [-105, 38.2, 3.4, 1.2, '#6a6674', 0.06]].forEach(([x, z, a, b, c, d], i) => { flach(x, z, a + 0.14, b + 0.14, '#24202e', d, i * 0.0003); flach(x, z, a, b, c, d, 0.004 + i * 0.0003); });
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
  const T = []; innen(f, T); licht(f); fassade(f, T); strasse(f, T);
  return typeof document === 'undefined' ? [] : [tafelNetz(T)];
}
