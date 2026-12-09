import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Brenner, FUNKE } from '../quelle/funke.js';
import { Schlacht, ARTEN } from '../quelle/gegner.js';
import { Raum } from '../quelle/kollision.js';
import { Held } from '../quelle/held.js';
import { HELDEN } from '../quelle/helden.js';

const spielerWeit = { x: 0, y: 0, z: 300, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true };

test('Rifle: 14 damage, 8 shots a second, magazine 24', () => {
  assert.equal(FUNKE.gewehr.schaden, 14);
  assert.equal(1 / FUNKE.gewehr.takt, 8);
  assert.equal(FUNKE.gewehr.magazin, 24);
});

test('Overheat: +5 % per hit in a row, at most +50 %, cools after 1 s without a hit', () => {
  const b = new Brenner();
  assert.equal(b.faktor, 1);
  b.treffer(); b.treffer(); b.treffer();
  assert.ok(Math.abs(b.faktor - 1.15) < 1e-9);
  for (let i = 0; i < 20; i++) b.treffer();
  assert.ok(Math.abs(b.faktor - 1.5) < 1e-9);
  b.schritt(0.9); assert.ok(Math.abs(b.faktor - 1.5) < 1e-9, 'still hot before 1 s');
  b.schritt(0.2); b.schritt(2);
  assert.equal(b.faktor, 1);
});

test('Heatproof: in his grenade flames the rifle does not cool down', () => {
  const b = new Brenner();
  for (let i = 0; i < 6; i++) b.treffer();
  for (let i = 0; i < 10; i++) b.schritt(0.5, true);
  assert.equal(b.stufe, 6);
});

test('Vent pressure (RMB): 20 + 8 per ember level, max 100, then cold, every 6 s', () => {
  const b = new Brenner();
  assert.equal(b.ablassen().schaden, 20);
  assert.equal(b.ablassen(), null, 'cooldown');
  b.schritt(6.01);
  for (let i = 0; i < 4; i++) b.treffer();
  assert.equal(b.ablassen().schaden, 52);
  assert.equal(b.stufe, 0, 'rifle is cold');
  b.schritt(6.01);
  for (let i = 0; i < 30; i++) b.treffer();
  assert.equal(b.ablassen().schaden, 100);
});

test('Fire grenade (E): 4 m wide, 6 s, 25 a second, every 10 s', () => {
  const b = new Brenner();
  const g = b.granate();
  assert.deepEqual([g.radius * 2, g.dauer, g.schaden], [4, 6, 25]);
  assert.equal(b.granate(), null);
  b.schritt(9.9); assert.equal(b.granate(), null);
  b.schritt(0.2); assert.ok(b.granate());
});

test('Halligan (V): 40 damage', () => {
  const b = new Brenner();
  assert.equal(b.halligan().schaden, 40);
});

test('Flamethrower: 8 s, 12 m, 90 a second, then the rifle comes back', () => {
  const b = new Brenner();
  b.ulti();
  assert.ok(b.flammenwerfer);
  assert.deepEqual([FUNKE.werfer.dauer, FUNKE.werfer.reichweite, FUNKE.werfer.dps], [8, 12, 90]);
  for (let i = 0; i < 8; i++) b.schritt(1.01);
  assert.ok(!b.flammenwerfer);
});

test('Armour: Funke has 25 yellow armour that halves damage, then health takes the rest', () => {
  const h = new Held(); h.setze(HELDEN.funke);
  assert.equal(h.panzer, 25);
  h.schaden(20);
  assert.equal(h.panzer, 15); assert.equal(h.leben, 100);
  h.schaden(40);   // 20 of it fits into 15 armour → 30 armour-worth used up, 10 goes to health in full
  assert.equal(h.panzer, 0); assert.equal(h.leben, 90);
  h.heile(30);
  assert.equal(h.leben, 100); assert.equal(h.panzer, 20);
});

test('Burning: burning robots lose armour and health', () => {
  const S = new Schlacht(new Raum([]), () => 0.5);
  const g = S.setze('brecher', 0, 0);
  S.zuende(g, 3);
  for (let i = 0; i < 60; i++) S.erhole(g, 1 / 20);
  assert.ok(g.ruestung < ARTEN.brecher.ruestung - 100);
  assert.ok(g.leben < ARTEN.brecher.leben || g.ruestung === 0);
});

test('Grenade patch: 25 damage a second inside, sets robots alight, goes out', () => {
  const S = new Schlacht(new Raum([]), () => 0.5);
  const g = S.setze('laeufer', 0, 0.5); g.zustand = 'jagt'; g.k.y = 0; g.fest = true;
  const vorher = g.leben + (g.ruestung || 0);
  S.feuerfeld(0, 0, 2, 6, 25);
  for (let i = 0; i < 20; i++) S.schritt(0.05, spielerWeit, []);
  const nachher = g.leben + (g.ruestung || 0);
  assert.ok(g.brand > 0);
  assert.ok(vorher - nachher > 15 && vorher - nachher < 30, `1 s → ${vorher - nachher}`);
  assert.ok(S.imFeuer(1, 1) && !S.imFeuer(5, 0));
  for (let i = 0; i < 6; i++) S.schritt(1, spielerWeit, []);
  assert.ok(!S.imFeuer(0, 0), 'burnt out after 6 s');
});
