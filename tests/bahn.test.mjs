import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Weg, Zug, fahrplan, wagen, zyklus, SPUR, VMAX, HALT, WAGEN, HALBZUG } from '../quelle/bahn.js';
import { LICHTHAFEN as L, ort, abstandZuLinie } from '../quelle/lichthafen.js';

const hb = L.linien.hochbahn, weg = new Weg(hb.punkte), halt = ort(hb.halt);
const plan = fahrplan(weg, weg.naechst(halt.x, halt.z)), S = plan.halte[1].s;

test('the line: arc length, points on it and beside it, the station stop beside Central Station', () => {
  assert.ok(weg.laenge > 1000 && weg.laenge < 1200, weg.laenge);
  const a = weg.punkt(0), e = weg.punkt(weg.laenge), m = weg.punkt(weg.s[1] / 2);
  assert.deepEqual([a.x, a.z], [hb.punkte[0].x, hb.punkte[0].z]);
  assert.ok(Math.hypot(e.x - hb.punkte.at(-1).x, e.z - hb.punkte.at(-1).z) < 1e-9);
  assert.ok(Math.abs(m.x - (hb.punkte[0].x + hb.punkte[1].x) / 2) < 1e-9);
  for (let s = 5; s < weg.laenge; s += 37) {   // both tracks run SPUR beside the line, also at the corners (mitred)
    const p = weg.punkt(s, SPUR), q = weg.punkt(s, -SPUR);
    assert.ok(Math.abs(abstandZuLinie(p, hb.punkte) - SPUR) < 0.06 && Math.abs(abstandZuLinie(q, hb.punkte) - SPUR) < 0.06, String(s));
  }
  const st = weg.punkt(S);
  assert.ok(Math.hypot(st.x - halt.x, st.z - halt.z) < 20 && S > 300 && S < 360, String(S));
  assert.ok(plan.min > HALBZUG && plan.max < weg.laenge - HALBZUG && plan.w2 < S - HALBZUG);
});

const fahre = (z, t, dt, strom = true, jeSchritt = () => {}) => { for (let i = 0; i < t / dt; i++) { z.schritt(dt, strom); jeSchritt(z); } };

for (const dt of [1 / 60, 0.25]) test(`a train accelerates, keeps the speed limit and stops exactly at the station (dt ${dt})`, () => {
  const z = new Zug(plan, S + 400, -1);
  let vmax = 0, minS = Infinity, angekommen = null;
  fahre(z, 45, dt, true, (q) => { vmax = Math.max(vmax, q.v); if (!angekommen) minS = Math.min(minS, q.s); if (q.ankunft && !angekommen) angekommen = q.s; });
  assert.ok(vmax <= VMAX + 1e-9 && vmax > VMAX * 0.95, String(vmax));
  assert.equal(angekommen, S);
  assert.ok(minS >= S - 1e-9, 'no overshoot');
  assert.equal(z.s, S); assert.equal(z.v, 0); assert.ok(z.halt > 0 && z.halt <= HALT);
  fahre(z, HALT + 6, dt);   // dwell over: it leaves westwards
  assert.ok(z.s < S - 2 && z.r === -1);
});

test('no power: the train brakes, stands still and goes on when the power is back', () => {
  const z = new Zug(plan, S + 600, -1);
  fahre(z, 30, 1 / 30);
  assert.ok(z.v > VMAX * 0.9);
  fahre(z, VMAX / 1.6 + 1, 1 / 30, false);
  assert.equal(z.v, 0);
  const s = z.s;
  fahre(z, 60, 0.5, false);
  assert.equal(z.s, s);
  fahre(z, 5, 1 / 30);
  assert.ok(z.s < s - 1 && z.v > 0);
  const h = new Zug(plan, S, 1, 8);   // standing at the station: the dwell waits for the power too
  fahre(h, 30, 0.1, false);
  assert.ok(Math.abs(h.halt - 8) < 1e-9 && h.s === S);
});

test('at the ends it crosses to the other track and turns; the cars stay on the deck, one behind the other', () => {
  const z = new Zug(plan, plan.halte[1].s, 1);
  let gewendet = false;
  fahre(z, 200, 0.1, true, (q) => {
    for (const w of wagen(weg, q)) assert.ok(abstandZuLinie(w, hb.punkte) < SPUR + 0.8);   // at the sharpest corner (19°) the car body cuts 0.7 m inside
    const [a, b, c] = wagen(weg, q);
    assert.ok(Math.abs(Math.hypot(a.x - b.x, a.z - b.z) - WAGEN) < 0.5 && Math.abs(Math.hypot(b.x - c.x, b.z - c.z) - WAGEN) < 0.5);
    if (q.ankunft && q.ankunft.s === plan.max) { gewendet = true; assert.ok(Math.abs(q.seite(q.s - WAGEN - 4.45) + SPUR) < 1e-9); }   // the whole train is past the crossover
  });
  assert.ok(gewendet && z.r === -1, 'turned at the east end');
  const [vorn, , hinten] = wagen(weg, z);
  assert.ok(vorn.vorn === false && hinten.vorn === true, 'the west cab leads now');
});

test('two trains half a cycle apart never meet on the same track', () => {
  const a = new Zug(plan, S, -1, HALT * 0.6), T = zyklus(a), b = a.kopie();
  assert.ok(T > 150 && T < 400, String(T));
  fahre(b, T / 2, 0.1);
  for (let i = 0; i < 2 * T / 0.2; i++) {
    a.schritt(0.2); b.schritt(0.2);
    const gleich = Math.sign(a.seite(a.s)) === Math.sign(b.seite(b.s));
    assert.ok(!gleich || Math.abs(a.s - b.s) > 2 * HALBZUG + 5, `${i}: ${a.s.toFixed(1)} ${b.s.toFixed(1)}`);
  }
});
