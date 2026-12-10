import test from 'node:test';
import assert from 'node:assert/strict';
import { finisherZiel, angeschlagen, finisherSpruch } from '../quelle/finisher.js';

const g = (x, z, leben, extra = {}) => ({ k: { x, z }, leben, max: 150, a: { leben: 150 }, zustand: 'jagt', art: 'laeufer', ...extra });
test('Finisher: nur angeschlagene Roboter vorn und nah, nie Bosse', () => {
  const k = { x: 0, z: 0 }, vorn = 0;   // looking toward −z
  assert.equal(finisherZiel([g(0, -3, 100)], k, vorn), null, 'healthy: no');
  const a = g(0, -3, 30);
  assert.equal(finisherZiel([a], k, vorn), a);
  assert.equal(finisherZiel([g(0, 3, 30)], k, vorn), null, 'behind: no');
  assert.equal(finisherZiel([g(0, -8, 30)], k, vorn), null, 'too far');
  assert.ok(!angeschlagen(g(0, -2, 10, { boss: true })));
  assert.ok(finisherSpruch('granit', 0).length > 2);
});
