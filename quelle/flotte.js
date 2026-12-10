// The invasion fleet over the sea (mission 1): many Skyhooks with Walkers hanging under the beam, escort drones around them.
// Performance: every kind is ONE InstancedMesh (body, glowing parts, blink light), so 40 ships cost the same few draw calls
// as one. The robots and the Riveter swarm are baked into the ship's geometry, they are not objects of their own.
// A ship in the game logic is only an invisible Object3D (position, rotation); zeichne() copies those into the instances.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { flach } from './modelle.js';

// A Blender model (legion.glb, front +x) as [body, glow] geometry with front -z; 'licht…' parts are the glow.
export function ausModell(modell, mass = 1) {
  const L = flach(modell), dreh = new THREE.Matrix4().makeRotationY(Math.PI / 2).scale(new THREE.Vector3(mass, mass, mass));
  const teil = (glut) => {
    const g = L.filter((t) => t.art.startsWith('licht') === glut).map((t) => {
      const n = t.geo.index ? t.geo.toNonIndexed() : t.geo.clone(); n.deleteAttribute('uv'); return n.applyMatrix4(dreh); });
    return g.length ? mergeGeometries(g) : new THREE.BufferGeometry();
  };
  return [teil(false), teil(true)];
}

const GELB = '#f2c21a', GELB_D = '#c9950f', DUNKEL = '#23262c', ROT = '#c8321e', STAHL = '#5c6068', GLUT = '#ff6a1f';

function teil(geo, hex, ort = 0, dreh = 0, gr = 0) {
  const [x, y, z] = ort || [0, 0, 0], [rx, ry, rz] = dreh || [0, 0, 0], [sx, sy, sz] = gr || [1, 1, 1];
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.deleteAttribute('uv');
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
  const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
const K = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const Ku = (r, a = 10, b = 7) => new THREE.SphereGeometry(r, a, b);
const Ri = (R, r, a = 6, b = 18) => new THREE.TorusGeometry(R, r, a, b);
const Zy = (r1, r2, h, a = 10) => new THREE.CylinderGeometry(r1, r2, h, a);

// Skyhook, front is -z (like the landing ships). Returns [body, glow].
export function skyhookGeo() {
  const k = [], g = [];
  k.push(teil(K(1.5, 0.8, 7.2), GELB), teil(K(1.53, 0.83, 0.3), ROT, [0, 0, -2.45]), teil(K(1.15, 0.55, 3.6), DUNKEL, [0, 0.6, 0.9]));
  k.push(teil(Ku(0.95), GELB, [0, -0.15, -3.75], 0, [1.05, 0.8, 1.25]), teil(Ku(0.9), DUNKEL, [0, -0.34, -3.7], 0, [1, 0.75, 1.2]));
  g.push(teil(Ri(1.0, 0.06, 4, 24), GLUT, [0, -0.13, -3.79], [Math.PI / 2, 0, 0], [1.05, 1.27, 1]));
  for (const sx of [1, -1]) for (const z of [-2.4, 2.6]) {
    k.push(teil(K(1.05, 0.3, 0.6), DUNKEL, [1.22 * sx, 0.24, z]));
    k.push(teil(Ri(1.05, 0.2), GELB, [2.78 * sx, 0.38, z], [Math.PI / 2, 0, 0]), teil(Zy(0.22, 0.22, 0.42, 8), DUNKEL, [2.78 * sx, 0.38, z]));
    g.push(teil(Ri(0.96, 0.04, 4, 24), GLUT, [2.78 * sx, 0.18, z], [Math.PI / 2, 0, 0]));
  }
  for (const s of [1, -1]) k.push(teil(K(0.1, 1.3, 1.2), GELB, [0.6 * s, 0.95, 3.25], [0.35, 0, -0.5 * s]));
  k.push(teil(K(0.5, 0.25, 6.4), DUNKEL, [0, -0.5, 0.1]));
  // five Walkers on the hooks: hard hat, round yellow torso, dark legs pulled up
  for (const z of [-2.3, -1.1, 0.1, 1.3, 2.5]) {
    k.push(teil(Zy(0.06, 0.06, 0.4, 6), STAHL, [0, -0.85, z]), teil(Zy(0.2, 0.2, 0.08, 10), GELB, [0, -1.15, z]));
    k.push(teil(Ku(0.15, 8, 5), GELB, [0, -1.12, z], 0, [1.1, 0.7, 1.1]), teil(Ku(0.3, 8, 6), GELB, [0, -1.55, z], 0, [1.05, 0.95, 0.9]));
    for (const s of [1, -1]) k.push(teil(K(0.14, 0.5, 0.16), DUNKEL, [0.15 * s, -2.0, z - 0.12], [0.6, 0, 0]), teil(K(0.16, 0.12, 0.3), GELB_D, [0.15 * s, -2.22, z - 0.3]));
    g.push(teil(K(0.17, 0.04, 0.02), GLUT, [0, -1.23, z - 0.19]));
  }
  // the Riveter swarm clinging to the beam: small dark humps with a yellow back
  for (let i = 0; i < 12; i++) {
    const z = -2.8 + (i >> 1) * 1.05, s = i % 2 ? 1 : -1;
    k.push(teil(Ku(0.17, 6, 4), GELB, [0.52 * s, -0.48, z], 0, [1, 0.6, 1.3]), teil(K(0.32, 0.05, 0.3), DUNKEL, [0.52 * s, -0.42, z]));
  }
  return [mergeGeometries(k), mergeGeometries(g)];
}

// Marker drone (escort): yellow body, one big eye, two ducted rotors. 1.2 m wide, shown at double size to read from afar.
export function drohneGeo() {
  const k = [teil(Ku(0.26, 10, 7), GELB, 0, 0, [1.25, 0.62, 0.82]), teil(Ku(0.25, 10, 7), DUNKEL, [0, -0.05, 0], 0, [1.2, 0.6, 0.78]),
    teil(K(0.06, 0.2, 0.14), GELB, [0, 0.22, 0.48], [0.3, 0, 0])];
  const g = [teil(Ku(0.08, 8, 6), GLUT, [0, 0, -0.32])];
  for (const s of [1, -1]) k.push(teil(K(0.2, 0.06, 0.1), DUNKEL, [0.28 * s, 0.05, 0]), teil(Ri(0.2, 0.035, 5, 16), GELB, [0.56 * s, 0.07, 0], [Math.PI / 2, 0, 0]));
  const s = new THREE.Matrix4().makeScale(2, 2, 2);
  return [mergeGeometries(k).applyMatrix4(s), mergeGeometries(g).applyMatrix4(s)];
}

const MAX = { skyhook: 64, drohne: 64 };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3();

export class Flotte {
  // modelle: legion.glb (skyhook_fern, spaeher); without it the procedural shapes below are used
  constructor(scene, modelle = null) {
    const M = modelle || {};
    const formen = { skyhook: M.skyhook_fern ? ausModell(M.skyhook_fern) : skyhookGeo(), drohne: M.spaeher ? ausModell(M.spaeher, 3.5) : drohneGeo() };
    const koerper = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.3 });
    const glut = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
    const mesh = (geo, stoff, n) => { const m = new THREE.InstancedMesh(geo, stoff, n); m.count = 0; m.frustumCulled = false; scene.add(m); return m; };
    this.arten = {};
    for (const [art, [k, g]] of Object.entries(formen)) this.arten[art] = [mesh(k, koerper, MAX[art]), mesh(g, glut, MAX[art])];
    // one blinking red light per ship: grows with distance so the swarm stays readable as points (fog off)
    this.licht = mesh(new THREE.SphereGeometry(0.22, 6, 4), new THREE.MeshBasicMaterial({ color: 0xff2a14, fog: false, toneMapped: false }), MAX.skyhook + MAX.drohne);
  }

  // liste: [{ art, nr, netz: { o } }]; t: time; von: {x, z} of the player or null
  zeichne(liste, t = 0, von = null) {
    const n = { skyhook: 0, drohne: 0 };
    let l = 0;
    for (const d of liste) {
      const art = d.art === 'drohne' ? 'drohne' : 'skyhook', [k, g] = this.arten[art], i = n[art];
      if (i >= MAX[art]) continue;
      const o = d.netz.o; o.updateMatrix();
      k.setMatrixAt(i, o.matrix); g.setMatrixAt(i, o.matrix); n[art]++;
      const an = Math.sin(t * 6 + d.nr) > 0.4, gr = von ? Math.min(7, Math.max(1, Math.hypot(o.position.x - von.x, o.position.z - von.z) / 140)) : 1;
      _p.copy(o.position); _p.y += art === 'drohne' ? 0.5 : 1.3;
      this.licht.setMatrixAt(l++, _m.compose(_p, _q, _s.setScalar(an ? gr : 0)));
    }
    for (const art in this.arten) for (const m of this.arten[art]) { m.count = n[art]; m.instanceMatrix.needsUpdate = true; }
    this.licht.count = l; this.licht.instanceMatrix.needsUpdate = true;
    return n;
  }
}
