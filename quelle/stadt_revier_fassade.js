// The outside and the roof of the 9th Precinct in close detail (Justin, 31 Dec): depth and life on the four faces, the roof
// as a working deck. Drawn on Mittel and Hoch only (stadt_revier_bild.js); the weak levels keep the plain house. Nothing here
// is solid: everything sits flat on a wall, on the parapet or above head height, or is too small to matter.
import { S, F } from './brooklynform.js';
import { schrift } from './schrift.js';
import { OG, DACH, EG, HAUS, REVIER } from './stadt_revier.js';

const PI = Math.PI, CREME = '#efe0c2', STEIN = '#d8c6a8', EISEN = '#2a2e36', ZIEGEL = '#7c342d', BLAU = '#1f3f5a', GOLD = '#e8b04a', ROT = '#ff2a3a', AEGISD = '#2b2f3b', HELL = '#e6e8ee', GRAU = '#9aa0aa', TUERKIS = '#6af0e0';

// per face: brick piers upstairs, windows on the ground floor that get iron bars
const PFEILER = [[1.6, 8.8, 13.2, 20.4], [1.6, 5.75, 10.25, 15.25, 20.4], [2.2, 6, 10], [2.4, 5.4, 10.5, 14.4]];
const GITTER = [[], [5, 9], [11], [4, 11.5]];

// what hangs behind the panes: blinds pulled to different heights, here and there a lamp left on
function rollos(f, fenster, i) {
  fenster.forEach(([unten, oben]) => [[unten, 1.1, 1.7, 1.8], [oben, OG + 0.9, 1.5, 1.95]].forEach(([L, y, w, h], etage) => L.forEach((u, n) => {
    const art = (i * 5 + etage * 3 + n * 2) % 6;
    if (art < 3) { const tief = [0.28, 0.55, 0.85][art]; for (let k = 0; k * 0.11 < tief; k++) f.k(u - w / 2 + 0.07, u + w / 2 - 0.07, y + h - 0.13 - k * 0.11, y + h - 0.05 - k * 0.11, 0.03, 0.045, F(k % 2 ? '#d9cdb0' : '#eadfc4'), S.stoff, 'h'); }
    else if (art === 3) f.k(u - w / 2 + 0.07, u + w / 2 - 0.07, y + 0.08, y + h * 0.52, 0.03, 0.036, F('#ffd890'), S.leucht, 'h');
  })));
}

// fenster: the FENSTER table of stadt_revier_bild.js; seite(f, i, fn): its face helper
export function fassade(f, fenster, seite) {
  for (let i = 0; i < 4; i++) seite(f, i, (l) => {
    rollos(f, [fenster[i]], i);
    // brick piers with stone foot and head give the upper floor its depth
    for (const u of PFEILER[i]) {
      f.k(u - 0.24, u + 0.24, OG + 0.12, DACH - 0.52, 0, 0.11, F(ZIEGEL), S.ziegel, 'uh', 0.03);
      f.k(u - 0.31, u + 0.31, OG + 0.12, OG + 0.44, 0, 0.17, F(CREME), S.stein, 'h', 0.03);
      f.k(u - 0.31, u + 0.31, DACH - 0.76, DACH - 0.52, 0, 0.19, F(CREME), S.stein, 'h', 0.04);
    }
    // under each upper window a panel and two brackets
    for (const u of fenster[i][1]) { f.k(u - 0.62, u + 0.62, OG + 0.3, OG + 0.6, 0, 0.04, F(ZIEGEL), S.ziegel, 'h', 0.02); for (const s of [-0.7, 0.7]) f.k(u + s - 0.07, u + s + 0.07, OG + 0.56, OG + 0.76, 0, 0.13, F(CREME), S.stein, 'h', 0.02); }
    // joints of the stone ground floor
    for (const y of [1.0, 2.12]) for (const [p, q] of fugen(l, fenster[i][0], i)) f.k(p, q, y, y + 0.035, 0, 0.012, F('#a89678'), S.stein, 'h');
    for (const u of GITTER[i]) {   // iron bars before the back and side windows
      for (let k = -3; k <= 3; k++) f.k(u + k * 0.24 - 0.018, u + k * 0.24 + 0.018, 1.02, 2.98, 0.17, 0.2, F(EISEN), S.metall, 'h');
      for (const y of [1.12, 2.0, 2.86]) f.k(u - 0.8, u + 0.8, y, y + 0.045, 0.15, 0.2, F(EISEN), S.metall);
      for (const s of [-0.8, 0.76]) for (const y of [1.12, 2.86]) f.k(u + s, u + s + 0.045, y, y + 0.045, 0, 0.16, F(EISEN), S.metall);
    }
    // gutter spouts over the cornice
    for (const u of [0.7, l - 0.7]) f.k(u - 0.12, u + 0.12, DACH - 0.06, DACH + 0.16, 0.22, 0.42, F('#3f6a63'), S.metall, '', 0.04);
  });
  seite(f, 2, () => {   // Fulton Avenue: the meter boxes, their conduits, the fire call box, a vent
    for (const [u, w] of [[1.7, 0.42], [2.3, 0.42]]) { f.k(u, u + w, 1.1, 1.75, 0, 0.16, F(GRAU), S.metall, 'h', 0.03); f.kugel(u + w / 2, 1.55, 0.17, 0.09, 8, F('#cfeef4'), S.glas); f.stab([u + w / 2, 1.75, 0.06], [u + w / 2, 3.5, 0.06], 0.05, F('#6d6874'), S.metall); }
    f.k(8.5, 9.0, 1.15, 1.85, 0, 0.2, F('#c4322c'), S.lack, 'h', 0.05); f.k(8.6, 8.9, 1.5, 1.62, 0.2, 0.21, F(CREME), S.stoff, 'h'); f.kugel(8.75, 2.0, 0.1, 0.09, 8, F(ROT), S.leucht);
    for (let k = 0; k < 5; k++) f.k(13.2, 14.3, 0.75 + k * 0.1, 0.8 + k * 0.1, 0, 0.035, F(EISEN), S.metall, 'h');
  });
  seite(f, 3, () => {   // the side of the way out: the warning sign and a hose reel
    f.k(6.6, 8.6, 2.2, 2.85, 0, 0.05, F('#ffc63e'), S.lack, 'h', 0.02); schrift(f, 'POLICE', 7.6, 2.55, 0.06, 0.035, F(EISEN), S.lack, 0.01); schrift(f, 'VEHICLES', 7.6, 2.28, 0.06, 0.03, F(EISEN), S.lack, 0.01);
    for (const r of [0.34, 0.22]) for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI, b = (k + 1) / 12 * 2 * PI; f.stab([14.2 + Math.cos(a) * r, 1.5 + Math.sin(a) * r, 0.1], [14.2 + Math.cos(b) * r, 1.5 + Math.sin(b) * r, 0.1], 0.08, F('#b4302a'), S.lack); }
  });
  seite(f, 0, () => giebel(f));
  dachdeck(f);
}

// the stepped gable with the station clock over the carved name
function giebel(f) {
  const y = DACH + 1.16;
  for (const [b, y0, y1] of [[2.6, 0, 0.5], [1.7, 0.5, 1.05], [0.9, 1.05, 1.5]]) {
    f.k(11 - b, 11 + b, y + y0, y + y1, -0.3, 0, F(ZIEGEL), S.ziegel, 'u');
    f.k(11 - b - 0.08, 11 + b + 0.08, y + y1, y + y1 + 0.1, -0.36, 0.08, F(CREME), S.stein, '', 0.03);
  }
  const N = 16, P = (r, k, z) => [11 + Math.sin(k / N * 2 * PI) * r, y + 0.62 + Math.cos(k / N * 2 * PI) * r, z];
  for (let k = 0; k < N; k++) { f.dreieck([11, y + 0.62, 0.05], P(0.5, k, 0.05), P(0.5, k + 1, 0.05), F('#f5efdf'), S.leucht, [0, 0, 1]); f.stab(P(0.52, k, 0.06), P(0.52, k + 1, 0.06), 0.09, F(GOLD), S.messing); }
  for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI; f.stab([11 + Math.sin(a) * 0.36, y + 0.62 + Math.cos(a) * 0.36, 0.07], [11 + Math.sin(a) * 0.44, y + 0.62 + Math.cos(a) * 0.44, 0.07], 0.035, F(EISEN), S.metall, 0.02); }
  f.stab([11, y + 0.62, 0.08], [10.78, y + 0.76, 0.08], 0.055, F(EISEN), S.metall, 0.02); f.stab([11, y + 0.62, 0.09], [11.14, y + 0.94, 0.09], 0.04, F(EISEN), S.metall, 0.02);   // ten past ten
}

// the stretches of a face between its ground-floor windows and doors, for the stone joints
function fugen(l, unten, i) {
  const L = [...unten.map((u) => [u - 1, u + 1]), ...(i === 0 ? [[9.2, 12.8]] : i === 1 ? [[1.2, 3.6]] : [])].sort((a, b) => a[0] - b[0]), aus = [];
  let u = 0.75; for (const [p, q] of L) { if (p > u) aus.push([u, p]); u = Math.max(u, q); }
  if (l - 0.75 > u) aus.push([u, l - 0.75]);
  return aus;
}

// a big searchlight on a yoke, looking along a (0 = +z), tipped down a little
function scheinwerfer(f, x, y, z, a, weiss) {
  f.in(x, y, z, a, () => {
    f.zyl(0, 0, 0, 0.35, 0.13, 0.09, 8, F(EISEN), S.metall);
    for (const s of [-1, 1]) f.stab([s * 0.36, 0.32, 0], [s * 0.36, 0.72, 0], 0.07, F(EISEN), S.metall);
    f.stab([-0.38, 0.34, 0], [0.38, 0.34, 0], 0.08, F(EISEN), S.metall);
    const N = 12, P = (r, dz, k) => [Math.cos(k / N * 2 * PI) * r, 0.72 + Math.sin(k / N * 2 * PI) * r - dz * 0.2, dz];
    for (let k = 0; k < N; k++) {
      f.quad(P(0.2, -0.28, k), P(0.2, -0.28, k + 1), P(0.33, 0.3, k + 1), P(0.33, 0.3, k), F(weiss ? HELL : '#4a5262'), S.metall, [Math.cos((k + 0.5) / N * 2 * PI), Math.sin((k + 0.5) / N * 2 * PI), 0]);
      f.dreieck(P(0, -0.34, k), P(0.2, -0.28, k), P(0.2, -0.28, k + 1), F(EISEN), S.metall, [0, 0, -1]);
      f.dreieck(P(0, 0.31, k), P(0.28, 0.31, k), P(0.28, 0.31, k + 1), F('#fff4d0'), S.leucht, [0, 0, 1]);
      f.stab(P(0.33, 0.31, k), P(0.33, 0.31, k + 1), 0.05, F(EISEN), S.metall);
    }
  });
}

function dachdeck(f) {
  const { x0, x1, z0, z1 } = HAUS;
  // tar seams and patched places
  for (let x = x0 + 2.4; x < 30; x += 3.1) f.k(x, x + 0.05, DACH, DACH + 0.004, z0 + 0.35, z1 - 0.35, F('#3e3a45'), S.lack, 'u');
  for (const [x, z, w, t] of [[13.2, -62.4, 1.4, 0.9], [19.6, -55.8, 1.1, 1.7], [27.6, -63.4, 1.8, 1.1], [28.2, -57, 0.9, 0.9], [21.3, -65.4, 1.3, 0.8]]) f.k(x, x + w, DACH, DACH + 0.006, z, z + t, F('#4a4552'), S.dach, 'u');
  // the joints of the coping
  for (let x = x0 + 1.5; x < x1 - 1; x += 1.9) for (const z of [z0 + 0.14, z1 - 0.14]) f.k(x, x + 0.03, DACH + 1.16, DACH + 1.164, z - 0.22, z + 0.22, F('#a89678'), S.stein, 'u');
  // drain pipes along the foot of the back parapet
  f.stab([x0 + 0.5, DACH + 0.09, z0 + 0.5], [29.8, DACH + 0.09, z0 + 0.5], 0.1, F('#3f6a63'), S.metall); for (let x = x0 + 1.2; x < 30; x += 2.6) f.k(x, x + 0.1, DACH, DACH + 0.16, z0 + 0.4, z0 + 0.6, F(EISEN), S.metall);
  // searchlights on the back corners
  scheinwerfer(f, x0 + 0.3, DACH + 1.16, z0 + 0.3, -PI * 0.75, false); scheinwerfer(f, x1 - 0.3, DACH + 1.16, z0 + 0.3, PI * 0.75, false);
  // the stair hut: equipment cabinets on its wall, a lamp and a frame round its door, a vent pipe on top
  for (const [z, h] of [[-63.2, 1.5], [-62.2, 1.15], [-61.2, 1.5]]) {
    f.k(30.3, 30.6, DACH + 0.12, DACH + h, z, z + 0.85, F(GRAU), S.metall, 'r', 0.04);
    for (let k = 0; k < 4; k++) f.k(30.29, 30.3, DACH + 0.3 + k * 0.09, DACH + 0.34 + k * 0.09, z + 0.1, z + 0.5, F(EISEN), S.metall, 'r');
    for (let k = 0; k < 3; k++) f.k(30.29, 30.3, DACH + h - 0.22, DACH + h - 0.16, z + 0.14 + k * 0.14, z + 0.2 + k * 0.14, F(k === 1 ? '#ffc63e' : TUERKIS), S.leucht, 'r');
  }
  for (const x of [30.72, 32.6]) f.k(x, x + 0.1, DACH, DACH + 2.3, -57.92, -57.82, F(CREME), S.stein, 'uh');
  f.k(31.45, 31.95, DACH + 2.35, DACH + 2.52, -57.9, -57.7, F(EISEN), S.metall, 'h'); f.k(31.52, 31.88, DACH + 2.33, DACH + 2.35, -57.86, -57.74, F('#ffdf9f'), S.leucht);
  f.zyl(31.9, -62.6, DACH + 2.8, DACH + 3.5, 0.16, 0.16, 10, F(GRAU), S.metall); f.zyl(31.9, -62.6, DACH + 3.5, DACH + 3.66, 0.3, 0.06, 10, F(EISEN), S.metall);
  // cable trays from the cabinets to the mast and across to the front
  for (const z of [-63.6, -63.4]) f.stab([12, DACH + 0.05, z], [30.3, DACH + 0.05, z], 0.06, F('#2f333d'), S.metall);
  f.stab([30.2, DACH + 0.07, -60], [30.2, DACH + 0.07, -54.2], 0.12, F('#2f333d'), S.metall);
  // the mast: guy wires down to the roof, small dishes and aerial boards
  const M = REVIER.mast, oben = [M.x, DACH + M.h - 0.9, M.z];
  for (const [x, z] of [[27.4, -51.5], [32.7, -51.5], [32.75, -56.8]]) { f.stab(oben, [x, DACH + 0.1, z], 0.02, F('#d8d4cc'), S.metall); f.k(x - 0.12, x + 0.12, DACH, DACH + 0.1, z - 0.12, z + 0.12, F(EISEN), S.metall, 'u'); }
  for (const [h, a] of [[2.4, 1.2], [3.5, -2.3]]) f.in(M.x, DACH + h, M.z, a, () => { f.stab([0, 0, 0], [0, 0, 0.55], 0.06, F(EISEN), S.metall); for (const [r0, r1, z, c] of [[0.34, 0.3, 0.55, HELL], [0.1, 0.05, 0.64, EISEN]]) for (let k = 0; k < 10; k++) { const a1 = k / 10 * 2 * PI, b = (k + 1) / 10 * 2 * PI; f.dreieck([0, 0, z + 0.06], [Math.cos(a1) * r0, Math.sin(a1) * r0, z], [Math.cos(b) * r1, Math.sin(b) * r1, z], F(c), S.lack, [0, 0, 1]); } });
  // the garage roof: two cooling boxes with fans and their pipe
  for (const z of [-78, -71]) { f.k(48.4, 50.6, 4.45, 5.05, z - 0.8, z + 0.8, F('#b9c0c8'), S.metall, 'u', 0.08); for (const x of [49, 50]) { f.zyl(x, z, 5.05, 5.1, 0.42, 0.42, 12, F(EISEN), S.metall); for (const a of [0, PI / 2]) f.stab([x - Math.cos(a) * 0.4, 5.12, z - Math.sin(a) * 0.4], [x + Math.cos(a) * 0.4, 5.12, z + Math.sin(a) * 0.4], 0.04, F(GRAU), S.metall); } }
  f.stab([49.5, 4.55, -77.2], [49.5, 4.55, -71.8], 0.16, F('#3f6a63'), S.metall);
}

// a glazed notice case on the Fulton Avenue side with posters: the missing, or the heroes wanted
function kasten(f, fahndung) {
  f.k(3.4, 7.4, 0.95, 2.75, 0, 0.06, F(fahndung ? AEGISD : BLAU), S.lack, 'h', 0.02);
  f.k(3.4, 7.4, 2.75, 2.98, 0, 0.16, F(fahndung ? AEGISD : BLAU), S.lack, 'h', 0.04);
  schrift(f, fahndung ? 'WANTED' : 'MISSING', 5.4, 2.79, 0.17, 0.026, F(fahndung ? ROT : CREME), S.leucht, 0.01);
  for (let n = 0; n < 8; n++) {
    const u = 3.9 + (n % 4) * 1.0, y = 1.07 + (n / 4 | 0) * 0.83, held = ['#f06b38', '#42dccb', '#e048ac'][n % 3];
    f.k(u - 0.36, u + 0.36, y, y + 0.74, 0.06, 0.07, F(fahndung ? '#e8d8b8' : '#f5efdf'), S.stoff, 'h');
    f.k(u - 0.3, u + 0.3, y + 0.24, y + 0.68, 0.07, 0.074, F(fahndung ? held : '#c8b8a0'), S.stoff, 'h');
    f.kugel(u, y + 0.52, 0.08, 0.1, 8, F(['#c89070', '#8a5a44', '#e8b890'][n % 3]), S.stoff, 1.2);
    f.k(u - 0.15, u + 0.15, y + 0.25, y + 0.4, 0.074, 0.09, F(['#4a3a5a', '#3a4a5a', '#5a3a30'][(n + 1) % 3]), S.stoff, 'h', 0.01);
    f.k(u - 0.28, u + 0.24, y + 0.08, y + 0.12, 0.07, 0.075, F(fahndung ? '#b4202a' : '#2f5a8a'), S.stoff, 'h');
    f.k(u - 0.28, u + 0.18, y + 0.16, y + 0.19, 0.07, 0.075, F('#5a5668'), S.stoff, 'h');
  }
  for (const u of [3.4, 5.4, 7.4]) f.k(u - 0.04, u + 0.04, 0.95, 2.75, 0.09, 0.12, F(GRAU), S.metall);
}

// the blade sign at the corner of Fulton Avenue, read from both ways along the street
function ausleger(f, grund, schrifton) {
  for (const y of [3.75, 6.75]) f.stab([14.1, y, 0], [14.1, y, 0.95], 0.07, F(EISEN), S.metall);
  f.k(14.02, 14.18, 3.85, 6.65, 0.25, 0.95, F(grund), S.lack, '', 0.03);
  for (const [u, a] of [[14.185, PI / 2], [14.015, -PI / 2]]) f.in(u, 0, 0.6, a, () => [...'POLICE'].forEach((b, k) => schrift(f, b, 0, 6.18 - k * 0.43, 0, 0.048, F(schrifton), S.leucht, 0.012)));
}

export function fassadePolizei(f, seite) {
  // on the roof: the precinct's number painted big for the helicopters, and where the night shift takes its break
  for (const [a, b, c, d] of [[-1, 1, -2, -1.6], [-1, -0.6, -1.6, -0.2], [0.6, 1, -1.6, -0.2], [-1, 1, -0.2, 0.2], [0.6, 1, 0.2, 1.6], [-1, 1, 1.6, 2]]) f.k(20.4 + a, 20.4 + b, DACH, DACH + 0.01, -59.6 + c, -59.6 + d, F('#f5efdf'), S.lack, 'u');
  for (const [x, a] of [[23.2, 0.5], [24.9, -0.6]]) f.in(x, DACH, -64.6, a, () => {
    for (const u of [-0.24, 0.24]) { f.stab([u, 0, -0.22], [u, 0.46, 0.18], 0.04, F(EISEN), S.metall); f.stab([u, 0, 0.22], [u, 0.9, -0.24], 0.04, F(EISEN), S.metall); }
    f.k(-0.27, 0.27, 0.44, 0.48, -0.2, 0.22, F('#2f5a8a'), S.stoff); f.k(-0.27, 0.27, 0.66, 0.88, -0.23, -0.18, F('#2f5a8a'), S.stoff);
  });
  f.k(23.8, 24.3, DACH, DACH + 0.4, -64.6, -64.1, F('#a8763f'), S.holz, 'u', 0.03); for (const [x, z] of [[23.92, -64.45], [24.16, -64.25]]) f.zyl(x, z, DACH + 0.4, DACH + 0.52, 0.055, 0.06, 8, F('#f5efdf'), S.lack);
  seite(f, 2, () => {
    kasten(f, false); ausleger(f, BLAU, CREME);
    f.kugel(14.1, 6.95, 0.6, 0.2, 10, F('#6ab8ff'), S.leucht, 1.15); f.zyl(14.1, 0.6, 6.65, 6.78, 0.16, 0.16, 8, F(EISEN), S.metall);
  });
  seite(f, 0, () => { for (const u of [8.6, 13.4]) for (const y of [2.26, 2.78]) f.k(u - 0.2, u + 0.2, y, y + 0.04, 0.17, 0.53, F(GOLD), S.messing); });
}

export function fassadeAegis(f, fenster, seite) {
  seite(f, 2, () => {
    kasten(f, true); ausleger(f, AEGISD, ROT);
    // their plate, screwed over the foot of the old sign
    f.k(13.94, 14.26, 3.88, 4.3, 0.3, 0.9, F(AEGISD), S.metall, '', 0.03); for (const z of [0.36, 0.84]) for (const y of [3.94, 4.24]) for (const u of [13.93, 14.27]) f.kugel(u, y, z, 0.035, 6, F('#c8ced6'), S.metall);
  });
  // sensor bars over the ground-floor windows, their cable running along under the cornice
  for (let i = 0; i < 4; i++) seite(f, i, (l) => {
    for (const u of fenster[i][0]) { f.k(u - 0.5, u + 0.5, 3.36, 3.52, 0.02, 0.2, F(AEGISD), S.metall, 'h', 0.03); f.k(u - 0.38, u + 0.38, 3.42, 3.46, 0.2, 0.21, F(ROT), S.leucht, 'h'); f.stab([u + 0.5, 3.44, 0.06], [u + 0.72, 3.6, 0.06], 0.035, F('#14161c'), S.lack); }
    f.stab([1.1, 3.62, 0.06], [l - 1.1, 3.62, 0.06], 0.045, F('#14161c'), S.lack);
  });
  // on the roof: sector aerials on the back parapet, their own white searchlights, cables to the cabinets
  for (const x of [16.5, 18, 26.2, 27.7]) {
    f.stab([x, DACH + 1.16, -66.85], [x, DACH + 2.5, -66.85], 0.07, F(AEGISD), S.metall);
    f.k(x - 0.16, x + 0.16, DACH + 1.65, DACH + 2.5, -66.98, -66.9, F(HELL), S.lack, '', 0.03); f.kugel(x, DACH + 2.58, -66.85, 0.05, 6, F(ROT), S.leucht);
  }
  scheinwerfer(f, 21.5, DACH + 1.16, -66.85, PI, true); scheinwerfer(f, HAUS.x0 + 0.2, DACH + 1.16, -59, -PI / 2, true);
  for (const x of [16.5, 27.7]) f.stab([x, DACH + 0.06, -66.6], [x, DACH + 0.06, -63.6], 0.05, F('#14161c'), S.lack);
  for (const x of [13.5, 19.5, 25.5]) f.stab([x + 0.25, DACH + 0.06, -63.5], [x + 0.25, DACH + 0.06, -64.9], 0.05, F('#14161c'), S.lack);
}
