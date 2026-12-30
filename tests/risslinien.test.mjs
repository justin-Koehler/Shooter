import test from 'node:test';
import assert from 'node:assert/strict';
import { risslinien, rissSvg, hauptriss } from '../quelle/risslinien.js';

test('crack: same seed same shape, starts at the centre, runs out to nothing', () => {
  const a = risslinien(11), b = risslinien(11);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, risslinien(12));
  assert.ok(a.filter((l) => l.p[0][0] === 0 && l.p[0][1] === 0).length >= 6);
  for (const l of a) { assert.equal(l.p.length, l.w.length); assert.equal(l.w.at(-1), 0); assert.ok(l.w[0] > 0); }
});
test('crack: bounded size for many seeds', () => {
  for (let s = 0; s < 60; s++) {
    const l = risslinien(s), n = l.reduce((x, y) => x + y.p.length, 0);
    assert.ok(n < 1500, `${s}: ${n}`);
    for (const e of l) for (const [x, y] of e.p) assert.ok(Number.isFinite(x) && Math.hypot(x, y) < 1.8);
  }
  assert.match(rissSvg(3, 400, 200), /^<path class="hof" d="M/);
});
test('rift: one gash whose rims meet at both ends, branches run out, all finite', () => {
  for (let s = 0; s < 40; s++) {
    const g = hauptriss(s); assert.deepEqual(g, hauptriss(s));
    assert.equal(g.links.length, g.rechts.length); assert.equal(g.links.length, g.mitte.length);
    for (const i of [0, g.links.length - 1]) assert.deepEqual(g.links[i], g.rechts[i]);
    assert.ok(g.linien.length > 6 && g.linien.length < 160, `${s}: ${g.linien.length}`); assert.equal(g.linien.filter((l) => l.rand).length, 2);
    for (const l of g.linien) { assert.equal(l.p.length, l.w.length); for (const [x, y] of l.p) assert.ok(Number.isFinite(x + y) && Math.hypot(x, y) < 2.4); }
    for (const l of g.linien) if (!l.rand) assert.ok(l.w.at(-1) <= 0.003);   // branches run out, cross cracks are hair-thin
  }
});
