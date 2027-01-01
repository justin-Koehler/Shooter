import { test } from 'node:test';
import assert from 'node:assert/strict';
import { beben, ZUG, Zugbeben } from '../quelle/zugbeben.js';
import * as THREE from 'three';

test('the tremor is strongest under a fast train and gone far off or when it stands', () => {
  assert.equal(beben(0, ZUG.voll), 1); assert.equal(beben(ZUG.weit + 1, 14), 0); assert.equal(beben(0, 0), 0); assert.ok(beben(6, 14) > beben(12, 14));
});

test('a passing train shakes the camera below, drops dust and stops when the line is closed', () => {
  const z = new Zugbeben(new THREE.Scene()), spieler = { wackeln: true, beben: 0 }, bahn = { dienst: true, zuege: [{ v: 10, wagen: [{ x: 5, z: 0, a: 0 }] }] }, o = { bahn, auge: { x: 0, z: 0 }, k: { x: 0, y: 0, z: 0 }, spieler };
  for (let i = 0; i < 30; i++) z.schritt(1 / 30, o);
  assert.ok(spieler.beben > 0.2 && spieler.beben <= ZUG.kamera); assert.ok(z.netz.visible);
  bahn.dienst = false; spieler.beben = 0; for (let i = 0; i < 90; i++) z.schritt(1 / 30, o);
  assert.equal(spieler.beben, 0); assert.ok(!z.netz.visible);
  bahn.dienst = true; spieler.wackeln = false; z.schritt(1 / 30, o); assert.equal(spieler.beben, 0);
});
