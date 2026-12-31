import test from 'node:test';
import assert from 'node:assert/strict';
import { Dash, KUNDEN, LOKALE, PAUSE, lohn, trinkgeld } from '../quelle/dash.js';

test('pay and tip stay between 40 and 90', () => {
  for (const r of Object.values(LOKALE)) for (const k of KUNDEN) { const l = lohn(r.ort, k.ort); assert.ok(l >= 40 && l + 20 + 5 <= 90, k.id); }
});
test('pick up, hand over, rated by the time it took', () => {
  const d = new Dash(), q = d.nimm(0);
  assert.equal(d.gib(), null, 'nothing to hand over before the pick-up'); assert.deepEqual(d.angebote(), []);
  assert.ok(d.hole()); d.schritt(q.soll - 1);
  const r = d.gib(); assert.equal(r.sterne, 5); assert.equal(r.summe, q.lohn + 20); assert.equal(d.bewertung(), 5); assert.equal(d.gib(), null);
  assert.deepEqual(d.angebote(), []); d.schritt(PAUSE + 1); assert.equal(d.angebote().length, 3);
  assert.equal(new Dash(d.stand()).bewertung(), 5);
});
test('late means less tip', () => {
  assert.equal(trinkgeld(100, 100).tip, 20); assert.equal(trinkgeld(140, 100).tip, 10); assert.equal(trinkgeld(151, 100).tip, 0);
});
test('a wrong address sends one on, once; a cancelled order pays nothing', () => {
  const d = new Dash({ n: 1, sterne: 5 }), q = d.nimm(0);
  assert.equal(q.art, 'adresse'); d.hole(); const vorher = q.kunde.id;
  assert.equal(d.gib(), 'falsch'); assert.notEqual(d.lauf.kunde.id, vorher); assert.ok(d.gib().summe > 0);
  d.schritt(PAUSE + 1); d.nimm(0); d.lass(); assert.equal(d.lauf, null); assert.equal(d.n, 2);
});
