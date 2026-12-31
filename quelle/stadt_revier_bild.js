// The picture of the 9th Precinct (data: stadt_revier.js), as three parts of the city (stadtteile.js): the house with its yard
// and roof, what belongs to the police before the fracture, and what AEGIS screws on top of it after.
import { S, F } from './brooklynform.js';
import { schrift } from './schrift.js';
import { WAND, GLATT, LEUCHT } from './stadtfern.js';
import { EG, OG, DACH, HAUS, HOF, REVIER, BAU_HAUS, BAU_HOF, planRevier } from './stadt_revier.js';

const PI = Math.PI, CREME = '#efe0c2', EISEN = '#2a2e36', BLAU = '#27456e', GOLD = '#e8b04a', HOLZ = '#8a5a34', ROT = '#ff2a3a', AEGISD = '#2b2f3b';
const BREIT = HAUS.x1 - HAUS.x0, TIEF = HAUS.z1 - HAUS.z0;
// the four faces: x along the face, z > 0 out into the open
const SEITEN = [[HAUS.x0, HAUS.z1, 0, BREIT], [HAUS.x1, HAUS.z0, PI, BREIT], [HAUS.x0, HAUS.z0, -PI / 2, TIEF], [HAUS.x1, HAUS.z1, PI / 2, TIEF]];
const seite = (f, i, fn) => { const [x, z, a, l] = SEITEN[i]; f.in(x, 0, z, a, () => fn(l)); };
// windows per face: middles along it, on the ground floor and above
const FENSTER = [
  [[3.3, 6.6, 15.9, 19.2], [3.3, 6.6, 11, 15.4, 18.7]],
  [[5, 9], [3.5, 8, 12.5, 18]],
  [[11], [4, 8, 12]],
  [[4, 11.5], [8.5, 12.5]],
];

function fenster(f, u, y, w, h) {   // outside: stone surround and dark glass; inside: the bright sky in it
  f.k(u - w / 2 - 0.12, u + w / 2 + 0.12, y - 0.14, y, 0, 0.14, F(CREME), S.stein, 'h');
  f.k(u - w / 2 - 0.12, u + w / 2 + 0.12, y + h, y + h + 0.2, 0, 0.1, F(CREME), S.stein, 'h');
  f.k(u - w / 2, u + w / 2, y, y + h, 0, 0.03, F('#31566e'), S.glas, 'h');
  for (const s of [-1, 0, 1]) f.k(u + s * w / 2 - 0.04, u + s * w / 2 + 0.04, y, y + h, 0.03, 0.07, F(CREME), S.holz, 'h');
  f.k(u - w / 2, u + w / 2, y + h * 0.55, y + h * 0.55 + 0.07, 0.03, 0.07, F(CREME), S.holz, 'h');
  f.k(u - w / 2, u + w / 2, y, y + h, -0.42, -0.4, F('#bcd8ea'), S.leucht, 'v');
  for (const s of [-1, 0, 1]) f.k(u + s * w / 2 - 0.05, u + s * w / 2 + 0.05, y - 0.05, y + h + 0.05, -0.46, -0.42, F(EISEN), S.metall, 'v');
  f.k(u - w / 2 - 0.1, u + w / 2 + 0.1, y - 0.12, y, -0.55, -0.4, F(HOLZ), S.holz, 'v');
}
// the old police emblem: a shield with a star
function wappen(f, x, y, z, s) {
  const c = F(GOLD), P = [[-0.5, 1], [0.5, 1], [0.55, 0.35], [0, -0.15], [-0.55, 0.35]].map(([a, b]) => [x + a * s, y + b * s, z]);
  for (let i = 1; i < P.length - 1; i++) f.dreieck(P[0], P[i], P[i + 1], F(BLAU), S.lack, [0, 0, 1]);
  P.forEach((p, i) => f.stab(p, P[(i + 1) % P.length], 0.09 * s, c, S.messing));
  const R = Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + i * PI / 5, r = (i % 2 ? 0.14 : 0.34) * s; return [x + Math.cos(a) * r, y + 0.55 * s + Math.sin(a) * r, z + 0.04]; });
  R.forEach((p, i) => f.dreieck([x, y + 0.55 * s, z + 0.06], p, R[(i + 1) % 10], c, S.messing, [0, 0, 1]));
}
function lampe(f, x, y, z, c = '#ffdf9f') { f.k(x - 0.35, x + 0.35, y, y + 0.08, z - 0.35, z + 0.35, F(EISEN), S.metall); f.k(x - 0.28, x + 0.28, y - 0.05, y, z - 0.28, z + 0.28, F(c), S.leucht, 'o'); }
function stuhl(f, x, y, z, a, c = BLAU) { f.in(x, y, z, a, () => { f.k(-0.25, 0.25, 0.44, 0.52, -0.23, 0.23, F(c), S.stoff, '', 0.04); f.k(-0.23, 0.23, 0.55, 1.05, -0.26, -0.19, F(c), S.stoff, '', 0.04); f.stab([0, 0, 0], [0, 0.45, 0], 0.07, F(EISEN), S.metall); f.k(-0.22, 0.22, 0, 0.05, -0.22, 0.22, F(EISEN), S.metall); }); }
function schirm(f, x, y, z, b, h, c = '#7fe0d8') { f.k(x - b / 2, x + b / 2, y, y + h, z - 0.04, z, F(EISEN), S.lack); f.k(x - b / 2 + 0.05, x + b / 2 - 0.05, y + 0.05, y + h - 0.05, z, z + 0.012, F(c), S.leucht, 'h'); }
function kamera(f, x, y, z, a) { f.in(x, y, z, a, () => { f.stab([0, 0, 0], [0, -0.1, 0.25], 0.06, F(EISEN), S.metall); f.k(-0.11, 0.11, -0.28, -0.08, 0.15, 0.6, F('#d8d4cc'), S.lack, '', 0.04); f.kugel(0, -0.18, 0.62, 0.07, 6, F('#22303a'), S.glas); }); }

function innen(f) {
  // ground floor: the floor in two tones, the lamps, what is on the walls
  for (let x = 11.4; x < 32.6; x += 1.2) for (let z = -60; z < -51.5; z += 1.2) if ((Math.round((x - 11.4) / 1.2) + Math.round((z + 60) / 1.2)) % 2) f.k(x, Math.min(32.6, x + 1.2), EG, EG + 0.008, z, Math.min(-51.4, z + 1.2), F('#7c6f66'), S.stein, 'u');
  for (const [x, z] of [[15, -55.5], [22, -55.5], [29, -55.5], [13, -63.5], [19.5, -63.5], [25, -62], [30, -62.5]]) lampe(f, x, OG - 0.34, z);
  for (const [x, z] of [[14, -54], [22, -54], [29.5, -54], [15, -63], [22.5, -61.5], [29, -61]]) lampe(f, x, DACH - 0.34, z);
  // monitors behind the desk, the emblem above the way to the back
  for (let i = 0; i < 3; i++) schirm(f, 14 + i * 1.5, 1.9, -59.98, 1.3, 0.85, i === 1 ? '#3f8fa8' : '#7fe0d8');
  wappen(f, 20.6, 1.8, -59.96, 0.95);
  for (const x of [14.2, 18]) { stuhl(f, x, EG, -58, 0); schirm(f, x + 0.6, 1.36, -56.5, 0.55, 0.36); }
  // the missing-persons board on the west wall (what hangs on it belongs to the state)
  f.k(11.4, 11.46, 1.0, 2.6, -57.6, -53.2, F(HOLZ), S.holz, 'l', 0.02);
  // chairs in the interrogation room, the one-way glass
  for (const [z, a] of [[-65.75, 0], [-63.65, PI]]) stuhl(f, 19.5, EG, z, a, '#5a6270');
  f.k(17.26, 17.29, 1.2, 2.3, -65.8, -63.4, F('#2a3a48'), S.glas); lampe(f, 19.5, 2.6, -64.8, '#fff4d0');
  for (const x of [11.6, 14.5]) f.k(x + 0.1, x + 0.6, 0.65, 0.78, -66.4, -65.9, F('#d8d4cc'), S.stoff, 'u', 0.04);
  // upper floor: chairs, screens, papers on the desks
  for (const [x, z] of [[19.4, -55.6], [23.2, -55.6], [19.4, -53], [23.2, -53]]) { schirm(f, x + 1.45, OG + 0.92, z + 0.25, 0.6, 0.4); f.k(x + 1.42, x + 1.48, OG + 0.8, OG + 0.94, z + 0.18, z + 0.24, F(EISEN), S.metall); for (let i = 0; i < 3; i++) f.k(x + 0.25 + i * 0.3, x + 0.5 + i * 0.3, OG + 0.8, OG + 0.806 + i * 0.01, z + 0.3, z + 0.65, F('#f4ecd8'), S.stoff, 'u'); stuhl(f, x + 1.1, OG, z + 1.25, PI); }
  stuhl(f, 13.7, OG, -55.3, 0, '#6a3f32'); schirm(f, 14.3, OG + 0.92, -54.2, 0.55, 0.36); f.k(12.8, 13.3, OG + 0.8, OG + 0.83, -54.1, -53.7, F('#f4ecd8'), S.stoff, 'u');
  // operations room: the city on the table, a wall of screens
  f.k(13.55, 17.25, OG + 0.9, OG + 0.915, -63.85, -62.15, F('#3fb8c0'), S.leucht, 'u');
  for (let i = 0; i < 5; i++) f.k(13.8 + i * 0.75, 13.86 + i * 0.75, OG + 0.916, OG + 0.92, -63.8, -62.2, F('#20343c'), S.lack, 'u');
  f.k(13.6, 17.2, OG + 0.916, OG + 0.92, -63.03, -62.97, F('#20343c'), S.lack, 'u');
  f.in(11.42, 0, -63, PI / 2, () => { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) schirm(f, -1.6 + i * 1.6, OG + 1 + j * 0.95, 0.03, 1.5, 0.88, (i + j) % 2 ? '#3f8fa8' : '#7fe0d8'); });
  for (let x = 27; x < 30.4; x += 1.1) for (let j = 0; j < 7; j++) for (let i = 0; i < 3; i++) f.k(x + 0.12 + i * 0.22, x + 0.2 + i * 0.22, OG + 0.3 + j * 0.27, OG + 0.34 + j * 0.27, -52.62, -52.6, F(['#6af0e0', '#8fe86a', '#ffc24a'][(i + j * 2 + Math.round(x)) % 3]), S.leucht, 'v');
}

function dach(f) {
  for (const P of REVIER.plattformen) {   // the drone pad: a yellow frame, two contact rings, the charging column
    for (const [a, b, c, d] of [[-1.65, 1.65, -1.15, -1.03], [-1.65, 1.65, 1.03, 1.15], [-1.65, -1.53, -1.03, 1.03], [1.53, 1.65, -1.03, 1.03]]) f.k(P.x + a, P.x + b, DACH + 0.22, DACH + 0.232, P.z + c, P.z + d, F('#ffc63e'), S.lack, 'u');
    for (const dx of [-0.85, 0.85]) for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, b = (i + 1) / 16 * 2 * PI; f.stab([P.x + dx + Math.cos(a) * 0.6, DACH + 0.23, P.z + Math.sin(a) * 0.6], [P.x + dx + Math.cos(b) * 0.6, DACH + 0.23, P.z + Math.sin(b) * 0.6], 0.07, F('#6af0e0'), S.leucht, 0.015); }
    f.k(P.x - 0.12, P.x + 0.12, DACH + 0.22, DACH + 0.9, P.z - 1.15, P.z - 0.95, F('#4a5262'), S.metall, 'u', 0.04); f.k(P.x - 0.07, P.x + 0.07, DACH + 0.6, DACH + 0.8, P.z - 0.95, P.z - 0.935, F('#6af0e0'), S.leucht, 'h');
  }
  const M = REVIER.mast;   // the radio mast: a lattice tower with its aerials
  const ecke = (i, h) => { const r = 0.55 * (1 - h / (M.h * 1.25)); return [M.x + (i % 3 ? 1 : -1) * r, DACH + 0.8 + h, M.z + (i < 2 ? -1 : 1) * r]; };
  for (let i = 0; i < 4; i++) { f.stab(ecke(i, 0), ecke(i, M.h - 0.8), 0.07, F('#c4322c'), S.lack); for (let h = 0; h < M.h - 1.6; h += 1.1) { f.stab(ecke(i, h), ecke((i + 1) % 4, h + 1.1), 0.035, F('#d8d4cc'), S.metall); f.stab(ecke(i, h + 1.1), ecke((i + 1) % 4, h + 1.1), 0.035, F('#d8d4cc'), S.metall); } }
  f.stab([M.x, DACH + M.h, M.z], [M.x, DACH + M.h + 2, M.z], 0.05, F(EISEN), S.metall); f.kugel(M.x, DACH + M.h + 2.05, M.z, 0.11, 7, F(ROT), S.leucht);
  for (const [dy, a] of [[M.h - 1.4, 0.3], [M.h - 0.5, -0.9]]) f.in(M.x, DACH + dy, M.z, a, () => { f.stab([-0.9, 0, 0], [0.9, 0, 0], 0.04, F(EISEN), S.metall); for (const x of [-0.85, 0.85]) f.k(x - 0.06, x + 0.06, -0.35, 0.35, -0.04, 0.04, F('#d8d4cc'), S.lack); });
  for (const [x, a] of [[12.2, -0.5], [31.8, 0.5]]) f.in(x, DACH + 1.16, -51.4, a, () => { f.stab([0, 0, 0], [0, 0.45, 0], 0.09, F(EISEN), S.metall); f.k(-0.32, 0.32, 0.4, 0.95, -0.25, 0.25, F('#4a5262'), S.metall, '', 0.08); f.k(-0.25, 0.25, 0.47, 0.88, 0.25, 0.27, F('#fff4d0'), S.leucht, 'h'); });
}

// painted look: stone quoins at the corners, keystones over the windows, loose bricks in lighter and darker tones
function schmuck(f) {
  SEITEN.forEach((_, i) => seite(f, i, (l) => {
    for (let y = OG + 0.14, n = 0; y < DACH - 0.6; y += 0.36, n++) for (const [u, s] of [[0, 1], [l, -1]]) f.k(Math.min(u, u + s * (n % 2 ? 0.45 : 0.75)), Math.max(u, u + s * (n % 2 ? 0.45 : 0.75)), y, y + 0.3, 0, 0.06, F('#d8c6a8'), S.stein, 'h', 0.02);
    for (let y = 0.7, n = 0; y < OG - 0.5; y += 0.52, n++) for (const [u, s] of [[0, 1], [l, -1]]) f.k(Math.min(u, u + s * (n % 2 ? 0.4 : 0.65)), Math.max(u, u + s * (n % 2 ? 0.4 : 0.65)), y, y + 0.46, 0, 0.05, F(n % 2 ? '#c4b294' : '#e6d6b8'), S.stein, 'h', 0.025);
    for (const u of FENSTER[i][0]) f.k(u - 0.16, u + 0.16, 2.88, 3.28, 0, 0.16, F('#e6d6b8'), S.stein, 'h', 0.03);
    for (const u of FENSTER[i][1]) f.k(u - 0.16, u + 0.16, OG + 2.82, OG + 3.2, 0, 0.14, F(CREME), S.stein, 'h', 0.03);
    for (let n = 0; n < l * 3; n++) { const u = 0.9 + (n * 7.31 + i * 3.7) % (l - 1.8), y = OG + 0.2 + Math.floor((n * 5.17) % 10) * 0.29; if (!FENSTER[i][1].some((w) => Math.abs(w - u) < 1.15 && y > OG + 0.6 && y < OG + 3.3)) f.k(u, u + 0.3, y, y + 0.11, 0, 0.018, F(['#a8503c', '#73302c', '#b86a48', '#8f3f34'][n % 4]), S.lack, 'h'); }
  }));
  for (const i of [2, 3]) seite(f, i, (l) => {   // down pipes and the air conditioners
    f.stab([0.95, 0.2, 0.14], [0.95, DACH - 0.4, 0.14], 0.14, F('#3f6a63'), S.metall); for (const y of [1.4, 3.6, 5.8]) f.k(0.83, 1.07, y, y + 0.07, 0, 0.23, F(EISEN), S.metall);
    const u = FENSTER[i][1][0]; f.k(u - 0.45, u + 0.45, OG + 0.42, OG + 0.9, 0, 0.42, F('#b9c0c8'), S.metall, '', 0.05); for (let k = 0; k < 4; k++) f.k(u - 0.35, u + 0.35, OG + 0.5 + k * 0.09, OG + 0.53 + k * 0.09, 0.42, 0.43, F(EISEN), S.metall);
  });
  seite(f, 0, () => {   // brass plate by the door, a bench and two planters with shrubs
    f.k(8.25, 9.05, 1.35, 1.95, 0, 0.04, F(GOLD), S.messing, 'h', 0.02); for (let k = 0; k < 3; k++) f.k(8.35, 8.95 - k * 0.12, 1.75 - k * 0.13, 1.79 - k * 0.13, 0.04, 0.045, F('#5a4020'), S.lack, 'h');
    for (const u of [8.2, 13.8]) { f.zyl(u, 0.55, EG, EG + 0.45, 0.26, 0.3, 8, F('#8f3f34'), S.ziegel); for (const [dx, dy, r] of [[0, 0.68, 0.3], [-0.16, 0.56, 0.2], [0.18, 0.6, 0.22]]) f.kugel(u + dx, EG + dy, 0.55, r, 7, F(dx ? '#4f7a3a' : '#6a9a44'), S.lack); }
  });
}

// the roof between the parked carriers: vents, cable runs, the painted parking frames
function dachzeug(f) {
  for (const [x, z] of [[12.3, -65.6], [20.4, -65.8], [29.3, -65.2], [29.6, -62.6]]) { f.k(x - 0.5, x + 0.5, DACH, DACH + 0.55, z - 0.4, z + 0.4, F('#9aa0aa'), S.metall, 'u', 0.06); f.zyl(x, z, DACH + 0.55, DACH + 0.65, 0.26, 0.26, 10, F(EISEN), S.metall); }
  for (const x of [11.75, 28.9]) f.stab([x, DACH + 0.06, -65.8], [x, DACH + 0.06, -54.6], 0.1, F('#2f333d'), S.metall);
  for (const C of REVIER.carrier) for (const [x, z] of [[-2.6, -4.3], [2.6, -4.3], [-2.6, 4.3], [2.6, 4.3]]) { f.k(C.x + x - 0.5, C.x + x + 0.5, DACH, DACH + 0.008, C.z + z - 0.08, C.z + z + 0.08, F('#ffc63e'), S.lack, 'u'); f.k(C.x + x + Math.sign(x) * 0.42, C.x + x + Math.sign(x) * 0.58, DACH, DACH + 0.008, C.z + z - (z > 0 ? 1 : 0), C.z + z + (z > 0 ? 0 : 1), F('#ffc63e'), S.lack, 'u'); }
}

// the yard: what a working station has lying about
function hofzeug(f) {
  for (const [x, y, z, s] of [[43.9, EG, -79.6, 0.8], [43.9, EG + 0.8, -79.6, 0.6], [43.0, EG, -68.2, 0.7]]) { f.k(x - s / 2, x + s / 2, y, y + s, z - s / 2, z + s / 2, F('#a8763f'), S.holz, '', 0.04); f.k(x - s / 2 - 0.01, x + s / 2 + 0.01, y + s * 0.42, y + s * 0.56, z - s / 2 - 0.01, z + s / 2 + 0.01, F('#6a4228'), S.holz); }
  for (let i = 0; i < 4; i++) { f.zyl(38.4, -80.1, EG + i * 0.26, EG + i * 0.26 + 0.22, 0.42, 0.42, 10, F('#22252c'), S.lack); f.zyl(38.4, -80.1, EG + i * 0.26 + 0.22, EG + i * 0.26 + 0.224, 0.2, 0.2, 10, F('#8d929c'), S.metall); }
  for (const [x, z, c] of [[12.2, -80, '#3a6a8a'], [13, -79.6, '#c4522c'], [12.2, -68.3, '#3a6a8a']]) { f.zyl(x, z, EG, EG + 0.95, 0.34, 0.34, 10, F(c), S.lack); for (const y of [0.3, 0.68]) f.zyl(x, z, EG + y, EG + y + 0.05, 0.36, 0.36, 10, F(EISEN), S.metall); }
  for (const x of [12.6, 33.6, 44.2]) { const z = x > 40 ? -71.4 : -67.4; f.stab([x, EG, z], [x, 4.2, z], 0.11, F(EISEN), S.metall); f.stab([x, 4.2, z], [x, 4.3, z - 0.5], 0.08, F(EISEN), S.metall); f.k(x - 0.2, x + 0.2, 4.18, 4.3, z - 0.8, z - 0.45, F(EISEN), S.metall); f.k(x - 0.15, x + 0.15, 4.15, 4.18, z - 0.76, z - 0.5, F('#ffdf9f'), S.leucht, 'o'); }
  // the charging stations: rounded head, two arms, glowing strips, the cable to the wall, the number
  REVIER.ladeplaetze.forEach(({ x }, i) => {
    f.k(x - 0.56, x + 0.56, 2.5, 2.72, -80.65, -80.1, F('#e6e8ea'), S.lack, '', 0.09); f.k(x - 0.3, x + 0.3, 2.56, 2.66, -80.1, -80.085, F('#6af0e0'), S.leucht, 'h');
    for (const s of [-1, 1]) { f.k(x + s * 0.5 - 0.09, x + s * 0.5 + 0.09, 0.9, 2.3, -80.34, -80.16, F('#e6e8ea'), S.lack, '', 0.06); f.k(x + s * 0.5 - 0.025, x + s * 0.5 + 0.025, 1.05, 2.15, -80.16, -80.15, F('#6af0e0'), S.leucht, 'h'); f.stab([x + s * 0.5, 1.5, -80.2], [x + s * 0.36, 1.5, -79.85], 0.09, F(EISEN), S.metall); }
    for (let k = 0; k < 8; k++) f.k(x - 0.65 + k * 0.165, x - 0.55 + k * 0.165, EG + 0.12, EG + 0.128, -79.32, -79.2, F(k % 2 ? '#22252c' : '#ffc63e'), S.lack, 'u');
    f.stab([x + 0.4, 2.4, -80.55], [x + 0.95, 1.2, -80.6], 0.07, F('#22252c'), S.lack);
    schrift(f, String(i + 1), x, 2.82, -80.3, 0.035, F(CREME), S.lack, 0.02);
  });
}

// inside: a painted dado along the walls, a clock, the water cooler, filing cabinets
function moebel(f) {
  for (const [x0, x1, z0, z1] of [[11.4, 11.43, -59.9, -51.4], [32.57, 32.6, -59.9, -51.4], [11.4, 20.5, -51.43, -51.4], [23.5, 32.6, -51.43, -51.4], [11.4, 23.9, -60, -59.97], [25.9, 32.6, -60, -59.97]]) { f.k(x0, x1, EG, 1.1, z0, z1, F('#3a5a7a'), S.putz, 'u'); f.k(x0 - 0.01, x1 + 0.01, 1.1, 1.18, z0 - 0.01, z1 + 0.01, F(CREME), S.holz); }
  f.in(27.5, 2.7, -59.97, 0, () => { for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, b = (i + 1) / 16 * 2 * PI, P = (w, r) => [Math.sin(w) * r, Math.cos(w) * r, 0.03]; f.dreieck([0, 0, 0.03], P(b, 0.3), P(a, 0.3), F('#f4ecd8'), S.lack, [0, 0, 1]); f.stab(P(a, 0.31), P(b, 0.31), 0.05, F(EISEN), S.metall); } f.stab([0, 0, 0.05], [0, 0.22, 0.05], 0.025, F(EISEN), S.metall); f.stab([0, 0, 0.05], [0.14, 0.05, 0.05], 0.035, F(EISEN), S.metall); });
  f.k(31.7, 32.2, EG, 1.1, -59.6, -59.1, F('#e6e8ea'), S.lack, 'u', 0.05); f.zyl(31.95, -59.35, 1.1, 1.55, 0.2, 0.2, 10, F('#8fd0e8'), S.glas);
  for (let x = 20.4; x < 24; x += 0.7) { f.k(x, x + 0.62, OG, OG + 1.4, -56.95, -56.45, F('#6a7482'), S.metall, 'u', 0.03); for (let k = 0; k < 3; k++) f.k(x + 0.2, x + 0.42, OG + 0.3 + k * 0.45, OG + 0.35 + k * 0.45, -56.45, -56.42, F(GOLD), S.messing); }
}

function haus(f) {
  for (const [x0, x1, y0, y1, z0, z1, c, st] of [...BAU_HAUS, ...BAU_HOF]) if (c) f.k(x0, x1, y0, y1, z0, z1, F(c), st, y0 <= EG ? 'u' : '');
  FENSTER.forEach(([unten, oben], i) => seite(f, i, (l) => {
    for (const u of unten) fenster(f, u, 1.1, 1.7, 1.8);
    for (const u of oben) fenster(f, u, OG + 0.9, 1.5, 1.95);
    // stone courses: the foot, between the floors, the cornice under the parapet
    for (const [p, q] of i === 0 ? [[0, 9.6], [12.4, l]] : i === 1 ? [[0, 1.4], [3.4, l]] : [[0, l]]) f.k(p, q, EG, EG + 0.5, 0, 0.09, F('#9c8f80'), S.stein, 'uh', 0.02);
    f.k(-0.1, l + 0.1, OG - 0.2, OG + 0.12, 0, 0.16, F(CREME), S.stein, 'h', 0.03);
    f.k(-0.2, l + 0.2, DACH - 0.3, DACH + 0.02, 0, 0.3, F(CREME), S.stein, 'h', 0.04);
    for (let u = 0.4; u < l - 0.2; u += 0.7) f.k(u, u + 0.22, DACH - 0.52, DACH - 0.3, 0, 0.2, F(CREME), S.stein, 'h');
  }));
  seite(f, 0, () => {   // the front: the doorway with its stone frame, the carved name, the emblem, the door leaves standing open
    for (const u of [9.35, 12.4]) f.k(u, u + 0.25, EG, 3.15, 0, 0.22, F(CREME), S.stein, 'uh', 0.04);
    f.k(9.2, 12.8, 3.04, 3.45, 0, 0.3, F(CREME), S.stein, 'h', 0.05);
    for (const [u, s] of [[9.6, 1], [12.4, -1]]) { f.k(u - 0.03 + s * 0.02, u + 0.05 + s * 0.02, EG, 2.9, -1.75, -0.42, F('#1f3f5a'), S.lack, 'u', 0.02); f.k(u + s * 0.08 - 0.02, u + s * 0.08 + 0.02, 1.1, 1.5, -0.9, -0.75, F(GOLD), S.messing); }
    f.k(7.4, 14.6, DACH + 0.16, DACH + 0.9, 0.02, 0.14, F('#1f3f5a'), S.lack, 'h', 0.03);   // on the parapet, above the cornice
    schrift(f, '9TH PRECINCT', 11, DACH + 0.33, 0.17, 0.095, F(CREME), S.leucht, 0.04);
    wappen(f, 11, 3.55, 0.2, 1.4);
    f.k(9.6, 12.4, EG, EG + 0.03, 0.05, 1.4, F('#5a5560'), S.stoff, 'u');
  });
  for (const y of [2.6]) seite(f, 1, () => { f.k(1.1, 3.7, y + 0.1, y + 0.3, 0, 0.6, F(BLAU), S.lack, 'h', 0.04); f.k(3.42, 3.5, EG, 2.7, -1.7, -0.42, F('#1f3f5a'), S.lack, 'u', 0.02); });
  // the hut on the roof: its frame and the sign to the stair
  f.k(30.7, 32.7, DACH + 2.3, DACH + 2.6, -58.02, -57.88, F('#1f3f5a'), S.lack);
  // stair rails
  f.stab([23, EG + 1, -65.02], [28.6, OG + 1, -65.02], 0.06, F(EISEN), S.metall); for (let i = 0; i <= 5; i++) { const x = 23 + i * 1.12, y = EG + i * (OG - EG) / 5; f.stab([x, y, -65.02], [x, y + 1, -65.02], 0.04, F(EISEN), S.metall); }
  f.stab([30.82, OG + 1, -63.5], [30.82, DACH + 1, -57.9], 0.06, F(EISEN), S.metall);
  // upstairs the outer walls are plastered inside (behind the panes of the windows)
  seite(f, 0, (l) => f.k(0.4, l - 0.4, OG, DACH - 0.25, -0.41, -0.4, F('#c9c2ae'), S.putz, 'v')); seite(f, 2, (l) => f.k(0.4, l - 0.4, OG, DACH - 0.25, -0.41, -0.4, F('#c9c2ae'), S.putz, 'v'));
  seite(f, 1, (l) => f.k(0.4, l - 0.4, OG, DACH - 0.25, -0.41, -0.4, F('#c9c2ae'), S.putz, 'v')); seite(f, 3, (l) => f.k(0.4, l - 0.4, OG, DACH - 0.25, -0.41, -0.4, F('#c9c2ae'), S.putz, 'v'));
  innen(f); dach(f); schmuck(f); dachzeug(f); hofzeug(f); moebel(f);
  for (const [x, z, a] of [[11.1, -51, -PI / 4], [32.9, -51, PI / 4], [11, -66.8, -PI * 3 / 4], [32.9, -67, PI * 3 / 4]]) kamera(f, x, DACH - 0.75, z, a);
  // the yard: parking lines, the drum of the gate, hazard stripes before the garage doors, the lamp over them
  for (const z of [-79.9, -75.4, -70.9]) f.k(18.4, 25.6, EG, EG + 0.008, z - 0.06, z + 0.06, F('#e8dfc8'), S.lack, 'u');
  for (const T of REVIER.garagentore) { for (let z = T.z0; z < T.z1 - 0.1; z += 0.5) f.k(T.x - 0.9, T.x - 0.55, EG, EG + 0.008, z, z + 0.25, F('#ffc63e'), S.lack, 'u'); f.k(T.x - 0.2, T.x, T.h + 0.35, T.h + 0.55, (T.z0 + T.z1) / 2 - 0.3, (T.z0 + T.z1) / 2 + 0.3, F('#ffdf9f'), S.leucht); }
  for (const { x } of REVIER.ladeplaetze) f.k(x - 0.4, x + 0.4, EG + 0.12, EG + 0.14, -80.2, -79.45, F('#6af0e0'), S.leucht, 'u');
  f.in(44.98, 0, -74.75, -PI / 2, () => schrift(f, '9', 0, 3.55, 0.02, 0.11, F(CREME), S.lack, 0.02));
}

// ---- before the fracture: the flag, the two green lamps, the faces of the missing
function steckbrief(f, x, y, z, i, held) {
  f.k(x - 0.3, x + 0.3, y, y + 0.82, z, z + 0.012, F(held ? '#e8d8b8' : '#f5efdf'), S.stoff, 'h');
  f.k(x - 0.25, x + 0.25, y + 0.66, y + 0.77, z + 0.012, z + 0.016, F(held ? '#b4202a' : '#2f5a8a'), S.stoff, 'h');
  if (held) f.k(x - 0.21, x + 0.21, y + 0.22, y + 0.62, z + 0.012, z + 0.016, F(['#f06b38', '#42dccb', '#e048ac'][i % 3]), S.stoff, 'h'); else f.k(x - 0.21, x + 0.21, y + 0.22, y + 0.62, z + 0.012, z + 0.016, F('#c8b8a0'), S.stoff, 'h');
  f.kugel(x, y + 0.47, z + 0.02, 0.09, 8, F(['#c89070', '#8a5a44', '#e8b890'][i % 3]), S.stoff, 0.11);
  f.k(x - 0.13, x + 0.13, y + 0.23, y + 0.36, z + 0.016, z + 0.03, F(['#4a3a5a', '#3a4a5a', '#5a3a30'][(i + 1) % 3]), S.stoff, 'h', 0.01);
  for (let k = 0; k < 2; k++) f.k(x - 0.23 + k * 0.04, x + 0.23 - k * 0.06, y + 0.08 + k * 0.06, y + 0.11 + k * 0.06, z + 0.012, z + 0.016, F('#5a5668'), S.stoff, 'h');
}
const brett = (f, held) => f.in(11.47, 0, -55.4, PI / 2, () => { for (let i = 0; i < 10; i++) steckbrief(f, -1.7 + (i % 5) * 0.85, 1.08 + (i / 5 | 0) * 0.74 * 1, 0.01, i, held); });

function polizei(f) {
  brett(f, false);
  seite(f, 0, () => {
    for (const u of [8.6, 13.4]) { f.stab([u, 2.0, 0], [u, 2.3, 0.35], 0.06, F(EISEN), S.metall); f.k(u - 0.14, u + 0.14, 2.3, 2.34, 0.21, 0.49, F(EISEN), S.metall); f.kugel(u, 2.52, 0.35, 0.18, 9, F('#8affb0'), S.leucht, 0.2); f.k(u - 0.1, u + 0.1, 2.72, 2.78, 0.25, 0.45, F(EISEN), S.metall); }
    // the flag on its pole
    const x = 5, y = 6.1; f.stab([x, y - 0.7, 0], [x, y + 0.5, 1.5], 0.07, F('#d8d4cc'), S.metall); f.kugel(x, y + 0.5, 1.5, 0.09, 6, F(GOLD), S.messing);
    for (let i = 0; i < 7; i++) f.quad([x, y + 0.42 - i * 0.17, 1.4], [x, y + 0.25 - i * 0.17, 1.4], [x + 0.06, y - 0.55 - i * 0.17, 0.55], [x + 0.06, y - 0.38 - i * 0.17, 0.55], F(i % 2 ? '#f2ead8' : '#c4322c'), S.tuch);
    f.quad([x - 0.012, y + 0.42, 1.4], [x - 0.012, y - 0.09, 1.4], [x + 0.03, y - 0.55, 0.96], [x + 0.03, y - 0.04, 0.96], F('#27456e'), S.tuch);
  });
}

// ---- after: AEGIS. Its plate is screwed over the old emblem, which still shows round it
function aegis(f) {
  brett(f, true);
  seite(f, 0, () => {
    f.k(10.45, 11.55, 3.95, 4.5, 0.26, 0.34, F(AEGISD), S.metall, '', 0.04); for (const [u, y] of [[10.54, 4.03], [11.46, 4.03], [10.54, 4.42], [11.46, 4.42]]) f.kugel(u, y, 0.35, 0.045, 6, F('#c8ced6'), S.metall);
    schrift(f, 'AEGIS', 11, 4.1, 0.37, 0.042, F(ROT), S.leucht, 0.06);
    for (const u of [4.95, 17.45]) {   // the banners
      f.stab([u - 0.75, DACH - 0.5, 0.3], [u + 0.75, DACH - 0.5, 0.3], 0.07, F(EISEN), S.metall);
      f.k(u - 0.62, u + 0.62, 3.1, DACH - 0.55, 0.28, 0.32, F('#7a1822'), S.tuch, '', 0.01);
      f.k(u - 0.62, u + 0.62, 3.35, 3.5, 0.32, 0.33, F('#e8e4dc'), S.tuch, 'h');
      for (const [k, b] of [...'AEGIS'].entries()) schrift(f, b, u, 6.1 - k * 0.52, 0.34, 0.075, F('#f4ecdc'), S.stoff, 0.02);
    }
    // the checkpoint: two scanner posts and a beam of red light before the door
    for (const u of [9.0, 13.0]) { f.k(u - 0.16, u + 0.16, EG, 2.5, 0.55, 0.87, F(AEGISD), S.metall, 'u', 0.05); f.k(u - 0.04, u + 0.04, 0.5, 2.3, 0.87, 0.89, F(ROT), S.leucht); }
    f.k(9.16, 12.84, 2.42, 2.5, 0.66, 0.76, F(AEGISD), S.metall); f.k(9.16, 12.84, 2.38, 2.42, 0.69, 0.73, F(ROT), S.leucht);
    for (const u of [8.6, 13.4]) { f.k(u - 0.2, u + 0.2, 2.3, 2.75, 0, 0.32, F(AEGISD), S.metall, 'h', 0.05); f.k(u - 0.12, u + 0.12, 2.4, 2.65, 0.32, 0.34, F(ROT), S.leucht, 'h'); }
  });
  // red surveillance lamps round the house, the garage and the gates
  for (let i = 1; i < 4; i++) seite(f, i, (l) => { for (const u of [1.2, l - 1.2]) { f.k(u - 0.16, u + 0.16, 3.2, 3.5, 0, 0.22, F(AEGISD), S.metall, 'h', 0.03); f.k(u - 0.1, u + 0.1, 3.14, 3.2, 0.04, 0.2, F(ROT), S.leucht); } });
  for (const z of [-80, -74.75, -69]) f.k(44.8, 45, 3.75, 3.95, z - 0.14, z + 0.14, F(ROT), S.leucht);
  for (const z of [-77.3, -71.7]) f.k(11.35, 11.55, 3.34, 3.56, z - 0.12, z + 0.12, F(ROT), S.leucht);
  // screens turn red
  for (let i = 0; i < 3; i++) schirm(f, 14 + i * 1.5, 1.9, -59.96, 1.28, 0.83, '#c42838');
  // the landing stands the carriers rest on
  for (const C of REVIER.carrier) for (const z of [-2.6, 2.6]) for (const s of [-1, 1]) { const x = C.x + s * 0.75; f.stab([x + s * 0.55, DACH + 0.06, C.z + z], [x, DACH + 1.3, C.z + z], 0.17, F(AEGISD), S.metall); f.k(x + s * 0.55 - 0.32, x + s * 0.55 + 0.32, DACH, DACH + 0.1, C.z + z - 0.32, C.z + z + 0.32, F('#4a5262'), S.metall, 'u', 0.03); }
  // the dish of their own network on the roof
  f.in(14, DACH, -54, 0.5, () => { f.zyl(0, 0, 0, 0.9, 0.3, 0.16, 10, F(AEGISD), S.metall); const P = (r, y, a) => [Math.cos(a) * r, 1.6 + Math.sin(a) * r, y]; for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI, b = (i + 1) / 18 * 2 * PI; f.dreieck([0, 1.6, 0], P(1.15, 0.45, a), P(1.15, 0.45, b), F(i % 2 ? '#e6e8ee' : '#cdd2dc'), S.lack, [0, 0, 1]); f.dreieck([0, 1.6, -0.02], P(1.15, 0.43, a), P(1.15, 0.43, b), F(AEGISD), S.metall, [0, 0, -1]); } f.stab([0, 1.6, 0], [0, 1.6, 0.95], 0.06, F(AEGISD), S.metall); f.kugel(0, 1.6, 1, 0.12, 7, F(ROT), S.leucht); });
  for (const x of [13.5, 19.5, 25.5]) f.k(x, x + 0.5, DACH + 1.16, DACH + 1.3, -51.3, -51.05, F(ROT), S.leucht);
}

const fern = (f) => {
  f.k(HAUS.x0, HAUS.x1, 0, OG, HAUS.z0, HAUS.z1, F('#d8c6a8'), GLATT, 'u'); f.k(HAUS.x0, HAUS.x1, OG, DACH + 1, HAUS.z0, HAUS.z1, F('#8f3f34'), WAND, 'u');
  f.k(45, 55, 0, 4.4, -81, -67, F('#8f3f34'), GLATT, 'u'); f.k(HOF.x0, HOF.x0 + 0.35, 0, 3.2, HOF.z0, HOF.z1, F('#8f3f34'), GLATT, 'u'); f.k(HOF.x0, HOF.x1, 0, 3.2, HOF.z0, HOF.z0 + 0.35, F('#8f3f34'), GLATT, 'u');
  f.k(30.3, 30.9, DACH, DACH + REVIER.mast.h + 2, -53.7, -53.1, F('#c4322c'), GLATT, 'u'); f.k(30.4, 30.8, DACH + REVIER.mast.h + 2, DACH + REVIER.mast.h + 2.3, -53.6, -53.2, F(ROT), LEUCHT, 'u');
};

const ORT = { x0: HAUS.x0, x1: 55, z0: HOF.z0, z1: HAUS.z1 + 1.5 };
export const REVIER_TEILE = [
  { id: 'revier', ...ORT, h: 18, glas: true, plan: ({ k, haken }) => planRevier(k, haken),
    nah: (f, { glas }) => { haus(f); glas.k(13, 19.6, 1.33, 2.5, -56.42, -56.4, F('#cfeef4'), S.glas); }, fern },
  { id: 'revier_polizei', ...ORT, h: 8, aus: () => REVIER.aegis, nah: polizei, fern: () => {} },
  { id: 'revier_aegis', ...ORT, h: 11, aus: () => !REVIER.aegis, nah: aegis, fern: () => {} },
];
