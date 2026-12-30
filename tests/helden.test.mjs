import test from 'node:test';
import assert from 'node:assert/strict';
import { HELDEN, HELDEN_LISTE, imSchlag } from '../quelle/helden.js';
import { Held } from '../quelle/held.js';
import { Schlacht } from '../quelle/gegner.js';

const lauf = (obj, sek, e, dt = 1 / 60) => { const alle = []; for (let t = 0; t < sek; t += dt) alle.push(...obj.schritt(dt, typeof e === 'function' ? e(t) : e)); return alle; };
const raum = { bewege(k, dx, dz) { k.x += dx; k.z += dz; }, sicht: () => true, strahl: () => null, bodenStrahl: () => Infinity };

test('die Helden mit eigenen Werten, alle Pflichtfelder da', () => {
  assert.deepEqual(HELDEN_LISTE, ['funke', 'ballast', 'patch', 'chalk', 'ori']);   // Button: locked for now (Justin 30.12.)
  for (const id of HELDEN_LISTE) {
    const h = HELDEN[id];
    for (const f of ['name', 'titel', 'farbe', 'leben', 'ruestung', 'lauf', 'renn', 'waffe', 'kraft', 'text', 'werte', 'tasten']) assert.ok(h[f] !== undefined, `${id}.${f}`);
  }
});

test('Schlagbereich: nur vor dem Helden, nahe zuerst, Drohnen nur mit dem Haken', () => {
  const S = new Schlacht(raum, () => 0.5);
  const vorn = S.setze('laeufer', 0, -2.5), hinten = S.setze('laeufer', 0, 3), weit = S.setze('laeufer', 0, -9), drohne = S.setze('spaeher', 0, -4);
  const t = imSchlag(S.gegner, 0, 0.3, 0, 0, 3.1);
  assert.deepEqual(t.map((x) => x.g), [vorn]);
  const h = imSchlag(S.gegner, 0, 0.3, 0, 0, 7.5, 0.75, true);
  assert.ok(h.some((x) => x.g === drohne) && !h.some((x) => x.g === hinten) && !h.some((x) => x.g === weit));
});

test('Rückstoß wirft Roboter zurück; der Koloss bleibt stehen', () => {
  const S = new Schlacht(raum, () => 0.5);
  const g = S.setze('laeufer', 0, -3), k = S.setze('koloss', 10, -10);
  g.zustand = 'jagt'; k.zustand = 'jagt';
  S.treffe(g, 10, false, false, 1, { x: 0, z: -12 });
  S.treffe(k, 10, false, false, 1, { x: 0, z: -12 });
  assert.ok(g.stoss && !k.stoss);
  const z0 = g.k.z;
  const sp = { x: 0, y: 0, z: 0, h: 1.8, r: 0.36, boden: true };
  for (let i = 0; i < 20; i++) S.schritt(1 / 60, sp, []);
  assert.ok(g.k.z < z0 - 1.5, 'ein Stück weggeflogen');
  for (let i = 0; i < 30; i++) S.schritt(1 / 60, sp, []);
  assert.equal(g.stoss, null);
});
