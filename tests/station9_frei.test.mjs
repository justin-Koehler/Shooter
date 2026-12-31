// Station 9 builds its own open world without paid jobs and without DASH: with no mission running, the calls of
// offenspiel.js must get along without them (they threw in every picture, after mission 4 for example).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Station9, Welt9 } from '../quelle/station9spiel.js';
import { leer9 } from '../quelle/station9.js';

test('signs, map and prompt work with no mission running', () => {
  const s = leer9(); s.fertig = { s9_1: 1, s9_2: 1, s9_3: 1, s9_4: 1 };
  const o = Object.assign(Object.create(Station9.prototype), {
    w: new Welt9(s), ein: { jetzt: null }, rennen: null, zielZeichen: null, amZeichen: null, ruiz: null, ruizDrin: false,
    bild: { schild() {}, dinge: [] }, handel: { nah: () => null }, leben: { nah: () => null, halle: () => [] },
    d: { handy: false, taste: () => 'F', lauf: { art: 'offen' }, spieler: { k: { x: 0, y: 0, z: 0 } }, spiel: { heldId: 'funke' } },
  });
  assert.deepEqual(o._zeichen().map((q) => q.id), ['s9_5']);
  o._schilder([0, 0]);
  assert.equal(o._reden([0, 0]), null);
});
test('the frame step does not ask for them either', () => {
  assert.doesNotMatch(readFileSync(new URL('../quelle/offenspiel.js', import.meta.url), 'utf8'), /this\.(auftraege|dash|strasse)\.(schritt|schilder|nah|zeichen)\(/);
});
