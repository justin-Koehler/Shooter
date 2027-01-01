// HEIST 05: the stages in order, the dark city, the two hazards.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../quelle/blackout.js';

test('from Rook to the decision, in order; dark from the main switch on', () => {
  const r = new M.Blackout();
  assert.ok(!r.hinein()); assert.ok(r.starte()); assert.ok(r.vorbereite('stiefel')); assert.equal(r.schutz(20), 10); assert.ok(r.hinein());
  assert.ok(!r.hinaus(), 'not before the cell');
  for (const name of ['west', 'ost', 'haupt', 'zelle']) {
    assert.equal(r.phase, name); assert.equal(r.dunkel, name === 'zelle'); const q = r.stelle;
    assert.ok(!r.halte(20, 99, 99, q.schnell), 'not from across the hall');
    assert.ok(r.halte(q.schnell ? q.dauer / 2 : q.dauer, ...q.ort, q.schnell));
  }
  assert.ok(!r.besiegt(1)); assert.ok(r.besiegt(0)); assert.ok(r.hinaus()); assert.ok(r.dunkel); assert.ok(!r.entkommen(100, 1)); assert.ok(r.entkommen(60, 0)); assert.ok(r.dunkel);
  assert.equal(r.entscheide('verkaufen').lohn, 6500); assert.ok(!r.dunkel);
  assert.equal(new M.Blackout(r.stand()).stufe, 'fertig');
  const s = new M.Blackout({ stufe: 'flucht', hilfe: 'plan', vorher: 'abend' }); assert.equal(s.stufe, 'tor'); assert.ok(!s.dunkel); assert.equal(s.vorher, 'abend');
});

test('the arc can be jumped, the floor is announced before it bites', () => {
  assert.equal(M.bogenZ(0, 15), -15); assert.equal(M.bogenZ(30 / M.BOGEN.tempo, 15), 15);
  assert.ok(M.bogenTrifft(0, 15, -15, 0)); assert.ok(!M.bogenTrifft(0, 15, -15, 1), 'in the air');
  assert.deepEqual(M.platte(0), { warnt: -1, scharf: 0 }); assert.ok(!M.platteTrifft(0, -3, 0));
  assert.ok(M.platteTrifft(2, -3, 0)); assert.ok(!M.platteTrifft(2, 3, 0)); assert.ok(M.platteTrifft(M.BODENPLATTE.takt + 2, 3, 0));
});
