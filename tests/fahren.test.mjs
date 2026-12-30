import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Raum } from '../quelle/kollision.js';
import { Hound, HOUND } from '../quelle/fahren.js';
import { beiBasis } from '../quelle/blacksite.js';
import { Alarm } from '../quelle/offenwelt.js';

const lauf = (h, raum, sek, ein) => { for (let t = 0; t < sek; t += 1 / 60) h.schritt(1 / 60, ein, raum); };

test('the Hound speeds up, turns, rolls out and reverses', () => {
  const h = new Hound({ x: 0, z: 0 }), r = new Raum([]);
  lauf(h, r, 4, { gas: 1, lenk: 0 }); assert.equal(h.v, HOUND.vor); assert.ok(h.x > 50 && Math.abs(h.z) < 1e-6);
  lauf(h, r, 1, { gas: 1, lenk: 1 }); assert.ok(h.vz > 0.5, 'right turn goes to +z');
  lauf(h, r, 10, { gas: 0, lenk: 0 }); assert.equal(h.v, 0);
  const x = h.x, z = h.z; lauf(h, r, 1, { gas: -1, lenk: 0 }); assert.ok((h.x - x) * h.vx + (h.z - z) * h.vz < -1);
});

test('a wall stops the nose, not the middle', () => {
  const h = new Hound({ x: 0, z: 0 }), r = new Raum([{ x0: 20, x1: 22, y0: 0, y1: 8, z0: -20, z1: 20 }]);
  lauf(h, r, 5, { gas: 1, lenk: 0 });
  assert.ok(h.x + HOUND.achse + HOUND.r < 20.2, `nose at ${h.x + HOUND.achse + HOUND.r}`); assert.ok(h.x > 14); assert.ok(h.v < 2);
});

test('the base warns, then locks down; taking a Hound raises the alarm', () => {
  assert.equal(beiBasis(-270, -421), null); assert.equal(beiBasis(-270, -445), 'nah'); assert.equal(beiBasis(-270, -500), 'drin');
  const a = new Alarm(); a.mindestens(3); a.schritt(0.1, {}); assert.equal(a.stufe, 3);
});
