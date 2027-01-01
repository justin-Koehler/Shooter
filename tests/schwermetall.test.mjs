// HEIST 02: the stages in order, the locks on the roof, and a loop that is free of walls, cars and anything over the roof.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setzeGross, planeBrooklyn } from '../quelle/brooklynplan.js';
import { Raum } from '../quelle/kollision.js';

setzeGross(); const P = planeBrooklyn(), M = await import('../quelle/schwermetall.js'), { Stadtverkehr } = await import('../quelle/stadtverkehr.js'), { strassenHoehe } = await import('../quelle/gelaende.js'), { Anfahrt } = await import('../quelle/anfahrt.js');
const raum = new Raum(P.kaesten);

test('from Echo to the decision, in order', () => {
  const r = new M.Schwermetall();
  assert.ok(!r.los()); assert.ok(r.starte()); assert.ok(r.vorbereite('funk')); assert.equal(r.welle, M.DROHNEN - 1); assert.ok(r.los());
  assert.ok(!r.knacke(10, null, null, 'funke'), 'not on the roof');
  for (const q of M.SCHLOESSER) { assert.ok(!r.knacke(M.DAUER / 2 - 0.1, q.u, q.v, 'nobody')); r.halten = 0; assert.ok(r.knacke(M.DAUER / 2, q.u, q.v, q.schnell), 'its own hero is twice as fast'); }
  assert.equal(r.stufe, 'halt'); assert.ok(!r.frei(1)); assert.ok(r.frei(0)); assert.ok(r.nimm());
  assert.ok(!r.entkommen(100, 2)); assert.ok(!r.entkommen(10, 0)); assert.ok(r.entkommen(60, 0));
  assert.equal(r.entscheide('behalten').lohn, 1800);
  assert.equal(new M.Schwermetall(r.stand()).stufe, 'fertig');
  assert.equal(new M.Schwermetall({ stufe: 'fahrt', hilfe: 'rohr' }).stufe, 'lauer', 'an interrupted ride starts at the ambush spot');
});

test('the transporter can drive its loop with a hero on the roof', () => {
  const V = new Stadtverkehr({ raum }), W = M.route(new Anfahrt(V)), eng = [];
  assert.ok(W, 'a way round'); assert.ok(W.l > 250 && W.l < 600, `lap of ${W.l.toFixed(0)} m`);
  for (let s = 0; s < W.l; s += 1) {
    let i = 0; while (W.S[i + 1] < s) i++;
    const t = (s - W.S[i]) / (W.S[i + 1] - W.S[i]), x = W.P[i][0] + (W.P[i + 1][0] - W.P[i][0]) * t, z = W.P[i][1] + (W.P[i + 1][1] - W.P[i][1]) * t, y = strassenHoehe(x, z);
    if (!V._frei(x, z, 1.0, y)) eng.push(`wall ${x.toFixed(0)},${z.toFixed(0)}`);
    // room for somebody standing on the roof
    else if (P.kaesten.some((b) => !b.aus && x + 1 > b.x0 && x - 1 < b.x1 && z + 1 > b.z0 && z - 1 < b.z1 && b.y1 > y + 2.7 && b.y0 < y + 4.6)) eng.push(`low ${x.toFixed(0)},${z.toFixed(0)}`);
  }
  assert.deepEqual(eng, []);
  assert.ok(V._frei(...[M.LAUER[0], M.LAUER[1]], 0.4, strassenHoehe(...M.LAUER)), 'the ambush spot is free');
});
