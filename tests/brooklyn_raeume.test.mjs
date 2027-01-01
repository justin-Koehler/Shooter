// Café and bodega inside: light and builders use the same frame as the walls (brooklynplan.js), and the furniture leaves the way through free.
import test from 'node:test'; import assert from 'node:assert/strict';
import { HAEUSER, lage, cafe, BODEGA } from '../quelle/brooklynplan.js';
import { HAUS_CAFE, HAUS_BODEGA, MOEBEL_B, SCHRAEG, SCHRAEG_BIS } from '../quelle/stadt_brooklyn_raeume.js';

test('the two rooms stand where their houses stand', () => {
  for (const [id, r] of [['schmal', HAUS_CAFE], ['bodega', HAUS_BODEGA]]) {
    const h = HAEUSER.find((q) => q.id === id), [x, z] = r.S[0].a;
    for (const [a, b] of [[x, h.x], [z, h.z], [r.a, lage(h).a], [r.w, h.w]]) assert.ok(Math.abs(a - b) < 1e-9, `${id}: ${a} != ${b}`);
  }
});
test('nothing stands between the front door and the back door', () => {
  for (const [moebel, vorn, hinten] of [[MOEBEL_B.cafe, cafe({ w: HAUS_CAFE.w }).tuer, cafe({ w: HAUS_CAFE.w }).hinten], [MOEBEL_B.bodega, BODEGA.tuer, BODEGA.hinten]]) {
    const hin = moebel === MOEBEL_B.cafe ? [-14, -11.5] : [-13, -12];
    for (const [n, [x0, x1, z0, z1]] of Object.entries(moebel)) for (const [[a, b], [u, o]] of [[vorn, [-2, 0]], [hinten, hin]]) assert.ok(x1 <= a || x0 >= b || z1 <= u || z0 >= o, `${n} blocks a door`);
  }
});
test("café: the record shop's wall is where the light and the pictures take it to be, and no table or big piece stands in it", () => {
  const c = HAEUSER.find((q) => q.id === 'schmal'), m = HAEUSER.find((q) => q.id === 'musik'), a = lage(c).a;
  for (const v of [-4, -12]) { const p = lage(m).welt(0, v), X = p.x - c.x, Z = p.z - c.z, x = X * Math.cos(a) - Z * Math.sin(a), z = X * Math.sin(a) + Z * Math.cos(a); assert.ok(Math.abs(x - SCHRAEG(z)) < 0.05, `${x} at ${z}`); }
  for (const [x, z] of cafe({ w: HAUS_CAFE.w }).tische) assert.ok(x + 0.9 < SCHRAEG(z), `table at ${x}, ${z}`);
  for (const [n, [, x1, , z1]] of Object.entries(MOEBEL_B.cafe)) assert.ok(z1 < SCHRAEG_BIS - 1 || x1 < SCHRAEG(z1), n);
});
