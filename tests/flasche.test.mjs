// Funke's pressure tank (E), Justin's design of 9 December.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Flaschen } from '../quelle/flasche.js';
import { FUNKE } from '../quelle/funke.js';
import { Schlacht } from '../quelle/gegner.js';
import { Raum } from '../quelle/kollision.js';

const W = { wurf: FUNKE.flasche.wurf, hoch: FUNKE.flasche.hoch, schwere: FUNKE.flasche.schwere };
const lauf = (F, sek, raum = null, gegner = []) => { const ev = []; for (let t = 0; t < sek; t += 1 / 60) ev.push(...F.schritt(1 / 60, raum, gegner)); return ev; };
const flach = { x: 0, y: 0, z: -1 }, schraeg = { x: 0, y: Math.SQRT1_2, z: -Math.SQRT1_2 };

test('thrown flat from the shoulder it flies about 30 m; thrown upward much further – and then lies still', () => {
  const F = new Flaschen();
  const a = F.wirf({ x: 0, y: 1.5, z: 0 }, flach, W); lauf(F, 5);
  assert.equal(a.zustand, 'liegt');
  assert.ok(-a.p.z > 20, `flat: ${(-a.p.z).toFixed(1)} m`);
  const b = F.wirf({ x: 0, y: 1.5, z: 0 }, schraeg, W); lauf(F, 8);
  assert.ok(-b.p.z > 55, `upward: ${(-b.p.z).toFixed(1)} m`);
  assert.equal(F.liste.length, 1, 'one tank at a time');
});

test('a wall stops it: it drops at the wall', () => {
  const F = new Flaschen(), raum = new Raum([{ x0: -5, x1: 5, z0: -12, z1: -11, y0: 0, y1: 10 }]);
  const f = F.wirf({ x: 0, y: 1.5, z: 0 }, flach, W); lauf(F, 4, raum);
  assert.equal(f.zustand, 'liegt');
  assert.ok(f.p.z > -11.1, `stopped at ${f.p.z.toFixed(2)}`);
});

test('a rifle round finds the tank: the ray hits it, a ray beside it misses', () => {
  const F = new Flaschen();
  const f = F.wirf({ x: 0, y: 1.5, z: 0 }, flach, W); lauf(F, 5);
  const o = { x: 0, y: 1.6, z: 0 }, zu = { x: f.p.x - o.x, y: f.p.y + 0.3 - o.y, z: f.p.z - o.z }, l = Math.hypot(zu.x, zu.y, zu.z);
  const d = { x: zu.x / l, y: zu.y / l, z: zu.z / l };
  assert.equal(F.strahl(o, d).f, f);
  assert.equal(F.strahl(o, { x: d.x + 0.2, y: d.y, z: d.z }), null);
});

test('Halligan rips the valve off: it shoots flat through the robots in its path and blows up at the end', () => {
  const F = new Flaschen();
  const f = F.wirf({ x: 0, y: 1.5, z: 0 }, flach, W); f.zustand = 'liegt'; f.p = { x: 0, y: 0.15, z: -2 };
  assert.equal(F.nahe(0, 0, 2.8, flach), f, 'in reach');
  assert.equal(F.nahe(0, 0, 2.8, { x: 0, y: 0, z: 1 }), null, 'not behind you');
  const robo = (x, z) => ({ k: { x, y: 0, z }, a: { r: 0.5, h: 2 }, leben: 100 });
  const gegner = [robo(0, -10), robo(0.6, -20), robo(5, -15)];
  F.zuende(f, flach);
  const ev = lauf(F, 2.5, null, gegner);
  const getroffen = ev.filter((e) => e.typ === 'rakete').map((e) => e.g);
  assert.deepEqual(getroffen, [gegner[0], gegner[1]], 'the two in line, not the one off to the side');
  const k = ev.find((e) => e.typ === 'knall');
  assert.ok(k && Math.abs(-k.z - 2 - FUNKE.flasche.rakete.weite) < 2, 'blows up at the end of its flight');
  assert.equal(F.liste.length, 0);
});

test('the rocket stops at a wall and blows up there', () => {
  const F = new Flaschen(), raum = new Raum([{ x0: -5, x1: 5, z0: -16, z1: -15, y0: 0, y1: 10 }]);
  const f = F.wirf({ x: 0, y: 1.5, z: 0 }, flach, W); f.zustand = 'liegt'; f.p = { x: 0, y: 0.15, z: -1 };
  F.zuende(f, flach);
  const k = lauf(F, 2, raum).find((e) => e.typ === 'knall');
  assert.ok(k && k.z > -15.1 && k.z < -13, `at ${k && k.z.toFixed(2)}`);
});

test('a Breaker goes for a tank lying near it, even far from the player, and tears it open', () => {
  const S = new Schlacht(new Raum([]), () => 0.5);
  const g = S.setze('brecher', 0, 0); g.zustand = 'jagt'; g.sichtUhr = 0;
  const tank = { art: 'flasche', x: 12, z: 0, r: 0.4, weg: false, lockt: true };
  S.deckung = [tank];
  const sp = { x: -40, y: 0, z: 0, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true };
  let riss = null;
  for (let i = 0; i < 60 * 12 && !riss; i++) { for (const e of S.schritt(1 / 60, sp, [])) if (e.typ === 'abriss') riss = e; S.deckung = tank.weg ? [] : [tank]; }
  assert.ok(riss, 'tore it open');
  assert.equal(riss.d, tank);
});
