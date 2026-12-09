import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stimmKey, leseKopf } from '../quelle/stimme.js';
import { zeilen } from '../werkzeuge/stimmen_liste.mjs';

test('voice key: speaker + text hash, stable', () => {
  assert.equal(stimmKey('mara', 'Hello'), stimmKey('mara', 'Hello'));
  assert.notEqual(stimmKey('mara', 'Hello'), stimmKey('oskar', 'Hello'));
  assert.match(stimmKey('mara', 'Hello'), /^mara:[0-9a-f]{8}$/);
});

test('stimmen.bin has a recording for every chapter 1 line (run werkzeuge/stimmen.py after changing a line)', () => {
  const b = readFileSync(new URL('../stimmen.bin', import.meta.url));
  const { liste, daten } = leseKopf(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  const fehlt = zeilen().filter((z) => !liste[z.key]).map((z) => `${z.wer}: ${z.text}`);
  assert.deepEqual(fehlt, []);
  for (const [, [o, n, s]] of Object.entries(liste)) { assert.ok(daten + o + n <= b.length); assert.ok(s > 0.3 && s < 15); }
});
