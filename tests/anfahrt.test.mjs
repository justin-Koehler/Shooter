// Backup on the real streets: the transporter appears out of sight, drives to the hero and lets its squad out.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setzeGross, planeBrooklyn } from '../quelle/brooklynplan.js';
setzeGross();
const P = planeBrooklyn(), { Raum } = await import('../quelle/kollision.js'), { Stadtverkehr } = await import('../quelle/stadtverkehr.js'), { Anfahrt, ANFAHRT } = await import('../quelle/anfahrt.js'), { lcg } = await import('../quelle/zufallsfolge.js'), { GRENZE } = await import('../quelle/plan.js');
Object.assign(GRENZE, P.grenze);
const DT = 1 / 30;

function welt(x, z, saat) {
  const V = new Stadtverkehr({ raum: new Raum(P.kaesten), zufall: lcg(saat) }), k = { x, y: 0.1, z, r: 0.36, h: 1.8 };
  V.einsatzUhr = 1e9; V.schritt(DT, k, null);
  const A = new Anfahrt(V), raus = [], figuren = new Set(), ersatz = [], schuesse = [];
  const d = { setze: (art, x, z) => raus.push({ art, x, z, t: uhr }), aussteigen: (x, z) => { const f = { x, z }; figuren.add(f); return f; }, einsteigen: (f) => figuren.delete(f), ersatz: (f) => ersatz.push(...f), sicht: () => true, schuss: (von, ziel) => schuesse.push(ziel) };
  let uhr = 0;
  const lauf = (s, gesucht = true) => { for (let t = 0; t < s; t += DT) { uhr += DT; V.schritt(DT, k, null); A.schritt(DT, k, d, gesucht); } };
  return { V, A, k, raus, figuren, ersatz, schuesse, lauf };
}

// round Station 9, at the corner of Water Street and Station Street, on Grand Avenue
for (const [x, z] of [[30, -5], [-80, -30], [-140, -40]]) test(`backup drives up to a hero at ${x}, ${z}`, () => {
  let an = 0;
  for (let saat = 1; saat <= 5; saat++) {
    const W = welt(x, z, saat * 77);
    assert.ok(W.A.ruf('aegis', ['trooper', 'trooper', 'hound'], W.k), 'a way there');
    const w = W.A.L[0].w;
    assert.ok(Math.hypot(w.x - x, w.z - z) >= ANFAHRT.startNah - 1, 'starts far off');
    assert.equal(W.A.wartet(), 3);
    W.lauf(ANFAHRT.geduld + 8);
    assert.equal(W.raus.length + W.ersatz.length, 3, 'everybody arrives, one way or the other');
    if (W.raus.length) { an++; for (const r of W.raus) assert.ok(Math.hypot(r.x - x, r.z - z) < ANFAHRT.halt + 8, `got out ${Math.hypot(r.x - x, r.z - z)} m away`); }
    if (W.raus.length) assert.ok(W.A.L.length === 1 && W.schuesse.length > 0, 'stays and fires');
    W.lauf(70, false); assert.equal(W.A.L.length, 0, 'nobody wanted: it drives off and is gone'); assert.ok(!W.V.dienst.includes(w));
  }
  assert.ok(an >= 4, `arrived by road only ${an} of 5 times`);
});

test('police: two officers get out and leave again when nobody is wanted', () => {
  const W = welt(30, -5, 5);
  assert.ok(W.A.ruf('polizei', [], W.k)); W.lauf(30);
  assert.equal(W.figuren.size, 2);
  assert.ok(W.A.ruf('aegis', ['trooper'], W.k));
  const [p, a] = W.A.L.map((q) => q.weg.P.at(-1)); assert.ok(Math.hypot(p[0] - a[0], p[1] - a[1]) > 8, 'not on top of each other');
  W.lauf(1, false);
  assert.equal(W.figuren.size, 0); W.lauf(70, false); assert.equal(W.A.L.length, 0); assert.equal(W.V.dienst.length, 0);
});

test('a transporter can be shot to bits, with whoever still sits in it', () => {
  const W = welt(30, -5, 9);
  assert.ok(W.A.ruf('aegis', ['trooper', 'trooper'], W.k)); const w = W.A.L[0].w; W.lauf(1);
  assert.deepEqual([W.A.treffer(w, 100).neu, W.A.treffer(w, 100).neu], [true, false]);
  assert.ok(W.A.treffer(w, ANFAHRT.leben).tot);
  assert.equal(W.A.L.length, 0); assert.equal(W.A.wartet(), 0); assert.ok(!W.V.liste.includes(w));
});

test('a patrolling transporter turns on the hero and lets its crew out', () => {
  const W = welt(-80, -30, 3), V = W.V, b = V.netz.kanten.find((e) => e.s.name === 'Station Street' && e.l > 40);
  V.leere(); V.soll = 0; V._komme = () => {};
  const w = V.setze('aegis', b, 20);
  W.A.uebernimm(w, ANFAHRT.besatzung, W.k); W.lauf(45);
  assert.equal(W.raus.length, 2); assert.ok(V.dienst.includes(w)); assert.ok(!b.autos.includes(w), 'off its lane');
});
