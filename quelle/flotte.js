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

// HELIOS white (Justin, 30 Dec): the same tones as the AEGIS units in aegisfigur.js; orange only as a mark, sensors red
const WEISS = '#e6e8ea', WEISS_D = '#b9c0c8', DUNKEL = '#2a2d33', MARKE = '#ff7a1f', STAHL = '#565e69', GLUT = '#f04455';
const TAUSCH = Object.entries({ f2c21a: WEISS, c9950f: WEISS_D, e8e4da: WEISS_D, c9ced4: WEISS_D, c8321e: MARKE, '14161a': '#1c1f25', '23262c': DUNKEL, '3a3f48': DUNKEL, '5c6068': STAHL, ff7a1f: GLUT, ff5a1f: GLUT, ff3b2f: GLUT, ff4a12: GLUT, ffb020: MARKE, '39d98a': GLUT })
  .map(([a, b]) => [new THREE.Color('#' + a), new THREE.Color(b)]);

// legion.glb is still yellow: the carriers, the Walkers on their hooks and the escort drones are repainted when it has loaded (once)
export function weisseFlotte(modelle) {
  const um = (m) => {
    for (const t of m.teile) { const c = t.geo.attributes.color; for (let i = 0; i < c.count; i++) { const w = TAUSCH.find(([a]) => Math.abs(a.r - c.getX(i)) + Math.abs(a.g - c.getY(i)) + Math.abs(a.b - c.getZ(i)) < 0.012); if (w) c.setXYZ(i, w[1].r, w[1].g, w[1].b); } c.needsUpdate = true; }
    for (const k in m.kinder) um(m.kinder[k]);
  };
  for (const n of ['skyhook', 'skyhook_last', 'skyhook_fern', 'spaeher']) if (modelle && modelle[n] && !modelle[n].weiss) { um(modelle[n]); modelle[n].weiss = true; }
  return modelle;
}
// Plates: white surfaces get dark joints and slightly different panels (in the space of the ship), everything dark stays as it is
export function plattenStoff() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.12 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPl, vPn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPl = position; vPn = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPl, vPn;').replace('#include <color_fragment>', `#include <color_fragment>
  { float hell = step( 0.35, min( vColor.r, min( vColor.g, vColor.b ) ) ); vec3 n = abs( normalize( vPn ) ), q = vPl * vec3( 1.05, 1.9, 0.72 ) + vec3( 0.5, 0.31, 0.2 ), w = max( fwidth( q ), 1e-4 ), f = abs( fract( q ) - 0.5 );
    vec3 l = smoothstep( 0.5 - 0.015 - w, vec3( 0.5 ) - 0.005, f ) * step( n, vec3( 0.75 ) ) * clamp( 0.16 / w, 0.0, 1.0 );
    float z = fract( sin( dot( floor( q ), vec3( 12.9, 78.2, 37.7 ) ) ) * 43758.5 );
    diffuseColor.rgb *= mix( 1.0, ( 0.86 + 0.14 * z ) * ( 0.84 + 0.16 * smoothstep( -0.6, 0.4, normalize( vPn ).y ) ), hell );
    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.045, 0.05, 0.065 ), hell * 0.85 * max( l.x, max( l.y, l.z ) ) ); }`);
  };
  m.customProgramCacheKey = () => 'platten'; return m;
}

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
  k.push(teil(K(1.5, 0.8, 7.2), WEISS), teil(K(1.53, 0.83, 0.3), MARKE, [0, 0, -2.45]), teil(K(1.15, 0.55, 3.6), DUNKEL, [0, 0.6, 0.9]));
  k.push(teil(Ku(0.95), WEISS, [0, -0.15, -3.75], 0, [1.05, 0.8, 1.25]), teil(Ku(0.9), DUNKEL, [0, -0.34, -3.7], 0, [1, 0.75, 1.2]));
  g.push(teil(Ri(1.0, 0.06, 4, 24), GLUT, [0, -0.13, -3.79], [Math.PI / 2, 0, 0], [1.05, 1.27, 1]));
  for (const sx of [1, -1]) for (const z of [-2.4, 2.6]) {
    k.push(teil(K(1.05, 0.3, 0.6), DUNKEL, [1.22 * sx, 0.24, z]));
    k.push(teil(Ri(1.05, 0.2), WEISS, [2.78 * sx, 0.38, z], [Math.PI / 2, 0, 0]), teil(Zy(0.22, 0.22, 0.42, 8), DUNKEL, [2.78 * sx, 0.38, z]));
    g.push(teil(Ri(0.96, 0.04, 4, 24), GLUT, [2.78 * sx, 0.18, z], [Math.PI / 2, 0, 0]));
  }
  for (const s of [1, -1]) k.push(teil(K(0.1, 1.3, 1.2), WEISS, [0.6 * s, 0.95, 3.25], [0.35, 0, -0.5 * s]));
  k.push(teil(K(0.5, 0.25, 6.4), DUNKEL, [0, -0.5, 0.1]));
  // five Walkers on the hooks: helmet, round white torso, dark legs pulled up
  for (const z of [-2.3, -1.1, 0.1, 1.3, 2.5]) {
    k.push(teil(Zy(0.06, 0.06, 0.4, 6), STAHL, [0, -0.85, z]), teil(Zy(0.2, 0.2, 0.08, 10), WEISS, [0, -1.15, z]));
    k.push(teil(Ku(0.15, 8, 5), WEISS, [0, -1.12, z], 0, [1.1, 0.7, 1.1]), teil(Ku(0.3, 8, 6), WEISS, [0, -1.55, z], 0, [1.05, 0.95, 0.9]));
    for (const s of [1, -1]) k.push(teil(K(0.14, 0.5, 0.16), DUNKEL, [0.15 * s, -2.0, z - 0.12], [0.6, 0, 0]), teil(K(0.16, 0.12, 0.3), WEISS_D, [0.15 * s, -2.22, z - 0.3]));
    g.push(teil(K(0.17, 0.04, 0.02), GLUT, [0, -1.23, z - 0.19]));
  }
  // the Riveter swarm clinging to the beam: small dark humps with a white back
  for (let i = 0; i < 12; i++) {
    const z = -2.8 + (i >> 1) * 1.05, s = i % 2 ? 1 : -1;
    k.push(teil(Ku(0.17, 6, 4), WEISS, [0.52 * s, -0.48, z], 0, [1, 0.6, 1.3]), teil(K(0.32, 0.05, 0.3), DUNKEL, [0.52 * s, -0.42, z]));
  }
  return [mergeGeometries(k), mergeGeometries(g)];
}

// Marker drone (escort): white body, one big eye, two ducted rotors. 1.2 m wide, shown at double size to read from afar.
export function drohneGeo() {
  const k = [teil(Ku(0.26, 10, 7), WEISS, 0, 0, [1.25, 0.62, 0.82]), teil(Ku(0.25, 10, 7), DUNKEL, [0, -0.05, 0], 0, [1.2, 0.6, 0.78]),
    teil(K(0.06, 0.2, 0.14), WEISS, [0, 0.22, 0.48], [0.3, 0, 0])];
  const g = [teil(Ku(0.08, 8, 6), GLUT, [0, 0, -0.32])];
  for (const s of [1, -1]) k.push(teil(K(0.2, 0.06, 0.1), DUNKEL, [0.28 * s, 0.05, 0]), teil(Ri(0.2, 0.035, 5, 16), WEISS, [0.56 * s, 0.07, 0], [Math.PI / 2, 0, 0]));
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
    const koerper = plattenStoff();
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
