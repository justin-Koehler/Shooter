// The posed hero of the comic page (comicstudio.js). The hero models have one stiff piece per arm and leg and a still face; here they get elbows and
// knees (bent by hand and foot targets) and a face that blinks, frowns, looks and speaks. The models themselves stay as they are.
import * as THREE from 'three';
import { alsObjekt } from './modelle.js';

const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const stoffe = {};
export function heldStoff(art) {
  if (stoffe[art]) return stoffe[art]; const w = { lack: [0.32, 0.1], panzer: [0.42, 0.15], metall: [0.3, 0.75], glas: [0.08, 0.2], gummi: [0.8, 0], stoff: [0.9, 0], matt: [0.85, 0] }[art.split('_')[0]] || [0.6, 0.05];
  if (/^(leucht|licht|glimm)/.test(art)) return (stoffe[art] = new THREE.MeshBasicMaterial({ vertexColors: true }));
  const m = stoffe[art] = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: w[0], metalness: w[1] }); m.defines.COMIC_FIGUR = 1; m.defines.COMIC_GLATT = 1; return m;
}
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _f = new THREE.Color();
// joint and end of each limb of held_funke, in the limb's own space (worked out from the pose STAND in werkzeuge/blender/helden_funke.py)
const FUNKE = { arm_l: [[0.188, -0.202, -0.059], [0.085, -0.451, 0.119]], arm_r: [[-0.125, -0.247, 0.052], [-0.129, -0.283, 0.255]], bein_l: [[0.105, -0.369, 0.133], [0.151, -0.766, 0.086]], bein_r: [[0, -0.397, 0.085], [0.008, -0.79, 0.001]] };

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

// loose pieces of a mesh: for every corner the number of its piece, plus the pieces as lists of corners, biggest first
function inseln(g) {
  const p = g.attributes.position, n = p.count, ix = g.index ? g.index.array : null, par = Int32Array.from({ length: n }, (_, i) => i), f = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }, K = new Map(), B = new Map();
  for (let i = 0; i < n; i++) { const k = `${Math.round(p.getX(i) * 2e4)},${Math.round(p.getY(i) * 2e4)},${Math.round(p.getZ(i) * 2e4)}`; if (K.has(k)) par[f(i)] = f(K.get(k)); else K.set(k, i); }
  for (let i = 0, m = ix ? ix.length : n; i < m; i += 3) { const a = ix ? ix[i] : i, b = ix ? ix[i + 1] : i + 1, c = ix ? ix[i + 2] : i + 2; par[f(a)] = f(b); par[f(b)] = f(c); }
  for (let i = 0; i < n; i++) { const r = f(i); if (!B.has(r)) B.set(r, []); B.get(r).push(i); }
  return [...B.values()].sort((a, b) => b.length - a.length);
}
// The face of held_funke: eyeballs and brows are pieces of their own, lids and mouth are bent out of the sculpted skin. All measures come from
// werkzeuge/blender/helden_funke_kopf.py (AUGEN, MUND), carried into the head's space. On another model it finds nothing and stays still.
const RE = V(0.9907, 0.1045, -0.0867), AUF = V(-0.1071, 0.9939, -0.0257), VOR = V(0.0835, 0.0347, 0.9959), AUGE = [V(-0.0445, 0.166, 0.11), V(0.027, 0.172, 0.104)], AR = 0.0191, O = V(-0.009, 0.169, 0.107);
const LINIE = [[-0.0287, -0.0714], [-0.0141, -0.0723], [0, -0.0716], [0.0151, -0.069], [0.0335, -0.059]], linie = (a) => { for (let i = 1; i < 5; i++) if (a <= LINIE[i][0] || i === 4) { const [x, y] = LINIE[i - 1], [u, v] = LINIE[i]; return y + (v - y) * klemm((a - x) / (u - x)); } };
const glatt = (x) => { x = klemm(x); return x * x * (3 - 2 * x); };
class Gesicht {
  constructor(kopf) {
    this.teile = []; this.da = false; const netze = kopf.children.filter((m) => m.isMesh && m.geometry.attributes.position.count > 400), bei = (g, I, z, r) => I.every((i) => _a.fromBufferAttribute(g.attributes.position, i).distanceTo(z) < r);
    const nimm = (m) => { m.geometry = m.geometry.clone(); const p = m.geometry.attributes.position; return { p, ruhe: p.array.slice() }; }; let haut = null, augen = null, brauen = null;
    for (const m of netze) {
      const I = inseln(m.geometry), A = AUGE.map((z) => I.find((q) => q.length > 90 && bei(m.geometry, q, z, AR * 1.25))); if (A[0] && A[1]) { augen = { ...nimm(m), A }; continue; }
      const mitte = (q) => { const s = V(); for (const i of q) s.add(_a.fromBufferAttribute(m.geometry.attributes.position, i)); return s.divideScalar(q.length).sub(O); };
      const B = [-1, 1].map((s) => I.find((q) => { if (q.length < 200) return false; const c = mitte(q), x = c.dot(RE), y = c.dot(AUF); return x * s > 0.015 && x * s < 0.055 && y > 0.008 && y < 0.04 && c.dot(VOR) > -0.03; })); if (B[0] && B[1] && !brauen) { brauen = { ...nimm(m), B }; continue; }
      if (!haut && I[0].length > 3000 && I[0].some((i) => m.geometry.attributes.position.getY(i) < 0)) haut = m;
    }
    if (!augen || !haut || !brauen) return; this.da = true; this.augen = augen; this.brauen = brauen; const h = this.haut = { ...nimm(haut), L: [] };
    // corners around the mouth: how far each follows the jaw, the corners of the mouth, the width
    for (let i = 0; i < h.p.count; i++) {
      const v = _a.fromArray(h.ruhe, i * 3).sub(O), a = v.dot(RE), b = v.dot(AUF), c = v.dot(VOR); if (c < -0.03 || b > -0.03 || b < -0.15 || Math.abs(a) > 0.075) continue;
      const u = linie(a) - b, seite = klemm(Math.abs(a - 0.002) / 0.034), k = glatt(u / 0.0016 + 0.5) * glatt((b + 0.145) / 0.03) * glatt((0.072 - Math.abs(a)) / 0.03) * glatt((c + 0.03) / 0.03) * (1 - 0.8 * seite * seite * glatt(1 - (u - 0.012) / 0.03)), nah = Math.exp(-(((b - linie(a)) / 0.013) ** 2)) * glatt((0.052 - Math.abs(a)) / 0.02) * glatt((c + 0.02) / 0.02);
      const ecke = [LINIE[0], LINIE[4]].map(([x, y]) => Math.exp(-((a - x) ** 2 + (b - y) ** 2) / 0.00022)); if (k > 0.002 || nah > 0.01 || ecke[0] + ecke[1] > 0.01) h.L.push([i, k, nah * (1 - glatt(u / 0.0016 + 0.5)), ecke[0] + ecke[1], a, nah]);
    }
    const R = this.raum = new THREE.Group(); R.quaternion.setFromRotationMatrix(_m.makeBasis(RE, AUF, VOR)); R.position.copy(O); kopf.add(R); R.updateMatrix(); const in_ = R.matrix.clone().invert();
    const st = new THREE.MeshStandardMaterial({ color: 0xc98a68, roughness: 0.6 }); st.defines.COMIC_GLATT = 1; st.defines.COMIC_FIGUR = 1; const wimper = new THREE.MeshBasicMaterial({ color: 0x24120e });
    this.lider = AUGE.map((z) => { const l = new THREE.Group(), r = AR * 1.085; l.add(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), st), new THREE.Mesh(new THREE.TorusGeometry(r, 0.0007, 5, 28, Math.PI).rotateX(Math.PI / 2), wimper)); l.position.copy(z).applyMatrix4(in_); R.add(l); return l; });
    const kugel = new THREE.SphereGeometry(1, 16, 10); this.hoehle = new THREE.Mesh(kugel, new THREE.MeshBasicMaterial({ color: 0x2a0d10 })); this.zaehne = new THREE.Mesh(kugel, new THREE.MeshStandardMaterial({ color: 0xe9dfd0, roughness: 0.5 })); R.add(this.hoehle, this.zaehne);
    this.zeige({});
  }
  // brauen −1 (down, stern) … 1 (up, surprised); zorn 0..1; lid 0 open … 1 shut; mund 0..1 open; laecheln −1..1; x, y: where the eyes look, −1..1
  zeige({ brauen = 0, zorn = 0, lid = 0, mund = 0, laecheln = 0, breit = 0, x = 0, y = 0 }) {
    if (!this.da) return;
    { const { p, ruhe, A } = this.augen; for (const s of [0, 1]) { _q.setFromAxisAngle(AUF, x * 0.34 + (s ? 0.02 : 0.08)).multiply(_q2.setFromAxisAngle(RE, -y * (y > 0 ? 0.17 : 0.3))); for (const i of A[s]) _a.fromArray(ruhe, i * 3).sub(AUGE[s]).applyQuaternion(_q).add(AUGE[s]).toArray(p.array, i * 3); } p.needsUpdate = true; }
    { const { p, ruhe, B } = this.brauen; for (const s of [0, 1]) for (const i of B[s]) { const v = _a.fromArray(ruhe, i * 3), innen = 1 - klemm((Math.abs(_b.copy(v).sub(O).dot(RE)) - 0.01) / 0.05); v.addScaledVector(AUF, brauen * 0.0075 + Math.max(0, brauen) * 0.003 * innen - zorn * (0.0085 * innen + 0.002)).addScaledVector(RE, (s ? -1 : 1) * 0.003 * zorn * innen).addScaledVector(VOR, 0.0015 * zorn * innen + 0.0008 * Math.abs(brauen)); v.toArray(p.array, i * 3); } p.needsUpdate = true; }
    { const { p, ruhe, L } = this.haut; for (const [i, k, ob, e, a, nah] of L) _a.fromArray(ruhe, i * 3).addScaledVector(AUF, -mund * 0.0145 * k + mund * 0.0022 * ob + laecheln * 0.0046 * e).addScaledVector(VOR, -mund * 0.004 * k - Math.abs(laecheln) * 0.0012 * e + Math.max(0, -breit) * 0.0035 * nah).addScaledVector(RE, a * breit * 0.15 * nah + Math.sign(a) * laecheln * 0.0022 * e).toArray(p.array, i * 3); p.needsUpdate = true; }
    const zu = klemm(lid + 0.16 * zorn - 0.1 * Math.max(0, brauen) - 0.12 * y); for (const [i, l] of this.lider.entries()) { l.rotation.set(-0.62 + zu * 1.0, 0, (i ? 1 : -1) * 0.16 * zorn); l.visible = zu > 0.02; }
    const w = 0.0165 * (1 + breit * 0.2); this.hoehle.position.set(0.0015, -0.0705 - mund * 0.0062, 0.0192 - mund * 0.0012); this.hoehle.scale.set(w, 0.0004 + 0.0068 * mund, 0.0062); this.hoehle.visible = mund > 0.06; this.zaehne.position.set(0.0015, -0.0704 - mund * 0.0012, 0.0194); this.zaehne.scale.set(w * 0.8, 0.0024 * klemm(mund * 2.5), 0.0066); this.zaehne.visible = mund > 0.2;
  }
}

export class Heldfigur {
  constructor(modell, stoff, mass = FUNKE) {
    const o = this.o = alsObjekt(modell, stoff), T = this.teil = o.teil; this.ruheT = {};
    for (const n in T) this.ruheT[n] = [T[n].position.clone(), T[n].quaternion.clone()];
    this.glied = {}; for (const n in mass) if (T[n]) this.glied[n] = new Glied(T[n], mass[n]);
    this.gesicht = T.kopf ? new Gesicht(T.kopf) : null; this.waffe(false);
    o.userData.figur = this; o.traverse((x) => { if (x.isMesh) { x.castShadow = x.receiveShadow = true; } });
  }
  // the breathing mask: he wears it on duty, not at breakfast
  maske(an) { for (const n of ['maske', 'glut_maske']) if (this.teil[n]) this.teil[n].visible = an; }
  // the axe on his back: pieces of the chest that lie behind it and reach over the shoulder
  rueckenaxt(an) {
    if (this.teil.axt) { this.teil.axt.visible = an; return; }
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
