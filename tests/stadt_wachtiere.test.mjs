import test from 'node:test';
import assert from 'node:assert/strict';
import { Spark, Miso, SPARK, MISO } from '../quelle/stadt_wachtiere.js';
import { Hunde, Ratten } from '../quelle/stadt_vierbeiner.js';
import { tierLaut, LAUTE } from '../quelle/tierklang.js';

const lauf = (s, f) => { for (let i = 0; i < s * 30; i++) f(1 / 30); };
const arten = (q) => q.laute.map((l) => l.art);

test('Spark comes to greet with one bark, stays beside the visitor and goes back to his place', () => {
  const S = new Spark(), held = { x: 41, z: 55 };
  lauf(6, (dt) => S.schritt(dt, held));
  assert.ok(Math.hypot(S.x - held.x, S.z - held.z) < 2, 'beside'); assert.deepEqual(arten(S), ['bellen']);
  lauf(12, (dt) => S.schritt(dt, { x: 0, z: 0 }));
  assert.ok(Math.hypot(S.x - SPARK.platz[0], S.z - SPARK.platz[1]) < 0.3, 'home'); assert.ok(S.sitz > 0.9);
});

test('Spark growls before he barks at something wrong', () => {
  const S = new Spark(); S.schreck(50, 50, true); lauf(2, (dt) => S.schritt(dt, null));
  assert.deepEqual(arten(S), ['knurren', 'bellen']);
});

test('Miso sleeps, meows and purrs for a visitor, and wakes at a bang', () => {
  const M = new Miso(); M.schritt(0.03, { x: 40, z: 60 }); assert.ok(M.schlaeft && !M.laute.length);
  lauf(3, (dt) => M.schritt(dt, { x: MISO.platz[0] - 1, z: MISO.platz[1] }));
  assert.ok(!M.schlaeft); assert.deepEqual(arten(M), ['miau', 'schnurren']);
  lauf(8, (dt) => M.schritt(dt, null)); assert.ok(M.schlaeft);
  M.schreck(50, 50); assert.ok(!M.schlaeft);
});

test('street dogs bark at a bang and a rat squeaks as it flees, once', () => {
  const H = new Hunde(1), v = { nr: 0, x: 0, z: 0, w: 0, sw: 0, unterwegs: true, tempo: 1, angst: 0 }, held = { x: 40, z: 0 };
  H.schritt(0.03, [v], held); H.laute.length = 0; H.schreck(5, 0); lauf(1, (dt) => H.schritt(dt, [v], held)); assert.deepEqual(arten(H), ['bellen']);
  const R = new Ratten(1); R.schreck(R.m[0].x, R.m[0].z); R.schreck(R.m[0].x, R.m[0].z); assert.deepEqual(arten(R), ['quieken']);
});

test('no sound context or too far: the voice stays silent', () => {
  assert.equal(tierLaut({}, { art: 'bellen', x: 0, z: 0 }, { x: 0, z: 0 }), false);
  for (const art in LAUTE) assert.equal(tierLaut({ ctx: {}, _kanal: () => null }, { art, x: 99, z: 0 }, { x: 0, z: 0 }), false);
});
