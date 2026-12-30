// Brooklyn block: every required place can be reached on foot, robots start on free ground, hero surfaces exist.
import test from 'node:test'; import assert from 'node:assert/strict';
import { planeBrooklyn, HAEUSER, lage, AUTOS_B, anLinie, STEG } from '../quelle/brooklynplan.js';
import { Raum } from '../quelle/kollision.js';
import { nachOben, versetzt, teile, dachHoehe } from '../quelle/brooklynoben.js';
const P = planeBrooklyn();
// flood fill with the real body and the real collision, half a metre at a time
// heights are kept in steps of half a metre; ohne(box) walks the same steps again with one way closed
function erreichbar() {
  const raum = new Raum([...P.kaesten, ...AUTOS_B.map(([, x, z]) => ({ x0: x - 2.4, x1: x + 2.4, z0: z - 2.4, z1: z + 2.4, y0: 0, y1: 1.5 }))]);
  const da = new Map(), k = (x, z, y = 0) => Math.round(x * 2) + ',' + Math.round(z * 2) + ',' + Math.round(y * 2), st = { x: P.start.x, z: P.start.z, y: 0.2 };
  const reihe = [st], anfang = k(st.x, st.z), weiter = new Map(); st.key = anfang; da.set(anfang, 0.2);
  while (reihe.length) {
    const p = reihe.pop(), W = []; weiter.set(p.key, W);
    for (const [dx, dz] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) {
      const zx = p.x + dx, zz = p.z + dz;
      const b = { x: p.x, y: p.y, z: p.z, vy: 0, r: 0.35, h: 1.8, boden: true };
      raum.bewege(b, dx, dz, 0.05, null, P.grenze); if (Math.hypot(b.x - zx, b.z - zz) > 0.12) continue;
      raum.bewege(b, 0, 0, 0.6, null, P.grenze); const key = k(zx, zz, b.y); W.push(key); if (da.has(key)) continue; da.set(key, b.y); reihe.push({ x: zx, z: zz, y: b.y, key });
    }
  }
  const macheHat = (da) => (x, z, r = 1, y = 0) => { for (let a = -r; a <= r; a += 0.5) for (let b = -r; b <= r; b += 0.5) for (const h of [-0.5, 0, 0.5]) if (da.has(k(x + a, z + b, y + h))) return true; return false; };
  const ohne = (B) => {
    const zu = (q) => { const [x, z] = q.split(',').map((v) => v / 2), y = da.get(q); return x > B.x0 - 0.35 && x < B.x1 + 0.35 && z > B.z0 - 0.35 && z < B.z1 + 0.35 && y < B.y1 && y + 1.8 > B.y0; };
    const neu = new Set([anfang]), R = [anfang]; let n = 0; while (R.length) for (const q of weiter.get(R.pop())) if (!neu.has(q)) { if (zu(q)) { n++; continue; } neu.add(q); R.push(q); }
    return { hat: macheHat(neu), n };
  };
  return { hat: macheHat(da), da, ohne };
}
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
  const raum = new Raum(P.kaesten); let n = 0, i = 0;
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
  const raum = new Raum(P.kaesten.filter((b) => !b.rand)); for (const [n, o] of Object.entries(nachOben)) { const t = raum.strahl(o.x, o.y + 0.3, o.z, 0, 1, 0, 1.8); assert.ok(!t, n); }
});
