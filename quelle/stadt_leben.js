// The things of stadt_lebenplan.js as drawn: local space, origin on the ground at the middle, front to +z.
import { F, S } from './brooklynform.js';

const HOLZ = '#8a5a36', EISEN = '#26333a', ERDE = '#4a2f22';
const busch = (f, x, y, z, rad, c) => f.kugel(x, y, z, rad, 7, F(c), S.gras, 0.85);
const kiste = (f, x, y, z, b, c = HOLZ) => { f.k(x - b / 2, x + b / 2, y, y + b * 0.7, z - b / 2, z + b / 2, F(c), S.stein, '', 0.02); for (const dy of [0.12, b * 0.7 - 0.16]) f.k(x - b / 2 - 0.02, x + b / 2 + 0.02, y + dy, y + dy + 0.05, z - b / 2 - 0.02, z + b / 2 + 0.02, F(c, 0.7), S.stein, 'u'); };
const schirm = (f, x, z, c) => { f.zyl(x, z, 0, 2.3, 0.035, 0.035, 5, F(EISEN), S.metall, ''); f.zyl(x, z, 2.05, 2.45, 1.05, 0.06, 8, F(c), S.stoff, ''); };
const stuhl = (f, x, z, d) => { for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) f.k(x + a - 0.02, x + a + 0.02, 0, 0.45, z + b - 0.02, z + b + 0.02, F(EISEN), S.metall, 'u'); f.k(x - 0.22, x + 0.22, 0.45, 0.5, z - 0.22, z + 0.22, F('#d8663c'), S.lack, ''); f.k(x + d * 0.22 - 0.03, x + d * 0.22 + 0.03, 0.5, 0.95, z - 0.22, z + 0.22, F('#d8663c'), S.lack, 'u'); };
const radkreis = (f, x, z) => { const P = Array.from({ length: 11 }, (_, i) => [x + Math.cos(i * 0.628) * 0.32, 0.33 + Math.sin(i * 0.628) * 0.32, z]); for (let i = 0; i < 10; i++) f.stab(P[i], P[i + 1], 0.025, F('#1d1f24'), S.stoff); };

export const LEBEN = {
  // The Heights: small stories at the house fronts
  beet(f) { f.k(-0.6, 0.45, 0, 0.32, -0.22, 0.22, F('#8a4a34'), S.stein, 'u', 0.03); f.k(-0.56, 0.41, 0.3, 0.34, -0.18, 0.18, F(ERDE), S.stein, 'u'); for (let i = 0; i < 9; i++) { const x = -0.5 + i * 0.11, z = (i % 3 - 1) * 0.1; busch(f, x, 0.4, z, 0.1, '#5f9a3a'); f.kugel(x, 0.5 + (i % 2) * 0.05, z, 0.055, 6, F(['#e8485a', '#ffc63e', '#f4ead2', '#b06ad0'][i % 4]), S.gras, 1); }
    const k = F('#3f8a9a'); f.zyl(0.68, 0.05, 0, 0.26, 0.11, 0.12, 8, k, S.metall, ''); f.stab([0.76, 0.1, 0.05], [1.0, 0.3, 0.05], 0.022, k, S.metall); f.stab([0.6, 0.24, 0.05], [0.56, 0.4, 0.05], 0.015, k, S.metall); f.stab([0.56, 0.4, 0.05], [0.72, 0.3, 0.05], 0.015, k, S.metall); },
  topf(f) { f.zyl(0, 0, 0, 0.22, 0.09, 0.13, 8, F('#b8553a'), S.stein, ''); busch(f, 0, 0.32, 0, 0.15, '#5f9a3a'); for (const [x, y] of [[-0.07, 0.4], [0.08, 0.36], [0, 0.45]]) f.kugel(x, y, 0.05, 0.045, 6, F('#e8485a'), S.gras, 1); },
  katze(f) { const c = F('#e09a48'), d = F('#2b2430'); f.kugel(0, 0.14, -0.02, 0.14, 8, c, S.stoff, 1); f.kugel(0, 0.32, 0.06, 0.095, 8, c, S.stoff, 0.95); for (const x of [-0.06, 0.06]) { f.dreieck([x - 0.035, 0.38, 0.07], [x + 0.035, 0.38, 0.07], [x * 1.3, 0.47, 0.06], c, S.stoff, [0, 0, 1]); f.kugel(x * 0.6, 0.34, 0.148, 0.016, 5, d, S.lack, 1); f.k(x - 0.025, x + 0.025, 0, 0.05, 0.08, 0.16, F('#f4e4cc'), S.stoff, 'u', 0.015); } f.stab([0.08, 0.04, -0.12], [0.24, 0.05, -0.02], 0.03, c, S.stoff); f.stab([0.24, 0.05, -0.02], [0.25, 0.14, 0.08], 0.025, F('#f4e4cc'), S.stoff); },
  // someone just got up: folding chair, little table, paper and coffee
  leser(f) { stuhl(f, -0.35, 0, -1); f.zyl(0.3, 0, 0, 0.55, 0.03, 0.03, 6, F(EISEN), S.metall, ''); f.zyl(0.3, 0, 0.55, 0.59, 0.28, 0.28, 12, F('#d8b080'), S.stein, 'u'); f.k(0.14, 0.42, 0.59, 0.615, -0.12, 0.1, F('#efe8d8'), S.stoff, 'u'); for (let i = 0; i < 4; i++) f.k(0.17, 0.39, 0.616, 0.618, -0.09 + i * 0.05, -0.075 + i * 0.05, F('#6d6874'), S.stoff, 'u'); f.zyl(0.42, 0.14, 0.59, 0.69, 0.045, 0.045, 8, F('#d8372c'), S.lack, 'u'); },
  // chalk hopscotch and a forgotten ball
  spiel(f) { [[0, 0], [1, 0], [2, -0.5], [2, 0.5], [3, 0], [4, -0.5], [4, 0.5]].forEach(([u, v], i) => { const x = -1.1 + u * 0.46, z = v * 0.42, c = F(['#f4ead2', '#ff8ab0', '#7fd8e8', '#ffd86a'][i % 4]); for (const [a, b, p, q] of [[-0.2, 0.2, -0.2, -0.16], [-0.2, 0.2, 0.16, 0.2], [-0.2, -0.16, -0.16, 0.16], [0.16, 0.2, -0.16, 0.16]]) f.quad([x + a, 0.012, z + p], [x + b, 0.012, z + p], [x + b, 0.012, z + q], [x + a, 0.012, z + q], c, S.stein, [0, 1, 0]); }); f.kugel(1.05, 0.16, 0.1, 0.16, 12, F('#e8702c'), S.lack, 1); },
  // moving day: an armchair, a standard lamp and boxes on the pavement
  umzug(f) { const c = F('#7a3f5a'); f.k(-0.95, -0.15, 0.14, 0.45, -0.35, 0.3, c, S.stoff, '', 0.08); f.k(-0.95, -0.15, 0.4, 1.0, -0.4, -0.18, c, S.stoff, '', 0.1); for (const x of [-0.97, -0.25]) f.k(x, x + 0.14, 0.4, 0.66, -0.3, 0.3, c, S.stoff, '', 0.06); for (const x of [-0.88, -0.22]) for (const z of [-0.3, 0.22]) f.k(x, x + 0.06, 0, 0.16, z, z + 0.06, F(HOLZ), S.stein, 'u');
    f.zyl(0.2, -0.2, 0, 0.04, 0.16, 0.16, 8, F(EISEN), S.metall, 'u'); f.zyl(0.2, -0.2, 0.04, 1.45, 0.022, 0.022, 6, F(EISEN), S.metall, ''); f.zyl(0.2, -0.2, 1.4, 1.7, 0.24, 0.13, 10, F('#ffd394'), S.stoff, '');
    kiste(f, 0.72, 0, 0, 0.6, '#c2914a'); kiste(f, 0.68, 0.43, 0.02, 0.44, '#a8762f'); },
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
// striped awning over a shop front, b metres wide, at the wall z = 0
export function markise(f, b, farbe) {
  const c = ['#d8372c', '#2f8f6a', '#2f6f9a'][farbe], n = Math.round(b / 0.6), w = b / n;
  for (let i = 0; i < n; i++) { const x = -b / 2 + i * w, col = F(i % 2 ? '#f4ead2' : c); f.quad([x, 3.05, 1.25], [x + w, 3.05, 1.25], [x + w, 3.6, 0.02], [x, 3.6, 0.02], col, S.stoff, [0, 1, 0]); f.quad([x, 2.82, 1.25], [x + w, 2.82, 1.25], [x + w, 3.05, 1.25], [x, 3.05, 1.25], col, S.stoff, [0, 0, 1]); }
}
