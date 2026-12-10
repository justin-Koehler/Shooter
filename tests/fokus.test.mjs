import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FOKUS, fokusAn, fokusMissionen } from '../quelle/fokus.js';
import { MISSIONEN } from '../quelle/kampagne_daten.js';

test('Fokus: Kapitel 1 der Bibel hat drei Aufträge, alle vorhanden', () => {
  const m = fokusMissionen(MISSIONEN);
  assert.deepEqual(m.map((x) => x.id), ['tagschicht', 'blech', 'techniker', 'wache9', 'rathaus', 'sendepause', 'lindenpark']);   // 10 Dec: prologue + reworked chapter 1
  assert.ok(m.every((x) => x.kapitel === FOKUS.kapitel));
});

test('Fokus ist an, außer mit ?fokus=aus', () => {
  assert.equal(fokusAn(''), true);
  assert.equal(fokusAn('?fokus=aus'), false);
  assert.equal(fokusAn('?held=funke'), true);
});
