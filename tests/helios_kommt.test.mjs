// HELIOS arrives: the squad changes to a free place, never one a Hollow stands next to.
import test from 'node:test';
import assert from 'node:assert/strict';
import { neueDeckung, DECKUNG, bahrePunkte, BAHRE } from '../quelle/helios_kommt.js';
import { SEKUNDEN } from '../quelle/erste_sekunden.js';

test('cover is the nearest free place away from the Hollow', () => {
  const orte = [[0, 0], [5, 0], [20, 0]], r = { x: 0, z: 0 };
  assert.deepEqual(neueDeckung(r, [[0, 0]], [{ k: { x: 6, z: 0 } }], orte), [20, 0]);
  assert.equal(neueDeckung(r, orte, [], orte), null);
  assert.ok(DECKUNG.length >= 5);
});

test('arrival, fight and radio come between the station and the fence', () => {
  const was = SEKUNDEN.schritte.flatMap((s) => s.ereignis || []).map((e) => e.was);
  assert.ok(was.indexOf('helios') < was.indexOf('heliosangriff') && was.indexOf('heliosangriff') < was.indexOf('haende') && was.indexOf('haende') < was.indexOf('zaun'));
});

test('the wounded man is carried by two: the stretcher lies between Jonas and the robot', () => {
  const s = SEKUNDEN.schritte.find((q) => q.szene === 'bahre');
  assert.equal(s.helios, 'tragen');
  const P = bahrePunkte({ x: 10, z: 20 }, 0);   // looking north (-z)
  assert.deepEqual(P.mitte, [10, 20 - (BAHRE.nah + BAHRE.fern) / 2]);
  assert.ok(P.nah[1] > P.mitte[1] && P.fern[1] < P.mitte[1] && P.traeger[1] < P.fern[1]);
});
