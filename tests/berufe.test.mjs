// Player's table: the robots are the city's work crews.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Schlacht } from '../quelle/gegner.js';
import { Raum } from '../quelle/kollision.js';

const held = (x, z) => ({ x, y: 0, z, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true });

test('Walker says "Please step back." when it spots you', () => {
  const S = new Schlacht(new Raum([]), () => 0.5);
  const g = S.setze('laeufer', 0, 0); g.zustand = 'jagt'; g.k.y = 0; g.sichtUhr = 0;
  let sagt = false;
  for (let i = 0; i < 10; i++) { S.schritt(0.05, held(0, 15), []); if (S.e.some((e) => e.typ === 'spricht')) sagt = true; }
  assert.ok(sagt);
});

test('Scout measures you, then calls the crews to you', () => {
  const S = new Schlacht(new Raum([]), () => 0.5);
  const s = S.setze('spaeher', 0, 0); s.zustand = 'jagt'; s.sichtUhr = 0;
  const w = S.setze('laeufer', 40, 0); w.zustand = 'jagt'; w.k.y = 0;
  let gemeldet = false;
  for (let i = 0; i < 40; i++) { S.schritt(0.05, held(0, 20), []); if (S.e.some((e) => e.typ === 'gemeldet')) gemeldet = true; }
  assert.ok(gemeldet, 'the scout reports');
  assert.ok(w.gemeldet > 0, 'the walker got the call');
});
