import test from 'node:test';
import assert from 'node:assert/strict';
import { Sperren, sperrstellen, abfangpunkt, rollen, KREUZUNGEN, EINSATZ } from '../quelle/einsatz.js';

test('road blocks stand on streets round the last known spot, the way you fled first', () => {
  const L = sperrstellen({ x: 0, z: -40 }, 36, { x: 1, z: 0 });
  assert.ok(L.length >= 3);
  assert.ok(L[0].x > 0 && L[0].z === -40, 'ahead first');
  for (const s of L) assert.ok(Math.abs(Math.hypot(s.x, s.z + 40) - 36) < 7, s.id);
});

test('units cut you off at a crossing ahead', () => {
  assert.ok(KREUZUNGEN.some(([x, z]) => x === 0 && z === -40));
  assert.deepEqual(abfangpunkt({ x: -40, z: -40 }, { x: 1, z: 0 }), [0, -40]);
  assert.equal(abfangpunkt({ x: -40, z: -40 }, { x: 0, z: 0 }), null);
});

test('roles: heavy ones keep theirs, the rest split up', () => {
  const g = (art, x) => ({ art, k: { x, z: 0 } }), G = [g('trooper', 1), g('trooper', 2), g('trooper', 3), g('bulwark', 4)];
  rollen(G, { x: 0, z: 0 });
  assert.deepEqual(G.map((q) => q.einsatzRolle), ['druck', 'flanke', 'abfangen', undefined]);
});

test('posts by level, out of view, not at once again, gone when called off', () => {
  const s = new Sperren(), auf = [], ab = [], frei = [];
  const d = { setze: (art, x, z) => ({ art, leben: 10, k: { x, z } }), sieht: () => false, auf: (q) => auf.push(q), ab: (q) => ab.push(q), frei: (g) => frei.push(g) };
  const o = { stufe: 3, mitte: { x: 0, z: -40 }, flucht: { x: 0, z: 0 }, held: { x: 0, z: -40 } };
  s.schritt(0.1, o, d); assert.equal(s.L.length, 0, 'none below level 4');
  o.stufe = 4; for (let i = 0; i < 5; i++) s.schritt(0.1, o, d);
  assert.equal(s.L.length, EINSATZ.sperre[4].zahl);
  assert.ok(s.L.every((q) => !q.zu && q.leute.every((g) => g.ruht && g.streife === 'sperre')));
  for (const g of s.L[0].leute) g.leben = 0;
  s.schritt(0.1, o, d); s.schritt(0.1, o, d); assert.equal(s.L.length, 1, 'no replacement right away');
  s.schritt(EINSATZ.pause, o, d); assert.equal(s.L.length, 2);
  // called off while you look at it: the barriers stay, and wanted again they do not count as manned
  const nah = { ...d, sieht: () => true }, da = { ...o, held: { x: 0, z: 20 } };
  s.schritt(0.1, { ...da, stufe: 0 }, nah); assert.ok(s.L.some((q) => q.gefallen && !q.leute.length));
  s.schritt(0.1, o, d); assert.equal(s.L.filter((q) => !q.gefallen).length, 1);
  frei.length = 0; ab.length = 0; const n = s.L.length, leute = s.L.reduce((a, q) => a + q.leute.length, 0);
  o.stufe = 0; s.schritt(0.1, o, d); assert.equal(s.L.length, 0); assert.equal(frei.length, leute); assert.equal(ab.length, n);
});
