// Plants of the Brooklyn block: trees with grown trunks and separate crowns, shrubs, fallen leaves.
// Every leaf mass is a dark core under many small painted sprigs, coloured by height and by how far out they sit.
import * as THREE from 'three';
import { Form, S, F, lcg } from './brooklynform.js';

// five painted tones each: deepest shade, lower, middle, upper leaves, sunlit tips
const TOENE = { gruen: ['#1b5848', '#2f8050', '#4e994a', '#83bb47', '#c2d95b'], gold: ['#a8662a', '#d08a2c', '#eea52f', '#fbbd40', '#ffe27c'], rost: ['#96452a', '#c4612a', '#e8852c', '#f5a33b', '#ffd070'], busch: ['#1a5044', '#2f7a4c', '#3f8a46', '#74b046', '#bcd65a'] };
const _t = new Map(), rampe = (n) => { let t = _t.get(n); if (!t) _t.set(n, t = TOENE[n].map((q) => new THREE.Color(q))); return t; };
const _c = new THREE.Color();
const ton = (n, v) => { const T = rampe(n), q = Math.min(3.999, Math.max(0, v * 4)), i = q | 0; return _c.copy(T[i]).lerp(T[i + 1], q - i); };

export class Laub {
  constructor() { this.P = []; this.N = []; this.C = []; this.U = []; this.I = []; this.G = []; }   // G: the coarse plant of the weak levels, drawn instead of I
  ecke(p, n, c, u, v) { this.P.push(p[0], p[1], p[2]); this.N.push(n[0], n[1], n[2]); this.C.push(c.r, c.g, c.b); this.U.push(u, v); return this.P.length / 3 - 1; }
  // one leaf mass; K: middle of the whole plant (for light and shade), hoch: half its height
  ballen(x, y, z, R, flach, farbe, K, hoch, r, { karten = 60, blatt = 0.42 } = {}) {
    const A = 9, B = 6, w = r() * 6, i0 = this.P.length / 3;
    const hell = (py, u) => 0.42 + 0.3 * (py - K[1]) / hoch + 0.24 * u;
    for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const th = j / B * Math.PI, a = i / A * 6.2832, s = Math.sin(th), u = Math.cos(th), k = R * (blatt < 0.3 ? 0.66 : 0.76) * (1 + 0.13 * Math.sin(a * 2 + w) * s + 0.08 * Math.sin(th * 4 + a + w)), n = [Math.cos(a) * s, u, Math.sin(a) * s]; this.ecke([x + n[0] * k, y + u * k * flach, z + n[2] * k], n, ton(farbe, hell(y + u * k * flach, u) - 0.34), 0.004, 0.996); }
    for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = i0 + j * (A + 1) + i, e = a + A + 1; this.I.push(a, a + 1, e + 1, a, e + 1, e); }
    // coarse core: the same shape over every other corner, a third of the triangles
    const ecken = (j, i) => i0 + j * (A + 1) + i, J = [0, 2, 4, 6], Q = [0, 2, 3, 5, 6, 8, 9];
    for (let j = 1; j < J.length; j++) for (let i = 1; i < Q.length; i++) { const a = ecken(J[j - 1], Q[i - 1]), b = ecken(J[j - 1], Q[i]), c = ecken(J[j], Q[i]), d = ecken(J[j], Q[i - 1]); this.G.push(a, b, c, a, c, d); }
    const n = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Vector3(), aus = new THREE.Vector3();
    for (let i = 0; i < karten; i++) {
      const u = 1 - (i + 0.5) / karten * 1.86, a = i * 2.39996 + r() * 0.5, s = Math.sqrt(Math.max(0, 1 - u * u)); aus.set(Math.cos(a) * s, u, Math.sin(a) * s);
      const zweig = i % 5 < 2, d = R * (zweig ? 0.92 : 0.86 + 0.14 * r()), g = blatt * (0.75 + r() * 0.5);
      // shell cards lie on the mass like tiles, sprigs stick out and make the ragged outline
      if (zweig) { b.copy(aus).add(q.set((r() - 0.5) * 0.9, (r() - 0.35) * 0.7, (r() - 0.5) * 0.9)).normalize(); t.set(r() - 0.5, r() - 0.5, r() - 0.5).cross(b).normalize(); }
      else { n.copy(aus).add(q.set((r() - 0.5) * 0.8, (r() - 0.5) * 0.8, (r() - 0.5) * 0.8)).normalize(); b.set((r() - 0.5) * 1.4, 0.9 - r() * 1.3, (r() - 0.5) * 1.4).addScaledVector(n, -b.dot(n)).normalize(); t.crossVectors(b, n).normalize(); b.crossVectors(n, t); }
      const o = [x + aus.x * d, y + aus.y * d * flach, z + aus.z * d], L = q.set(o[0] - K[0], (o[1] - K[1]) + 0.3, o[2] - K[2]).normalize().lerp(aus, 0.6).normalize(), N = [L.x, L.y, L.z];
      const v = hell(o[1], u) + (r() - 0.5) * 0.16, ku = (i % 4 & 1) * 0.5, kv = (i % 4 >> 1) * 0.5, y0 = zweig ? -0.45 : -1, y1 = zweig ? 1.55 : 1, m = r() < 0.5 ? 1 : -1, e = this.P.length / 3;
      for (const [p, k] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { const h = k ? y1 : y0; this.ecke([o[0] + (t.x * p + b.x * h) * g, o[1] + (t.y * p + b.y * h) * g, o[2] + (t.z * p + b.z * h) * g], N, ton(farbe, v + (k ? 0.12 : -0.14)), ku + (p * m > 0 ? 0.5 : 0), kv + k * 0.5); }
      this.I.push(e, e + 1, e + 2, e, e + 2, e + 3);
      if (i % 2) continue;   // coarse plant: every other card, larger round its own middle
      const m4 = [0, 1, 2].map((k) => (this.P[e * 3 + k] + this.P[(e + 1) * 3 + k] + this.P[(e + 2) * 3 + k] + this.P[(e + 3) * 3 + k]) / 4), f4 = this.P.length / 3;
      for (let q = e; q < e + 4; q++) { for (let k = 0; k < 3; k++) { this.P.push(m4[k] + (this.P[q * 3 + k] - m4[k]) * GROESSER); this.N.push(this.N[q * 3 + k]); this.C.push(this.C[q * 3 + k]); } this.U.push(this.U[q * 2], this.U[q * 2 + 1]); }
      this.G.push(f4, f4 + 1, f4 + 2, f4, f4 + 2, f4 + 3);
    }
  }
  geometrie() { const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', this.P, 3], ['normal', this.N, 3], ['color', this.C, 3], ['uv', this.U, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.setIndex(this.I); g.computeBoundingSphere();
    const k = g.userData.grob = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(g.attributes)) k.setAttribute(n, a); k.setIndex(this.G); k.boundingSphere = g.boundingSphere; return g; }
}
const GROESSER = 1.35;
// the plant for a graphics level: weak levels draw the coarse one (wood has none and stays)
export const pflanzeFuer = (g, stufe) => (stufe === 'niedrig' || stufe === 'kartoffel') && g.userData.grob || g;

// grown wood: rings along a curved line, thick where it starts; wurzel: ribs that run out into roots
function ast(f, P, r0, r1, seg, wurzel = 0, saat = 0) {
  const G = [], n = P.length, t = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], k = i / (n - 1); t.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); u.set(0, 0, 1); if (Math.abs(t.z) > 0.9) u.set(1, 0, 0); u.addScaledVector(t, -u.dot(t)).normalize(); v.crossVectors(t, u);
    const R = r1 + (r0 - r1) * Math.pow(1 - k, 1.35), fuss = wurzel * Math.pow(Math.max(0, 1 - k * 3.2), 2.2), ring = [];
    for (let j = 0; j <= seg; j++) { const w = j / seg * 6.2832, q = R * (1 + 0.07 * Math.sin(w * 3 + k * 5 + saat)) + fuss * (0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.cos(w * 5 + saat), 2)); ring.push([P[i][0] + (u.x * Math.cos(w) + v.x * Math.sin(w)) * q, P[i][1] + (u.y * Math.cos(w) + v.y * Math.sin(w)) * q, P[i][2] + (u.z * Math.cos(w) + v.z * Math.sin(w)) * q]); }
    G.push(ring);
  }
  f.haut(G, (i) => F('#8a5c4c', 0.72 + 0.42 * Math.min(1, i / (n - 1) * 1.6)), S.rinde, -1, true);
}
const kurve = (p, n) => { const c = new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q))); return c.getPoints(n).map((q) => [q.x, q.y, q.z]); };

// kind 1 and 2 autumn, 3 green; returns [wood, leaves]
export function baum(art, fern = false) {   // fern: the same tree with a third of the leaves, each larger
  const VIEL = fern ? 0.3 : 1, GROSS = fern ? 1.7 : 1, SEG = fern ? 0.5 : 1;
  const r = lcg(art * 131 + 17), f = new Form(), L = new Laub(), farbe = ['gold', 'rost', 'gruen'][art - 1], H = [2.7, 3.1, 2.8][art - 1], krumm = 0.34, dick = [0.29, 0.25, 0.33][art - 1];
  const s = r() * 6, S0 = [[0, -0.05, 0], [Math.cos(s) * krumm * 0.6, H * 0.36, Math.sin(s) * krumm * 0.6], [-Math.cos(s) * krumm * 0.3, H * 0.72, -Math.sin(s) * krumm * 0.35], [Math.cos(s + 1) * krumm * 0.5, H, Math.sin(s + 1) * krumm * 0.5]], K = [0, H + 1.75, 0];
  ast(f, kurve(S0, 12), dick, dick * 0.62, 12 * SEG, 0.34, s); const gabel = S0[3], n = art === 2 ? 4 : 5, zonen = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.2832 + s + (r() - 0.5) * 0.5, l = 1.35 + r() * 0.55, h = 0.75 + (i % 2) * 0.85 + r() * 0.35, start = [gabel[0] * (0.9 - 0.1 * i / n), H - 0.18 - (i % 3) * 0.2, gabel[2] * (0.9 - 0.1 * i / n)], e = [gabel[0] + Math.cos(a) * l, H + h, gabel[2] + Math.sin(a) * l], m = [gabel[0] + Math.cos(a - 0.25) * l * 0.55, H + h * 0.3, gabel[2] + Math.sin(a - 0.25) * l * 0.55];
    ast(f, kurve([start, m, e], 7), dick * 0.55, 0.055, 8 * SEG, 0, a); const q = [e[0] + Math.cos(a + 0.9) * 0.6, e[1] + 0.45, e[2] + Math.sin(a + 0.9) * 0.6]; ast(f, kurve([m, [(m[0] + q[0]) / 2, m[1] + 0.35, (m[2] + q[2]) / 2], q], 5), 0.075, 0.03, 6 * SEG); zonen.push(e);
  }
  { const e = [gabel[0] - 0.2, H + 2.1, gabel[2] + 0.1]; ast(f, kurve([[gabel[0], H - 0.1, gabel[2]], [gabel[0] + 0.2, H + 1, gabel[2] - 0.1], e], 7), dick * 0.6, 0.06, 8 * SEG); zonen.push([e[0], e[1] + 0.35, e[2]]); }
  zonen.forEach(([x, y, z], i) => { const R = (i === n ? 1.25 : 1.0) + r() * 0.2, w = r() * 6; L.ballen(x, y + 0.25, z, R, 0.74, farbe, K, 2.1, r, { karten: Math.round(74 * VIEL), blatt: 0.4 * GROSS }); for (let j = 0; j < 3; j++) { const a = w + j * 2.1 + r() * 0.6, q = R * 0.82; L.ballen(x + Math.cos(a) * q, y + 0.1 + (j === 2 ? 0.55 : -0.15 + r() * 0.35), z + Math.sin(a) * q, R * (0.5 + r() * 0.16), 0.78, farbe, K, 2.1, r, { karten: Math.round(36 * VIEL), blatt: 0.36 * GROSS }); } });
  if (fern) return [f.geometrie(), L.geometrie()];
  // iron grate round the foot
  const E = F('#33485c'), m = 0.98; f.k(-m + 0.05, m - 0.05, 0, 0.012, -m + 0.05, m - 0.05, F('#3a2a24'), S.gras, 'u'); for (const s of [-1, 1]) { f.k(-m, m, 0, 0.05, s > 0 ? m - 0.1 : -m, s > 0 ? m : -m + 0.1, E, S.metall, 'u', 0.02); f.k(s > 0 ? m - 0.1 : -m, s > 0 ? m : -m + 0.1, 0, 0.05, -m + 0.1, m - 0.1, E, S.metall, 'u', 0.02); }
  for (let i = 0; i < 28; i++) { const a = (i + 0.5) / 28 * 6.2832, c = Math.cos(a), q = Math.sin(a), l = (m - 0.1) / Math.max(Math.abs(c), Math.abs(q)); f.stab([c * 0.5, 0.025, q * 0.5], [c * l, 0.025, q * l], 0.05, E, S.metall, 0.03); } for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, b = (i + 1) / 16 * 6.2832; f.stab([Math.cos(a) * 0.5, 0.03, Math.sin(a) * 0.5], [Math.cos(b) * 0.5, 0.03, Math.sin(b) * 0.5], 0.06, E, S.metall, 0.07); }
  return [f.geometrie(), L.geometrie()];
}

// shrubs: x, y, z on the ground; grown differently by kind: 0 round, 1 tall and loose, 2 low and wide
export function strauch(L, x, y, z, R, kind, r, f = null) {
  const h = R * [0.95, 1.35, 0.7][kind], K = [x, y + h * 0.75, z], n = [4, 5, 5][kind], w = r() * 6;
  if (f) for (let i = 0; i < 4; i++) { const a = w + i * 1.6; f.stab([x + Math.cos(a) * 0.05, y - 0.05, z + Math.sin(a) * 0.05], [x + Math.cos(a) * R * 0.55, y + h * 0.7, z + Math.sin(a) * R * 0.55], 0.035, F('#6a4638'), S.rinde); }
  L.ballen(x, y + h * 0.72, z, R * 0.78, h / R * 0.8, 'busch', K, h * 0.8, r, { karten: 64, blatt: 0.2 });
  for (let i = 0; i < n; i++) { const a = w + i / n * 6.2832 + r() * 0.7, d = R * (0.5 + r() * 0.2), q = R * (0.36 + r() * 0.2); L.ballen(x + Math.cos(a) * d, y + (kind === 1 ? h * (0.5 + r() * 0.65) : h * (0.42 + r() * 0.45)), z + Math.sin(a) * d, q, 0.85, 'busch', K, h * 0.8, r, { karten: 34, blatt: 0.17 + r() * 0.04 }); }
}

// sprigs on a 2 x 2 sheet; each leaf painted in two halves with a light vein
export function laubBild() {
  const G = 512, c = document.createElement('canvas'); c.width = c.height = G; const x = c.getContext('2d'), r = lcg(7);
  const blatt = (px, py, a, l, b, h) => { x.save(); x.translate(px, py); x.rotate(a); for (const s of [1, -1]) { const v = Math.round(h * (s > 0 ? 1 : 0.86)); x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(l * 0.18, s * b, l * 0.62, s * b * 0.95, l, 0); x.closePath(); x.fill(); } x.strokeStyle = `rgba(255,255,255,0.75)`; x.lineWidth = 2; x.beginPath(); x.moveTo(l * 0.06, 0); x.lineTo(l * 0.86, 0); x.stroke(); x.restore(); };
  for (let k = 0; k < 4; k++) {
    const ox = (k & 1) * 256 + 128, oy = (k >> 1) * 256 + 236, biegung = (r() - 0.5) * 0.5; x.save(); x.beginPath(); x.rect(ox - 126, oy - 234, 252, 252); x.clip();
    const P = (t) => [ox + Math.sin(t * biegung * 2) * 60 * t, oy - t * 150]; x.strokeStyle = 'rgb(150,140,130)'; x.lineWidth = 5; x.beginPath(); x.moveTo(ox, oy); for (let t = 0; t <= 1; t += 0.1) x.lineTo(...P(t)); x.stroke();
    const n = 5 + (k & 1); for (let i = 0; i < n; i++) for (const s of [1, -1]) { const t = (i + 0.35 + (s > 0 ? 0.25 : 0)) / n, [px, py] = P(t); blatt(px, py, -Math.PI / 2 + s * (1.05 - 0.35 * t + r() * 0.25), 96 - 26 * Math.abs(t - 0.4) + r() * 14, 27 + r() * 8, 205 + r() * 40); }
    blatt(...P(1), -Math.PI / 2 + biegung, 84, 28, 250); x.restore();
  }
  x.fillStyle = '#fff'; x.fillRect(0, 0, 8, 8);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// fallen leaves: ten outlines, slightly curled, in autumn tones
export function bodenBlaetter() {
  const r = lcg(41), arten = [];
  for (let k = 0; k < 10; k++) {
    const zacken = [0, 0, 0, 5, 5, 3, 3, 7, 0, 5][k], breit = [0.36, 0.5, 0.62, 0.8, 0.95, 0.75, 0.9, 0.8, 0.28, 0.7][k], n = zacken ? zacken * 4 : 10, p = [0, 0.02, 0], ix = [], rund = 0.4 + r() * 0.5;
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832, m = zacken ? 0.62 + 0.38 * Math.pow(Math.abs(Math.cos(a * zacken / 2)), 1.6) : 1, l = 0.12 * m * (zacken ? 0.85 + 0.15 * Math.cos(a) : 1), x = Math.cos(a) * l * (zacken ? 1 : 1 + 0.25 * Math.cos(a)), z = Math.sin(a) * l * breit * (zacken ? 1 : 1 - 0.35 * Math.cos(a)); p.push(x, 0.004 + rund * z * z * 3 + 0.7 * x * x, z); ix.push(0, 1 + (i + 1) % n, 1 + i); }
    p.push(-0.1, 0.006, -0.005, -0.19, 0.02, 0.01, -0.1, 0.006, 0.005); ix.push(n + 1, n + 2, n + 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); arten.push(g);
  }
  return arten;
}
