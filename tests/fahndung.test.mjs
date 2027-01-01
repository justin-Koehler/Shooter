import test from 'node:test';
import assert from 'node:assert/strict';
import { Suche, erkennt, SUCHE } from '../quelle/fahndung.js';
import { Alarm } from '../quelle/offenwelt.js';
import { ALARM } from '../quelle/offenplan.js';

test('only somebody who keeps at it reaches the Helios protocol', () => {
  const a = new Alarm(); a.tat(ALARM[5].ab); a.schritt(0.1, { gesehen: true, held: { x: 0, y: 0, z: 0 } }); assert.equal(a.stufe, 5);
  a.tat(100); a.schritt(0.1, { gesehen: true, held: { x: 0, y: 0, z: 0 } }); assert.equal(a.stufe, 6); assert.equal(a.zustand, 'LOCKDOWN');
});

const frei = () => true, held = (x, z) => ({ x, y: 0, z });
const bot = (o = {}) => ({ leben: 10, k: { x: 0, y: 0, z: 0 }, gier: 0, a: {}, ...o });   // gier 0 looks toward −z

test('a robot sees ahead, not behind, but notices you up close', () => {
  assert.ok(erkennt(bot(), held(0, -30), frei));
  assert.ok(!erkennt(bot(), held(0, 30), frei), 'behind it');
  assert.ok(erkennt(bot(), held(0, 6), frei), 'right behind, close');
  assert.ok(!erkennt(bot(), held(0, -60), frei), 'too far');
  assert.ok(!erkennt(bot(), held(0, -30), () => false), 'a wall');
  assert.ok(!erkennt(bot({ starr: 2 }), held(0, -10), frei), 'stunned');
});

test('without contact they go to the last known spot, not to where you are', () => {
  const s = new Suche(() => 0.5), g = bot({ k: { x: 50, y: 0, z: 50 } });
  s.gesehen(held(0, 0)); s.gesehen(held(4, 0));
  assert.equal(s.ziel(g, 50), null, 'contact: chase');
  s.schritt(SUCHE.funk + 0.1);
  const z = s.ziel(g, 50); assert.deepEqual([z.x, z.z, z.falsch, z.such], [4, 0, true, true]);
  g.k.x = 4; g.k.z = 0; assert.notDeepEqual([s.ziel(g, 50).x, s.ziel(g, 50).z], [4, 0], 'arrived: searches around it');
  assert.ok(s.radius(50) < 50); s.schritt(100); assert.equal(s.radius(50), 50);
  assert.ok(s.entkommen(held(90, 0), 50) && !s.entkommen(held(20, 0), 50));
});

test('hidden inside the circle it holds; leaving the circle or waiting it out cools it', () => {
  const lauf = (a, s, o) => { for (let t = 0; t < s; t += 0.1) a.schritt(0.1, o); };
  const a = new Alarm(); a.tat(50); lauf(a, 1, { gesehen: true, held: held(0, 0) });
  assert.equal(a.zustand, 'CONTAINMENT');
  lauf(a, 15, { held: held(5, 0) }); assert.equal(a.stufe, 3); assert.equal(a.zustand, 'SEARCHING');
  lauf(a, 2, { held: held(200, 0) }); assert.equal(a.zustand, 'COOLDOWN'); assert.ok(a.hitze < 50);
  const b = new Alarm(); b.tat(50); lauf(b, 1, { gesehen: true, held: held(0, 0) }); lauf(b, ALARM[3].suche + 1, { held: held(3, 0) });
  assert.ok(b.hitze < 50, 'they give up');
});

test('suspicion stays suspicion', () => {
  const a = new Alarm(); a.verdacht(); a.verdacht(); a.schritt(0.1, {});
  assert.equal(a.stufe, 1); assert.equal(a.zustand, 'INVESTIGATING');
});
