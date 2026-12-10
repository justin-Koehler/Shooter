import test from 'node:test';
import assert from 'node:assert/strict';
import { sterne, par, serie, sternText } from '../quelle/sterne.js';
const m = { schritte: [{ typ: 'funk' }, { typ: 'kampf' }, { typ: 'halte', sekunden: 60 }, { typ: 'funk' }] };
test('Sterne: Zeit, Kombo, Gerettete', () => {
  assert.equal(par(m), 60 + 2 * 55 + 60);
  assert.equal(serie([1, 2, 3, 4, 8.5, 30]), 5);
  const s = sterne(m, { dauer: 100, finisher: 1, verloren: false, gefallen: false });
  assert.equal(s.n, 3); assert.equal(sternText(s.n), '★★★');
  assert.equal(sterne(m, { dauer: 999, abschuesse: [1, 30], verloren: true }).n, 0);
});
