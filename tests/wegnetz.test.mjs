import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Wegnetz } from '../quelle/wegnetz.js';

// Ein U: a – b – c – d, dazwischen (bei x = 10, z = 0..15) stünde eine Wand.
const U = () => new Wegnetz({ a: [0, 0], b: [0, 20], c: [20, 20], d: [20, 0] }, ['a-b-c-d']);

test('Ketten werden zu Kanten, doppelte fallen weg, unbekannte Knoten melden sich', () => {
  const n = new Wegnetz({ a: [0, 0], b: [10, 0], c: [10, 10] }, ['a-b-c', 'c-b']);
  assert.equal(n.kanten.length, 2);
  assert.ok(n.verbunden);
  assert.throws(() => new Wegnetz({ a: [0, 0] }, ['a-x']), /unbekannter Knoten/);
  assert.equal(new Wegnetz({ a: [0, 0], b: [5, 0], c: [50, 50] }, ['a-b']).verbunden, false);
});

test('begehbar: bis "breit" Meter neben einer Kante', () => {
  const n = U();
  assert.ok(n.begehbar(2, 10));
  assert.ok(n.begehbar(10, 23));
  assert.equal(n.begehbar(10, 8), false);
  assert.equal(n.begehbar(-9, 10), false);
});

test('naechstesZiel führt um die Ecke statt durch die Wand', () => {
  const n = U();
  // von der linken auf die rechte Seite: erst hinunter zu b
  assert.deepEqual(n.naechstesZiel({ x: 0, z: 5 }, { x: 20, z: 5 }), { x: 0, z: 20 });
  // an b angekommen: weiter zu c
  assert.deepEqual(n.naechstesZiel({ x: 0.4, z: 19.6 }, { x: 20, z: 5 }), { x: 20, z: 20 });
  // auf derselben Kante: geradewegs
  assert.deepEqual(n.naechstesZiel({ x: 0, z: 5 }, { x: 0, z: 15 }), { x: 0, z: 15 });
  // letzter Knoten vor dem Ziel: geradewegs zum Ziel
  assert.deepEqual(n.naechstesZiel({ x: 20, z: 20 }, { x: 20, z: 5 }), { x: 20, z: 5 });
});

test('wer abseits steht, geht erst zurück auf den Weg', () => {
  const n = U();
  assert.deepEqual(n.naechstesZiel({ x: -12, z: 10 }, { x: 20, z: 5 }), { x: 0, z: 10 });
});

test('ein Läufer, der immer auf naechstesZiel zugeht, kommt an', () => {
  const n = new Wegnetz({ a: [0, 0], b: [0, 30], c: [30, 30], d: [30, 0], e: [60, 0], f: [60, -40] }, ['a-b-c-d-e-f', 'a-d']);
  const p = { x: 0, z: 28 }, ziel = { x: 60, z: -35 };
  let weg = 0;
  for (let i = 0; i < 2000 && Math.hypot(p.x - ziel.x, p.z - ziel.z) > 0.6; i++) {
    const z = n.naechstesZiel(p, ziel), l = Math.hypot(z.x - p.x, z.z - p.z) || 1, s = Math.min(0.5, l);
    p.x += (z.x - p.x) / l * s; p.z += (z.z - p.z) / l * s; weg += s;
  }
  assert.ok(Math.hypot(p.x - ziel.x, p.z - ziel.z) <= 0.6, 'angekommen');
  assert.ok(weg < 28 + 30 + 30 + 35 + 5, `kurzer Weg über a-d (${weg.toFixed(0)} m)`);
  assert.ok(n.begehbar(p.x, p.z));
});

test('punkte liegen auf dem Netz', () => {
  const n = U(), p = n.punkte(5);
  assert.ok(p.length >= 12);
  for (const q of p) assert.ok(n.begehbar(q.x, q.z));
});
