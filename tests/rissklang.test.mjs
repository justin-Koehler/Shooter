// Riss-Klang: Auftauchen und Verschwinden je einmal, beim Stehen nur einzelne Schwellen, weit weg Stille.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rissKlang } from '../quelle/rissklang.js';

const attrappe = () => {
  const L = [], k = { ctx: {}, knister: {}, L, als: (g, p, fn) => fn(), _frei: () => true, _kanal: (weit, R) => weit < R ? {} : null };
  k._ton = (form, f0, f1, dauer, laut) => { assert.ok(f0 > 0 && f1 > 0 && dauer > 0 && laut > 0); L.push(f0); };
  k._stoss = (dauer, f, laut) => { assert.ok(dauer > 0 && f > 0 && laut > 0); L.push(f); };
  return k;
};
const wand = (x = 0) => ({ netz: { position: { x, z: 0 } }, steht: false });

test('a rift wall sounds when it rises and when it goes, not every frame', () => {
  const k = attrappe(), r = rissKlang(k, () => 0.5), q = wand(3), schritt = () => { const n = k.L.length; r.schritt(0.016, [q], [0, 0]); return k.L.length - n; };
  assert.equal(schritt(), 0);
  q.steht = true; assert.ok(schritt() > 10);
  assert.equal(schritt(), 0);
  q.steht = false; assert.equal(schritt(), 3);
});

test('a standing wall swells now and then; out of reach there is silence', () => {
  const k = attrappe(), r = rissKlang(k, () => 0.5), nah = wand(3); nah.steht = true;
  for (let t = 0; t < 10; t += 0.1) r.schritt(0.1, [nah], [0, 0]);
  const viel = k.L.length; assert.ok(viel > 0 && viel < 60, 'layers ' + viel);
  const fern = attrappe(), f = wand(80); f.steht = true; rissKlang(fern).schritt(1, [f], [0, 0]);
  assert.equal(fern.L.length, 0);
});
