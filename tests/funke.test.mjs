import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Brenner, FUNKE, flaschenKnall, flaschenSprung } from '../quelle/funke.js';
import { Schlacht, ARTEN } from '../quelle/gegner.js';
import { Raum } from '../quelle/kollision.js';
import { Held } from '../quelle/held.js';
import { HELDEN } from '../quelle/helden.js';

const spielerWeit = { x: 0, y: 0, z: 300, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true };

test('Gewehr: 17 Schaden, 10 Schuss je Sekunde, 36 im Magazin', () => {
  const G = FUNKE.gewehr;
  assert.deepEqual([G.schaden, 1 / G.takt, G.magazin], [17, 10, 36]);
  const b = new Brenner(); let sum = 0;
  for (let i = 0; i < 72; i++) { sum += G.schaden * b.faktor; b.schuss(); }
  assert.ok(sum / 72 > 17 && sum / 72 < 22, String(sum / 72));
});

test('Hitze: jeder Schuss heizt, höchstens +30 %, kühlt nach 2,5 s ohne Schuss', () => {
  const b = new Brenner(); let n = 0;
  while (b.stufe < 10) { b.schuss(); n++; assert.ok(n < 200); }
  assert.ok(n >= 48 && n <= 52, `${n} Schuss bis ganz heiß: mehr als ein Magazin`);
  assert.ok(Math.abs(b.faktor - 1.3) < 1e-9);
  assert.ok(!b.weiss, 'White Heat kommt nicht mehr von selbst');
  b.schritt(0.5); assert.equal(b.stufe, 10);
  b.stufen = 9.8; b.schritt(0.2); b.schritt(2); assert.ok(b.stufe >= 6 && b.stufe < 10);
  for (let i = 0; i < 12; i++) b.schritt(1);
  assert.equal(b.faktor, 1);
});

test('Glutzellen: eine je 400 Schaden mit Übertrag, sechs machen die Ulti bereit', () => {
  const b = new Brenner(), Z = FUNKE.zellen;
  assert.equal(b.schaden(390), 0); assert.equal(b.schaden(30), 1); assert.equal(b.rest, 20);
  assert.ok(Math.abs(b.zellenStand - 1.05) < 1e-9);
  assert.equal(b.schaden(800), 2, 'ein Riesentreffer füllt mehrere');
  assert.equal(b.zuende(), false, 'vorher nicht');
  b.schaden(5000); assert.equal(b.zellen, Z.anzahl); assert.ok(b.bereit); assert.equal(b.rest, 0);
  assert.equal(b.schaden(400), 0, 'voll ist voll');
});

test('Kunststücke füllen je eine Zelle, dieselbe Art erst nach der Sperrzeit wieder', () => {
  const b = new Brenner();
  assert.ok(b.tat('abpraller')); assert.ok(!b.tat('abpraller')); assert.ok(b.tat('rutschen'));
  assert.equal(b.zellen, 2);
  for (let i = 0; i < 61; i++) b.schritt(0.1);
  assert.ok(b.tat('abpraller'));
});

test('White Heat: 8 s Flammenstrahl, lädt sich nicht selbst, danach heiß statt kalt und wieder von vorn', () => {
  const b = new Brenner(); b.schaden(2400);
  assert.ok(b.zuende()); assert.ok(b.weiss && b.flammenwerfer && !b.bereit);
  assert.equal(b.zuende(), false, 'nicht doppelt');
  assert.equal(b.schaden(900), 0); assert.ok(!b.tat('finisher')); assert.equal(b.ablassen(), null);
  let t = 0, ende = false; while (!ende && t < 20) { ende = b.schritt(0.1) === 'ende'; t += 0.1; }
  assert.ok(Math.abs(t - FUNKE.weissglut.dauer) < 0.15, String(t));
  assert.deepEqual([b.weiss, b.zellen, b.rest, b.stufen], [false, 0, 0, FUNKE.weissglut.fallAuf]);
});

test('Niederschlag: volle Zellen bleiben, laufender White Heat endet; ein neuer Lauf setzt alles zurück', () => {
  const b = new Brenner(); b.schaden(850); b.rutsche(); b.gefallen();
  assert.deepEqual([b.zellen, b.rest, b.stufen, b.ladungen], [2, 50, 0, 2]);
  b.schaden(2400); b.zuende(); b.gefallen(); assert.ok(!b.weiss);
  b.neu(); assert.deepEqual([b.zellen, b.rest, b.ladungen], [0, 0, 2]);
});

test('Powerslide: zwei Ladungen, eine je 4 s nacheinander', () => {
  const b = new Brenner();
  assert.ok(b.rutsche() && b.rutsche()); assert.equal(b.rutsche(), null);
  b.schritt(3.9); assert.equal(b.ladungen, 0); b.schritt(0.2); assert.equal(b.ladungen, 1);
  b.schritt(3.9); assert.equal(b.ladungen, 2);
  b.rutsche(); assert.ok(!b.trefferImSlide() && !b.trefferImSlide() && b.trefferImSlide() && !b.trefferImSlide(), 'genau beim dritten Treffer');
});

test('Eigene Druckwelle hebt hoch und weg, weit weg gar nicht', () => {
  const s = flaschenSprung({ x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: 0 });
  assert.ok(s.vy > 8 && s.vx > 3 && Math.abs(s.vz) < 1e-9);
  const u = flaschenSprung({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }); assert.ok(u.vy === FUNKE.flasche.sprung.hoch && u.vx === 0);
  assert.equal(flaschenSprung({ x: 9, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }), null);
});

test('Heatproof: in burning ground the rifle does not cool down', () => {
  const b = new Brenner();
  for (let i = 0; i < 46; i++) b.schuss();
  for (let i = 0; i < 10; i++) b.schritt(0.5, true);
  assert.equal(b.stufe, Math.floor(46 * FUNKE.ueberhitzen.jeSchuss));
});

test('Vent on reload (R): from a quarter of the heat (Justin 10 Dec), 300 there up to 1200 at full, then cold', () => {
  const b = new Brenner();
  assert.equal(b.ablassen(), null, 'cold rifle: nothing');
  for (let i = 0; i < 30; i++) b.schuss();
  const p = b.ablassen(); assert.ok(p && Math.abs(p.schaden - (300 + 180 * (30 * FUNKE.ueberhitzen.jeSchuss - FUNKE.ablassen.ab))) < 1e-6, String(p && p.schaden));
  assert.equal(b.stufe, 0, 'rifle is cold');
  b.schritt(1.01);
  for (let i = 0; i < 100; i++) b.schuss();
  assert.equal(b.ablassen().schaden, 1200);
  assert.ok(FUNKE.ablassen.max > 3 * FUNKE.weissglut.dps, 'one full vent beats three seconds of flamethrower');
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
  const b = new Brenner(); for (let i = 0; i < 100; i++) b.schuss();
  assert.equal(b.knall().schaden, 850);
});

test('Axe (V): the hotter the rifle, the harder the blow; from 75 % a wave of fire; held = all the heat at once', () => {
  const H = FUNKE.hieb, b = new Brenner();
  const kalt = b.hieb(); assert.equal(kalt.schaden, H.schaden); assert.ok(!kalt.welle && !kalt.brand);
  assert.equal(b.hieb(), null, 'not twice at once');
  b.schritt(1); b.stufen = 8; const heiss = b.hieb();
  assert.equal(heiss.schaden, Math.round(H.schaden * H.mehr)); assert.ok(heiss.welle && heiss.brand); assert.equal(b.stufen, 8 - H.kostet);
  b.schritt(1); b.stufen = 8; const s = b.hieb(1);
  assert.equal(s.schaden, H.schmelz.basis + 8 * H.schmelz.jeStufe); assert.equal(b.stufen, 0);
});

test('Heat: one magazine never locks the rifle; at 100 % it locks and opens by itself; reloading cools it quietly', () => {
  const b = new Brenner(); for (let i = 0; i < 36; i++) b.schuss();
  assert.ok(!b.gesperrt); b.geladen(); assert.equal(b.stufen, FUNKE.ueberhitzen.geladen);
  for (let i = 0; i < 60; i++) b.schuss(); assert.ok(b.gesperrt);
  let offen = false; for (let i = 0; i < 20 && !offen; i++) offen = b.schritt(0.05) === 'offen';
  assert.ok(offen); b.geladen(true); assert.equal(b.stufen, 0); b.schritt(0.05); assert.ok(!b.gesperrt);
});

test('Leben: 225 plus 50 gelbe Rüstung; Treffer der Roboter zählen im Maß des Trios', () => {
  const h = new Held(), M = HELDEN.funke.mass; h.setze(HELDEN.funke);
  assert.deepEqual([h.panzer, h.leben], [50, 225]);
  h.schaden(20); assert.ok(Math.abs(h.panzer - (50 - 10 * M)) < 1e-6); assert.equal(h.leben, 225);
  h.schaden(60); assert.equal(h.panzer, 0); assert.ok(h.leben < 225 && h.leben > 100);
  let n = 2; while (!h.tot && n < 50) { h.schaden(20); n++; }
  assert.ok(n >= 5 && n <= 12, `${n} Treffer`);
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
test('Hitzering: kalt, glüht, überhitzt (R lässt ab), weiß, nach dem Ablassen grau', async () => {
  const { Brenner, hitzeZustand, FUNKE } = await import('../quelle/funke.js');
  const b = new Brenner();
  assert.equal(hitzeZustand(b), '');
  for (let i = 0; i < 10; i++) b.schuss();
  assert.equal(hitzeZustand(b), 'glut');
  while (!b.ueberhitzt) b.schuss();
  assert.equal(hitzeZustand(b), 'bereit', 'past half: blinks – the valve is ready');
  assert.ok(b.ablassen());
  assert.equal(hitzeZustand(b), 'kalt', 'just vented');
  for (let i = 0; i < 120; i++) b.schuss();
  b.schaden(2400); b.zuende();
  assert.equal(hitzeZustand(b), 'weiss');
  assert.ok(FUNKE.ablassen.ab / FUNKE.ueberhitzen.stufen <= 0.25, 'the vent is ready from a quarter of the heat (Justin, 10 Dec)');
});
