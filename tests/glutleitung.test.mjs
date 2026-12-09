import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Glut, GLUT, Freileitung, LEITUNG } from '../quelle/glutleitung.js';

test('Glut: geblockter Schaden heizt; weiß packt der dritte Schlag einmal', () => {
  const g = new Glut();
  assert.ok(!g.packt());
  g.geblockt(30); assert.ok(!g.weiss);
  g.geblockt(30); assert.ok(g.weiss);
  assert.ok(g.packt()); assert.ok(!g.weiss && !g.packt());
  assert.ok(GLUT.sprengung.zaehlen === 3);
});

test('Freileitung: zwei Laternen anvisieren spannt sie, Roboter darin bekommen einen Schlag, nur eine Leitung', () => {
  const L = new Freileitung([{ x: 10, z: 0 }, { x: 10, z: 20 }, { x: -10, z: 0 }]);
  assert.equal(L.taste(0, 0, 1, 0).typ, 'gewaehlt');
  const r = L.taste(0, 0, 0.5, 1);
  assert.equal(r.typ, 'gespannt'); assert.ok(L.steht);
  const rob = { k: { x: 10.4, y: 0.3, z: 10 }, a: { r: 0.45, h: 1.9 }, leben: 100 };
  const fern = { k: { x: 30, y: 0.3, z: 10 }, a: { r: 0.45, h: 1.9 }, leben: 100 };
  assert.deepEqual(L.schritt(0.1, [rob, fern]), [rob]);
  assert.deepEqual(L.schritt(0.1, [rob]), [], 'nicht jeden Rahmen');
  L.schritt(LEITUNG.takt, []); assert.deepEqual(L.schritt(0.01, [rob]), [rob]);
  // neue Leitung ersetzt die alte
  L.taste(0, 0, -1, 0); L.taste(0, 0, 1, 0);
  assert.ok(L.a.x === -10 || L.b.x === -10);
});

test('Freileitung: am Ende gleitet sie zum anderen Ende; Laternen laden doppelt', () => {
  const L = new Freileitung([{ x: 10, z: 0 }, { x: 10, z: 20 }]);
  L.taste(0, 0, 1, 0); L.taste(0, 0, 0.5, 1);
  const g = L.taste(9, 1, 0, 1);
  assert.equal(g.typ, 'gleiten'); assert.equal(g.nach.z, 20);
  assert.equal(L.ladung(10, 2), 2); assert.equal(L.ladung(40, 40), 1);
});
