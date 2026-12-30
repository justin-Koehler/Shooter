import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Schwarm, TAUBE } from '../quelle/stadttauben.js';

const lauf = (s, sek, held = null, je = null) => { for (let t = 0; t < sek; t += 1 / 30) { s.schritt(1 / 30, held); if (je) je(t); } };
const fliegen = (s) => s.v.filter((v) => v.az === 'fliegt').length;

test('left alone they stay near their spot and on the ground', () => {
  const s = new Schwarm(12); lauf(s, 60);
  for (const v of s.v) { assert.equal(v.h, 0); assert.ok(Math.hypot(v.x - v.heim[0], v.z - v.heim[1]) < 5, `${v.x} ${v.z}`); }
});

test('they watch, step aside and only fly when you are close', () => {
  const s = new Schwarm(1, [[0, 0]]), v = s.v[0]; v.x = v.z = 0;
  lauf(s, 0.5, { x: 8, z: 0 }); assert.equal(v.az, 'schaut');
  lauf(s, 0.5, { x: 4, z: 0 }); assert.equal(v.az, 'weicht'); assert.ok(v.x < -0.3);
  lauf(s, 0.4, { x: v.x + 1, z: v.z }); assert.equal(v.az, 'fliegt');
});

test('a blast lifts the flock one after the other, and it comes back when it is quiet', () => {
  const s = new Schwarm(12, [[0, 0]]), zeiten = []; s.schreck(3, 0);
  lauf(s, 1.5, null, (t) => zeiten.push(fliegen(s)));
  assert.equal(fliegen(s), 12); assert.ok(zeiten.some((n) => n > 0 && n < 12), 'staggered');
  lauf(s, TAUBE.zurueck[1] + 15);
  assert.equal(fliegen(s), 0); for (const v of s.v) assert.equal(v.h, 0);
});
