// HEIST 03: the stages in order, the wagons and the guards who ride along.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../quelle/gueterzug.js';

test('from Mint to the decision, in order', () => {
  const r = new M.Gueterzug();
  assert.ok(!r.los()); assert.ok(r.starte()); assert.ok(r.vorbereite('plan')); assert.ok(r.los());
  assert.equal(M.wache(2, 'plan').length, M.WACHEN[2].length - 1);
  assert.ok(!r.frei(0, 1), 'a wagon still unvisited'); assert.ok(!r.frei(1, 0)); assert.ok(r.frei(0, 0));
  for (const q of [M.KISTE, M.BREMSE]) {
    assert.equal(r.stelle, q); assert.ok(!r.halte(10, null, null, 'ori'), 'not on that wagon');
    assert.ok(!r.halte(M.DAUER / 2, q.u, q.v, 'nobody')); r.halten = 0; assert.ok(r.halte(M.DAUER / 2, q.u, q.v, q.schnell), 'its own hero is twice as fast');
  }
  assert.ok(r.angekommen()); assert.ok(!r.entkommen(100, 1)); assert.ok(r.entkommen(60, 0));
  assert.equal(r.entscheide('behalten').lohn, 3500);
  assert.equal(new M.Gueterzug(r.stand()).stufe, 'fertig');
  assert.equal(new M.Gueterzug({ stufe: 'bremse', hilfe: 'kuppel' }).stufe, 'lauer', 'an interrupted ride starts on the platform');
});

test('braking ends in a standstill at the mark', () => {
  let rest = 60, n = 0;
  while (rest > 0.1 && n++ < 10000) rest -= Math.min(rest, M.bremsTempo(M.TEMPO, rest) / 60);
  assert.ok(rest <= 0.1, `${rest} m left`); assert.ok(n < 60 * 25, `${(n / 60).toFixed(0)} s`);
});

test('a guard goes with his wagon and never over its edge', () => {
  const g = { px: 0, pz: 0, pa: 0, x: 10, z: 5, a: Math.PI / 2 }, k = { x: 9, z: 0 };
  M.mitnehmen(k, g);
  assert.ok(Math.abs(k.x - 10) < 1e-9 && Math.abs(k.z - 9.4) < 1e-9, `${k.x}, ${k.z}`);
});
