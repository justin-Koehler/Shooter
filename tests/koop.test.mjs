import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bildDerSchlacht, Spiegel } from '../quelle/koop.js';
import { Schlacht } from '../quelle/gegner.js';

const raum = { bewege() {}, strahl() { return null; }, bodenStrahl() { return Infinity; }, sicht() { return true; } };
const S0 = () => { let i = 0; return new Schlacht(raum, () => ((i = (i * 9301 + 49297) % 233280) / 233280)); };

test('Spiegel: Gast baut die Roboter des Wirts nach, Tote verschwinden mit Ende', () => {
  const A = S0(), B = S0(), sp = new Spiegel();
  A.setze('laeufer', 5, 5); A.setze('spaeher', -3, 8);
  const setze = (art, x, z) => B.setze(art, x, z);
  assert.deepEqual(sp.wende(B, bildDerSchlacht(A), 1, setze), []);
  assert.equal(B.gegner.length, 2);
  assert.deepEqual(B.gegner.map((g) => g.fern).sort(), A.gegner.map((g) => g.nr).sort());
  // the host loses one (it died), the other one is simply removed (no end)
  const tot = A.gegner[0].nr; A.gegner.splice(0, 1);
  const fort = sp.wende(B, bildDerSchlacht(A, [], [tot]), 1.1, setze);
  assert.equal(fort.length, 1); assert.equal(fort[0].fern, tot); assert.equal(B.gegner.length, 1);
  A.gegner.length = 0;
  assert.equal(sp.wende(B, bildDerSchlacht(A), 1.2, setze).length, 0, 'aufgeräumt: kein Knall');
  assert.equal(B.gegner.length, 0);
});

test('Spiegel: vom Gast getötet bleibt weg, bis der Wirt zustimmt', () => {
  const A = S0(), B = S0(), sp = new Spiegel();
  A.setze('laeufer', 0, 0);
  const setze = (art, x, z) => B.setze(art, x, z);
  sp.wende(B, bildDerSchlacht(A), 1, setze);
  const g = B.gegner[0]; sp.getoetet(g, 1); B.gegner.length = 0;
  sp.wende(B, bildDerSchlacht(A), 1.3, setze);
  assert.equal(B.gegner.length, 0, 'kommt nicht kurz zurück');
  sp.wende(B, bildDerSchlacht(A), 3, setze);
  assert.equal(B.gegner.length, 1, 'der Wirt sagt: lebt noch – dann wieder da');
});

test('Roboter jagen den näheren Spieler, mit Zögern', () => {
  const S = S0(), g = S.setze('laeufer', 0, 0);
  const held = { x: 10, z: 0, y: 0, r: 0.36, h: 1.8 }, p = { x: 8, z: 0, y: 0, r: 0.36, h: 1.8, partner: true };
  S.partner = p;
  assert.equal(S._jagd(g, held), held, 'kaum näher: bleibt beim Wirt');
  p.x = 4; assert.equal(S._jagd(g, held), p, 'deutlich näher: wechselt');
  p.x = 9; assert.equal(S._jagd(g, held), p, 'bleibt dran');
  p.tot = true; assert.equal(S._jagd(g, held), held, 'gefallener Partner: zurück zum Wirt');
});

test('Geschosse treffen auch den Partner und melden es', () => {
  const S = S0();
  const held = { x: 50, z: 0, y: 0, r: 0.36, h: 1.8 }, p = { x: 5, z: 0, y: 0, r: 0.36, h: 1.8, partner: true };
  S.geschosse.push({ x: 0, y: 1, z: 0, vx: 40, vy: 0, vz: 0, schaden: 10, rest: 3, art: 'bolzen', ziel: null });
  S.e = []; for (let i = 0; i < 10; i++) S.fliegen(0.03, [held, p], null);
  const t = S.e.find((e) => e.typ === 'spielerTreffer');
  assert.ok(t && t.partner, 'Treffer am Partner');
});
