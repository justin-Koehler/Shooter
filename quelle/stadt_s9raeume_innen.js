// The picture of Frau Aydin's flat and of the Daily Pulse's newsroom (data: stadt_s9raeume.js), in the manner of the shops on
// Grand Avenue. World coordinates, y 0 = floor of the room.
import { S, F } from './brooklynform.js';
import { DING } from './brooklynauslage.js';
import { schrift } from './schrift.js';
import { AYDIN, BALKON, STIEGE, MOEBEL_S9 } from './stadt_s9raeume.js';

const EISEN = '#23262b', HOLZ = '#7a4228', HELL = '#c98a4a', CREME = '#fff0d2', PI = Math.PI;
const BUNT = ['#c4322c', '#2f6a7a', '#e8a03a', '#5a7a3a', '#7a4a8a'];
export const STIL_S9 = { aydin: [['#9a6238', 'holz'], '#6a3a34', '#e8c9a4', '#f4e0c4'], zeitung: [['#a98a66', 'holz'], '#1f4a4c', '#e6d3b0', '#d8c8ac'] };

const kasten = (f, [x0, x1, z0, z1, h], c, st = S.holz, y = 0) => f.k(x0, x1, y, h, z0, z1, F(c), st, 'u', 0.03);
const pflanze = (f, x, z, s = 1) => { f.zyl(x, z, 0, 0.3 * s, 0.14 * s, 0.19 * s, 10, F('#b8643a'), S.stein); for (let i = 0; i < 9; i++) f.kugel(x + Math.cos(i * 2.4) * 0.13 * s, (0.42 + (i % 4) * 0.13) * s, z + Math.sin(i * 2.4) * 0.13 * s, (0.11 + (i % 3) * 0.02) * s, 7, F(['#4f7a35', '#6f9a35', '#3f6a30'][i % 3]), S.gras); };
const blatt = (f, x, y, z, a) => f.in(x, y, z, a, () => { f.k(-0.16, 0.16, 0, 0.006, -0.22, 0.22, F('#ebe3cf'), S.stoff, 'u'); f.k(-0.13, 0.13, 0.006, 0.008, -0.18, -0.12, F('#c4322c'), S.stoff, 'u'); for (let i = 0; i < 4; i++) f.k(-0.13, 0.13 - (i % 2) * 0.07, 0.006, 0.008, -0.06 + i * 0.06, -0.04 + i * 0.06, F('#8a8290'), S.stoff, 'u'); });

export const RAUM_S9 = {
  aydin(f, r, ort, { haenge }) {
    const M = MOEBEL_S9.aydin;
    kasten(f, M.wand, '#e8c9a4', S.putz);
    // carpet, coffee table with two cups and a pot
    f.k(-168.2, -165.4, 0.01, 0.025, -77.6, -74.6, F('#8a2f3f'), S.tuch, 'u'); for (const [e, c] of [[0.15, '#e8b04a'], [0.45, '#f4e0c4'], [0.75, '#8a2f3f']]) f.k(-168.2 + e, -165.4 - e, 0.025, 0.028 + e * 0.01, -77.6 + e, -74.6 - e, F(c), S.tuch, 'u');
    { const [x0, x1, z0, z1, h] = M.tisch; f.k(x0, x1, h - 0.08, h, z0, z1, F(HELL), S.holz, '', 0.03); for (const x of [x0 + 0.07, x1 - 0.07]) for (const z of [z0 + 0.07, z1 - 0.07]) f.stab([x, 0, z], [x, h - 0.08, z], 0.05, F(HOLZ), S.holz); for (const [x, z] of [[x0 + 0.25, z0 + 0.25], [x1 - 0.3, z0 + 0.55]]) f.in(x, h, z, 0, () => DING.tasse(f, S.lack));
      f.in((x0 + x1) / 2 + 0.05, h, z0 + 0.3, 0, () => { f.kugel(0, 0.1, 0, 0.11, 10, F('#2f6a7a'), S.lack, 0.09); f.stab([0.08, 0.09, 0], [0.19, 0.17, 0], 0.035, F('#2f6a7a'), S.lack); f.kugel(0, 0.2, 0, 0.025, 6, F('#e8b04a'), S.metall); }); }
    // sofa with cushions
    { const [x0, x1, z0, z1] = M.sofa; f.k(x0, x1, 0.05, 0.45, z0, z1, F('#2f6a7a'), S.stoff, '', 0.12); f.k(x0, x1, 0.45, 1.0, z1 - 0.28, z1, F('#2f6a7a'), S.stoff, '', 0.1); for (const x of [x0, x1 - 0.22]) f.k(x, x + 0.22, 0.45, 0.68, z0, z1 - 0.2, F('#285a68'), S.stoff, '', 0.08); for (const [x, c] of [[x0 + 0.5, '#e8a03a'], [x1 - 0.5, '#c4523a']]) f.in(x, 0.45, z1 - 0.42, 0.2, () => f.k(-0.2, 0.2, 0, 0.36, -0.07, 0.07, F(c), S.tuch, '', 0.07)); }
    // the television's low cupboard (the set itself is the story's), a chest with photos, the old photographs on the wall
    kasten(f, M.fernseher, HOLZ); kasten(f, M.kommode, HOLZ); { const [x0, x1, z0, z1, h] = M.kommode; for (let i = 0; i < 3; i++) f.k(x0 + 0.1 + i * 0.57, x0 + 0.6 + i * 0.57, 0.2, h - 0.15, z1, z1 + 0.02, F(HELL), S.holz, 'h'); for (let i = 0; i < 4; i++) f.in(x0 + 0.25 + i * 0.43, h, z0 + 0.3, (i - 1.5) * 0.18, () => { f.k(-0.11, 0.11, 0, 0.27, -0.015, 0.015, F('#d6a34c'), S.metall, 'u'); f.k(-0.085, 0.085, 0.025, 0.245, 0.015, 0.02, F('#d8c8a8'), S.stoff, 'h'); f.kugel(0, 0.17, 0.02, 0.035, 6, F('#6a5848'), S.stoff); f.k(-0.05, 0.05, 0.04, 0.12, 0.02, 0.025, F('#6a5848'), S.stoff, 'h'); }); }
    for (let i = 0; i < 7; i++) { const x = -168.6 + i * 0.68, y = 1.55 + [0, 0.45, 0.1, 0.55, 0.05, 0.4, 0.15][i], w = 0.17 + (i % 3) * 0.05; f.k(x - w, x + w, y, y + w * 2.4, -80.32, -80.27, F(i % 2 ? '#d6a34c' : '#5a3420'), S.holz, 'h'); f.k(x - w + 0.04, x + w - 0.04, y + 0.04, y + w * 2.4 - 0.04, -80.27, -80.262, F('#d8c8a8'), S.stoff, 'h'); f.kugel(x, y + w * 1.5, -80.26, w * 0.34, 7, F('#6a5848'), S.stoff, w * 0.34); f.k(x - w * 0.45, x + w * 0.45, y + 0.06, y + w * 0.95, -80.262, -80.256, F('#6a5848'), S.stoff, 'h'); }
    // plants everywhere, also hanging in the window; curtains beside the balcony door
    for (const [x, z, s] of [[-168.7, -79.7, 1.5], [-168.7, -73.9, 1.2], [-164.2, -74.0, 1.7], [-164.1, -79.6, 1], [-164.7, -73.8, 0.8]]) pflanze(f, x, z, s);
    for (const z of [-79.1, -74.6]) { f.stab([-168.8, 3.95, z], [-168.8, 2.75, z], 0.015, F(EISEN), S.metall); f.in(0, 2.45, 0, 0, () => pflanze(f, -168.8, z, 0.7)); }
    for (const [z0, z1] of [[-78.15, -77.65], [-75.95, -75.45]]) for (let i = 0; i < 4; i++) f.k(-169.06, -169.0 + (i % 2) * 0.05, 0.05, 3.0, z0 + i * (z1 - z0) / 4, z0 + (i + 1) * (z1 - z0) / 4, F('#c4664a'), S.tuch, 'u');
    haenge(f, -166.6, -76.2, '#e8a03a', 2.55, 0.36); haenge(f, -164.6, -78.8, '#c4664a', 2.3, 0.2); haenge(f, -168.2, -74.6, '#e8a03a', 2.3, 0.18);
  },
  zeitung(f, r, ort, { haenge, roehre }) {
    const M = MOEBEL_S9.zeitung, pult = (q, papier) => { const [x0, x1, z0, z1, h] = q; f.k(x0, x1, h - 0.07, h, z0, z1, F(HELL), S.holz, '', 0.02); for (const x of [x0 + 0.06, x1 - 0.06]) f.k(x - 0.04, x + 0.04, 0, h - 0.07, z0 + 0.06, z1 - 0.06, F(EISEN), S.metall, 'u'); for (let i = 0; i < papier; i++) blatt(f, x0 + 0.22 + r() * 0.2, h + i * 0.009, z0 + 0.3 + r() * 0.15, r() - 0.5); f.in(x1 - 0.2, h, z0 + 0.2, 0, () => DING.tasse(f, S.lack)); };
    pult(M.mara, 4); pult(M.pult2, 6); pult(M.pult3, 3);
    for (const [q, i] of [[M.pult2, 0], [M.pult3, 1]]) { const [x0, x1, z0, z1, h] = q, m = (x0 + x1) / 2; f.k(m - 0.34, m + 0.34, h + 0.12, h + 0.55, z1 - 0.2, z1 - 0.15, F(EISEN), S.lack); f.k(m - 0.3, m + 0.3, h + 0.16, h + 0.51, z1 - 0.205, z1 - 0.2, F(i ? '#35505a' : '#7fe0d8'), i ? S.glas : S.leucht); f.k(m - 0.05, m + 0.05, h, h + 0.14, z1 - 0.2, z1 - 0.14, F(EISEN), S.lack); }
    for (const [x, z, a] of [[-168.4, -23.2, 0], [-168.4, -27, 0], [-165.4, -14.9, PI]]) f.in(x, 0, z, a, () => { f.k(-0.24, 0.24, 0.44, 0.52, -0.22, 0.22, F('#2f5f9a'), S.stoff, '', 0.05); f.k(-0.22, 0.22, 0.6, 1.05, -0.25, -0.18, F('#2f5f9a'), S.stoff, '', 0.05); f.stab([0, 0, 0], [0, 0.45, 0], 0.07, F(EISEN), S.metall); });
    // the archive along the back wall, bundles of the morning edition by the door, the front pages framed
    { const [x0, x1, z0, z1, h] = M.archiv; for (let z = z0; z < z1 - 0.1; z += 1) { f.k(x0, x1, 0, h, z, z + 0.96, F('#5a6a58'), S.lack, 'u', 0.02); for (let j = 0; j < 4; j++) { f.k(x1, x1 + 0.015, 0.1 + j * 0.5, 0.52 + j * 0.5, z + 0.06, z + 0.9, F('#6f8270'), S.lack, 'h'); f.k(x1 + 0.015, x1 + 0.035, 0.36 + j * 0.5, 0.41 + j * 0.5, z + 0.38, z + 0.58, F('#e8b04a'), S.metall); } } for (let i = 0; i < 9; i++) f.k(x0 + 0.05, x1 - 0.1, h, h + 0.12 + r() * 0.2, z0 + 0.1 + i * 0.64, z0 + 0.6 + i * 0.64, F(BUNT[i % 5]), S.stoff, 'u', 0.02); }
    { const [x0, x1, z0, z1] = M.stapel; for (let i = 0; i < 5; i++) f.in((x0 + x1) / 2 + (r() - 0.5) * 0.1, i * 0.15, (z0 + z1) / 2, r() * 0.3, () => { f.k(-0.3, 0.3, 0, 0.13, -0.23, 0.23, F('#d8cfb8'), S.stoff, 'u', 0.015); f.k(-0.02, 0.02, 0.13, 0.137, -0.23, 0.23, F('#c4322c'), S.stoff); }); }
    ['zeitung2', 'zeitung1', 'zeitung3', 'brett'].forEach((n, i) => f.in(-170.66, 0, -23.4 - i * 1.3 + (i === 3 ? 13 : 0), PI / 2, () => { f.k(-0.5, 0.5, 1.35, 2.75, 0, 0.04, F(HOLZ), S.holz, 'h', 0.02); ort.tafeln.push({ name: n, m: f.m.clone(), x: 0, y: 2.05, z: 0.05, b: 0.86, h: 1.22 }); }));
    schrift(f, 'DAILY PULSE', -166.7, 3.25, -28.62, 0.1, F('#ffe9b0'), S.leucht, 0.05);
    pflanze(f, -162.9, -24.2, 1.5); pflanze(f, -170.1, -11.6, 1.3);
    for (const [x, z] of [[-166.3, -16.4], [-168.4, -22.2], [-168.4, -26]]) haenge(f, x, z, '#2f6a58', 2.6, 0.32); roehre(f, -167.4, -164.4, -20); roehre(f, -165.6, -163, -25);
  },
};

// outside: the flat's house with its own street door, the balcony, the stair up to it
export function aussenAydin(f) {
  const B = BALKON, S0 = STIEGE, y = AYDIN.y, e = F(EISEN), g = F('#8f979a'), ho = (y - S0.boden) / S0.n, l = (S0.z1 - S0.z0) / S0.n;
  f.k(B.x0, B.x1, y - 0.18, y - 0.001, B.z0, B.z1, F('#b3a99c'), S.beton, '', 0.02); for (const z of [B.z0 + 0.3, B.z0 + 3.6, B.z1 - 0.3]) f.stab([B.x1, y - 1.1, z], [B.x0 + 0.3, y - 0.18, z], 0.09, e, S.metall);
  f.k(S0.x0, B.x0, y - 0.1, y - 0.001, B.z1 - 1.5, B.z1, g, S.metall);
  for (let i = 0; i < S0.n; i++) { const b = S0.z1 - i * l, top = S0.boden + (i + 1) * ho; f.k(S0.x0, S0.x1, top - 0.05, top, b - l, b, g, S.metall); f.k(S0.x0, S0.x1, top - 0.004, top + 0.006, b - 0.04, b, F('#ffc63e'), S.lack); }
  for (const x of [S0.x0 + 0.03, S0.x1 - 0.03]) f.stab([x, S0.boden, S0.z1], [x, y - 0.1, B.z1], 0.08, F('#2f4a4c'), S.lack, 0.22);
  const stange = (a, b) => { f.stab([a[0], a[1] + 1.0, a[2]], [b[0], b[1] + 1.0, b[2]], 0.05, e, S.metall); const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.32)); for (let i = 0; i <= n; i++) { const p = [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * i / n); f.stab(p, [p[0], p[1] + 1.0, p[2]], 0.028, e, S.metall); } };
  stange([B.x0 + 0.03, y, B.z1 - 1.5], [B.x0 + 0.03, y, B.z0 + 0.03]); stange([B.x0, y, B.z0 + 0.03], [B.x1, y, B.z0 + 0.03]); stange([B.x0, y, B.z1 + 0.03], [B.x1, y, B.z1 + 0.03]); stange([S0.x0 + 0.03, y, B.z1 - 1.5], [S0.x0 + 0.03, y, B.z1]); stange([S0.x0 + 0.03, S0.boden, S0.z1], [S0.x0 + 0.03, y, B.z1]);
  // on the balcony: flower boxes, a pot, a little chair
  for (const z of [-80.0, -78.9, -77.8]) { f.k(B.x0 + 0.08, B.x0 + 0.34, y, y + 0.24, z - 0.4, z + 0.4, F('#8a4a2c'), S.holz, 'u', 0.02); for (let i = 0; i < 5; i++) { f.kugel(B.x0 + 0.21, y + 0.3, z - 0.3 + i * 0.15, 0.11, 6, F('#4f7a35'), S.gras); f.kugel(B.x0 + 0.21, y + 0.4, z - 0.3 + i * 0.15, 0.05, 6, F(['#ff6a4a', '#ffd23e', '#fff0e0'][i % 3]), S.stoff); } }
  f.in(0, y, 0, 0, () => { pflanze(f, -169.75, -80.15, 1.3); pflanze(f, -169.7, -73.55, 0.9); });
  // the closed ground floor (the front's plinth stands 0.1 proud): a street door with a lamp, and a window
  f.k(-169.55, -169.5, 0, 2.35, -75.6, -74.4, F('#2f5a48'), S.lack, 'u'); f.k(-169.62, -169.5, 2.35, 2.55, -75.75, -74.25, F(CREME), S.stein); f.kugel(-169.58, 1.1, -74.6, 0.05, 6, F('#e8b04a'), S.metall); f.k(-169.68, -169.55, 2.6, 2.8, -75.15, -74.85, F('#ffdf9f'), S.leucht);
  f.k(-169.54, -169.5, 0.95, 2.3, -79.6, -77.4, F(CREME), S.stein, 'u'); f.k(-169.56, -169.54, 1.05, 2.2, -79.5, -77.5, F('#ffd89a'), S.leucht); f.k(-169.58, -169.56, 1.05, 2.2, -78.53, -78.47, F(HOLZ), S.holz);
}
