// Gegner im Hero-Shooter-Maß: Schild → Rüstung → Leben.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Schlacht, ARTEN, POOL } from '../quelle/gegner.js';

const neu = (art) => { const S = new Schlacht(null, () => 0.5); return { S, g: S.setze(art, 0, 0) }; };

test('Werte: Läufer 200, Brecher 1000 + 400 Rüstung, Koloss mit Schild, Krabbler stirbt an einem Bolzen', () => {
  assert.equal(ARTEN.laeufer.leben + (ARTEN.laeufer.ruestung || 0), 200);
  assert.equal(ARTEN.brecher.leben, 1000); assert.equal(ARTEN.brecher.ruestung, 400);
  assert.ok(ARTEN.koloss.schild >= 1000);
  assert.ok(ARTEN.krabbler.leben <= 14);
  assert.ok(ARTEN.spaeher.leben >= 50 && ARTEN.spaeher.leben <= 90);
});

test('Rüstung schluckt 30 %, Kern geht voll durch', () => {
  const { S, g } = neu('brecher');
  g.leben = 300; g.ruestung = 200;   // smaller numbers, same rule
  S.treffe(g, 100, false, false);
  assert.equal(Math.round(g.ruestung), 200 - 70);
  assert.equal(g.leben, 300);
  S.treffe(g, 100, false, true);
  assert.equal(Math.round(g.ruestung), 0);
  assert.equal(Math.round(g.leben), 300 - (150 - 130), 'Kern ×1,5 geht ohne Abzug durch die Rüstung ins Leben');
});

test('Schild fängt zuerst und lädt nach 3 s Ruhe wieder auf', () => {
  const { S, g } = neu('koloss');
  const s0 = g.schild;
  S.treffe(g, 400, false, false);
  assert.equal(g.schild, s0 - 400);
  assert.equal(g.leben, ARTEN.koloss.leben);
  S.erhole(g, 2);
  assert.equal(g.schild, s0 - 400, 'nicht vor 3 s');
  S.erhole(g, 2);
  assert.ok(g.schild > s0 - 400 && g.schild <= s0);
  assert.ok(POOL.schildRuhe === 3);
});

test('Überschaden läuft weiter in die nächste Schicht', () => {
  const { S, g } = neu('laeufer');
  S.treffe(g, 60, false, false);
  const r = ARTEN.laeufer.ruestung || 0;
  assert.equal(Math.round(g.ruestung + g.leben), Math.round(200 - Math.min(r, 60 * 0.7) - Math.max(0, 60 - r / 0.7)));
});
