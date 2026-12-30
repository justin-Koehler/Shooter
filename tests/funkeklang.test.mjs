// Funkes Geräusche: jedes läuft gegen das Mischpult, der Zustandshörer meldet nur Übergänge, der Untergrund stimmt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FunkeKlang, bodenArt } from '../quelle/funkeklang.js';
import { Brenner } from '../quelle/funke.js';
import { BAEUME } from '../quelle/brooklynplan.js';

// Mischpult-Attrappe: zählt, was gespielt wird (den echten Graphen prüft klang.test.mjs)
const misch = () => {
  const n = { toene: 0, dauer: {} };
  const ton = () => { n.toene++; };
  return { n, ctx: {}, ui: {}, _ton: ton, _stoss: ton, _metall: ton, _kanal: () => ({}), _dauer: (name, f, q, laut, an) => { n.dauer[name] = an ? laut : 0; } };
};
const spieler = () => ({ tempo: 0, hochzieh: 0, hopp: 0, rolle: 0, k: { x: 0, y: 0, z: 0 } });

test('jedes Geräusch spielt, ohne ctx bleibt alles still', () => {
  const k = misch(), f = new FunkeKlang(k);
  for (const [m, ...a] of [['schuss', 0.9, 3], ['nachladen', 0.9], ['kuehlt'], ['glutInKlinge'], ['axtSchlag', true, 1], ['rutschen'], ['wurf'], ['flascheLandet', 5], ['kante'], ['hopp'], ['rollen']]) {
    const vor = k.n.toene; f[m](...a); assert.ok(k.n.toene > vor, m);
  }
  k.ctx = null; const vor = k.n.toene; f.schuss(1, 1); f.nachladen(); f.schritt({}); f.leise(); assert.equal(k.n.toene, vor);
});

test('Zustand: Abkühlen nur beim langsamen Unterschreiten, Flasche nur beim Aufschlag, Wind nur bei hohem Tempo', () => {
  const k = misch(), f = new FunkeKlang(k), b = new Brenner(), s = spieler(), tank = { nr: 1, zustand: 'fliegt', p: { x: 1, z: 1 } };
  const lauf = () => { const vor = k.n.toene; f.schritt({ dt: 0.016, brenner: b, axt: false, glut: 0, spieler: s, flaschen: [tank] }); return k.n.toene - vor; };
  b.stufen = 6; assert.ok(lauf() > 0, 'die geworfene Flasche pfeift'); assert.equal(lauf(), 0);
  b.stufen = 0; assert.equal(lauf(), 0, 'abgelassen: das Entlüften hat seinen eigenen Ton');
  b.stufen = 2.55; lauf(); b.stufen = 2.45; assert.ok(lauf() > 0); assert.equal(lauf(), 0);
  tank.zustand = 'liegt'; assert.ok(lauf() > 0); assert.equal(lauf(), 0);
  assert.equal(k.n.dauer.laufWind, 0); s.tempo = 9; lauf(); assert.equal(k.n.dauer.laufWind, 0, 'sprint is silent'); s.tempo = 14; lauf(); assert.ok(k.n.dauer.laufWind > 0);
  f.leise(); assert.equal(k.n.dauer.laufWind, 0);
});

test('Untergrund in Brooklyn: Asphalt, Stein, Laub, Metall; Regen geht vor', () => {
  const o = { brooklyn: true };
  assert.equal(bodenArt({ x: 0, y: 0, z: 0 }, o), 'asphalt');
  assert.equal(bodenArt({ x: 30, y: 0.16, z: 50 }, o), 'stein');
  assert.equal(bodenArt({ x: BAEUME[0][0], y: 0.16, z: BAEUME[0][1] }, o), 'laub');
  assert.equal(bodenArt({ x: 30, y: 2, z: 50 }, o), 'metall');
  assert.equal(bodenArt({ x: 0, y: 0, z: 0 }, { brooklyn: true, nass: true }), 'nass');
  assert.equal(bodenArt({ x: 0, y: 0, z: 0 }), 'stein');
});
