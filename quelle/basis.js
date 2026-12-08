// Grundbausteine: Zufall mit festem Startwert, Farben, Netz-Baukasten.
import * as THREE from 'three';

export function zufall(seed) {
  let s = seed >>> 0;
  const r = () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.b = (a, b) => a + (b - a) * r();                    // Bereich
  r.i = (a, b) => Math.floor(a + (b - a + 1) * r());    // ganze Zahl a..b
  r.w = (arr) => arr[Math.floor(r() * arr.length)];     // Wahl
  r.p = (p) => r() < p;                                 // Wahrscheinlichkeit
  return r;
}

const _c = new THREE.Color();
export function farbe(hex, mul = 1) {
  _c.set(hex);
  return [_c.r * mul, _c.g * mul, _c.b * mul];
}
export const mal = (c, f) => [c[0] * f, c[1] * f, c[2] * f];

const WEISS = [1, 1, 1];
const UV0 = [0, 0, 1, 0, 1, 1, 0, 1];
const _v = new THREE.Vector3();
const _n = new THREE.Vector3();
const _m = new THREE.Matrix4();

// Sammelt Dreiecke mit Position, Normale, UV und Farbe; am Ende wird ein einziges Netz daraus.
export class Netz {
  constructor() {
    this.p = []; this.n = []; this.u = []; this.c = []; this.i = [];
    this.k = 0;
    this.m = null;
  }

  get leer() { return this.k === 0; }

  vert(x, y, z, nx, ny, nz, u, v, c) {
    if (this.m) {
      _v.set(x, y, z).applyMatrix4(this.m);
      _n.set(nx, ny, nz).transformDirection(this.m);
      x = _v.x; y = _v.y; z = _v.z; nx = _n.x; ny = _n.y; nz = _n.z;
    }
    this.p.push(x, y, z);
    this.n.push(nx, ny, nz);
    this.u.push(u, v);
    this.c.push(c[0], c[1], c[2]);
    return this.k++;
  }

  // Viereck p0..p3. Mit n (Wunschnormale) wird die Drehrichtung bei Bedarf umgedreht.
  quad(p0, p1, p2, p3, c = WEISS, uv = UV0, n = null) {
    const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
    const bx = p3[0] - p0[0], by = p3[1] - p0[1], bz = p3[2] - p0[2];
    let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    let q = [p0, p1, p2, p3], t = uv;
    if (n && nx * n[0] + ny * n[1] + nz * n[2] < 0) {
      q = [p0, p3, p2, p1];
      t = [uv[0], uv[1], uv[6], uv[7], uv[4], uv[5], uv[2], uv[3]];
      nx = -nx; ny = -ny; nz = -nz;
    }
    const a = this.vert(q[0][0], q[0][1], q[0][2], nx, ny, nz, t[0], t[1], c);
    this.vert(q[1][0], q[1][1], q[1][2], nx, ny, nz, t[2], t[3], c);
    this.vert(q[2][0], q[2][1], q[2][2], nx, ny, nz, t[4], t[5], c);
    this.vert(q[3][0], q[3][1], q[3][2], nx, ny, nz, t[6], t[7], c);
    this.i.push(a, a + 1, a + 2, a, a + 2, a + 3);
  }

  // Viereck, von beiden Seiten sichtbar.
  quad2(p0, p1, p2, p3, c, uv) {
    this.quad(p0, p1, p2, p3, c, uv);
    this.quad(p0, p3, p2, p1, c, uv ? [uv[0], uv[1], uv[6], uv[7], uv[4], uv[5], uv[2], uv[3]] : undefined);
  }

  // Achsparalleler Quader zwischen zwei Ecken. o.uv: UV-Einheiten je Meter, o.ohne: Seiten weglassen ('u' unten, 'o' oben).
  box(x0, y0, z0, x1, y1, z1, c = WEISS, o = {}) {
    if (x0 > x1) [x0, x1] = [x1, x0];
    if (y0 > y1) [y0, y1] = [y1, y0];
    if (z0 > z1) [z0, z1] = [z1, z0];
    const s = o.uv || 1, ohne = o.ohne || '';
    const U = (a, b, c2, d) => [a * s, b * s, c2 * s, b * s, c2 * s, d * s, a * s, d * s];
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], c, U(z1, y0, z0, y1), [1, 0, 0]);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], c, U(z0, y0, z1, y1), [-1, 0, 0]);
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], c, U(x0, y0, x1, y1), [0, 0, 1]);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], c, U(x1, y0, x0, y1), [0, 0, -1]);
    if (!ohne.includes('o')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], c, U(x0, z1, x1, z0), [0, 1, 0]);
    if (!ohne.includes('u')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], c, U(x0, z0, x1, z1), [0, -1, 0]);
  }

  // Beliebige Three-Geometrie dazunehmen (verschoben/gedreht über Matrix).
  add(geo, m4 = null, c = WEISS) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const P = g.attributes.position, N = g.attributes.normal, T = g.attributes.uv, C = g.attributes.color;
    const alt = this.m;
    if (m4) this.m = alt ? _m.clone().multiplyMatrices(alt, m4) : m4;
    for (let i = 0; i < P.count; i++) {
      const cc = c || [C.getX(i), C.getY(i), C.getZ(i)];
      const a = this.vert(P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i), T ? T.getX(i) : 0, T ? T.getY(i) : 0, cc);
      if (i % 3 === 2) this.i.push(a - 2, a - 1, a);
    }
    this.m = alt;
  }

  // Zylinder/Kegel, stehend: Fußpunkt (x, y, z), unten rU, oben rO.
  zyl(x, y, z, rU, rO, h, seg, c, offen = false) {
    const g = new THREE.CylinderGeometry(rO, rU, h, seg, 1, offen);
    this.add(g, new THREE.Matrix4().makeTranslation(x, y + h / 2, z), c);
    g.dispose();
  }

  // Liegender Zylinder entlang einer Achse ('x' oder 'z'), Mittelpunkt (x, y, z).
  rolle(x, y, z, r, l, seg, c, achse = 'z') {
    const g = new THREE.CylinderGeometry(r, r, l, seg);
    const m = new THREE.Matrix4();
    if (achse === 'z') m.makeRotationX(Math.PI / 2); else m.makeRotationZ(Math.PI / 2);
    m.setPosition(x, y, z);
    this.add(g, m, c);
    g.dispose();
  }

  kugel(x, y, z, r, c, sx = 1, sy = 1, sz = 1, det = 1) {
    const g = new THREE.IcosahedronGeometry(r, det);
    const m = new THREE.Matrix4().makeScale(sx, sy, sz).setPosition(x, y, z);
    this.add(g, m, c);
    g.dispose();
  }

  mit(m4, fn) {
    const alt = this.m;
    this.m = alt ? new THREE.Matrix4().multiplyMatrices(alt, m4) : m4;
    fn();
    this.m = alt;
  }

  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.u), 2));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.c), 3));
    g.setIndex(this.k > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}

// Mehrere Netze unter Namen, legt sie bei Bedarf an.
export class Netze {
  constructor() { this.n = {}; }
  hol(name) { return this.n[name] || (this.n[name] = new Netz()); }
}

export function matrix(x, y, z, ry = 0, s = 1, sy = s) {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry),
    new THREE.Vector3(s, sy, s));
}
