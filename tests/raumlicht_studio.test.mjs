// the studio's light (raumlicht_studio.js) carries the house's place as numbers: they must be the ones of the plan
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAEUSER, lage } from '../quelle/brooklynplan.js';
import { STUDIO_RAUM } from '../quelle/raumlicht_studio.js';

test('studio light lies in Blue Note Records', () => {
  const h = HAEUSER.find((q) => q.id === 'musik'), S = STUDIO_RAUM.h.S[0];
  assert.ok(Math.hypot(S.a[0] - h.x, S.a[1] - h.z) < 0.02);
  assert.ok(Math.abs(Math.atan2(S.nx, S.nz) - lage(h).a) < 0.002);
});
