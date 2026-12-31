import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Fahndungswelt, ORTE } from '../quelle/fahndungswelt.js';

test('Fahndung: Sirene an und aus', () => {
  const rufe = [], W = new Fahndungswelt(new THREE.Scene(), () => 0, { polizei: (an) => rufe.push(an) });
  W.schritt(0.1, 0, 'funke'); W.schritt(0.1, 3, 'funke'); W.aus(); assert.deepEqual(rufe, [true, false]);
  for (const [x, z] of ORTE) assert.ok(x > -186 && x < 100 && z > -131 && z < 122, `screen outside the small map: ${x}, ${z}`);
});
