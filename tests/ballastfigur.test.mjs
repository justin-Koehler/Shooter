// Ballasts Figur: Skelett vollständig, Größe und Dreiecke im Rahmen, Gesten und Lauf ohne kaputte Zahlen, Füße am Boden.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { ballastModell, ballastArm, finger } from '../quelle/ballastfigur.js';
import { GEWOHNHEITEN } from '../quelle/ballastleben.js';
import { alsObjekt } from '../quelle/modelle.js';

const dreiecke = (o) => { let n = 0; o.traverse((m) => { if (m.isMesh) n += m.geometry.attributes.position.count / 3; }); return n; };
const ganz = (o) => { o.updateMatrixWorld(true); for (const n in o.teil) assert.ok(o.teil[n].matrixWorld.elements.every(Number.isFinite), n); };
// tiefster und höchster Punkt der gebeugten Haut
function hoehe(o) { o.updateMatrixWorld(true); const v = new THREE.Vector3(); let a = 9, b = -9; o.traverse((m) => { if (!m.isSkinnedMesh) return; m.skeleton.update(); for (let i = 0; i < m.geometry.attributes.position.count; i += 7) { m.getVertexPosition(i, v); a = Math.min(a, v.y); b = Math.max(b, v.y); } }); return [a, b]; }

test('Figur hat alle beweglichen Teile und bleibt im Budget', () => {
  const o = alsObjekt(ballastModell(), () => null);
  for (const n of ['rumpf', 'kopf', 'muetze', 'zeichnung', 'arm_l', 'arm_r', 'bein_l', 'bein_r', 'rad_1', 'rad_2', 'rad_3', 'anz_1', 'trommel', 'ramme', 'ferse_l', 'sporn_a_r', 'f02_l', 'd2_r']) assert.ok(o.teil[n], n);
  assert.ok(dreiecke(o) < 80000, 'Spielfassung ' + dreiecke(o)); assert.ok(o.children.filter((m) => m.isMesh).length <= 3);
  const [u, h] = hoehe(o); assert.ok(Math.abs(u) < 0.06, 'Sohle bei ' + u); assert.ok(h > 2.2 && h < 2.5, 'Höhe ' + h);
});
test('Ego-Arme: höchstens drei Zeichenaufrufe, Finger lassen sich einzeln krümmen', () => {
  for (const s of [1, -1]) { const a = ballastArm(s); assert.ok(dreiecke(a) < 20000, String(dreiecke(a))); assert.ok(a.children.filter((m) => m.isMesh).length <= 3); finger(a.teil, s > 0 ? 'l' : 'r', [0, 1, 0, 1, 0]); ganz(a); }
});
test('jede Geste läuft durch und endet in der Ruhehaltung', () => {
  const o = ballastModell().baue(), L = o.leben;
  for (const n of GEWOHNHEITEN) { L.spiele(n); let i = 0; while (L.geste && i++ < 500) { L.schritt(1 / 30, {}); ganz(o); } assert.ok(i < 500, n); assert.ok(o.teil.brot.scale.x < 0.01 && o.teil.taschenuhr.scale.x < 0.01, n); }
});
test('Lauf, Bremsung und Landung: Füße bleiben am Boden', () => {
  const o = ballastModell().baue(), L = o.leben;
  for (let i = 0; i < 90; i++) L.schritt(1 / 60, { tempo: 14, y: 0 }); ganz(o); assert.ok(L.v > 12);
  for (let i = 0; i < 20; i++) L.schritt(1 / 60, { tempo: Math.max(0, 14 - i), y: 0 }); assert.ok(L.brems > 0.5);
  for (let i = 0; i < 20; i++) L.schritt(1 / 60, { tempo: 0, y: 3 - i * 0.15 }); let tief = 0; for (let i = 0; i < 25; i++) { L.schritt(1 / 60, { tempo: 0, y: 0 }); tief = Math.max(tief, L.stauch); } assert.ok(tief > 0.05, 'federt nicht: ' + tief);
  for (let i = 0; i < 240; i++) L.schritt(1 / 60, { tempo: 0, y: 0 }); const [u] = hoehe(o); assert.ok(Math.abs(u) < 0.07, 'Sohle bei ' + u);
});
test('Bahndepot: ohne Schattenlichter, Zug fährt durch, wenige Zeichenaufrufe', async () => {
  const { baueDepot } = await import('../quelle/depotszene.js'), d = baueDepot(); let netze = 0, x0 = null, x1 = null;
  d.gruppe.traverse((o) => { if (o.isMesh || o.isPoints || o.isSprite) netze++; if (o.isLight) assert.ok(!o.castShadow); }); assert.ok(netze < 60, String(netze)); assert.equal(d.licht.length, 4);
  const zug = d.gruppe.children.find((o) => o.name === 'zug'); for (let i = 0; i < 600; i++) { d.schritt(0.05); if (i === 0) x0 = zug.position.x; if (i === 300) x1 = zug.position.x; assert.ok(Number.isFinite(zug.position.x)); } assert.ok(x1 < x0 - 8);
});
