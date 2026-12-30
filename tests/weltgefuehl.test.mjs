import test from 'node:test';
import assert from 'node:assert/strict';
import { orte } from '../quelle/strassendampf.js';
import { KERN, hoeheBei } from '../quelle/stadtplan.js';
import { DAMPF } from '../quelle/wolkendampf.js';

test('Kanaldeckel liegen auf der Straße, verteilt und nicht im Block der ersten Mission', () => {
  const O = orte(); assert.ok(O.length > 40 && O.length < 120, String(O.length));
  O.forEach(([x, y, z], i) => { assert.ok(!(x > KERN.x0 && x < KERN.x1 && z > KERN.z0 && z < KERN.suedOst)); assert.ok(Math.abs(hoeheBei(x, z) - y) < 0.6, `${x} ${z}: ${y} statt ${hoeheBei(x, z)}`); for (const q of O.slice(i + 1)) assert.ok(Math.hypot(q[0] - x, q[2] - z) >= 45); });
});
test('die violette Fahne tritt aus der Außenhaut von Turm C-02', () => {
  const v = DAMPF.filter((d) => d[7] > 1); assert.equal(v.length, 1); assert.ok(Math.abs(v[0][2] - 328.6) < 0.5);
});
