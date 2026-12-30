import test from 'node:test'; import assert from 'node:assert';
import { ENTDECKUNGEN, entdecke } from '../quelle/entdeckungen.js';

test('a discovery is said once per hero, only after its mission', () => {
  const s = { gesagt: {} }, w = { s, fertig: () => true }, e = ENTDECKUNGEN[0], [x, z] = e.ort;
  assert.strictEqual(entdecke({ s, fertig: () => false }, 'funke', x, z), null);
  assert.strictEqual(entdecke(w, 'funke', x, z), e.satz.funke);
  assert.strictEqual(entdecke(w, 'funke', x, z), null);
  assert.strictEqual(entdecke(w, 'ori', x, z), e.satz.ori);
  assert.strictEqual(entdecke(w, 'patch', x, z), null);
  assert.strictEqual(entdecke(w, 'funke', x + 500, z), null);
});
