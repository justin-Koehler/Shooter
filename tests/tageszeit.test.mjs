import test from 'node:test';
import assert from 'node:assert/strict';
import { Tagesuhr, Stadtwetter, STUNDEN, WETTERLAGEN, TAGESLAENGE } from '../quelle/tageszeit.js';
import { PHASEN } from '../quelle/malerhimmel.js';

test('the day: every hour has a sky, a change never jumps, midnight closes the circle', () => {
  assert.ok(TAGESLAENGE >= 3600 && TAGESLAENGE <= 5400); for (const [, n] of STUNDEN) assert.ok(PHASEN[n], n);
  const u = new Tagesuhr(0); let alt = null; for (let h = 0; h < 24; h += 0.05) { u.stunde = h; const l = u.lage(), hell = PHASEN[l.von].licht[0] + (PHASEN[l.nach].licht[0] - PHASEN[l.von].licht[0]) * l.k; if (alt !== null) assert.ok(Math.abs(hell - alt) < 0.08, 'jump at ' + h); alt = hell; }
  u.stunde = 23.99; u.schritt(TAGESLAENGE / 24); assert.ok(u.stunde > 0.9 && u.stunde < 1.1); u.steht = true; u.schritt(100); assert.ok(u.stunde < 1.1);
});
test('the weather: all kinds come, values stay in range, lightning only in storms, fixed weather stays', () => {
  let s = 5; const w = new Stadtwetter(() => (s = (s * 16807) % 2147483647) / 2147483647), da = new Set();
  for (let i = 0; i < 400000; i++) { const b = w.schritt(0.5); da.add(w.art); for (const k of ['trueb', 'regen', 'nebel', 'wind']) assert.ok(w.jetzt[k] >= 0 && w.jetzt[k] <= 1); if (b) assert.ok(w.jetzt.blitz >= 1); }
  assert.deepEqual([...da].sort(), Object.keys(WETTERLAGEN).sort());
  w.setze('nebel', true, true); for (let i = 0; i < 4000; i++) w.schritt(1); assert.equal(w.art, 'nebel'); assert.equal(w.jetzt.nebel, WETTERLAGEN.nebel.nebel);
});
