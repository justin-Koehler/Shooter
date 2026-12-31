import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Dinge, plaetze } from '../quelle/dinge.js';
import { aufStrasse } from '../quelle/pfad.js';
import { zufall } from '../quelle/zufall.js';
import { Schlacht } from '../quelle/gegner.js';
import { Raum } from '../quelle/kollision.js';
import { punkteFuer } from '../quelle/platzspiel.js';

test('ein Ziel hält Treffer aus, bis seine Lebenspunkte weg sind, und meldet dann seine Zerstörung', () => {
  const d = new Dinge();
  const id = d.objekt('stoersender', 10, 0, 100);
  assert.ok(d.lebt(id));
  assert.equal(d.kaesten.length, 1);
  const k = d.kaesten[0];
  assert.ok(k.x0 < 10 && k.x1 > 10 && k.y1 > 1, 'der Kasten umschließt das Ziel');
  assert.equal(k.ding, id);
  d.treffe(id, 60);
  assert.ok(d.lebt(id));
  assert.deepEqual(d.schritt({ x: 0, y: 0, z: 0 }), []);
  d.treffe(id, 60);
  assert.ok(!d.lebt(id));
  assert.equal(d.kaesten.length, 0, 'zerstörte Ziele stehen nicht mehr im Weg');
  const e = d.schritt({ x: 0, y: 0, z: 0 });
  assert.equal(e.length, 1);
  assert.equal(e[0].typ, 'zerstoert');
  assert.equal(e[0].ding.id, id);
  assert.deepEqual(d.schritt({ x: 0, y: 0, z: 0 }), [], 'nur einmal melden');
});

test('Aufsammler werden genommen, wenn der Held nah genug ist', () => {
  const d = new Dinge();
  const id = d.sammler('zelle', 5, 5);
  assert.ok(!d.gesammelt(id));
  assert.deepEqual(d.schritt({ x: 0, y: 0, z: 0 }), []);
  const e = d.schritt({ x: 4.2, y: 0.2, z: 4.6 });
  assert.equal(e.length, 1);
  assert.equal(e[0].typ, 'gesammelt');
  assert.equal(e[0].ding.art, 'zelle');
  assert.ok(d.gesammelt(id));
  assert.deepEqual(d.schritt({ x: 4.2, y: 0.2, z: 4.6 }), []);
});

test('Aufsammler mit Ablaufzeit verschwinden von selbst', () => {
  const d = new Dinge();
  const id = d.sammler('herz', 5, 5, 3);
  d.schritt({ x: 50, y: 0, z: 0 }, 2);
  assert.equal(d.liste.length, 1);
  const e = d.schritt({ x: 50, y: 0, z: 0 }, 2);
  assert.equal(e[0].typ, 'verfallen');
  assert.equal(d.liste.length, 0);
  assert.ok(!d.gesammelt(id));
});

test('leeren räumt alles ab; ids bleiben abfragbar', () => {
  const d = new Dinge();
  const a = d.objekt('kapsel', 0, 20, 50), b = d.sammler('zelle', 0, 30);
  d.leeren();
  assert.equal(d.kaesten.length, 0);
  assert.equal(d.liste.length, 0);
  assert.ok(!d.lebt(a));
  assert.ok(!d.gesammelt(b));
});

test('Startplätze liegen auf der Straße, im gewünschten Abstand und nicht direkt beim Helden', () => {
  const r = zufall(5);
  const p = plaetze(r, 6, [0, 0], 18, 42, { x: 0, z: 10 });
  assert.equal(p.length, 6);
  for (const q of p) {
    assert.ok(aufStrasse(q.x, q.z));
    const d = Math.hypot(q.x, q.z);
    assert.ok(d >= 18 && d <= 42, `Abstand ${d}`);
    assert.ok(Math.hypot(q.x - 0, q.z - 10) >= 12, 'zu nah am Helden');
  }
  const verschieden = new Set(p.map((q) => q.x + ',' + q.z));
  assert.equal(verschieden.size, 6, 'jeder bekommt seinen eigenen Platz');
});

test('Startplätze: wenn der Ring zu eng ist, wird er geweitet statt nichts zu liefern', () => {
  const r = zufall(6);
  const p = plaetze(r, 4, [0, 0], 0.5, 1, { x: 0, z: 0 });
  assert.equal(p.length, 4);
  for (const q of p) assert.ok(aufStrasse(q.x, q.z));
});

test('Startplätze am Stadtrand bleiben im Spielfeld', () => {
  const r = zufall(7);
  const p = plaetze(r, 8, [232, 154], 14, 30, { x: 232, z: 150 });
  assert.equal(p.length, 8);
  for (const q of p) assert.ok(aufStrasse(q.x, q.z));
});

test('Zielhilfe: der nächste Roboter im schmalen Kegel wird gefunden, einer daneben nicht', () => {
  const s = new Schlacht(new Raum([]), zufall(1));
  const g = s.setze('laeufer', 0, -20);
  s.setze('laeufer', 12, -20);
  // knapp links am Roboter vorbei gezielt (rund 2 Grad)
  const d = { x: -0.035, y: -0.02, z: -1 }, l = Math.hypot(d.x, d.y, d.z);
  const t = s.imKegel(0, 1.6, 0, d.x / l, d.y / l, d.z / l, 0.06, 80);
  assert.ok(t);
  assert.equal(t.g, g);
  const n = Math.hypot(t.dx, t.dy, t.dz);
  assert.ok(Math.abs(n - 1) < 1e-6, 'Richtung hat Länge 1');
  assert.ok(s.strahl(0, 1.6, 0, t.dx, t.dy, t.dz, 80), 'die korrigierte Richtung trifft');
  // weit daneben: nichts
  assert.equal(s.imKegel(0, 1.6, 0, -0.5, 0, -0.866, 0.06, 80), null);
});

test('Punkte: spätere Wellen zählen mehr, Kopftreffer geben einen Zuschlag', () => {
  assert.equal(punkteFuer('laeufer', 1, false), 100);
  assert.ok(punkteFuer('laeufer', 5, false) > punkteFuer('laeufer', 1, false));
  assert.ok(punkteFuer('laeufer', 1, true) > punkteFuer('laeufer', 1, false));
  assert.ok(punkteFuer('koloss', 5, false) >= 3000);
});
