// Brooklyn block: every required place can be reached on foot, robots start on free ground, hero surfaces exist.
import test from 'node:test'; import assert from 'node:assert/strict';
import { HAEUSER, lage, anLinie, STEG } from '../quelle/brooklynplan.js';
import { nachOben, versetzt, teile, dachHoehe } from '../quelle/brooklynoben.js';
import { P, erreichbar, raumB } from './brooklynlauf.mjs';
import { bruchPlan } from '../quelle/bruchplan.js'; import { Bruch } from '../quelle/bruch.js';
const E = erreichbar();
test('all places of the mission are reachable on foot', () => { for (const [n, z] of Object.entries(P.ziele)) assert.ok(E.hat(z.x, z.z, 1, z.y || 0), n); });
test('the catwalk beside the railway can be climbed', () => { const [q, y] = [anLinie(26), STEG.h], m = (STEG.q0 + STEG.q1) / 2, x = q.x + q.nx * m, z = q.z + q.nz * m; let da = false; for (let a = -1; a <= 1; a += 0.5) for (let b = -1; b <= 1; b += 0.5) { const e = E.da.get(Math.round((x + a) * 2) + ',' + Math.round((z + b) * 2) + ',' + Math.round(y * 2)); if (e !== undefined && Math.abs(e - y) < 0.1) da = true; } assert.ok(da); });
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
// the high way: a loop, so every place has at least two ways in and out; one of them may be closed at a time
const zu = (F, u, v, y, w = 3) => { const p = versetzt(F, u, v); return { x0: p.x - w / 2, x1: p.x + w / 2, z0: p.z - w / 2, z1: p.z + w / 2, y0: y - 1, y1: y + 3 }; };
test('roofs, footbridge, platform and train are reached from the ground, and still are when any one way is closed', () => {
  const orte = Object.entries(nachOben), haus = (id) => { const h = HAEUSER.find((q) => q.id === id); return { F: { x: h.x, z: h.z, a: lage(h).a }, h, y: dachHoehe(h) }; };
  for (const [n, o] of orte) assert.ok(E.hat(o.x, o.z, 1, o.y), n);
  const B = haus('buch'), O = haus('bodega'), M = haus('musik'), T = teile(), S = haus('schmal').y;
  const wege = { hoftreppe: zu(B.F, 13.2, -14.8, S), comics_cafe: zu(B.F, 15, -3, B.y), gasse: zu(O.F, 18.4, -5, B.y), bodega_treppe: zu(O.F, 5.8, -13.8, O.y), rueckwand: zu(M.F, 5.2, -15, S), bruecke: zu(T.bruecke.F, 9, 0, T.bruecke.y), turm: zu(T.turm.F, T.turm.u + 4.3, 9.5, T.turm.y) };
  for (const [w, kasten] of Object.entries(wege)) { const e = E.ohne(kasten); assert.ok(e.n > 2, 'nothing closed at ' + w); for (const [n, o] of orte) if (Math.hypot((kasten.x0 + kasten.x1) / 2 - o.x, (kasten.z0 + kasten.z1) / 2 - o.z) > 2.6) assert.ok(e.hat(o.x, o.z, 1, o.y), n + ' without ' + w); }
});
test('a fall from the high way ends on free ground', () => {
  const raum = raumB(); let n = 0, i = 0;
  for (const [s, y] of E.da) {
    if (y < 7 || i++ % 7) continue; const [x, z] = s.split(',').map((v) => v / 2);
    for (let a = 0; a < 8; a++) {
      const b = { x, y: y + 0.2, z, vy: 6.6, r: 0.35, h: 1.8, boden: false }; for (let t = 0; t < 4 && !(b.boden && t > 0.2); t += 0.05) raum.bewege(b, Math.cos(a * Math.PI / 4) * 0.25, Math.sin(a * Math.PI / 4) * 0.25, 0.05, null, P.grenze);
      let weit = 0; for (let q = 0; q < 12 && weit < 2; q++) { const d = { ...b, vy: 6.6 }; for (let t = 0; t < 2.5; t += 0.05) { if (d.boden && t > 0.2) d.vy = 6.6; raum.bewege(d, Math.cos(q * Math.PI / 6) * 0.25, Math.sin(q * Math.PI / 6) * 0.25, 0.05, null, P.grenze); weit = Math.max(weit, Math.hypot(d.x - b.x, d.z - b.z)); } }
      assert.ok(weit >= 2, `stuck at ${b.x.toFixed(1)},${b.y.toFixed(1)},${b.z.toFixed(1)}`); n++;
    }
  }
  assert.ok(n > 1000, String(n));
});
test('high places have head room', () => {
  const raum = raumB(); for (const [n, o] of Object.entries(nachOben)) { const t = raum.strahl(o.x, o.y + 0.3, o.z, 0, 1, 0, 1.8); assert.ok(!t, n); }
});

test('Wegnetz: keine Kante führt durch feste Kästen oder nicht aufschlagbare Dinge', () => {
  const r = 0.4, D = new Bruch(bruchPlan()).liste.filter((o) => !/holztuer|schaufenster/.test(o.art)).flatMap((o) => o.kaesten);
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
