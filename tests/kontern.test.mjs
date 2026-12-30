import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zufall } from '../quelle/zufall.js';
import { Raum } from '../quelle/kollision.js';
import { Schlacht } from '../quelle/gegner.js';
import { GRANATE } from '../quelle/aegis.js';

const held = (x = 0, z = 0) => ({ x, y: 0, z, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true, dx: 0, dz: -1 });
const neu = (art, z, saat = 4) => { const s = new Schlacht(new Raum([]), zufall(saat)), g = s.setze(art, 0, z); g.zustand = 'jagt'; g.k.y = 0; g.gier = Math.atan2(0, z); return { s, g }; };
const bis = (s, sp, wenn, sek = 30) => { const ev = []; for (let t = 0; t < sek; t += 1 / 30) { ev.push(...s.schritt(1 / 30, sp, [])); if (wenn(ev)) return ev; } assert.fail('never happened'); };

test('a hit in mid-leap drops a Hound and a Crawler and leaves them open', () => {
  for (const art of ['hound', 'crawler']) {
    const { s, g } = neu(art, -8); bis(s, held(), () => g.az === 'sprung');
    s.treffe(g, 14, false, false); assert.equal(g.az, 'wankt'); assert.ok(g.offen > 0 && !g.warn);
    assert.ok(s.e.some((e) => e.typ === 'abgefangen'));
  }
});

test('two rounds into an open rift break it: the Drifter stays where it is', () => {
  const { s, g } = neu('drifter', -16); bis(s, held(), () => g.az === 'riss'); const { x, z } = g.k;
  s.treffe(g, 14, false, false); assert.equal(g.az, 'riss'); s.treffe(g, 14, false, false); assert.equal(g.az, 'wankt');
  for (let i = 0; i < 30; i++) s.schritt(1 / 30, held(), []);
  assert.ok(Math.hypot(g.k.x - x, g.k.z - z) < 2.5 && !g.warn);
});

test('a Trooper throws a grenade at a camper; stepping out of the ring avoids it', () => {
  for (const weg of [false, true]) {
    const { s, g } = neu('trooper', -16), sp = held(); bis(s, sp, () => g.az === 'granate');
    assert.ok(s.lager > GRANATE.lager); bis(s, sp, () => g.warn, 1);
    if (weg) sp.x = 6;
    const ev = bis(s, sp, (e) => e.some((x) => x.typ === 'explosion'), 4);
    assert.equal(ev.some((x) => x.typ === 'spielerTreffer' && x.art === 'explosion'), !weg);
  }
});
