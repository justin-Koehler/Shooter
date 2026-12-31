// The rescue of First Response: the steps are in the mission, the hand-over needs two knocks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Lastuebergabe, KLOPF_FENSTER, RETTUNG, ZEILEN } from '../quelle/rettung.js';
import { FIRST } from '../quelle/erste_first.js';

test('the weight changes hands only after two knocks in a row', () => {
  const u = new Lastuebergabe();
  assert.equal(u.druecke(), 'greifen');
  assert.equal(u.druecke(), 'klopf');
  assert.equal(u.schritt(KLOPF_FENSTER + 0.1), true, 'one knock alone runs out');
  assert.equal(u.druecke(), 'klopf');
  assert.equal(u.schritt(1), false);
  assert.equal(u.druecke(), 'uebergeben');
  assert.equal(u.druecke(), null);
});

test('flames, door, weight, driver: First Response plays them in this order', () => {
  assert.deepEqual(RETTUNG.map((s) => s.szene || s.typ), ['tue', 'tuer', 'last', 'trage']);
  assert.ok(RETTUNG.every((s) => FIRST.schritte.includes(s)));
  assert.ok(ZEILEN.every(([, text]) => text.length <= 170));
});
