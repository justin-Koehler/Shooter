import test from 'node:test';
import assert from 'node:assert/strict';
import { Auftraege, ZIELE, KOEPFE, PAUSE, lieferLohn } from '../quelle/auftraege.js';

test('pay stays inside the table', () => {
  for (const z of ZIELE) { const l = lieferLohn(z.ort); assert.ok(l >= 50 && l <= 120, z.id); }
  for (const k of KOEPFE) assert.ok(k.lohn >= 80 && k.lohn <= 250, k.art);
});
test('one job per counter, paid once, then a break and another one', () => {
  const a = new Auftraege(), erst = a.nimm('liefern');
  assert.equal(a.angebot('liefern'), null); assert.equal(a.nimm('liefern'), null);
  assert.ok(a.nimm('jagen'), 'a bounty runs next to the parcel');
  assert.equal(a.fertig('liefern'), erst.lohn); assert.equal(a.fertig('liefern'), 0);
  assert.equal(a.angebot('liefern'), null); a.schritt(PAUSE + 1);
  assert.notEqual(a.angebot('liefern').id, erst.id);
});
test('a job given back pays nothing', () => {
  const a = new Auftraege(); a.nimm('jagen'); a.lass('jagen'); assert.equal(a.fertig('jagen'), 0); assert.equal(a.angebot('jagen'), null);
});
