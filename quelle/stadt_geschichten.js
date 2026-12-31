// Houses that show who lives there, and small stories without markers or words (Justin, 31.12., sections 3 and 4).
// The things for the stories are listed in stadt_spuren_plan.js; stadt_spuren.js draws both with its own field meshes.
import * as THREE from 'three';
import { F, S, lcg } from './brooklynform.js';
import { schrift } from './schrift.js';
import { stadtplan, BORD_S, ARTEN } from './stadtplan.js';

const HOLZ = '#8a5a36', CREME = '#f4ead2', ROT = '#d8372c', GELB = '#ffc63e', EISEN = '#26333a', PAPPE = '#c49355';
const karton = (f, x, y, z, b, h, t) => { f.k(x - b / 2, x + b / 2, y, y + h, z - t / 2, z + t / 2, F(PAPPE), S.stoff, 'u', 0.02); f.k(x - 0.05, x + 0.05, y + h, y + h + 0.006, z - t / 2, z + t / 2, F('#e8d8b0'), S.lack, 'u'); };
const tasse = (f, x, y, z, c = CREME) => { f.zyl(x, z, y, y + 0.11, 0.04, 0.052, 8, F(c), S.lack); f.zyl(x, z, y + 0.1, y + 0.112, 0.044, 0.044, 8, F('#4a2a18'), S.lack); };
// lettering that lies on the ground
const liegend = (f, y, fn) => f.mit(new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, y, 0), fn);

export const GESCHICHTEN = {
  // "the last birthday": on a picnic table in the park
  geburtstag(f) {
    const y = 0.775; f.zyl(0.1, 0, y, y + 0.02, 0.24, 0.24, 12, F(CREME), S.lack);
    for (let k = 1; k < 8; k++) { const a = k * 0.6, b = a + 0.6, p = (w, h) => [0.1 + Math.cos(w) * 0.2, h, Math.sin(w) * 0.2], m = (h) => [0.1, h, 0]; f.dreieck(m(y + 0.17), p(a, y + 0.17), p(b, y + 0.17), F('#f4a0b4'), S.lack, [0, 1, 0]); f.quad(p(a, y + 0.02), p(b, y + 0.02), p(b, y + 0.17), p(a, y + 0.17), F('#fff1d6'), S.lack, [Math.cos(a + 0.3), 0, Math.sin(a + 0.3)]); if (k === 1 || k === 7) f.quad(m(y + 0.02), p(k === 1 ? a : b, y + 0.02), p(k === 1 ? a : b, y + 0.17), m(y + 0.17), F('#c98a52'), S.stoff, [1, 0, 0]); }
    for (let k = 0; k < 4; k++) { const x = 0.1 + Math.cos(k * 0.9 + 1.6) * 0.12, z = Math.sin(k * 0.9 + 1.6) * 0.12; f.zyl(x, z, y + 0.17, y + 0.26, 0.008, 0.008, 5, F('#4fc3e8'), S.lack); f.kugel(x, y + 0.29, z, 0.018, 5, F(GELB), S.leucht, 1.6); }
    for (const [x, z] of [[-0.45, 0.2], [0.62, -0.18], [-0.3, -0.22]]) { f.zyl(x, z, y, y + 0.012, 0.11, 0.11, 10, F('#4fc3e8'), S.lack); f.zyl(x + 0.17, z, y, y + 0.13, 0.035, 0.045, 7, F(ROT), S.lack); }
    f.stab([0.8, 0.77, 0.1], [0.98, 1.85, 0.16], 0.008, F(CREME), S.stoff); f.kugel(0.99, 2.1, 0.16, 0.24, 10, F('#4a78d8'), S.lack, 1.18);
    f.k(-0.75, -0.4, 0.47, 0.74, 0.58, 0.82, F('#7a4fc0'), S.lack, '', 0.02); f.k(-0.6, -0.55, 0.47, 0.745, 0.575, 0.825, F(GELB), S.lack, ''); f.k(-0.75, -0.4, 0.741, 0.747, 0.68, 0.72, F(GELB), S.lack, ''); for (const s of [-1, 1]) f.kugel(-0.575 + s * 0.05, 0.78, 0.7, 0.04, 6, F(GELB), S.lack, 0.7);
  },
  // the regular at Brick & Bean: two cups, a game of chess nobody finished
  stammgast(f) {
    const y = 0.8; for (let i = 0; i < 8; i++) for (let k = 0; k < 8; k++) f.k(-0.2 + i * 0.05, -0.15 + i * 0.05, y, y + 0.02, -0.2 + k * 0.05, -0.15 + k * 0.05, F((i + k) % 2 ? '#5a3420' : '#f0d8b0'), S.lack, 'u');
    const r = lcg(5); for (let n = 0; n < 14; n++) { const x = -0.175 + (r() * 8 | 0) * 0.05, z = -0.175 + (r() * 8 | 0) * 0.05, c = F(n % 2 ? '#22202a' : CREME); f.zyl(x, z, y + 0.02, y + 0.065, 0.016, 0.008, 6, c, S.lack); f.kugel(x, y + 0.078, z, 0.012, 5, c, S.lack); }
    for (const z of [0.3, -0.29]) tasse(f, 0.24 * Math.sign(z), y, z); f.kugel(0.3, y + 0.02, 0.05, 0.016, 5, F('#22202a'), S.lack);
  },
  // "the interrupted game": the ball is still stuck between board and rim, the score in chalk below it
  klemmball(f) { f.kugel(0, 0, 0, 0.125, 12, F('#e8742a'), S.stoff); for (let i = 0; i < 16; i++) { const p = (k) => [Math.cos(k * 0.3927) * 0.127, Math.sin(k * 0.3927) * 0.127, 0]; f.stab(p(i), p(i + 1), 0.01, F('#2a1a18'), S.stoff); f.stab([0, p(i)[1], p(i)[0]], [0, p(i + 1)[1], p(i + 1)[0]], 0.01, F('#2a1a18'), S.stoff); } },
  anzeige(f) { const c = F('#f2f0e8'); liegend(f, 0.012, () => { schrift(f, '19', -0.75, 0, 0, 0.1, c, S.lack, 0.008, 0.8); schrift(f, '20', 0.75, 0, 0, 0.1, c, S.lack, 0.008, 0.8); for (const v of [0.18, 0.42]) f.k(-0.05, 0.05, v - 0.05, v + 0.05, 0, 0.006, c, S.lack, ''); }); f.stab([1.4, 0.02, 0.1], [1.52, 0.02, -0.02], 0.035, c, S.stoff); },
  // "the last move": the truck of Boro Movers with its ramp down, boxes and a family photo on the pavement
  laster(f) {
    const blau = F('#2f6f9a'), weiss = F('#f4ead2');
    f.k(-2.9, 1.3, 0.85, 3.0, -1.05, 1.05, weiss, S.lack, '', 0.06); f.k(-2.9, 1.3, 1.0, 1.35, -1.07, 1.07, F(ROT), S.lack, '');
    f.k(1.45, 3.0, 0.55, 2.35, -1.0, 1.0, blau, S.lack, '', 0.18); f.k(2.1, 3.02, 1.55, 2.15, -1.02, 1.02, F('#9fd0e8'), S.glas, '', 0.04); f.k(-2.8, 3.0, 0.45, 0.85, -0.75, 0.75, F(EISEN), S.metall, '');
    for (const s of [-1, 1]) { for (const x of [-2.0, 2.3]) f.in(x, 0.42, s * 0.95, 0, () => { for (let i = 0; i < 12; i++) { const p = (k, r) => [Math.cos(k * 0.5236) * r, Math.sin(k * 0.5236) * r, s * 0.1]; f.dreieck([0, 0, s * 0.1], p(i, 0.42), p(i + 1, 0.42), F('#1d1f24'), S.stoff, [0, 0, s]); f.dreieck([0, 0, s * 0.11], p(i, 0.18), p(i + 1, 0.18), F('#c4ccd4'), S.metall, [0, 0, s]); } });
      f.in(-0.8, 0, s * 1.09, s > 0 ? 0 : Math.PI, () => { schrift(f, 'BORO', 0, 2.2, 0, 0.09, blau, S.lack, 0.02); schrift(f, 'MOVERS', 0, 1.6, 0, 0.07, F(ROT), S.lack, 0.02); }); }
    f.k(-2.92, -2.86, 0.95, 2.85, -0.9, 0.9, F('#3a3448'), S.lack, ''); for (const [y, z, b] of [[1.0, -0.4, 0.7], [1.0, 0.42, 0.6], [1.55, -0.3, 0.5]]) karton(f, -2.85, y, z, 0.3, 0.52, b);
    f.quad([-2.9, 0.9, -0.8], [-2.9, 0.9, 0.8], [-4.4, 0.02, 0.8], [-4.4, 0.02, -0.8], F('#8c97a3'), S.metall, [0, 1, 0]);
  },
  umzugsgut(f) {
    karton(f, 0, 0, 0, 0.7, 0.55, 0.55); karton(f, 0.05, 0.55, 0, 0.5, 0.4, 0.45); karton(f, 0.85, 0, 0.1, 0.6, 0.45, 0.5); karton(f, -1.0, 0, -0.1, 0.55, 0.6, 0.5);
    f.zyl(1.5, 0, 0, 0.35, 0.16, 0.2, 8, F('#b8553a'), S.stein); f.kugel(1.5, 0.62, 0, 0.3, 8, F('#4f8a34'), S.gras, 1.2);
    // the photo leans on a box
    f.mit(new THREE.Matrix4().makeRotationX(-0.25).setPosition(0.85, 0, 0.42), () => { f.k(-0.26, 0.26, 0, 0.4, -0.02, 0.02, F(HOLZ), S.stein, ''); f.k(-0.22, 0.22, 0.04, 0.36, 0.02, 0.026, F('#9fd0e8'), S.lack, 'h'); for (const [x, h, c] of [[-0.11, 0.2, ROT], [0.02, 0.23, '#2f6f9a'], [0.13, 0.14, GELB]]) { f.k(x - 0.045, x + 0.045, 0.05, h - 0.02, 0.026, 0.03, F(c), S.stoff, 'h'); f.kugel(x, h + 0.02, 0.028, 0.035, 6, F('#e8b890'), S.stoff); } });
  },
};

// every fifth brownstone says something about the people in it; which one, stadt_regung.js asks too (the television)
export const SONDER = ['kinderbild', 'klavier', 'dachgarten', 'kaffee', 'trikot', 'fernseher', 'eingang'];
export const sonderHaus = (i) => (i % 5 === 1 ? SONDER[(i / 5 | 0) % SONDER.length] : null);
export const braune = () => stadtplan().haeuser.filter((h) => ARTEN[h.art].art === 'braun');
// window middle j of a brownstone's ground floor (stadthaus.js)
export const fensterMitte = (A, k, j) => { const n = A.w > 8.2 ? 3 : 2; return (2.36 + (j + 0.5) * (A.w - 2.66) / n) * k; };

export function haeuserGeschichten(dazu, trikot) {
  const H = braune();
  H.forEach((h, i) => {
    const art = sonderHaus(i); if (!art) return;
    const A = ARTEN[h.art], k = h.s || 1, m = fensterMitte(A, k, 0);
    dazu(h.x, h.z, h.y, h.a, (f) => {
      const z = -0.27, q = (a, b, c, d, col, st = S.stoff, t = z) => f.quad([a, c, t], [b, c, t], [b, d, t], [a, d, t], F(col), st, [0, 0, 1]);
      if (art === 'kinderbild') for (const [u, y] of [[-0.34, 2.6], [0.2, 2.18]]) { q(m + u - 0.26, m + u + 0.26, y - 0.02, y + 0.38, CREME); q(m + u - 0.12, m + u + 0.04, y + 0.04, y + 0.16, ROT, S.stoff, z + 0.005); f.dreieck([m + u - 0.15, y + 0.16, z + 0.006], [m + u + 0.07, y + 0.16, z + 0.006], [m + u - 0.04, y + 0.26, z + 0.006], F('#2f8fd0'), S.stoff, [0, 0, 1]); f.kugel(m + u + 0.13, y + 0.23, z - 0.02, 0.04, 6, F(GELB), S.lack); }
      if (art === 'klavier') { q(m - 0.5, m + 0.5, 2.12, 2.42, '#22202a'); for (let n = 0; n < 14; n++) q(m - 0.46 + n * 0.066, m - 0.4 + n * 0.066, 2.16, 2.34, CREME, S.lack, z + 0.005); for (let n = 0; n < 13; n++) if (n % 7 !== 2 && n % 7 !== 6) q(m - 0.415 + n * 0.066, m - 0.383 + n * 0.066, 2.24, 2.34, '#22202a', S.lack, z + 0.01); }
      if (art === 'dachgarten') { const top = 4.3 + (A.n - 1) * 3.35 + 1.0, w = A.w * k, r = lcg(31 + i); for (let u = 0.6; u < w - 0.5; u += 1.1) { f.k(u - 0.35, u + 0.35, top - 0.4, top + 0.32, -0.45, -0.1, F(HOLZ), S.stein, 'u', 0.03); f.kugel(u, top + 0.55, -0.27, 0.26 + r() * 0.18, 7, F(['#5f9a3a', '#7fae3f', '#4f8a34'][r() * 3 | 0]), S.gras); if (r() < 0.5) f.kugel(u + 0.15, top + 0.72, -0.2, 0.09, 5, F(ROT), S.gras); } f.zyl(w * 0.6, -1.4, top, top + 2.1, 0.03, 0.03, 6, F(EISEN), S.metall); f.zyl(w * 0.6, -1.4, top + 1.85, top + 2.2, 1.1, 0.05, 10, F(GELB), S.tuch); }
      if (art === 'kaffee') { const y = 0.9; tasse(f, 1.45, y, 1.55, ROT); f.k(0.8, 1.22, y, y + 0.025, 1.43, 1.69, F('#e8e4da'), S.stoff, 'u'); for (let n = 0; n < 4; n++) f.k(0.84, n ? 1.18 : 1.05, y + 0.025, y + 0.028, 1.47 + n * 0.05, 1.49 + n * 0.05, F('#4a4a55'), S.stoff, 'u'); }
      if (art === 'trikot') f.in(3.1 * k, 1.06, 1.8, 0, () => trikot(f));
      if (art === 'fernseher') { q(m - 0.55, m + 0.55, 2.1, 4.0, '#1a2440'); q(m - 0.2, m + 0.2, 2.1, 2.5, '#22202a', S.stoff, z + 0.005); }
      if (art === 'eingang') { const r = lcg(57 + i); for (let n = 0; n < 46; n++) { const t = n / 45, u = t < 0.35 ? 0.3 : t < 0.65 ? 0.3 + (t - 0.35) / 0.3 * 1.75 : 2.05, y = t < 0.35 ? 1.55 + t / 0.35 * 2.75 : t < 0.65 ? 4.35 : 4.3 - (t - 0.65) / 0.35 * 1.4; f.kugel(u + (r() - 0.5) * 0.16, y + (r() - 0.5) * 0.14, 0.24, 0.1 + r() * 0.07, 6, F(['#4f8a34', '#5f9a3a', '#3f7a30'][n % 3]), S.gras); if (n % 5 === 2) f.kugel(u, y, 0.36, 0.055, 5, F(['#e86a9a', CREME, GELB][n % 3]), S.gras); } for (const [u, t] of [[0.12, 0.75], [2.2, 0.75]]) { f.zyl(u, t, BORD_S, 0.55, 0.16, 0.22, 8, F('#b8553a'), S.stein); f.kugel(u, 0.85, t, 0.32, 8, F('#5f9a3a'), S.gras, 1.3); } }
    });
  });
  // the sofa that got stuck in a front door on the day of the move
  { const h = H[38]; if (h) dazu(h.x, h.z, h.y, h.a, (f) => f.in(1.18, 1.5, 0.1, 0.22, () => { const c = F('#3f8f7a'); f.k(-0.55, 0.55, 0.12, 0.5, -0.6, 0.85, c, S.stoff, '', 0.1); f.k(-0.55, -0.25, 0.5, 1.05, -0.6, 0.85, c, S.stoff, '', 0.1); for (const z of [-0.6, 0.67]) f.k(-0.55, 0.55, 0.5, 0.72, z, z + 0.18, F('#357866'), S.stoff, '', 0.07); for (const x of [-0.45, 0.45]) for (const z of [-0.5, 0.75]) f.zyl(x, z, 0, 0.12, 0.03, 0.045, 6, F(HOLZ), S.stein); })); }
  // "the street artist": a mural half done on the bare gable by Myrtle Avenue, the ladder still there
  { const h = H[15]; if (h) dazu(h.x, h.z, h.y, h.a, (f) => {
    const q = (t0, t1, y0, y1, c, d = 0.035) => f.quad([-d, y0, -t0], [-d, y0, -t1], [-d, y1, -t1], [-d, y1, -t0], F(c), S.stoff, [-1, 0, 0]);
    const kreis = (t, y, r, c, d) => { for (let i = 0; i < 20; i++) f.dreieck([-d, y, -t], [-d, y + Math.sin(i * 0.314) * r, -t - Math.cos(i * 0.314) * r], [-d, y + Math.sin((i + 1) * 0.314) * r, -t - Math.cos((i + 1) * 0.314) * r], F(c), S.stoff, [-1, 0, 0]); };
    const strich = (a, b) => f.stab([-0.05, a[1], -a[0]], [-0.05, b[1], -b[0]], 0.035, F('#f2f0e8'), S.stoff);
    // painted half: evening sky, a sun, roofs
    ['#ff8a5a', '#d9508a', '#6a3fb8'].forEach((c, i) => q(2.2, 5.8 - i * 0.25, 0.8 + i, 1.8 + i, c)); kreis(3.6, 2.5, 0.85, '#ffd25a', 0.045); for (const [t, b, y] of [[2.2, 0.9, 1.9], [3.1, 1.1, 1.5], [4.2, 0.8, 2.2]]) q(t, t + b, 0.8, y, '#2a2468', 0.055);
    // the other half only drawn in chalk: a bird and more roofs
    for (const [a, b] of [[[5.8, 0.8], [9.4, 0.8]], [[9.4, 0.8], [9.4, 3.8]], [[9.4, 3.8], [5.3, 3.8]], [[6.2, 0.8], [6.2, 1.9]], [[6.2, 1.9], [7.2, 1.9]], [[7.2, 1.9], [7.2, 0.8]], [[7.6, 0.8], [7.6, 1.5]], [[7.6, 1.5], [8.8, 1.5]], [[6.4, 2.7], [7.3, 3.3]], [[7.3, 3.3], [7.8, 2.7]], [[7.8, 2.7], [8.9, 3.4]], [[8.9, 3.4], [8.2, 2.4]], [[8.2, 2.4], [6.4, 2.7]]]) strich(a, b);
    for (const t of [5.6, 6.1]) { f.stab([-0.95, BORD_S, -t], [-0.12, 3.3, -t], 0.07, F('#c98a2c'), S.holz); } for (let i = 1; i < 9; i++) { const s = i / 9.5; f.stab([-0.95 + 0.83 * s, BORD_S + 3.16 * s, -5.6], [-0.95 + 0.83 * s, BORD_S + 3.16 * s, -6.1], 0.045, F('#c98a2c'), S.holz); }
    ['#d9508a', '#ffd25a', '#4fc3e8', '#6a3fb8', '#f2f0e8'].forEach((c, i) => { const x = -0.55 - (i % 2) * 0.35, z = -2.6 - i * 0.55; f.zyl(x, z, BORD_S, BORD_S + 0.24, 0.12, 0.12, 8, F('#c4ccd4'), S.metall); f.zyl(x, z, BORD_S + 0.235, BORD_S + 0.245, 0.1, 0.1, 8, F(c), S.lack); });
  }); }
}
