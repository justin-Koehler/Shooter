// Funke's painted head (werkzeuge/blender/kopf_spiel.py, quelle/heldenkopf.js): shapes, budget, blinking and gaze.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { ladeGlb, alsObjekt, gesicht, leichteFiguren } from '../quelle/modelle.js';
import { lidkurve, Kopfleben } from '../quelle/heldenkopf.js';
import { Mimik, MIMIK } from '../quelle/mimik.js';

const F = alsObjekt((await ladeGlb(new Uint8Array(fs.readFileSync(new URL('../modelle/helden.glb', import.meta.url))))).held_funke, () => new THREE.MeshStandardMaterial());
const O = F.teil.offen, K = O.kopfleben.K, haut = O.children.find((m) => m.userData.art === 'haut');

test('the head brings its shapes, both eyes and stays in the budget', () => {
  assert.equal(haut.morphTargetInfluences.length, K.formen.length); assert.ok(F.teil.augapfel && F.teil.schopf);
  const n = (o) => { let a = 0; o.traverse((m) => { if (m.isMesh) a += m.geometry.attributes.position.count / 3; }); return a; };
  assert.ok(n(O) > 8000 && n(O) < 28000, 'triangles of head, eyes and hair: ' + n(O));   // Justin's table, 1 Jan, chapter 15
});

test('a shut lid covers the eyeball and never cuts through it on the way', () => {
  const g = haut.geometry, p = g.attributes.position, M = g.morphAttributes.position, i = K.formen.indexOf('zu_l'), b = K.formen.indexOf('bogen_l'), c = new THREE.Vector3(...K.auge), v = new THREE.Vector3();
  let bewegt = 0; for (const w of [0.25, 0.5, 0.75, 1]) for (let k = 0; k < p.count; k++) {
    const d = Math.hypot(M[i].getX(k), M[i].getY(k), M[i].getZ(k)); if (d < 0.004) continue; bewegt++;
    const ruhe = v.fromBufferAttribute(p, k).distanceTo(c);   // the back edge of the lid is tucked into the eyeball from the start; it must not go deeper
    v.set(...['getX', 'getY', 'getZ'].map((f) => p[f](k) + w * M[i][f](k) + 4 * w * (1 - w) * M[b][f](k))); assert.ok(v.distanceTo(c) > Math.min(ruhe, K.r) - K.r * 0.01, `w ${w}: ${v.distanceTo(c) / K.r}`);
  }
  assert.ok(bewegt > 100);
});

test('helmet on: beard flat, hair away; off duty: both back', () => {
  const i = K.formen.indexOf('glatt'); gesicht(F, false); assert.equal(haut.morphTargetInfluences[i], 1); assert.equal(F.teil.schopf.visible, false);
  gesicht(F, true); assert.equal(haut.morphTargetInfluences[i], 0); assert.equal(F.teil.schopf.visible, true);
});

test('blinking: 100 to 180 ms, every 2 to 7 s, never quite regular', () => {
  let auf = 0; while (lidkurve(auf + 0.001) > 0 || auf < 0.01) auf += 0.001; assert.ok(auf >= 0.1 && auf <= 0.18, String(auf));
  let s = 7; const z = () => (s = (s * 16807) % 2147483647) / 2147483647, L = new Kopfleben(K, null, null, z), A = []; let alt = L.lid;
  for (let t = 0; t < 300; t += 1 / 60) { L.schritt(1 / 60, new THREE.Vector3(0, 0, 2)); if (L.lid !== alt) { A.push(L.t); alt = L.lid; } }
  const D = A.slice(1).map((x, i) => x - A[i]); assert.ok(D.length > 50 && D.length < 160, String(D.length)); assert.ok(Math.max(...D) < 7.5); assert.ok(new Set(D.map((x) => x.toFixed(1))).size > 20);
});

test('gaze: both eyes meet at the viewer and never turn apart', () => {
  const B = [new THREE.Vector3(), new THREE.Vector3()], auge = { material: { userData: { kopf: { uKBlick: { value: B }, uKZu: { value: 0 } } } } }, L = new Kopfleben(K, null, auge, () => 0.5);
  for (const ort of [[0, 0, 0.6], [0.4, 0.1, 1.5], [0, 0, 20]]) { for (let i = 0; i < 90; i++) L.schritt(1 / 60, new THREE.Vector3(...ort)); const [l, r] = B.map((v) => Math.atan2(v.x, v.z)); assert.ok(l <= r + 1e-6, 'never apart'); assert.ok(r - l < 0.3, 'no squint'); }
});

test('Ori: new head on his skeleton, lean far stage, the old face is gone, lids clear the eyeball', async () => {
  const m = (await ladeGlb(new Uint8Array(fs.readFileSync(new URL('../modelle/ori.glb', import.meta.url))))).held_ori, O = alsObjekt(m, () => new THREE.MeshStandardMaterial()), L = O.kopfleben, h = L.haut, K = L.K, zahl = (A) => A.reduce((a, x) => a + x.geometry.index.count / 3, 0);
  assert.deepEqual(O.nah.map((x) => x.userData.art).sort(), ['bild', 'haar', 'haut']); assert.deepEqual(O.fern.map((x) => x.userData.art).sort(), ['bild', 'haar', 'haut']); assert.ok(L.auge && !O.nah.includes(L.auge) && !O.fern.includes(L.auge));
  assert.ok(zahl(O.nah.filter((x) => x.userData.art !== 'bild')) < 28000); assert.ok(zahl(O.fern) < 21000, String(zahl(O.fern)));
  for (const n of [...K.formen]) assert.ok(n in h.morphTargetDictionary, n); for (const n of ['laecheln', 'staunen']) assert.ok(n in h.morphTargetDictionary, 'the ritual in the menu uses ' + n);
  const b = O.nah.find((x) => x.userData.art === 'bild'), J = b.geometry.attributes.skinIndex, W = b.geometry.attributes.skinWeight, nr = b.skeleton.bones.findIndex((x) => x.name === 'auge_l'); let alt = 0; for (let i = 0; i < J.count; i++) for (let k = 0; k < 4; k++) if (J.getComponent(i, k) === nr && W.getComponent(i, k) > 0.5) alt++; assert.equal(alt, 0);
  const p = h.geometry.attributes.position, M = h.geometry.morphAttributes.position, [z, o] = ['zu_l', 'bogen_l'].map((n) => h.morphTargetDictionary[n]), c = new THREE.Vector3(...K.auge).add(new THREE.Vector3(...K.lage)), v = new THREE.Vector3(); let n = 0;
  for (const w of [0.5, 1]) for (let k = 0; k < p.count; k++) { if (Math.hypot(M[z].getX(k), M[z].getY(k), M[z].getZ(k)) < 0.004) continue; n++; const ruhe = v.fromBufferAttribute(p, k).distanceTo(c); v.set(...['getX', 'getY', 'getZ'].map((f) => p[f](k) + w * M[z][f](k) + 4 * w * (1 - w) * M[o][f](k))); assert.ok(v.distanceTo(c) > Math.min(ruhe, K.r) - K.r * 0.01); }
  assert.ok(n > 50);
});

const oris = async () => alsObjekt((await ladeGlb(new Uint8Array(fs.readFileSync(new URL('../modelle/ori.glb', import.meta.url))))).held_ori, () => new THREE.MeshStandardMaterial()).kopfleben;
for (const wer of ['funke', 'ori']) test('feelings of ' + wer + ': every movement is a shape of the head, none folds the face, the jaw takes teeth and tongue along', async () => {
  const [K, haut] = wer === 'funke' ? [O.kopfleben.K, O.kopfleben.haut] : await oris().then((L) => [L.K, L.haut]); assert.equal(K.wer, wer);
  for (const [n, G] of Object.entries(MIMIK[wer])) for (const b in G) if (!/^blick_/.test(b)) assert.ok(K.formen.includes(b), `${n}: ${b}`);
  const p = haut.geometry.attributes.position, M = haut.geometry.morphAttributes.position, ix = haut.geometry.index, D = K.formen.map((n, i) => M[i]), va = [0, 1, 2].map(() => new THREE.Vector3()), lage = (G, k, v) => { v.fromBufferAttribute(p, k); for (const b in G) if (!/^blick_/.test(b)) { const m = D[K.formen.indexOf(b)]; v.x += m.getX(k) * G[b]; v.y += m.getY(k) * G[b]; v.z += m.getZ(k) * G[b]; } return v; };
  const flaeche = (G, i) => { const [a, b, c] = [0, 1, 2].map((q) => lage(G, ix ? ix.getX(i + q) : i + q, va[q])); return b.clone().sub(a).cross(c.clone().sub(a)); };
  for (const [n, G] of Object.entries(MIMIK[wer])) { let um = 0, alle = 0; for (let i = 0; i < (ix ? ix.count : p.count); i += 3) { const a = flaeche({}, i), b = flaeche(G, i); if (a.length() < 1e-7) continue; alle++; if (a.normalize().dot(b.normalize()) < -0.2) um++; } assert.ok(um / alle < 0.004, `${n}: ${um} of ${alle} triangles turned over`); }
  let unten = 0; const k = D[K.formen.indexOf('kiefer')]; for (let i = 0; i < p.count; i++) if (k.getY(i) < -0.008) unten++; assert.ok(unten > 500, String(unten));
});

test('feelings flow into one another, speech moves the mouth, under the mask only eyes and brows', () => {
  let s = 7; const z = () => (s = (s * 16807) % 2147483647) / 2147483647, m = new Mimik('funke', z), lauf = (t, f = () => {}) => { for (let i = 0; i < t * 60; i++) f(m.schritt(1 / 60)); };
  m.zeige('freude', 1, 1); assert.ok((m.schritt(1 / 60).laecheln_l || 0) < 0.2, 'no jump'); lauf(0.8); assert.ok(m.ist.laecheln_l > 0.5); m.zeige('ueberraschung', 0.5, 1); lauf(0.15); assert.ok(m.ist.weit > 0.1 && m.ist.laecheln_l > 0.2, 'both at once'); lauf(3); assert.ok(m.ist.laecheln_l < 0.25 && m.ist.weit < 0.01, 'and over');
  let auf = 0, zu = 0; m.rede(2); lauf(2, (M) => { if (M.kiefer > 0.12) auf++; if ((M.kiefer || 0) < 0.07) zu++; }); assert.ok(auf > 15 && zu > 8, `${auf} ${zu}`); lauf(1); assert.ok(m.ist.kiefer < 0.02);
  m.maske = true; m.zeige('wut'); m.rede(1); lauf(0.8); assert.ok(m.ist.braue_tief > 0.5); assert.ok(!(m.ist.kiefer > 0.02) && !(m.ist.mund_press > 0.02)); assert.deepEqual(Object.values(new Mimik('niemand').zeige('freude').schritt(0.1)), []);
});

test('Ori: sad eyes are cast down, surprise is one short glance aside that comes back', async () => {
  const L = await oris(), vorn = new THREE.Vector3(0, L.K.auge[1], 2); L.schaut = true; const lauf = (t, f = () => {}) => { for (let i = 0; i < t * 60; i++) { L.wende = 9; L.ruhe = 9; L.schritt(1 / 60, vorn); f(); } };
  lauf(0.5); const ruhe = [...L.ist]; L.mimik.zeige('trauer'); lauf(1.5); assert.ok(L.ist[1] < ruhe[1] - 12); L.mimik.ruhe(); lauf(2);
  let weit = 0; L.mimik.zeige('ueberraschung'); lauf(2, () => { weit = Math.max(weit, L.ist[0] - ruhe[0]); }); assert.ok(weit > 10, String(weit)); assert.ok(Math.abs(L.ist[0] - ruhe[0]) < 2, 'looks back');
});

// what is drawn with the camera that many metres away
const aus = (o, teil, m) => { o.updateMatrixWorld(true); const k = new THREE.PerspectiveCamera(70, 1, 0.1, 100); k.position.setFromMatrixPosition(o.matrixWorld).add(new THREE.Vector3(0, 0, m)); k.updateMatrixWorld(); teil.onBeforeRender(null, null, k); };
test('Funke: close the real head, far away a lean one that wears mask and helmet too', () => {
  const L = O.kopfleben, T = F.teil, zahl = (g) => { let a = 0; g.traverseVisible((m) => { if (m.isMesh) a += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; }); return a; };
  gesicht(F, true); aus(O, haut, 2); const nah = zahl(O); assert.ok(haut.visible && !L.fernhaut.visible); aus(O, haut, 30); const fern = zahl(O); assert.ok(!haut.visible && L.fernhaut.visible); assert.ok(fern < nah / 3, `${nah} ${fern}`);
  gesicht(F, false); assert.equal(L.fernhaut.morphTargetInfluences[0], 1); assert.ok(!T.schopf.visible && T.schopffern.parent === T.schopf); gesicht(F, true); assert.equal(L.fernhaut.morphTargetInfluences[0], 0);
  aus(O, L.fernhaut, 2); assert.ok(haut.visible && !L.fernhaut.visible, 'and back');
});
test('weak PCs: close up the real face on the light body, from a few metres all light', async () => {
  const o = await alsObjekt((await ladeGlb(new Uint8Array(fs.readFileSync(new URL('../modelle/ori.glb', import.meta.url))))).held_ori, () => new THREE.MeshStandardMaterial()), da = () => [...o.nah, ...o.fern].filter((x) => x.visible).map((x) => (o.fern.includes(x) ? 'fern ' : 'nah ') + x.userData.art).sort();
  try { leichteFiguren(true); aus(o, o.nah[0], 2.2); assert.deepEqual(da(), ['fern bild', 'nah haar', 'nah haut']); aus(o, o.nah[0], 8); assert.deepEqual(da(), ['fern bild', 'fern haar', 'fern haut']); leichteFiguren(false); aus(o, o.nah[0], 8); assert.deepEqual(da(), ['nah bild', 'nah haar', 'nah haut']); } finally { leichteFiguren(false); }
});
test('Ori: no dark spot on the far face, its shade is that of the near one', async () => {
  const o = alsObjekt((await ladeGlb(new Uint8Array(fs.readFileSync(new URL('../modelle/ori.glb', import.meta.url))))).held_ori, () => new THREE.MeshStandardMaterial()), f = o.fern.find((x) => x.userData.art === 'haut').geometry.attributes, K = o.kopfleben.K; let n = 0;
  for (let i = 0; i < f.position.count; i++) { const [x, y, z] = ['getX', 'getY', 'getZ'].map((g, k) => f.position[g](i) - K.lage[k]); if (Math.abs(x) < 0.05 && y > 0.015 && y < 0.06 && z > -0.01) { n++; assert.ok(f.color.getX(i) > 0.8, `${x} ${y} ${f.color.getX(i)}`); } } assert.ok(n > 20, String(n));
});
