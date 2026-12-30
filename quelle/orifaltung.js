// Oris Ritual in der Heldenauswahl: ein Blatt aus 72 Dreiecken nimmt nacheinander die Gestalt von Kranich, Bogen und neuem Tier an.
// Jede Gestalt ist eine Liste von Dreiecken; zwischen zwei Gestalten klappt jedes Dreieck einzeln um, von innen nach außen, mit goldenen Falzen.
import * as THREE from 'three';
import { Blatt, FORM, WEISS, CREME, ROT, DUNKELROT, GOLD } from './oripapier.js';

const N = 72, klemm = (x) => Math.max(0, Math.min(1, x)), ein = (x) => { x = klemm(x); return x * x * (3 - 2 * x); }, fenster = (t, a, b, c, d) => ein((t - a) / (b - a)) * ein((d - t) / (d - c));
const v3 = (p, i) => new THREE.Vector3(p[i], p[i + 1], p[i + 2]);

// Geometrie → N Dreiecke [a, b, c, farben, schlag]; zu wenige: die größten werden an der längsten Seite geteilt
function zerlege(geo, mass, drehe = 0) {
  const P = geo.attributes.position.array, C = geo.attributes.color.array, W = geo.attributes.fluegel.array, L = [];
  for (let i = 0; i < W.length; i += 3) L.push([0, 1, 2].map((k) => ({ p: v3(P, (i + k) * 3).applyAxisAngle(OBEN, drehe).multiplyScalar(mass), c: v3(C, (i + k) * 3), w: W[i + k] * mass })));
  const fl = (d) => d[1].p.clone().sub(d[0].p).cross(d[2].p.clone().sub(d[0].p)).length(), mitte = (a, b) => ({ p: a.p.clone().lerp(b.p, 0.5), c: a.c.clone().lerp(b.c, 0.5), w: (a.w + b.w) / 2 });
  while (L.length > N) L.splice(L.map(fl).reduce((m, x, i, A) => (x < A[m] ? i : m), 0), 1);
  while (L.length < N) { const i = L.map(fl).reduce((m, x, i, A) => (x > A[m] ? i : m), 0), [d] = L.splice(i, 1); let k = 0, best = -1; for (let j = 0; j < 3; j++) { const l = d[j].p.distanceTo(d[(j + 1) % 3].p); if (l > best) { best = l; k = j; } } const a = d[k], b = d[(k + 1) % 3], c = d[(k + 2) % 3], m = mitte(a, b); L.push([a, m, c], [m, b, c]); }
  return L;
}
const OBEN = new THREE.Vector3(0, 1, 0);
const bogen = () => { const b = new Blatt(), n = 6, s = 0.5, P = (i, j) => [(i / n - 0.5) * 2 * s, 0, (j / n - 0.5) * 2 * s]; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const f = (i + j) % 2 ? WEISS : 0xefe4cc, A = P(i, j), B = P(i + 1, j), C = P(i + 1, j + 1), D = P(i, j + 1); if ((i + j) % 2) b.drei(A, B, C, f).drei(A, C, D, f); else b.drei(A, B, D, f).drei(B, C, D, f); } return b.fertig(); };
const falter = () => new Blatt()   // Schmetterling, blickt nach −z
  .paar([0, 0, -0.1], [0.42, 0.05, -0.46], [0.56, 0.05, -0.16], WEISS, [0, 0.8, 1.1]).paar([0, 0, -0.1], [0.56, 0.05, -0.16], [0.4, 0.04, 0.06], ROT, [0, 1.1, 0.8]).paar([0, 0, -0.1], [0.4, 0.04, 0.06], [0, 0, 0.08], WEISS, [0, 0.8, 0])
  .paar([0, 0, 0.02], [0.4, 0.04, 0.12], [0.34, 0.03, 0.42], ROT, [0, 0.8, 0.8]).paar([0, 0, 0.02], [0.34, 0.03, 0.42], [0.13, 0.01, 0.5], CREME, [0, 0.8, 0.3]).paar([0, 0, 0.02], [0.13, 0.01, 0.5], [0, 0, 0.16], ROT, [0, 0.3, 0])
  .paar([0, 0.03, -0.22], [0.035, 0, -0.05], [0, 0.02, 0.24], DUNKELROT).paar([0, 0.03, -0.2], [0.012, 0.03, -0.2], [0.12, 0.13, -0.42], GOLD).fertig();
const koi = () => new Blatt()      // Fisch, schwimmt nach −z; schlag = Schwanz
  .paar([0, 0.02, -0.55], [0.13, 0.03, -0.22], [0, 0.15, -0.15], WEISS).paar([0, 0.02, -0.55], [0, -0.12, -0.2], [0.13, 0.03, -0.22], CREME).paar([0, 0.15, -0.15], [0.13, 0.03, -0.22], [0.09, 0.02, 0.18], ROT).paar([0, 0.15, -0.15], [0.09, 0.02, 0.18], [0, 0.09, 0.2], WEISS)
  .paar([0, -0.12, -0.2], [0.09, 0.02, 0.18], [0.13, 0.03, -0.22], CREME).paar([0, -0.12, -0.2], [0, -0.06, 0.2], [0.09, 0.02, 0.18], WEISS).paar([0, 0.09, 0.2], [0.09, 0.02, 0.18], [0, 0.02, 0.38], ROT, [0, 0, 0.3]).paar([0, -0.06, 0.2], [0, 0.02, 0.38], [0.09, 0.02, 0.18], CREME, [0, 0.3, 0])
  .paar([0, 0.02, 0.34], [0.03, 0.2, 0.68], [0, 0.03, 0.54], ROT, [0.2, 1, 0.6]).paar([0, 0.02, 0.34], [0, 0.03, 0.54], [0.03, -0.14, 0.7], WEISS, [0.2, 0.6, 1]).paar([0.11, 0, -0.18], [0.36, -0.03, 0.04], [0.1, -0.01, 0.0], ROT, [0, 0.4, 0]).paar([0, 0.14, -0.14], [0.004, 0.28, 0.1], [0, 0.09, 0.16], DUNKELROT).fertig();
const fuchs = () => { const b = new Blatt(), setze = (g, x, y, z, m = 1) => { const p = g.attributes.position.array, c = g.attributes.color.array; for (let i = 0; i < p.length; i += 3) { b.p.push(p[i] * m + x, p[i + 1] * m + y, p[i + 2] * m + z); b.c.push(c[i], c[i + 1], c[i + 2]); } for (let i = 0; i < p.length / 3; i++) b.w.push(0); };
  setze(FORM.fuchsleib(), 0, 0, 0); setze(FORM.fuchskopf(), 0, 0.56, -0.34, 1.15); setze(FORM.fuchsschwanz(), 0, 0.46, 0.28, 1.1); for (const [x, z] of [[-0.08, -0.2], [0.08, -0.2], [-0.08, 0.26], [0.08, 0.26]]) setze(FORM.fuchsbein(), x, 0.4, z); return b.fertig(); };

class Faltding {
  constructor() {
    const g = this.geo = new THREE.BufferGeometry(); this.p = new Float32Array(N * 9); this.c = new Float32Array(N * 9);
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 9), 3)); g.setAttribute('color', new THREE.BufferAttribute(this.c, 3));
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0, side: THREE.DoubleSide, flatShading: true }); m.defines.COMIC_FIGUR = 1; m.defines.COMIC_BUEHNE = 1; m.defines.COMIC_GLATT = 1;
    this.netz = new THREE.Mesh(g, m); this.netz.castShadow = true; this.netz.frustumCulled = false; const idx = []; for (let i = 0; i < N * 3; i += 3) idx.push(i, i + 1, i + 1, i + 2, i + 2, i);
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', g.attributes.position); lg.setIndex(idx); this.linie = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: new THREE.Color(1.5, 0.72, 0.14), transparent: true, opacity: 0, depthWrite: false })); this.linie.frustumCulled = false; this.netz.add(this.linie);
    const S = 0.2; this.form = { bogen: zerlege(bogen(), S), kranich: zerlege(FORM.kranich(), S * 1.05, Math.PI), falter: zerlege(falter(), S, Math.PI), koi: zerlege(koi(), S, Math.PI), fuchs: zerlege(fuchs(), S * 0.95, Math.PI) };
    for (const d of this.form.kranich) for (const e of d) { const h = (e.c.x + e.c.y + e.c.z) / 3; e.c.set(0.62 * h + 0.06, 0.035 * h + 0.008, 0.022 * h + 0.008); }   // der Kranich ist rot
    // jedes Dreieck der Gestalt sucht sich das nächste freie im Bogen
    const schwer = (d) => d[0].p.clone().add(d[1].p).add(d[2].p).divideScalar(3), B = this.form.bogen;
    for (const n of ['kranich', 'falter', 'koi', 'fuchs']) { const frei = this.form[n].map((d) => [schwer(d), d]); this.form[n] = B.map((b) => { const s = schwer(b); let k = 0, best = 1e9; frei.forEach(([q], i) => { const e = Math.hypot(q.x * 1.6 - s.x, (q.z + q.y * 0.4) * 1.3 - s.z); if (e < best) { best = e; k = i; } }); return frei.splice(k, 1)[0][1]; }); }
    this.weite = B.map((b) => schwer(b).length() / 0.13);
  }
  // Gestalt a → b (u 0..1), schlag: Flügel, welle: Bogen biegt sich
  zeige(a, b, u, schlag = 0, welle = 0, t = 0) {
    const A = this.form[a], B = this.form[b], p = this.p, c = this.c; let i = 0;
    for (let k = 0; k < N; k++) {
      const s = ein(u * 1.7 - 0.7 * klemm(b === 'bogen' ? 1 - this.weite[k] : this.weite[k])), bauch = Math.sin(Math.PI * s) * 0.035;
      for (let e = 0; e < 3; e++, i += 3) { const x = A[k][e], y = B[k][e], w = x.w * (1 - s) + y.w * s; p[i] = x.p.x + (y.p.x - x.p.x) * s; p[i + 1] = x.p.y + (y.p.y - x.p.y) * s + bauch + w * schlag; p[i + 2] = x.p.z + (y.p.z - x.p.z) * s; if (welle) p[i + 1] += welle * 0.012 * Math.sin(p[i] * 22 + p[i + 2] * 14 + t * 2.6); c[i] = x.c.x + (y.c.x - x.c.x) * s; c[i + 1] = x.c.y + (y.c.y - x.c.y) * s; c[i + 2] = x.c.z + (y.c.z - x.c.z) * s; }
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.color.needsUpdate = true; this.geo.computeVertexNormals();
  }
}

const MAX = 90, TIERE = ['falter', 'koi', 'fuchs'];
export class Faltritual {
  constructor(o) {
    this.o = o; this.uhr = -3.5; this.lauf = 0; this.t = 0; this.R = {}; const g = this.g = new THREE.Group(); o.fig.add(g);
    this.d = new Faltding(); g.add(this.d.netz); this.d.netz.visible = false; this.ort = new THREE.Vector3(); this.alt = new THREE.Vector3();
    const kg = FORM.klinge(), ks = this.d.netz.material.clone(); this.klingen = [0, 1, 2].map(() => { const m = new THREE.Mesh(kg, ks); m.scale.setScalar(0.42); m.visible = false; g.add(m); return m; });
    const pg = new THREE.BufferGeometry(); this.pp = new Float32Array(MAX * 3); this.pa = new Float32Array(MAX); this.pv = new Float32Array(MAX * 3); this.pi = 0; pg.setAttribute('position', new THREE.BufferAttribute(this.pp, 3)); pg.setAttribute('alter', new THREE.BufferAttribute(this.pa, 1));
    this.gold = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute float alter; varying float vA; void main() { vA = alter; vec4 p = modelViewMatrix * vec4( position, 1.0 ); gl_PointSize = alter > 0.0 ? ( 2.0 + 26.0 * alter ) / -p.z * 1.4 : 0.0; gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying float vA; void main() { vec2 q = abs( gl_PointCoord - 0.5 ); float d = q.x + q.y; if ( d > 0.5 || vA <= 0.0 ) discard; gl_FragColor = vec4( mix( vec3( 0.8, 0.34, 0.05 ), vec3( 1.0, 0.66, 0.2 ), 1.0 - d * 2.0 ), min( 1.0, vA * 2.0 ) * ( 1.0 - d * 1.4 ) );\n#include <colorspace_fragment>\n}' }));
    this.gold.frustumCulled = false; g.add(this.gold);
  }
  weg() { this.g.removeFromParent(); const T = this.o.T; T.kranich.scale.setScalar(1); if (T.klinge) T.klinge.scale.setScalar(1); }
  funke(p, streu, tempo) { const i = this.pi = (this.pi + 1) % MAX, r = () => Math.random() * 2 - 1; for (let k = 0; k < 3; k++) { this.pp[i * 3 + k] = p.getComponent(k) + r() * streu; this.pv[i * 3 + k] = r() * tempo + (k === 1 ? 0.1 : 0); } this.pa[i] = 0.6 + 0.4 * Math.random(); }
  _spitze(ziel) { return ziel.setFromMatrixPosition(this.o.T.spitzen_l.matrixWorld).applyMatrix4(_i.copy(this.o.fig.matrixWorld).invert()).add(_v.set(-0.005, 0.03, 0.03)); }
  schritt(dt) {
    const R = this.R, o = this.o, T = o.T, d = this.d, t = (this.uhr += dt), k3 = this.lauf % 2 === 1, ende = k3 ? 15.2 : 11.4; this.t += dt;
    Object.assign(R, { kx: 0, ky: 0, ax: 0, ay: 0, froh: 0, staunt: 0, fort: t > 1.05 && t < ende - 0.9 }); T.kranich.scale.setScalar(R.fort ? 0.001 : 1); if (T.klinge) T.klinge.scale.setScalar(1);
    if (t > ende + 7) { this.uhr = 0; this.lauf++; }
    // ---- Arme
    const li = fenster(t, 0, 1.35, ende - 1.9, ende - 0.5), re = fenster(t, 3.0, 3.9, 6.0, 7.0), knick = Math.sin(t * 5.2) * re;
    if (li > 0) o.greif('l', _z.set(0.31, 1.3 + 0.006 * Math.sin(t * 1.6), 0.27), F_L, N_L, li);
    if (re > 0) { o.greif('r', _z.set(-0.06 + 0.035 * knick, 1.39 + 0.02 * Math.cos(t * 5.2), 0.33), F_R, N_R, re); if (T.klinge) T.klinge.scale.setScalar(Math.max(0.001, 1 - ein(re * 2))); }
    if (li > 0.02) o.fig.updateMatrixWorld(true);
    // ---- das Blatt
    const ruhe = o.lage.kranich, sitz = this._spitze(_s), m = d.netz, schlag = Math.sin(this.t * 21), wen = TIERE[this.lauf % 3], weg = klemm((t - 7.5) / 2.3), auf = ein((t - 8.9) / 1); m.visible = R.fort && t < 9.95; let glanz = 0;
    if (m.visible) {
      this.alt.copy(m.position); m.scale.setScalar(1);
      if (t < 2.5) { const u = ein((t - 1.05) / 1.35); m.position.copy(ruhe).lerp(sitz, u); m.position.y += 0.2 * Math.sin(Math.PI * u) + 0.02; m.position.x += 0.1 * Math.sin(Math.PI * u); m.rotation.set(-0.5 * Math.sin(Math.PI * u), 0.2 + 0.5 * u, 0.3 * Math.sin(Math.PI * u)); d.zeige('kranich', 'kranich', 0, 0.8 * schlag * (1 - 0.7 * ein((u - 0.8) * 5))); }
      else if (t < 7.5) {
        m.position.copy(sitz); m.position.y += 0.035 * ein((t - 3) / 0.8) - 0.0; const wippt = 0.05 * Math.sin(this.t * 1.7); m.rotation.set(0.95 * fenster(t, 3, 3.9, 5.2, 6.4) + 0.3 * ein(t - 6), 0.7 - 0.5 * fenster(t, 3, 3.9, 5.2, 6.4), wippt);
        if (t < 4.5) { const u = klemm((t - 3) / 1.3); d.zeige('kranich', 'bogen', u, 0.1 * schlag * (1 - ein(u * 3)), ein((u - 0.7) * 3), this.t); glanz = Math.sin(Math.PI * u); }
        else { const u = klemm((t - 4.8) / 1.7); d.zeige('bogen', wen, u, wen === 'fuchs' ? 0 : 0.5 * schlag * ein((t - 6.6) / 0.8), 1 - ein(u * 3), this.t); glanz = Math.sin(Math.PI * u); }
      } else {
        const u = weg, a = u * 3.6; m.position.copy(sitz); m.position.y += 0.035; m.position.add(_v.set(0.42 * Math.sin(a) * u, 0.62 * u * u + 0.1 * Math.abs(Math.sin(u * 9)) * (wen === 'fuchs'), 0.3 * (1 - Math.cos(a)) * u * 0.6));
        const v = _v.copy(m.position).sub(this.alt); if (v.lengthSq() > 1e-8) m.rotation.set(-0.25, Math.atan2(v.x, v.z), 0.25 * Math.sin(a)); d.zeige(wen, wen, 1, (wen === 'koi' ? 0.35 : 0.9) * Math.sin(this.t * (wen === 'koi' ? 9 : 17))); m.scale.setScalar(Math.max(0.001, 1 - auf)); glanz = auf;
        if (t > 8.5) for (let i = 0; i < 2; i++) this.funke(m.position, 0.07 * (1.2 - auf), 0.12);
      }
      if (glanz > 0.3 && Math.random() < dt * 22) this.funke(m.position, 0.09, 0.08);
      R.ax = 0.16 * fenster(t, 2, 2.8, 7.4, 8.4) - 0.1 * fenster(t, 8, 8.6, 9.6, 10.2);
    }
    d.linie.material.opacity = 0.9 * glanz;
    // ---- drei Klingen kreisen um die offene Hand
    const kl = k3 ? fenster(t, 9.9, 10.7, 12.9, 13.5) : 0; this.klingen.forEach((b, i) => { b.visible = kl > 0.01; if (!b.visible) return; const a = this.t * 2.6 + i * 2.0944, r = 0.17 * kl; b.position.copy(sitz).add(_v.set(Math.sin(a) * r, 0.1 + 0.02 * Math.sin(this.t * 3 + i * 2), Math.cos(a) * r)); b.rotation.set(0.12 * Math.sin(a * 2), a - Math.PI / 2, 0.5); b.scale.setScalar(0.42 * kl); if (Math.random() < dt * 5) this.funke(b.position, 0.02, 0.03); });
    // der Kranich kehrt als Goldstaub zurück
    if (t > ende - 1.5 && t < ende - 0.7) this.funke(_v.copy(ruhe).add(_z.set(0, 0.05, 0)), 0.09, 0.05);
    if (t > ende - 0.9 && t < ende) T.kranich.scale.setScalar(Math.max(0.001, ein((t - ende + 0.9) / 0.8)));
    // ---- Blick: zur Schulter, zur Hand, dem Tier nach
    const schulter = fenster(t, 0.1, 0.8, 1.2, 1.9) + fenster(t, ende - 1.6, ende - 1, ende + 0.3, ende + 1.2), hand = fenster(t, 1.3, 2.3, 7.6, 8.6) + (k3 ? fenster(t, 9.7, 10.4, 13, 13.8) : 0), nach = fenster(t, 7.7, 8.5, 9.6, 10.4);
    R.ky = 0.5 * schulter + 0.24 * hand + 0.3 * nach; R.kx = 0.16 * schulter + 0.3 * hand - 0.16 * nach; R.ay = 0.2 * schulter + 0.1 * hand; R.froh = 0.35 * nach + 0.25 * fenster(t, 6.4, 7, 8, 9); R.staunt = 0;
    for (let i = 0; i < MAX; i++) if (this.pa[i] > 0) { this.pa[i] -= dt * 0.65; for (let k = 0; k < 3; k++) { this.pp[i * 3 + k] += this.pv[i * 3 + k] * dt; this.pv[i * 3 + k] *= 1 - dt * 0.8; } }
    this.gold.geometry.attributes.position.needsUpdate = this.gold.geometry.attributes.alter.needsUpdate = true;
    return R;
  }
}
const _i = new THREE.Matrix4(), _v = new THREE.Vector3(), _z = new THREE.Vector3(), _s = new THREE.Vector3();
const F_L = new THREE.Vector3(-0.7, 0.3, 0.6), N_L = new THREE.Vector3(0.15, 1, 0.2), F_R = new THREE.Vector3(0.8, -0.1, 0.5), N_R = new THREE.Vector3(0.15, -1, 0.1);
