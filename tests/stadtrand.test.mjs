// The edge of the map (quelle/stadt_rand.js): closed by a house or a hoarding all the way, and nobody gets over it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setzeGross, planeBrooklyn } from '../quelle/brooklynplan.js';
import { Raum } from '../quelle/kollision.js';
import { bohre } from '../quelle/chalkloch.js';
import { uferX } from '../quelle/stadt_ufer.js';
setzeGross(); const P = planeBrooklyn(), G = P.grenze, raum = new Raum(P.kaesten);
const KANTEN = [['west', G.z0, G.z1, (u, v) => [G.x0 + v, u], [-1, 0]], ['nord', G.x0, uferX(G.z0), (u, v) => [u, G.z0 + v], [0, -1]], ['sued', G.x0, uferX(G.z1), (u, v) => [u, G.z1 - v], [0, 1]]];

test('no hole in the edge: everywhere a house or a hoarding', () => {
  const offen = [];
  for (const [n, a, b, ort] of KANTEN) for (let u = a + 0.3; u < b - 0.3; u += 0.25) { const da = [0.2, -0.4, -1.5].some((v) => { const [x, z] = ort(u, v), q = raum.innen(x, raum.grund(x, z) + 1.5, z); return q && (q.haus || q.rand); }); if (!da) offen.push(n + ' ' + u.toFixed(2)); }
  assert.deepEqual(offen, []);
});
test('running and jumping against the edge, and flying over it: one stays inside', () => {
  for (const [n, a, b, ort, [dx, dz]] of KANTEN) for (let u = a + 1; u < b - 1; u += 2) for (const hoch of [0, 30]) {
    const [x, z] = ort(u, 3), k = { x, y: raum.grund(x, z) + 0.2 + hoch, z, vy: 0, r: 0.24, h: 0.5, boden: false };
    for (let i = 0; i < 120; i++) { if (hoch) k.vy = 20 / 60; else if (k.boden) k.vy = 7.4; raum.bewege(k, dx * 16 / 60, dz * 16 / 60, 1 / 60, null, G); }
    assert.ok(k.x >= G.x0 - 0.01 && k.z >= G.z0 - 0.01 && k.z <= G.z1 + 0.01, `${n} u=${u} hoch=${hoch}: ${k.x.toFixed(1)}, ${k.y.toFixed(1)}, ${k.z.toFixed(1)}`);
  }
});
test('the eraser does not get through a hoarding', () => {
  const x = G.x0 + 0.4, L = bohre(raum, { x, y: raum.grund(x, 10) + 1.2, z: 10 }, { x: 1, y: 0, z: 0 }, null, G);
  assert.ok(L.zu);
});
test('on the elevated line one stops at the edge too', () => {
  for (const [x, z, dx, dz] of [[-170, -40, -1, 0], [13.5, 110, 0, 1]]) {
    const k = { x, y: 7.9, z, vy: 0, r: 0.35, h: 1.8, boden: true };
    for (let i = 0; i < 300; i++) { if (k.boden) k.vy = 7.4; raum.bewege(k, dx * 5 / 60, dz * 5 / 60, 1 / 60, null, G); }
    assert.ok(k.x >= G.x0 && k.z <= G.z1, `${k.x.toFixed(1)}, ${k.z.toFixed(1)}`); assert.ok(Math.abs(dx ? k.x - G.x0 : k.z - G.z1) < 2, 'got as far as the gate');
  }
});
