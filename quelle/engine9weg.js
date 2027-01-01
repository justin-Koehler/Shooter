// Engine 9 on its way: where the old fire engine of Station 9 stands at home, the road it takes to the car fire on
// Fulton Avenue and where it pulls up. Numbers only; engine9.js drives the model along it.
import { WACHE_AUTO } from './brooklynwacheplan.js';

export const LAENGE = 7.4, BREIT = 2.5, TEMPO = 9;   // metres, metres a second
// from its bay out of the north gate, round the columns of the elevated line, and across in front of the crash
export const WEG = [WACHE_AUTO, [36.75, 41], [38, 39.5], [46.2, 27.8], [46.1, 18.65], [40.8, 17], [33.6, 12.2], [30.45, 4.95], [27.2, 2.8], [14, 3]];
const LEN = WEG.slice(1).map((b, i) => Math.hypot(b[0] - WEG[i][0], b[1] - WEG[i][1]));
export const GANZ = LEN.reduce((a, b) => a + b, 0);

function punkt(s) {   // on the road; before its start and past its end it runs on straight
  let i = 0; while (i < LEN.length - 1 && s > LEN[i]) s -= LEN[i++];
  const a = WEG[i], b = WEG[i + 1], u = s / LEN[i];
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
}
// middle of the engine after s metres and its heading a (forward is sin a, cos a): front and rear axle follow the road
export function lage(s) {
  const v = punkt(s + 2.4), h = punkt(s - 2.4);
  return { x: (v[0] + h[0]) / 2, z: (v[1] + h[1]) / 2, a: Math.atan2(v[0] - h[0], v[1] - h[1]) };
}
// the next stretch of the drive; it waits while someone stands right in front of the bumper
export function fahre(s, dt, wer = null) {
  if (wer) { const p = lage(s), dx = wer.x - p.x, dz = wer.z - p.z, vorn = dx * Math.sin(p.a) + dz * Math.cos(p.a), seit = dx * Math.cos(p.a) - dz * Math.sin(p.a); if (vorn > 3 && vorn < 6.5 && Math.abs(seit) < 1.8) return s; }
  const tempo = TEMPO * Math.max(0.25, Math.min(1, 0.25 + s / 8, (GANZ - s) / 9));
  return Math.min(GANZ, s + tempo * dt);
}
