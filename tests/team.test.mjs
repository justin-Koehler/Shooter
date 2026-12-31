import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zufall } from '../quelle/zufall.js';
import { Raum } from '../quelle/kollision.js';
import { Schlacht } from '../quelle/gegner.js';
import { GRANATE } from '../quelle/aegis.js';

const held = (x = 0, z = 0) => ({ x, y: 0, z, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true, dx: 0, dz: -1 });
const neu = (art, z, saat = 4) => { const s = new Schlacht(new Raum([]), zufall(saat)), g = s.setze(art, 0, z); g.zustand = 'jagt'; g.k.y = 0; g.gier = Math.atan2(0, z); return { s, g }; };
const bis = (s, sp, wenn, sek = 30) => { const ev = []; for (let t = 0; t < sek; t += 1 / 30) { ev.push(...s.schritt(1 / 30, sp, [])); if (wenn(ev)) return ev; } assert.fail('never happened'); };


test('dug in: without a Commander one of two Troopers goes round you', () => {
  const { s, g } = neu('trooper', -18), b = s.setze('trooper', 3, -18); b.zustand = 'jagt'; b.k.y = 0;
  const sp = held(); bis(s, sp, () => b.umUhr2 > 0 || g.umUhr2 > 0);
});

test('a Trooper turns on a Drifter beside him, both wear each other down and neither dies of it', () => {
  const { s, g } = neu('trooper', -20), d = s.setze('drifter', 4, -20); d.zustand = 'jagt'; d.k.y = 0;
  const sp = held(); bis(s, sp, () => g.az === 'fehde'); const t = g.leben, h = d.leben;
  bis(s, sp, () => g.az !== 'fehde', 5);
  assert.ok(d.leben < h && g.leben < t); assert.ok(d.leben > 0 && g.leben > 0);
});

test('an Engineer gives a Bulwark his broken shield back', () => {
  const { s, g } = neu('bulwark', -20), e = s.setze('engineer', 5, -24); e.zustand = 'jagt'; e.k.y = 0;
  const sp = held(); bis(s, sp, () => g.az !== 'neu'); g.schirm = 0; g.leben = g.max - 10;
  bis(s, sp, () => g.schirm >= g.a.schirm * 0.5, 40);
});
