// What makes the rows behind the edge of the map a city and not a pattern (stadtbild.js): parks as open ground, churches,
// works with chimneys, a few tall houses and water towers. All of it goes into the far meshes, so it costs no draw call.
import { F } from './brooklynform.js';
import { WAND, GLATT, LEUCHT } from './stadtfern.js';
import { tank } from './brooklynferndaecher.js';

// [kind, x, z, radius kept free of houses]
export const ORTE = [
  ['kirche', -258, -14, 20], ['kirche', -116, -232, 20], ['kirche', -135, 226, 20],
  ['werk', -376, 88, 40], ['werk', -52, 306, 34], ['werk', -382, -182, 36],
  ['park', -302, -152, 34], ['park', -150, -308, 30], ['park', -46, 196, 26], ['park', -258, 176, 28],
  ['hoch', -392, -66, 17], ['hoch', -34, -356, 17], ['hoch', -204, 330, 17], ['hoch', -310, 14, 15], ['hoch', -52, -186, 15],
];
export const belegt = (x, z) => ORTE.some(([, a, b, r]) => Math.hypot(x - a, z - b) < r);

const STEIN = F('#c9b49c'), ZIEGEL = F('#8f4a3c'), DACH = F('#3f4a62'), KUPFER = F('#3f9a8c'), STAHL = F('#4a5068'), GRUEN = ['#3f6a3e', '#58803c', '#a8702c'].map((c) => F(c));
// gable roof over x0..x1 (ridge along x)
const giebel = (f, x0, x1, z0, z1, y, h, c, wand) => { const m = (z0 + z1) / 2; f.quad([x0, y, z1], [x1, y, z1], [x1, y + h, m], [x0, y + h, m], c, GLATT, [0, 1, 1]); f.quad([x1, y, z0], [x0, y, z0], [x0, y + h, m], [x1, y + h, m], c, GLATT, [0, 1, -1]); for (const [x, n] of [[x0, -1], [x1, 1]]) f.dreieck([x, y, z0], [x, y, z1], [x, y + h, m], wand, GLATT, [n, 0, 0]); };
const spitze = (f, x, z, b, y, h, c) => { const E = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; for (let i = 0; i < 4; i++) { const [a, d] = [E[i], E[(i + 1) % 4]]; f.dreieck([x + a[0] * b, y, z + a[1] * b], [x + d[0] * b, y, z + d[1] * b], [x, y + h, z], c, GLATT, [a[0] + d[0], 0.6, a[1] + d[1]]); } };

export function umlandOrt(f, [art, x, z, r], y, i) {
  f.in(x, y, z, 0, () => {
    if (art === 'kirche') {
      f.k(-13, 8, 0, 12, -6, 6, ZIEGEL, GLATT, 'uo'); giebel(f, -13, 8, -6, 6, 12, 7, DACH, ZIEGEL);
      f.k(8, 16, 0, 27, -4, 4, STEIN, GLATT, 'u'); f.k(9, 15, 19, 24, 4, 4.15, F('#ffd98a'), LEUCHT, 'u'); spitze(f, 12, 0, 4.4, 27, i % 2 ? 19 : 13, i % 2 ? DACH : KUPFER);
    } else if (art === 'werk') {
      f.k(-22, 16, 0, 9, -14, 14, F('#9a6a58'), WAND, 'uo');
      for (let k = 0; k < 4; k++) { const a = -22 + k * 9.5; for (const s of [-14, 14]) f.dreieck([a, 9, s], [a + 9.5, 9, s], [a + 9.5, 14, s], DACH, GLATT, [0, 0, s]); f.quad([a, 9, 14], [a + 9.5, 14, 14], [a + 9.5, 14, -14], [a, 9, -14], DACH, GLATT, [-0.5, 1, 0]); f.quad([a + 9.5, 9, -14], [a + 9.5, 9, 14], [a + 9.5, 14, 14], [a + 9.5, 14, -14], F('#8fb4bc'), GLATT, [1, 0, 0]); }
      for (const [a, b, h] of [[21, -6, 38], [26, 6, 29]]) { f.zyl(a, b, 0, h, 2.1, 1.5, 7, ZIEGEL, GLATT, ''); f.zyl(a, b, h - 4, h - 2.6, 1.8, 1.75, 7, STEIN, GLATT, ''); }
    } else if (art === 'park') {
      f.quad([-r * 0.8, 0.15, r * 0.8], [r * 0.8, 0.15, r * 0.8], [r * 0.8, 0.15, -r * 0.8], [-r * 0.8, 0.15, -r * 0.8], F('#5f7a44'), GLATT, [0, 1, 0]);
      for (let k = 0; k < 13; k++) { const a = k * 2.4 + i, d = Math.sqrt((k + 0.5) / 13) * r * 0.7, g = 2.6 + (k % 3); f.kugel(Math.cos(a) * d, g * 0.9, Math.sin(a) * d, g, 5, GRUEN[(k + i) % 3], GLATT); }
    } else {
      const h = 34 + (i % 3) * 9, c = F(['#a86a55', '#b9a48c', '#6f7890'][i % 3]);
      f.k(-8, 8, 0, h, -7, 7, c, WAND, 'uo'); f.k(-8.3, 8.3, h, h + 0.8, -7.3, 7.3, STEIN, GLATT, 'u'); f.k(-5, 5, h + 0.8, h + 6, -4.5, 4.5, c, WAND, 'u');
      if (i % 2) tank(f, 0, h + 6, 0, 1.2); else f.k(-0.25, 0.25, h + 6, h + 17, -0.25, 0.25, STAHL, GLATT, 'u');
    }
  });
}
