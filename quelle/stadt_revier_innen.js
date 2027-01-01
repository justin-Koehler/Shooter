// Inside the 9th Precinct (stadt_revier.js has the walls and the big furniture): what makes the rooms lived in.
// innen: what is always there · innenPolizei: the officers' own things · innenAegis: what AEGIS put over them.
// Everything here is picture only; the light of each room is in raumlicht_revier.js; what the rooms
// tell (witness, lists, the chief's nights) is in stadt_revier_erzaehlt.js.
import { S, F } from './brooklynform.js';
import { schrift } from './schrift.js';
import { EG, OG } from './stadt_revier.js';
import { erzaehlt, erzaehltAegis } from './stadt_revier_erzaehlt.js';

const PI = Math.PI, CREME = '#efe0c2', EISEN = '#2a2e36', BLAU = '#27456e', GOLD = '#e8b04a', HOLZ = '#8a5a34', ROT = '#ff2a3a', AEGISD = '#2b2f3b', PAPIER = '#f4ecd8', CYAN = '#6af0e0';
const DE = OG - 0.34, DO = 7.06;   // the ceilings, where the lamps hang
const PULTE = [[19.4, -55.6], [23.2, -55.6], [19.4, -53], [23.2, -53]];

// ---- small things, all standing on y
export function lampe(f, x, y, z, c = '#ffdf9f') { f.k(x - 0.35, x + 0.35, y, y + 0.08, z - 0.35, z + 0.35, F(EISEN), S.metall); f.k(x - 0.28, x + 0.28, y - 0.05, y, z - 0.28, z + 0.28, F(c), S.leucht, 'o'); }
export function stuhl(f, x, y, z, a, c = BLAU) { f.in(x, y, z, a, () => { f.k(-0.25, 0.25, 0.44, 0.52, -0.23, 0.23, F(c), S.stoff, '', 0.04); f.k(-0.23, 0.23, 0.55, 1.05, -0.26, -0.19, F(c), S.stoff, '', 0.04); f.stab([0, 0, 0], [0, 0.45, 0], 0.07, F(EISEN), S.metall); f.k(-0.22, 0.22, 0, 0.05, -0.22, 0.22, F(EISEN), S.metall); }); }
// what stands on a screen, in its own size (u, v from 0 to 1): a city map, a file with a face, a mail list, a camera picture
const BILDER = {
  karte: [...[0.2, 0.42, 0.66, 0.84].map((u) => [u, u + 0.025, 0.06, 0.94, '#3f8f9a']), ...[0.3, 0.58, 0.8].map((v) => [0.04, 0.96, v, v + 0.035, '#3f8f9a']), [0.3, 0.37, 0.4, 0.5, '#ff5a3a'], [0.71, 0.77, 0.66, 0.75, '#ffc24a'], [0.5, 0.55, 0.14, 0.22, '#6af0e0']],
  akten: [[0.07, 0.93, 0.84, 0.93, '#ffc24a'], [0.07, 0.36, 0.3, 0.76, '#8d929c'], [0.15, 0.28, 0.54, 0.7, '#e8b890'], [0.12, 0.31, 0.32, 0.5, '#27456e'], ...[0.7, 0.57, 0.44, 0.31].map((v, i) => [0.43, 0.9 - (i % 3) * 0.09, v, v + 0.05, '#d8e4e8']), [0.07, 0.5, 0.1, 0.19, '#d8323c']],
  post: [[0.06, 0.94, 0.83, 0.93, '#3f8fa8'], ...[0.68, 0.54, 0.4, 0.26, 0.12].flatMap((v, i) => [[0.08, 0.13, v, v + 0.07, i < 2 ? '#ffc24a' : '#5a7a8a'], [0.18, 0.55 + (i * 3 % 4) * 0.1, v + 0.01, v + 0.06, i < 2 ? '#f4f8f8' : '#8fb0b8']])],
  kamera: [[0.05, 0.95, 0.08, 0.34, '#4a6670'], [0.12, 0.34, 0.34, 0.8, '#2a4450'], [0.62, 0.9, 0.34, 0.66, '#35525c'], [0.44, 0.49, 0.2, 0.5, '#c8d8d8'], [0.445, 0.485, 0.5, 0.57, '#c8d8d8'], [0.86, 0.91, 0.84, 0.91, '#ff3a3a'], [0.08, 0.3, 0.86, 0.9, '#e8f0f0']],
};
export function inhalt(f, x, y, z, b, h, art) { for (const [u0, u1, v0, v1, c] of BILDER[art]) f.quad([x + (u0 - 0.5) * b, y + v0 * h, z], [x + (u1 - 0.5) * b, y + v0 * h, z], [x + (u1 - 0.5) * b, y + v1 * h, z], [x + (u0 - 0.5) * b, y + v1 * h, z], F(c), S.leucht); }
export function schirm(f, x, y, z, b, h, c = '#7fe0d8', art = '') { if (art) inhalt(f, x, y + 0.05, z + 0.016, b - 0.1, h - 0.1, art); f.k(x - b / 2, x + b / 2, y, y + h, z - 0.04, z, F(EISEN), S.lack); f.k(x - b / 2 + 0.05, x + b / 2 - 0.05, y + 0.05, y + h - 0.05, z, z + 0.012, F(c), S.leucht, 'h'); }
export const tasse = (f, x, y, z, c) => { f.zyl(x, z, y, y + 0.12, 0.055, 0.065, 8, F(c), S.lack); f.zyl(x, z, y + 0.121, y + 0.122, 0.05, 0.05, 8, F('#4a2c1a'), S.lack); f.stab([x + 0.06, y + 0.03, z], [x + 0.11, y + 0.08, z], 0.018, F(c), S.lack); };
export const stapel = (f, x, y, z, n, b = 0.24, t = 0.32) => { for (let i = 0; i < n; i++) { const d = ((i * 37) % 7 - 3) * 0.008; f.k(x - b / 2 + d, x + b / 2 + d, y + i * 0.025, y + i * 0.025 + 0.022, z - t / 2 - d, z + t / 2 - d, F([PAPIER, '#e8dcc0', '#d9b46a', PAPIER, '#c4d4e0'][(i * 3) % 5]), S.stoff, 'u'); } };
export const tastatur = (f, x, y, z) => { f.k(x - 0.28, x + 0.28, y, y + 0.03, z - 0.1, z + 0.1, F('#3a3f4a'), S.lack, 'u', 0.008); for (let i = 0; i < 4; i++) f.k(x - 0.25, x + 0.25, y + 0.03, y + 0.036, z - 0.08 + i * 0.045, z - 0.05 + i * 0.045, F('#b9c0c8'), S.lack, 'u'); f.k(x + 0.34, x + 0.42, y, y + 0.035, z - 0.05, z + 0.07, F('#3a3f4a'), S.lack, 'u', 0.015); };
export const tischlampe = (f, x, y, z, c) => { f.zyl(x, z, y, y + 0.03, 0.1, 0.09, 8, F(EISEN), S.metall); f.stab([x, y, z], [x, y + 0.34, z - 0.06], 0.025, F(GOLD), S.messing); f.stab([x, y + 0.34, z - 0.06], [x, y + 0.42, z + 0.12], 0.025, F(GOLD), S.messing); f.zyl(x, z + 0.14, y + 0.33, y + 0.43, 0.11, 0.05, 9, F(c), S.lack); f.zyl(x, z + 0.14, y + 0.325, y + 0.33, 0.08, 0.08, 9, F('#ffeab0'), S.leucht, 'ou'); };
export const foto = (f, x, y, z, c, w = 0.15, h = 0.19) => { f.k(x - w / 2, x + w / 2, y, y + h, z - 0.015, z, F(GOLD), S.messing); f.k(x - w / 2 + 0.018, x + w / 2 - 0.018, y + 0.018, y + h - 0.018, z, z + 0.006, F(c), S.stoff, 'h'); f.kugel(x, y + h * 0.58, z + 0.008, w * 0.17, 6, F('#c89070'), S.stoff, 1.2); };
export const pflanze = (f, x, y, z, s = 1) => { f.zyl(x, z, y, y + 0.32 * s, 0.14 * s, 0.19 * s, 8, F('#a85a3a'), S.ziegel); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = (0.08 + (i % 3) * 0.06) * s, h = (0.45 + (i % 4) * 0.13) * s; f.stab([x, y + 0.3 * s, z], [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r], 0.015 * s, F('#4f7a3a'), S.lack); f.kugel(x + Math.cos(a) * r, y + h, z + Math.sin(a) * r, 0.09 * s, 6, F(i % 2 ? '#5f8f42' : '#3f6a34'), S.lack, 0.55); } };
// a shelf full of files and books against a wall: x along the wall, front towards +z
export function regal(f, b, h, reihen, seed = 1) {
  f.k(-b / 2, b / 2, 0, h, -0.02, 0, F('#5a3a26'), S.holz, 'h');
  for (const x of [-b / 2, b / 2 - 0.05]) f.k(x, x + 0.05, 0, h, 0, 0.32, F(HOLZ), S.holz);
  for (let r = 0; r <= reihen; r++) { const y = r * (h - 0.05) / reihen; f.k(-b / 2, b / 2, y, y + 0.05, 0, 0.32, F(HOLZ), S.holz); if (r === reihen) break;
    for (let x = -b / 2 + 0.1, n = seed + r * 5; x < b / 2 - 0.16; n++) { const w = 0.05 + (n * 7 % 5) * 0.012, hoch = (h / reihen - 0.12) * (0.72 + (n * 3 % 4) * 0.08); if (n % 11 !== 4) f.k(x, x + w, y + 0.05, y + 0.05 + hoch, 0.04, 0.27, F(['#8f3f34', '#27456e', '#3f6a4a', '#c9a24a', '#d8d4cc', '#5a4a6a'][n * 5 % 6]), S.lack, '', 0.008); if (n % 4 === 0) f.k(x + 0.008, x + w - 0.008, y + 0.05 + hoch * 0.6, y + 0.05 + hoch * 0.72, 0.27, 0.275, F(PAPIER), S.stoff, 'h'); x += w + (n % 9 === 3 ? 0.14 : 0.012); } }
}
// a cork board with pinned notes, photos and red thread between them
function pinnwand(f, b, h, n, faden = true) {
  f.k(-b / 2 - 0.07, b / 2 + 0.07, -0.07, h + 0.07, -0.02, 0.015, F(HOLZ), S.holz, 'h', 0.02); f.k(-b / 2, b / 2, 0, h, 0.015, 0.03, F('#b8895a'), S.stoff, 'h');
  const P = [];
  for (let i = 0; i < n; i++) { const x = -b / 2 + 0.2 + ((i * 0.618) % 1) * (b - 0.4), y = 0.18 + ((i * 0.381 + 0.13) % 1) * (h - 0.36), w = 0.09 + (i % 3) * 0.035, z = 0.031 + (i % 4) * 0.002; f.k(x - w, x + w, y - 0.11, y + 0.11, z, z + 0.004, F([PAPIER, '#f0d860', '#c4d4e0', '#e8b8b0', PAPIER][i % 5]), S.stoff, 'h'); if (i % 3 === 1) f.k(x - w + 0.025, x + w - 0.025, y - 0.05, y + 0.08, z + 0.004, z + 0.007, F('#4a5262'), S.stoff, 'h'); else for (let k = 0; k < 3; k++) f.k(x - w + 0.025, x + w - 0.04 - k * 0.015, y - 0.06 + k * 0.045, y - 0.048 + k * 0.045, z + 0.004, z + 0.006, F('#5a5668'), S.stoff, 'h'); f.kugel(x, y + 0.095, z + 0.012, 0.018, 5, F('#d8323c'), S.lack); P.push([x, y + 0.095, z + 0.015]); }
  if (faden) for (let i = 0; i + 3 < P.length; i += 2) f.stab(P[i], P[i + 3], 0.008, F('#d8323c'), S.stoff);
}
function heizung(f, b) { for (let x = -b / 2; x < b / 2; x += 0.11) f.k(x, x + 0.075, 0.14, 0.72, 0.03, 0.14, F('#d8d4cc'), S.metall, '', 0.03); f.stab([-b / 2, 0.2, 0.09], [b / 2 + 0.2, 0.2, 0.09], 0.04, F('#b9a88a'), S.metall); }
// a flat picture on a wall (x along, out +z)
export const tafel = (f, b, h, grund, rand = EISEN) => { f.k(-b / 2 - 0.05, b / 2 + 0.05, -0.05, h + 0.05, -0.01, 0.02, F(rand), S.holz, 'h', 0.01); f.k(-b / 2, b / 2, 0, h, 0.02, 0.03, F(grund), S.stoff, 'h'); };
// on a wall: at = [x, y, z], way it looks: 0 south (+z), PI north, PI/2 east (+x), -PI/2 west
export const an = (f, x, y, z, a, fn) => f.in(x, y, z, a, fn);

// ---- ground floor
// one poster of somebody who has not come home since the seven seconds: photo, a line of writing, a strip of tape
function vermisst(f, x, y, w, h, i, z = 0.045) {
  f.k(x - w / 2, x + w / 2, y, y + h, z - 0.01, z, F([PAPIER, '#f0e0b8', '#e8ecf0', '#f4d8c8'][i % 4]), S.stoff, 'h');
  f.k(x - w * 0.36, x + w * 0.36, y + h * 0.36, y + h * 0.86, z, z + 0.004, F(['#3a4a6a', '#6a4a3a', '#3a5a4a', '#5a3a5a', '#8d929c'][i % 5]), S.stoff, 'h');
  f.kugel(x, y + h * 0.66, z + 0.006, w * 0.14, 6, F(['#c89070', '#8a5a44', '#e8b890'][i % 3]), S.stoff, 1.25);
  for (let k = 0; k < 2; k++) f.k(x - w * 0.36, x + w * (0.36 - k * 0.14), y + h * (0.22 - k * 0.13), y + h * (0.27 - k * 0.13), z, z + 0.004, F('#3a3444'), S.stoff, 'h');
  f.k(x - 0.035, x + 0.035, y + h - 0.015, y + h + 0.025, z, z + 0.008, F('#d8c690'), S.stoff, 'h');
}
// the wall that grew after the fracture: posters over one another, Hana in the middle with a paper crane on her frame,
// flowers and candles on the floor below
function vermisste(f) {
  f.k(-2.55, 2.55, 0.92, 3.05, -0.02, 0.02, F(HOLZ), S.holz, 'h', 0.02); f.k(-2.46, 2.46, 1.0, 2.66, 0.02, 0.03, F('#b8895a'), S.stoff, 'h');
  schrift(f, 'MISSING', 0, 2.76, 0.04, 0.036, F(CREME), S.leucht, 0.012);
  let n = 0;
  for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { const x = -2.18 + k * 0.545 + ((n * 7) % 5 - 2) * 0.022, y = 1.05 + r * 0.53 + ((n * 11) % 5 - 2) * 0.02; n++; if (r > 0 && k === 4) continue; vermisst(f, x, y, 0.36 + (n % 3) * 0.04, 0.43 + (n % 2) * 0.05, n, 0.042 + (n % 4) * 0.003); }
  f.k(-0.31, 0.31, 1.6, 2.5, 0.03, 0.055, F(GOLD), S.messing, 'h', 0.012); vermisst(f, 0, 1.64, 0.54, 0.82, 0, 0.068);
  schrift(f, 'HANA', 0, 1.68, 0.08, 0.017, F('#8f2f34'), S.lack, 0.006);
  { const P = (x, y, z) => [0.2 + x, 2.5 + y, 0.07 + z], w = F('#fdf6e8'); for (const [a, b, c] of [[P(-0.03, 0, 0), P(0.05, 0, 0), P(0, 0.08, 0.02)], [P(-0.03, 0.02, 0), P(-0.14, 0.11, 0.01), P(0.01, 0.04, 0)], [P(0.03, 0.02, 0), P(0.15, 0.09, 0.01), P(0, 0.04, 0)], [P(-0.03, 0, 0), P(-0.09, 0.07, 0.02), P(-0.05, 0, 0)]]) f.dreieck(a, b, c, w, S.stoff, [0, 0, 1]); }
  for (let i = 0; i < 9; i++) { const x = -1.9 + i * 0.47, h = 0.07 + (i % 3) * 0.045, z = 0.22 + (i % 2) * 0.1; f.zyl(x, z, EG, EG + h, 0.035, 0.035, 6, F(i % 2 ? '#c4322c' : '#f2ead8'), S.lack); f.kugel(x, EG + h + 0.028, z, 0.016, 5, F('#ffb040'), S.leucht, 1.7); }
  for (let i = 0; i < 5; i++) { const x = -1.6 + i * 0.82; for (let k = 0; k < 3; k++) { const u = x + (k - 1) * 0.07, h = 0.13 + (k % 2) * 0.06; f.stab([x, EG, 0.13], [u, EG + h, 0.15 + k * 0.02], 0.012, F('#4f7a3a'), S.lack); f.kugel(u, EG + h, 0.15 + k * 0.02, 0.035, 5, F(['#e8b8b0', '#f0d860', '#d8323c'][(i + k) % 3]), S.stoff, 0.7); } }
}
// what a waiting room has: cushions on the benches, the number machine and its board, the table with the forms, the news,
// the mat inside the door, blinds let half down
function empfang(f) {
  for (const [a, b] of [[25.4, 28.2], [28.8, 31.6]]) for (let i = 0; i < 4; i++) { const x = a + 0.08 + i * 0.67; f.k(x, x + 0.62, 0.62, 0.7, -52.06, -51.6, F(i % 3 ? '#7a2f34' : '#6a2a30'), S.stoff, 'u', 0.03); f.k(x, x + 0.62, 0.74, 1.1, -51.64, -51.57, F(i % 3 ? '#7a2f34' : '#6a2a30'), S.stoff, '', 0.03); }
  f.stab([24.5, EG, -55.6], [24.5, 1.2, -55.6], 0.06, F(EISEN), S.metall); f.zyl(24.5, -55.6, EG, EG + 0.04, 0.2, 0.18, 10, F(EISEN), S.metall); f.k(24.34, 24.66, 1.2, 1.52, -55.72, -55.5, F('#c4322c'), S.lack, '', 0.05); f.k(24.45, 24.55, 1.22, 1.3, -55.5, -55.46, F(PAPIER), S.stoff, 'h');
  an(f, 26.55, 2.02, -59.95, 0, () => { tafel(f, 0.9, 0.36, '#14161c'); schrift(f, '042', 0.14, 0.1, 0.04, 0.035, F('#ff8a3a'), S.leucht, 0.008); schrift(f, 'NOW', -0.27, 0.13, 0.04, 0.017, F(CREME), S.leucht, 0.006); });
  // the forms: a standing desk with trays and a pen on a chain
  f.k(22.05, 23.15, 1.12, 1.18, -59.9, -59.45, F(HOLZ), S.holz, '', 0.02); for (const x of [22.13, 23.01]) f.k(x, x + 0.06, EG, 1.12, -59.85, -59.79, F(EISEN), S.metall);
  for (const [x, c] of [[22.3, '#f4ecd8'], [22.6, '#c4d4e0'], [22.9, '#f0d860']]) { f.k(x - 0.12, x + 0.12, 1.18, 1.2, -59.83, -59.53, F(EISEN), S.metall); stapel(f, x, 1.2, -59.68, 2, 0.2, 0.26); f.k(x - 0.1, x + 0.1, 1.251, 1.254, -59.81, -59.55, F(c), S.stoff, 'u'); }
  f.stab([22.47, 1.19, -59.5], [22.67, 1.2, -59.47], 0.018, F('#22252c'), S.lack);
  // the news on the east wall
  an(f, 32.55, 2.0, -57.2, -PI / 2, () => { schirm(f, 0, 0, 0.08, 1.5, 0.86, '#123440', 'kamera'); f.k(-0.7, 0.7, 0.05, 0.2, 0.098, 0.104, F('#b4202a'), S.leucht, 'h'); schrift(f, 'METRO 9', -0.25, 0.085, 0.108, 0.018, F('#fff4e8'), S.leucht, 0.005); });
  // the mat with the badge
  f.k(20.9, 23.1, EG, EG + 0.012, -52.5, -51.5, F('#1c2434'), S.stoff, 'u'); f.k(21.05, 22.95, EG + 0.012, EG + 0.015, -52.38, -51.62, F('#8a6a3a'), S.stoff, 'u'); f.k(21.12, 22.88, EG + 0.015, EG + 0.018, -52.32, -51.68, F('#1c2434'), S.stoff, 'u'); an(f, 22, EG + 0.02, -52, PI, () => { f.quad([-0.14, 0, 0], [0, 0, -0.2], [0.14, 0, 0], [0, 0, 0.2], F(GOLD), S.stoff); });
  // blinds over the front windows, let half down
  for (const x of [14.3, 17.6, 26.9, 30.2]) for (let k = 0; k < 6; k++) f.k(x - 0.86, x + 0.86, 2.86 - k * 0.11, 2.91 - k * 0.11, -51.46, -51.43, F(k === 5 ? '#8a6a4a' : '#d8c6a8'), S.holz);
  // pendant lamps over the hall (their pools: raumlicht_revier.js)
  for (const x of [15, 22, 29]) { f.stab([x, 3.56, -55.5], [x, 3.08, -55.5], 0.02, F(EISEN), S.metall); f.zyl(x, -55.5, 2.86, 3.1, 0.34, 0.08, 12, F('#1f4a3a'), S.lack); f.zyl(x, -55.5, 2.855, 2.86, 0.24, 0.24, 12, F('#ffe4ac'), S.leucht, 'ou'); }
}
function lobby(f) {
  // the seal of the precinct let into the floor before the door
  f.zyl(22, -54.4, EG + 0.008, EG + 0.012, 1.25, 1.25, 24, F(GOLD), S.messing); f.zyl(22, -54.4, EG + 0.012, EG + 0.015, 1.12, 1.12, 24, F(BLAU), S.stein);
  an(f, 22, EG + 0.016, -54.4, 0, () => { for (let i = 0; i < 5; i++) { const w = i * 2 * PI / 5, P = (a, r) => [Math.sin(a) * r, 0.002, -Math.cos(a) * r]; f.dreieck([0, 0.002, 0], P(w - 0.63, 0.26), P(w, 0.72), F(GOLD), S.messing, [0, 1, 0]); f.dreieck([0, 0.002, 0], P(w, 0.72), P(w + 0.63, 0.26), F(GOLD), S.messing, [0, 1, 0]); } });
  for (const x of [23.9, 25.9]) f.k(x - 0.09, x + 0.09, EG, 2.78, -60.24, -59.96, F(HOLZ), S.holz, 'u', 0.02); f.k(23.81, 25.99, 2.7, 2.9, -60.24, -59.96, F(HOLZ), S.holz, '', 0.02);
  an(f, 24.9, 2.98, -59.96, 0, () => { tafel(f, 1.5, 0.3, '#1f3f5a', GOLD); schrift(f, 'HOLDING', 0, 0.08, 0.04, 0.035, F(CREME), S.leucht, 0.01); });
  // ceiling beams and the fans
  for (const z of [-58, -54]) f.k(11.4, 32.6, 3.5, 3.65, z - 0.11, z + 0.11, F('#6a4228'), S.holz, 'o', 0.02);
  for (const x of [18, 27]) { f.stab([x, 3.65, -56], [x, 3.3, -56], 0.05, F(EISEN), S.metall); f.zyl(x, -56, 3.22, 3.32, 0.14, 0.14, 8, F(EISEN), S.metall, 'ou'); for (let i = 0; i < 4; i++) an(f, x, 3.26, -56, i * PI / 2 + 0.3, () => f.k(0.14, 0.95, 0, 0.02, -0.11, 0.11, F(HOLZ), S.holz)); }
  // the counter: ledger, bell, keyboard, lamp, tray; above it the sign
  stapel(f, 13.5, 1.33, -56.1, 4); f.k(16.3, 16.75, 1.33, 1.36, -56.25, -55.95, F('#6a3f32'), S.lack); f.k(16.32, 16.73, 1.36, 1.365, -56.23, -55.97, F(PAPIER), S.stoff, 'u');
  f.zyl(17.9, -56.05, 1.33, 1.36, 0.09, 0.09, 8, F(EISEN), S.metall); f.kugel(17.9, 1.38, -56.05, 0.07, 8, F(GOLD), S.messing, 0.7); tischlampe(f, 19.2, 1.33, -56.2, '#3f6a4a'); tastatur(f, 14.8, 1.33, -56.65); tastatur(f, 18.4, 1.33, -56.65); tasse(f, 15.6, 1.33, -56.05, '#d8d4cc');
  for (let x = 13.2; x < 19.4; x += 1.05) f.k(x, x + 0.85, 0.35, 1.05, -55.99, -55.965, F('#6a4228'), S.holz, 'h', 0.012);
  an(f, 16.3, 2.62, -56.4, 0, () => { tafel(f, 2.2, 0.34, '#1f3f5a', GOLD); schrift(f, 'RECEPTION', 0, 0.1, 0.04, 0.035, F(CREME), S.leucht, 0.01); });
  // waiting area: vending machine, rope posts, magazines, plants
  an(f, 32.57, EG, -53.2, -PI / 2, () => { f.k(-0.55, 0.55, 0, 2, 0, 0.55, F('#8f2f34'), S.lack, 'u', 0.05); f.k(-0.45, 0.22, 0.55, 1.82, 0.55, 0.56, F('#d8f4ff'), S.leucht, 'h'); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) f.k(-0.4 + i * 0.15, -0.31 + i * 0.15, 0.65 + r * 0.29, 0.83 + r * 0.29, 0.56, 0.57, F(['#e8b04a', '#3f8fa8', '#c4522c', '#6a9a44'][(r + i * 3) % 4]), S.lack, 'h'); f.k(0.28, 0.48, 1.1, 1.6, 0.55, 0.57, F(EISEN), S.metall); f.k(-0.4, 0.2, 0.18, 0.36, 0.55, 0.56, F('#14161c'), S.lack, 'h'); });
  for (const x of [24.6, 26.6, 28.6]) { f.zyl(x, -53.5, EG, EG + 0.06, 0.18, 0.16, 8, F(EISEN), S.metall); f.stab([x, EG, -53.5], [x, 1.1, -53.5], 0.06, F(GOLD), S.messing); f.kugel(x, 1.14, -53.5, 0.06, 6, F(GOLD), S.messing); }
  for (const x of [24.6, 26.6]) for (let i = 0; i < 8; i++) { const h = (u) => 1.06 - Math.sin(u * PI) * 0.16; f.stab([x + i / 4, h(i / 8), -53.5], [x + (i + 1) / 4, h((i + 1) / 8), -53.5], 0.05, F('#8f2f34'), S.stoff); }
  for (const [x, z] of [[24.1, -52], [32.1, -51.9], [12, -51.9], [32.1, -59.1]]) pflanze(f, x, EG, z, 1.25);
  f.k(28.25, 28.75, 0.62, 0.66, -52.05, -51.65, F(HOLZ), S.holz); stapel(f, 28.5, 0.66, -51.85, 3, 0.26, 0.34);
  // the walls: notice board, a street map of the district, portraits, the clock, radiators under the windows
  an(f, 29.6, 0, -59.95, 0, () => vermisste(f));
  empfang(f);
  an(f, 22.6, 1.45, -59.95, 0, () => { tafel(f, 1.5, 1.05, '#e8dcc0'); for (let i = 0; i < 6; i++) f.k(-0.72 + i * 0.27, -0.68 + i * 0.27, 0.04, 1.01, 0.03, 0.033, F('#8d929c'), S.stoff, 'h'); for (let i = 0; i < 4; i++) f.k(-0.72, 0.72, 0.18 + i * 0.24, 0.215 + i * 0.24, 0.033, 0.036, F('#8d929c'), S.stoff, 'h'); f.k(-0.72, 0.72, 0.04, 0.16, 0.036, 0.038, F('#6aa0c0'), S.stoff, 'h'); f.kugel(0.1, 0.62, 0.05, 0.04, 6, F(ROT), S.lack); });
  for (let i = 0; i < 4; i++) an(f, 12.1 + i * 0.5, 2.85, -59.95, 0, () => foto(f, 0, 0, 0, ['#27456e', '#3a4a5a', '#2f3a52', '#27456e'][i], 0.38, 0.5));
  an(f, 26.55, 2.7, -59.95, 0, () => { for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, b = (i + 1) / 16 * 2 * PI, P = (w, r) => [Math.sin(w) * r, Math.cos(w) * r, 0.03]; f.dreieck([0, 0, 0.03], P(b, 0.3), P(a, 0.3), F(PAPIER), S.lack, [0, 0, 1]); f.stab(P(a, 0.31), P(b, 0.31), 0.05, F(EISEN), S.metall); } f.stab([0, 0, 0.05], [0, 0.22, 0.05], 0.025, F(EISEN), S.metall); f.stab([0, 0, 0.05], [0.14, 0.05, 0.05], 0.035, F(EISEN), S.metall); });
  for (const x of [14.3, 17.6, 26.9, 30.2]) an(f, x, EG, -51.43, PI, () => heizung(f, 1.2));
  an(f, 20, 1.3, -51.43, PI, () => { f.k(-0.16, 0.16, 0, 0.55, 0.02, 0.2, F('#c4322c'), S.lack, '', 0.08); f.stab([0, 0.55, 0.11], [0.12, 0.66, 0.11], 0.035, F(EISEN), S.metall); });   // the fire extinguisher
  f.k(31.7, 32.2, EG, 1.1, -58.4, -57.9, F('#e6e8ea'), S.lack, 'u', 0.05); f.zyl(31.95, -58.15, 1.1, 1.55, 0.2, 0.2, 10, F('#8fd0e8'), S.glas);
}
function zellen(f) {
  for (const [x, i] of [[11.5, 0], [14.4, 1]]) {
    // bunk blanket and pillow, steel toilet and basin, a bare bulb, the bars' cross rails
    f.k(x + 0.75, x + 1.95, 0.65, 0.72, -66.45, -65.85, F(i ? '#6a5a4a' : '#4a5a6a'), S.stoff, 'u', 0.03); f.k(x + 0.15, x + 0.6, 0.65, 0.78, -66.4, -65.9, F('#d8d4cc'), S.stoff, 'u', 0.05);
    f.zyl(x + 2.3, -65.9, EG, EG + 0.45, 0.16, 0.24, 10, F('#c8ced6'), S.metall); f.k(x + 2.1, x + 2.5, EG, 0.95, -66.6, -66.35, F('#c8ced6'), S.metall, 'u', 0.05);
    an(f, x + 2.3, 1.35, -66.58, 0, () => { f.k(-0.2, 0.2, -0.3, -0.2, 0, 0.2, F('#c8ced6'), S.metall, '', 0.03); f.stab([0, -0.2, 0.03], [0, -0.06, 0.12], 0.025, F('#8d929c'), S.metall); f.k(-0.18, 0.18, 0.05, 0.5, 0, 0.015, F('#aebccc'), S.glas, 'h'); });
    f.stab([x + 1.3, 3.65, -64.8], [x + 1.3, 3.1, -64.8], 0.02, F(EISEN), S.metall); f.kugel(x + 1.3, 3.04, -64.8, 0.08, 8, F('#eaf6ff'), S.leucht, 1.2);
    // tally marks and scratches on the back wall
    an(f, x + 1.0, 1.35, -66.59, 0, () => { for (let g = 0; g < 4 + i * 2; g++) { const u = g * 0.19 - 0.4, y = (g % 3) * 0.22; for (let k = 0; k < 4; k++) f.stab([u + k * 0.028, y, 0], [u + k * 0.028 + 0.008, y + 0.14, 0], 0.008, F('#4a4450'), S.stoff); f.stab([u - 0.02, y + 0.03, 0], [u + 0.11, y + 0.11, 0], 0.008, F('#4a4450'), S.stoff); } });
    f.zyl(x + 1.2, -64.4, EG, EG + 0.004, 0.16, 0.16, 10, F('#3a3440'), S.metall);
  }
  for (const y of [0.45, 1.6]) for (const [a, b] of [[11.4, 14.9], [16.3, 17.1]]) f.k(a, b, y, y + 0.08, -63.07, -62.98, F(EISEN), S.metall);
  for (const [x, n] of [[12.4, '1'], [15.6, '2']]) an(f, x, 2.95, -62.96, 0, () => { tafel(f, 0.42, 0.34, '#1f3f5a', GOLD); schrift(f, n, 0, 0.07, 0.04, 0.04, F(CREME), S.leucht, 0.01); });
  // the corridor: the key board, a guard's stool, a mop bucket
  an(f, 17.6, 1.45, -62.6, 0, () => { tafel(f, 0.6, 0.45, HOLZ); for (let i = 0; i < 8; i++) { const x = -0.22 + (i % 4) * 0.145, y = 0.33 - (i > 3) * 0.2; f.kugel(x, y, 0.04, 0.014, 5, F(GOLD), S.messing); f.stab([x, y, 0.045], [x + 0.008, y - 0.1, 0.045], 0.016, F('#c8ced6'), S.metall); } });
  f.zyl(21.2, -61.2, EG, EG + 0.55, 0.17, 0.2, 10, F('#6a3f32'), S.holz); f.zyl(11.9, -60.7, EG, EG + 0.3, 0.17, 0.21, 10, F('#c9a24a'), S.lack); f.stab([11.9, EG + 0.2, -60.7], [11.5, 1.6, -60.45], 0.035, F(HOLZ), S.holz);
}
function verhoer(f) {
  for (const [z, a] of [[-65.75, 0], [-63.65, PI]]) stuhl(f, 19.5, EG, z, a, '#5a6270');
  // the lamp on its cord over the table
  f.stab([19.5, 3.65, -64.85], [19.5, 2.5, -64.85], 0.02, F(EISEN), S.metall); f.zyl(19.5, -64.85, 2.28, 2.52, 0.34, 0.08, 12, F('#2f4a3a'), S.lack); f.zyl(19.5, -64.85, 2.275, 2.28, 0.25, 0.25, 12, F('#fff0c0'), S.leucht, 'ou');
  // on the table: tape recorder, file, cups, the ring to cuff to
  f.k(18.75, 19.2, 0.95, 1.05, -65.05, -64.75, F('#3a3f4a'), S.lack, 'u', 0.02); for (const x of [18.87, 19.07]) f.zyl(x, -64.9, 1.05, 1.06, 0.075, 0.075, 10, F('#c8ced6'), S.metall); f.kugel(19.15, 1.06, -64.8, 0.018, 5, F(ROT), S.leucht);
  stapel(f, 19.75, 0.95, -64.75, 3); tasse(f, 20.15, 0.95, -65.0, '#d8d4cc'); tasse(f, 18.9, 0.95, -64.55, '#8f3f34'); f.stab([19.4, 0.96, -65.15], [19.6, 0.96, -65.15], 0.03, F('#c8ced6'), S.metall);
  // one-way glass in a frame, the camera in the corner, the door frame, a filing box
  f.k(17.26, 17.29, 1.15, 2.35, -65.85, -63.35, F(EISEN), S.metall); f.k(17.29, 17.3, 1.22, 2.28, -65.78, -63.42, F('#2a3a48'), S.glas); f.stab([17.31, 1.35, -65.4], [17.31, 2.15, -64.6], 0.025, F('#6a8aa0'), S.glas);
  an(f, 21.6, 3.2, -66.5, -PI / 4, () => { f.k(-0.1, 0.1, -0.08, 0.1, -0.1, 0.2, F('#d8d4cc'), S.lack, '', 0.03); f.kugel(0, 0, 0.22, 0.05, 6, F('#22303a'), S.glas); f.kugel(0.07, 0.08, 0.2, 0.018, 5, F(ROT), S.leucht); });
  an(f, 20.9, 1.35, -66.58, 0, () => pinnwand(f, 1.1, 0.9, 7));
  for (const x of [18.9, 20.5]) f.k(x - 0.08, x + 0.08, EG, 2.68, -62.78, -62.57, F(HOLZ), S.holz, 'u', 0.02); f.k(18.82, 20.58, 2.6, 2.78, -62.78, -62.57, F(HOLZ), S.holz, '', 0.02);
  for (const [x, y] of [[17.7, 0], [17.72, 0.34], [21.3, 0]]) { f.k(x - 0.28, x + 0.28, EG + y, EG + y + 0.32, -66.5, -66.05, F('#b8955a'), S.holz, '', 0.02); f.k(x - 0.12, x + 0.12, EG + y + 0.12, EG + y + 0.22, -66.05, -66.04, F(PAPIER), S.stoff, 'h'); }
}
// the way to the yard: lockers, the duty board, boots
function flur(f) {
  for (let i = 0; i < 5; i++) an(f, 32.57, EG, -66.2 + i * 0.62, -PI / 2, () => { f.k(-0.29, 0.29, 0, 2.1, 0, 0.42, F(i % 2 ? '#4a6a8a' : '#557696'), S.metall, 'u', 0.025); for (let k = 0; k < 4; k++) f.k(-0.18, 0.18, 1.7 + k * 0.06, 1.72 + k * 0.06, 0.42, 0.425, F(EISEN), S.metall, 'h'); f.k(0.12, 0.17, 0.95, 1.15, 0.42, 0.45, F('#c8ced6'), S.metall); if (i === 1) foto(f, -0.05, 1.3, 0.432, '#3a5a4a', 0.2, 0.16); if (i === 3) f.k(-0.2, 0.05, 1.35, 1.5, 0.42, 0.426, F('#f0d860'), S.stoff, 'h'); });
  f.k(29.0, 29.35, EG, EG + 0.3, -66.4, -65.9, F('#2a2420'), S.lack, 'u', 0.08);
  an(f, 22.3, 1.4, -60.22, PI, () => { tafel(f, 1.0, 0.85, '#2a3a30', HOLZ); for (let i = 0; i < 6; i++) f.k(-0.4, -0.05 + (i * 3 % 5) * 0.08, 0.66 - i * 0.11, 0.69 - i * 0.11, 0.03, 0.033, F('#e8e4dc'), S.stoff, 'h'); });
}

// ---- upper floor
function buero(f) {
  PULTE.forEach(([x, z], i) => {
    const t = OG + 0.8;
    schirm(f, x + 1.45, t + 0.12, z + 0.25, 0.6, 0.4, '#123440', ['akten', 'post', 'kamera', 'karte'][i]); f.k(x + 1.42, x + 1.48, t, t + 0.14, z + 0.18, z + 0.24, F(EISEN), S.metall);
    tastatur(f, x + 1.25, t, z + 0.6); tischlampe(f, x + 0.2, t, z + 0.2, ['#3f6a4a', '#27456e', '#8f3f34', '#c9a24a'][i]);
    for (let k = 0; k < 3; k++) f.k(x + 1.8 - 0.02, x + 2.02, t + k * 0.0, t + 0.012 + k * 0.004, z + 0.45 + k * 0.07, z + 0.75, F(PAPIER), S.stoff, 'u');
    f.k(x + 0.1, x + 0.55, OG + 0.1, OG + 0.68, z + 0.1, z + 0.75, F('#6a4228'), S.holz, '', 0.02); for (const y of [0.25, 0.48]) f.k(x + 0.22, x + 0.42, OG + y, OG + y + 0.035, z + 0.75, z + 0.77, F(GOLD), S.messing);
    stuhl(f, x + 1.1 + (i % 2 ? 0.25 : -0.1), OG, z + 1.25, PI + [0.4, -0.2, 0.15, -0.55][i]);
  });
  for (const [x, z] of [[21.1, -51.8], [25.9, -51.8]]) pflanze(f, x, OG, z, 1.1);
  // walls: the case board, the roll-call board, file shelves, radiators, coat stand
  an(f, 26.48, 5.0, -54.2, -PI / 2, () => pinnwand(f, 3.0, 1.5, 22));
  an(f, 18.22, 5.2, -52.6, PI / 2, () => { tafel(f, 1.6, 1.2, PAPIER, '#8d929c'); schrift(f, 'DUTY', 0, 0.98, 0.035, 0.032, F('#27456e'), S.lack, 0.008); for (let i = 0; i < 6; i++) { f.k(-0.7, -0.2 + (i * 5 % 4) * 0.1, 0.78 - i * 0.13, 0.81 - i * 0.13, 0.032, 0.035, F('#27456e'), S.stoff, 'h'); f.k(0.35, 0.62, 0.77 - i * 0.13, 0.82 - i * 0.13, 0.032, 0.035, F(['#6a9a44', '#c4522c', '#6a9a44', '#c9a24a'][i % 4]), S.stoff, 'h'); } });
  an(f, 18.22, OG, -56.3, PI / 2, () => regal(f, 1.2, 2.2, 4, 3));
  for (const x of [22, 26]) an(f, x, OG, -51.43, PI, () => heizung(f, 1.1));
  const x = 26.1, z = -56.4; f.stab([x, OG, z], [x, OG + 1.8, z], 0.06, F(HOLZ), S.holz); f.zyl(x, z, OG, OG + 0.05, 0.25, 0.22, 8, F(HOLZ), S.holz);
  f.stab([x - 0.02, OG + 1.65, z], [x - 0.2, OG + 1.1, z + 0.08], 0.17, F('#3a4a3a'), S.stoff); f.stab([x, OG + 1.7, z + 0.04], [x + 0.12, OG + 1.0, z + 0.16], 0.14, F('#8a6a4a'), S.stoff);
  // coffee corner beside the door of the server room
  an(f, 25.6, OG, -56.77, 0, () => { f.k(-0.55, 0.55, 0, 0.9, 0, 0.45, F('#6a4228'), S.holz, 'u', 0.02); f.k(-0.35, -0.02, 0.9, 1.34, 0.08, 0.38, F(EISEN), S.lack, '', 0.04); f.zyl(-0.18, 0.4, 0.92, 1.08, 0.08, 0.08, 8, F('#4a2c1a'), S.glas); f.kugel(-0.08, 1.25, 0.39, 0.02, 5, F(ROT), S.leucht); for (let i = 0; i < 3; i++) tasse(f, 0.14 + i * 0.16, 0.9, 0.25 + (i % 2) * 0.08, ['#d8d4cc', '#27456e', '#c9a24a'][i]); });
}
function chef(f) {
  // a carpet, the shelves, his chair and two for visitors, the window blinds, the certificates
  f.k(11.9, 16.6, OG, OG + 0.012, -56, -52.2, F('#8f3f34'), S.stoff, 'u'); f.k(12.1, 16.4, OG + 0.012, OG + 0.015, -55.8, -52.4, F('#c9a24a'), S.stoff, 'u'); f.k(12.25, 16.25, OG + 0.015, OG + 0.018, -55.65, -52.55, F('#6a2c2a'), S.stoff, 'u');
  tischlampe(f, 13.7, OG + 0.8, -53.85, '#3f6a4a');
  stuhl(f, 13.7, OG, -55.3, 0, '#6a3f32'); for (const x of [13, 14.4]) stuhl(f, x, OG, -52.7, PI, '#3a5a4a');
  an(f, 13.2, OG, -56.97, 0, () => regal(f, 2.2, 2.4, 4, 1)); an(f, 16.3, OG, -56.97, 0, () => regal(f, 1.6, 2.4, 4, 8));
  for (let i = 0; i < 5; i++) an(f, 17.97, 5.25 + (i % 2) * 0.55, -53.4 + (i >> 1) * 0.6, -PI / 2, () => { tafel(f, 0.42, 0.34, PAPIER, GOLD); f.k(-0.13, 0.13, 0.19, 0.22, 0.03, 0.033, F(EISEN), S.stoff, 'h'); f.kugel(0.09, 0.09, 0.035, 0.03, 6, F('#c4322c'), S.lack); });
  an(f, 14.3, 4.75, -51.43, PI, () => { for (let k = 0; k < 9; k++) f.k(-0.78, 0.78, 1.15 + k * 0.1, 1.2 + k * 0.1, 0.02, 0.07, F('#d8c6a8'), S.holz); });
  for (const [x, c] of [[11.8, '#c4322c'], [12.3, '#27456e']]) { f.zyl(x, -51.9, OG, OG + 0.08, 0.2, 0.18, 8, F(GOLD), S.messing); f.stab([x, OG, -51.9], [x, OG + 2.2, -51.9], 0.04, F(HOLZ), S.holz); f.quad([x, OG + 2.15, -51.9], [x + 0.32, OG + 1.9, -51.86], [x + 0.26, OG + 1.1, -51.86], [x, OG + 1.25, -51.9], F(c), S.tuch); f.kugel(x, OG + 2.24, -51.9, 0.05, 6, F(GOLD), S.messing); }
  pflanze(f, 17.5, OG, -51.9, 1.3); pflanze(f, 11.9, OG, -56.5, 1.1);
}
function einsatz(f) {
  // the city on the table: blocks, streets, the units as lamps
  f.k(13.55, 17.25, OG + 0.9, OG + 0.915, -63.85, -62.15, F('#1f5a66'), S.leucht, 'u');
  for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) { const x = 13.75 + i * 0.5, z = -63.7 + j * 0.55, h = 0.04 + ((i * 7 + j * 5) % 6) * 0.025; f.k(x, x + 0.34, OG + 0.915, OG + 0.915 + h, z, z + 0.36, F((i + j) % 3 ? '#8fd8d0' : '#d8f4f0'), S.lackholz, 'u'); }
  f.k(13.35, 17.45, OG + 0.86, OG + 0.92, -64.05, -63.9, F(EISEN), S.metall); f.k(13.35, 17.45, OG + 0.86, OG + 0.92, -62.1, -61.95, F(EISEN), S.metall);
  for (const [x, z, a] of [[14.2, -61.4, PI], [16.4, -61.3, PI - 0.3], [15.3, -64.6, 0.2]]) stuhl(f, x, OG, z, a, '#3a4a5a');
  tasse(f, 13.5, OG + 0.92, -62.05, '#d8d4cc'); tasse(f, 17.2, OG + 0.92, -63.95, '#27456e');
  // the wall of screens, each with something on it
  an(f, 11.42, 0, -63, PI / 2, () => { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = -1.6 + i * 1.6, y = OG + 1 + j * 0.95; schirm(f, x, y, 0.03, 1.5, 0.88, (i + j) % 2 ? '#0f2c38' : '#123a46', ['kamera', 'akten', 'karte', 'karte', 'kamera', 'post'][i * 2 + j]); } });
  // radio desk on the north wall, the big district map with pins, the clock row
  an(f, 17.6, OG, -66.55, 0, () => { f.k(-1.4, 1.4, 0.74, 0.82, 0, 0.6, F(HOLZ), S.holz); for (const x of [-1.3, 1.24]) f.k(x, x + 0.08, 0, 0.74, 0.05, 0.52, F(EISEN), S.metall); for (const x of [-0.9, 0.1, 0.9]) { f.k(x - 0.32, x + 0.32, 0.82, 1.2, 0.05, 0.35, F('#4a5262'), S.metall, '', 0.03); for (let k = 0; k < 4; k++) f.kugel(x - 0.2 + k * 0.13, 0.95, 0.36, 0.028, 6, F(k % 3 ? '#c8ced6' : '#8fe86a'), k % 3 ? S.metall : S.leucht); f.k(x - 0.22, x + 0.22, 1.05, 1.14, 0.35, 0.355, F('#ffc24a'), S.leucht, 'h'); } f.stab([-0.45, 0.83, 0.45], [-0.45, 1.05, 0.42], 0.03, F(EISEN), S.metall); f.kugel(-0.45, 1.09, 0.42, 0.05, 6, F(EISEN), S.lack); });
  stuhl(f, 17.6, OG, -65.3, PI + 0.25);
  an(f, 21, 5.0, -66.58, 0, () => { tafel(f, 2.6, 1.6, '#c9d4c0'); for (let i = 0; i < 9; i++) f.k(-1.22 + i * 0.3, -1.19 + i * 0.3, 0.05, 1.55, 0.03, 0.033, F('#7c8288'), S.stoff, 'h'); for (let i = 0; i < 6; i++) f.k(-1.27, 1.27, 0.2 + i * 0.25, 0.23 + i * 0.25, 0.033, 0.036, F('#7c8288'), S.stoff, 'h'); f.stab([-1.25, 0.1, 0.04], [1.2, 0.5, 0.04], 0.09, F('#6aa0c0'), S.stoff); for (let i = 0; i < 12; i++) f.kugel(-1.1 + (i * 0.618 % 1) * 2.2, 0.55 + (i * 0.382 % 1) * 0.9, 0.05, 0.035, 6, F(i % 4 ? '#d8323c' : '#2f6ae0'), S.lack); });
  for (const [x, n] of [[14, 'NY'], [15, 'LA'], [16, 'UTC']]) an(f, x, 6.4, -57.22, PI, () => { tafel(f, 0.7, 0.34, '#14161c'); schrift(f, n, -0.12, 0.09, 0.04, 0.03, F('#ff8a3a'), S.leucht, 0.008); f.k(0.14, 0.28, 0.12, 0.22, 0.03, 0.033, F('#ff8a3a'), S.leucht, 'h'); });
  an(f, 13.6, 5.0, -57.22, PI, () => pinnwand(f, 2.6, 1.15, 14));
}
function server(f) {
  for (let x = 27; x < 30.4; x += 1.1) for (let j = 0; j < 7; j++) for (let i = 0; i < 3; i++) f.k(x + 0.12 + i * 0.22, x + 0.2 + i * 0.22, OG + 0.3 + j * 0.27, OG + 0.34 + j * 0.27, -52.62, -52.6, F(['#6af0e0', '#8fe86a', '#ffc24a'][(i + j * 2 + Math.round(x)) % 3]), S.leucht, 'v');
  for (let x = 27; x < 30.4; x += 1.1) for (let j = 0; j < 6; j++) f.k(x + 0.06, x + 0.74, OG + 0.42 + j * 0.27, OG + 0.44 + j * 0.27, -52.62, -52.6, F('#5a6274'), S.metall, 'v');
  // cable tray under the ceiling, bundles down into the racks and along the floor
  f.k(26.8, 32.5, 6.75, 6.82, -52.3, -51.9, F('#5a6274'), S.metall); for (let x = 27.4; x < 30.4; x += 1.1) for (const [dz, c] of [[-0.1, '#2f6ae0'], [0, '#d8323c'], [0.1, '#e8b04a']]) { f.stab([x + dz, 6.75, -52.1], [x + dz * 2, 6.2, -52 + dz], 0.035, F(c), S.lack); f.stab([x + dz * 2, 6.2, -52 + dz], [x + dz, OG + 2.3, -52 + dz], 0.035, F(c), S.lack); }
  for (const [dz, c] of [[0, '#22252c'], [0.14, '#2f6ae0']]) { f.stab([27, OG + 0.03, -53 - dz], [29.4, OG + 0.03, -53.4 - dz], 0.05, F(c), S.lack); f.stab([29.4, OG + 0.03, -53.4 - dz], [32.4, OG + 0.03, -54.6 - dz], 0.05, F(c), S.lack); }
  an(f, 26.72, OG, -54, PI / 2, () => { f.k(-0.55, 0.55, 0.5, 1.9, 0, 0.18, F('#8d929c'), S.metall, '', 0.03); for (let i = 0; i < 24; i++) f.k(-0.44 + (i % 6) * 0.16, -0.36 + (i % 6) * 0.16, 1.5 - (i / 6 | 0) * 0.22, 1.56 - (i / 6 | 0) * 0.22, 0.18, 0.185, F(i % 5 ? '#14161c' : '#8fe86a'), i % 5 ? S.lack : S.leucht, 'h'); });
  an(f, 32.57, OG, -53, -PI / 2, () => { f.k(-0.6, 0.6, 1.9, 2.5, 0, 0.3, F('#e6e8ea'), S.lack, '', 0.06); for (let k = 0; k < 4; k++) f.k(-0.5, 0.5, 1.98 + k * 0.06, 2.0 + k * 0.06, 0.3, 0.31, F(EISEN), S.metall); f.kugel(0.45, 2.4, 0.31, 0.022, 5, F(CYAN), S.leucht); });
  an(f, 32.57, 5.1, -55.4, -PI / 2, () => { tafel(f, 0.6, 0.6, '#ffc63e'); f.dreieck([-0.2, 0.12, 0.035], [0.2, 0.12, 0.035], [0, 0.48, 0.035], F(EISEN), S.lack, [0, 0, 1]); f.k(-0.02, 0.02, 0.2, 0.34, 0.036, 0.04, F('#ffc63e'), S.stoff, 'h'); });
  stuhl(f, 31.4, OG, -54.6, -2.1, '#3a4a5a'); stapel(f, 31.9, OG, -51.9, 9, 0.4, 0.5);
}
// the upper walls that belong to no desk
function gang(f) {
  an(f, 30, OG, -66.55, 0, () => regal(f, 1.4, 2.0, 4, 5));
  an(f, 24.5, 5.1, -66.56, 0, () => { tafel(f, 1.3, 0.9, '#f2ead8'); schrift(f, 'WANTED', 0, 0.68, 0.035, 0.03, F('#8f2f34'), S.lack, 0.008); for (let i = 0; i < 3; i++) foto(f, -0.4 + i * 0.4, 0.18, 0.035, '#8d929c', 0.3, 0.38); });
  for (const x of [15, 20.5, 25]) an(f, x, OG, -66.56, 0, () => heizung(f, 1.0));
}

// what the officers left: one desk each (the father, the one behind on paperwork, the fan, the night shift); it stays when AEGIS moves in
function eigenes(f) {
  const t = OG + 0.8;
  // one desk each: the father, the one behind on paperwork, the fan, the night shift
  const [a, b, c, d] = PULTE;
  foto(f, a[0] + 0.55, t, a[1] + 0.25, '#6a9a44'); foto(f, a[0] + 0.75, t, a[1] + 0.3, '#4a8ab0', 0.12, 0.15); tasse(f, a[0] + 0.8, t, a[1] + 0.65, '#c4322c');
  an(f, a[0] + 0.95, t + 0.001, a[1] + 0.55, 0.2, () => { f.k(-0.13, 0.13, 0, 0.004, -0.1, 0.1, F('#fdf6e0'), S.stoff, 'u'); f.kugel(-0.05, 0.006, -0.03, 0.03, 6, F('#ffc63e'), S.stoff, 0.1); f.k(0.01, 0.09, 0.004, 0.006, 0, 0.06, F('#d8323c'), S.stoff, 'u'); });
  for (const [dx, dz, n] of [[0.55, 0.3, 14], [0.82, 0.22, 9], [0.62, 0.68, 5]]) stapel(f, b[0] + dx, t, b[1] + dz, n);
  f.k(b[0] + 0.8, b[0] + 1.02, t, t + 0.05, b[1] + 0.5, b[1] + 0.78, F('#f2a0b8'), S.stoff, 'u'); for (const [dx, dz] of [[0.86, 0.57], [0.95, 0.66], [0.87, 0.72]]) f.kugel(b[0] + dx, t + 0.065, b[1] + dz, 0.038, 8, F('#c98a4a'), S.lack, 0.5);
  pflanze(f, c[0] + 0.6, t, c[1] + 0.3, 0.45); f.kugel(c[0] + 0.8, t + 0.05, c[1] + 0.6, 0.05, 8, F('#f4f0e8'), S.stoff); an(f, c[0] + 0.55, t, c[1] + 0.7, 0, () => { f.stab([0, 0, 0], [0, 0.36, 0], 0.012, F(GOLD), S.messing); f.dreieck([0, 0.36, 0], [0, 0.22, 0], [0.26, 0.29, 0], F('#e0662c'), S.stoff, [0, 0, 1]); }); tasse(f, c[0] + 0.9, t, c[1] + 0.35, '#27456e');
  for (let i = 0; i < 6; i++) f.k(d[0] + 1.16 + (i % 3) * 0.2, d[0] + 1.3 + (i % 3) * 0.2, t + 0.12 + (i / 3 | 0) * 0.36, t + 0.22 + (i / 3 | 0) * 0.36, d[1] + 0.263, d[1] + 0.268, F(['#f0d860', '#f2a0b8', '#8fe86a'][i % 3]), S.stoff, 'h');
  for (const k of [0, 1, 2]) tasse(f, d[0] + 0.5 + k * 0.17, t, d[1] + 0.68 - k * 0.1, ['#d8d4cc', '#d8d4cc', '#3f6a4a'][k]); f.k(d[0] + 0.7, d[0] + 0.8, t, t + 0.2, d[1] + 0.2, d[1] + 0.27, F('#22252c'), S.lack, 'u', 0.02); f.stab([d[0] + 0.72, t + 0.2, d[1] + 0.23], [d[0] + 0.72, t + 0.32, d[1] + 0.23], 0.018, F('#22252c'), S.lack);
  // the chief: family, name plate, cap, cigar box; officers' caps on the coat stand; a paper under the lobby bench
  foto(f, 12.7, t, -54.35, '#a86a8a'); foto(f, 12.9, t, -54.45, '#4a8ab0', 0.12, 0.15); stapel(f, 13.2, t, -54.1, 4);
  stapel(f, 26.2, EG, -52.4, 1, 0.3, 0.4);
}

// overhead and underfoot: pipes and ducts below the upper ceiling, paper on the floor, pictures where a wall was bare
function drumherum(f) {
  for (const z of [-64.5, -55.2]) f.k(11.4, 32.6, 6.93, 7.13, z - 0.14, z + 0.14, F('#c9c2ae'), S.holz, 'o', 0.03);
  for (const [z, c] of [[-59.4, '#8d929c'], [-59.75, '#8f3f34']]) { f.stab([11.45, 6.9, z], [30.5, 6.9, z], 0.11, F(c), S.metall); for (let x = 13; x < 30; x += 3.4) f.k(x, x + 0.08, 6.86, 7.15, z - 0.08, z + 0.08, F(EISEN), S.metall); }
  f.k(18.4, 30.2, 6.72, 7.02, -61, -60.45, F('#9aa0aa'), S.metall, '', 0.05); for (let x = 20; x < 30; x += 3) f.k(x, x + 0.6, 6.69, 6.72, -60.9, -60.55, F(EISEN), S.metall);
  for (let i = 0; i < 44; i++) { const [x0, z0, w, t, y] = [[18.6, -56.4, 7.2, 4.6, OG], [12, -61.5, 9, 3.5, OG], [13, -59.5, 17, 7, EG]][i % 3], x = x0 + (i * 0.618 % 1) * w, z = z0 + (i * 0.381 % 1) * t; an(f, x, y + 0.004 + (i % 5) * 0.001, z, i * 2.1, () => { f.k(-0.11, 0.11, 0, 0.003, -0.15, 0.15, F(i % 7 ? PAPIER : '#b8955a'), S.stoff, 'u'); for (let k = 0; k < 3; k++) f.k(-0.08, 0.06, 0.003, 0.004, -0.09 + k * 0.07, -0.07 + k * 0.07, F('#7c7888'), S.stoff, 'u'); }); }
  // framed photos of the precinct through the years, a commendation flag, a whiteboard with the last shift's plan
  const bilder = (x, y, z, a, n) => an(f, x, y, z, a, () => { for (let i = 0; i < n; i++) { const u = (i % 4) * 0.62, v = -(i / 4 | 0) * 0.5 + (i % 2) * 0.06; an(f, u, v, 0, 0, () => { tafel(f, 0.46, 0.34, ['#c9b8a0', '#8d929c', '#b0a596'][i % 3], i % 3 ? EISEN : GOLD); for (let k = 0; k < 3; k++) { f.k(-0.14 + k * 0.11, -0.07 + k * 0.11, 0.05, 0.17 + (k % 2) * 0.03, 0.03, 0.034, F('#2a3448'), S.stoff, 'h'); f.kugel(-0.105 + k * 0.11, 0.21 + (k % 2) * 0.03, 0.035, 0.03, 6, F('#c89070'), S.stoff); } }); } });
  // the side of the stair in the hall: posters, the way out, a bench with a forgotten bag
  an(f, 26.3, 1.15, -64.98, 0, () => { tafel(f, 0.7, 0.9, PAPIER); f.k(-0.28, 0.28, 0.68, 0.82, 0.03, 0.034, F('#27456e'), S.stoff, 'h'); f.kugel(0, 0.42, 0.035, 0.16, 8, F('#3f8fa8'), S.stoff); for (let k = 0; k < 2; k++) f.k(-0.25, 0.2, 0.08 + k * 0.08, 0.11 + k * 0.08, 0.03, 0.034, F('#5a5668'), S.stoff, 'h'); });
  an(f, 27.6, 1.9, -64.98, 0, () => { tafel(f, 0.8, 0.3, '#2f7a4a'); schrift(f, 'EXIT', 0, 0.08, 0.04, 0.035, F('#eafff0'), S.leucht, 0.01); });
  an(f, 25.2, 0.7, -64.98, 0, () => pinnwand(f, 0.9, 0.55, 6, false));
  f.k(26.6, 28.4, EG + 0.42, EG + 0.5, -64.95, -64.55, F(HOLZ), S.holz); for (const x of [26.7, 28.25]) f.k(x, x + 0.08, EG, EG + 0.42, -64.9, -64.6, F(EISEN), S.metall); f.k(27.7, 28.15, EG + 0.5, EG + 0.78, -64.92, -64.62, F('#4a3a5a'), S.stoff, '', 0.1);
  bilder(11.45, 5.75, -55.9, PI / 2, 8); bilder(11.45, 5.75, -66, PI / 2, 4);
  bilder(32.55, 2.35, -61.5, -PI / 2, 4); bilder(21.9, 2.3, -65.6, PI / 2, 8);
  an(f, 27.2, 5.0, -66.56, 0, () => { tafel(f, 1.7, 1.15, '#f4f6f8', '#8d929c'); for (let i = 0; i < 5; i++) f.stab([-0.7, 0.95 - i * 0.18, 0.035], [-0.2 + (i * 3 % 4) * 0.12, 0.95 - i * 0.18, 0.035], 0.022, F(i % 2 ? '#2f6ae0' : '#22252c'), S.lack); for (const [x, y] of [[0.3, 0.8], [0.6, 0.5], [0.25, 0.25]]) f.k(x, x + 0.18, y, y + 0.13, 0.03, 0.034, F('#f0d860'), S.stoff, 'h'); f.stab([0.39, 0.8, 0.04], [0.69, 0.63, 0.04], 0.018, F('#d8323c'), S.lack); f.stab([0.66, 0.5, 0.04], [0.36, 0.38, 0.04], 0.018, F('#d8323c'), S.lack); f.k(-0.85, 0.85, -0.09, -0.05, 0, 0.09, F('#8d929c'), S.metall); });
  an(f, 26.72, 5.3, -55.4, PI / 2, () => { tafel(f, 0.8, 1.0, '#1f3f5a', GOLD); schrift(f, '9', 0, 0.3, 0.04, 0.09, F(CREME), S.lack, 0.012); });
}

export function innen(f) {
  for (const [x, z] of [[13, -61.5], [25, -62], [30, -62.5]]) lampe(f, x, DE, z);
  for (const [x, z] of [[14.5, -54], [22, -54]]) lampe(f, x, DO, z); lampe(f, 29.5, DO, -54, '#bfeaff'); lampe(f, 15.4, DO, -61, '#bfeaff'); lampe(f, 22.5, DO, -61.5); lampe(f, 29, DO, -61);
  for (let i = 0; i < 3; i++) schirm(f, 14 + i * 1.5, 1.9, -59.98, 1.3, 0.85, '#123440', ['kamera', 'karte', 'post'][i]);
  for (const x of [14.2, 18]) { stuhl(f, x, EG, -58, 0); schirm(f, x + 0.6, 1.36, -56.5, 0.55, 0.36, '#123440', x < 16 ? 'akten' : 'post'); }
  f.k(11.4, 11.46, 1.0, 2.6, -57.6, -53.2, F(HOLZ), S.holz, 'l', 0.02);
  schirm(f, 14.3, OG + 0.92, -54.2, 0.55, 0.36, '#123440', 'post'); tastatur(f, 13.6, OG + 0.8, -54.3);
  lobby(f); zellen(f); verhoer(f); flur(f); buero(f); chef(f); einsatz(f); server(f); gang(f); eigenes(f); drumherum(f); erzaehlt(f);
}

// ---- before the fracture: the insignia of the police
export function innenPolizei(f) {
  const t = OG + 0.8;
  f.k(13.3, 14.1, t, t + 0.09, -53.52, -53.44, F(GOLD), S.messing); f.zyl(14.7, -53.7, t, t + 0.07, 0.14, 0.14, 10, F('#1f2f4a'), S.stoff); f.kugel(14.7, t + 0.07, -53.7, 0.13, 10, F('#1f2f4a'), S.stoff, 0.45);
  f.zyl(26.1, -56.4, OG + 1.8, OG + 1.9, 0.15, 0.15, 10, F('#1f2f4a'), S.stoff);
  an(f, 17.97, 5.4, -51.9, -PI / 2, () => foto(f, 0, 0, 0.02, '#27456e', 0.5, 0.65));
}

// ---- after: AEGIS. Its screens, seals and boxes over the officers' things
export function innenAegis(f) {
  const t = OG + 0.8, banner = (x, y, z, a, h = 2.1) => an(f, x, y, z, a, () => { f.stab([-0.55, h, 0.06], [0.55, h, 0.06], 0.05, F(EISEN), S.metall); f.k(-0.45, 0.45, 0, h - 0.03, 0.03, 0.06, F('#7a1822'), S.tuch, '', 0.008); f.k(-0.45, 0.45, 0.22, 0.32, 0.06, 0.065, F('#e8e4dc'), S.tuch, 'h'); schrift(f, 'AEGIS', 0, h * 0.55, 0.075, 0.033, F('#f4ecdc'), S.stoff, 0.012); f.dreieck([-0.16, h * 0.4, 0.066], [0.16, h * 0.4, 0.066], [0, h * 0.2, 0.066], F(ROT), S.leucht, [0, 0, 1]); });
  const kiste = (x, y, z, s = 0.6) => { f.k(x - s / 2, x + s / 2, y, y + s * 0.7, z - s / 2, z + s / 2, F(AEGISD), S.metall, '', 0.04); f.k(x - s / 2 - 0.005, x + s / 2 + 0.005, y + s * 0.3, y + s * 0.38, z - s / 2 - 0.005, z + s / 2 + 0.005, F(ROT), S.leucht); };
  // lobby: the seal in the floor covered by a plate, the scanner arch, banners, confiscated things
  f.zyl(22, -54.4, EG + 0.02, EG + 0.028, 0.95, 0.95, 6, F(AEGISD), S.metall); f.zyl(22, -54.4, EG + 0.028, EG + 0.031, 0.35, 0.35, 6, F(ROT), S.leucht);
  banner(20.6, 0.95, -59.9, 0); banner(32.54, 1.1, -56.4, -PI / 2);
  for (const x of [20.9, 23.1]) { f.k(x - 0.12, x + 0.12, EG, 2.6, -53.1, -52.8, F(AEGISD), S.metall, 'u', 0.04); f.k(x - 0.125, x + 0.125, 0.6, 2.2, -52.97, -52.93, F(ROT), S.leucht); } f.k(20.78, 23.22, 2.5, 2.66, -53.1, -52.8, F(AEGISD), S.metall, '', 0.04);
  kiste(12.1, EG, -58.9, 0.75); kiste(12.1, EG + 0.53, -58.9, 0.6); kiste(12.95, EG, -59.3, 0.55);
  for (let i = 0; i < 3; i++) schirm(f, 14 + i * 1.5, 1.9, -59.96, 1.28, 0.83, '#c42838');
  // cells: a red field behind the bars, the scanner in the interrogation room
  for (const [a, b] of [[11.45, 14.1], [16.35, 17.05]]) for (const y of [0.3, 1.0, 1.9, 2.5]) f.k(a, b, y, y + 0.025, -63.16, -63.14, F(ROT), S.leucht);
  f.stab([20.9, EG, -65.8], [20.9, 2.0, -65.8], 0.12, F(AEGISD), S.metall); f.stab([20.9, 2.0, -65.8], [19.9, 2.0, -65.2], 0.09, F(AEGISD), S.metall); f.k(19.7, 20.05, 1.8, 2.02, -65.35, -65.05, F(AEGISD), S.metall, '', 0.05); f.kugel(19.86, 1.79, -65.2, 0.07, 8, F(ROT), S.leucht);
  // offices: their things boxed up, a terminal on each desk, the chief's name under a new plate
  for (const [x, z] of PULTE) { schirm(f, x + 1.05, t + 0.04, z + 0.2, 0.34, 0.26, '#c42838'); f.k(x + 0.94, x + 1.16, t, t + 0.05, z + 0.14, z + 0.28, F(AEGISD), S.metall); }
  for (const [x, z] of [[21.9, -54.9], [25.8, -52.5]]) { f.k(x - 0.3, x + 0.3, OG, OG + 0.38, z - 0.25, z + 0.25, F('#b8955a'), S.holz, '', 0.02); foto(f, x - 0.08, OG + 0.3, z + 0.1, '#6a9a44'); pflanze(f, x + 0.12, OG + 0.25, z - 0.05, 0.4); }
  f.k(13.3, 14.1, t, t + 0.1, -53.53, -53.43, F(AEGISD), S.metall); schrift(f, 'AEGIS', 13.7, t + 0.025, -53.42, 0.022, F(ROT), S.leucht, 0.006);
  banner(17.94, 4.6, -51.95, -PI / 2, 1.9); banner(26.44, 4.55, -56.2, -PI / 2);
  // operations: the city turns red with their drones over it; the server room gets their core
  for (let i = 0; i < 6; i++) { const x = 13.9 + i * 0.62, z = -63.5 + (i * 0.618 % 1) * 1.1, y = OG + 1.25 + (i % 3) * 0.14; f.kugel(x, y, z, 0.05, 8, F(ROT), S.leucht); f.stab([x, OG + 0.92, z], [x, y, z], 0.006, F(ROT), S.leucht); }
  an(f, 11.47, 0, -63, PI / 2, () => { schirm(f, 0, OG + 1.45, 0.05, 2.2, 1.0, '#8a1822'); schrift(f, 'AEGIS', 0, OG + 1.82, 0.07, 0.06, F('#ffd8d0'), S.leucht, 0.01); });
  banner(19.4, 4.55, -66.55, 0);
  f.k(31.0, 31.9, OG, OG + 1.5, -52.3, -51.5, F(AEGISD), S.metall, 'u', 0.06); for (let k = 0; k < 4; k++) f.k(31.1, 31.8, OG + 0.3 + k * 0.3, OG + 0.36 + k * 0.3, -52.31, -52.3, F(ROT), S.leucht, 'v'); f.stab([31.0, OG + 1.2, -52], [29.9, OG + 2.3, -52], 0.07, F('#22252c'), S.lack);
  kiste(12, OG, -66, 0.7); kiste(12.85, OG, -66.1, 0.55);
  erzaehltAegis(f);
}
