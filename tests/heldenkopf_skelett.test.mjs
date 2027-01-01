// Chalk's painted head on a figure with bones (werkzeuge/blender/kopf_chalk_spiel.py, quelle/modelle.js mitSkelett, quelle/heldenkopf.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import * as THREE from 'three';
import { ladeGlb, alsObjekt } from '../quelle/modelle.js';
import { lesePaket } from '../quelle/paket.js';

const roh = new Uint8Array(fs.readFileSync(new URL('../modelle/chalk.glb', import.meta.url))), packung = lesePaket(new Uint8Array(zlib.gunzipSync(fs.readFileSync(new URL('../helden.paket', import.meta.url))))).chalk;
const baue = async (q) => alsObjekt((await ladeGlb(q)).held_chalk, () => new THREE.MeshStandardMaterial()), C = await baue(roh), teil = (o, n) => { let t = null; o.traverse((m) => { if (m.isMesh && m.name === n) t = m; }); return t; };
const zahl = (m) => m.geometry.index.count / 3;

test('the new head is in place: shapes, eyes, headphones, budget, far stage', () => {
  const haut = teil(C, 'kopfnah'); assert.deepEqual(Object.keys(haut.morphTargetDictionary).slice(0, 4), ['zu_l', 'zu_r', 'bogen_l', 'bogen_r']); assert.ok(teil(C, 'hoerer'));
  const n = zahl(haut) + zahl(teil(C, 'haarnah')) + zahl(teil(C, 'augen')); assert.ok(n > 9500 && n < 28000, String(n));   // Justin's table, 1 Jan, chapter 15
  assert.ok(zahl(teil(C, 'kopffern')) + zahl(teil(C, 'haarfern')) < 8000); assert.ok(C.fern.includes(teil(C, 'haarfern')) && !C.nah.includes(teil(C, 'augen')));
});

test('packed or not, the eye shader works in the head\'s own space', async () => {
  for (const q of [roh, packung]) {
    const o = await baue(q), a = teil(o, 'augen'), K = o.kopfleben.K, L = a.material.userData.kopf.uKLage.value, p = a.geometry.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i += 7) { v.fromBufferAttribute(p, i).applyMatrix4(L); v.x = Math.abs(v.x); assert.ok(Math.abs(v.distanceTo(new THREE.Vector3(...K.auge)) - K.r) < 0.0004, 'on the eyeball'); }
  }
});

test('a shut lid stays outside the eyeball', () => {
  const g = teil(C, 'kopfnah').geometry, p = g.attributes.position, M = g.morphAttributes.position, K = C.kopfleben.K, [x, y, z] = K.lage, v = new THREE.Vector3(); let n = 0;
  for (const [s, seite] of [['l', 1], ['r', -1]]) { const c = new THREE.Vector3(x + seite * K.auge[0], y + K.auge[1], z + K.auge[2]), i = K.formen.indexOf('zu_' + s), b = K.formen.indexOf('bogen_' + s);
    for (const w of [0.25, 0.5, 0.75, 1]) for (let k = 0; k < p.count; k++) { if (Math.hypot(M[i].getX(k), M[i].getY(k), M[i].getZ(k)) < 0.004) continue; n++; const ruhe = v.fromBufferAttribute(p, k).distanceTo(c);
      v.set(...['getX', 'getY', 'getZ'].map((f) => p[f](k) + w * M[i][f](k) + 4 * w * (1 - w) * M[b][f](k))); assert.ok(v.distanceTo(c) > Math.min(ruhe, K.r) - K.r * 0.01, `${s} ${w}: ${v.distanceTo(c) / K.r}`); } }
  assert.ok(n > 100);
});

test('the gaze follows the camera however the head is turned', () => {
  C.updateMatrixWorld(true); const k = C.teil.kopf, augen = teil(C, 'augen'), L = C.kopfleben, kam = new THREE.PerspectiveCamera(), blick = []; L.schritt = (dt, auf) => blick.push(auf.clone()); const mal = () => { L.an = false; augen.onBeforeRender(null, null, kam); };
  const [x, y, z] = L.K.lage; kam.position.set(x, y, z + 2); kam.updateMatrixWorld(); mal(); assert.ok(blick[0].distanceTo(new THREE.Vector3(0, 0, 2)) < 1e-4);
  k.rotation.y = 0.5; C.updateMatrixWorld(true); mal(); assert.ok(blick[1].x < -0.5, 'she turned to her left, the camera is now on her right'); k.rotation.y = 0;
});
