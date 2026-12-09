// Probes for interiors: floors in the air, ceilings, stairs, ground below zero, no pull-up through a ceiling.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Raum } from '../quelle/kollision.js';
import { kanteFinden } from '../quelle/kante.js';

const koerper = (x, y, z, r = 0.36, h = 1.8) => ({ x, y, z, vy: 0, r, h, boden: false });
const kasten = (x0, x1, y0, y1, z0, z1) => ({ x0, x1, y0, y1, z0, z1 });

test('a body stands on a floor slab in the air', () => {
  const R = new Raum([kasten(-5, 5, 2.85, 3.15, -5, 5)]);
  const k = koerper(0, 4, 0);
  for (let i = 0; i < 60; i++) R.bewege(k, 0, 0, 1 / 30);
  assert.ok(Math.abs(k.y - 3.15) < 1e-6); assert.ok(k.boden);
});

test('a ceiling stops a jump', () => {
  const R = new Raum([kasten(-5, 5, 2.85, 3.15, -5, 5)]);
  const k = koerper(0, 0, 0); k.vy = 9;
  let hoch = 0;
  for (let i = 0; i < 60; i++) { R.bewege(k, 0, 0, 1 / 60); hoch = Math.max(hoch, k.y); }
  assert.ok(hoch <= 2.85 - 1.8 + 1e-6, 'head stays under the slab: ' + hoch);
});

for (const tief of [0.5, 0.6]) test(`stairs with 0.45 m rise and ${tief} m depth can be walked up (player and Walker)`, () => {
  const stufen = [];
  for (let i = 0; i < 7; i++) stufen.push(kasten(i * tief, (i + 1) * tief + 4 * (i === 6), 0, (i + 1) * 0.45, -0.8, 0.8));
  const R = new Raum(stufen);
  for (const [r, h] of [[0.36, 1.8], [0.45, 1.9]]) {
    const k = koerper(-1, 0, 0, r, h);
    for (let i = 0; i < 200; i++) R.bewege(k, k.x < 5 ? 3 / 30 : 0, 0, 1 / 30);
    assert.ok(k.y > 3.1, `r ${r}: reached ${k.y.toFixed(2)}`);
  }
});

test('ground below zero inside a pit', () => {
  const R = new Raum([]);
  R.gruben.push({ x0: -3, x1: 3, z0: -3, z1: 3, tief: 6 });
  const k = koerper(0, 0, 0);
  for (let i = 0; i < 90; i++) R.bewege(k, 0, 0, 1 / 30);
  assert.ok(Math.abs(k.y + 6) < 1e-6);
  const d = koerper(10, 0, 10);
  for (let i = 0; i < 30; i++) R.bewege(d, 0, 0, 1 / 30);
  assert.equal(d.y, 0);
});

test('no pull-up through a ceiling onto the floor above', () => {
  // a room: wall in front, slab above at 2.85..3.15 covering the player
  const R = new Raum([kasten(1, 1.3, 0, 3.15, -3, 3), kasten(-3, 1.3, 2.85, 3.15, -3, 3)]);
  const k = koerper(0.5, 1.0, 0);
  assert.equal(kanteFinden(R, k, 1, 0), null);
});
