import test from 'node:test';
import assert from 'node:assert';
import { SITZE, TREFF } from '../quelle/treffpunkte.js';

test('Treffpunkte: genug Plätze, alle im Block', () => {
  assert.ok(SITZE.length >= 8 && TREFF.length >= 6);
  for (const p of [...SITZE, ...TREFF]) assert.ok(Number.isFinite(p.x + p.y + p.z + p.w) && Math.abs(p.x) < 90 && Math.abs(p.z) < 90, JSON.stringify(p));
});
