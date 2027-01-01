// HEIST 07: the phases in order, the tank, what the two favours change and where a blinking machine lands.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../quelle/godcomplex.js';

const innen = (hilfe = 'akte') => { const r = new M.GodComplex(); assert.ok(r.starte()); assert.ok(r.vorbereite(hilfe)); assert.ok(r.hinein()); return r; };

test('from Echo to the decision, in order', () => {
  const r = innen();
  assert.equal(r.stelle, null);
  assert.ok(!r.besiegt(1)); assert.ok(r.besiegt(0)); assert.ok(r.besiegt(0)); assert.equal(r.phase, 'heilt');
  assert.ok(r.heilung > 0); assert.equal(r.halte(M.PANZER.dauer, ...M.PANZER.ort, 'funke'), 'tank'); assert.equal(r.heilung, 0);
  assert.ok(r.besiegt(0)); assert.equal(r.phase, 'daten'); assert.ok(!r.besiegt(0));
  assert.equal(r.halte(M.KERN.dauer / 2, ...M.KERN.ort, M.KERN.schnell), 'kern');
  assert.ok(!r.hinaus()); assert.ok(r.besiegt(0)); assert.ok(r.hinaus()); assert.ok(!r.entkommen(100, 1)); assert.ok(r.entkommen(60, 0));
  assert.equal(r.entscheide('verkaufen').lohn, 15000);
  assert.equal(new M.GodComplex(r.stand()).stufe, 'fertig');
  assert.equal(new M.GodComplex({ stufe: 'drin', hilfe: 'akte' }).stufe, 'tuer');
});

test('the two favours and the blink', () => {
  const akte = innen('akte'), hemmer = innen('hemmer');
  assert.equal(akte.schild, 0); assert.equal(hemmer.schild, M.SCHILD);
  assert.equal(hemmer.sprungTakt, akte.sprungTakt * 2);
  for (const held of M.PLAETZE) for (const r of [0, 0.5, 0.999]) {
    const p = M.sprungZiel(r, held, [0, -8]);
    assert.ok(p && Math.hypot(p[0] - held[0], p[1] - held[1]) > 3.5);
  }
});
