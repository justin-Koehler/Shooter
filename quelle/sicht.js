// What the camera sees (29 Dec, "no stutter in the browser"): instanced things are drawn only where the camera looks.
// Before every picture bild.js calls blickSchritt(); once the camera has turned or moved a little, everyone who
// registered with beimBlick() refills its InstancedMeshes. The frustum is a bit wider than the picture, so nothing
// pops in at the edge between two refills. Shadows come from things outside the picture too: they go first in the list
// (setzeReihe), and the shadow map draws just these (schattenZahl).
import * as THREE from 'three';

const HOERER = [], _k = new THREE.PerspectiveCamera(), _f = new THREE.Frustum(), _m = new THREE.Matrix4(), _s = new THREE.Sphere(), _p = new THREE.Vector3();
const letzte = { x: Infinity, y: 0, z: 0, q: new THREE.Quaternion(), fov: 0, neu: true };
export const beimBlick = (f) => { HOERER.push(f); letzte.neu = true; };
// called before every picture, after a changed view has been told: for what moves by itself
const JEDES = [];
export const jedesBild = (f) => { JEDES.push(f); };
export const blickNeu = () => { letzte.neu = true; };

export function blickSchritt(kamera) {
  kamera.updateMatrixWorld();
  const p = _p.setFromMatrixPosition(kamera.matrixWorld);
  if (!letzte.neu && Math.hypot(p.x - letzte.x, p.y - letzte.y, p.z - letzte.z) < 1.5 && letzte.q.angleTo(kamera.quaternion) < 0.07 && Math.abs(kamera.fov - letzte.fov) < 4) { for (let i = 0; i < JEDES.length; i++) JEDES[i](); return false; }
  letzte.neu = false; letzte.x = p.x; letzte.y = p.y; letzte.z = p.z; letzte.q.copy(kamera.quaternion); letzte.fov = kamera.fov;
  _k.fov = Math.min(150, kamera.fov + 12); _k.aspect = kamera.aspect * 1.08; _k.near = 0.1; _k.far = 3000; _k.updateProjectionMatrix();
  _f.setFromProjectionMatrix(_m.multiplyMatrices(_k.projectionMatrix, _m.copy(kamera.matrixWorld).invert()));
  const sieht = (x, y, z, r) => { _s.center.set(x, y, z); _s.radius = r + 1.6; return _f.intersectsSphere(_s); };
  const ort = { x: p.x, y: p.y, z: p.z };
  for (const f of HOERER) f(ort, sieht); for (let i = 0; i < JEDES.length; i++) JEDES[i]();
  return true;
}

// the shadow map draws only the first n instances (onBeforeShadow runs right before the draw call, the picture keeps its count)
export function schattenZahl(im) {
  im.userData.schatten = 0; let voll = 0;
  im.onBeforeShadow = () => { voll = im.count; im.count = im.userData.schatten; };
  im.onAfterShadow = () => { im.count = voll; };
  return im;
}
