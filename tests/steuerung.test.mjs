import test from 'node:test';
import assert from 'node:assert/strict';
import { totzone, kurve } from '../quelle/controller.js';
import { STANDARD, tausche, ladeBelegung } from '../quelle/eingabe.js';
import { Blaster } from '../quelle/blaster.js';

test('Totzone ist rund und läuft von 0 bis 1', () => {
  assert.deepEqual(totzone(0.1, 0.1), [0, 0]);
  assert.deepEqual(totzone(1, 0), [1, 0]);
  assert.ok(totzone(0.16, 0)[0] < 0.02);
  assert.ok(Math.hypot(...totzone(1, 1)) <= 1.0001);
});
test('Ansprechkurve: fein in der Mitte, voll am Rand, Richtung bleibt', () => {
  assert.deepEqual(kurve(0, 0), [0, 0]);
  assert.ok(kurve(0.5, 0)[0] < 0.5);
  assert.deepEqual(kurve(-1, 0), [-1, 0]);
  const [x, y] = kurve(0.3, 0.3); assert.equal(x, y);
});
test('doppelt belegte Taste tauscht, Escape bleibt frei', () => {
  const b = tausche(STANDARD, 'sprung', 'KeyR');
  assert.equal(b.sprung, 'KeyR'); assert.equal(b.nachladen, 'Space');
  assert.equal(tausche(STANDARD, 'sprung', 'Escape'), STANDARD);
  assert.deepEqual(ladeBelegung(JSON.stringify(b)), b);
  assert.deepEqual(ladeBelegung('kaputt'), STANDARD);
  assert.deepEqual(ladeBelegung(null), STANDARD);
});
test('ohne Selbstnachladen klickt das leere Magazin je Abzug einmal', () => {
  const w = new Blaster({ magazin: 1, takt: 0.1, ladezeit: 1 });
  Blaster.selbst = false;
  try {
    assert.equal(w.schritt(0.02, true, false), 1); assert.equal(w.laedt, false);
    w.schritt(0.02, false, false); w.schritt(0.02, true, false); assert.equal(w.klick, true);
    w.schritt(0.02, true, false); assert.equal(w.klick, false);
    w.schritt(0.02, false, true); assert.equal(w.laedt, true);
  } finally { Blaster.selbst = true; }
});
