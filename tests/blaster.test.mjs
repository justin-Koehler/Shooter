import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Blaster } from '../quelle/blaster.js';

function halte(b, sek, abzug, dt = 1 / 60) {
  let n = 0;
  for (let t = 0; t < sek - 1e-9; t += dt) n += b.schritt(dt, abzug, false);
  return n;
}

test('Dauerfeuer: acht Schuss pro Sekunde (Tabelle des Nutzers)', () => {
  const b = new Blaster();
  const n = halte(b, 1.0, true);
  assert.ok(n >= 8 && n <= 9, 'Schüsse: ' + n);
});

test('nach langer Pause fällt genau ein Schuss, kein Feuerstoß', () => {
  const b = new Blaster();
  halte(b, 5, false);
  assert.equal(b.schritt(1 / 60, true, false), 1);
  assert.equal(b.schritt(1 / 60, true, false), 0);
});

test('leeres Magazin lädt von selbst nach; beim Laden fällt kein Schuss', () => {
  const b = new Blaster();
  let n = 0, t = 0;
  while (b.magazin > 0 && t < 10) { n += b.schritt(1 / 60, true, false); t += 1 / 60; }
  assert.equal(n, b.groesse);
  assert.ok(b.laedt, 'lädt nach');
  assert.equal(halte(b, b.ladezeit - 0.1, true), 0);
  halte(b, 0.2, false);
  assert.equal(b.magazin, b.groesse);
  assert.ok(!b.laedt);
});

test('Nachladen: bei vollem Magazin nichts, sonst füllt es nach der Ladezeit auf', () => {
  const b = new Blaster();
  b.schritt(1 / 60, false, true);
  assert.ok(!b.laedt);
  halte(b, 0.5, true);
  const rest = b.magazin;
  assert.ok(rest < b.groesse);
  b.schritt(1 / 60, false, true);
  assert.ok(b.laedt);
  assert.equal(b.magazin, rest, 'während des Ladens bleibt der Stand');
  halte(b, b.ladezeit + 0.05, false);
  assert.equal(b.magazin, b.groesse);
});

test('Streuung wächst im Dauerfeuer bis zu einer Grenze und geht in Ruhe zurück', () => {
  const b = new Blaster();
  assert.equal(b.streuung, 0);
  halte(b, 1.5, true);
  const heiss = b.streuung;
  assert.ok(heiss > 0.01 && heiss <= 0.035, 'Streuung ' + heiss);
  halte(b, 1.5, false);
  assert.ok(b.streuung < 0.001);
});

test('ein Ruckler (große Zeitspanne) gibt höchstens zwei Schüsse', () => {
  const b = new Blaster();
  assert.ok(b.schritt(0.1, true, false) <= 2);
});
