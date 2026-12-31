import test from 'node:test';
import assert from 'node:assert/strict';
import { werkstattPlan, TOR_UNTEN } from '../quelle/stadt_werkstatt.js';
import { ORT } from '../quelle/station9.js';

test('Werkstatt: Tor, Weg hinein und Unfallstelle bleiben frei', () => {
  const K = []; werkstattPlan((x0, x1, z0, z1, y0, y1) => K.push({ x0, x1, z0, z1, y0, y1 }));
  const voll = (x, z, r, y0, y1) => K.some((q) => x + r > q.x0 && x - r < q.x1 && z + r > q.z0 && z - r < q.z1 && y1 > q.y0 && y0 < q.y1);
  assert.ok(TOR_UNTEN > 2.2);
  for (let x = -83; x <= -75.8; x += 0.2) assert.ok(!voll(x, 45, 0.4, 0.2, 2.1), `Tor versperrt bei x ${x.toFixed(1)}`);
  assert.ok(!voll(...ORT.unfall, 2.4, 0.2, 2), 'etwas steht im Unfallwagen');
});
