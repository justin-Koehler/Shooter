import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sendung } from '../quelle/sendung.js';
import { ZEITEN } from '../quelle/himmel.js';

test('Sendung läuft so lange wie die Zeile und geht dann aus', () => {
  const s = new Sendung();
  assert.equal(s.an, false); assert.equal(s.schritt(0.1), false);
  s.zeige(1, 'Good evening.');
  assert.ok(s.an && s.schritt(0.5) && s.text === 'Good evening.');
  s.schritt(0.6); assert.equal(s.an, false);
  s.zeige(5); s.aus(); assert.equal(s.an, false);
});

test('Nächte haben Mond und Sterne; Stromausfall ohne Stadtglühen', () => {
  for (const n of ['nacht', 'fest', 'stromlos']) assert.ok(ZEITEN[n].mond && ZEITEN[n].sterne >= 0.8, n);
  assert.ok(ZEITEN.nacht.glut && !ZEITEN.stromlos.glut && !ZEITEN.tag.mond);
});
