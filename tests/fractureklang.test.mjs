import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FractureKlang } from '../quelle/fractureklang.js';
import { menueKlang } from '../quelle/menueklang.js';

// Attrappe: zählt nur, was gespielt würde
const attrappe = () => {
  const p = () => ({ value: 0, setTargetAtTime() {}, cancelScheduledValues() {} });
  const knoten = () => ({ gain: p(), frequency: p(), connect() {}, start() {}, stop() {} });
  const K = { n: 0, ctx: { currentTime: 0, createGain: knoten, createOscillator: knoten }, fx: {}, ui: {}, mix: { faktor: () => 1 },
    als: (g, pr, fn) => fn(), _frei: () => true, _nah: (w, R) => Math.max(0, 1 - w / R),
    _ton() { K.n++; }, _stoss() { K.n++; }, _metall() { K.n++; } };
  return K;
};

test('fracture: silent without a rift, the normal city only right on top and only once a minute', () => {
  const K = attrappe(), f = new FractureKlang(K, null, () => 0.5), ort = { x: 0, z: 0 };
  f.schritt(1, { ort }); assert.equal(f.bett, null);
  let normal = 0; f._normal = () => normal++;
  const orte = [{ x: 1, z: 0 }];
  for (let i = 0; i < 50; i++) f.schritt(1, { ort, orte });
  assert.ok(f.bett && K.n > 0); assert.equal(normal, 1);
  for (let i = 0; i < 20; i++) f.schritt(1, { ort, orte });
  assert.equal(normal, 2);
  f.aus(); f.aus(); assert.equal(f.bett, null);
});

test('menu: every button kind makes a sound, nothing before the audio context exists', () => {
  const K = attrappe(), ton = menueKlang(K);
  for (const [a, w] of [['hover'], ['zurueck'], ['held'], ['karten', 3], ['inf', 'Axe'], ['inf', 'Supply'], ['platz'], ['opt']]) { const n = K.n; ton(a, w); assert.ok(K.n > n, a); }
  K.ctx = null; const n = K.n; ton('platz'); assert.equal(K.n, n);
});
