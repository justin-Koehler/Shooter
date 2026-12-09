import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lichtnetz } from '../quelle/lichtnetz.js';
import { ort, parzellen } from '../quelle/lichthafen.js';

test('Straßennetz von Lichthafen: alle Straßen hängen zusammen, Kreuzungen sind Knoten', () => {
  const n = lichtnetz();
  assert.ok(n.verbunden, 'nicht alle Knoten verbunden');
  assert.ok(n.k.length > 40 && n.k.length < 400, n.k.length + ' Knoten');
});

test('ein Roboter findet über die Straßen vom Fischmarkt zur Zentralstation', () => {
  const n = lichtnetz();
  const start = ort('fischmarkt'), ziel = ort('zentralstation');
  let p = { x: start.x, z: start.z }, weg = 0;
  for (let i = 0; i < 400; i++) {
    const z = n.naechstesZiel(p, ziel);
    const dx = z.x - p.x, dz = z.z - p.z, l = Math.hypot(dx, dz);
    if (Math.hypot(ziel.x - p.x, ziel.z - p.z) < 3) break;
    const s = Math.min(l, 4);
    p = { x: p.x + dx / (l || 1) * s, z: p.z + dz / (l || 1) * s };
    weg += s;
  }
  assert.ok(Math.hypot(ziel.x - p.x, ziel.z - p.z) < 3, 'nicht angekommen');
  const luft = Math.hypot(ziel.x - start.x, ziel.z - start.z);
  assert.ok(weg < luft * 1.8, `Umweg zu groß: ${weg.toFixed(0)} m für ${luft.toFixed(0)} m Luftlinie`);
});

test('begehbar: auf der Fahrbahn ja, mitten in einem Haus nein', () => {
  const n = lichtnetz();
  const pl = ort('platz');
  assert.ok(n.begehbar(pl.x + 10, pl.z), 'der Platz rund ums Denkmal');
  assert.ok(n.naechste(pl.x, pl.z) && n.k.every((k) => Math.hypot(k.x - pl.x, k.z - pl.z) > 8), 'kein Knoten im Denkmal');
  const haus = parzellen().find((p) => p.d > 14);
  assert.ok(!n.begehbar(haus.x, haus.z));
});
