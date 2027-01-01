import test from 'node:test';
import assert from 'node:assert/strict';
import { SecondAlarm, EINSAETZE, PAUSE, ZU_WEIT, RABATT, lohn } from '../quelle/secondalarm.js';

// plays a whole call, task by task
function spiele(s) {
  let was = null;
  while (was !== 'ende') { const a = s.aufgaben().find((x) => !s.lauf.fertig.has(x.i)); was = s.getan(a.i); assert.ok(was); }
}
test('every kind of call can be played to the end and pays 120–350', () => {
  const s = new SecondAlarm({}, () => 0.99);   // the missing man is in the last place searched
  for (const e of EINSAETZE) {
    assert.equal(s.nimm().e, e); assert.equal(s.zahle(), null, 'nothing before the work is done');
    spiele(s); const r = s.zahle(); assert.equal(r.sterne, 5); assert.ok(r.lohn >= 120 && r.lohn <= 350, e.id);
    assert.equal(s.angebot(), null); s.schritt(PAUSE + 1, [0, 0]);
  }
  assert.equal(s.n, EINSAETZE.length); assert.equal(new SecondAlarm(s.stand()).bewertung(), 5);
});
test('slower means less, a marked way out more, never outside the range', () => {
  const e = EINSAETZE[0];
  assert.ok(lohn(e, e.soll) > lohn(e, e.soll * 1.4)); assert.ok(lohn(e, e.soll * 1.4) > lohn(e, e.soll * 2));
  assert.ok(lohn(e, 1, true) > lohn(e, 1)); assert.equal(lohn({ grund: 340, soll: 9 }, 1, true), 350); assert.equal(lohn({ grund: 100, soll: 9 }, 99), 120);
});
test('the missing man is found where the search says, and one walks there', () => {
  const s = new SecondAlarm({ n: 3 }, () => 0.5); assert.equal(s.nimm().e.id, 'vermisst');
  s.getan(0); assert.equal(s.getan(2), 'leer'); assert.equal(s.getan(2), null); assert.equal(s.getan(0), 'stufe');
  const [a] = s.aufgaben(), erster = EINSAETZE[3].stufen[1][0]; assert.deepEqual([a.x, a.z], [erster[1], erster[2]]);
});
test('leaving the scene or cancelling pays nothing', () => {
  const s = new SecondAlarm(); const e = s.nimm().e;
  assert.equal(s.schritt(1, [e.ort[0] + ZU_WEIT + 9, e.ort[1]]), null, 'still on the way');
  s.schritt(1, e.ort); assert.equal(s.schritt(1, [e.ort[0] + ZU_WEIT + 9, e.ort[1]]), 'weg'); assert.equal(s.lauf, null); assert.equal(s.n, 0);
});
test('a rescued shop owner remembers: friend prices and one greeting, kept over a reload', () => {
  const s = new SecondAlarm({ n: 1 }); assert.equal(s.rabatt('pixel'), 1); assert.equal(s.gruss('pixel'), null);
  s.nimm(); spiele(s); assert.equal(s.zahle().dank.laden, 'pixel');
  const t = new SecondAlarm(s.stand()); assert.equal(t.rabatt('pixel'), RABATT); assert.equal(t.rabatt('spaetschicht'), 1);
  assert.ok(t.gruss('pixel')); assert.equal(t.gruss('pixel'), null);
});
