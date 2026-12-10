import test from 'node:test';
import assert from 'node:assert/strict';
import { platzWelle, verstaerke, NEU } from '../quelle/platzwellen.js';
import { ARTEN } from '../quelle/gegner.js';

test('Plaza waves: every wave harder – more robots, more life, harder hits', () => {
  let vorher = platzWelle(1);
  for (let n = 2; n <= 30; n++) {
    const w = platzWelle(n);
    assert.ok(w.leben > vorher.leben && w.schaden > vorher.schaden, `wave ${n}: life and damage grow`);
    assert.ok(w.anzahl >= vorher.anzahl - 1, `wave ${n}: not fewer robots`);
    for (const d of w.drops) for (const a of d) assert.ok(ARTEN[a], a);
    assert.ok(w.drops.every((d) => d[0] === 'krabbler' || d.length <= 4));
    vorher = w;
  }
  assert.deepEqual(platzWelle(1).drops.flat().filter((a) => a !== 'laeufer'), [], 'first wave: Walkers only');
});

test('Plaza waves: new robots and variants now and then, announced in the banner, beyond wave 10 too', () => {
  for (const v of NEU) { const w = platzWelle(v.ab); assert.ok(w.neu && w.text.includes(v.text), `wave ${v.ab}: ${w.text}`); }
  assert.ok(NEU.filter((v) => v.ab > 10).length >= 4, 'more new things after wave 10');
  assert.ok(platzWelle(3).drops.flat().includes('spaeher') && platzWelle(4).drops.flat().includes('brecher'));
  assert.ok(platzWelle(10).drops.flat().includes('koloss') && !platzWelle(9).drops.flat().includes('koloss'));
  const g = { art: 'laeufer', leben: 150, max: 150, ruestung: 50 };
  verstaerke(g, platzWelle(16));
  assert.ok(g.leben > 150 * 1.5 && g.ruestung > 100 && g.tempoF > 1, 'heavy armoured Walkers');
});
