import test from 'node:test';
import assert from 'node:assert/strict';
import { Kampf, RAENGE, DUOS, TURNIERE, welle, wellenLohn, ZAEHLEN, PAUSE, RUNDENPAUSE, SIEG } from '../quelle/pit.js';
import { Unterwelt } from '../quelle/unterwelt.js';

test('the six ranks pay the prizes Justin set', () => assert.deepEqual(RAENGE.map((r) => r.preis), [80, 160, 300, 550, 1200, 3000]));

test('a title fight: count, fight, win, back up', () => {
  const K = new Kampf(0);
  assert.equal(K.schritt(1, 0), null);
  assert.equal(K.schritt(ZAEHLEN, 0), 'los');
  assert.equal(K.schritt(1, 1), null);
  assert.equal(K.schritt(1, 0), 'sieg');
  assert.equal(K.schritt(1, 0), null);
  assert.equal(K.schritt(SIEG, 0), 'raus');
});

test('survival: every cleared wave adds to the pot and the next one comes', () => {
  const K = new Kampf();
  K.schritt(ZAEHLEN, 0);
  assert.equal(K.schritt(1, 0), 'welle');
  assert.deepEqual([K.topf, K.welle], [wellenLohn(1), 2]);
  assert.equal(K.schritt(PAUSE - 1, 0), null);
  assert.equal(K.schritt(2, 0), 'los');
  assert.equal(welle(1).length, 1);
  assert.equal(welle(20).length, 5);
  assert.ok(welle(12)[0][1] > welle(1)[0][1]);
});

test('two against two: one round, two opponents, a partner', () => {
  for (const q of DUOS) assert.equal(new Kampf(null, q).aufstellung().length, 2);
  assert.equal(new Kampf(null, DUOS[0]).duo, true);
  assert.equal(new Kampf(0).duo, false);
});

test('a cup is won only after its last round', () => {
  const q = TURNIERE[0], K = new Kampf(null, q);
  for (let r = 0; r < q.runden.length - 1; r++) {
    assert.equal(K.schritt(RUNDENPAUSE, 0), 'los');
    assert.deepEqual(K.aufstellung(), q.runden[r]);
    assert.equal(K.schritt(1, 0), 'runde');
  }
  assert.equal(K.schritt(RUNDENPAUSE, 0), 'los');
  assert.equal(K.schritt(1, 0), 'sieg');
  assert.equal(K.schritt(SIEG, 0), 'raus');
});

test('titles and the best run are kept', () => {
  const u = new Unterwelt();
  u.nr.pit = 2; u.nr.wellen = 7; u.nr.duo = 1; u.nr.turnier = 1;
  const v = new Unterwelt(JSON.stringify(u.stand()));
  assert.deepEqual([v.nr.pit, v.nr.wellen, v.nr.duo, v.nr.turnier], [2, 7, 1, 1]);
});
