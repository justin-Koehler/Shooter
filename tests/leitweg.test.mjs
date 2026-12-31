import test from 'node:test';
import assert from 'node:assert/strict';
import { leitweg, lampenAmWeg, wegStand } from '../quelle/leitweg.js';


test('Route: a net that sends you back and forth still ends (cap), straight line when no net', () => {
  const pendel = (v) => (v.x < 5 ? { x: 10, z: 0 } : { x: 0, z: 0 });
  const w = leitweg({ x: 0, z: 0 }, { x: 0, z: 100 }, pendel, 4);
  assert.ok(w.length <= 42);
  assert.deepEqual(w[w.length - 1], { x: 0, z: 100 });
  const g = leitweg({ x: 0, z: 0 }, { x: 0, z: 50 }, null, 4);
  assert.equal(g.length, 2);
});

test('Route: lamps far off the route are not used; sparse routes get extra lamps', () => {
  const w = [{ x: 0, z: 0 }, { x: 0, z: 100 }];
  const L = lampenAmWeg(w, [{ x: 3, y: 7.4, z: 50 }, { x: 40, y: 7.4, z: 50 }], 9);
  const echt = L.filter((l) => !l.extra);
  assert.equal(echt.length, 1);
  assert.ok(L.length >= 3, 'gaps over 30 m are filled');
  for (let i = 1; i < L.length; i++) assert.ok(L[i].s - L[i - 1].s <= 30.01, JSON.stringify(L.map((l) => l.s)));
});

test('Route progress: arc length and distance from the route', () => {
  const w = [{ x: 0, z: 0 }, { x: 0, z: 100 }, { x: 50, z: 100 }];
  const a = wegStand(w, { x: 2, z: 40 });
  assert.ok(Math.abs(a.s - 40) < 1e-6 && Math.abs(a.d - 2) < 1e-6);
  const b = wegStand(w, { x: 20, z: 130 });
  assert.ok(Math.abs(b.s - 120) < 1e-6 && Math.abs(b.d - 30) < 1e-6);
});
