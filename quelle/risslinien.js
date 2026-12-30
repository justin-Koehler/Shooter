// The golden crack as lines: a few main arms from one bright centre that fork and run out thin. No three.js here:
// the sky and wall cracks (goldriss.js) and the menu's logo (menue.js) draw the same shape.
import { zufall as rng } from './zufall.js';

// → [{ p: [[x, y], …], w: [width per point] }], centre at 0|0, reach about 1
export function risslinien(seed = 7, { arme = 6, breit = 0.03, streck = 1 } = {}) {
  const r = rng(seed), aus = [];
  const ast = (x, y, wi, lang, w, tiefe) => {
    const n = Math.max(4, Math.round(lang / 0.055)), p = [[x, y]], ws = [w];
    let a = wi, zack = 0;
    for (let i = 1; i <= n; i++) {
      zack = (r() - 0.5) * 1.5 - zack * 0.45;                      // zigzag that keeps its heading
      const s = lang / n * (0.7 + 0.6 * r());
      x += Math.cos(a + zack) * s * streck; y += Math.sin(a + zack) * s;
      const k = 1 - i / n;
      p.push([x, y]); ws.push(w * Math.pow(k, 0.8));
      if (tiefe < 3 && i > 1 && i < n - 1 && r() < (tiefe ? 0.2 : 0.36)) ast(x, y, a + (r() < 0.5 ? -1 : 1) * (0.45 + 0.7 * r()), lang * k * (0.45 + 0.4 * r()), w * k * 0.62, tiefe + 1);
      a += (r() - 0.5) * 0.24;
    }
    aus.push({ p, w: ws });
  };
  const dreh = r() * 6.283;
  for (let i = 0; i < arme; i++) ast(0, 0, dreh + (i + (r() - 0.5) * 0.55) / arme * 6.283, 0.62 + 0.4 * r(), breit * (0.7 + 0.5 * r()), 0);
  return aus;
}

// The great rift: reality broken like a pane of glass. An opening with a jagged rim, arms running out from its points,
// chords between the arms (the rings of a glass break), the shards between them, and fine forks.
// → { rand: [[x, y] …] (closed), linien: as risslinien, scherben: [{ p: [[x, y] …], ring: 0..1 }] }
export function glasriss(seed = 11, { arme = 11, streck = 1.5, dreh = -0.2, offen = 0.13 } = {}) {
  const r = rng(seed), linien = [], scherben = [], rand = [], A = [];
  const cd = Math.cos(dreh), sd = Math.sin(dreh), um = ([x, y]) => [x * streck * cd - y * sd, x * streck * sd + y * cd];
  const RINGE = [0, 0.1, 0.23, 0.4, 0.62, 1];
  for (let i = 0; i < arme; i++) {
    const w = (i + (r() - 0.5) * 0.5) / arme * 6.283, schlitz = Math.pow(Math.cos(w - 0.5), 2), r0 = offen * (0.55 + 0.35 * r() + 1.5 * schlitz), R = r0 + (r() < 0.45 ? 0.8 : 0.34) * (0.75 + 0.35 * r());   // the opening is a slanted slit, a few arms reach far
    let ab = 0;
    A.push({ w, r0, p: RINGE.map((k, j) => { if (j) ab += (r() - 0.5) * 0.17; const q = r0 + (R - r0) * k; return [Math.cos(w + ab) * q, Math.sin(w + ab) * q]; }) });
  }
  const zack = (a, b, n, amp) => {   // a broken line from a to b
    const p = [a], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    for (let i = 1; i < n; i++) { const t = (i + (r() - 0.5) * 0.5) / n, o = (r() - 0.5) * amp * l; p.push([a[0] + (b[0] - a[0]) * t + nx * o, a[1] + (b[1] - a[1]) * t + ny * o]); }
    p.push(b); return p;
  };
  const dazu = (p, w0, w1) => linien.push({ p: p.map(um), w: p.map((_, i) => w0 + (w1 - w0) * i / (p.length - 1)) });
  A.forEach((a, i) => {
    const b = A[(i + 1) % arme], wm = (a.w + b.w + (i === arme - 1 ? 6.283 : 0)) / 2, rm = Math.min(a.r0, b.r0) * (0.62 + 0.25 * r());
    const mitte = [Math.cos(wm) * rm, Math.sin(wm) * rm];
    rand.push(a.p[0], mitte);
    // arm: thick at the rim, out to nothing
    const p = [a.p[0]]; for (let k = 1; k < a.p.length; k++) p.push(...zack(a.p[k - 1], a.p[k], 3, 0.24).slice(1));
    const n = p.length - 1; linien.push({ p: p.map(um), w: p.map((_, j) => 0.0135 * Math.pow(1 - j / n, 0.85)) });
    // chords, thinner and rarer outwards; the shards between them
    for (let k = 1; k < 5; k++) {
      if (r() < [0, 1, 0.75, 0.4, 0.2][k]) dazu(zack(a.p[k], b.p[k], 3, 0.16), 0.0042 - 0.0007 * k, 0.0034 - 0.0007 * k);
      const innen = k === 1 ? [a.p[0], mitte, b.p[0]] : [a.p[k - 1], b.p[k - 1]];
      if (k < 3 || r() < 0.5) scherben.push({ p: [...innen, b.p[k], a.p[k]].map(um), ring: (k - 1) / 4 });
    }
    // fine forks
    for (let k = 2; k < 6; k++) for (let f = 0; f < 2; f++) if (r() < 0.75) {
      const o = a.p[k - 1], z = a.p[k], t = r(), s = [o[0] + (z[0] - o[0]) * t, o[1] + (z[1] - o[1]) * t], wi = a.w + (r() < 0.5 ? -1 : 1) * (0.5 + 0.6 * r()), l = 0.07 + 0.15 * r();
      const e = [s[0] + Math.cos(wi) * l, s[1] + Math.sin(wi) * l]; dazu(zack(s, e, 4, 0.3), 0.0045, 0);
      if (r() < 0.6) { const w2 = wi + (r() - 0.5) * 1.6; dazu(zack(e, [e[0] + Math.cos(w2) * l * 0.6, e[1] + Math.sin(w2) * l * 0.6], 3, 0.3), 0.0018, 0); }
    }
  });
  const R = rand.map(um);
  linien.push({ p: [...R, R[0]], w: Array(R.length + 1).fill(0.013) });
  return { rand: R, linien, scherben };
}

// the same lines as SVG paths (one per arm, so each keeps its own width)
export function rissSvg(seed, b, h, wahl) {
  const s = Math.min(b, h) / 2, L = risslinien(seed, { ...wahl, streck: b / h });
  const d = (l) => 'M' + l.p.map(([x, y]) => `${(b / 2 + x * s).toFixed(1)} ${(h / 2 + y * s).toFixed(1)}`).join('L');
  return ['hof', 'kern'].map((k) => L.map((l) => `<path class="${k}" d="${d(l)}" stroke-width="${Math.max(k === 'hof' ? 3 : 0.7, l.w[0] * s * (k === 'hof' ? 2.6 : 0.7)).toFixed(1)}"/>`).join('')).join('');
}
