import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leer9, lies9 } from '../quelle/station9.js';
import { erwacht, wacheSatz } from '../quelle/stadt_erwacht.js';

const nach = (n, mehr) => ({ ...leer9(), fertig: Object.fromEntries(Array.from({ length: n }, (_, i) => ['s9_' + (i + 1), 1])), ...mehr });

test('ohne begonnene Story ändert sich nichts an der Stadt', () => {
  for (const [k, v] of Object.entries(erwacht(leer9()))) assert.ok(!v, k);
});
test('die Stadt erwacht mit den Missionen, und der Stand bleibt im Spielstand', () => {
  const E = [1, 2, 3, 4, 5].map((n) => erwacht(nach(n)));
  assert.deepEqual(E.map((e) => e.briefe), [1, 2, 3, 3, 4]);
  assert.deepEqual(E.map((e) => e.farbe), [false, true, true, false, false]);
  assert.deepEqual(E.map((e) => e.karussell), [false, false, false, false, true]);
  assert.ok(E[3].zweifel && !erwacht(nach(4, { mara: true })).zweifel);
  assert.deepEqual(erwacht(lies9(JSON.stringify(nach(3)))), E[2]);
  assert.ok(!erwacht(nach(2, { aktiv: 's9_3' })).oskar);   // no talkers in the way of a running mission
});
test('die Wache antwortet auf die Entscheidungen', () => {
  const S = [{ mara: true }, { wand: true }, { eingang: 'haupttor' }, {}].map((m) => wacheSatz(nach(5, m), 'ruiz'));
  assert.equal(new Set(S).size, 4);
});
