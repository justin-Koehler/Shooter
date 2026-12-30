// Oris Anzeige an der Figur statt im HUD (Ich-Sicht, alles Papier): Blätter im Ärmel = Magazin, Flieger am Handrücken = Shift,
// rotes Blatt zwischen den Fingern links = E. Zeigt nur Werte an, die Regeln stehen in ori.js.
import * as THREE from 'three';
import { form, papierStoff, WEISS, CREME, ROT, GOLD } from './oripapier.js';

const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); }, ab = (x, a, b) => weich((x - a) / (b - a));
const _a = new THREE.Vector3(), _s = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _c = new THREE.Color(), _w = new THREE.Color(WEISS), _r = new THREE.Color(0xe01808);

// jedes Dreieck in n² kleine teilen: mehr Knicke zum Zerknüllen, mehr Federn zum Vergolden
export function feiner(geo, n) {
  const g = new THREE.BufferGeometry(), P = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { P.push([i, j], [i + 1, j], [i, j + 1]); if (j < n - i - 1) P.push([i + 1, j], [i + 1, j + 1], [i, j + 1]); }
  for (const [name, a] of Object.entries(geo.attributes)) { const L = []; for (let d = 0; d < a.count; d += 3) for (const [i, j] of P) for (let k = 0; k < a.itemSize; k++) { const v = (e) => a.array[(d + e) * a.itemSize + k]; L.push(v(0) + ((v(1) - v(0)) * i + (v(2) - v(0)) * j) / n); } g.setAttribute(name, new THREE.Float32BufferAttribute(L, a.itemSize)); }
  g.computeBoundingSphere(); return g;
}

export class Orianzeige {
  constructor(hand, zahl) {
    this.zahl = zahl; this.t = 0; this.stand = {}; this.glanz = 0; this.shift = 1; this.e = 1; this.eStoss = 0;
    const je = Math.ceil(zahl / 2), blatt = form('blatt'), S = papierStoff({ schein: 0.2 });
    this.stapel = ['r', 'l'].map((s) => { const m = new THREE.InstancedMesh(blatt, S, je); for (let i = 0; i < je; i++) m.setColorAt(i, _c.set(i % 3 === 2 ? ROT : i % 3 ? CREME : WEISS)); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); hand[s].add(m); return m; });
    // Flieger: glatt und zerknüllt sind dieselben Ecken
    const g = this.fg = feiner(form('flieger'), 4), p = g.attributes.position; this.glatt = p.array.slice(); this.knaeuel = new Float32Array(p.array.length);
    for (let i = 0; i < p.count; i++) { const [x, y, z] = this.glatt.subarray(i * 3, i * 3 + 3), h = (k) => { const q = Math.sin(Math.round(x * 50) * 12.99 + Math.round(y * 50) * 78.23 + Math.round(z * 50) * 37.72 + k) * 43758.55; return q - Math.floor(q); }; _a.set(h(1) - 0.5 + x * 0.5, h(2) - 0.5 + y, h(3) - 0.5 + z * 0.3).normalize().multiplyScalar(0.36 + 0.2 * h(4)); this.knaeuel.set([_a.x, _a.y + 0.2, _a.z], i * 3); }
    this.fs = papierStoff({ schein: 0.2 }); this.flieger = new THREE.Mesh(g, this.fs); hand.r.add(this.flieger); this._glaette(1);
    // Blatt für E: sechs Streifen, die sich von unten nach oben rot färben
    const b = this.eg = feiner(new THREE.PlaneGeometry(1, 1, 1, 6).toNonIndexed(), 1); b.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(b.attributes.position.count * 3), 3)); this.eb = new THREE.Mesh(b, papierStoff({ schein: 0.3 })); hand.l.add(this.eb); this._faerbe(1);
    for (const m of [...this.stapel, this.flieger, this.eb]) { m.frustumCulled = false; m.castShadow = false; }
  }
  _glaette(u) { if (Math.abs(u - (this.fu ?? -1)) < 0.004 && u !== 1 || u === this.fu) return; this.fu = u; const p = this.fg.attributes.position, A = this.knaeuel, B = this.glatt, v = weich(u) * 0.86 + (u >= 1 ? 0.14 : 0); for (let i = 0; i < B.length; i++) p.array[i] = A[i] + (B[i] - A[i]) * v; p.needsUpdate = true; }
  _faerbe(u) { if (u === this.eu) return; this.eu = u; const p = this.eg.attributes.position, c = this.eg.attributes.color; for (let i = 0; i < p.count; i += 3) { const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3 + 0.5, z = Math.floor(y * 6) / 6; _c.copy(_w).lerp(_r, klemm((0.3 + 0.7 * u - z) * 6) * (u > 0)); for (let k = 0; k < 3; k++) c.setXYZ(i + k, _c.r, _c.g, _c.b); } c.needsUpdate = true; }

  // z: { mag, laden: −1 | 0..1, shift: 0..1, faltE: 0..1 }
  schritt(dt, z) {
    const t = (this.t += dt), n = z.laden < 0 ? z.mag : Math.max(z.mag, Math.round(ab(z.laden, 0.78, 1) * this.zahl)), s = klemm(z.shift), e = klemm(z.faltE);
    if (s >= 1 && this.shift < 0.96) this.glanz = 1; if (e >= 1 && this.e < 1) this.eStoss = 1; this.shift = s; this.e = e; this.glanz = Math.max(0, this.glanz - dt * 1.4); this.eStoss = Math.max(0, this.eStoss - dt * 2.5);
    this.stand = { blaetter: n, flieger: s, glanz: this.glanz, rot: e };
    this.stapel.forEach((m, k) => { const w = k ? -1 : 1, je = k ? Math.floor(n / 2) : Math.ceil(n / 2); m.count = je; m.visible = je > 0; for (let i = 0; i < je; i++) m.setMatrixAt(i, _m.compose(_a.set((-0.02 - 0.5 * i * 0.0048) * w, 0.022 + 0.86 * i * 0.0048, 0.062 + i * 0.002), _q.setFromEuler(_e.set(0.1 + i * 0.02, (i % 3 - 1) * 0.08, 0.52 * w, 'ZXY')), _s.set(0.05, 0.03, 0.1))); m.instanceMatrix.needsUpdate = true; });
    this._glaette(s); const F = this.flieger, auf = Math.sin(Math.PI * this.glanz) * this.glanz; F.position.set(-0.004, 0.044 + 0.05 * auf + (s >= 1 ? 0.003 * Math.sin(t * 2.4) : 0), -0.06); F.rotation.set(0.12 + 0.3 * auf, 0.12, 0); F.scale.setScalar(0.062 * (1 + 0.5 * auf)); F.scale.x *= 0.85;
    this.fs.color.setScalar(0.72 + 0.28 * weich(s)); this.fs.emissive.set(GOLD).multiplyScalar(1.3 * this.glanz);
    this._faerbe(e); const b = this.eb; b.position.set(0.012, 0.018 + 0.012 * this.eStoss, -0.155); b.rotation.set(-0.25 + 0.03 * Math.sin(t * 2), 0, -0.55, 'ZXY'); b.scale.set(0.058, 0.11, 1).multiplyScalar(1 + 0.35 * this.eStoss); b.material.emissive.setRGB(0.9 * this.eStoss + (e >= 1 ? 0.22 + 0.1 * Math.sin(t * 4) : 0), 0.02, 0);
  }
}
