import test from 'node:test';
import assert from 'node:assert/strict';
import { kanteFinden } from '../quelle/kante.js';
import { Raum } from '../quelle/kollision.js';

const wand = (h) => new Raum([{ x0: 1, x1: 3, z0: -2, z1: 2, y0: 0, y1: h }]);
const koerper = (y) => ({ x: 0.4, y, z: 0, vy: 0, r: 0.36, h: 1.8, boden: false });

test('Kante in Griffhöhe: hochziehen', () => {
  const y = kanteFinden(wand(2.2), koerper(0.6), 1, 0);
  assert.ok(Math.abs(y - 2.2) < 1e-6);
});
test('zu hoch, zu niedrig, weggedreht: nichts', () => {
  assert.equal(kanteFinden(wand(4), koerper(0.6), 1, 0), null);
  assert.equal(kanteFinden(wand(0.9), koerper(0.6), 1, 0), null);
  assert.equal(kanteFinden(wand(2.2), koerper(0.6), -1, 0), null);
});
test('kein Platz oben: nichts', () => {
  const r = new Raum([{ x0: 1, x1: 3, z0: -2, z1: 2, y0: 0, y1: 2.2 }, { x0: 1, x1: 3, z0: -2, z1: 2, y0: 2.8, y1: 5 }]);
  assert.equal(kanteFinden(r, koerper(0.6), 1, 0), null);
});
