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

// The great rift: one main fracture, a long gash with uneven rims, wide in the middle and running out at both ends.
// From its rims a few branches of very different length and strength grow and fork like roots; broken pieces hang near it.
// → { mitte, links, rechts: [[x, y] …] (same length; the rims meet at both ends), linien: as risslinien, scherben: [{ p, tiefe: 0..1 }] }
export function hauptriss(seed = 5, { von = [-0.62, 0.8], bis = [0.12, -0.6], breit = 0.33 } = {}) {
  const r = rng(seed), N = 17, mitte = [], links = [], rechts = [], linien = [], scherben = [];
  const lx = bis[0] - von[0], ly = bis[1] - von[1], L = Math.hypot(lx, ly), tx = lx / L, ty = ly / L, nx = -ty, ny = tx;
  const bogen = (r() - 0.5) * 0.12, w1 = r() * 6.283;
  for (let i = 0; i <= N; i++) {
    const t = i / N, rand = Math.pow(Math.sin(Math.PI * t), 0.75), ab = rand * (bogen + 0.035 * Math.sin(t * 9 + w1)) + (i % N ? (r() - 0.5) * 0.045 : 0);
    const x = von[0] + lx * t + nx * ab, y = von[1] + ly * t + ny * ab, 
      glocke = (m, b) => Math.exp(-Math.pow((t - m) / b, 2)), auf = 0.045 + 1.3 * glocke(0.52, 0.12) + 0.5 * glocke(0.2, 0.065) + 0.55 * glocke(0.8, 0.06),   // one great break, two smaller ones, nearly closed between them
      k = i % N ? breit * auf * (i % 2 ? 0.6 : 0.46) : 0;
    const l = k * (0.35 + 1.05 * r()), q = k * (0.35 + 1.05 * r());
    mitte.push([x, y]); links.push([x + nx * l, y + ny * l]); rechts.push([x - nx * q, y - ny * q]);
  }
  const ast = (x, y, a, lang, w, tiefe) => {
    const n = Math.max(4, Math.round(lang / 0.045)), p = [[x, y]], ws = [w], kurve = (r() - 0.5) * 0.16; let zack = 0;
    for (let i = 1; i <= n; i++) {
      zack = (r() - 0.5) * 1.1 - zack * 0.4; a += kurve + (r() - 0.5) * 0.12;
      const s = lang / n * (0.6 + 0.8 * r()), k = 1 - i / n;
      x += Math.cos(a + zack) * s; y += Math.sin(a + zack) * s; p.push([x, y]); ws.push(w * Math.pow(k, 0.9) * (0.7 + 0.6 * r()));
      if (tiefe < 2 && i > 1 && i < n - 1 && r() < 0.2) ast(x, y, a + (r() < 0.5 ? -1 : 1) * (0.5 + 0.5 * r()), lang * k * (0.35 + 0.45 * r()), w * k * 0.6, tiefe + 1);
    }
    ws[n] = 0; linien.push({ p, w: ws });
  };
  const enden = [];
  // the two ends run on, and branches leave the rims in uneven steps
  const wt = Math.atan2(ty, tx); ast(...von, wt + Math.PI, 0.5, 0.008, 0); ast(...bis, wt, 0.22, 0.006, 0);
  for (let i = 2 + Math.floor(r() * 2); i < N - 1; i += 1 + Math.floor(r() * 2.4)) {
    const seite = r() < 0.5 ? 1 : -1, q = (seite > 0 ? links : rechts)[i], stark = Math.pow(r(), 1.5);
    ast(q[0], q[1], Math.atan2(ny * seite, nx * seite) + (r() - 0.5) * 1.1, 0.16 + 0.8 * stark, 0.0022 + 0.019 * stark * stark, 0);
    enden.push({ i, seite, l: linien.at(-1) });
  }
  // like a cracked pane: thin cross cracks from one branch to the next on the same side
  for (const s of [-1, 1]) { const E = enden.filter((e) => e.seite === s); for (let k = 1; k < E.length; k++) for (const f of [0.3, 0.62]) {
    if (r() < 0.35) continue; const a = E[k - 1].l.p, b = E[k].l.p, p = a[Math.floor((a.length - 1) * f)], q = b[Math.floor((b.length - 1) * f * (0.8 + 0.4 * r()))]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.42) continue;
    const m = [(p[0] + q[0]) / 2 + (r() - 0.5) * 0.06, (p[1] + q[1]) / 2 + (r() - 0.5) * 0.06]; linien.push({ p: [p, m, q], w: [0.003, 0.0018, 0.003] });
  } }
  // break the long straight rims: twice a new point between two, pushed aside; then the bright edge in uneven, partly missing strokes
  for (let z = 0; z < 2; z++) for (const [R, stark] of [[mitte, 0], [links, 1], [rechts, 1]]) for (let i = R.length - 1; i > 0; i--) {
    const a = R[i - 1], b = R[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]) * stark * (0.2 - 0.04 * z) * (r() - 0.5) * 2 * Math.min(1, Math.sin(Math.PI * i / R.length) * 4);
    R.splice(i, 0, [(a[0] + b[0]) / 2 + nx * d + tx * d * (r() - 0.5), (a[1] + b[1]) / 2 + ny * d + ty * d * (r() - 0.5)]);
  }
  for (const R of [links, rechts]) { let kraft = 1; linien.push({ rand: 1, p: R, w: R.map((_, i) => { kraft = Math.max(0.05, Math.min(1, kraft + (r() - 0.5) * 1.3)); return (0.0006 + 0.0062 * kraft * kraft * kraft) * Math.min(1, Math.sin(Math.PI * i / (R.length - 1)) * 5 + 0.2); }) }); }
  // pieces of sky knocked out beside the rims, the near ones bigger
  for (let i = 0; i < 44; i++) {
    const k = 8 + Math.floor(r() * (N * 4 - 14)), seite = r() < 0.5 ? 1 : -1, q = (seite > 0 ? links : rechts)[k], tiefe = r(), ab = i % 3 ? 0.012 + 0.13 * r() * r() : 0.002 + 0.006 * r(), g = 0.008 + 0.03 * tiefe * tiefe, w0 = r() * 6.283, n = 3 + Math.floor(r() * 2);
    const cx = q[0] + nx * seite * ab, cy = q[1] + ny * seite * ab;
    scherben.push({ tiefe, p: Array.from({ length: n }, (_, j) => { const w = w0 + (j + (r() - 0.5) * 0.5) / n * 6.283, l = g * (0.6 + 0.8 * r()); return [cx + Math.cos(w) * l, cy + Math.sin(w) * l * 1.4]; }) });
  }
  return { mitte, links, rechts, linien, scherben };
}

// the same lines as SVG paths (one per arm, so each keeps its own width)
export function rissSvg(seed, b, h, wahl) {
  const s = Math.min(b, h) / 2, L = risslinien(seed, { ...wahl, streck: b / h });
  const d = (l) => 'M' + l.p.map(([x, y]) => `${(b / 2 + x * s).toFixed(1)} ${(h / 2 + y * s).toFixed(1)}`).join('L');
  return ['hof', 'kern'].map((k) => L.map((l) => `<path class="${k}" d="${d(l)}" stroke-width="${Math.max(k === 'hof' ? 3 : 0.7, l.w[0] * s * (k === 'hof' ? 2.6 : 0.7)).toFixed(1)}"/>`).join('')).join('');
}
