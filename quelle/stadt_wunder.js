// Seven places where the city does something it should not (Justin, 31.12., section 5: five to eight on the whole map).
// What stands still is drawn with the things of stadt_spuren.js, what moves with stadt_regung.js.
import { F, S, lcg } from './brooklynform.js';

const EISEN = '#26333a', ROT = '#d8372c', GELB = '#ffc63e', CREME = '#f4ead2';
const BODEN = 0.14;

export const WUNDER_FEST = {
  // a burst hydrant whose water stopped in mid air
  wasserstrahl(f) {
    f.zyl(0, 0, 0, 0.55, 0.16, 0.14, 10, F(ROT), S.lack); f.kugel(0, 0.6, 0, 0.16, 10, F(ROT), S.lack, 0.7); f.stab([0, 0.38, 0], [-0.24, 0.38, 0], 0.11, F('#c4ccd4'), S.metall);
    const r = lcg(12), tropfen = (x, y, z, s) => f.kugel(x, y, z, s, 6, F(r() < 0.3 ? '#ffffff' : '#bfe8ff'), S.lack, 0.8 + r() * 0.8);
    for (let i = 0; i < 150; i++) { const t = r() ** 0.8, w = 0.04 + t * 0.5; tropfen(-0.25 - t * 3.2 + (r() - 0.5) * 0.2, 0.38 + t * 2.6 - t * t * 2.7 + (r() - 0.5) * w, (r() - 0.5) * w * 1.4, 0.025 + r() * 0.05 * (1 - t * 0.5)); }
    for (let i = 0; i < 40; i++) { const a = r() * 6.283, d = r() * 0.7; tropfen(-3.45 + Math.cos(a) * d, 0.04 + r() * 0.5 * (1 - d), Math.sin(a) * d, 0.02 + r() * 0.025); }
  },
  // a puddle that shows another city: at night, upside down, with a moon of its own
  spiegelung(f) {
    const r = lcg(31), P = Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.283, k = 0.85 + r() * 0.3; return [Math.cos(a) * 2.3 * k, 0.012, Math.sin(a) * 1.7 * k]; });
    for (let i = 0; i < 18; i++) f.dreieck([0, 0.012, 0], P[i], P[(i + 1) % 18], F('#1c1650'), S.lack, [0, 1, 0]);
    const flach = (x0, x1, z0, z1, y, c, st) => f.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], F(c), st, [0, 1, 0]);
    let x = -1.5; while (x < 1.4) { const b = 0.2 + r() * 0.28, h = 0.4 + r() * 1.0; flach(x, x + b, -0.85, -0.85 + h, 0.016, '#43338a', S.lack); for (let z = -0.78; z < -0.95 + h; z += 0.13) for (let u = x + 0.04; u < x + b - 0.05; u += 0.09) if (r() < 0.45) flach(u, u + 0.045, z, z + 0.06, 0.02, r() < 0.5 ? '#5fe8d0' : '#ff8ad8', S.leucht); x += b + 0.03; }
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, b = (i + 1) / 16 * 6.283; f.dreieck([0.9, 0.02, 0.85], [0.9 + Math.cos(a) * 0.24, 0.02, 0.85 + Math.sin(a) * 0.24], [0.9 + Math.cos(b) * 0.24, 0.02, 0.85 + Math.sin(b) * 0.24], F('#d8f4ff'), S.leucht, [0, 1, 0]); }
    for (let i = 0; i < 14; i++) { const u = (r() - 0.5) * 2.6, z = 0.35 + r() * 0.9; flach(u, u + 0.035, z, z + 0.035, 0.02, '#ffffff', S.leucht); }
  },
  // a street clock; its hands run backwards (stadt_regung.js)
  rueckuhr(f) {
    f.zyl(0, 0, 0, 0.25, 0.2, 0.16, 10, F(EISEN), S.metall); f.zyl(0, 0, 0.25, 2.7, 0.07, 0.06, 8, F('#1f5a5e'), S.lack);
    f.in(0, 3.15, 0, 0, () => { for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, b = (i + 1) / 24 * 6.283, p = (w, rr, z) => [Math.cos(w) * rr, Math.sin(w) * rr, z]; for (const s of [-1, 1]) { f.dreieck([0, 0, s * 0.13], p(a, 0.44, s * 0.13), p(b, 0.44, s * 0.13), F(CREME), S.lack, [0, 0, s]); } f.quad(p(a, 0.5, -0.14), p(b, 0.5, -0.14), p(b, 0.5, 0.14), p(a, 0.5, 0.14), F('#1f5a5e'), S.lack, [Math.cos(a), Math.sin(a), 0]); f.stab(p(a, 0.47, 0.13), p(b, 0.47, 0.13), 0.06, F(GELB), S.metall); f.stab(p(a, 0.47, -0.13), p(b, 0.47, -0.13), 0.06, F(GELB), S.metall); }
      for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const a = i * 0.5236; f.stab([Math.cos(a) * 0.33, Math.sin(a) * 0.33, s * 0.135], [Math.cos(a) * 0.4, Math.sin(a) * 0.4, s * 0.135], 0.02, F(EISEN), S.lack); } });
  },
  // a balloon that stays exactly where it is, whatever the wind does
  stillballon(f) { f.kugel(0, 4.4, 0, 0.36, 12, F(ROT), S.lack, 1.18); f.dreieck([-0.07, 3.9, 0], [0.07, 3.9, 0], [0, 4.0, 0], F(ROT), S.lack, [0, 0, 1]); f.stab([0, 3.93, 0], [0, 2.3, 0], 0.012, F(CREME), S.stoff); },
};

// what moves: an umbrella over the back alley, sheets of paper circling without weight, leaves that fall upward, the hands of the clock
export function wunderBewegt(jeder, B) {
  const dazu = (x, z, fn) => jeder(x, z, (f) => f.ab(4, () => fn(f)));   // only when the story lets the rift loose
  { const x = -47, y = 4.6, z = -64; dazu(x, z, (f) => f.weg(B.rotor, 0, 0.22, 9, [x, y, z], () => {
    const u = x + 0.7; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, b = (i + 1) / 8 * 6.283, p = (w, rr, h) => [u + Math.cos(w) * rr, y + h, z + Math.sin(w) * rr], c = F(i % 2 ? GELB : ROT); for (const n of [1, -1]) f.dreieck([u, y + 0.34 + n * 0.005, z], p(a, 0.8, n * 0.005), p(b, 0.8, n * 0.005), c, S.stoff, [0, n, 0]); }
    f.stab([u, y + 0.45, z], [u, y - 0.65, z], 0.025, F(EISEN), S.metall); f.stab([u, y - 0.65, z], [u + 0.14, y - 0.72, z], 0.035, F('#8a5a36'), S.stoff); f.stab([u + 0.14, y - 0.72, z], [u + 0.18, y - 0.6, z], 0.035, F('#8a5a36'), S.stoff);
  })); }
  { const x = 68, z = -74, r = lcg(19); dazu(x, z, (f) => { for (let i = 0; i < 70; i++) { const y = 0.7 + r() * 2.6, d = 0.7 + r() * 1.4, a = r() * 6.283, p = [x, y, z], cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d, k = (r() - 0.5) * 0.3, t = r() * 6.283, c = Math.cos(t) * 0.22, s = Math.sin(t) * 0.22; f.weg(B.rotor, 0, 0.2 + r() * 0.2, 9, p, () => { for (const n of [1, -1]) f.quad([cx - c, y - k + n * 0.003, cz - s], [cx + s * 0.7, y + n * 0.003, cz - c * 0.7], [cx + c, y + k + n * 0.003, cz + s], [cx - s * 0.7, y + n * 0.003, cz + c * 0.7], F(i % 7 ? '#f8f4e8' : '#ffe9a0'), S.lack, [0, n, 0]); }); } }); }
  { const x = -180, z = -108, r = lcg(23); dazu(x, z, (f) => { for (let i = 0; i < 130; i++) { const p = [x + (r() - 0.5) * 5, 0.05, z + (r() - 0.5) * 8], k = 0.13 + r() * 0.1, w = r() * 6.283, c = Math.cos(w) * k, t = Math.sin(w) * k, col = F(['#ffc63e', '#ff8a2a', '#ffe07a', '#e8552f'][r() * 4 | 0]); f.weg(B.steigen, r(), 0.05 + r() * 0.05, 3 + r() * 2.5, p, () => { for (const n of [1, -1]) f.quad([p[0] - c, p[1] + k * 0.6, p[2] - t], [p[0], p[1] + k * 1.2, p[2] + n * 0.004], [p[0] + c, p[1] + k * 0.6, p[2] + t], [p[0], p[1], p[2] + n * 0.004], col, S.lack, [-t * n, 0.3, c * n]); }); } }); }
  { const x = -14, z = -118.6, y = BODEN + 3.15; dazu(x, z, (f) => { for (const [s, a] of [[1, 0], [-1, Math.PI]]) for (const [l, d, v] of [[0.34, 0.035, 0.7], [0.23, 0.055, 0.06]]) { const p = [x, y, z + s * 0.16]; f.weg(B.rotor, l * 9, v, a, p, () => f.stab(p, [x, y + l, p[2]], d, F(EISEN), S.lack)); } }); }
}
