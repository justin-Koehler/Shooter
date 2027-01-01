// After the rift: control comes back in steps, and every line has a speaker.
import test from 'node:test';
import assert from 'node:assert/strict';
import { aufstehen, AUFSTEHEN, ZEILEN, SPRECHER } from '../quelle/nach_dem_riss.js';

test('lying, rising, then control in steps', () => {
  assert.deepEqual(aufstehen(0), { hoch: 0, tempo: 0, fertig: false });
  const oben = aufstehen(AUFSTEHEN.liegt + AUFSTEHEN.hoch);
  assert.equal(oben.hoch, 1); assert.equal(oben.tempo, 0.35); assert.equal(oben.fertig, false);
  const ende = aufstehen(AUFSTEHEN.liegt + AUFSTEHEN.hoch + AUFSTEHEN.kehrt);
  assert.equal(ende.tempo, 1); assert.equal(ende.fertig, true);
});

test('every line has a known speaker', () => {
  for (const [wer] of Object.values(ZEILEN)) assert.ok(wer === 'funke' || SPRECHER[wer], wer);
});
