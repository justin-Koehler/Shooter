import test from 'node:test';
import assert from 'node:assert/strict';
import { Strasse, ARTEN, ERST, PAUSE, BLEIBT, finderlohn } from '../quelle/strasse.js';

const hier = [30, -20];
test('something happens nearby after a while, one thing at a time', () => {
  const s = new Strasse(() => 0.3);
  assert.equal(s.schritt(ERST - 1, hier, true), null); assert.equal(s.schritt(2, hier, true), 'neu');
  const q = s.jetzt, l = Math.hypot(q.ort[0] - hier[0], q.ort[1] - hier[1]); assert.ok(l > 22 && l < 95);
  assert.equal(s.schritt(1, hier, true), null); assert.equal(s.jetzt, q);
});
test('nothing while something else is going on; an ignored one goes away and another kind comes later', () => {
  const s = new Strasse(() => 0);
  assert.equal(s.schritt(ERST * 3, hier, false), null); s.schritt(ERST + 1, hier, true);
  const art = s.jetzt.art; assert.equal(s.schritt(BLEIBT + 1, hier, true), 'weg'); assert.equal(s.jetzt, null);
  s.schritt(PAUSE + 1, hier, true); assert.notEqual(s.jetzt.art, art);
});
test('one that the player has started stays', () => {
  const s = new Strasse(() => 0); s.schritt(ERST + 1, hier, true); s.jetzt.dran = true;
  assert.equal(s.schritt(BLEIBT * 2, hier, true), null); assert.ok(s.jetzt);
});
test('a started one is dropped once the player is far away', () => {
  const s = new Strasse(() => 0); s.schritt(ERST + 1, hier, true); s.jetzt.dran = true;
  assert.equal(s.schritt(1, [hier[0] + 600, hier[1]], true), 'weg');
});
test('pay as in the table', () => {
  assert.equal(finderlohn(0), 20); assert.equal(finderlohn(1), 150);
  assert.deepEqual([ARTEN.automat.lohn, ARTEN.dieb.lohn, ARTEN.unfall.lohn], [35, 60, 80]);
  assert.deepEqual(['hund', 'kind', 'foto', 'wagen', 'riss', 'roboter'].map((a) => ARTEN[a].lohn), [25, 120, 90, 100, 250, 180]);
  assert.equal(Object.keys(ARTEN).length, 14);
});
