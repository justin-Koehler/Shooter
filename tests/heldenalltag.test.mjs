import test from 'node:test';
import assert from 'node:assert/strict';
import { TAETIG, merke, nahe, waehle } from '../quelle/heldenalltag.js';
import { Raum } from '../quelle/kollision.js';
import { liesStand } from '../quelle/offenwelt.js';

test('a left hero is found close by, on the same floor and not behind a wall; the spot survives saving', () => {
  const s = { v: 1 }; merke(s, 'ori', { x: 10, y: 0, z: 10, boden: true }); merke(s, 'funke', { x: 0, y: 5, z: 0, boden: false });
  assert.deepEqual(s.helden, { ori: [10, 10, 0] }, 'in the air nothing is remembered');
  assert.deepEqual(liesStand(JSON.stringify(s)).helden, s.helden);
  const raum = new Raum([{ x0: 11, x1: 12, z0: -20, z1: 40, y0: 0, y1: 5 }]); let i = 0; const r = () => ((i = (i + 0.137) % 1));
  for (let n = 0; n < 30; n++) { const [x, z, y] = nahe(raum, [10, 10, 0], r); assert.ok(x < 11 && Math.hypot(x - 10, z - 10) <= 4.01 && Math.abs(y) < 0.4, `${x} ${z} ${y}`); }
  assert.notEqual(waehle(TAETIG.funke, 'kaffee', () => 0)[0], 'kaffee');
});
