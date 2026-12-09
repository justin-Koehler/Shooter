import { test } from 'node:test';
import assert from 'node:assert/strict';
import { strassendinge, freiIm, GRUPPEN } from '../quelle/physikplan.js';
import { DINGE } from '../quelle/physik.js';
import { Raum } from '../quelle/kollision.js';
import { GRENZE, P, avX, stZ } from '../quelle/plan.js';

const lcg = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const eben = () => 0.16;

test('alle Gruppen bestehen aus bekannten Dingen', () => {
  for (const g in GRUPPEN) for (const t of GRUPPEN[g]) assert.ok(DINGE[t[0]], `${g}: ${t[0]}`);
});

test('Dinge stehen an den Gehweg-Ecken, im Spielfeld, immer an denselben Plätzen', () => {
  const a = strassendinge(eben, lcg(7)), b = strassendinge(eben, lcg(7));
  assert.deepEqual(a, b);
  assert.ok(a.length >= 120 && a.length <= 330, `${a.length} Dinge`);
  const faesser = a.filter((d) => d.art === 'fass').length;
  assert.ok(faesser >= 35 && faesser <= 120, `${faesser} Sprengfässer`);
  for (const d of a) {
    assert.ok(d.x > GRENZE.x0 && d.x < GRENZE.x1 && d.z > GRENZE.z0 && d.z < GRENZE.z1);
    // neben der Fahrbahn: weiter als die halbe Fahrbahn von der Avenue UND von der Straße entfernt
    const dx = Math.min(...[0, 1, 2, 3, 4].map((k) => Math.abs(d.x - avX(k)))), dz = Math.min(...[0, 1, 2, 3, 4].map((l) => Math.abs(d.z - stZ(l))));
    assert.ok(dx > P.AV_W / 2 + 1 && dx < P.AV_W / 2 + P.GW_AV && dz > P.ST_W / 2 + 1 && dz < P.ST_W / 2 + P.GW_ST, `${d.art} bei ${d.x.toFixed(1)}, ${d.z.toFixed(1)} steht auf dem Gehweg`);
    assert.ok(d.y >= 0.16);
  }
  assert.ok(a.some((d) => d.y > 0.8), 'manches ist gestapelt');
  assert.ok(strassendinge(eben, lcg(7), 0).length === 0 && strassendinge(eben, lcg(7), 1).length > a.length);
});

test('wo etwas im Weg steht, bleibt der Platz leer – auch für das, was darauf gestapelt wäre', () => {
  assert.equal(strassendinge(() => null, lcg(7)).length, 0);
  const halb = strassendinge((x) => (x > 0 ? 0.16 : null), lcg(7));
  assert.ok(halb.length > 30 && halb.every((d) => d.x > 0));
  // ein Laternenmast mitten auf einer Ecke
  const mast = { x0: avX(2) + P.AV_W / 2 + 2.3, x1: avX(2) + P.AV_W / 2 + 2.7, z0: stZ(2) + P.ST_W / 2 + 1.9, z1: stZ(2) + P.ST_W / 2 + 2.3, y0: 0, y1: 7 };
  const gehweg = { x0: -300, x1: 300, z0: -300, z1: 300, y0: 0, y1: 0.16 };
  const frei = freiIm(new Raum([gehweg, mast]), GRENZE);
  assert.equal(frei((mast.x0 + mast.x1) / 2, (mast.z0 + mast.z1) / 2), null);
  assert.ok(Math.abs(frei(50, 50) - 0.16) < 0.01);
  assert.equal(frei(GRENZE.x1 + 5, 0), null);
});
