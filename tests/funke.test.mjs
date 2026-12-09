import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Brenner, FUNKE } from '../quelle/funke.js';
import { Schlacht, ARTEN } from '../quelle/gegner.js';
import { Raum } from '../quelle/kollision.js';

const spielerWeit = { x: 0, y: 0, z: 300, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true };

test('Heat: hits heat the burner, head/core hits give double, half heat makes ember bolts, it cools without hits', () => {
  const b = new Brenner();
  b.treffer(false); const einfach = b.hitze;
  const c = new Brenner(); c.treffer(true);
  assert.equal(c.hitze, einfach * 2, 'bible: full hits give double heat');
  for (let i = 0; i < 7; i++) b.treffer(true);
  assert.ok(b.glut && b.hitze >= FUNKE.glut);
  b.schritt(FUNKE.kuehlNach + 0.1); b.schritt(1);
  assert.ok(b.hitze < FUNKE.voll);
});

test('White heat (bible): full heat is a reward – 6 s piercing shots, then heat drops to half; never a cold burner', () => {
  const b = new Brenner();
  for (let i = 0; i < 40; i++) b.treffer(true);
  const e = b.schritt(0.05);
  assert.ok(e.some((x) => x.typ === 'weiss'));
  assert.ok(b.weiss && b.durchschlag && b.glut);
  for (let i = 0; i < 20; i++) b.schritt(0.25);   // 5 s
  assert.ok(b.weiss);
  const ende = b.schritt(1.1);
  assert.ok(!b.weiss && ende.some((x) => x.typ === 'weissEnde'));
  assert.equal(b.hitze, FUNKE.weiss.danach);
  assert.equal(b.kalt, undefined, 'the old punishment is gone');
});

test('Fire grenade (RMB): lobbed, burns the ground 5 s, cooldown, independent of heat', () => {
  const b = new Brenner();
  const g = b.granate();
  assert.ok(g && g.radius > 0 && g.dauer === 5 && g.wurf > 0);
  assert.equal(b.granate(), null, 'cooldown');
  b.schritt(FUNKE.granate.abklingen + 0.01);
  assert.ok(b.granate());
});

test('Pressure blast (E): hotter carries further, costs no heat, has a cooldown', () => {
  const kalt = new Brenner(); const d0 = kalt.druckstoss();
  const heiss = new Brenner(); heiss.hitze = 90; const d1 = heiss.druckstoss();
  assert.ok(d1.reichweite > d0.reichweite && d1.stoss > d0.stoss);
  assert.equal(heiss.hitze, 90);
  assert.equal(heiss.druckstoss(), null);
});

test('Fireproof (bible): standing in flames heats the burner by itself', () => {
  const b = new Brenner(); b.ruhe = 9;
  b.schritt(1, true);
  assert.ok(b.hitze >= FUNKE.feuerfest - 0.01);
});

test('Roll: two charges that refill by themselves, no stamina', () => {
  const b = new Brenner();
  assert.ok(b.rolle() && b.rolle());
  assert.ok(!b.rolle(), 'empty');
  b.schritt(FUNKE.rolle.laden + 0.01);
  assert.ok(b.rolle());
  assert.ok(!b.rolle());
});

test('Ultimate flamethrower: 8 s of free fire, then the rifle comes back', () => {
  const b = new Brenner(); b.hitze = 10;
  b.ulti();
  assert.ok(b.flammenwerfer);
  for (let i = 0; i < 31; i++) b.schritt(0.25);
  assert.ok(b.flammenwerfer, 'still burning at 7.75 s');
  b.schritt(0.3);
  assert.ok(!b.flammenwerfer);
});

test('Burning: burning robots lose armour and health', () => {
  const S = new Schlacht(new Raum([]), () => 0.5);
  const g = S.setze('brecher', 0, 0);
  S.zuende(g, 3);
  for (let i = 0; i < 60; i++) S.erhole(g, 1 / 20);
  assert.ok(g.ruestung < ARTEN.brecher.ruestung - 100);
  assert.ok(g.leben < ARTEN.brecher.leben || g.ruestung === 0);
});

test('Fire on the ground: robots inside a burning patch catch fire; patches go out; a patch can be pushed', () => {
  const S = new Schlacht(new Raum([]), () => 0.5);
  const g = S.setze('laeufer', 0, 0.5); g.zustand = 'jagt'; g.k.y = 0;
  const f = S.feuerfeld(0, 0, 4, 5);
  S.schritt(0.05, spielerWeit, []);
  assert.ok(g.brand > 0);
  assert.ok(S.imFeuer(1, 1) && !S.imFeuer(10, 0));
  S.schiebeFeuer(f, 0, 1, 8);
  assert.ok(S.imFeuer(0, 8) && !S.imFeuer(0, -2));
  for (let i = 0; i < 6; i++) S.schritt(1, spielerWeit, []);
  assert.ok(!S.imFeuer(0, 8), 'burnt out after 5 s');
});
