import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GEFUEHL, Puffer, nachsicht, schussFaktor, feuernde, Gnade } from '../quelle/gefuehl.js';
import { Held } from '../quelle/held.js';

test('vorgemerkte Eingabe: kurz vorher gedrückt zählt, zu früh nicht, nur einmal', () => {
  const p = new Puffer();
  p.merk('rolle', 1.0);
  assert.equal(p.nimm('rolle', 1.1), true);
  assert.equal(p.nimm('rolle', 1.12), false);
  p.merk('rolle', 2.0);
  assert.equal(p.nimm('rolle', 2.3), false);
});

test('aus vollem Leben tötet kein Treffer', () => {
  assert.equal(nachsicht(100, 100, 500), 99);
  assert.equal(nachsicht(100, 100, 30), 30);
});

test('die letzten 15 % halten doppelt so viel aus', () => {
  assert.equal(nachsicht(10, 100, 4), 2);
  assert.equal(nachsicht(25, 100, 20), 10 + 10 * 0.5);   // 10 über der Grenze voll, 10 darunter halb
  assert.equal(nachsicht(90, 100, 20), 20);
});

test('Held: Nachsicht nach Rüstung (Granit −20 %)', () => {
  const h = new Held(); h.setze({ leben: 190, ruestung: 0.8 });
  h.schaden(1000); assert.ok(!h.tot && h.leben >= 1);
  const f = new Held(); f.setze({ leben: 100, ruestung: 1 });
  f.leben = 10; f.schaden(10); assert.equal(f.leben, 5);
});

test('der letzte Schuss im Magazin trifft doppelt', () => {
  assert.equal(schussFaktor(1), 2); assert.equal(schussFaktor(5), 1);
});

test('feuernde zählt laufende Salven', () => {
  assert.equal(feuernde([{ salve: 2 }, { salve: 0 }, { salve: 1, tot: true }, { salve: 3 }]), 2);
});

test('drei Tode an derselben Stelle: weniger Roboter, anderswo nicht', () => {
  const g = new Gnade();
  g.tod(0, 0); g.tod(5, 5); assert.equal(g.milde(0, 0), 1);
  g.tod(-4, 3); assert.equal(g.milde(0, 0), GEFUEHL.milde);
  assert.equal(g.milde(200, 0), 1);
});

test('Welle ohne Treffer: die nächste kommt früher', () => {
  const g = new Gnade();
  assert.equal(g.wellenende(), GEFUEHL.druckPause);
  g.getroffen(); assert.equal(g.wellenende(), 1);
  assert.equal(g.wellenende(), GEFUEHL.druckPause);
});

import { zufall } from '../quelle/zufall.js';
import { Raum } from '../quelle/kollision.js';
import { avX, stZ } from '../quelle/plan.js';
import { Schlacht } from '../quelle/gegner.js';

const sp = (x, z) => ({ x, y: 0, z, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true });

test('höchstens drei Roboter feuern zugleich', () => {
  const s = new Schlacht(new Raum([]), zufall(3));
  const h = sp(avX(2), stZ(2));
  for (let i = 0; i < 8; i++) s.setze('laeufer', avX(2) + (i - 4) * 3, stZ(2) + 18);
  let meist = 0;
  for (let t = 0; t < 20; t += 1 / 30) { s.schritt(1 / 30, h, null); meist = Math.max(meist, s.gegner.filter((g) => g.salve > 0).length); }
  assert.ok(meist > 0, 'niemand hat geschossen');
  assert.ok(meist <= GEFUEHL.schuetzen, `zugleich feuernd: ${meist}`);
});

// kleinster seitlicher Abstand der Flugbahn eines Geschosses zum Helden (waagerecht)
const vorbeiflug = (q, h) => { const vx = q.vx, vz = q.vz, l = Math.hypot(vx, vz) || 1; return Math.abs(((h.x - q.x) * vz - (h.z - q.z) * vx) / l); };

test('neu entdeckt: der erste Schuss geht vorbei, der zweite zielt', () => {
  let erstVorbei = 0, zweitNah = 0;
  for (let n = 0; n < 12; n++) {
    const s = new Schlacht(new Raum([]), zufall(10 + n));
    const h = sp(avX(2), stZ(2));
    s.setze('laeufer', avX(2), stZ(2) + 16);
    const bahnen = [];
    for (let t = 0; t < 15 && bahnen.length < 2; t += 1 / 30) {
      const vor = s.geschosse.length;
      s.schritt(1 / 30, h, null);
      for (let i = vor; i < s.geschosse.length && bahnen.length < 2; i++) bahnen.push({ ...s.geschosse[i] });
    }
    assert.equal(bahnen.length, 2);
    if (vorbeiflug(bahnen[0], h) > 1.2) erstVorbei++;
    if (vorbeiflug(bahnen[1], h) < 1.2) zweitNah++;
  }
  assert.equal(erstVorbei, 12, `erster Schuss vorbei: ${erstVorbei}/12`);
  assert.ok(zweitNah >= 6, `zweiter Schuss nah: ${zweitNah}/12`);
});
