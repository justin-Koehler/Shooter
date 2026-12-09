// Interiors: the tenement of mission 1 can be walked through, top floor to street and back, by the player and a Walker.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Raum } from '../quelle/kollision.js';
import { mietshaus } from '../quelle/innen_bauten.js';
import { wegDurch, imBau, MASS } from '../quelle/innen.js';

const LOT = { x: 10, z: -20, w: 18.8, d: 12.1, dreh: 0.4 };

function laufe(R, k, weg, tempo = 3.8) {
  for (const n of weg) {
    for (let i = 0; i < 400; i++) {
      const dx = n.x - k.x, dz = n.z - k.z, l = Math.hypot(dx, dz);
      if (l < 0.25 && Math.abs(k.y - n.y) < 0.6) break;
      const s = Math.min(l, tempo / 30);
      R.bewege(k, l > 1e-6 ? dx / l * s : 0, l > 1e-6 ? dz / l * s : 0, 1 / 30);
    }
  }
  return k;
}

test('tenement: walk graph is connected and every flat, landing and the street are on it', () => {
  const B = mietshaus(LOT);
  for (const id of ['aussen', 'v0', 'v1', 'v2', 'l0', 'l1', 'w2s', 'o1s', 'w0s']) assert.ok(B.knoten[id], id);
  const w = wegDurch(B, B.knoten.w2s, B.knoten.aussen);
  assert.ok(w.length > 8);
  assert.equal(w[w.length - 1].id, 'aussen');
});

test('tenement: no step higher than the body can climb, headroom on every flight', () => {
  const B = mietshaus(LOT);
  const stufen = B.kaesten.filter((b) => b.y1 - b.y0 <= 0.61 && b.y1 > 0.3);
  assert.ok(stufen.length >= 16);
  for (const b of stufen) {
    // a box straight above this step must leave 2 m
    const ueber = B.kaesten.filter((o) => o !== b && o.y0 > b.y1 - 0.01 && Math.abs(o.cx - b.cx) < 0.2 && Math.abs(o.cz - b.cz) < 0.2);
    for (const o of ueber) assert.ok(o.y0 - b.y1 >= 2.0 - 1e-6, `headroom ${(o.y0 - b.y1).toFixed(2)} over step at ${b.y1.toFixed(2)}`);
  }
  assert.ok(MASS.stufe <= 0.5);
});

for (const [wer, r, h] of [['player', 0.36, 1.8], ['Walker', 0.45, 1.9]]) test(`tenement: the ${wer} walks from the top floor flat down to the street and back up`, () => {
  const B = mietshaus(LOT), R = new Raum(B.kaesten);
  const k = { x: B.knoten.w2s.x, y: B.knoten.w2s.y + 0.05, z: B.knoten.w2s.z, vy: 0, r, h, boden: true };
  laufe(R, k, wegDurch(B, B.knoten.w2s, B.knoten.aussen));
  assert.ok(Math.hypot(k.x - B.knoten.aussen.x, k.z - B.knoten.aussen.z) < 0.5 && k.y < 0.1, `down: ${k.x.toFixed(1)} ${k.y.toFixed(1)} ${k.z.toFixed(1)}`);
  laufe(R, k, wegDurch(B, B.knoten.aussen, B.knoten.o1s));
  assert.ok(Math.hypot(k.x - B.knoten.o1s.x, k.z - B.knoten.o1s.z) < 0.5 && Math.abs(k.y - MASS.geschoss) < 0.1, `up: ${k.x.toFixed(1)} ${k.y.toFixed(1)} ${k.z.toFixed(1)}`);
});

test('tenement: inside test, start point and three residents', () => {
  const B = mietshaus(LOT);
  assert.ok(imBau(B, B.start.x, B.start.z, B.start.y));
  assert.ok(!imBau(B, B.knoten.aussen.x, B.knoten.aussen.z, 0));
  assert.equal(B.personen.length, 3);
  for (const p of B.personen) assert.ok(imBau(B, p.x, p.z, p.y));
});

test('the tenement draft starts outside the tenement door and its residents stand where the building puts them', async () => {
  const { baueGraubox } = await import('../quelle/lichtgrau.js');
  const { MIETSHAUS_ENTWURF } = await import('../quelle/kampagne_daten.js');
  const B = baueGraubox().innen.find((b) => b.name === 'mietshaus'), m = MIETSHAUS_ENTWURF[0];
  assert.equal(m.innen, 'mietshaus');
  assert.ok(Math.hypot(m.start[0] - B.draussen.x, m.start[1] - B.draussen.z) < 0.5, 'start at the door');
  assert.ok(!imBau(B, B.draussen.x, B.draussen.z, 0), 'the start is outside');
  const s = m.schritte.find((x) => x.typ === 'sammle');
  for (const [x, z, y] of s.orte) assert.ok(B.personen.some((p) => Math.hypot(p.x - x, p.z - z) < 0.5 && p.y === y), `resident at ${x} ${z}`);
  const k = m.schritte.find((x) => x.dunkel);
  assert.ok(Math.hypot(k.ort[0] - B.orte.treppenhaus[0], k.ort[1] - B.orte.treppenhaus[1]) < 0.5, 'dark minute in the stairwell');
});

test('robots find you indoors: a Walker pair from the street reaches you in the top flat, a Scout stays outside', async () => {
  const { Schlacht } = await import('../quelle/gegner.js');
  const B = mietshaus(LOT), S = new Schlacht(new Raum(B.kaesten), () => 0.5);
  S.innen = [B];
  const sp = { x: B.knoten.w2s.x, y: B.knoten.w2s.y, z: B.knoten.w2s.z, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true };
  const a0 = B.knoten.aussen, a = S.setze('laeufer', a0.x + 4, a0.z + 3), b = S.setze('laeufer', a0.x - 4, a0.z + 3);
  const s = S.setze('spaeher', a0.x, a0.z + 6);
  assert.equal(a.partner, b, 'pairs still form');
  for (const g of [a, b, s]) { g.zustand = 'jagt'; g.sichtUhr = 0; }
  a.k.y = b.k.y = 0;
  let best = Infinity;
  for (let i = 0; i < 30 * 60 && best > 4; i++) {
    S.schritt(1 / 30, sp, []);
    if (Math.abs(a.k.y - sp.y) < 0.6) best = Math.min(best, Math.hypot(a.k.x - sp.x, a.k.z - sp.z));
  }
  assert.ok(best <= 4, `walker reached the top flat: best ${best.toFixed(1)}, at ${a.k.x.toFixed(1)} ${a.k.y.toFixed(1)} ${a.k.z.toFixed(1)}`);
  assert.ok(!imBau(B, s.k.x, s.k.z, 0), 'scout hovers outside');
});
