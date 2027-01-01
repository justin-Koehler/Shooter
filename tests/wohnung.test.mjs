import test from 'node:test';
import assert from 'node:assert/strict';
import { leer, lies, lagere } from '../quelle/geld.js';
import { WOHNUNGEN, stufe, baueAus, fensterDach, terrasse, terrassenTuer, grube, feuerleiter } from '../quelle/wohnung.js';

test('a flat: buy, furnish, done; no money, nothing happens; it stays in the save', () => {
  const s = leer(), [kauf, moebel] = WOHNUNGEN.zimmer.stufen;
  assert.equal(baueAus(s, 'zimmer'), 'teuer'); assert.equal(stufe(s, 'zimmer'), 0);
  s.bar = kauf.preis + moebel.preis;
  assert.equal(baueAus(s, 'zimmer'), 'ok'); assert.equal(baueAus(s, 'zimmer'), 'ok'); assert.equal(baueAus(s, 'zimmer'), 'teuer');
  s.konto = 9999; assert.equal(baueAus(s, 'zimmer'), 'ok'); assert.equal(baueAus(s, 'zimmer'), 'ok'); assert.equal(baueAus(s, 'zimmer'), 'fertig');
  assert.equal(stufe(lies(JSON.stringify(s)), 'zimmer'), 4);
});
test('a room above a house of Grand Avenue names a house that exists', async () => {
  const { HAUS_GA } = await import('../quelle/stadt_grandavenue.js');
  for (const w of Object.values(WOHNUNGEN).filter((q) => !q.kern && !q.keller && !q.daheim)) assert.ok(HAUS_GA[w.haus], w.haus);
});
test('furniture and the places one stands at lie inside the room', () => {
  for (const w of Object.values(WOHNUNGEN)) {
    const [x0, x1, z0, z1] = w.raum, drin = (x, z) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
    for (const [a, b, c, d] of Object.values(w.moebel)) assert.ok(drin(a, c) && drin(b, d));
    for (const [x, z] of [w.innen, w.bett, w.plan]) assert.ok(drin(x, z) && !Object.values(w.moebel).some(([a, b, c, d]) => x > a && x < b && z > c && z < d));
  }
});
test('every room has room for its door, and its windows stay inside their walls', () => {
  for (const w of Object.values(WOHNUNGEN).filter((q) => q.dach && !q.luken)) {
    const T = terrassenTuer(w); assert.ok(!w.terrasse || (T.aussen[1] < terrasse(w)[3] && T.innen[1] > w.raum[2]));
    const [x0, x1, z0, z1] = w.raum, lang = { hinten: x1 - x0, vorn: x1 - x0, rechts: z1 - z0, links: z1 - z0 };
    for (const [wand, L] of Object.entries(fensterDach(w))) for (const [a, b, u, o] of L) assert.ok(a > 0 && b > a + 0.5 && b < lang[wand] && o < w.decke && u < o, wand);
  }
});

test('The Basement: bought for 1200, the pit holds the room, the fridge keeps only what is eaten', () => {
  const s = leer(), w = WOHNUNGEN.keller; s.bar = 1200;
  assert.equal(baueAus(s, 'keller'), 'ok'); assert.equal(s.bar, 0); assert.equal(stufe(s, 'keller'), 1);
  s.tasche = { kaffee: 1 };
  assert.ok(lagere(s, 'kaffee', true)); assert.ok(!lagere(s, 'kaffee', true));
  assert.deepEqual(lies(JSON.stringify(s)).kuehl, { kaffee: 1 });
  assert.ok(lagere(s, 'kaffee', false)); assert.equal(s.tasche.kaffee, 1);
  const [x0, x1, z0, z1] = grube(w);
  for (const [x, z] of [w.innen, w.bett, w.plan]) { const wx = w.s.a[0] - x, wz = w.s.a[1] - z; assert.ok(wx > x0 && wx < x1 && wz > z0 && wz < z1); }
});

test('Myrtle Apartment: 3500, on the roof of its house, and the fire escape can be walked from the pavement to the window', async () => {
  const { KARTE, ARTEN, stadtplan } = await import('../quelle/stadtplan.js'), w = WOHNUNGEN.myrtle, s = leer();
  s.bar = 0; s.konto = 3500; assert.equal(baueAus(s, 'myrtle'), 'ok'); assert.equal(s.konto, 0);
  KARTE.gross = true; const h = stadtplan().haeuser.find((q) => q.art === 'myrtle');
  assert.ok(Math.abs(h.x - w.s.a[0]) < 0.01 && Math.abs(h.z - w.s.a[1]) < 0.01); assert.ok(Math.abs(h.y + ARTEN.myrtle.h - w.boden) < 0.01);
  // every step or landing is reachable: within half a metre of height and touching one already reached
  const L = feuerleiter(w), da = L.filter((q) => q[5] < 0.5);
  for (let i = 0; i < da.length; i++) for (const q of L) if (!da.includes(q) && q[5] - da[i][5] < 0.45 && q[5] >= da[i][5] - 0.01 && q[0] <= da[i][1] + 0.01 && q[1] >= da[i][0] - 0.01 && q[2] <= da[i][3] + 0.01 && q[3] >= da[i][2] - 0.01) da.push(q);
  assert.equal(da.length, L.length);
  const [x, z] = w.steig.aussen; assert.ok(da.some((q) => Math.abs(q[5] - w.boden) < 0.01 && x > q[0] && x < q[1] && z > q[2] && z < q[3]));
});

test('Engine House 09: 17,500 buys it, the stairs reach the bunk room and the roof', async () => {
  const { WOHNUNGEN, baueAus, treppen, planEngine } = await import('../quelle/wohnung.js'), w = WOHNUNGEN.engine, s = leer();
  s.bar = 0; s.konto = 17500; assert.equal(baueAus(s, 'engine'), 'ok'); assert.equal(s.konto, 0);
  let y = 0, hoch = []; for (const t of treppen(w)) { assert.ok(t[4] - y > 0 && t[4] - y < 0.4); y = t[4]; hoch.push(y); }
  assert.ok(hoch.some((h) => Math.abs(h - w.oben) < 1e-6) && Math.abs(y - w.dach2) < 1e-6);
  const K = []; planEngine(w, (...q) => K.push(q)); assert.ok(K.every(([a, b, c, d, u, v]) => a < b && c < d && u < v));
});
