import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Zahlen, ZAHLEN } from '../quelle/zahlen.js';
import { Schlacht, ARTEN, POOL } from '../quelle/gegner.js';

const raum = { bewege() {}, sicht() { return true; } };

test('Treffer auf denselben Gegner sammeln sich zu einer Zahl', () => {
  const Z = new Zahlen();
  const g = { nr: 1 };
  Z.treffer(g, 14, 'normal', false, 0, 2, 0);
  Z.schritt(0.1);
  Z.treffer(g, 14, 'normal', false, 0, 2, 0);
  const l = Z.liste();
  assert.equal(l.length, 1);
  assert.equal(l[0].wert, 28);
});

test('nach der Sammelzeit beginnt eine neue Zahl', () => {
  const Z = new Zahlen();
  const g = { nr: 1 };
  Z.treffer(g, 10, 'normal', false, 0, 2, 0);
  Z.schritt(ZAHLEN.sammeln + 0.05);
  Z.treffer(g, 10, 'normal', false, 0, 2, 0);
  assert.equal(Z.liste().length, 2);
});

test('Kopftreffer färben die Sammelzahl und stehen über Panzer', () => {
  const Z = new Zahlen();
  const g = { nr: 3 };
  Z.treffer(g, 10, 'panzer', false, 0, 2, 0);
  Z.treffer(g, 20, 'kopf', false, 0, 2, 0);
  Z.treffer(g, 10, 'panzer', false, 0, 2, 0);
  const [z] = Z.liste();
  assert.equal(z.art, 'kopf');
  assert.equal(z.wert, 40);
  assert.ok(z.puls > 0, 'jeder Treffer lässt die Zahl kurz anschwellen');
});

test('Zahlen verblassen und verschwinden', () => {
  const Z = new Zahlen();
  Z.treffer({ nr: 1 }, 10, 'normal', false, 0, 2, 0);
  Z.schritt(ZAHLEN.dauer * 0.9);
  assert.ok(Z.liste()[0].sicht < 0.5);
  Z.schritt(ZAHLEN.dauer * 0.2);
  assert.equal(Z.liste().length, 0);
});

test('ein tödlicher Treffer markiert die Zahl und schließt sie', () => {
  const Z = new Zahlen();
  const g = { nr: 9 };
  Z.treffer(g, 30, 'normal', true, 0, 2, 0);
  Z.treffer(g, 5, 'normal', false, 0, 2, 0);
  const l = Z.liste();
  assert.equal(l.length, 2);
  assert.ok(l[0].tot);
});

test('nie mehr als ZAHLEN.max Zahlen zugleich (älteste weichen)', () => {
  const Z = new Zahlen();
  for (let i = 0; i < ZAHLEN.max + 10; i++) Z.treffer({ nr: i }, 5, 'normal', false, i, 2, 0);
  const l = Z.liste();
  assert.equal(l.length, ZAHLEN.max);
  assert.equal(l[l.length - 1].x, ZAHLEN.max + 9);
});

test('Schlacht meldet jeden Treffer mit Art: Kopf, Kern, Panzer, normal', () => {
  const S = new Schlacht(raum, () => 0.5);
  const l = S.setze('laeufer', 0, 0), b = S.setze('brecher', 5, 0), k = S.setze('koloss', 10, 0), s = S.setze('spaeher', 15, 0);
  S.treffe(l, 10, true, false);
  S.treffe(b, 10, false, false);
  S.treffe(b, 10, true, false);
  S.treffe(k, 10, false, true);
  S.treffe(s, 10, false, false);
  const arten = S.zahlen.map((z) => z.art);
  assert.deepEqual(arten, ['kopf', 'panzer', 'kopf', 'kern', 'normal']);
  assert.equal(S.zahlen[0].w, 10 * ARTEN.laeufer.kopf);
});

test('Rüstung schluckt einen Teil des Schadens, Kopftreffer gehen durch; die Zahl zeigt den echten Schaden', () => {
  const S = new Schlacht(raum, () => 0.5);
  const b = S.setze('brecher', 0, 0);
  S.treffe(b, 100, false, false);
  assert.equal(Math.round(ARTEN.brecher.ruestung - b.ruestung), Math.round(100 * (1 - POOL.ruestungSchluckt)));
  assert.equal(S.zahlen.at(-1).art, 'panzer');
  const vorher = b.ruestung;
  S.treffe(b, 10, true, false);
  assert.equal(Math.round(vorher - b.ruestung), Math.round(10 * ARTEN.brecher.kopf));
});

test('der letzte Treffer meldet tot', () => {
  const S = new Schlacht(raum, () => 0.5);
  const l = S.setze('laeufer', 0, 0);
  S.treffe(l, 1000, false, false);
  assert.equal(S.zahlen.at(-1).tot, true);
});
