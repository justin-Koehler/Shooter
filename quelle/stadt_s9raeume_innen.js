// The picture of Frau Aydin's flat and of the Daily Pulse's newsroom (data: stadt_s9raeume.js), in the manner of the shops on
// Grand Avenue. World coordinates, y 0 = floor of the room.
import { S, F } from './brooklynform.js';
import { DING } from './brooklynauslage.js';
import { schrift } from './schrift.js';
import { aydinRaum } from './stadt_aydin_innen.js';
import { raumPulse } from './stadt_pulse_innen.js';
import { AYDIN, BALKON, STIEGE, MOEBEL_S9 } from './stadt_s9raeume.js';

const EISEN = '#23262b', HOLZ = '#7a4228', HELL = '#c98a4a', CREME = '#fff0d2', PI = Math.PI;
const BUNT = ['#c4322c', '#2f6a7a', '#e8a03a', '#5a7a3a', '#7a4a8a'];
export const STIL_S9 = { aydin: [['#9a6238', 'holz'], '#6a3a34', '#e8c9a4', '#f4e0c4'], zeitung: [['#a98a66', 'holz'], '#1f4a4c', '#e6d3b0', '#d8c8ac'] };

const kasten = (f, [x0, x1, z0, z1, h], c, st = S.holz, y = 0) => f.k(x0, x1, y, h, z0, z1, F(c), st, 'u', 0.03);
const pflanze = (f, x, z, s = 1) => { f.zyl(x, z, 0, 0.3 * s, 0.14 * s, 0.19 * s, 10, F('#b8643a'), S.stein); for (let i = 0; i < 9; i++) f.kugel(x + Math.cos(i * 2.4) * 0.13 * s, (0.42 + (i % 4) * 0.13) * s, z + Math.sin(i * 2.4) * 0.13 * s, (0.11 + (i % 3) * 0.02) * s, 7, F(['#4f7a35', '#6f9a35', '#3f6a30'][i % 3]), S.gras); };
const blatt = (f, x, y, z, a) => f.in(x, y, z, a, () => { f.k(-0.16, 0.16, 0, 0.006, -0.22, 0.22, F('#ebe3cf'), S.stoff, 'u'); f.k(-0.13, 0.13, 0.006, 0.008, -0.18, -0.12, F('#c4322c'), S.stoff, 'u'); for (let i = 0; i < 4; i++) f.k(-0.13, 0.13 - (i % 2) * 0.07, 0.006, 0.008, -0.06 + i * 0.06, -0.04 + i * 0.06, F('#8a8290'), S.stoff, 'u'); });

export const RAUM_S9 = {
  aydin: aydinRaum,   // a room of its own: stadt_aydin_innen.js
  zeitung: raumPulse,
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
