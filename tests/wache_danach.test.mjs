import test from 'node:test';
import assert from 'node:assert';
import { danach, meldung, ENTDECKEN, MASCHINE, MELDUNGEN, PAUSE, SPRECHER } from '../quelle/wache_danach.js';
import { DEPOT } from '../quelle/brooklynwacheplan.js';

test('the station changes with the end of Seven Seconds, not in a replay of the first missions', () => {
  assert.equal(danach({ fertig: { first: 1 }, aktiv: null }), false);
  assert.equal(danach({ fertig: { sekunden: 1 }, aktiv: null }), true);
  assert.equal(danach({ fertig: { sekunden: 1 }, aktiv: 'lockdown' }), true);
  assert.equal(danach({ fertig: { sekunden: 1 }, aktiv: 'first' }), false);
});
test('the radio speaks only to somebody near, with a pause in between', () => {
  const r = { t: 2, n: 0 };
  assert.equal(meldung(r, 60, false), null);
  assert.equal(meldung(r, 2, true), MELDUNGEN[0]);
  assert.equal(meldung(r, PAUSE - 1, true), null);
  assert.equal(meldung(r, 1, true), MELDUNGEN[1]);
  assert.ok(SPRECHER.radio);
});
test('everything to discover is inside the station', () => {
  for (const [, x, z] of ENTDECKEN) assert.ok(x > DEPOT.x0 && x < DEPOT.x1 && z > DEPOT.z0 && z < DEPOT.z1);
  assert.match(ENTDECKEN[MASCHINE][0], /coffee/);
});
