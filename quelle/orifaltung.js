// Oris Ritual in der Heldenauswahl: ein Blatt aus 150 Dreiecken (vor der Kamera: 72) nimmt nacheinander die Gestalt von Kranich, Bogen und neuem Tier an.
// Jede Gestalt ist eine Liste von Dreiecken; zwischen zwei Gestalten klappt jedes Dreieck einzeln um, von innen nach außen, mit goldenen Falzen.
import * as THREE from 'three';
import { Blatt, FORM, WEISS, CREME, ROT, DUNKELROT, GOLD } from './oripapier.js';
import { senForm } from './orisen.js';

const klemm = (x) => Math.max(0, Math.min(1, x)), ein = (x) => { x = klemm(x); return x * x * (3 - 2 * x); }, fenster = (t, a, b, c, d) => ein((t - a) / (b - a)) * ein((d - t) / (d - c));
const v3 = (p, i) => new THREE.Vector3(p[i], p[i + 1], p[i + 2]);

// Geometrie → N Dreiecke [a, b, c, farben, schlag]; zu wenige: die größten werden an der längsten Seite geteilt
function zerlege(geo, mass, drehe = 0, N = 72) {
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

export const SEN_GROSS = 0.3, SEN_HOCH = 0.045;
// Sen selbst, ausgebreitet, so groß wie auf Oris Schulter; je weiter außen am Flügel, desto weiter der Schlag
const sen = () => { const g = senForm(), p = g.morphAttributes.position[0].array, w = new Float32Array(p.length / 3); for (let i = 0; i < w.length; i++) { w[i] = Math.max(0, Math.abs(p[i * 3]) - 0.14) * 0.3; for (let k = 0; k < 3; k++) p[i * 3 + k] = p[i * 3 + k] * SEN_GROSS + (k === 1 ? SEN_HOCH : 0); } g.setAttribute('position', g.morphAttributes.position[0]); g.setAttribute('fluegel', new THREE.BufferAttribute(w, 1)); return g; };

// nah: vor der Kamera statt auf der Bühne der Heldenauswahl
export class Faltding {
  constructor(nah = false) {
    const N = this.N = nah ? 72 : 150, teile = (g, m, d) => zerlege(g, m, d, N);
    const g = this.geo = new THREE.BufferGeometry(); this.p = new Float32Array(N * 9); this.c = new Float32Array(N * 9);
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 9), 3)); g.setAttribute('color', new THREE.BufferAttribute(this.c, 3));
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0, side: THREE.DoubleSide, flatShading: true }); m.defines.COMIC_FIGUR = 1; if (!nah) m.defines.COMIC_BUEHNE = 1; m.defines.COMIC_GLATT = 1;
    this.netz = new THREE.Mesh(g, m); this.netz.castShadow = true; this.netz.frustumCulled = false; const idx = []; for (let i = 0; i < N * 3; i += 3) idx.push(i, i + 1, i + 1, i + 2, i + 2, i);
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', g.attributes.position); lg.setIndex(idx); this.linie = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: new THREE.Color(1.5, 0.72, 0.14), transparent: true, opacity: 0, depthWrite: false })); this.linie.frustumCulled = false; this.netz.add(this.linie);
    const S = 0.2; this.form = { bogen: teile(bogen(), S), kranich: teile(sen(), 1, Math.PI), falter: teile(falter(), S, Math.PI), koi: teile(koi(), S, Math.PI), fuchs: teile(fuchs(), S * 0.95, Math.PI), flieger: teile(FORM.flieger(), 0.13), drache: teile(FORM.drachenkopf(), 0.1) };
    // jedes Dreieck der Gestalt sucht sich das nächste freie im Bogen
    const schwer = (d) => d[0].p.clone().add(d[1].p).add(d[2].p).divideScalar(3), B = this.form.bogen;
    for (const n of ['kranich', 'falter', 'koi', 'fuchs', 'flieger', 'drache']) { const frei = this.form[n].map((d) => [schwer(d), d]); this.form[n] = B.map((b) => { const s = schwer(b); let k = 0, best = 1e9; frei.forEach(([q], i) => { const e = Math.hypot(q.x * 1.6 - s.x, (q.z + q.y * 0.4) * 1.3 - s.z); if (e < best) { best = e; k = i; } }); return frei.splice(k, 1)[0][1]; }); }
    this.weite = B.map((b) => schwer(b).length() / 0.13);
  }
  // Gestalt a → b (u 0..1), schlag: Flügel, welle: Bogen biegt sich
  zeige(a, b, u, schlag = 0, welle = 0, t = 0) {
    const A = this.form[a], B = this.form[b], p = this.p, c = this.c; let i = 0;
    for (let k = 0; k < this.N; k++) {
      const s = ein(u * 1.7 - 0.7 * klemm(b === 'bogen' ? 1 - this.weite[k] : this.weite[k])), bauch = Math.sin(Math.PI * s) * 0.035;
      for (let e = 0; e < 3; e++, i += 3) { const x = A[k][e], y = B[k][e], w = x.w * (1 - s) + y.w * s; p[i] = x.p.x + (y.p.x - x.p.x) * s; p[i + 1] = x.p.y + (y.p.y - x.p.y) * s + bauch + w * schlag; p[i + 2] = x.p.z + (y.p.z - x.p.z) * s; if (welle) p[i + 1] += welle * 0.012 * Math.sin(p[i] * 22 + p[i + 2] * 14 + t * 2.6); c[i] = x.c.x + (y.c.x - x.c.x) * s; c[i + 1] = x.c.y + (y.c.y - x.c.y) * s; c[i + 2] = x.c.z + (y.c.z - x.c.z) * s; }
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.color.needsUpdate = true; this.geo.computeVertexNormals();
  }
}

const MAX = 90, TIERE = ['falter', 'koi', 'fuchs'];
export class Faltritual {
  constructor(o) {
    this.o = o; this.uhr = -2; this.lauf = 0; this.t = 0; this.R = {}; const g = this.g = new THREE.Group(); o.fig.add(g);
    this.d = new Faltding(); g.add(this.d.netz); this.d.netz.visible = false; this.ort = new THREE.Vector3(); this.alt = new THREE.Vector3();
    const kg = FORM.klinge(), ks = this.d.netz.material.clone(); this.klingen = [0, 1, 2].map(() => { const m = new THREE.Mesh(kg, ks); m.scale.setScalar(0.42); m.visible = false; g.add(m); return m; });
    const kr = FORM.kranich(), kc = kr.attributes.color; for (let i = 0; i < kc.count; i++) { const q = (kc.getX(i) + kc.getY(i) + kc.getZ(i)) / 3; kc.setXYZ(i, 0.62 * q + 0.06, 0.035 * q + 0.008, 0.022 * q + 0.008); } this.schwarm = [0, 1, 2].map(() => { const m = new THREE.Mesh(kr, ks); m.visible = false; m.castShadow = true; g.add(m); return m; });
    this.S = { p: new THREE.Vector3(0.3, 1.4, 0.3), gier: 0.75, nick: 0, roll: 0, schlag: 0, w: 1, gross: 1 }; this.senAlt = new THREE.Vector3();
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.03, 0.026, 0.004, -0.016, -0.022, 0, -0.02, 0, 0, 0.03, -0.022, 0, -0.02, -0.03, 0.012, 0.012], 3)); fg.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(18).fill(1), 3)); fg.computeVertexNormals();
    this.fetzen = new THREE.InstancedMesh(fg, ks, 16); this.fetzen.frustumCulled = false; const fc = new THREE.Color(); for (let i = 0; i < 16; i++) this.fetzen.setColorAt(i, fc.set(i % 3 ? 0xd9c7a6 : 0xb0262c)); g.add(this.fetzen);
    const pg = new THREE.BufferGeometry(); this.pp = new Float32Array(MAX * 3); this.pa = new Float32Array(MAX); this.pv = new Float32Array(MAX * 3); this.pi = 0; pg.setAttribute('position', new THREE.BufferAttribute(this.pp, 3)); pg.setAttribute('alter', new THREE.BufferAttribute(this.pa, 1));
    this.gold = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute float alter; varying float vA; void main() { vA = alter; vec4 p = modelViewMatrix * vec4( position, 1.0 ); gl_PointSize = alter > 0.0 ? ( 2.0 + 26.0 * alter ) / -p.z * 1.4 : 0.0; gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying float vA; void main() { vec2 q = abs( gl_PointCoord - 0.5 ); float d = q.x + q.y; if ( d > 0.5 || vA <= 0.0 ) discard; gl_FragColor = vec4( mix( vec3( 0.8, 0.34, 0.05 ), vec3( 1.0, 0.66, 0.2 ), 1.0 - d * 2.0 ), min( 1.0, vA * 2.0 ) * ( 1.0 - d * 1.4 ) );\n#include <colorspace_fragment>\n}' }));
    this.gold.frustumCulled = false; g.add(this.gold);
  }
  weg() { this.g.removeFromParent(); const T = this.o.T; if (T.klinge) T.klinge.scale.setScalar(1); }
  funke(p, streu, tempo) { const i = this.pi = (this.pi + 1) % MAX, r = () => Math.random() * 2 - 1; for (let k = 0; k < 3; k++) { this.pp[i * 3 + k] = p.getComponent(k) + r() * streu; this.pv[i * 3 + k] = r() * tempo + (k === 1 ? 0.1 : 0); } this.pa[i] = 0.6 + 0.4 * Math.random(); }
  _spitze(ziel) { return ziel.setFromMatrixPosition(this.o.T.spitzen_l.matrixWorld).applyMatrix4(_i.copy(this.o.fig.matrixWorld).invert()).add(_v.set(-0.005, 0.03, 0.03)); }
  // Ablauf eines Durchgangs in Sekunden: Sen schwebt über der offenen Hand; er entfaltet sich zum Blatt; Ori faltet ihn neu; Sen fliegt
  // einmal um ihn herum und landet auf der Schulter; schaut neugierig; fliegt zurück auf die Hand. Jeden zweiten Durchgang faltet Ori ein
  // anderes Tier, das davonfliegt und zu Gold zerfällt, aus dem Gold wird wieder Sen. R.sen = { p, gier, nick, roll, schlag, w }
  schritt(dt) {
    const R = this.R, o = this.o, T = o.T, d = this.d, tier = this.lauf % 2 === 1, t = (this.uhr += dt), kl3 = this.lauf % 4 === 2; this.t += dt;
    const F0 = 6, FERTIG = 11.2, LAND = 15.4, AB = kl3 ? 24.5 : 22.5, ENDE = AB + 1.8; if (t > ENDE) { this.uhr = 0; this.lauf++; }
    Object.assign(R, { kx: 0, ky: 0, ax: 0, ay: 0, froh: 0, staunt: 0, fort: true, sen: null }); if (T.klinge) T.klinge.scale.setScalar(0.001);
    // ---- Arme: links trägt, rechts liegt am Gürtel und kommt zum Falten hoch
    const sinkt = kl3 ? 0 : fenster(t, LAND - 0.3, LAND + 1.2, AB - 1.6, AB - 0.3), li = 1 - 0.8 * sinkt, re = fenster(t, F0 + 1.3, F0 + 2.3, FERTIG - 0.7, FERTIG + 0.5), knick = Math.sin(t * 5.2) * re;
    o.offen = 0.9; o.greif('l', _z.set(0.42 + 0.004 * Math.sin(t * 0.9), 1.2 + 0.008 * Math.sin(t * 1.6) - 0.02 * sinkt, 0.33), F_L, N_L, li);
    o.offen = 0.15 + 0.85 * re; o.greif('r', _z.set(-0.175, 1.075, 0.15).lerp(_s.set(0.23 + 0.035 * knick, 1.36 + 0.02 * Math.cos(t * 5.2), 0.36), re), _f.copy(F_G).lerp(F_R, re), _n.copy(N_G).lerp(N_R, re), 1); o.offen = 1;
    o.fig.updateMatrixWorld(true); const ruhe = _r.setFromMatrixPosition(T.kranich.matrixWorld).applyMatrix4(_i.copy(o.fig.matrixWorld).invert()), sitz = this._spitze(_s), m = d.netz;
    const ueber = _w.copy(sitz).add(_v.set(0.05, 0.19 + 0.014 * Math.sin(this.t * 2.3), 0.0)), wen = tier ? TIERE[(this.lauf >> 1) % 3] : 'kranich', flatter = Math.sin(this.t * 15); let glanz = 0;
    m.visible = t > F0 && t < (tier ? FERTIG + 2.5 : FERTIG + 0.25);
    if (m.visible) {
      const zur = ein((t - F0) / 1.2) * (1 - (tier ? 0 : ein((t - FERTIG + 0.9) / 0.9))); m.position.copy(ueber).lerp(_v.copy(sitz).add(_z.set(-0.03, 0.075, 0.02)), zur); m.scale.setScalar(1); const vor = fenster(t, F0 + 1.3, F0 + 2.4, FERTIG - 0.6, FERTIG); m.rotation.set(0.95 * vor, 0.7 - 0.5 * vor, 0.05 * Math.sin(this.t * 1.7));
      if (t < F0 + 2) { const u = klemm((t - F0) / 1.6); d.zeige('kranich', 'bogen', u, 0.4 * flatter * (1 - ein(u * 3)), ein((u - 0.7) * 3), this.t); glanz = Math.sin(Math.PI * u); }
      else { const u = klemm((t - F0 - 2.5) / 2.4); d.zeige('bogen', wen, u, wen === 'fuchs' ? 0 : 0.5 * flatter * ein((t - FERTIG + 0.6) / 0.6), 1 - ein(u * 3), this.t); glanz = Math.sin(Math.PI * u); }
      if (tier && t > FERTIG) {
        const u = klemm((t - FERTIG) / 2.4), a = u * 3.6, auf = ein((t - FERTIG - 1.5) / 0.9); m.position.add(_v.set(0.42 * Math.sin(a) * u, 0.62 * u * u + 0.1 * Math.abs(Math.sin(u * 9)) * (wen === 'fuchs'), 0.18 * (1 - Math.cos(a)) * u));
        _v.copy(m.position).sub(this.alt); if (_v.lengthSq() > 1e-8) m.rotation.set(-0.25, Math.atan2(_v.x, _v.z), 0.25 * Math.sin(a)); d.zeige(wen, wen, 1, (wen === 'koi' ? 0.35 : 0.9) * Math.sin(this.t * (wen === 'koi' ? 9 : 17))); m.scale.setScalar(Math.max(0.001, 1 - auf)); glanz = auf;
        if (t > FERTIG + 1.2) for (let i = 0; i < 2; i++) this.funke(m.position, 0.07 * (1.2 - auf), 0.12);
      }
      this.alt.copy(m.position); if (glanz > 0.3 && Math.random() < dt * 22) this.funke(m.position, 0.09, 0.08);
    }
    d.linie.material.opacity = 0.9 * glanz;
    // ---- Sen
    const S = this.S; S.w = 1; S.nick = S.roll = 0; S.gross = 1; S.schlag = 0.32 * flatter - 0.25; const hin = (p) => { _v.copy(p).sub(this.senAlt); if (_v.x * _v.x + _v.z * _v.z > 1e-7) S.gier += Math.atan2(Math.sin(Math.atan2(_v.z, -_v.x) - S.gier), Math.cos(Math.atan2(_v.z, -_v.x) - S.gier)) * Math.min(1, dt * 7); };
    const zu = (g) => { S.gier += Math.atan2(Math.sin(g - S.gier), Math.cos(g - S.gier)) * Math.min(1, dt * 5); };
    if (t < F0) { S.p.copy(ueber); zu(0.75 + 0.35 * Math.sin(this.t * 0.7)); S.roll = 0.3 + 0.05 * Math.sin(this.t * 1.7); S.gross = ein((F0 - t) * 6); }
    else if (t < FERTIG) S.gross = 0.001;
    else if (t < LAND) {
      if (tier) { const u = klemm((t - FERTIG - 2) / 1); S.w = 0; S.gross = Math.max(0.001, ein(u)); zu(0); if (t > FERTIG + 1.7 && t < FERTIG + 2.7) this.funke(_v.copy(ruhe).add(_z.set(0, 0.05, 0)), 0.09, 0.05); }
      else {
        const u = klemm((t - FERTIG) / (LAND - FERTIG)), e = ein(u), rH = Math.hypot(ueber.x, ueber.z), rS = Math.hypot(ruhe.x, ruhe.z), aH = Math.atan2(ueber.x, ueber.z), aS = Math.atan2(ruhe.x, ruhe.z) - 2 * Math.PI, a = aH + (aS - aH) * e, r = rH + (rS - rH) * e + 0.42 * Math.sin(Math.PI * u);
        S.p.set(Math.sin(a) * r, ueber.y + (ruhe.y - ueber.y) * ein(u * 1.6) + 0.16 * Math.sin(Math.PI * u) + 0.03 * Math.sin(u * 17), Math.cos(a) * r); hin(S.p); if (u > 0.9) zu(0); S.roll = 0.35 * Math.sin(Math.PI * u); S.schlag = 0.75 * flatter * (1 - 0.6 * ein((u - 0.85) * 7)); S.gross = ein((t - FERTIG) * 6 + 0.1); S.w = 1; if (Math.random() < dt * 14) this.funke(S.p, 0.03, 0.03);
      }
    } else if (t < AB) { S.w = 1 - ein((t - LAND) * 3); zu(0); const q = t - LAND; S.schlag = 0.6 * Math.max(0, 1 - q * 2.5) * flatter + 0.5 * fenster(q, 3.4, 3.6, 4.2, 4.5) * flatter; R.fort = false; S.gier *= 1 - Math.min(1, dt * 4); }
    else { const u = klemm((t - AB) / 1.6), e = ein(u); S.p.copy(ruhe).lerp(ueber, e); S.p.y += 0.2 * Math.sin(Math.PI * u); S.p.z += 0.12 * Math.sin(Math.PI * u); hin(S.p); if (u > 0.8) zu(0.75); S.w = ein(u * 5); S.schlag = 0.6 * flatter; }
    this.senAlt.copy(S.p); if (S.w <= 0) this.senAlt.copy(ruhe); R.sen = S;
    // ---- drei Klingen kreisen um die offene Hand
    const kl = kl3 ? fenster(t, LAND + 1, LAND + 2, AB - 1, AB - 0.3) : 0; this.klingen.forEach((b, i) => { b.visible = kl > 0.01; if (!b.visible) return; const a = this.t * 2.6 + i * 2.0944, r = 0.17 * kl; b.position.copy(sitz).add(_v.set(Math.sin(a) * r, 0.1 + 0.02 * Math.sin(this.t * 3 + i * 2), Math.cos(a) * r)); b.rotation.set(0.12 * Math.sin(a * 2), a - Math.PI / 2, 0.5); b.scale.setScalar(0.42 * kl); if (Math.random() < dt * 5) this.funke(b.position, 0.02, 0.03); });
    // Kampfpose: Klingen fliegen aus der Hand, drei Kraniche kreisen
    const ka = o.kampf || 0; if (ka > 0.01) { this.klingen.forEach((b, i) => { const f = (this.t * 0.9 + i * 0.05) % 1; b.visible = true; b.position.set(0.62 + 0.5 * f * ka, 1.62 - 0.12 * i, 0.72 + 0.35 * f); b.rotation.set(0.1, 2.2, 0.15 - 0.12 * i); b.scale.setScalar(0.5 * ka * Math.min(1, (1 - f) * 5)); }); }
    this.schwarm.forEach((b, i) => { b.visible = ka > 0.01; if (!b.visible) return; const a = -this.t * 1.1 - 0.5 - i * 0.85; b.position.set(Math.sin(a) * 0.85, 1.35 + 0.28 * i + 0.05 * Math.sin(this.t * 3 + i), Math.cos(a) * 0.6); b.rotation.set(0.15, a - Math.PI / 2, 0.35); b.scale.setScalar(0.17 * ka); });
    // Papierfetzen treiben um ihn herum
    for (let i = 0; i < this.fetzen.count; i++) { const f = i * 2.399, a = this.t * (0.16 + 0.05 * (i % 3)) + f, r = 0.62 + 0.3 * ((i * 0.618) % 1), y = (i * 0.382 + this.t * 0.035) % 1; _e.set(this.t * (0.5 + 0.1 * (i % 4)) + f, a, f + this.t * 0.4); _m.compose(_v.set(Math.sin(a) * r, 0.25 + 1.75 * y, Math.cos(a) * r * 0.8), _q.setFromEuler(_e), _z.setScalar((0.35 + 0.5 * ((i * 0.27) % 1)) * Math.sin(Math.PI * y) * klemm(1.3 - 1.4 * Math.max(0, Math.cos(a))))); this.fetzen.setMatrixAt(i, _m); } this.fetzen.instanceMatrix.needsUpdate = true;
    // ---- Blick: ruhig nach vorn, zur Hand, Sen nach, zur Schulter
    const hand = fenster(t, F0 - 0.8, F0 + 0.4, FERTIG - 0.3, FERTIG + 0.6) + (kl3 ? fenster(t, LAND + 1.2, LAND + 2, AB - 1.2, AB - 0.4) : 0), nach = fenster(t, FERTIG, FERTIG + 0.7, FERTIG + 1.7, FERTIG + 2.6), schulter = fenster(t, LAND - 0.2, LAND + 0.8, LAND + 2.4, LAND + 3.4) + fenster(t, AB - 0.7, AB - 0.1, AB + 0.5, AB + 1.3);
    R.ky = 0.42 * schulter + 0.26 * hand + (tier ? 0.3 : -0.15) * nach; R.kx = 0.1 * schulter + 0.2 * hand - 0.1 * nach; R.ay = 0.22 * schulter + 0.12 * hand; R.ax = 0.16 * hand; R.froh = 0.3 * schulter + 0.2 * nach;
    for (let i = 0; i < MAX; i++) if (this.pa[i] > 0) { this.pa[i] -= dt * 0.65; for (let k = 0; k < 3; k++) { this.pp[i * 3 + k] += this.pv[i * 3 + k] * dt; this.pv[i * 3 + k] *= 1 - dt * 0.8; } }
    this.gold.geometry.attributes.position.needsUpdate = this.gold.geometry.attributes.alter.needsUpdate = true;
    return R;
  }
}
const _i = new THREE.Matrix4(), _v = new THREE.Vector3(), _z = new THREE.Vector3(), _s = new THREE.Vector3();
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _f = new THREE.Vector3(), _n = new THREE.Vector3(), _r = new THREE.Vector3(), _w = new THREE.Vector3(), F_G = new THREE.Vector3(0.72, -0.62, 0.25), N_G = new THREE.Vector3(0.25, 0.1, -1);
const F_L = new THREE.Vector3(0.12, 0.28, 0.95), N_L = new THREE.Vector3(0.15, 1, 0.2), F_R = new THREE.Vector3(0.8, -0.1, 0.5), N_R = new THREE.Vector3(0.15, -1, 0.1);
