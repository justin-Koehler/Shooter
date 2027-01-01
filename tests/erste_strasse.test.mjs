import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ORTE, entlang, zugVorbei } from '../quelle/erste_strasse.js';
import { Hochbahn } from '../quelle/hochbahn.js';
import { raumB } from './brooklynlauf.mjs';

test('the cyclist swerves round the van and ends up at the kerb', () => {
  const [, steht] = ORTE.lieferwagen;
  for (let s = 0; s < 40; s += 0.25) { const p = entlang(ORTE.radweg, s); assert.ok(Math.hypot(p.x - steht[0], p.z - steht[1]) > 2, `too close at ${s} m`); }
  assert.equal(entlang(ORTE.radweg, 99).ende, true);
});

test('a train is on its way to the station when the run begins', () => {
  const bahn = new Hochbahn({ raum: raumB() });
  assert.ok(zugVorbei(bahn));
  assert.ok(bahn.zuege.some((z) => { const d = z.g._mod(z.g.nah(...ORTE.bahnsteig, {}).s - z.s); return d > 40 && d < 90; }));
});
