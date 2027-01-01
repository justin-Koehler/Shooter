import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freierPlatz } from '../quelle/mitspieler.js';
import { Raum } from '../quelle/kollision.js';

test('Ankunft: neben dem Gastgeber, nie in der Wand, nicht neben Gegnern', () => {
  const raum = new Raum([{ x0: 0.6, x1: 20, y0: 0, y1: 4, z0: -20, z1: 20 }]);
  const p = freierPlatz(raum, 0, 0, 0);
  assert.ok(p.x < 0.6 && Math.hypot(p.x, p.z) > 1);
  const g = freierPlatz(raum, 0, 0, 0, [{ k: { x: 0, z: 9 } }]);
  assert.ok(Math.hypot(g.x, g.z - 9) >= 8);
});
