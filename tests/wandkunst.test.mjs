import test from 'node:test';
import assert from 'node:assert/strict';
import { Wandkunst, AUFTRAEGE, WERBUNG, lohn, MINDEST } from '../quelle/wandkunst.js';

test('pay stays inside 30 to 150 and grows with wall, colours and signature', () => {
  for (const a of AUFTRAEGE) {
    assert.equal(lohn(a, MINDEST - 0.01, 3, true), 0);
    assert.equal(lohn(a, MINDEST, 1, false), a.lohn[0]);
    assert.equal(lohn(a, 1, 3, true), a.lohn[1]);
    assert.ok(a.lohn[0] >= 30 && a.lohn[1] <= 150);
  }
  assert.equal(lohn(WERBUNG[0], 1, 3, true), 0);
});

test('bigger walls once known; a painted wall is gone and stays painted', () => {
  const k = new Wandkunst(null), namen = () => k.offene(false).map((a) => a.id);
  assert.deepEqual(namen(), AUFTRAEGE.filter((a) => a.ab === 0).map((a) => a.id));
  assert.ok(k.fertig('hof', 'data:x')); assert.ok(!k.fertig('hof', 'data:y'));
  k.fertig('lager', 'data:x');
  assert.ok(namen().includes('kite') && !namen().includes('hof') && !namen().includes('fassade'));
  assert.equal(k.offene(true).length, namen().length + WERBUNG.length);
  assert.equal(new Wandkunst(JSON.stringify(k.stand())).bekannt, 2);
  assert.equal(new Wandkunst('{kaputt').bekannt, 0);
});
