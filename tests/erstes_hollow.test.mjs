// The first Hollow: the prompts come one at a time, and the lunge can be stepped aside from.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HOLLOW_ARTEN, HOLLOW_DENKEN } from '../quelle/hollow.js';
import { naechsterHinweis, HINWEIS_DAUER, HINWEISE } from '../quelle/erstes_hollow.js';

test('one prompt at a time, each once, only when it is of use', () => {
  const L = { gezeigt: new Set(), uhr: 0 }, ruhig = { getroffen: false, holtAus: false, weit: 10, hitze: 0 };
  assert.equal(naechsterHinweis(L, ruhig, 0.1).t, 'Aim and shoot');
  assert.equal(naechsterHinweis(L, { ...ruhig, holtAus: true }, 0.1), null, 'the first one still has its time');
  assert.equal(naechsterHinweis(L, { ...ruhig, holtAus: true }, HINWEIS_DAUER).t, 'Slide out of the way');
  assert.equal(naechsterHinweis(L, ruhig, HINWEIS_DAUER), null);
  assert.equal(HINWEISE.length, 5);
});

test('it crouches before it lunges, at a spot that does not follow you', () => {
  const a = HOLLOW_ARTEN.erster, g = { a, k: { x: 0, y: 0, z: 0 }, az: 'jagen', sieht: true, gier: 0 }, S = { e: [] }, sp = { x: 0, y: 0, z: -3, r: 0.4 };
  HOLLOW_DENKEN.erster(S, g, 0.02, sp, null, 3);
  assert.equal(g.az, 'ducken'); assert.ok(g.atVoll >= 0.8, 'long enough to see');
  sp.x = 5; HOLLOW_DENKEN.erster(S, g, 0.02, sp, null, 5.8);
  assert.deepEqual(g.landung, { x: 0, z: -3 });
});
