// Floating houses of Ground Zero: where they were torn out of the ground, and the living rooms left open.
import { S, F, lcg } from './brooklynform.js';
import { kreis } from './stadt_zentrum.js';

const STAHL = F('#3c4258'), ROST = F('#8a4a36'), ROHR = F('#2f8f90'), KUPFER = F('#d08a45'), ZIEGEL = F('#a54a36'), BETON = F('#b9ab9c'), KABEL = F('#171a24'), FUNKE = F('#7fe3ff'), WEISS = F('#eceae6'), HOLZ = F('#8a5c3c'), GELB = F('#ffc63e');

// Round the foot of a house w x d (origin: middle of the footprint, y = 0 the ground it stood on).
// The houses hang upside down, so "down" in the world is +y here.
export function bruchfuss(f, w, d, hoch, saat) {
  const r = lcg(saat), hw = w * 0.62, hd = d * 0.62;
  // place on the rim of the torn slab: side 0..3, u -1..1 -> point and outward direction
  const rand = (s, u) => [[u * hw, hd, 0, 1], [hw, -u * hd, 1, 0], [-u * hw, -hd, 0, -1], [-hw, u * hd, -1, 0]][s];
  for (let s = 0; s < 4; s++) {
    for (let i = 0; i < 3; i++) {   // bent steel girders with flanges, rebar at their ends
      const [x, z, nx, nz] = rand(s, -0.7 + i * 0.7 + (r() - 0.5) * 0.3), l = 1.2 + r() * 2.2, y = -0.5 - r() * 1.6, e = [x + nx * l, y - r() * 1.2, z + nz * l];
      f.stab([x - nx * 1.2, y, z - nz * 1.2], e, 0.3, STAHL, S.metall, 0.07); f.stab([x - nx * 1.2, y - 0.32, z - nz * 1.2], [e[0], e[1] - 0.32, e[2]], 0.3, ROST, S.metall, 0.07); f.stab([x - nx * 0.4, y - 0.16, z - nz * 0.4], [e[0] - nx * 0.3, e[1] - 0.16, e[2] - nz * 0.3], 0.07, STAHL, S.metall);
      for (let k = 0; k < 3; k++) { const a = [e[0] + (r() - 0.5) * 0.3, e[1] - 0.16, e[2] + (r() - 0.5) * 0.3], m = [a[0] + nx * 0.5, a[1] - r() * 0.4, a[2] + nz * 0.5]; f.stab(a, m, 0.05, ROST, S.metall); f.stab(m, [m[0] + (r() - 0.5) * 0.6, m[1] - 0.3 - r() * 0.5, m[2] + (r() - 0.5) * 0.6], 0.05, ROST, S.metall); }
    }
    for (let i = 0; i < 7; i++) { const [x, z, nx, nz] = rand(s, -0.95 + i * 0.31), h = 0.5 + r() * 2.1, b = 0.7 + r() * 0.8;   // ragged cellar wall under the rim
      f.in(x - nx * 0.25, -0.8, z - nz * 0.25, Math.atan2(nx, nz), () => { f.k(-b / 2, b / 2, -h, 0, -0.18, 0.2, i % 3 ? ZIEGEL : BETON, i % 3 ? S.ziegel : S.stein, 'o'); f.k(-b / 2, -b / 2 + 0.34, -h - 0.3, -h, -0.18, 0.2, ZIEGEL, S.ziegel, 'o'); if (i === 3) { f.k(-0.4, 0.4, -h + 0.25, -h + 0.85, 0.2, 0.23, GELB, S.leucht); f.k(-0.03, 0.03, -h + 0.25, -h + 0.85, 0.23, 0.25, KABEL, S.lack); } }); }
    { const [x, z, nx, nz] = rand(s, 0.35 - s * 0.2), a = [x, -0.9, z], b = [x + nx * 0.9, -1.1, z + nz * 0.9], c = [b[0] + nx * 0.3, 0.6 + r() * 1.4, b[2] + nz * 0.3];   // a torn pipe
      for (const [p, q] of [[a, b], [b, c]]) f.stab(p, q, 0.24, s % 2 ? ROHR : KUPFER, S.metall); f.kugel(b[0], b[1], b[2], 0.19, 8, STAHL, S.metall); f.kugel(c[0], c[1], c[2], 0.17, 8, STAHL, S.metall); }
    for (let i = 0; i < 2; i++) { const [x, z, nx, nz] = rand(s, i ? 0.62 : -0.5); let p = [x, -0.3, z];   // cables hanging out, one still sparking
      for (let k = 1; k <= 3; k++) { const q = [x + nx * (0.3 + k * 0.25) + (r() - 0.5) * 0.7, -0.3 + k * (0.8 + r() * 0.7), z + nz * (0.3 + k * 0.25) + (r() - 0.5) * 0.7]; f.stab(p, q, 0.07, KABEL, S.lack); p = q; }
      if (i) f.kugel(p[0], p[1], p[2], 0.11, 6, FUNKE, S.leucht); }
  }
  // the cellar stairs, going nowhere
  for (let i = 0; i < 9; i++) f.k(hw - 0.3 + i * 0.36, hw + 0.1 + i * 0.36, -1.2 - i * 0.24, -1.0 - i * 0.24, d * 0.12, d * 0.12 + 1.3, BETON, S.stein);
  f.stab([hw, -0.2, d * 0.12 + 1.3], [hw + 3, -2.2, d * 0.12 + 1.3], 0.07, STAHL, S.metall);
  // bricks and a window still falling off the edge
  for (let i = 0; i < 26; i++) { const [x, z, nx, nz] = rand(i % 4, r() * 2 - 1), a = 0.5 + r() * 2.6, y = -r() * 4; f.k(x + nx * a, x + nx * a + 0.5, y, y + 0.24, z + nz * a, z + nz * a + 0.26, ZIEGEL, S.ziegel); }
  f.in(-hw - 1.6, -2.4, d * 0.2, -1.2, () => { for (const [a, b, c, e] of [[-0.7, 0.7, -0.9, -0.78], [-0.7, 0.7, 0.78, 0.9], [-0.7, -0.58, -0.78, 0.78], [0.58, 0.7, -0.78, 0.78], [-0.05, 0.05, -0.78, 0.78]]) f.k(a, b, c, e, -0.08, 0.08, WEISS, S.lack); });
  // fire escape down the front, its last flight torn off and dangling
  const n = Math.min(4, Math.floor((hoch - 1) / 3.4)), z0 = d / 2 + 0.05, z1 = z0 + 1.05, x0 = -w * 0.3;
  for (let i = 0; i < n; i++) { const y = 1 + i * 3.4;
    f.k(x0, x0 + 3.2, y - 0.09, y, z0, z1, STAHL, S.metall); for (const h of [0.55, 1.05]) f.stab([x0, y + h, z1], [x0 + 3.2, y + h, z1], 0.06, STAHL, S.metall);
    for (let k = 0; k <= 8; k++) f.stab([x0 + k * 0.4, y, z1], [x0 + k * 0.4, y + 1.05, z1], 0.035, STAHL, S.metall);
    if (i < n - 1) for (const u of [0, 0.55]) f.stab([x0 + 0.3, y, z0 + 0.3 + u], [x0 + 2.7, y + 3.4, z0 + 0.3 + u], 0.09, STAHL, S.metall);
    if (i < n - 1) for (let k = 1; k < 11; k++) f.k(x0 + 0.3 + k * 0.22 - 0.1, x0 + 0.3 + k * 0.22 + 0.1, y + k * 0.31, y + k * 0.31 + 0.04, z0 + 0.3, z0 + 0.85, STAHL, S.metall);
  }
  f.in(x0, 1, z1, 0, () => { for (const u of [0, 0.5]) f.stab([u, 0, 0], [u - 1.1, -2.6, 0.5 + u * 0.3], 0.07, ROST, S.metall); for (let k = 1; k < 8; k++) f.stab([-1.1 * k / 8, -2.6 * k / 8, 0.5 * k / 8], [0.5 - 1.1 * k / 8, -2.6 * k / 8, 0.65 * k / 8], 0.05, ROST, S.metall); });
  // the rain pipe, broken off and swinging away from the corner
  const e = [w / 2 + 0.12, 0, d / 2 + 0.12]; f.stab([e[0], hoch, e[2]], [e[0], hoch * 0.35, e[2]], 0.18, ROHR, S.metall); f.stab([e[0], hoch * 0.35, e[2]], [e[0] + 1.3, -0.6, e[2] + 0.8], 0.18, ROHR, S.metall); f.kugel(e[0] + 1.3, -0.6, e[2] + 0.8, 0.14, 8, STAHL, S.metall);
}

// A flat cut open, on a platform 3.8 x 5 (back wall at z = -b): the morning stopped, or runs the wrong way.
export function wohnrest(f, l, b, i) {
  const q = (x0, x1, y0, y1, z, c, st = S.lack) => f.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], c, st, [0, 0, 1]);
  const teller = (x, y, z) => { f.zyl(x, z, y, y + 0.03, 0.14, 0.14, 12, WEISS, S.lack, ''); kreis(f, x, y + 0.032, z, 0, 0.11, 12, WEISS, S.lack); };
  // breakfast, frozen in the middle
  f.k(0.3, 1.45, 0.72, 0.8, 0.45, 1.35, HOLZ, S.holz); for (const [x, z] of [[0.36, 0.5], [1.39, 0.5], [0.36, 1.3], [1.39, 1.3]]) f.stab([x, 0, z], [x, 0.74, z], 0.07, HOLZ, S.holz);
  teller(0.6, 0.8, 0.7); teller(1.15, 0.8, 1.1); f.kugel(0.6, 0.85, 0.7, 0.07, 8, GELB, S.stoff, 0.4); f.k(1.05, 1.25, 0.83, 0.86, 1.0, 1.2, F('#d99a4e'), S.stoff);
  f.zyl(0.9, 0.75, 0.8, 0.98, 0.09, 0.1, 10, F('#2f8f90'), S.lack, 'u');
  for (let k = 0; k < 9; k++) f.kugel(0.9 + Math.sin(k * 1.1) * 0.12, 1.08 + k * 0.17, 0.75 + Math.cos(k * 1.3) * 0.1, 0.07 - k * 0.004, 6, F('#6a3f2a'), S.lack);   // the coffee flows upward
  // television still running
  f.k(-1.75, -0.65, 0, 0.45, 1.85, 2.25, HOLZ, S.holz); f.k(-1.7, -0.7, 0.45, 1.15, 1.95, 2.15, KABEL, S.lack, '', 0.04);
  [FUNKE, GELB, F('#ff6a8a'), F('#7dff9a'), F('#a344ff')].forEach((c, k) => f.quad([-1.64 + k * 0.176, 0.52, 1.94], [-1.64 + (k + 1) * 0.176, 0.52, 1.94], [-1.64 + (k + 1) * 0.176, 1.08, 1.94], [-1.64 + k * 0.176, 1.08, 1.94], c, S.leucht, [0, 0, -1]));
  // the fridge left open
  f.k(l - 0.65, l - 0.05, 0, 1.7, -b + 1.3, -b + 1.9, WEISS, S.lack, '', 0.06); q(l - 0.58, l - 0.12, 0.8, 1.6, -b + 1.91, F('#fff3c0'), S.leucht);
  for (const y of [1.05, 1.32]) { f.k(l - 0.58, l - 0.12, y, y + 0.025, -b + 1.9, -b + 1.96, BETON, S.metall); f.zyl(l - 0.46, -b + 1.95, y, y + 0.2, 0.05, 0.05, 8, F('#e0563c'), S.lack, 'u'); f.zyl(l - 0.24, -b + 1.95, y, y + 0.16, 0.06, 0.06, 8, F('#7fae3f'), S.lack, 'u'); }
  f.in(l - 0.05, 0, -b + 1.9, -1.15, () => f.k(-0.6, 0, 0.75, 1.7, 0, 0.09, WEISS, S.lack));
  // a family photo, floating
  f.in(-0.1, 1.75, -0.4, 0.35, () => { f.k(-0.36, 0.36, -0.28, 0.28, -0.03, 0.02, GELB, S.lack); q(-0.3, 0.3, -0.22, 0.22, 0.025, F('#bfe0f0')); for (const [x, y, s] of [[-0.14, 0, 0.09], [0.14, 0.02, 0.09], [0.01, -0.08, 0.065]]) { f.kugel(x, y, 0.035, s * 0.7, 8, F('#e8b48a'), S.stoff, 1); q(x - s, x + s, -0.22, y - s * 0.6, 0.03 + s * 0.05, F(x < 0 ? '#c4543c' : '#2f5d78')); } });
  // the clock that runs backwards: a violet arrow round it
  f.in(1.35, 1.95, -b + 0.19, 0, () => { f.mit(new f.m.constructor().makeRotationX(Math.PI / 2), () => { kreis(f, 0, 0.02, 0, 0, 0.3, 20, WEISS, S.lack); kreis(f, 0, 0.015, 0, 0.3, 0.37, 20, KABEL, S.lack); kreis(f, 0, 0.012, 0, 0.45, 0.5, 14, F('#a344ff'), S.leucht, 0.4, 5.2); }); f.stab([0, 0, 0.05], [-0.14, 0.12, 0.05], 0.035, KABEL, S.lack); f.stab([0, 0, 0.05], [0.02, 0.25, 0.05], 0.025, KABEL, S.lack); });
  // the calendar stopped, one day ringed
  { const z = -b + 0.185; q(0.95, 1.45, 0.95, 1.5, z, WEISS); q(0.95, 1.45, 1.38, 1.5, z + 0.004, F('#d9452f')); for (let k = 0; k < 20; k++) q(1 + (k % 5) * 0.085, 1.05 + (k % 5) * 0.085, 1.27 - (k / 5 | 0) * 0.085, 1.31 - (k / 5 | 0) * 0.085, z + 0.006, KABEL); f.in(1.19, 1.12, z + 0.01, 0, () => f.mit(new f.m.constructor().makeRotationX(Math.PI / 2), () => kreis(f, 0, 0, 0, 0.05, 0.068, 12, F('#d9452f'), S.lack))); }
  // the echo of somebody who stood here
  { const c = F('#2a1458'), z = -b + 0.175; q(-1.45, -1.05, 0, 1.25, z, c, S.stoff); f.in(-1.25, 1.45, z, 0, () => f.mit(new f.m.constructor().makeRotationX(Math.PI / 2), () => kreis(f, 0, 0.001, 0, 0, 0.19, 14, c, S.stoff))); f.stab([-1.08, 1.1, z], [-0.8, 1.5, z], 0.09, c, S.stoff, 0.02); }
  // a note for the family, on the fridge side of the table
  f.in(i > 6 ? 0.45 : 1.2, 0.815, i > 6 ? 1.2 : 0.62, 0.3, () => { f.quad([-0.14, 0, 0.1], [0.14, 0, 0.1], [0.14, 0, -0.1], [-0.14, 0, -0.1], F('#fff3b0'), S.lack, [0, 1, 0]); for (let k = 0; k < 3; k++) f.quad([-0.1, 0.002, 0.05 - k * 0.045], [0.09 - k * 0.03, 0.002, 0.05 - k * 0.045], [0.09 - k * 0.03, 0.002, 0.038 - k * 0.045], [-0.1, 0.002, 0.038 - k * 0.045], KABEL, S.lack, [0, 1, 0]); });
}
