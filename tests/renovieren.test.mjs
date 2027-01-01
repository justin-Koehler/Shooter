import test from 'node:test';
import assert from 'node:assert/strict';
import { leer, lies } from '../quelle/geld.js';
import { ARBEITEN, renoviere, gemacht } from '../quelle/renovieren.js';

test('a job costs once, needs the money and survives the save', () => {
  const s = leer();
  assert.equal(renoviere(s, 'keller', 'wand'), 'teuer');
  s.konto = 200;
  assert.equal(renoviere(s, 'keller', 'wand'), 'ok');
  assert.equal(s.bar + s.konto, 120);
  assert.equal(renoviere(s, 'keller', 'wand'), 'fertig');
  assert.equal(renoviere(s, 'myrtle', 'wand'), 'nicht');
  assert.deepEqual(gemacht(lies(JSON.stringify(s)), 'keller'), ['wand']);
  assert.deepEqual(gemacht(leer(), 'keller'), []);
});
test('only jobs that exist are read back', () => {
  const s = lies(JSON.stringify({ ...leer(), renoviert: { engine: ['dach', 'pool'], nowhere: ['wand'] } }));
  assert.deepEqual(s.renoviert, { engine: ['dach'] });
  assert.equal(Object.values(ARBEITEN.engine).reduce((n, q) => n + q.preis, 0), 5050);
});
