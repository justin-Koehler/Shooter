// Brooklyn block: every required place can be reached on foot, robots start on free ground, hero surfaces exist.
import test from 'node:test'; import assert from 'node:assert/strict';
import { bruchPlan } from '../quelle/bruchplan.js'; import { Bruch } from '../quelle/bruch.js';
import { planeBrooklyn, HAEUSER, lage, AUTOS_B, anLinie, STEG } from '../quelle/brooklynplan.js';
import { Raum } from '../quelle/kollision.js';
const P = planeBrooklyn();
// flood fill with the real body and the real collision, half a metre at a time
function erreichbar() {
  const raum = new Raum([...P.kaesten, ...AUTOS_B.map(([, x, z]) => ({ x0: x - 2.4, x1: x + 2.4, z0: z - 2.4, z1: z + 2.4, y0: 0, y1: 1.5 }))]);
  const da = new Map(), k = (x, z, y = 0) => Math.round(x * 2) + ',' + Math.round(z * 2) + ',' + (y > 1 ? 1 : 0), st = { x: P.start.x, z: P.start.z, y: 0.2 };
  const reihe = [st]; da.set(k(st.x, st.z), 0.2);
  while (reihe.length) {
    const p = reihe.pop();
    for (const [dx, dz] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) {
      const zx = p.x + dx, zz = p.z + dz;
      const b = { x: p.x, y: p.y, z: p.z, vy: 0, r: 0.35, h: 1.8, boden: true };
      raum.bewege(b, dx, dz, 0.05, null, P.grenze); if (Math.hypot(b.x - zx, b.z - zz) > 0.12) continue;
      raum.bewege(b, 0, 0, 0.6, null, P.grenze); const key = k(zx, zz, b.y); if (da.has(key)) continue; da.set(key, b.y); reihe.push({ x: zx, z: zz, y: b.y });
    }
  }
  return { hat: (x, z, r = 1) => { for (let a = -r; a <= r; a += 0.5) for (let b = -r; b <= r; b += 0.5) if (da.has(k(x + a, z + b))) return true; return false; }, da };
}
const E = erreichbar();
test('all places of the mission are reachable on foot', () => { for (const [n, z] of Object.entries(P.ziele)) assert.ok(E.hat(z.x, z.z), n); });
test('the catwalk beside the railway can be climbed', () => { const [q, y] = [anLinie(26), STEG.h], m = (STEG.q0 + STEG.q1) / 2, x = q.x + q.nx * m, z = q.z + q.nz * m; let da = false; for (let a = -1; a <= 1; a += 0.5) for (let b = -1; b <= 1; b += 0.5) { const e = E.da.get(Math.round((x + a) * 2) + ',' + Math.round((z + b) * 2) + ',1'); if (e !== undefined && Math.abs(e - y) < 0.1) da = true; } assert.ok(da); });
test('the scaffold can be climbed', () => { assert.ok([...E.da.values()].some((y) => y > 2.7 && y < 2.9)); });
test('the paths of the robots are walkable and connected', () => {
  assert.ok(P.netz.verbunden); assert.ok(P.punkte.length > 60, String(P.punkte.length));
  for (const p of P.punkte) assert.ok(E.hat(p.x, p.z), `${p.x},${p.z}`);
  for (const q of P.netz.k) assert.ok(E.hat(q.x, q.z, 1.5), q.name);
});
test('nobody leaves the block', () => { for (const s of E.da.keys()) { const [x, z] = s.split(',').map((v) => v / 2); assert.ok(x > P.grenze.x0 - 1 && x < P.grenze.x1 + 1 && z > P.grenze.z0 - 1 && z < P.grenze.z1 + 1); } });
test('houses do not overlap; hero surfaces lie in the block', () => {
  const L = HAEUSER.map(lage);
  L.forEach((a, i) => L.forEach((b, j) => { if (j > i && !(HAEUSER[i].reihe && HAEUSER[j].reihe) && !(HAEUSER[i].a && HAEUSER[j].a)) assert.ok(Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) < 0.01 || Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0) < 0.01, HAEUSER[i].id + ' ' + HAEUSER[j].id); }));
  assert.ok(P.haken.length >= 6 && P.spiegel.length >= 6 && P.magnet.length >= 6);
  for (const m of [...P.spiegel, ...P.magnet]) assert.ok(Math.abs(Math.hypot(m.n.x, m.n.y, m.n.z) - 1) < 1e-6);
});

test('Wegnetz: keine Kante führt durch feste Kästen oder nicht aufschlagbare Dinge', () => {
  const P = planeBrooklyn(), r = 0.4, D = new Bruch(bruchPlan()).liste.filter((o) => !/holztuer|schaufenster/.test(o.art)).flatMap((o) => o.kaesten);
  const K = [...P.kaesten, ...D].filter((c) => c.y1 > 0.5 && c.y0 < 1.7);
  const zu = (x, z) => K.some((c) => {
    if (c.dreh === undefined) return x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r;
    const rx = x - c.cx, rz = z - c.cz; return Math.abs(rx * c.c + rz * c.s) < c.hw + r && Math.abs(-rx * c.s + rz * c.c) < c.hd + r;
  });
  const schlecht = [];
  for (const e of P.netz.kanten) {
    const a = P.netz.k[e.a], b = P.netz.k[e.b], n = Math.ceil(e.l / 0.15);
    for (let i = 0; i <= n; i++) if (zu(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) { schlecht.push(`${a.name}-${b.name}`); break; }
  }
  assert.deepEqual(schlecht, []);
});
