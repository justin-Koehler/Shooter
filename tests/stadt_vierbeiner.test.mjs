import test from 'node:test';
import assert from 'node:assert/strict';
import { Hunde, Ratten, RATTE, RATTENLOECHER } from '../quelle/stadt_vierbeiner.js';

const halter = (nr, x, z) => ({ nr, x, z, w: 0, sw: 1, unterwegs: true, tempo: 1.2, angst: 0 });
const lauf = (s, f) => { for (let i = 0; i < s * 30; i++) f(1 / 30); };

test('a dog goes beside its owner and sits down when the owner is inside', () => {
  const H = new Hunde(1), v = halter(0, 0, 0), held = { x: 40, z: 0 };
  lauf(6, (dt) => { v.z += 1.2 * dt; H.schritt(dt, [v], held); });
  const h = H.h[0]; assert.ok(h.da && Math.hypot(h.x - v.x, h.z - v.z) < 1.6, 'beside the owner'); assert.ok(h.sitz < 0.1);
  v.weg = true; v.sw = 0; lauf(12, (dt) => H.schritt(dt, [v], held)); assert.ok(h.sitz > 0.9, 'waits at the door');
});

test('an owner far from the player: the dog goes out with somebody nearer', () => {
  const H = new Hunde(1), L = [halter(0, 0, 0), halter(1, 200, 0)];
  H.schritt(0.03, L, { x: 40, z: 0 }); assert.equal(H.h[0].halter, 0);
  H.schritt(0.03, L, { x: 240, z: 0 }); assert.equal(H.h[0].halter, 1);
});

test('rats run into their hole when the player comes and come back later', () => {
  const R = new Ratten(1, [[0, 0]]), m = R.m[0];
  lauf(3, (dt) => R.schritt(dt, { x: 20, z: 0 })); assert.ok(m.da && Math.hypot(m.x, m.z) <= RATTE.revier + 0.01);
  lauf(1.5, (dt) => R.schritt(dt, { x: m.heim[0] + 2, z: 0 })); assert.equal(m.da, false);
  lauf(14, (dt) => R.schritt(dt, { x: 20, z: 0 })); assert.equal(m.da, true);
  assert.ok(RATTENLOECHER.length >= 8);
});
