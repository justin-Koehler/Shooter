import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DAUER, STIMMEN, weltTempo, neueSekunden } from '../quelle/risssequenz.js';
import { stimmKey } from '../quelle/stimme.js';

test('die Welt bremst in gut einer Sekunde bis zum Stillstand und läuft danach wieder', () => {
  assert.equal(DAUER, 7); assert.equal(weltTempo(0), 1); assert.ok(weltTempo(0.6) < 0.6); assert.ok(weltTempo(3) < 0.01); assert.equal(weltTempo(7), 1);
});
test('jede der sieben Sekunden beginnt genau einmal, auch bei Rucklern', () => {
  for (const dt of [1 / 60, 0.4, 2.3]) { const L = []; let t = -1e-6, alt = t; for (t = 0; t < DAUER; t += dt) { L.push(...neueSekunden(alt, t)); alt = t; } L.push(...neueSekunden(alt, DAUER - 1e-9)); assert.deepEqual(L, [1, 2, 3, 4, 5, 6, 7], `dt ${dt}`); }
});
test('die Stimmen der sechsten Sekunde sind alle aufgenommen', () => {
  const liste = JSON.parse(readFileSync(new URL('../stimmen.json', import.meta.url)));
  assert.ok(STIMMEN.length > 1);
  for (const [wer, text] of STIMMEN) assert.ok(liste[stimmKey(wer, text)], `${wer}: ${text}`);
});
