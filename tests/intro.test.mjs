import test from 'node:test';
import assert from 'node:assert/strict';
import { Intro, DAUER, SAETZE, TOENE, schnittBei } from '../quelle/intro.js';

function lauf() {
  const L = { saetze: [], toene: [], schnitte: new Set(), ab: 0, ende: 0 };
  const I = new Intro({ auf() {}, ab() { L.ab++; }, satz: (w, t) => L.saetze.push(t), ton: (n) => L.toene.push(n), bild: (t, s) => L.schnitte.add(s) });
  I.starte(() => L.ende++);
  return { I, L };
}

test('the intro runs through its five shots and hands over once, within 25 s', () => {
  const { I, L } = lauf();
  let t = 0; while (I.an && t < 60) { I.schritt(0.1); t += 0.1; }
  assert.ok(DAUER <= 25 && t <= 25.1);
  assert.deepEqual([...L.schnitte], [1, 2, 3, 4, 5]);
  assert.equal(L.saetze.length, SAETZE.length); assert.equal(L.toene.length, TOENE.length);
  assert.equal(L.ende, 1); assert.equal(L.ab, 1);
});

test('skipping hands over at once; leaving the world does not', () => {
  const a = lauf(); a.I.fertig(); a.I.fertig(); assert.equal(a.L.ende, 1);
  const b = lauf(); b.I.abbrechen(); b.I.schritt(30); assert.equal(b.L.ende, 0); assert.equal(b.L.ab, 1);
  assert.equal(schnittBei(0), 1); assert.equal(schnittBei(18), 5);
});
