import test from 'node:test';
import assert from 'node:assert/strict';
import { platzWelle, verstaerke, NEU, thema, mods, THEMEN } from '../quelle/platzwellen.js';
import { ARTEN } from '../quelle/gegner.js';

test('Plaza waves: every wave harder – more robots, more life, harder hits', () => {
  let vorher = platzWelle(1);
  for (let n = 2; n <= 30; n++) {
    const w = platzWelle(n);
    const ohne = (x) => x.leben / x.mods.reduce((p, m) => p * (m.leben || 1), 1);   // modifiers may soften one wave
    assert.ok(ohne(w) > ohne(vorher), `wave ${n}: life grows`);
    assert.ok(w.anzahl >= 4, `wave ${n}: enough robots`);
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

test('Plaza waves: a theme every wave, a boss every 5th, modifiers from wave 6', () => {
  const th = Array.from({ length: 30 }, (_, i) => thema(i + 1));
  for (let n = 5; n <= 30; n += 5) assert.ok(platzWelle(n).boss, `wave ${n} is a boss wave`);
  assert.ok(['bake', 'landung', 'schwarm', 'elite', 'koloss', 'sturm'].every((t) => th.includes(t) && THEMEN[t]), 'every theme turns up');
  assert.equal(thema(1), 'sturm'); assert.equal(thema(4), 'bake');
  assert.deepEqual(mods(5), []); assert.deepEqual(mods(3), []); assert.equal(mods(7).length, 1); assert.equal(mods(13).length, 2);
  for (let n = 13; n < 40; n++) { const m = mods(n); if (m.length === 2) assert.notEqual(m[0].id, m[1].id); }
  assert.ok(platzWelle(8).drops.flat().filter((a) => a === 'krabbler').length > 30, 'swarm wave');
  assert.ok(platzWelle(7).abstand < 1, 'drop-ship assault: ships come quickly');
  for (let n = 1; n <= 40; n++) assert.ok(platzWelle(n).drops.every((d) => d.length <= 16), 'no oversized drop');
});

test('Plaza waves: the first Breaker of an elite wave is the Iron Warden, much tougher', () => {
  const w = platzWelle(5);
  assert.equal(w.drops.flat().filter((a) => a === 'brecher').length, 1);
  const a = verstaerke({ art: 'brecher', leben: 1000, max: 1000, ruestung: 400 }, w), b = verstaerke({ art: 'brecher', leben: 1000, max: 1000, ruestung: 400 }, w);
  assert.ok(a.elite && !b.elite && a.leben >= 3 * b.leben - 1);
  const s = verstaerke({ art: 'laeufer', leben: 150, max: 150, ruestung: 50 }, platzWelle(6 + [...Array(6).keys()].find((k) => mods(6 + k)[0].tempo)));
  assert.ok(s.tempoF > 1, 'a speed modifier makes them faster');
});
