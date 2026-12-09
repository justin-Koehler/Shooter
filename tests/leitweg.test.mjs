import test from 'node:test';
import assert from 'node:assert/strict';
import { baueGraubox } from '../quelle/lichtgrau.js';
import { nutzeNetz, naechstesZiel } from '../quelle/pfad.js';
import { MISSIONEN } from '../quelle/kampagne_daten.js';
import { laternen, leitweg, lampenAmWeg, wegStand } from '../quelle/leitweg.js';

const G = baueGraubox();
const LAMPEN = laternen(G.teile);

test('Street lamps: one about every 45 m along each street, at lamp height, lantern colour', () => {
  assert.ok(LAMPEN.length > 50, String(LAMPEN.length));
  for (const l of LAMPEN.slice(0, 20)) { assert.equal(l.y, 7.4); assert.deepEqual(l.farbe, [1.0, 0.72, 0.4]); }
});

test('Route: every walk target of mission 1 is reached over the street net, no endless loop', () => {
  nutzeNetz(G.netz, G.punkte);
  try {
    const m = MISSIONEN.find((x) => x.id === 'blech');
    let von = { x: m.start[0], z: m.start[1] };
    for (const s of m.schritte.filter((x) => x.typ === 'geh')) {
      const nach = { x: s.ort[0], z: s.ort[1] };
      const w = leitweg(von, nach, naechstesZiel, s.radius || 6);
      const e = w[w.length - 1];
      assert.ok(Math.hypot(e.x - nach.x, e.z - nach.z) <= (s.radius || 6) + 0.01, `${s.ort} ${JSON.stringify(e)}`);
      assert.ok(w.length < 60, String(w.length));
      for (let i = 1; i < w.length; i++) assert.ok(Math.hypot(w[i].x - w[i - 1].x, w[i].z - w[i - 1].z) > 0.01, 'no double points');
      // the route lights lamps in order from the player towards the target
      const L = lampenAmWeg(w, LAMPEN, 9);
      assert.ok(L.length >= 1, `lamps on route to ${s.ort}`);
      for (let i = 1; i < L.length; i++) assert.ok(L[i].s >= L[i - 1].s);
      von = nach;
    }
  } finally { nutzeNetz(null, null); }
});

test('Route: a net that sends you back and forth still ends (cap), straight line when no net', () => {
  const pendel = (v) => (v.x < 5 ? { x: 10, z: 0 } : { x: 0, z: 0 });
  const w = leitweg({ x: 0, z: 0 }, { x: 0, z: 100 }, pendel, 4);
  assert.ok(w.length <= 42);
  assert.deepEqual(w[w.length - 1], { x: 0, z: 100 });
  const g = leitweg({ x: 0, z: 0 }, { x: 0, z: 50 }, null, 4);
  assert.equal(g.length, 2);
});

test('Route: lamps far off the route are not used; sparse routes get extra lamps', () => {
  const w = [{ x: 0, z: 0 }, { x: 0, z: 100 }];
  const L = lampenAmWeg(w, [{ x: 3, y: 7.4, z: 50 }, { x: 40, y: 7.4, z: 50 }], 9);
  const echt = L.filter((l) => !l.extra);
  assert.equal(echt.length, 1);
  assert.ok(L.length >= 3, 'gaps over 30 m are filled');
  for (let i = 1; i < L.length; i++) assert.ok(L[i].s - L[i - 1].s <= 30.01, JSON.stringify(L.map((l) => l.s)));
});

test('Route progress: arc length and distance from the route', () => {
  const w = [{ x: 0, z: 0 }, { x: 0, z: 100 }, { x: 50, z: 100 }];
  const a = wegStand(w, { x: 2, z: 40 });
  assert.ok(Math.abs(a.s - 40) < 1e-6 && Math.abs(a.d - 2) < 1e-6);
  const b = wegStand(w, { x: 20, z: 130 });
  assert.ok(Math.abs(b.s - 120) < 1e-6 && Math.abs(b.d - 30) < 1e-6);
});
