import test from 'node:test';
import assert from 'node:assert/strict';
import { leer, lies } from '../quelle/geld.js';
import { WOHNUNGEN, stufe, baueAus } from '../quelle/wohnung.js';

test('a flat: buy, furnish, done; no money, nothing happens; it stays in the save', () => {
  const s = leer(), [kauf, moebel] = WOHNUNGEN.zimmer.stufen;
  assert.equal(baueAus(s, 'zimmer'), 'teuer'); assert.equal(stufe(s, 'zimmer'), 0);
  s.bar = kauf.preis + moebel.preis;
  assert.equal(baueAus(s, 'zimmer'), 'ok'); assert.equal(baueAus(s, 'zimmer'), 'ok'); assert.equal(baueAus(s, 'zimmer'), 'fertig');
  assert.equal(s.bar, 0); assert.equal(stufe(lies(JSON.stringify(s)), 'zimmer'), 2);
});
test('furniture and the places one stands at lie inside the room', () => {
  for (const w of Object.values(WOHNUNGEN)) {
    const [x0, x1, z0, z1] = w.raum, drin = (x, z) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
    for (const [a, b, c, d] of Object.values(w.moebel)) assert.ok(drin(a, c) && drin(b, d));
    for (const [x, z] of [w.innen, w.bett, w.plan]) assert.ok(drin(x, z) && !Object.values(w.moebel).some(([a, b, c, d]) => x > a && x < b && z > c && z < d));
  }
});
