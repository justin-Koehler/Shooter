import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Brenner, FUNKE, flaschenKnall } from '../quelle/funke.js';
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

test('Overheat: a fifth of a level per hit, +5 % a level, at most +50 %, cools slowly after 2.5 s without a hit', () => {
  const b = new Brenner();
  assert.equal(b.faktor, 1);
  const J = FUNKE.ueberhitzen.jeTreffer, bis = (st) => Math.ceil(st / J - 1e-9);
  for (let i = 0; i < bis(3); i++) b.treffer();
  assert.equal(b.stufe, 3); assert.ok(Math.abs(b.faktor - (1 + 3 * FUNKE.ueberhitzen.jeStufe)) < 1e-9);
  for (let i = bis(3); i < bis(8); i++) b.treffer();
  b.schritt(2.4); assert.equal(b.stufe, 8, 'still hot before 2.5 s');
  b.schritt(0.2); b.schritt(2); assert.ok(b.stufe >= 5, 'cools slowly');
  for (let i = 0; i < 10; i++) b.schritt(1);
  assert.equal(b.faktor, 1);
});

test('White heat is the top of the overheat: two magazines of hits in a row, no lock, no key', () => {
  const b = new Brenner();
  let n = 0; while (!b.weiss && n < 200) { b.treffer(); n++; }
  assert.ok(n >= 70 && n <= 85, `${n} hits to white heat (Justin 10 Dec: heats ~40 % slower – about three magazines)`);
  assert.ok(b.weiss && b.flammenwerfer, 'the rifle turns into the flamethrower by itself');
  assert.equal(b.gesperrt, undefined, 'the rifle no longer locks');
  assert.equal(b.ulti, undefined, 'no Q');
  assert.equal(FUNKE.ulti, undefined);
});

test('White heat stays while the flame keeps hitting, and falls back after one second without a hit', () => {
  const b = new Brenner();
  while (!b.weiss) b.treffer();
  for (let i = 0; i < 100; i++) { b.schritt(0.1); b.flammeTrifft(); }
  assert.ok(b.weiss, 'ten seconds of flame on target: still white');
  b.schritt(0.9); assert.ok(b.weiss, 'under a second: still white');
  b.schritt(0.2); assert.ok(!b.weiss, 'a second without a hit: back');
  assert.equal(b.stufen, FUNKE.weissglut.fallAuf, 'falls back to hot, not to cold');
  assert.ok(b.ueberhitzt, 'RMB still works after the fall');
  assert.deepEqual([FUNKE.weissglut.halt, FUNKE.weissglut.reichweite], [1, 12]);
});

test('White heat: burning ground does not hold it (only hits do); RMB vents it at full force and ends it', () => {
  const b = new Brenner();
  while (!b.weiss) b.treffer();
  b.schritt(1.1, true); assert.ok(!b.weiss);
  while (!b.weiss) b.treffer();
  const p = b.ablassen();
  assert.equal(p.schaden, FUNKE.ablassen.max); assert.ok(!b.weiss); assert.equal(b.stufen, 0);
});

test('Heatproof: in burning ground the rifle does not cool down', () => {
  const b = new Brenner();
  for (let i = 0; i < 46; i++) b.treffer();
  for (let i = 0; i < 10; i++) b.schritt(0.5, true);
  assert.equal(b.stufe, Math.floor(46 * FUNKE.ueberhitzen.jeTreffer));
});

test('Vent pressure (RMB): from a quarter of the heat (Justin 10 Dec), 300 there up to 1200 at full, then cold', () => {
  const b = new Brenner();
  assert.equal(b.ablassen(), null, 'cold rifle: nothing');
  for (let i = 0; i < 30; i++) b.treffer();
  const p = b.ablassen(); assert.ok(p && Math.abs(p.schaden - (300 + 180 * (30 * FUNKE.ueberhitzen.jeTreffer - FUNKE.ablassen.ab))) < 1e-6, String(p && p.schaden));
  assert.equal(b.stufe, 0, 'rifle is cold');
  b.schritt(1.01);
  for (let i = 0; i < 100; i++) b.treffer();
  assert.equal(b.ablassen().schaden, 1200);
  assert.ok(FUNKE.ablassen.max > 3 * FUNKE.weissglut.dps, 'one vent beats three seconds of flamethrower');
});

test('Pressure tank (E): thrown far, every 8 s', () => {
  const b = new Brenner();
  const w = b.flasche();
  assert.ok(w && w.wurf >= 28, 'a long throw');
  assert.equal(b.flasche(), null);
  b.schritt(7.9); assert.equal(b.flasche(), null);
  b.schritt(0.2); assert.ok(b.flasche());
});

test('Pressure tank blast grows with the heat of the rifle: 4.5 m / 240 cold, 12 m / 850 white-hot (user 10 Dec: more damage); a Breaker gets the full blast', () => {
  const kalt = flaschenKnall(0), halb = flaschenKnall(5), weiss = flaschenKnall(10);
  assert.deepEqual([kalt.radius, kalt.schaden], [4.5, 240]);
  assert.deepEqual([weiss.radius, weiss.schaden], [12, 850]);
  assert.ok(halb.radius > kalt.radius && halb.radius < weiss.radius && halb.schaden > kalt.schaden);
  assert.deepEqual(flaschenKnall(0, true).radius, 12);
  const b = new Brenner(); for (let i = 0; i < 100; i++) b.treffer();
  assert.equal(b.knall().schaden, 850);
});

test('Halligan (V): 40 damage', () => {
  const b = new Brenner();
  assert.equal(b.halligan().schaden, 40);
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

// Justin, 10 Dec: the heat ring at the crosshair did not show the overheat – it must say when right click can vent
test('Hitzering: kalt, glüht, überhitzt (Rechtsklick bereit), weiß, nach dem Ablassen grau', async () => {
  const { Brenner, hitzeZustand, FUNKE } = await import('../quelle/funke.js');
  const b = new Brenner();
  assert.equal(hitzeZustand(b), '');
  for (let i = 0; i < 16; i++) b.treffer();
  assert.equal(hitzeZustand(b), 'glut');
  while (!b.ueberhitzt) b.treffer();
  assert.equal(hitzeZustand(b), 'bereit', 'past half: blinks – the valve is ready');
  assert.ok(b.ablassen());
  assert.equal(hitzeZustand(b), 'kalt', 'just vented');
  for (let i = 0; i < 120; i++) b.treffer();
  assert.equal(hitzeZustand(b), 'weiss');
  assert.ok(FUNKE.ablassen.ab / FUNKE.ueberhitzen.stufen <= 0.25, 'the vent is ready from a quarter of the heat (Justin, 10 Dec)');
});
