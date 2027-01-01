// HEIST 04: the stages in order, the seals, the two curses.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../quelle/sammler.js';

test('from Echo to the decision, in order', () => {
  const r = new M.Sammler();
  assert.ok(!r.hinein()); assert.ok(r.starte()); assert.ok(r.vorbereite('kerze')); assert.equal(r.schutz(20), 10); assert.ok(r.hinein());
  assert.ok(!r.hinaus(), 'not before the heart');
  for (const name of ['heilige', 'uhr', 'dose', 'herz']) {
    assert.equal(r.phase, name); const q = r.stelle;
    assert.ok(!r.halte(20, 99, 99, q.schnell), 'not from across the hall');
    assert.ok(!r.halte(q.dauer / 2, ...q.ort, 'nobody')); r.halten = 0; assert.ok(r.halte(q.schnell ? q.dauer / 2 : q.dauer, ...q.ort, q.schnell));
  }
  assert.ok(!r.besiegt(1)); assert.ok(r.besiegt(0)); assert.ok(r.hinaus()); assert.ok(!r.entkommen(100, 1)); assert.ok(r.entkommen(60, 0));
  assert.equal(r.entscheide('behalten').lohn, 5000);
  assert.equal(new M.Sammler(r.stand()).stufe, 'fertig');
  assert.equal(new M.Sammler({ stufe: 'drin', hilfe: 'schluessel' }).stufe, 'tuer', 'an interrupted night starts at the door');
});

test('the saint is only watched from the front, the ring can be jumped', () => {
  // gier 0 looks towards -z
  assert.ok(M.gesehen(0, 0, -5)); assert.ok(!M.gesehen(0, 0, 5)); assert.ok(!M.gesehen(0, 5, 0));
  const t = 1, r = M.ringWeite(t);
  assert.ok(M.ringTrifft(t, r, 0)); assert.ok(!M.ringTrifft(t, r, 1), 'in the air'); assert.ok(!M.ringTrifft(t, r + 2, 0));
});
