import test from 'node:test';
import assert from 'node:assert/strict';
import { Schrott, ORTE, FUNDE, LIEGT, NACHSCHUB, fundArt } from '../quelle/schrott.js';
import { BEUTE, gesucht, GESUCHT_PLUS } from '../quelle/geld.js';
import { stelleBei } from '../quelle/handel.js';

test('every find has a price; rift fragments only once the rift is open', () => {
  for (const id of Object.keys(FUNDE)) assert.ok(BEUTE[id], id);
  for (let r = 0; r < 1; r += 0.005) assert.notEqual(fundArt(r), 'rissfragment');
  assert.equal(fundArt(0.999999, true), 'prototyp');
});
test('so many lie about, a picked one is replaced later, never right beside the player', () => {
  let n = 0; const s = new Schrott(() => ((n += 0.37) % 1)), hier = ORTE[0];
  for (let i = 0; i < 40; i++) s.schritt(0.1, hier, false);
  assert.equal(s.liegt.size, LIEGT); assert.ok(!s.liegt.has(0));
  const [i] = s.liegt.keys(); assert.ok(s.nimm(i)); assert.equal(s.nimm(i), null);
  assert.equal(s.schritt(NACHSCHUB - 1, hier, false), false); assert.equal(s.schritt(2, hier, false), true); assert.equal(s.liegt.size, LIEGT);
});
test('nothing lies at a counter', () => { for (const [x, z] of ORTE) assert.equal(stelleBei(x, z), null, `${x} ${z}`); });
test('one kind a week is wanted', () => {
  const woche = 7 * 864e5, a = gesucht(0), b = gesucht(woche);
  assert.ok(BEUTE[a] && BEUTE[b] && a !== b); assert.ok(GESUCHT_PLUS > 1);
});
