import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blitzPfad } from '../quelle/blitzform.js';

const fest = () => { let i = 1; return () => ((i = (i * 16807) % 2147483647) / 2147483647); };

test('Blitz: Hauptkanal von A nach B, gezackt, mit dünneren Ästen', () => {
  const a = { x: 0, y: 30, z: 0 }, b = { x: 2, y: 0, z: 1 };
  const p = blitzPfad(a, b, { r: fest(), aeste: 0.8 });
  const h = p[0].pkte;
  assert.equal(h.length, 65, '2^6 Stücke');
  assert.deepEqual(h[0], a); assert.deepEqual(h[h.length - 1], b);
  const weg = Math.max(...h.map((q) => Math.hypot(q.x - (a.x + (b.x - a.x) * (a.y - q.y) / 30), q.z - (a.z + (b.z - a.z) * (a.y - q.y) / 30))));
  assert.ok(weg > 0.3 && weg < 12, 'wandert, aber nicht wild: ' + weg);
  assert.ok(p.length > 1, 'hat Äste');
  for (const ast of p.slice(1)) { assert.ok(ast.breit < p[0].breit && ast.hell < 1); }
});
