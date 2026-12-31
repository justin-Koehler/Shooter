import { test } from 'node:test';
import * as THREE from 'three';
import assert from 'node:assert/strict';
import { Brenner, FUNKE, flaschenKnall, flaschenSprung } from '../quelle/funke.js';
import { Schlacht, ARTEN } from '../quelle/gegner.js';
import { Raum } from '../quelle/kollision.js';
import { Held } from '../quelle/held.js';
import { HELDEN } from '../quelle/helden.js';
import { imWeg, mauerbruch } from '../quelle/funkebreach.js';
import { Blaster } from '../quelle/blaster.js';
import { Flaschen } from '../quelle/flasche.js';
import { Spieler } from '../quelle/spieler.js';

const spielerWeit = { x: 0, y: 0, z: 300, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true };

test('Gewehr: 17 Schaden, 10 Schuss je Sekunde, 36 im Magazin', () => {
  const G = FUNKE.gewehr;
  assert.deepEqual([G.schaden, 1 / G.takt, G.magazin], [17, 10, 36]);
  const b = new Brenner(); let sum = 0;
  for (let i = 0; i < 72; i++) { sum += G.schaden * b.faktor; b.schuss(); }
  assert.ok(sum / 72 > 17 && sum / 72 < 22, String(sum / 72));
});

test('Hitze: jeder Schuss heizt, sie bleibt beim Nachladen und kühlt erst nach einer Pause langsam', () => {
  const b = new Brenner(), U = FUNKE.ueberhitzen; for (let i = 0; i < 100; i++) assert.equal(b.schuss(), false);
  assert.ok(Math.abs(b.stufen - 7) < 1e-6 && Math.abs(b.faktor - 1.21) < 1e-9);
  b.schritt(U.kuehlNach - 0.1); assert.ok(Math.abs(b.stufen - 7) < 1e-6); for (let i = 0; i < 25; i++) b.schritt(0.1); assert.ok(b.stufen < 6.3 && b.stufen > 5.5, String(b.stufen));
  for (let i = 0; i < 30; i++) b.schritt(1); assert.equal(b.faktor, 1);
});

test('Ultimate: bei 100 % Hitze geht der Flammenwerfer von selbst an, danach ist das Gewehr kalt', () => {
  const b = new Brenner(); let n = 0, an = false; while (!an && n < 400) { an = b.schuss(); n++; }
  assert.ok(an && b.weiss, 'ohne Taste'); assert.ok(n > 3 * 36 && n < 5 * 36, `${n} Schuss`); assert.equal(b.glutStand, 6);
  assert.equal(b.schuss(), false); assert.ok(!b.tat('finisher')); assert.equal(b.ablassen(), null);
  let t = 0, ende = false; while (!ende && t < 20) { ende = b.schritt(0.1) === 'ende'; t += 0.1; }
  assert.ok(Math.abs(t - FUNKE.weissglut.dauer) < 0.15, String(t)); assert.deepEqual([b.weiss, b.stufen], [false, 0]);
  b.heize(10); assert.ok(b.weiss); b.gefallen(); assert.ok(!b.weiss && b.stufen === 0, 'Niederschlag beendet ihn');
});

test('Kunststücke heizen, dieselbe Art erst nach der Sperrzeit wieder', () => {
  const b = new Brenner(); assert.ok(b.tat('abpraller')); assert.ok(!b.tat('abpraller')); assert.ok(b.tat('rutschen')); assert.equal(b.stufen, 2 * FUNKE.taten.heizt);
  for (let i = 0; i < 61; i++) b.schritt(0.1); assert.ok(b.tat('abpraller'));
});

test('Breach: zwei Ladungen, eine je 6 s nacheinander', () => {
  const b = new Brenner(); assert.ok(b.rutsche() && b.rutsche()); assert.equal(b.rutsche(), null);
  b.schritt(5.9); assert.equal(b.ladungen, 0); b.schritt(0.2); assert.equal(b.ladungen, 1); b.schritt(5.9); assert.equal(b.ladungen, 2);
  b.rutsche(); assert.ok(!b.trefferImSlide() && !b.trefferImSlide() && b.trefferImSlide() && !b.trefferImSlide(), 'genau beim dritten Treffer');
});

test('Breach: rund 9 m geradeaus, aufrecht, auch in der Luft ohne zu fallen, bei jeder Bildrate gleich', () => {
  for (const hoch of [0, 5]) {
    const weit = [30, 60, 144].map((hz) => { const s = new Spieler(new THREE.PerspectiveCamera(), new Raum([]), { vor: 0, seit: 0, rennen: false, einmal: new Set(), lesen: () => ({ bx: 0, by: 0 }), war: () => false, hoch: () => false, runter: () => false }); s.k.x = s.k.z = 0; s.k.y = hoch; s.k.boden = !hoch; s.gier = 0; s.rutsche(FUNKE.rutschen); assert.equal(s.k.h, 1.8); const z = s.k.z, y = s.k.y; let n = 0; while (s.slide && n++ < 200) s.schritt(1 / hz); assert.ok(s.k.y > y - 0.3, String(s.k.y)); return z - s.k.z; });
    assert.ok(weit.every((w) => w > 8 && w < 10), String(weit));
  }
});

test('Breach: bricht durch eine dünne Mauer, nicht durch ein volles Haus und nicht durch Niedriges; rammt, wer davor steht', () => {
  const k = { x: 0, y: 0, z: 0, r: 0.36, h: 1.8 }, s = { dx: 1, dz: 0 }, wand = (x1, y1 = 6) => new Raum([{ x0: 1, x1, z0: -20, z1: 20, y0: 0, y1 }]);
  const L = mauerbruch(wand(1.4), k, s, 2); assert.ok(L && L.glut && L.l > 0.3 && L.l < 1 && L.nx === -1, JSON.stringify(L));
  assert.equal(mauerbruch(wand(30), k, s, 2), null); assert.equal(mauerbruch(wand(1.4, 1), k, s, 2), null); assert.equal(mauerbruch(wand(1.4), k, { dx: 0.3, dz: 0.954 }, 9), null, 'nur gestreift');
  const V = new Raum([{ x0: 1, x1: 1.4, z0: -20, z1: 20, y0: 0, y1: 6 }, { x0: 1.2, x1: 2.2, z0: -20, z1: 20, y0: 0, y1: 6, rand: true }]); assert.equal(mauerbruch(V, k, s, 2), null, 'nie durch den Kartenrand');
  const R = wand(1.4); R.loecher.push(L); const q = { x: 0, y: 0, z: 0, vy: 0, r: 0.36, h: 1.8, boden: true }; for (let i = 0; i < 20; i++) R.bewege(q, 28 / 60, 0, 1 / 60); assert.ok(q.x > 5, String(q.x));
  const g = (x, z) => ({ leben: 10, a: { r: 0.4 }, k: { x, y: 0, z } }), G = [g(1.5, 0), g(1.5, 2), g(-1, 0), g(5, 0)]; assert.deepEqual(imWeg(G, k, { x: -2, z: 0 }, s, new Set(), 1.5), [G[0], G[2]]);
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

test('Vent on reload (R): from a quarter of the heat (Justin 10 Dec), 300 there up to 1200; costs one level', () => {
  const b = new Brenner();
  assert.equal(b.ablassen(), null, 'cold rifle: nothing');
  for (let i = 0; i < 60; i++) b.schuss();
  const p = b.ablassen(); assert.ok(p && Math.abs(p.schaden - (300 + 180 * (60 * FUNKE.ueberhitzen.jeSchuss - FUNKE.ablassen.ab))) < 1e-6, String(p && p.schaden));
  assert.ok(Math.abs(b.stufen - (60 * FUNKE.ueberhitzen.jeSchuss - 1)) < 1e-6); assert.equal(b.ablassen(), null, 'not twice at once');
  for (let i = 0; i < 7; i++) b.schritt(1); b.stufen = 8;
  assert.equal(b.ablassen().schaden, 1200);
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
  const b = new Brenner(); b.heize(10);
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
  b.heize(2.1);
  assert.equal(hitzeZustand(b), 'glut');
  while (!b.ueberhitzt) b.schuss();
  assert.equal(hitzeZustand(b), 'bereit', 'past half: blinks – the valve is ready');
  assert.ok(b.ablassen());
  assert.equal(hitzeZustand(b), 'kalt', 'just vented');
  b.heize(10);
  assert.equal(hitzeZustand(b), 'weiss');
  assert.ok(FUNKE.ablassen.ab / FUNKE.ueberhitzen.stufen <= 0.25, 'the vent is ready from a quarter of the heat (Justin, 10 Dec)');
});

test('Backblast: kostet 30 Hitze und drückt fest zurück, ohne Hitze schwächer; Abklingzeit, im Flammenwerfer kürzer und frei', () => {
  const b = new Brenner(); b.heize(5); const p = b.backblast(); assert.ok(p.voll && p.schaden === 45 && p.rueck === 11); assert.equal(b.stufen, 2); assert.equal(b.backblast(), null);
  b.schritt(2.6); const q = b.backblast(); assert.ok(!q.voll && q.rueck < p.rueck); assert.equal(b.stufen, 2);
  b.schritt(2.6); b.heize(10); assert.ok(b.weiss && b.backblast().voll); b.schritt(1.3); assert.ok(b.backblast());
});

test('Perfektes Nachladen: im Fenster 0,35 s schneller, daneben keine Strafe, ein Versuch je Nachladen', () => {
  const G = FUNKE.gewehr, P = G.perfekt, w = new Blaster(G);
  w.lade(); w.rest = w.dauer - P.ab * w.dauer - 0.05; const vorher = w.rest; assert.ok(w.perfekt(P)); assert.ok(Math.abs(vorher - P.bonus - w.rest) < 1e-9); assert.ok(!w.perfekt(P));
  w.lade(); w.rest = w.dauer - 0.1; assert.ok(!w.perfekt(P)); assert.ok(Math.abs(w.rest - (w.dauer - 0.1)) < 1e-9); w.rest = w.dauer - P.ab * w.dauer - 0.05; assert.ok(!w.perfekt(P));
});

test('Druckflasche: haftet an einem Gegner und geht mit ihm, fällt ab, wenn er stirbt; angeschossen 20 % stärker', () => {
  const F = new Flaschen(), g = { leben: 50, a: { r: 0.5, h: 2 }, k: { x: 0, y: 0, z: -4 } }, f = F.wirf({ x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: -1 }, { wurf: 30, hoch: 0, schwere: 14 });
  for (let i = 0; i < 30; i++) F.schritt(1 / 60, null, [g]); assert.equal(f.zustand, 'haftet'); g.k.x = 3; F.schritt(1 / 60, null, [g]); assert.ok(Math.abs(f.p.x - 3) < 0.6);
  g.leben = 0; for (let i = 0; i < 300; i++) F.schritt(1 / 60, null, [g]); assert.equal(f.zustand, 'liegt');
  const b = new Brenner(); b.heize(5); assert.equal(b.knall(true).schaden, Math.round(b.knall().schaden * 1.2));
});

test('Zurückgeworfener Schuss trifft Roboter statt den Helden', () => {
  const S = new Schlacht(new Raum([])), g = { leben: 100, a: { r: 0.5, h: 2 }, k: { x: 0, y: 0, z: -8 } }; S.gegner.push(g); let traf = 0; S.treffe = () => { traf++; };
  S.geschosse.push({ x: 0, y: 1, z: -3, vx: 0, vy: 0, vz: 40, rest: 2, art: 'bolzen', schaden: 5 });
  assert.equal(S.reflektiere({ x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: -1 }, 6, 0.7), 1);
  const held = { x: 0, y: 0, z: 0, r: 0.4, h: 1.8 }; S.e = []; for (let i = 0; i < 30; i++) S.fliegen(1 / 60, [held]);
  assert.equal(traf, 1); assert.equal(S.geschosse.length, 0);
});
