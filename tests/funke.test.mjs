import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Brenner, FUNKE } from '../quelle/funke.js';
import { Schlacht, ARTEN } from '../quelle/gegner.js';
import { Raum } from '../quelle/kollision.js';

test('Hitze: Treffer heizen, ab halber Hitze Glut, ohne Treffer kühlt es ab', () => {
  const b = new Brenner();
  for (let i = 0; i < 10; i++) b.treffer(false);
  assert.ok(!b.glut);
  for (let i = 0; i < 6; i++) b.treffer(true);
  assert.ok(b.glut && b.hitze >= FUNKE.glut);
  const h = b.hitze; b.schritt(1); assert.equal(b.hitze, h, 'nicht sofort'); b.schritt(2); assert.ok(b.hitze < h);
});

test('volle Hitze: 3 s Zeit, sonst kühlt der Brenner ab und es gibt kein Feuer', () => {
  const b = new Brenner(); b.hitze = FUNKE.voll;
  assert.deepEqual(b.schritt(0.1).map((e) => e.typ), ['voll']);
  b.schritt(1.5);
  assert.ok(b.schritt(1.5).some((e) => e.typ === 'aus'));
  assert.ok(b.kalt && b.hitze === 0 && !b.glut);
  assert.equal(b.flammenstoss(), null, 'ohne Feuer kein Flammenstoß');
  b.schritt(FUNKE.aus + 0.1); assert.ok(!b.kalt);
});

test('Flammenstoß und Druckstoß verbrauchen Hitze und werden mit Hitze stärker; das rettet volle Hitze', () => {
  const b = new Brenner(); b.hitze = FUNKE.voll; b.schritt(0.1);
  const f = b.flammenstoss(); assert.ok(f.schaden > FUNKE.flamme.schaden);
  assert.ok(b.hitze < FUNKE.voll);
  for (let i = 0; i < 4; i++) assert.ok(!b.schritt(1).some((e) => e.typ === 'aus'));
  const kalt = new Brenner(); const d0 = kalt.druckstoss();
  const heiss = new Brenner(); heiss.hitze = 90; const d1 = heiss.druckstoss();
  assert.ok(d1.stoss > d0.stoss);
  assert.equal(heiss.druckstoss(), null, 'abklingen');
});

test('Brand: brennende Roboter verlieren ihre Rüstung und Leben', () => {
  const S = new Schlacht(new Raum([]), () => 0.5);
  const g = S.setze('brecher', 0, 0);
  S.zuende(g, 3);
  for (let i = 0; i < 60; i++) S.erhole(g, 1 / 20);
  assert.ok(g.ruestung < ARTEN.brecher.ruestung - 100);
  assert.ok(g.leben < ARTEN.brecher.leben || g.ruestung === 0);
});

test('Gegenfeuer: wer durch die Wand geht, brennt und hat den Kern offen (Treffer zählen voll)', () => {
  const S = new Schlacht(new Raum([]), () => 0.5);
  const g = S.setze('laeufer', 0, 0.5); g.zustand = 'jagt'; g.k.y = 0;
  S.feuerwand(0, 0, 0, 1, 20, 10);
  S.schritt(0.05, { x: 0, y: 0, z: 30, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true }, []);
  assert.ok(g.brand > 0 && g.offen > 0);
  g.ruestung = 0; const l = g.leben; S.treffe(g, 10, false, false);
  assert.ok(l - g.leben > 10, 'offener Kern trifft härter');
});
