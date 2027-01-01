// Engine 9: it starts in its bay, ends in front of the crash without jumps, and its road is clear of the city.
import test from 'node:test'; import assert from 'node:assert/strict';
import { WEG, GANZ, LAENGE, BREIT, lage, fahre } from '../quelle/engine9weg.js';
import { WACHE_AUTO } from '../quelle/brooklynwacheplan.js';
import { setzeGross, planeBrooklyn } from '../quelle/brooklynplan.js';
import { loeschzug } from '../quelle/brooklynloeschzug.js';
import { Form } from '../quelle/brooklynform.js';

setzeGross();
const K = planeBrooklyn().kaesten.filter((b) => !b.engine9 && !b.aus && b.y0 < 2.4 && b.y1 > 0.6);

test('from the bay, nose north, to the fire without a jump', () => {
  const a = lage(0); assert.ok(Math.hypot(a.x - WACHE_AUTO[0], a.z - WACHE_AUTO[1]) < 0.01); assert.ok(Math.cos(a.a) < -0.99);
  for (let s = 0.5; s <= GANZ; s += 0.5) { const p = lage(s - 0.5), q = lage(s); assert.ok(Math.hypot(q.x - p.x, q.z - p.z) < 0.6, String(s)); }
  const e = lage(GANZ), z = WEG.at(-1); assert.ok(Math.hypot(e.x - z[0], e.z - z[1]) < 0.5);
});
test('the whole engine passes clear of walls, columns and parked cars', () => {
  for (let s = 0; s <= GANZ; s += 0.5) {
    const p = lage(s), c = Math.cos(p.a), n = Math.sin(p.a);
    for (let u = -LAENGE / 2; u <= LAENGE / 2; u += 0.37) for (const v of [-BREIT / 2, 0, BREIT / 2]) {
      const x = p.x + n * u + c * v, z = p.z + c * u - n * v;
      const b = K.find((b) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1);
      assert.ok(!b, `at ${s} m (${x.toFixed(1)}, ${z.toFixed(1)}) in ${b && [b.x0, b.x1, b.z0, b.z1].map((q) => q.toFixed(1))}`);
    }
  }
});
test('it drives to the end and waits for whoever stands in front', () => {
  let s = 0.01; for (let i = 0; i < 2000; i++) s = fahre(s, 0.05); assert.equal(s, GANZ);
  const p = lage(20); assert.equal(fahre(20, 0.05, { x: p.x + Math.sin(p.a) * 4.5, z: p.z + Math.cos(p.a) * 4.5 }), 20);
});
test('the plain levels draw clearly less of it', () => {
  const zahl = () => { const f = new Form(); loeschzug(f, [], []); return f.i.length / 3; };
  const fein = zahl(); Form.grob = true; const grob = zahl(); Form.grob = false;
  console.log('triangles', fein, grob); assert.ok(grob < fein * 0.6);
});
