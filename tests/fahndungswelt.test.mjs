import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Fahndungswelt, drohnenZahl, ORTE } from '../quelle/fahndungswelt.js';

test('Fahndung: eine Drohne je Stufe, Sirene an und aus', () => {
  const rufe = [], W = new Fahndungswelt(new THREE.Scene(), () => 0, { polizei: (an) => rufe.push(an) });
  W.schritt(0.1, 0, { x: 0, y: 0, z: 0 }, 'funke'); assert.equal(W.drohnen.count, 0);
  W.schritt(0.1, 3, { x: 0, y: 0, z: 0 }, 'funke'); assert.equal(W.drohnen.count, 3);
  W.aus(); assert.equal(W.drohnen.count, 0); assert.deepEqual(rufe, [true, false]);
  assert.equal(drohnenZahl(9), 5); for (const [x, z] of ORTE) assert.ok(x > -186 && x < 100 && z > -131 && z < 122, `screen outside the small map: ${x}, ${z}`);
});
