import test from 'node:test';
import assert from 'node:assert/strict';
import { baueGesicht, GABE, JONAS, MIMIK } from '../quelle/gesicht.js';
import { ballastModell, risse } from '../quelle/ballastfigur.js';

test('Gesichtsbaukasten: beide Köpfe sind heil, tragen Mimik und haben eine grobe Fassung', () => {
  for (const P of [GABE, JONAS]) {
    const g = baueGesicht(P, 1), klein = baueGesicht(P, 0.1), pos = g.haut.attributes.position;
    for (const a of [pos, g.haut.attributes.color, g.haut.attributes.normal]) assert.ok(a.array.every(Number.isFinite));
    g.haut.computeBoundingBox(); const b = g.haut.boundingBox; assert.ok(b.max.y - b.min.y > 0.28 && b.max.y - b.min.y < 0.4, 'Kopfhöhe'); assert.ok(b.max.x - b.min.x < 0.33, 'Breite mit Ohren');
    assert.equal(g.haut.morphAttributes.position.length, MIMIK.length);
    for (const m of g.haut.morphAttributes.position) { const w = Math.max(...m.array.map(Math.abs)); assert.ok(w > 0.002 && w < 0.02, m.name + ' ' + w); }
    assert.ok(klein.haut.index.count < g.haut.index.count / 2);
  }
});
test('Ballast: lächelt beim Blick auf Mias Zeichnung und wird wieder ernst; Glas reißt mit dem Schaden', () => {
  const o = ballastModell().baue(), L = o.leben, froh = []; L.spiele('zeichnung');
  for (let i = 0; i < 225; i++) { L.schritt(1 / 30, { menue: true }); froh.push(o.gesicht.morphTargetInfluences[0]); }
  assert.ok(Math.max(...froh) > 0.8); assert.ok(froh[froh.length - 1] < 0.1);
  const zahl = () => [1, 2, 3].filter((i) => o.teil['riss_' + i].scale.x > 0.5).length;
  for (const [l, n] of [[1, 0], [0.6, 1], [0.4, 2], [0.1, 3]]) { risse(o.teil, l); assert.equal(zahl(), n); }
  assert.ok(o.teil.zeichnung.parent === o.teil.unterarm_l);
});
