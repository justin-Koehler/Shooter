import test from 'node:test';
import assert from 'node:assert/strict';
import { Verkehr, ampelPhase, UMLAUF } from '../quelle/verkehr.js';
import { zufall } from '../quelle/zufall.js';

const spur = (o = {}) => ({ achse: 'z', fix: -1.75, dir: 1, a: -200, b: 200, halte: [0], gruppe: 'ns', vmax: 11, ...o });
const ROT = { ns: 'rot', ow: 'gruen' }, GRUEN = { ns: 'gruen', ow: 'rot' };
const leer = (spuren) => new Verkehr(spuren, zufall(1), { dichte: 0 });
const front = (c) => c.u + c.len / 2;

test('nie zeigen beide Achsen gleichzeitig Grün oder Gelb', () => {
  const gesehen = new Set();
  for (let t = 0; t < UMLAUF * 3; t += 0.05) {
    const p = ampelPhase(t);
    gesehen.add(p.ns + '/' + p.ow);
    assert.ok(p.ns === 'rot' || p.ow === 'rot', `t=${t}: ${p.ns}/${p.ow}`);
  }
  for (const s of ['gruen/rot', 'gelb/rot', 'rot/rot', 'rot/gruen', 'rot/gelb']) assert.ok(gesehen.has(s), s);
});

test('hält vor der roten Haltelinie und fährt bei Grün weiter', () => {
  const V = leer([spur()]);
  const c = V.setze(0, -100, 'limo', 4.6);
  for (let n = 0; n < 1200; n++) { V.schritt(0.05, ROT); assert.ok(front(c) <= 1e-6, `Front bei ${front(c)}`); }
  assert.ok(front(c) > -3, `steht zu weit weg: ${front(c)}`);
  assert.ok(c.v < 0.01);
  for (let n = 0; n < 200; n++) V.schritt(0.05, GRUEN);
  assert.ok(c.u > 20);
});

test('zwei Autos in einer Spur berühren sich nie, auch mit riesigem Zeitschritt', () => {
  const V = leer([spur()]);
  const a = V.setze(0, -30, 'limo', 4.6), b = V.setze(0, -80, 'bus', 12);
  for (let n = 0; n < 600; n++) {
    V.schritt(n % 50 === 0 ? 5 : 0.05, ROT);
    assert.ok((a.u - a.len / 2) - (b.u + b.len / 2) > 0.5, `Abstand ${(a.u - a.len / 2) - (b.u + b.len / 2)}`);
  }
  assert.ok(b.v < 0.01 && front(b) > -20, 'der Hintere ist aufgerückt und steht');
});

test('bremst für ein Hindernis in der Spur (Spieler)', () => {
  const V = leer([spur({ halte: [] })]);
  const c = V.setze(0, -80, 'limo', 4.6);
  for (let n = 0; n < 600; n++) { V.schritt(0.05, GRUEN, [{ x: -1.2, z: 0 }]); assert.ok(front(c) < -1, `Front ${front(c)}`); }
  for (let n = 0; n < 200; n++) V.schritt(0.05, GRUEN, [{ x: 8, z: 0 }]);
  assert.ok(c.u > 10, 'ein Hindernis neben der Spur stört nicht');
});

test('Fahrtrichtung −1: Ort und Halt stimmen', () => {
  const V = leer([spur({ dir: -1, fix: 1.75, halte: [-0] })]);
  const c = V.setze(0, -100, 'limo', 4.6);   // u = −100 heißt Ort z = +100
  assert.equal(V.ort(c).z, 100);
  assert.equal(V.ort(c).x, 1.75);
  for (let n = 0; n < 1200; n++) V.schritt(0.05, { ns: 'rot', ow: 'rot' });
  assert.ok(V.ort(c).z > 2.3 - 1e-6 && V.ort(c).z < 6);
});

test('am Ende der Spur taucht das Auto am Anfang wieder auf', () => {
  const V = leer([spur({ halte: [] })]);
  const c = V.setze(0, 190, 'limo', 4.6);
  for (let n = 0; n < 100; n++) V.schritt(0.05, GRUEN);
  assert.ok(c.u < -150 && c.u >= -200, `u = ${c.u}`);
});

test('Füllen: keine Überlappung, alles in der Spur; Räumen leert die Straße', () => {
  const sp = [spur(), spur({ achse: 'x', gruppe: 'ow', fix: 1.75, vmax: 8 })];
  const V = new Verkehr(sp, zufall(7), { dichte: 1 });
  assert.ok(V.autos.length >= 6, `nur ${V.autos.length} Autos`);
  for (let s = 0; s < sp.length; s++) {
    const L = V.autos.filter((c) => c.spur === s).sort((p, q) => p.u - q.u);
    for (let k = 0; k < L.length; k++) {
      assert.ok(L[k].u >= -200 && L[k].u <= 200);
      if (k) assert.ok((L[k].u - L[k].len / 2) - (L[k - 1].u + L[k - 1].len / 2) > 1);
    }
  }
  V.raeumen = true;
  for (let n = 0; n < 4000; n++) V.schritt(0.05, ampelPhase(n * 0.05));
  assert.ok(V.autos.every((c) => c.weg), 'alle Autos sind abgefahren');
});
