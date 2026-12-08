import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avX, stZ, P } from '../quelle/plan.js';
import { aufStrasse, naechstesZiel, strassenPunkte } from '../quelle/pfad.js';

test('aufStrasse erkennt Fahrbahn und Gehweg, aber kein Hausinneres', () => {
  assert.ok(aufStrasse(avX(2), stZ(2)));                       // Kreuzung
  assert.ok(aufStrasse(avX(1) + 3, stZ(1) + 30));              // Avenue
  assert.ok(aufStrasse(avX(1) + 40, stZ(3) - 5));              // Straße
  assert.ok(aufStrasse(avX(2) + P.AV_W / 2 + 2, stZ(2) + 30)); // Gehweg an der Avenue
  assert.ok(!aufStrasse(avX(1) + 58, stZ(1) + 38));            // mitten im Block
});

test('auf derselben Straße geht es geradewegs zum Ziel', () => {
  const z = naechstesZiel({ x: avX(1) + 2, z: stZ(0) + 20 }, { x: avX(1) - 3, z: stZ(3) + 10 });
  assert.deepEqual([z.x, z.z], [avX(1) - 3, stZ(3) + 10]);
});

test('um den Block herum führt der Weg zuerst zu einer Kreuzung auf der eigenen Straße', () => {
  const von = { x: avX(1), z: stZ(1) + 30 }, nach = { x: avX(2), z: stZ(1) + 40 };   // parallele Avenues
  const z = naechstesZiel(von, nach);
  assert.equal(z.x, avX(1));
  assert.ok(z.z === stZ(1) || z.z === stZ(2), 'Kreuzung auf Avenue 1, war ' + z.z);
});

test('wer dem Wegpunkt folgt, kommt an (auch quer durch die Stadt)', () => {
  let p = { x: avX(0) + 2, z: stZ(0) + 30 };
  const nach = { x: avX(4) - 2, z: stZ(3) + 35 };
  let weg = 0;
  for (let n = 0; n < 4000 && Math.hypot(p.x - nach.x, p.z - nach.z) > 1; n++) {
    const z = naechstesZiel(p, nach), d = Math.hypot(z.x - p.x, z.z - p.z), s = Math.min(1, d);
    p = { x: p.x + (z.x - p.x) / d * s, z: p.z + (z.z - p.z) / d * s };
    weg += s;
    assert.ok(aufStrasse(p.x, p.z), `verlässt die Straße bei ${p.x},${p.z}`);
  }
  assert.ok(Math.hypot(p.x - nach.x, p.z - nach.z) <= 1, 'nicht angekommen');
  const luft = Math.abs(nach.x - avX(0)) + Math.abs(nach.z - stZ(0));
  assert.ok(weg < luft * 1.25, `Umweg: ${weg} statt etwa ${luft}`);
});

test('aus einem Block heraus geht es zuerst zur nächsten Straße', () => {
  const z = naechstesZiel({ x: avX(1) + 30, z: stZ(1) + 38 }, { x: avX(3), z: stZ(3) });
  assert.ok(aufStrasse(z.x, z.z));
  assert.ok(Math.hypot(z.x - (avX(1) + 30), z.z - (stZ(1) + 38)) < 45);
});

test('strassenPunkte liefert Punkte auf der Fahrbahn im Spielfeld', () => {
  const pk = strassenPunkte(14);
  assert.ok(pk.length > 150);
  for (const p of pk) assert.ok(aufStrasse(p.x, p.z));
});
