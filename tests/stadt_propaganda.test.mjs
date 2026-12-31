import test from 'node:test';
import assert from 'node:assert/strict';
import { HAEUSER, setzeGross } from '../quelle/brooklynplan.js';
import { SCHIRME, orte, Durchsagen, DURCHSAGEN, ANSAGE, LAUTSPRECHER } from '../quelle/stadt_propaganda.js';

setzeGross();

test('propaganda hangs on houses that stand on the big map; little before the rift, much after', () => {
  for (const [id] of SCHIRME) assert.ok(HAEUSER.some((h) => h.id === id), id);
  const { vor, dann } = orte();
  assert.ok(vor.length >= 2 && vor.every((q) => q.name === 'pr_heim'));
  assert.ok(dann.length > vor.length * 5);
});

test('announcements: only near a loudspeaker, only when nothing else is going on, with a pause between', () => {
  const d = new Durchsagen(), [x, z] = LAUTSPRECHER[0];
  assert.equal(d.schritt(999, x + 500, z, true), null);
  assert.equal(d.schritt(999, x, z, false), null);
  assert.equal(d.schritt(ANSAGE.erste, x, z, true), DURCHSAGEN[0]);
  assert.equal(d.schritt(ANSAGE.pause - 1, x, z, true), null);
  assert.equal(d.schritt(1, x, z, true), DURCHSAGEN[1]);
});
