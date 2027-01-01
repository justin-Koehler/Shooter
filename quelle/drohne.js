// HELIOS pursuit drone (modelle/drohne.glb, werkzeuge/blender/fahndungsdrohne.py): painted sheet, glowing sensor, two rotors.
// setzeDrohne(model) once at load; then baueDrohne() for single drones (one by one), drohnenSchwarm(n) for many (instanced),
// jagdFigur() in a fight.
// Origin = middle of the body, nose along +z, about 1 m across. FUSS: height of the claws below the origin (parking).
import * as THREE from 'three';

export const FUSS = 0.15;
const ORANGE = new THREE.Color(1, 1, 1), ROT = new THREE.Color(1, 0.16, 0.1);   // tint of the painted orange
let TEILE = null;

export function setzeDrohne(modell) {
  if (!modell) return;
  const g = modell.teile[0], lack = new THREE.MeshStandardMaterial({ map: g.bild, roughness: 0.6, metalness: 0.05, defines: { COMIC_GEMALT: 1 } });
  const teil = (m, mat) => ({ geo: m.teile[0].geo, mat, pos: m.pos });
  TEILE = {
    rumpf: { geo: g.geo, mat: lack }, glut: teil(modell.kinder.glut, new THREE.MeshBasicMaterial({ map: modell.kinder.glut.teile[0].bild, toneMapped: false })),
    rotor_l: teil(modell.kinder.rotor_l, lack), rotor_r: teil(modell.kinder.rotor_r, lack),
  };
}

export const drohneDa = () => !!TEILE;

// One drone as an Object3D: o.angriff(true) turns the lights red, o.drehe(dt) spins the rotors (leave it out when parked).
export function baueDrohne() {
  if (!TEILE) return null;
  const o = new THREE.Group(), netz = {};
  for (const [n, t] of Object.entries(TEILE)) {
    const m = netz[n] = new THREE.Mesh(t.geo, n === 'glut' ? t.mat.clone() : t.mat);
    if (t.pos) m.position.copy(t.pos);
    m.castShadow = n !== 'glut'; o.add(m);
  }
  o.name = 'fahndungsdrohne';
  o.angriff = (ja) => netz.glut.material.color.copy(ja ? ROT : ORANGE);
  o.drehe = (dt) => { netz.rotor_l.rotation.y += dt * 38; netz.rotor_r.rotation.y -= dt * 38; };
  return o;
}

// Many drones, four draw calls: setze(i, matrix, angriff), fertig(n, time) once per frame.
export function drohnenSchwarm(max) {
  if (!TEILE) return { g: new THREE.Group(), count: 0, setze() {}, fertig(n) { this.count = n; } };   // tests in Node: no model
  const g = new THREE.Group(), netz = {}, lagen = Array.from({ length: max }, () => new THREE.Matrix4());
  for (const [n, t] of Object.entries(TEILE)) {
    const m = netz[n] = new THREE.InstancedMesh(t.geo, t.mat, max);
    m.count = 0; m.frustumCulled = false; g.add(m);
  }
  for (let i = 0; i < max; i++) netz.glut.setColorAt(i, ORANGE);
  const _m = new THREE.Matrix4(), _d = new THREE.Matrix4();
  return {
    g,
    get count() { return netz.rumpf.count; },
    set count(n) { for (const m of Object.values(netz)) m.count = n; },
    setze(i, matrix, angriff = false) { lagen[i].copy(matrix); netz.glut.setColorAt(i, angriff ? ROT : ORANGE); },
    fertig(n, t) {
      this.count = n;
      for (let i = 0; i < n; i++) {
        netz.rumpf.setMatrixAt(i, lagen[i]); netz.glut.setMatrixAt(i, lagen[i]);
        for (const [name, s] of [['rotor_l', 1], ['rotor_r', -1]]) {
          const p = TEILE[name].pos;
          netz[name].setMatrixAt(i, _m.copy(lagen[i]).multiply(_d.makeRotationY(s * (t * 38 + i)).setPosition(p)));
        }
      }
      for (const m of Object.values(netz)) m.instanceMatrix.needsUpdate = true;
      netz.glut.instanceColor.needsUpdate = true;
    },
  };
}

// A pursuit drone as a robot figure of the battle (gegner.js 'jagddrohne'): nose along +x, red while it aims and fires.
export function jagdFigur() {
  const o = new THREE.Group(), d = baueDrohne(); o.teil = {}; o.userData.eigen = true;
  if (!d) return o;   // tests in Node: no model
  d.rotation.y = Math.PI / 2; d.position.y = 0.35; d.scale.setScalar(1.5); o.add(d);   // larger than life, to be seen and hit
  d.rotation.order = 'YXZ';
  o.userData.tick = (dt, g) => {
    d.angriff(!!(g.angelegt || g.salve > 0)); if (g.starr > 0) return;
    d.drehe(dt);
    // it leans into its flight: nose down when it comes at you, banked when it circles or darts
    const s = Math.sin(g.gier), c = Math.cos(g.gier), vor = -(g.vx || 0) * s - (g.vz || 0) * c, rechts = (g.vx || 0) * c - (g.vz || 0) * s, f = Math.min(1, 8 * dt);
    d.rotation.x += (Math.max(-0.45, Math.min(0.45, vor * 0.06)) - d.rotation.x) * f;
    d.rotation.z += (Math.max(-0.7, Math.min(0.7, rechts * 0.08)) - d.rotation.z) * f;
  };
  return o;
}
