// HEIST 01: the five chapters in order, the dial, the way out, and every spot reachable in the real city.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setzeGross, planeBrooklyn } from '../quelle/brooklynplan.js';
import { Raum } from '../quelle/kollision.js';

setzeGross(); const P = planeBrooklyn(), R = await import('../quelle/raubzug.js');
const raum = new Raum(P.kaesten);
// a hero standing there is inside no wall
const frei = ([x, z], y = 0.3) => { const k = { x, z, y, vy: 0, r: 0.3, h: 1.7, boden: true }; raum.bewege(k, 0, 0, 1e-4, null, P.grenze); return Math.hypot(k.x - x, k.z - z) < 0.35; };

test('from Moth to the decision, in order', () => {
  const r = new R.Raubzug();
  assert.ok(!r.besuche('alt')); assert.ok(r.starte()); assert.ok(!r.team('ori'));
  for (const b of R.BETROFFENE) assert.ok(r.besuche(b.id));
  assert.equal(r.stufe, 'team'); assert.ok(r.team('chalk')); assert.ok(r.hinein());
  assert.ok(!r.aufgabe('tuer'));
  for (const _ of R.ZIVILISTEN) r.gerettet();
  assert.ok(!r.halleFrei(1)); assert.ok(r.halleFrei(0));
  for (const a of R.AUFGABEN) assert.ok(r.aufgabe(a.id));
  assert.ok(!r.pruefe());
  R.CODE.forEach((n, i) => { while (r.zahlen()[i] !== n) r.drehe(i); });
  assert.ok(r.pruefe()); for (const b of R.BEUTEORTE) assert.ok(r.nimm(b.id));
  assert.ok(!r.entkommen(-60, -60, 2), 'still wanted'); assert.ok(!r.entkommen(-18, -60, 0), 'still inside'); assert.ok(r.entkommen(-60, -60, 0));
  assert.equal(r.entscheide('zurueck').lohn, 800); assert.equal(r.entscheide('behalten'), null);
  assert.equal(new R.Raubzug(JSON.stringify(r.stand())).wahl, 'zurueck');
});
test('an interrupted break-in starts again at the door; broken saves start over', () => {
  const r = new R.Raubzug(JSON.stringify({ stufe: 'drin', fuehrt: 'nobody' }));
  assert.equal(r.stufe, 'bank'); assert.equal(r.fuehrt, 'funke'); assert.equal(new R.Raubzug('{x').stufe, '');
});
test('the numbers of the dial are the ones the three say', () => {
  assert.deepEqual(R.CODE, ['alt', 'familie', 'kueche'].map((id) => R.BETROFFEN[id].code));
  for (const n of R.CODE) assert.ok(R.ZIFFERN.includes(n));
});
test('every spot of the job is free to stand on', () => {
  for (const b of R.BETROFFENE) assert.ok(frei(b.ort), b.id);
  assert.ok(frei(R.TREFF), 'station');
  const innen = [...R.ZIVILISTEN, R.RAD, ...R.AUFGABEN.map((a) => a.ort), ...R.BEUTEORTE.map((b) => b.ort), ...Object.values(R.TRUPPS).flat().map(([, x, z]) => [x, z])];
  for (const o of innen) assert.ok(frei(o, 0.75), `bank ${o}`);
});
