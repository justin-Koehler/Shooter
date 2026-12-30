// The west entrance of Riverside park made lively: ivy on the gate pillars, gold on the arch, two flower beds, the park map,
// Cloud Nine's ice cream cart, a Brick & Bean coffee stand, hire bikes and a street musician's corner.
import { S, F, lcg } from './brooklynform.js';
import { B, TK, STEIN, HOLZ, DUNKEL, GELB, WEISS, beet, busch, bluete, schrift, rad, markise } from './stadt_riverside_bild.js';

// what stands in the way: [x0, x1, z0, z1, height above the path]
export const EINGANG_KAESTEN = [[59.6, 61.4, -110.9, -108.9, 1.2], [59.4, 61.8, -132.4, -129.6, 1.1], [67, 67.5, -131.8, -130, 1.9], [70.2, 71.8, -113, -106, 0.45], [66.4, 68.6, -139.4, -135.6, 0.45], [63.6, 64.4, -115, -113, 0.5]];
const WEST = -Math.PI / 2;

export function eingang(f) {
  const r = lcg(1897), GOLD = F(GELB), EISEN = F(DUNKEL);
  // ivy climbs both pillars, thick at the foot
  for (const s of [-1, 1]) for (let i = 0; i < 260; i++) { const v = r() ** 1.6, y = 0.8 + v * 3.4, seite = r() * 4 | 0, u = (r() - 0.5) * 1.6 * (1 - v * 0.5) + s * v * 0.4, [dx, dz] = [[-0.84, u], [0.84, u], [u, -0.84], [u, 0.84]][seite], g = 0.1 + r() * 0.1; const x = 69.4 + dx, z = -125 + s * 7.6 + dz, quer = seite < 2; f.dreieck([x - (quer ? 0 : g), y, z - (quer ? g : 0)], [x + (quer ? 0 : g), y, z + (quer ? g : 0)], [x, y + g * 1.7, z], F(['#3f7430', '#5f9a3a', '#8cb548', '#c9622f'][r() < 0.08 ? 3 : r() * 3 | 0]), S.gras, quer ? [dx, 0, 0] : [0, 0, dz]); }
  // gold on the arch: leaves and curls along the upper bow, a crest on top
  for (let i = 1; i < 24; i++) { const a = i / 24 * Math.PI, p = [69.4, 4.7 + Math.sin(a) * 3.28, -125 - Math.cos(a) * 7.65]; f.kugel(...p, i % 2 ? 0.13 : 0.19, 7, GOLD, S.lack, 1); }
  for (const s of [-1, 0, 1]) { const y = 7.85 + (s ? 0 : 0.55), z = -125 + s * 1.1; f.stab([69.4, 7.6, z], [69.4, y + 0.5, z], 0.07, GOLD, S.lack); f.kugel(69.4, y + 0.6, z, s ? 0.2 : 0.32, 9, GOLD, S.lack, 1); }
  // two beds unlike each other: tall warm drifts by the wall, a low round one of white and violet by the lawn
  beet(f, 70.2, 71.8, -113, -106, B, { h: 0.45, art: 1, dicht: 6 });
  f.zyl(67.5, -137.5, B, B + 0.35, 1.5, 1.5, 18, F(STEIN), S.stein, 'u'); f.zyl(67.5, -137.5, B + 0.35, B + 0.38, 1.3, 1.3, 18, F('#4a2f22'), S.stein, 'u');
  for (let i = 0; i < 46; i++) { const a = i * 2.4, q = 1.22 * Math.sqrt(i / 46); bluete(f, 67.5 + Math.cos(a) * q, B + 0.5 + (q < 0.4 ? 0.14 : 0), -137.5 + Math.sin(a) * q, 0.15, ['#f4ead2', '#8a5ad0', '#f4ead2', '#ff8ab0'][i % 4]); } busch(f, 67.5, B + 0.3, -137.5, 0.4, 2);
  // the park map
  f.in(67.2, B, -130.9, WEST, () => { for (const x of [-0.85, 0.85]) f.k(x - 0.07, x + 0.07, 0, 1.9, -0.07, 0.07, F(TK), S.lack, 'u'); f.k(-0.95, 0.95, 0.75, 1.85, -0.04, 0.04, F(TK), S.lack); const feld = (x0, x1, y0, y1, c, z = 0.05) => f.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], F(c), S.stein, [0, 0, 1]);
    feld(-0.85, 0.85, 0.82, 1.6, '#f4ead2'); feld(-0.75, 0.45, 0.9, 1.5, '#9cc86a', 0.056); feld(0.5, 0.75, 0.86, 1.55, '#5fb4d8', 0.062); feld(-0.75, 0.45, 1.16, 1.22, '#e3c79f', 0.068); feld(-0.25, -0.19, 0.9, 1.5, '#e3c79f', 0.074); feld(-0.3, -0.14, 1.11, 1.27, '#5fb4d8', 0.08); f.kugel(-0.62, 1.34, 0.08, 0.04, 6, F('#e0563c'), S.lack, 1); schrift(f, 'PARK MAP', 0, 1.66, 0.06, 0.022, '#fff0d8', S.lack, 1.3); });
  // the bench with two names carved into it
  f.in(64, B, -114, WEST, () => { for (const x of [-0.8, 0.8]) f.k(x - 0.05, x + 0.05, 0, 0.45, -0.3, 0.3, EISEN, S.metall, 'u'); for (const z of [-0.18, 0.02, 0.22]) f.k(-1, 1, 0.45, 0.52, z - 0.09, z + 0.08, F(HOLZ), S.holz); f.k(-1, 1, 0.62, 1.12, -0.34, -0.27, F(HOLZ), S.holz); schrift(f, 'MIA + DAD', 0, 0.76, -0.262, 0.03, '#ffe9bd', S.lack, 1.3); });
  // Cloud Nine ice cream
  f.in(60.5, B, -109.9, WEST, () => { f.k(-0.8, 0.8, 0.4, 1.15, -0.45, 0.45, F(WEISS), S.lack, '', 0.12); f.k(-0.82, 0.82, 0.62, 0.78, -0.47, 0.47, F('#7fd8e8'), S.lack); for (const x of [-0.5, 0.5]) for (const z of [-0.46, 0.46]) rad1(f, x, 0.26, z); f.stab([0.8, 0.9, 0], [1.25, 1.05, 0], 0.035, EISEN, S.metall);
    f.stab([0, 1.15, -0.2], [0, 2.3, -0.2], 0.03, EISEN, S.metall); for (let i = 0; i < 10; i++) { const a = i * 0.628, b = a + 0.628; f.dreieck([0, 2.65, -0.2], [Math.cos(a) * 1.15, 2.22, -0.2 + Math.sin(a) * 1.15], [Math.cos(b) * 1.15, 2.22, -0.2 + Math.sin(b) * 1.15], F(i % 2 ? '#f4ead2' : '#ff8ab0'), S.stoff, [0, 1, 0]); }
    for (const [x, c] of [[-0.45, '#ff8ab0'], [0, '#f4ead2'], [0.45, '#b8763f']]) { f.zyl(x, 0.15, 1.15, 1.22, 0.17, 0.17, 10, F('#c9ced8'), S.metall, 'u'); f.kugel(x, 1.25, 0.15, 0.14, 10, F(c), S.stoff, 0.8); } schrift(f, 'CLOUD NINE', 0, 0.86, 0.47, 0.024, '#2f6f9a', S.lack, 1.4); });
  // Brick & Bean coffee stand
  f.in(60.6, B, -131, WEST, () => { f.k(-1.35, 1.35, 0, 1.05, -0.5, 0.5, F('#6a3a2a'), S.stein, 'u', 0.05); f.k(-1.45, 1.45, 1.05, 1.13, -0.6, 0.62, F(HOLZ), S.stein); for (const x of [-1.3, 1.3]) f.k(x - 0.05, x + 0.05, 1.13, 2.45, -0.5, -0.4, EISEN, S.metall, 'u'); markise(f, -1.5, 1.5, 2.35, 2.75, -0.6, 0.85, '#2f6f5a', '#f4ead2');
    f.k(-1.0, -0.4, 1.13, 1.62, -0.3, 0.1, F('#c9ced8'), S.metall, 'u', 0.06); for (let i = 0; i < 5; i++) f.zyl(0.1 + i * 0.22, 0.25, 1.13, 1.27, 0.06, 0.07, 8, F(i % 2 ? '#d8372c' : '#f4ead2'), S.lack, 'u'); schrift(f, 'BRICK BEAN', 0, 0.55, 0.52, 0.04, '#ffd98a', S.lack, 1.3); });
  // hire bikes in their rack
  f.stab([58.6, B + 0.45, -106.9], [58.6, B + 0.45, -101], 0.04, F(TK), S.lack); for (let i = 0; i < 4; i++) rad(f, 58.6, -106.2 + i * 1.5, B, 0, ['#e0563c', '#ffc63e', '#1f8f90', '#8a5ad0'][i]);
  // a musician's corner: stool, the open case with coins, the guitar against it
  f.in(65.6, B, -141.5, WEST, () => { f.zyl(0, -0.3, 0, 0.5, 0.2, 0.18, 8, F(HOLZ), S.stein, ''); f.k(0.3, 1.45, 0, 0.14, -0.05, 0.4, F('#2b2430'), S.lack, 'u', 0.04); f.k(0.36, 1.39, 0.14, 0.15, 0.02, 0.33, F('#a3344a'), S.stoff, 'u'); for (let i = 0; i < 9; i++) f.zyl(0.5 + r() * 0.75, 0.08 + r() * 0.2, 0.15, 0.17, 0.035, 0.035, 6, GOLD, S.metall, 'u');
    f.zyl(-0.55, 0, 0.02, 0.1, 0.2, 0.2, 10, F('#c9822f'), S.lack, ''); f.kugel(-0.55, 0.28, 0, 0.22, 10, F('#c9822f'), S.lack, 1.1); f.kugel(-0.55, 0.55, 0, 0.16, 10, F('#c9822f'), S.lack, 1); f.kugel(-0.55, 0.36, 0.19, 0.07, 8, F('#3a2418'), S.lack, 1); f.stab([-0.55, 0.65, 0], [-0.52, 1.25, -0.06], 0.035, F('#5a3420'), S.lack); });
}
function rad1(f, x, y, z) { for (let i = 0; i < 10; i++) { const a = i * 0.628, b = a + 0.628; f.stab([x + Math.cos(a) * 0.24, y + Math.sin(a) * 0.24, z], [x + Math.cos(b) * 0.24, y + Math.sin(b) * 0.24, z], 0.035, F('#1d1f2a'), S.lack); } f.kugel(x, y, z, 0.06, 6, F('#c9ced8'), S.metall, 1); }
