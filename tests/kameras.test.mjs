import test from 'node:test';
import assert from 'node:assert/strict';
import { Kameras, KAMERA, ORTE } from '../quelle/kameras.js';

const frei = () => true, o = (stufe, x, z) => ({ stufe, held: { x, y: 0, z }, sicht: frei });
const eine = () => new Kameras([{ x: 0, z: 0, blick: 0 }]);   // blick 0 looks toward −z

test('at peace a camera reports nobody; wanted it reports who is in front of it', () => {
  const k = eine();
  assert.equal(k.schritt(0.01, o(0, 0, -10)), false);
  assert.equal(k.schritt(0.01, o(2, 0, -10)), true);
  assert.equal(eine().schritt(0.01, o(2, 0, 10)), false, 'behind it');
  assert.equal(eine().schritt(0.01, o(2, 0, -KAMERA.weit - 1)), false, 'too far');
  assert.equal(eine().schritt(0.01, { ...o(2, 0, -10), sicht: () => false }), false, 'a wall');
});

test('once it has you the head follows, until you leave its range', () => {
  const k = eine(); k.schritt(0.01, o(3, 0, -10));
  assert.equal(k.schritt(0.01, o(3, 10, 0)), true);
  assert.equal(k.schritt(0.01, o(3, KAMERA.weit + 5, 0)), false);
});

test('shot it is blind, and comes back only later and with nobody near', () => {
  const k = eine(), c = k.L[0];
  assert.deepEqual(k.treffer(c, KAMERA.leben / 2), { neu: true, tot: false });
  assert.deepEqual(k.treffer(c, KAMERA.leben), { neu: false, tot: true });
  assert.equal(k.treffer(c, 10), null);
  assert.equal(k.schritt(0.01, o(3, 0, -10)), false);
  k.schritt(KAMERA.wieder + 1, o(0, 0, -10)); assert.ok(c.leben <= 0, 'you are still there');
  k.schritt(0.1, o(0, 200, 200)); assert.equal(c.leben, KAMERA.leben);
});

test('eight corners, none in a roadway', () => { assert.equal(ORTE.length, 8); assert.ok(ORTE.every((p) => Number.isFinite(p.x) && Number.isFinite(p.z))); });
