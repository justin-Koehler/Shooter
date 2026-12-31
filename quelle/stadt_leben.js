// Street life before the houses (where each thing stands: stadtdaten.js). Local space, origin on the ground at the middle, front to +z.
import { F, S } from './brooklynform.js';

// size on the ground [width, depth, height]; only solid ones get a box
export const MASS = { stand: [2.4, 1.1, 1.1], cafe: [1.9, 1.1, 0.8], bank: [1.7, 0.6, 0.5], kuebel: [1, 0.6, 0.7], kisten: [1.3, 0.9, 1.1], fass: [1.4, 0.8, 1], post: [0.6, 0.6, 1.3], muell: [1.2, 0.8, 0.7], rad: [1.7, 0.4, 1] };

const HOLZ = '#8a5a36', EISEN = '#26333a', ERDE = '#4a2f22';
const busch = (f, x, y, z, rad, c) => f.kugel(x, y, z, rad, 7, F(c), S.gras, 0.85);
const kiste = (f, x, y, z, b, c = HOLZ) => { f.k(x - b / 2, x + b / 2, y, y + b * 0.7, z - b / 2, z + b / 2, F(c), S.stein, '', 0.02); for (const dy of [0.12, b * 0.7 - 0.16]) f.k(x - b / 2 - 0.02, x + b / 2 + 0.02, y + dy, y + dy + 0.05, z - b / 2 - 0.02, z + b / 2 + 0.02, F(c, 0.7), S.stein, 'u'); };
const schirm = (f, x, z, c) => { f.zyl(x, z, 0, 2.3, 0.035, 0.035, 5, F(EISEN), S.metall, ''); f.zyl(x, z, 2.05, 2.45, 1.05, 0.06, 8, F(c), S.stoff, ''); };
const stuhl = (f, x, z, d) => { for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) f.k(x + a - 0.02, x + a + 0.02, 0, 0.45, z + b - 0.02, z + b + 0.02, F(EISEN), S.metall, 'u'); f.k(x - 0.22, x + 0.22, 0.45, 0.5, z - 0.22, z + 0.22, F('#d8663c'), S.lack, ''); f.k(x + d * 0.22 - 0.03, x + d * 0.22 + 0.03, 0.5, 0.95, z - 0.22, z + 0.22, F('#d8663c'), S.lack, 'u'); };
const radkreis = (f, x, z) => { const P = Array.from({ length: 11 }, (_, i) => [x + Math.cos(i * 0.628) * 0.32, 0.33 + Math.sin(i * 0.628) * 0.32, z]); for (let i = 0; i < 10; i++) f.stab(P[i], P[i + 1], 0.025, F('#1d1f24'), S.stoff); };

export const LEBEN = {
  stand(f) {
    f.k(-1.15, 1.15, 0.7, 0.8, -0.5, 0.5, F(HOLZ), S.stein, '', 0.02); for (const x of [-1.05, 1.05]) for (const z of [-0.42, 0.42]) f.k(x - 0.05, x + 0.05, 0, 0.7, z - 0.05, z + 0.05, F(HOLZ, 0.8), S.stein, 'u');
    ['#e8483a', '#ffb52e', '#7fb23a', '#f08a2c'].forEach((c, i) => { const x = -0.82 + i * 0.55; f.k(x - 0.25, x + 0.25, 0.8, 0.92, -0.35, 0.4, F(HOLZ, 0.65), S.stein, 'u'); for (let k = 0; k < 6; k++) f.kugel(x - 0.12 + (k % 2) * 0.24, 0.98 + (k > 3 ? 0.09 : 0), -0.2 + (k >> 1) * 0.2, 0.11, 5, F(c), S.lack); });
    for (const x of [-1.12, 1.12]) f.k(x - 0.03, x + 0.03, 0.8, 2.15, -0.48, -0.42, F(EISEN), S.metall, 'u');
    for (let i = 0; i < 6; i++) f.quad([-1.25 + i * 0.417, 1.98, 0.62], [-0.833 + i * 0.417, 1.98, 0.62], [-0.833 + i * 0.417, 2.3, -0.5], [-1.25 + i * 0.417, 2.3, -0.5], F(i % 2 ? '#f4ead2' : '#2f8f6a'), S.stoff, [0, 1, 0]);
  },
  cafe(f) { f.zyl(0, 0, 0, 0.72, 0.05, 0.05, 6, F(EISEN), S.metall, ''); f.zyl(0, 0, 0.72, 0.77, 0.42, 0.42, 12, F('#f1e8d6'), S.lack, 'u'); stuhl(f, -0.68, 0, -1); stuhl(f, 0.68, 0, 1); f.zyl(0.14, 0.1, 0.77, 0.9, 0.05, 0.06, 7, F('#e8483a'), S.lack, ''); schirm(f, -0.12, -0.12, '#d8372c'); },
  bank(f) { for (const x of [-0.72, 0.72]) f.k(x - 0.05, x + 0.05, 0, 0.45, -0.22, 0.22, F(EISEN), S.metall, 'u'); for (const z of [-0.12, 0.06, 0.24]) f.k(-0.85, 0.85, 0.45, 0.5, z - 0.07, z + 0.07, F('#a8622a'), S.stein, ''); for (const y of [0.66, 0.85]) f.k(-0.85, 0.85, y, y + 0.13, -0.28, -0.22, F('#a8622a'), S.stein, ''); },
  kuebel(f) { f.zyl(-0.25, 0, 0, 0.5, 0.2, 0.28, 8, F('#b8553a'), S.stein, ''); f.zyl(0.3, 0.05, 0, 0.36, 0.14, 0.2, 8, F('#2f6f7a'), S.lack, ''); busch(f, -0.25, 0.72, 0, 0.32, '#5f9a3a'); busch(f, 0.3, 0.48, 0.05, 0.22, '#7fae3f'); for (const [x, y, z, c] of [[-0.38, 0.9, 0.16, '#ff7f6a'], [-0.1, 0.96, 0.1, '#ffc63e'], [0.36, 0.64, 0.18, '#e86a9a']]) f.kugel(x, y, z, 0.07, 5, F(c), S.lack); },
  kisten(f) { kiste(f, -0.3, 0, 0, 0.7); kiste(f, 0.38, 0, 0.05, 0.56, '#a8762f'); kiste(f, -0.22, 0.5, -0.02, 0.48, '#c2914a'); },
  fass(f) { for (const [x, z, c] of [[-0.34, 0, '#2f6f9a'], [0.34, 0.04, '#c9582f']]) { f.zyl(x, z, 0, 0.95, 0.3, 0.3, 10, F(c), S.lack, 'u'); for (const y of [0.2, 0.68]) f.zyl(x, z, y, y + 0.06, 0.32, 0.32, 10, F(EISEN), S.metall, ''); } },
  post(f) { for (const x of [-0.2, 0.2]) f.k(x - 0.04, x + 0.04, 0, 0.35, -0.04, 0.04, F(EISEN), S.metall, 'u'); f.k(-0.27, 0.27, 0.35, 1.2, -0.24, 0.24, F('#2a4f8f'), S.lack, '', 0.09); f.k(-0.18, 0.18, 0.98, 1.04, 0.24, 0.26, F(ERDE), S.metall); },
  muell(f) { for (const [x, z, rad] of [[-0.25, 0, 0.3], [0.22, 0.08, 0.26], [0, -0.14, 0.24]]) f.kugel(x, rad * 0.8, z, rad, 7, F('#2b3040'), S.lack, 0.85); f.zyl(0.52, -0.05, 0, 0.75, 0.2, 0.23, 9, F('#6f7b86'), S.metall, 'u'); },
  rad(f) { radkreis(f, -0.55, 0); radkreis(f, 0.55, 0); const c = F('#d8372c'); for (const [a, b] of [[[-0.55, 0.33], [-0.2, 0.72]], [[-0.2, 0.72], [0.35, 0.72]], [[0.35, 0.72], [0.55, 0.33]], [[-0.55, 0.33], [0, 0.34]], [[0, 0.34], [-0.2, 0.72]], [[0, 0.34], [0.38, 0.86]]]) f.stab([...a, 0], [...b, 0], 0.028, c, S.lack); f.k(-0.32, -0.08, 0.78, 0.83, -0.06, 0.06, F(EISEN), S.stoff); f.stab([0.38, 0.86, -0.2], [0.38, 0.86, 0.2], 0.022, F(EISEN), S.metall); },
};
// little stories beside some of them (visual overhaul, phase 4): only what comes on top, inside the same footprint, no box of its own.
// Not drawn on the weak levels (stadtbild.js)
export const MEHR = {
  rad(f) {   // left in a hurry at the railing: a paper bag with bread and greens, half a cup
    const c = F(EISEN); for (let x = -0.85; x <= 0.86; x += 0.425) f.k(x - 0.02, x + 0.02, 0, 0.95, -0.2, -0.16, c, S.metall, 'u'); f.k(-0.88, 0.88, 0.95, 1.0, -0.21, -0.15, c, S.metall);
    f.k(0.56, 0.86, 0, 0.36, 0.06, 0.24, F('#c2914a'), S.stein, 'u', 0.03); f.stab([0.64, 0.3, 0.14], [0.58, 0.55, 0.14], 0.07, F('#e8b45a'), S.stoff); busch(f, 0.77, 0.42, 0.15, 0.1, '#5f9a3a');
    f.zyl(-0.72, 0.14, 0, 0.14, 0.045, 0.06, 7, F('#f4ead2'), S.lack, 'u'); f.zyl(-0.72, 0.14, 0.05, 0.09, 0.058, 0.06, 7, F('#b8402a'), S.lack, '');
  },
  bank(f) {   // mended with a slat of another wood, flowers in a jar, a photograph
    f.k(-0.62, 0.2, 0.67, 0.78, -0.215, -0.19, F('#2f6f7a'), S.lack, 'h'); for (const x of [-0.56, 0.14]) f.k(x - 0.02, x + 0.02, 0.71, 0.75, -0.19, -0.175, F('#c4ccd4'), S.metall, 'h');
    f.zyl(0.56, 0.02, 0.5, 0.68, 0.07, 0.08, 8, F('#7fb4c4'), S.glas, 'u'); for (const [x, y, c] of [[0.5, 0.84, '#ff7f6a'], [0.6, 0.9, '#ffc63e'], [0.64, 0.8, '#f4f0e4']]) { f.stab([0.56, 0.62, 0.02], [x, y, 0.02], 0.012, F('#4f7a35'), S.gras); f.kugel(x, y, 0.02, 0.05, 6, F(c), S.lack); }
    f.k(0.24, 0.44, 0.5, 0.75, -0.14, -0.11, F('#7a4128'), S.holz, 'h'); f.k(0.265, 0.415, 0.525, 0.725, -0.11, -0.105, F('#e8d8b8'), S.stoff, 'h'); f.k(0.31, 0.37, 0.56, 0.68, -0.105, -0.102, F('#6a4a38'), S.stoff, 'h');
  },
  cafe(f) {   // closed for the night: two chairs stacked behind the table, a single lamp still burns on it
    for (let i = 0; i < 2; i++) f.in(0.15, 0.14 * i, -0.62, 0.3, () => stuhl(f, 0, 0, 1));
    f.zyl(-0.2, -0.05, 0.77, 0.8, 0.09, 0.09, 8, F(EISEN), S.metall); f.zyl(-0.2, -0.05, 0.8, 0.98, 0.065, 0.065, 8, F('#ffd890'), S.leucht, ''); f.zyl(-0.2, -0.05, 0.98, 1.05, 0.1, 0.02, 8, F(EISEN), S.metall, '');
  },
};
// striped awning over a shop front, b metres wide, at the wall z = 0
export function markise(f, b, farbe) {
  const c = ['#d8372c', '#2f8f6a', '#2f6f9a'][farbe], n = Math.round(b / 0.6), w = b / n;
  for (let i = 0; i < n; i++) { const x = -b / 2 + i * w, col = F(i % 2 ? '#f4ead2' : c); f.quad([x, 3.05, 1.25], [x + w, 3.05, 1.25], [x + w, 3.6, 0.02], [x, 3.6, 0.02], col, S.tuch, [0, 1, 0]); f.quad([x, 2.82, 1.25], [x + w, 2.82, 1.25], [x + w, 3.05, 1.25], [x, 3.05, 1.25], col, S.tuch, [0, 0, 1]); }
}
