// Far residents on the two low levels (Justin, 31.12.: performance): the whole figure is one coarse mesh and therefore
// one draw call, not one per body part. Arms and legs still swing: the vertex shader turns them by the angles the posed
// figure has, per instance. Near by the parts are drawn as before. The crowd (volk.js) shares one mesh per look
// (Fernfiguren), somebody placed on their own (bank, precinct, shops …) switches by themselves (fernAllein).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// from this many metres on; vertices closer together than raster metres become one
export const FERNFIGUR = { niedrig: { ab: 14, raster: 0.065 }, kartoffel: { ab: 10, raster: 0.09 } };
const GLIEDER = ['arm_l', 'arm_r', 'bein_l', 'bein_r'];   // = the order of the angles in 'schwung'

// vertex clustering: one vertex per cell and colour, triangles that shrink to a line go
// fein: above this height (the head) next to nothing is merged
export function vergroebere(geo, raster, fein = Infinity) {
  const p = geo.attributes.position, c = geo.attributes.color, t = geo.attributes.toene, I = geo.index;
  const zelle = new Map(), neu = new Int32Array(p.count), wahl = [], summe = [];
  for (let i = 0; i < p.count; i++) {
    const r = p.getY(i) > fein ? 0.004 : raster, k = `${r},${Math.round(p.getX(i) / r)},${Math.round(p.getY(i) / r)},${Math.round(p.getZ(i) / r)},${c ? `${Math.round(c.getX(i) * 4)},${Math.round(c.getY(i) * 4)},${Math.round(c.getZ(i) * 4)}` : ''},${t && t.getX(i) > 0 ? 1 : 0}`;
    let j = zelle.get(k); if (j === undefined) { zelle.set(k, (j = wahl.length)); wahl.push(i); summe.push([0, 0, 0, 0]); }
    const s = summe[j]; s[0] += p.getX(i); s[1] += p.getY(i); s[2] += p.getZ(i); s[3]++; neu[i] = j;
  }
  const index = [], da = new Set(), n = I ? I.count : p.count;
  for (let i = 0; i + 2 < n; i += 3) {
    const [a, b, d] = [0, 1, 2].map((k) => neu[I ? I.getX(i + k) : i + k]); if (a === b || b === d || a === d) continue;
    const k = [a, b, d].sort((x, y) => x - y).join(); if (da.has(k)) continue; da.add(k); index.push(a, b, d);
  }
  const g = new THREE.BufferGeometry();
  for (const name in geo.attributes) {
    const q = geo.attributes[name], s = q.itemSize, f = new Float32Array(wahl.length * s);
    for (let j = 0; j < wahl.length; j++) for (let k = 0; k < s; k++) f[j * s + k] = name === 'position' ? summe[j][k] / summe[j][3] : q.getComponent(wahl[j], k);
    g.setAttribute(name, new THREE.BufferAttribute(f, s));
  }
  g.setIndex(index);
  return g;
}

// the standing figure in one piece, in the space of its model (innen.teil); 'glied': pivot and limb number.
// stoff: the body material, only its meshes count (no painted head, nothing held in the hand)
const GROB = new WeakMap();
export function ferngeometrie(innen, raster, stoff) {
  const T = innen.teil, teile = [], andere = new Set([T.kopf, ...GLIEDER.map((n) => T[n])]);
  const dreh = [T.rumpf, ...GLIEDER.map((n) => T[n])].map((o) => o && [o, o.quaternion.clone()]).filter(Boolean);
  for (const [o] of dreh) o.quaternion.identity();   // the pose comes back from the angles (elbows stay as they are)
  innen.updateMatrixWorld(true);
  const zurueck = innen.matrixWorld.clone().invert();
  const dazu = (knoten, nr, wurzel = knoten) => {
    if (!knoten) return;
    const pivot = new THREE.Vector3().setFromMatrixPosition(zurueck.clone().multiply(wurzel.matrixWorld));
    for (const o of knoten.children) {
      if (andere.has(o)) continue;
      if (!o.isMesh) { dazu(o, nr, wurzel); continue; }
      if (o.material !== stoff) continue;
      let grob = GROB.get(o.geometry); if (!grob || grob.userData.raster !== raster) { GROB.set(o.geometry, (grob = vergroebere(o.geometry, raster))); grob.userData.raster = raster; }
      const g = grob.clone().applyMatrix4(zurueck.clone().multiply(o.matrixWorld));
      const a = new Float32Array(g.attributes.position.count * 4);
      for (let i = 0; i < a.length; i += 4) a.set([pivot.x, pivot.y, pivot.z, nr], i);
      g.setAttribute('glied', new THREE.BufferAttribute(a, 4));
      teile.push(g);
    }
  };
  dazu(T.rumpf, 0); GLIEDER.forEach((n, i) => dazu(T[n], i + 1));
  // a head of its own (fein): the old vertex-coloured one, before or after the painted head has arrived
  if (T.kopf) { andere.delete(T.kopf); dazu(T.kopf.userData.fern || T.kopf, 0); }
  for (const [o, q] of dreh) o.quaternion.copy(q);
  innen.updateMatrixWorld(true);
  return mergeGeometries(teile);
}

// the body material plus the swinging limbs (rotation x, then around it z, like the Euler angles of the nodes)
const GLIED = `#include <begin_vertex>
if (glied.w > 0.5) {
  int n = int(glied.w + 0.5) - 1;
  float a = schwung[n], b = n == 0 ? abstand.x : n == 1 ? abstand.y : 0.0;
  vec3 q = transformed - glied.xyz;
  q.xy = mat2(cos(b), sin(b), -sin(b), cos(b)) * q.xy;
  q.yz = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.yz;
  transformed = glied.xyz + q;
}`;
let _stoff = null;
function fernStoff(k) {
  if (_stoff) return _stoff;
  const m = k.clone();
  m.onBeforeCompile = (sh, r) => {
    k.onBeforeCompile(sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 glied;\nattribute vec4 schwung;\nattribute vec2 abstand;')
      .replace('#include <begin_vertex>', GLIED);
  };
  m.customProgramCacheKey = () => 'leutefern' + k.customProgramCacheKey();
  return (_stoff = m);
}

const _farbe = new THREE.Color(), _e = new THREE.Euler();
function netz(innen, raster, stoff, platz) {
  const geo = ferngeometrie(innen, raster, stoff);
  for (const [name, n] of [['schwung', 4], ['abstand', 2]]) geo.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(platz * n), n).setUsage(THREE.DynamicDrawUsage));
  return new THREE.InstancedMesh(geo, fernStoff(stoff), platz);
}
// the angles of the posed limbs into instance i
function winkel(m, i, T) {
  const s = m.geometry.attributes.schwung, a = m.geometry.attributes.abstand;
  GLIEDER.forEach((n, k) => { const o = T[n]; if (!o) return; _e.setFromQuaternion(o.quaternion, 'XYZ'); s.array[i * 4 + k] = _e.x; if (k < 2) a.array[i * 2 + k] = _e.z; });
  s.needsUpdate = a.needsUpdate = true;
}

// the instances of the crowd's far figures, one mesh per look
export class Fernfiguren {
  constructor(scene, raster, platz, stoff) { Object.assign(this, { scene, raster, platz, stoff }); this.netze = new Map(); }
  leere() { for (const m of this.netze.values()) m.count = 0; }
  // innen: the posed model of one figure, world matrices up to date
  lege(innen) {
    const T = innen.teil, rumpf = T.rumpf.children.find((c) => c.isMesh);
    let m = this.netze.get(rumpf.geometry);
    if (!m) {
      m = netz(innen, this.raster, this.stoff, this.platz); m.name = 'bewohner_fern'; m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.netze.set(rumpf.geometry, m); this.scene.add(m);
    }
    const i = m.count++;
    winkel(m, i, T);
    if (rumpf.userData.ton !== undefined) m.setColorAt(i, _farbe.setHex(rumpf.userData.ton));
    m.setMatrixAt(i, innen.matrixWorld);
  }
  zeige() {
    for (const m of this.netze.values()) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
  weg() { for (const m of this.netze.values()) { this.scene.remove(m); m.geometry.dispose(); m.dispose(); } this.netze.clear(); }
}

let STUFE_FERN = null;
export function fernStufe(stufe) { STUFE_FERN = FERNFIGUR[stufe] || null; }
// somebody standing on their own: g is what gets placed, innen holds the model. three.js calls update() before every
// picture of anything marked isLOD, so nobody who places a figure has to think about it. Crouching keeps the parts.
export function fernAllein(g, innen, stoff) {
  const F = STUFE_FERN, T = innen.teil; if (!F || !T?.rumpf || !T.bein_l) return;
  let m = null, war = false;
  g.isGroup = false; g.isLOD = true; g.autoUpdate = true;   // three.js looks at isGroup first
  g.update = (kamera) => {
    const e = g.matrixWorld.elements, k = kamera.matrixWorld.elements, hockt = !!T.hockbeine?.visible;
    const fern = !hockt && Math.hypot(k[12] - e[12], k[13] - e[13] - 1, k[14] - e[14]) > F.ab;
    if (!fern && !war) return;
    war = fern;
    if (fern && !m) {
      m = netz(innen, F.raster, stoff, 1); m.name = 'bewohner_fern'; m.setMatrixAt(0, new THREE.Matrix4());
      m.castShadow = !!T.rumpf.children.find((c) => c.isMesh)?.castShadow; innen.add(m); m.updateMatrixWorld(true);
    }
    if (fern) winkel(m, 0, T);
    m.visible = fern; T.rumpf.visible = !fern; T.bein_l.visible = T.bein_r.visible = !fern && !hockt;
  };
}
