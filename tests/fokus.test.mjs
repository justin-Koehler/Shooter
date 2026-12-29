import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FOKUS, fokusAn, fokusMissionen } from '../quelle/fokus.js';
import { MISSIONEN } from '../quelle/kampagne_daten.js';

test('Fokus: Prolog und Kapitel 1 zuerst, danach die ganze Kampagne ohne geparkte Aufträge', () => {
  const m = fokusMissionen(MISSIONEN);
  assert.deepEqual(m.slice(0, 5).map((x) => x.id), ['tagschicht', 'malfunctions', 'station9', 'depot', 'blech']);   // 10 Dec: the big story draft
  assert.equal(m.length, FOKUS.missionen.length);
  assert.deepEqual(m.slice(5), MISSIONEN.filter((x) => x.kapitel > 1));
});

test('Fokus ist an, außer mit ?fokus=aus', () => {
  assert.equal(fokusAn(''), true);
  assert.equal(fokusAn('?fokus=aus'), false);
  assert.equal(fokusAn('?held=funke'), true);
});
