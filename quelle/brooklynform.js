// Geometry kit for the Brooklyn block: collects quads with a colour and a material number per corner, one mesh per area.
import { lcg } from './zufallsfolge.js';
import * as THREE from 'three';

// material numbers (brooklynstoff.js draws them)
export const S = { ziegel: 0, stein: 1, holz: 2, lack: 3, metall: 4, glas: 5, leucht: 6, dach: 7, stoff: 8, putz: 9, gras: 10, rinde: 11, tuch: 12, beton: 13, lackholz: 16, messing: 17, brand: 32, saum: 31 };   // brand: a blind brick wall, painted by brooklynstoff.js (values 32..255 carry width and place along it); saum: the free hem of cloth, swings in the wind
const _farben = new Map(), _v = new THREE.Vector3();
export function F(hex, k = 1) {
  const key = hex + k; let c = _farben.get(key);
  if (!c) { const q = new THREE.Color(hex); _farben.set(key, c = [q.r * k, q.g * k, q.b * k]); }
  return c;
}
export { lcg };

export class Form {
  constructor() { this.p = []; this.n = []; this.c = []; this.s = []; this.i = []; this.m = new THREE.Matrix4(); this.stapel = []; }
  // run fn in a moved and turned space (turn about y)
  in(x, y, z, a, fn) {
    this.stapel.push(this.m); this.m = this.m.clone().multiply(new THREE.Matrix4().makeRotationY(a).setPosition(x, y, z));
    fn(this); this.m = this.stapel.pop();
  }
  mit(m, fn) { this.stapel.push(this.m); this.m = this.m.clone().multiply(m); fn(this); this.m = this.stapel.pop(); }
  _ecke(q, n, c, st) {
    _v.set(q[0], q[1], q[2]).applyMatrix4(this.m); this.p.push(_v.x, _v.y, _v.z);
    _v.set(n[0], n[1], n[2]).transformDirection(this.m); this.n.push(_v.x, _v.y, _v.z);
    this.c.push(c[0], c[1], c[2]); this.s.push(st); return this.s.length - 1;
  }
  // flat quad; aus: rough outward direction (turns the quad round when it faces the other way)
  quad(a, b, c, d, col, st, aus = null) {
    const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = d[0] - b[0], vy = d[1] - b[1], vz = d[2] - b[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    if (aus && nx * aus[0] + ny * aus[1] + nz * aus[2] < 0) { nx = -nx; ny = -ny; nz = -nz; const t = b; b = d; d = t; }
    if (st === S.brand) return this._brand([a, b, c, d], [nx, ny, nz], col);
    const n = [nx, ny, nz], i = this._ecke(a, n, col, st); this._ecke(b, n, col, st); this._ecke(c, n, col, st); this._ecke(d, n, col, st);
    this.i.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  // a blind wall: every corner tells how far along the wall it stands (16 steps) and how wide the wall is (2 m classes)
  _brand(P, n, col) {
    const [a, b, , d] = P, e = Math.abs(b[1] - a[1]) < Math.abs(d[1] - a[1]) ? b : d, dx = e[0] - a[0], dz = e[2] - a[2], l = Math.hypot(dx, dz), k = Math.min(13, Math.max(0, Math.round((l - 4) / 2))), i = this.s.length;
    for (const q of P) this._ecke(q, n, col, S.brand + 16 * k + Math.round(15 * Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[2] - a[2]) * dz) / (l * l || 1)))));
    this.i.push(i + 1, i + 2, i, i + 2, i + 3, i);   // both end on the first corner: the shader takes the wall's own number from it
  }
  // smooth skin over a grid of points [row][column]; aus: +1 or -1 turns it to face outward; farbe(row, column)
  haut(G, farbe, st, aus = 1, rund = false) {
    const i0 = this.s.length, n = G.length, m = G[0].length, d = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u = d(G[Math.max(0, i - 1)][j], G[Math.min(n - 1, i + 1)][j]), v = d(G[i][rund && !j ? m - 2 : Math.max(0, j - 1)], G[i][rund && j === m - 1 ? 1 : Math.min(m - 1, j + 1)]), k = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = (Math.hypot(...k) || 1) * aus; this._ecke(G[i][j], k.map((q) => q / l), farbe(i, j), st); }
    for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < m; j++) { const a = i0 + i * m + j, b = a + m; if (aus > 0) this.i.push(a, b, b + 1, a, b + 1, a + 1); else this.i.push(a, b + 1, b, a, a + 1, b + 1); }
  }
  saum(n) { for (let i = this.s.length - n; i < this.s.length; i++) this.s[i] = S.saum; }   // the last n corners hang free
  dreieck(a, b, c, col, st, aus) {   // the quad's empty second half is dropped again
    this.quad(a, b, c, c, col, st, aus); const i = this.i.splice(-6), p = (q) => [0, 1, 2].map((k) => this.p[q * 3 + k]).join(), voll = (t) => new Set(t.map(p)).size === 3; this.i.push(...[i.slice(0, 3), i.slice(3)].filter(voll).flat());
  }
  // box; ohne: string of faces to leave out (l r u o v h = -x +x -y +y +z -z); fase: painted-looking bevel on the upright and top edges
  k(x0, x1, y0, y1, z0, z1, col, st, ohne = '', fase = 0) {
    if (fase && !Form.grob) return this._fase(x0, x1, y0, y1, z0, z1, col, st, ohne, fase);
    const a = [x0, y0, z1], b = [x1, y0, z1], c = [x1, y1, z1], d = [x0, y1, z1], e = [x0, y0, z0], f = [x1, y0, z0], g = [x1, y1, z0], h = [x0, y1, z0];
    if (!ohne.includes('v')) this.quad(a, b, c, d, col, st); if (!ohne.includes('h')) this.quad(f, e, h, g, col, st);
    if (!ohne.includes('r')) this.quad(b, f, g, c, col, st); if (!ohne.includes('l')) this.quad(e, a, d, h, col, st);
    if (!ohne.includes('o')) this.quad(d, c, g, h, col, st); if (!ohne.includes('u')) this.quad(e, f, b, a, col, st);
  }
  _fase(x0, x1, y0, y1, z0, z1, col, st, ohne, w) {
    const f = Math.min(w, (x1 - x0) / 2.2, (y1 - y0) / 2.2, (z1 - z0) / 2.2), hell = [col[0] * 1.35 + 0.02, col[1] * 1.35 + 0.02, col[2] * 1.35 + 0.02];
    const X0 = x0 + f, X1 = x1 - f, Y0 = y0 + f, Y1 = y1 - f, Z0 = z0 + f, Z1 = z1 - f;
    const da = (q) => !ohne.includes(q);
    if (da('v')) this.quad([X0, Y0, z1], [X1, Y0, z1], [X1, Y1, z1], [X0, Y1, z1], col, st);
    if (da('h')) this.quad([X1, Y0, z0], [X0, Y0, z0], [X0, Y1, z0], [X1, Y1, z0], col, st);
    if (da('r')) this.quad([x1, Y0, Z1], [x1, Y0, Z0], [x1, Y1, Z0], [x1, Y1, Z1], col, st);
    if (da('l')) this.quad([x0, Y0, Z0], [x0, Y0, Z1], [x0, Y1, Z1], [x0, Y1, Z0], col, st);
    if (da('o')) this.quad([X0, y1, Z1], [X1, y1, Z1], [X1, y1, Z0], [X0, y1, Z0], col, st);
    if (da('u')) this.quad([X0, y0, Z0], [X1, y0, Z0], [X1, y0, Z1], [X0, y0, Z1], col, st);
    // the bevel's corners carry the normals of the faces they touch, so the edge is lit as a round one
    const Q = (p, n) => { const [a, b, c] = p, ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], q = p[3], vx = q[0] - b[0], vy = q[1] - b[1], vz = q[2] - b[2], m = n[0].map((e, i) => e + n[2][i]), um = (uy * vz - uz * vy) * m[0] + (uz * vx - ux * vz) * m[1] + (ux * vy - uy * vx) * m[2] < 0, o = um ? [0, 3, 2, 1] : [0, 1, 2, 3], i = this._ecke(p[o[0]], n[o[0]], hell, st); for (let k = 1; k < 4; k++) this._ecke(p[o[k]], n[o[k]], hell, st); this.i.push(i, i + 1, i + 2, i, i + 2, i + 3); };
    for (const [Y, y, o] of [[Y1, y1, 1], [Y0, y0, -1]]) { const n = [0, o, 0]; if (!da(o > 0 ? 'o' : 'u')) continue;
      for (const [q, z, Z, u] of [['v', z1, Z1, 1], ['h', z0, Z0, -1]]) if (da(q)) { const m = [0, 0, u]; Q([[X0, Y, z], [X1, Y, z], [X1, y, Z], [X0, y, Z]], [m, m, n, n]); }
      for (const [q, x, X, u] of [['r', x1, X1, 1], ['l', x0, X0, -1]]) if (da(q)) { const m = [u, 0, 0]; Q([[x, Y, Z0], [x, Y, Z1], [X, y, Z1], [X, y, Z0]], [m, m, n, n]); }
    }
    for (const [X, x, o] of [[X1, x1, 1], [X0, x0, -1]]) for (const [Z, z, u] of [[Z1, z1, 1], [Z0, z0, -1]]) {
      if (!da(o > 0 ? 'r' : 'l') && !da(u > 0 ? 'v' : 'h')) continue; const m = [0, 0, u], n = [o, 0, 0];
      Q([[X, Y0, z], [x, Y0, Z], [x, Y1, Z], [X, Y1, z]], [m, n, n, m]); if (da('o')) Q([[X, Y1, z], [x, Y1, Z], [X, y1, Z], [X, y1, Z]], [m, n, [0, 1, 0], [0, 1, 0]]);
    }
  }
  // bar with a square section between two points
  stab(a, b, d, col, st, d2 = d) {
    const t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...t) || 1; t[0] /= l; t[1] /= l; t[2] /= l;
    const h = Math.abs(t[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
    let u = [t[1] * h[2] - t[2] * h[1], t[2] * h[0] - t[0] * h[2], t[0] * h[1] - t[1] * h[0]]; const ul = Math.hypot(...u); u = u.map((q) => q / ul);
    const w = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
    const e = (p, i, j) => [0, 1, 2].map((q) => p[q] + u[q] * d / 2 * i + w[q] * d2 / 2 * j);
    for (const [i, j, k2, l2] of [[1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1], [-1, 1, 1, 1]]) this.quad(e(a, i, j), e(b, i, j), e(b, k2, l2), e(a, k2, l2), col, st, [0, 1, 2].map((q) => u[q] * (i + k2) + w[q] * (j + l2)));
  }
  // upright round body; r0 at the bottom, r1 at the top, smooth round the side
  zyl(x, z, y0, y1, r0, r1, seg, col, st, deckel = 'o') {
    if (Form.grob && seg > 5) seg = Math.min(Form.nieMehr ? seg : Infinity, Math.max(Math.max(r0, r1) < 0.2 ? 5 : 8, Math.round(seg / 2)));
    const ny = (r0 - r1) / Math.max(0.01, y1 - y0), i0 = this.s.length;
    for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), l = Math.hypot(1, ny), n = [c / l, ny / l, s / l]; this._ecke([x + c * r0, y0, z + s * r0], n, col, st); this._ecke([x + c * r1, y1, z + s * r1], n, col, st); }
    for (let i = 0; i < seg; i++) { const a = i0 + i * 2; this.i.push(a, a + 1, a + 3, a, a + 3, a + 2); }
    for (const [o, y, r, n] of [['o', y1, r1, 1], ['u', y0, r0, -1]]) if (deckel.includes(o) && r > 0.001) for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2, b = (i + 1) / seg * Math.PI * 2; this.dreieck([x, y, z], [x + Math.cos(b) * r, y, z + Math.sin(b) * r], [x + Math.cos(a) * r, y, z + Math.sin(a) * r], col, st, [0, n, 0]); }
  }
  kugel(x, y, z, r, seg, col, st, sy = 1) {
    let grob = false;
    if (Form.grob) { const g = r < 0.1 ? 4 : r < 0.35 ? 6 : Math.max(8, Math.round(seg * 0.6)); if (g <= seg || !Form.nieMehr) { seg = g; grob = true; } }   // nieMehr: coarse is never finer than what was asked for
    const ringe = grob && seg < 8 ? seg >> 1 : Math.max(4, seg >> 1), i0 = this.s.length;
    for (let j = 0; j <= ringe; j++) for (let i = 0; i <= seg; i++) { const t = j / ringe * Math.PI, a = i / seg * Math.PI * 2, n = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]; this._ecke([x + n[0] * r, y + n[1] * r * sy, z + n[2] * r], n, col, st); }
    for (let j = 0; j < ringe; j++) for (let i = 0; i < seg; i++) { const a = i0 + j * (seg + 1) + i, b = a + seg + 1; this.i.push(a, a + 1, b + 1, a, b + 1, b); }
  }
  // wall in the plane z = 0 (looking to +z) with rectangular holes [x0, x1, y0, y1]
  wand(w, y0, y1, loecher, col, st, z = 0, x = 0) {
    const ys = [...new Set([y0, y1, ...loecher.flatMap((l) => [l[2], l[3]])])].filter((q) => q >= y0 && q <= y1).sort((a, b) => a - b);
    for (let j = 0; j + 1 < ys.length; j++) {
      const m = (ys[j] + ys[j + 1]) / 2, L = loecher.filter((l) => m > l[2] && m < l[3]).sort((a, b) => a[0] - b[0]); let u = x;
      for (const l of [...L, [w, w]]) { if (l[0] > u + 1e-6) this.quad([u, ys[j], z], [l[0], ys[j], z], [l[0], ys[j + 1], z], [u, ys[j + 1], z], col, st); u = Math.max(u, l[1]); }
    }
  }
  laibung(l, t, col, st) {   // the four sides of a hole, t deep
    const [a, b, u, o] = l;
    this.quad([a, u, 0], [a, u, -t], [a, o, -t], [a, o, 0], col, st, [1, 0, 0]); this.quad([b, u, 0], [b, u, -t], [b, o, -t], [b, o, 0], col, st, [-1, 0, 0]);
    this.quad([a, o, 0], [b, o, 0], [b, o, -t], [a, o, -t], col, st, [0, -1, 0]); this.quad([a, u, 0], [b, u, 0], [b, u, -t], [a, u, -t], col, st, [0, 1, 0]);
  }
  // beam along the line: across from q0 to q1, height y0..y1
  balken(linie, i0, i1, q0, q1, y0, y1, col, st, ohne = '') {
    const e = (p, q, y) => [p.x + p.nx * q, y, p.z + p.nz * q];
    for (let i = i0; i < i1; i++) {
      const a = linie[i], b = linie[i + 1], n = [a.nx, 0, a.nz], m = [-a.nx, 0, -a.nz];
      if (!ohne.includes('r')) this.quad(e(a, q1, y0), e(b, q1, y0), e(b, q1, y1), e(a, q1, y1), col, st, n); if (!ohne.includes('l')) this.quad(e(a, q0, y0), e(b, q0, y0), e(b, q0, y1), e(a, q0, y1), col, st, m);
      if (!ohne.includes('o')) this.quad(e(a, q0, y1), e(a, q1, y1), e(b, q1, y1), e(b, q0, y1), col, st, [0, 1, 0]); if (!ohne.includes('u')) this.quad(e(a, q0, y0), e(a, q1, y0), e(b, q1, y0), e(b, q0, y0), col, st, [0, -1, 0]);
    }
  }
  geometrie() {
    const g = new THREE.BufferGeometry(), c = new Uint16Array(this.c.length), n = new Int8Array(this.n.length / 3 * 4);
    for (let i = 0; i < c.length; i++) c[i] = Math.round(Math.min(1, Math.max(0, this.c[i])) * 65535);
    for (let i = 0, j = 0; i < this.n.length; i += 3, j += 4) { n[j] = this.n[i] * 127; n[j + 1] = this.n[i + 1] * 127; n[j + 2] = this.n[i + 2] * 127; }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(c, 3, true));
    g.setAttribute('aStoff', new THREE.BufferAttribute(new Uint8Array(this.s), 1)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.i), 1));
    g.computeBoundingBox(); g.computeBoundingSphere(); return g;
  }
}
