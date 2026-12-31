import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Leben, VOLK, ANZAHL, rollen } from '../quelle/volk.js';

const lauf = (L, sek, held = null, je = null) => { for (let t = 0; t < sek; t += 1 / 20) { L.schritt(1 / 20, held); if (je) je(t); } };
const orte = (L) => L.v.map((v) => [v.x, v.z]);

test('everybody has something to do, walkers move, commuters take the train and come back', () => {
  const L = new Leben(ANZAHL.hoch), vorher = orte(L); let unten = false, wieder = false;
  lauf(L, 240, null, () => { const w = L.v.some((v) => v.weg); if (w) unten = true; else if (unten) wieder = true; });
  assert.ok(unten && wieder);
  assert.ok(orte(L).filter(([x, z], i) => Math.hypot(x - vorher[i][0], z - vorher[i][1]) > 3).length >= 3);
  for (const v of L.v) assert.ok(Number.isFinite(v.x + v.z + v.w));
});

test('a blast sends the near ones running, they duck, then go back', () => {
  const L = new Leben(ANZAHL.hoch); lauf(L, 2);
  const v = L.v[0], a = [v.x, v.z], o = { x: v.x + 3, z: v.z };
  L.melde('explosion', o); lauf(L, 3);
  assert.ok(Math.hypot(v.x - o.x, v.z - o.z) > 6); assert.equal(v.az, 'duckt');
  lauf(L, VOLK.ruhe + 3 + 30); assert.notEqual(v.az, 'duckt');
  assert.ok(Math.hypot(v.x - a[0], v.z - a[1]) < 0.5, 'back at the stall');
});

test('they turn to a hero close by, and a blocked way is not walked through', () => {
  const L = new Leben(1), v = L.v[0];
  lauf(L, 1.5, { x: v.x + 2, z: v.z }); assert.ok(Math.abs(Math.sin(v.w) - 1) < 0.05); assert.ok(v.gruss);
  const zu = new Leben(4, () => false), vorher = orte(zu); zu.melde('explosion', { x: 0, z: 0 }); lauf(zu, 3);
  assert.deepEqual(orte(zu), vorher);
});

test('somebody close answers, turns to you, and says something else when afraid', () => {
  const L = new Leben(ANZAHL.hoch), v = L.v.find((q) => q.rolle.tut === 'fuettern'), k = { x: v.x + 1.5, z: v.z };
  assert.equal(L.ansprechbar(k), v);
  const [name, satz] = L.sprich(v, k); assert.equal(name, 'Pigeon lady'); assert.ok(satz);
  lauf(L, 1, k); assert.ok(Math.abs(Math.sin(v.w) - 1) < 0.05);
  L.melde('explosion', { x: v.x + 4, z: v.z }); assert.equal(L.sprich(v, k)[1], 'Please, not the robots again.');
});

test('after dark most of them go home', () => {
  const L = new Leben(ANZAHL.hoch); L.nacht(true); const da = L.v.filter((v) => !v.fort).length;
  assert.ok(da > 2 && da < L.v.length / 2 + 1); L.nacht(false); assert.ok(L.v.every((v) => !v.fort));
});

test('spread over the small map: Station 9, Grand Avenue, shore and Fulton Avenue, already on the lowest level', () => {
  const wo = (q) => { const [x, z] = q.weg ? q.weg[0] : [q.orte[0].x, q.orte[0].z]; return x < -100 ? 'grand' : x > 55 ? 'ufer' : x < 15 ? 'fulton' : 'station'; };
  const R = rollen(); assert.equal(R.length, ANZAHL.hoch);
  assert.ok(new Set(R.slice(0, ANZAHL.kartoffel).map(wo)).size === 3); assert.ok(R.filter((q) => wo(q) === 'station').length <= 7);
  for (const q of R) for (const [x, z] of q.weg || q.orte.map((o) => [o.x, o.z])) assert.ok(x > -186 && x < 100 && z > -131 && z < 122);
});
