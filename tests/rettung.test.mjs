// The rescue of First Response: the steps are in the mission, the hand-over needs two knocks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Lastuebergabe, KLOPF_FENSTER, RETTUNG, ZEILEN } from '../quelle/rettung.js';
import { loeschen, trifft } from '../quelle/unfallbrand.js';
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

test('the engine fire goes out under water that hits it, and catches again without', () => {
  assert.ok(trifft([7, 10], Math.PI / 2, [2.4, 10]) && !trifft([7, 10], -Math.PI / 2, [2.4, 10]) && !trifft([20, 10], Math.PI / 2, [2.4, 10]));
  let glut = 1;
  for (let t = 0; t < 3; t += 0.1) glut = loeschen(glut, true, 0.1);
  assert.ok(glut > 0.4 && glut < 0.7);
  assert.ok(loeschen(glut, false, 1) > glut);
  for (let t = 0; t < 10; t += 0.1) glut = loeschen(glut, true, 0.1);
  assert.equal(loeschen(glut, false, 5), 0, 'out stays out');
});

test('flames, door, weight, driver: First Response plays them in this order', () => {
  assert.deepEqual(RETTUNG.map((s) => s.szene || s.typ), ['loeschen', 'bringen', 'bringen', 'tuer', 'last', 'trage']);
  assert.ok(RETTUNG.every((s) => FIRST.schritte.includes(s)));
  assert.ok(ZEILEN.every(([, text]) => text.length <= 170));
});
