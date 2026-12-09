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

test('Walkers come in pairs: one secures the corner, the other goes in', () => {
  const S = new Schlacht(new Raum([]), () => 0.5);
  const a = S.setze('laeufer', 0, 0), b = S.setze('laeufer', 3, 0), c = S.setze('laeufer', 6, 0);
  assert.equal(a.partner, b); assert.equal(b.partner, a); assert.equal(c.partner, undefined);
  assert.equal(a.rolle, 'sichert'); assert.equal(b.rolle, 'geht');
  for (const g of [a, b]) { g.zustand = 'jagt'; g.k.y = 0; g.sichtUhr = 0; g.feuerUhr = 99; }
  S.gegner.splice(2, 1);
  for (let i = 0; i < 80; i++) S.schritt(0.05, held(1.5, 30), []);
  assert.ok(Math.hypot(a.k.x - 0, a.k.z - 0) < 0.6, 'the securing one holds its corner');
  assert.ok(b.k.z > 12, 'the other one goes in');
});

test('when the partner falls, the securing Walker moves again', () => {
  const S = new Schlacht(new Raum([]), () => 0.5);
  const a = S.setze('laeufer', 0, 0), b = S.setze('laeufer', 3, 0);
  for (const g of [a, b]) { g.zustand = 'jagt'; g.k.y = 0; g.sichtUhr = 0; g.feuerUhr = 99; }
  b.leben = 0; b.zustand = 'tot';
  for (let i = 0; i < 80; i++) S.schritt(0.05, held(0, 30), []);
  assert.ok(a.k.z > 5);
});

test('Breaker tears down your cover and never hits you directly', () => {
  const S = new Schlacht(new Raum([]), () => 0.5);
  const g = S.setze('brecher', 0, 0); g.zustand = 'jagt'; g.k.y = 0; g.sichtUhr = 0;
  const kiste = { x: 0, z: 14, r: 0.8 };
  S.deckung = [kiste];
  let abriss = null, treffer = 0;
  for (let i = 0; i < 200 && !abriss; i++) {
    S.schritt(0.05, held(0, 17), []);
    for (const e of S.e) { if (e.typ === 'abriss') abriss = e; if (e.typ === 'spielerTreffer') treffer++; }
  }
  assert.ok(abriss, 'it tore the cover down');
  assert.equal(abriss.d, kiste); assert.ok(kiste.weg);
  assert.ok(abriss.rz > 0.9, 'pushed away from the Breaker');
  assert.equal(treffer, 0, 'the player behind the cover is not hit');
});

test('Breaker with no cover to tear down waits near you without hitting', () => {
  const S = new Schlacht(new Raum([]), () => 0.5);
  const g = S.setze('brecher', 0, 0); g.zustand = 'jagt'; g.k.y = 0; g.sichtUhr = 0;
  S.deckung = [{ x: 50, z: 50, r: 1 }];   // too far from the player
  let treffer = 0;
  for (let i = 0; i < 200; i++) { S.schritt(0.05, held(0, 15), []); treffer += S.e.filter((e) => e.typ === 'spielerTreffer').length; }
  assert.equal(treffer, 0);
  assert.ok(Math.hypot(g.k.x, g.k.z - 15) < 6, 'it stays close');
});

test('the hammer hurts you if you stand where it lands', () => {
  const S = new Schlacht(new Raum([]), () => 0.5);
  const g = S.setze('brecher', 0, 0); g.zustand = 'jagt'; g.k.y = 0; g.sichtUhr = 0;
  S.deckung = [{ x: 0, z: 6, r: 0.6 }];
  let treffer = 0;
  for (let i = 0; i < 200; i++) { S.schritt(0.05, held(0.6, 4.6), []); treffer += S.e.filter((e) => e.typ === 'spielerTreffer').length; }
  assert.ok(treffer > 0);
});
