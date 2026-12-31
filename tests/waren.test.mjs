import test from 'node:test';
import assert from 'node:assert/strict';
import { WAREN, MARKEN, LAEDEN, ANKAUF } from '../quelle/waren.js';
import { MOEBEL_LAEDEN } from '../quelle/stadt_laeden.js';

test('every good has a shop, a known brand, a price and an effect that leaves abilities alone', () => {
  assert.deepEqual(Object.keys(LAEDEN), Object.keys(MOEBEL_LAEDEN));
  assert.equal(new Set(WAREN.map((w) => w.id)).size, WAREN.length);
  const erlaubt = ['leben', 'schild', 'tempo', 'dauer', 'nurRuhe', 'sammeln', 'kosmetik'];
  for (const w of WAREN) {
    assert.ok(LAEDEN[w.laden] && MARKEN[w.marke] && w.preis > 0 && w.text, w.id);
    assert.ok(Object.keys(w.wirkung).every((s) => erlaubt.includes(s)), w.id);
    assert.equal('tempo' in w.wirkung, 'dauer' in w.wirkung, w.id);
  }
  assert.ok(ANKAUF.every((a) => a.preis > 0));
});
