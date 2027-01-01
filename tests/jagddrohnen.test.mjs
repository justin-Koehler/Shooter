import test from 'node:test';
import assert from 'node:assert/strict';
import { Drohnenjagd, JAGD } from '../quelle/jagddrohnen.js';
import { ALARM } from '../quelle/offenplan.js';

const o = (x = {}) => ({ soll: 3, nach: 10, leben: 0, nah: 0, gesehen: false, abstand: 0, ...x });
const lauf = (J, s, x) => { const e = { eine: 0, verloren: false }; for (let t = 0; t < s; t += 0.1) { const r = J.schritt(0.1, o(x)); if (r.eine) e.eine++; if (r.verloren) e.verloren = true; } return e; };

test('more of them the higher the level', () => {
  const n = ALARM.map((a) => a.drohnen || 0);
  assert.deepEqual(n, [0, 0, 0, 2, 4, 6, 8]);
});

test('they come one by one, and a shot one is not replaced at once', () => {
  const J = new Drohnenjagd();
  assert.equal(lauf(J, JAGD.erste - 0.5).eine, 0);
  assert.equal(lauf(J, 1).eine, 1);
  lauf(J, 0.2, { leben: 2, nah: 2 });
  assert.equal(lauf(J, 8, { leben: 1, nah: 1 }).eine, 0, 'one fell');
  assert.ok(lauf(J, 3, { leben: 1, nah: 1 }).eine >= 1);
});

test('no drone around you and away from the spot: lost. Either one alone: not', () => {
  const weit = { nach: 30, abstand: JAGD.weg + 5 };
  const J = new Drohnenjagd(); lauf(J, 1, { leben: 1, nah: 1 });
  assert.ok(!lauf(J, 8, { ...weit, leben: 1, nah: 1 }).verloren, 'a drone stays with you');
  assert.ok(!lauf(J, 8, { nach: 30 }).verloren, 'you stand still');
  assert.ok(!lauf(J, 8, { ...weit, gesehen: true }).verloren, 'somebody sees you');
  assert.ok(lauf(J, JAGD.frist + 0.5, weit).verloren);
  assert.ok(!lauf(new Drohnenjagd(), 8, weit).verloren, 'before any drone reached you');
});

test('the drone robot circles you, fires while it sees you, and can be shot down', async () => {
  const { Schlacht } = await import('../quelle/gegner.js');
  const raum = { bewege(k, x, z) { k.x += x; k.z += z; }, sicht: () => true, strahl: () => null, bodenStrahl: () => 1e9 };
  const S = new Schlacht(raum, () => 0.5), g = S.setze('jagddrohne', 50, 0), held = { x: 0, y: 0, z: 0, h: 1.8, r: 0.5, vx: 0, vz: 0, boden: true };
  g.zustand = 'jagt';
  let schuesse = 0;
  for (let t = 0; t < 15; t += 1 / 30) { S.e.length = 0; S.zeit = t; g.sichtUhr = Math.min(g.sichtUhr, 0.3); schuesse += S.schritt(1 / 30, held).filter((e) => e.typ === 'schuss').length; }
  const d = Math.hypot(g.k.x, g.k.z);
  assert.ok(d > 5 && d < 16, `ring around you: ${d}`); assert.ok(g.k.y > 3, `above you: ${g.k.y}`); assert.ok(schuesse > 0);
  S.treffe(g, 999); assert.equal(g.zustand, 'tot');
});

test('a shot going past makes the drone dart aside, but not again at once; it still circles you', async () => {
  const { Schlacht } = await import('../quelle/gegner.js');
  const raum = { bewege(k, x, z) { k.x += x; k.z += z; }, sicht: () => true, strahl: () => null, bodenStrahl: () => 1e9 };
  const held = { x: 0, y: 0, z: 0, h: 1.8, r: 0.5, vx: 0, vz: 0, boden: true };
  let i = 0; const S = new Schlacht(raum, () => (i = (i + 0.37) % 1)), g = S.setze('jagddrohne', 10, 0);
  g.zustand = 'jagt';
  const lauf = (s) => { for (let t = 0; t < s; t += 1 / 30) { S.e.length = 0; S.zeit += 1 / 30; S.schritt(1 / 30, held); } };
  lauf(3);
  g.knapp = 1; lauf(0.15);
  assert.equal(g.zack?.seite, 1, 'it darts');
  lauf(0.4); assert.ok(!g.zack);
  g.knapp = 1; lauf(0.2); assert.ok(!g.zack, 'pause between two darts');
  let dreht = 0, vorher = g.seit;
  for (let n = 0; n < 40; n++) { lauf(0.5); if (g.seit !== vorher) { dreht++; vorher = g.seit; } const d = Math.hypot(g.k.x, g.k.z); assert.ok(d > 5 && d < 17, `ring around you: ${d}`); }
  assert.ok(dreht >= 2, `it turns round now and then: ${dreht}`);
});
