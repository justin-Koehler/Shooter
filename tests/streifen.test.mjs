// The AEGIS squads of the free city on the real map: they walk their rounds, stay at their posts, move their legs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Streifen, STREIFEN, STREIFE } from '../quelle/streifen.js';
import { Schlacht } from '../quelle/gegner.js';
import { setzeGross, planeBrooklyn } from '../quelle/brooklynplan.js';
import { Raum } from '../quelle/kollision.js';
import { GRENZE } from '../quelle/plan.js';
import { nutzeNetz } from '../quelle/pfad.js';
setzeGross();
const P = planeBrooklyn(), raum = new Raum(P.kaesten.map((b) => ({ ...b })));
Object.assign(GRENZE, P.grenze); nutzeNetz(P.netz, P.punkte);   // as main.js does

function stadt(held) {
  const S = new Schlacht(raum, Math.random), T = new Streifen(), dt = 1 / 20;
  const d = { gegner: () => S.gegner, setze: (a, x, z) => S.setze(a, x, z), entferne: (g) => S.gegner.splice(S.gegner.indexOf(g), 1), sieht: () => false };
  const lauf = (s) => { for (let i = 0; i < s / dt; i++) { T.schritt(dt, held, d); for (const g of S.gegner) S._ruhen(g, dt, null); } };
  return { S, T, d, lauf };
}

test('every round is walked to each of its points, with legs that move', () => {
  for (const D of STREIFEN.filter((q) => q.weg)) {
    const w = D.weg[0], { T, lauf, S } = stadt({ x: w[0] + 60, y: 0, z: w[1] });
    T.L = T.L.filter((q) => q.d === D);
    const da = new Set(); for (let t = 0; t < 400; t++) { lauf(1); const g = T.L[0].leute[0]; assert.ok(g, D.id); D.weg.forEach(([x, z], i) => { if (Math.hypot(g.k.x - x, g.k.z - z) < 3) da.add(i); }); }
    assert.equal(da.size, D.weg.length, `${D.id}: reached only ${[...da]}`);
    for (const g of S.gegner) { assert.ok(g.gang > 50, `${D.id} ${g.art}: gang ${g.gang}`); const a = S.gegner[0]; assert.ok(Math.hypot(g.k.x - a.k.x, g.k.z - a.k.z) < 14, `${D.id}: ${g.art} lost the others`); }
  }
});

test('posts stand where they belong', () => {
  const { T, lauf } = stadt({ x: 0, y: 0, z: 30 }); lauf(30);
  for (const Q of T.L.filter((q) => q.d.posten)) Q.leute.forEach((g, i) => { const [x, z] = Q.d.posten[i]; assert.ok(Math.hypot(g.k.x - x, g.k.z - z) < 2, `${Q.d.id} ${g.art} at ${g.k.x.toFixed(1)}, ${g.k.z.toFixed(1)}`); assert.equal(g.tempo, 0); });
});

test('nobody appears next to you, far squads go, a beaten squad comes back later', () => {
  const held = { x: 0, y: 0, z: -40 }, { S, T, d, lauf } = stadt(held); lauf(1);
  assert.ok(S.gegner.length >= 4);
  for (const g of S.gegner) assert.ok(Math.hypot(g.k.x - held.x, g.k.z - held.z) > STREIFE.nah - 6, `${g.streife} ${g.k.x}, ${g.k.z}`);
  const Q = T.L.find((q) => q.leute.length), n = Q.leute.length; for (const g of Q.leute) g.leben = 0; lauf(STREIFE.neu - 5); assert.equal(Q.leute.length, 0); lauf(10); assert.ok(Q.leute.length <= n);
  held.x = 1000; lauf(1); assert.equal(S.gegner.filter((g) => g.leben > 0).length, 0);
  d.sieht = () => true; held.x = 0; lauf(1); for (const g of S.gegner.filter((q) => q.leben > 0)) assert.ok(Math.hypot(g.k.x - held.x, g.k.z - held.z) > STREIFE.fern - 8, `popped up in view: ${g.streife}`);
});

test('at an alarm only those near the hero join in', () => {
  const held = { x: 0, y: 0, z: 30 }, { S, lauf } = stadt(held); lauf(1);
  for (const g of S.gegner) g.ruht = false;
  lauf(0.05);
  for (const g of S.gegner) assert.equal(g.ruht, Math.hypot(g.k.x - held.x, g.k.z - held.z) > STREIFE.mit, g.streife);
});
