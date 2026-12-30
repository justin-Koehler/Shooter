// Figures for cutscenes. The hero models have one stiff piece per arm and leg and a still face; here they get elbows and
// knees (bent by hand and foot targets) and a face that blinks, frowns, looks and speaks. The models themselves stay as they are.
import * as THREE from 'three';
import { alsObjekt } from './modelle.js';
import { klemm } from './szene.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _f = new THREE.Color();
// joint and end of each limb of held_funke, in the limb's own space (measured from gloves, pads and boots of the model)
const FUNKE = { arm_l: [[0.17, -0.275, 0.03], [0.104, -0.359, 0.379]], arm_r: [[-0.06, -0.325, -0.045], [0.201, -0.238, 0.187]], bein_l: [[0.085, -0.38, 0.1], [0.14, -0.77, 0.09]], bein_r: [[-0.005, -0.4, 0.07], [-0.02, -0.78, 0.03]] };

// one limb: vertices beyond the joint follow a second bone, softly over a few centimetres
class Glied {
  constructor(gruppe, [e, h], weit = 0.07) {
    this.o = gruppe; this.e = V(...e); this.h = V(...h); this.a = this.e.length(); this.b = this.h.distanceTo(this.e); this.q0 = gruppe.quaternion.clone();
    const oben = this.oben = new THREE.Bone(), unten = this.unten = new THREE.Bone(); unten.position.copy(this.e); oben.add(unten); gruppe.add(oben); gruppe.updateMatrixWorld(true);
    const achse = _a.copy(this.e).normalize().add(_b.copy(this.h).sub(this.e).normalize()).normalize().clone(), sk = new THREE.Skeleton([oben, unten]);
    for (const m of gruppe.children.filter((c) => c.isMesh)) {
      const g = m.geometry.clone(), p = g.attributes.position, ix = new Uint16Array(p.count * 4), w = new Float32Array(p.count * 4);
      for (let i = 0; i < p.count; i++) { const s = klemm(_c.fromBufferAttribute(p, i).sub(this.e).dot(achse) / weit * 0.5 + 0.5), k = s * s * (3 - 2 * s); ix[i * 4 + 1] = 1; w[i * 4] = 1 - k; w[i * 4 + 1] = k; }
      g.setAttribute('skinIndex', new THREE.BufferAttribute(ix, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4));
      const n = new THREE.SkinnedMesh(g, m.material); n.castShadow = m.castShadow; n.receiveShadow = m.receiveShadow; n.frustumCulled = false; gruppe.remove(m); gruppe.add(n); n.updateMatrixWorld(true); n.bind(sk, n.matrixWorld);
    }
    // the plane of the rest pose, for turning limbs without twisting the sleeve
    this.r0 = this._basis(this.e, _d.copy(this.h).sub(this.e), new THREE.Matrix4());
  }
  _basis(x, y, m) { const u = _a.copy(x).normalize(), n = _b.crossVectors(x, y); if (n.lengthSq() < 1e-8) n.set(0, 0, 1); n.normalize(); return m.makeBasis(u, _c.crossVectors(n, u), n); }
  ruhe() { this.o.quaternion.copy(this.q0); this.unten.quaternion.identity(); }
  // hand (foot) to ziel, elbow (knee) towards pol; both in the space of the limb's parent. k: 0 rest … 1 there
  greif(ziel, pol, k = 1) {
    if (k <= 0) return;
    const S = this.o.position, D = _d.copy(ziel).sub(S), l = klemm(D.length(), Math.abs(this.a - this.b) + 0.01, this.a + this.b - 0.004); D.normalize();
    const cosA = klemm((this.a * this.a + l * l - this.b * this.b) / (2 * this.a * l), -1, 1), P = _e.copy(pol).sub(S); P.addScaledVector(D, -P.dot(D)).normalize();
    const E = V().copy(D).multiplyScalar(cosA * this.a).addScaledVector(P, Math.sqrt(1 - cosA * cosA) * this.a), H = V().copy(D).multiplyScalar(l), U = H.sub(E);
    const m = this._basis(E, U, _m), q = _q.setFromRotationMatrix(m.multiply(_m2.copy(this.r0).transpose())).clone();
    const u0 = V().copy(this.h).sub(this.e).normalize(), u1 = U.clone().normalize().applyQuaternion(q.clone().invert()), knick = new THREE.Quaternion().setFromUnitVectors(u0, u1);
    this.o.quaternion.copy(this.q0).slerp(q, k); this.unten.quaternion.identity().slerp(knick, k);
  }
  // where the hand is now, in world space, and which way the forearm points
  hand(ziel = V()) { this.o.updateWorldMatrix(true, true); return ziel.copy(this.h).sub(this.e).applyMatrix4(this.unten.matrixWorld); }
}

// A face out of the colours of the head: brows, lips, beard, eyes. Finds nothing on another model: then it simply stays still.
class Gesicht {
  constructor(kopf, haut = 0xd99a72) {
    this.gruppen = {}; this.teile = [];
    const FARBE = { '22140f': 'brauen', b0644f: 'lippen', '2b1a14': 'bart', '3a2118': 'bart', '3f7fc0': 'iris' };
    for (const m of kopf.children) if (m.isMesh && m.geometry.attributes.color) {
      const c = m.geometry.attributes.color, p = m.geometry.attributes.position, treffer = [];
      for (let i = 0; i < c.count; i++) { const n = FARBE[_f.setRGB(c.getX(i), c.getY(i), c.getZ(i)).getHexString()]; if (n && p.getZ(i) > 0.02) treffer.push([n, i]); }
      if (!treffer.length) continue;
      m.geometry = m.geometry.clone(); const t = { c: m.geometry.attributes.color, farbe: m.geometry.attributes.color.array.slice(), p: m.geometry.attributes.position, ruhe: m.geometry.attributes.position.array.slice(), n: {} }; this.teile.push(t);
      for (const [n, i] of treffer) (t.n[n] || (t.n[n] = [])).push(i);
    }
    const mitte = (n, wenn = () => true) => { let k = 0; const s = V(); for (const t of this.teile) for (const i of t.n[n] || []) { _a.fromArray(t.ruhe, i * 3); if (wenn(_a)) { s.add(_a); k++; } } return k ? s.divideScalar(k) : null; };
    const auge = mitte('iris'); this.da = !!(auge && mitte('lippen'));
    if (!this.da) return;
    this.x0 = auge.x; this.mundY = mitte('lippen').y; this.brauY = [-1, 1].map((s) => mitte('brauen', (v) => (v.x - auge.x) * s > 0) || auge);
    // the pupils have the colour of the brows: what lies on an eye belongs to the eye
    for (const t of this.teile) { const B = t.n.brauen || [], auf = B.filter((i) => t.ruhe[i * 3 + 1] < auge.y + 0.0105); if (auf.length) { t.n.brauen = B.filter((i) => t.ruhe[i * 3 + 1] >= auge.y + 0.0105); t.n.iris = [...(t.n.iris || []), ...auf]; } }
    this.brauY = [-1, 1].map((s) => mitte('brauen', (v) => (v.x - auge.x) * s > 0) || auge);
    this.augen = [-1, 1].map((s) => mitte('iris', (v) => (v.x - auge.x) * s > 0));
    // lids: a cap over each eye that turns down; mouth: a dark hollow behind the lips
    const st = new THREE.MeshStandardMaterial({ color: new THREE.Color(haut).multiplyScalar(0.9), roughness: 0.7 }); st.defines.COMIC_GLATT = 1; st.defines.COMIC_FIGUR = 1;
    this.lider = this.augen.map((a) => { const r = 0.0205, g = new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), l = new THREE.Mesh(g, st); l.position.set(a.x, a.y, a.z - 0.0145); kopf.add(l); return l; });
    this.hoehle = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: 0x2a0d10 })); const l = mitte('lippen'); this.hoehle.position.set(l.x, l.y - 0.004, l.z - 0.012); kopf.add(this.hoehle);
    this.zeige({});
  }
  // soot on brow, cheeks and nose, k 0..1: painted into the colours of this scene's own copy of the head
  russ(k) {
    if (!this.da) return; for (const t of this.teile) { const C = t.c; if (!C) continue; const A = C.array, R = t.farbe, P = t.ruhe; for (let i = 0; i < C.count; i++) { const j = i * 3; _f.setRGB(R[j], R[j + 1], R[j + 2]); let d = 0; if (_f.getHexString() === 'd99a72') { const x = P[j] - this.x0, y = P[j + 1] - this.mundY, n = Math.sin(x * 160 + 1) * Math.sin(y * 210 + x * 90) * 0.5 + 0.5, fleck = (a, b, r) => klemm(1.25 - Math.hypot(x - a, (y - b) * 1.25) / r); d = klemm(Math.max(fleck(0.048, 0.03, 0.026), fleck(-0.04, 0.062, 0.024) * 0.9, fleck(0.012, 0.085, 0.022) * 0.8, fleck(-0.052, 0.022, 0.017) * 0.8)) * (0.45 + 0.55 * n) * 0.72 * k; } A[j] = R[j] * (1 - d) + 0.035 * d; A[j + 1] = R[j + 1] * (1 - d) + 0.03 * d; A[j + 2] = R[j + 2] * (1 - d) + 0.035 * d; } C.needsUpdate = true; }
  }
  // brauen −1 (down, stern) … 1 (up, surprised); zorn 0..1; lid 0 open … 1 shut; mund 0..1 open; laecheln −1..1; x, y: where the eyes look, −1..1
  zeige({ brauen = 0, zorn = 0, lid = 0, mund = 0, laecheln = 0, breit = 0, x = 0, y = 0 }) {
    if (!this.da) return;
    for (const t of this.teile) {
      const A = t.p.array, R = t.ruhe;
      for (const i of t.n.brauen || []) { const j = i * 3, s = R[j] > this.x0 ? 1 : 0, innen = 1 - klemm(Math.abs(R[j] - this.x0) / 0.05); A[j + 1] = R[j + 1] + brauen * 0.011 - zorn * (0.012 * innen + 0.003) + Math.max(0, brauen) * 0.004 * innen; A[j] = R[j] + (s ? -1 : 1) * 0.004 * zorn * innen; A[j + 2] = R[j + 2] + 0.003 * zorn * innen; }
      for (const i of t.n.iris || []) { const j = i * 3; A[j] = R[j] + x * 0.0055; A[j + 1] = R[j + 1] + y * 0.0045; }
      for (const n of ['lippen', 'bart']) for (const i of t.n[n] || []) {
        const j = i * 3, u = klemm((this.mundY + 0.002 - R[j + 1]) / 0.012), seite = klemm(Math.abs(R[j] - this.x0) / 0.03), vorn = n === 'lippen' ? 1 : klemm((R[j + 2] - 0.02) / 0.05) * klemm((0.16 - R[j + 1]) / 0.03);
        A[j + 1] = R[j + 1] - mund * 0.017 * u * vorn * (1 - 0.55 * seite * (n === 'lippen' ? 1 : 0)) + laecheln * 0.006 * (seite * seite - 0.25) * vorn * (n === 'lippen' ? 1 : 0.6); A[j + 2] = R[j + 2] - mund * 0.003 * u * vorn + Math.max(0, -breit) * 0.004 * vorn * (n === 'lippen' ? 1 : 0.3); A[j] = R[j] + (R[j] - this.x0) * breit * 0.16 * vorn * (n === 'lippen' ? 1 : 0.35);
      }
      t.p.needsUpdate = true;
    }
    const zu = klemm(0.16 + 0.84 * lid + 0.1 * zorn - 0.08 * Math.max(0, brauen)); for (const [i, l] of this.lider.entries()) l.rotation.set(-0.55 + zu * 1.75, 0, (i ? 1 : -1) * 0.22 * zorn);
    this.hoehle.scale.set((0.016 + 0.002 * mund) * (1 + breit * 0.2), 0.001 + 0.0095 * mund, 0.008); this.hoehle.visible = mund > 0.04;
  }
}

export class Heldfigur {
  constructor(modell, stoff, mass = FUNKE) {
    const o = this.o = alsObjekt(modell, stoff), T = this.teil = o.teil; this.ruheT = {};
    for (const n in T) this.ruheT[n] = [T[n].position.clone(), T[n].quaternion.clone()];
    this.glied = {}; for (const n in mass) if (T[n]) this.glied[n] = new Glied(T[n], mass[n]);
    this.gesicht = T.kopf ? new Gesicht(T.kopf) : null; this.waffe(false);
    o.traverse((x) => { if (x.isMesh) { x.castShadow = x.receiveShadow = true; } });
  }
  // the axe on his back: pieces of the chest that lie behind it and reach over the shoulder
  rueckenaxt(an) {
    if (!this.ax) {
      this.ax = []; for (const m of this.teil.rumpf.children) if (m.isMesh) {
        const g = m.geometry, p = g.attributes.position, ix = g.index ? g.index.array : Uint32Array.from({ length: p.count }, (_, i) => i), par = Int32Array.from({ length: p.count }, (_, i) => i), f = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }, K = new Map(), B = new Map();
        for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; if (K.has(k)) par[f(i)] = f(K.get(k)); else K.set(k, i); }
        for (let i = 0; i < ix.length; i += 3) { par[f(ix[i])] = f(ix[i + 1]); par[f(ix[i + 1])] = f(ix[i + 2]); }
        for (let i = 0; i < p.count; i++) { const r = f(i), b = B.get(r) || [-9, -9]; b[0] = Math.max(b[0], p.getY(i)); b[1] = Math.max(b[1], p.getZ(i)); B.set(r, b); }
        const rest = []; for (let i = 0; i < ix.length; i += 3) { const b = B.get(f(ix[i])); if (!(b[1] < -0.28 && b[0] > 0.59)) rest.push(ix[i], ix[i + 1], ix[i + 2]); }
        if (rest.length < ix.length) { const h = new THREE.BufferGeometry(); for (const n in g.attributes) h.setAttribute(n, g.attributes[n]); h.setIndex(rest); this.ax.push([m, g, h]); }
      }
    }
    for (const [m, g, h] of this.ax) m.geometry = an ? g : h;
  }
  waffe(an) { if (this.teil.waffe) this.teil.waffe.visible = an; }
  // back to the model's own pose; every frame starts here
  neu() { for (const n in this.ruheT) { const T = this.teil[n]; T.position.copy(this.ruheT[n][0]); T.quaternion.copy(this.ruheT[n][1]); } for (const n in this.glied) this.glied[n].ruhe(); return this; }
  dreh(n, x = 0, y = 0, z = 0) { const T = this.teil[n]; if (T) T.quaternion.multiply(_q.setFromEuler(_eu.set(x, y, z))); return this; }
  schieb(n, x, y, z) { const T = this.teil[n]; if (T) T.position.add(_a.set(x, y, z)); return this; }
  // seite 'l' | 'r'; ziel and elbow in the space of the chest (y up from the hip, z forward, x to HIS left)
  arm(seite, ziel, k = 1, pol = null) { const g = this.glied['arm_' + seite]; if (g) g.greif(_g.set(...ziel), _h.set(...(pol || [seite === 'l' ? 0.7 : -0.7, -0.2, -0.3])), k); return this; }
  // foot in the space of the whole figure, knee forward
  bein(seite, ziel, k = 1, pol = null) { const g = this.glied['bein_' + seite]; if (g) g.greif(_g.set(...ziel), _h.set(...(pol || [ziel[0], 1, 3])), k); return this; }
  hand(seite, ziel) { return this.glied['arm_' + seite].hand(ziel); }
}
const _eu = new THREE.Euler(), _g = V(), _h = V();
