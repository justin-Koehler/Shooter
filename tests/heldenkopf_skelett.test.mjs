// Chalk's painted head on a figure with bones (werkzeuge/blender/kopf_chalk_spiel.py, quelle/modelle.js mitSkelett, quelle/heldenkopf.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import * as THREE from 'three';
import { ladeGlb, alsObjekt } from '../quelle/modelle.js';
import { lesePaket } from '../quelle/paket.js';
import { MIMIK } from '../quelle/mimik.js';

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

test('feelings: every movement is a shape of her head, none folds the face, and what she does shows on it', async () => {
  const o = await baue(packung), g = teil(C, 'kopfnah').geometry, K = C.kopfleben.K, p = g.attributes.position, M = g.morphAttributes.position, ix = g.index, v = [0, 1, 2].map(() => new THREE.Vector3()); assert.equal(K.wer, 'chalk');
  const flaeche = (G, i) => { const [a, b, c] = v.map((q, j) => { const k = ix.getX(i + j); q.fromBufferAttribute(p, k); for (const n in G) { const m = M[K.formen.indexOf(n)]; q.x += m.getX(k) * G[n]; q.y += m.getY(k) * G[n]; q.z += m.getZ(k) * G[n]; } return q; }); return b.clone().sub(a).cross(c.clone().sub(a)); };
  for (const [n, { lid, ...G }] of Object.entries(MIMIK.chalk)) { for (const b in G) assert.ok(K.formen.includes(b), `${n}: ${b}`); let um = 0, alle = 0; for (let i = 0; i < ix.count; i += 3) { const a = flaeche({}, i), b = flaeche(G, i); if (a.length() < 1e-7) continue; alle++; if (a.normalize().dot(b.normalize()) < -0.2) um++; } assert.ok(um / alle < 0.004, `${n}: ${um} of ${alle}`); }
  const I = o.kopfleben.haut.morphTargetInfluences, wert = (n) => I[o.kopfleben.nr[n]], lauf = (s, opt) => { for (let i = 0; i < s * 60; i++) { o.leben.schritt(1 / 60, opt); o.kopfleben.schritt(1 / 60, null); } };
  lauf(0.5, { kampf: 1, leben: 100 }); assert.ok(wert('laecheln_l') > 0.7, 'grins in a fight'); lauf(0.3, { leben: 60 }); assert.ok(wert('nase') > 0.6 && wert('zu_l') > 0.3, 'a hit hurts'); lauf(2.5, { leben: 60 }); assert.ok(wert('nase') < 0.02 && wert('laecheln_l') < 0.25, 'and is over');
  lauf(0.7, { menue: true, kraft: { taste: 'Q', t: 0.6, d: 3.4 } }); assert.ok(wert('kiefer') > 0.5 && wert('weit') > 0.3, 'amazed at her own trick');
});
