// Die Mannschaft der Station 9 (feuerwehr.js, modelle/feuerwehr.glb): Aufbau, Maß, Budget, Formen und genau eine sichtbare Stufe.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { ladeGlb } from '../quelle/modelle.js';
import { WEHR, richteWehrEin, ladeWehr, feuerwehr } from '../quelle/feuerwehr.js';

const M = await ladeGlb(new Uint8Array(fs.readFileSync(new URL('../modelle/feuerwehr.glb', import.meta.url))));
richteWehrEin({ stoff: () => new THREE.MeshStandardMaterial(), hole: () => Promise.resolve(M) }); await ladeWehr();
const zahl = (o) => { let n = 0; o.traverse((m) => { if (m.isMesh && m.visible) n += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; }); return n; };
const hoch = (o) => { o.updateMatrixWorld(true); const b = new THREE.Box3(), p = new THREE.Vector3(); o.traverse((m) => { if (m.isMesh && m.visible) for (let i = 0; i < m.geometry.attributes.position.count; i++) b.expandByPoint(m.getVertexPosition(i, p).applyMatrix4(m.matrixWorld)); }); return b; };

for (const wer of WEHR) test(wer + ': Teile, Größe, Dreiecke und Haltungen', () => {
  const o = feuerwehr(wer), T = o.children[0].teil; assert.equal(o.userData.alt, false);
  for (const n of ['rumpf', 'kopf', 'arm_l', 'arm_r', 'bein_l', 'bein_r']) { assert.ok(T[n], n); assert.ok(T[n].children.some((m) => m.isMesh && m.visible), n + ' ist zu sehen'); assert.ok(!T[n + '_fern'].children.some((m) => m.visible), n + ': nur eine Stufe'); }
  const n = zahl(o); assert.ok(n > 8000 && n <= (wer === 'ruiz' ? 25000 : 15000), 'Dreiecke ' + n);
  const b = hoch(o); assert.ok(Math.abs(b.min.y) < 0.03 && b.max.y > 1.7 && b.max.y < 2.15, `Füße ${b.min.y}, Scheitel ${b.max.y}`);
  o.userData.hocke(true); const h = hoch(o); assert.ok(Math.abs(h.min.y) < 0.04 && h.max.y < b.max.y - 0.25, `kniet auf dem Boden ${h.min.y}`); o.userData.hocke(false);
  T.arm_r.rotation.x = 1.5; assert.ok(hoch(o).max.z > b.max.z + 0.2, 'Arm hebt nach vorn (+z)'); T.arm_r.rotation.x = 0;
  o.userData.axt(true); assert.ok(T.arm_r.children.some((k) => k.name === 'axt' && k.visible)); o.userData.gehe(0.4); assert.equal(T.bein_l.rotation.x, 0.4);
});

test('Ruiz spricht: der Mund öffnet sich stufenlos', () => {
  const o = feuerwehr('ruiz'), m = o.children[0].teil.kopf.children.filter((q) => q.morphTargetInfluences && q.morphTargetInfluences.length); assert.ok(m.length);
  o.userData.mund(0.5); assert.ok(m.every((q) => q.morphTargetInfluences[0] === 0.5)); o.userData.mund(3); assert.ok(m.every((q) => q.morphTargetInfluences[0] === 1));
});
