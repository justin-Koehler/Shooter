// Brooklyn block: every required place can be reached on foot, robots start on free ground, hero surfaces exist.
import test from 'node:test'; import assert from 'node:assert/strict';
import { planeBrooklyn, HAEUSER, lage, AUTOS_B, SPERREN, anLinie, STEG, BORD } from '../quelle/brooklynplan.js';
import { LOT, LADEN_P, TRIBUENE, hindernisse } from '../quelle/brooklynhof.js';
import { Raum } from '../quelle/kollision.js';
const P = planeBrooklyn();
// flood fill with the real body and the real collision, half a metre at a time
// zu: [x, z, half width] of ways that are closed for this run; feld: only look inside this rectangle; von: start
function erreichbar(zu = [], feld = P.grenze, von = P.start) {
  const raum = new Raum([...P.kaesten, ...zu.map(([x, z, b = 1.2]) => ({ x0: x - b, x1: x + b, z0: z - b, z1: z + b, y0: -1, y1: 9 })), ...AUTOS_B.map(([, x, z]) => ({ x0: x - 2.4, x1: x + 2.4, z0: z - 2.4, z1: z + 2.4, y0: 0, y1: 1.5 }))]);
  const da = new Map(), k = (x, z, y = 0) => Math.round(x * 2) + ',' + Math.round(z * 2) + ',' + Math.max(0, Math.round(y * 2)), st = { x: von.x, z: von.z, y: 0.2 };   // height in steps of half a metre: one place may have several floors
  const reihe = [st]; da.set(k(st.x, st.z), 0.2);
  while (reihe.length) {
    const p = reihe.pop();
    for (const [dx, dz] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) {
      const zx = p.x + dx, zz = p.z + dz; if (zx < feld.x0 || zx > feld.x1 || zz < feld.z0 || zz > feld.z1) continue;
      const b = { x: p.x, y: p.y, z: p.z, vy: 0, r: 0.35, h: 1.8, boden: true };
      raum.bewege(b, dx, dz, 0.05, null, P.grenze); if (Math.hypot(b.x - zx, b.z - zz) > 0.12) continue;
      raum.bewege(b, 0, 0, 0.6, null, P.grenze); const key = k(zx, zz, b.y); if (da.has(key)) continue; da.set(key, b.y); reihe.push({ x: zx, z: zz, y: b.y });
    }
  }
  return { hat: (x, z, r = 1) => { for (let a = -r; a <= r; a += 0.5) for (let b = -r; b <= r; b += 0.5) for (const y of [0, 0.5, 1]) if (da.has(k(x + a, z + b, y))) return true; return false; }, da };
}
const E = erreichbar(), hoehe = (E, x, z, r = 0.5) => { let m = -1; for (const [k, y] of E.da) { const [a, b] = k.split(',').map((v) => v / 2); if (Math.abs(a - x) <= r && Math.abs(b - z) <= r) m = Math.max(m, y); } return m; };
test('all places of the mission are reachable on foot', () => { for (const [n, z] of Object.entries(P.ziele)) assert.ok(E.hat(z.x, z.z), n); });
test('the catwalk beside the railway can be climbed', () => { const [q, y] = [anLinie(26), STEG.h], m = (STEG.q0 + STEG.q1) / 2, x = q.x + q.nx * m, z = q.z + q.nz * m; assert.ok(Math.abs(hoehe(E, x, z, 1) - y) < 0.1); });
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

const N = (n) => P.netz.k.find((k) => k.name === n), Z = P.ziele, musik = lage(HAEUSER.find((h) => h.id === 'musik')), innen = (x, z) => { const q = musik.welt(x, z); return [q.x, q.z]; }, at = ([x, z]) => ({ x, z });
test('the basketball court has two ways out, and the alley makes a loop round the house', () => {
  const feld = { x0: -76, x1: -8, z0: -76, z1: -36 }, laufe = (zu) => erreichbar(zu, feld, at([-50, -40])), vorn = [LOT.x0 + 7, LOT.z1 - 0.6, 7], gasse = [LOT.gasse - 2.5, LOT.hinten + 6, 2.6];
  for (const zu of [[vorn], [gasse]]) { const e = laufe(zu); assert.ok(e.hat(Z.basketball.x, Z.basketball.z), 'closed at ' + zu); assert.ok(e.hat(N('ga2').x, N('ga2').z)); }
  assert.ok(!laufe([vorn, gasse]).hat(Z.basketball.x, Z.basketball.z), 'there are exactly these two');
  assert.ok(hoehe(E, TRIBUENE.x1 - 0.5, -60) > BORD + 1.1, 'top of the bleachers');
});
test('the record shop has a street door and a yard door, the studio a STAFF door and a gap behind the shelf', () => {
  const laufe = (zu) => erreichbar(zu, { x0: -34, x1: 2, z0: -4, z1: 46 }, at(innen(8, 5))), U = LADEN_P.studio, strasse = [...innen(7.9, 0), 1.1], hof = [...innen(6.15, -14), 1.1], tuer = [...innen(U.x, (U.tuer[0] + U.tuer[1]) / 2), 0.9], spalt = [...innen((U.spalt[0] + U.spalt[1]) / 2, U.z), 0.9];
  for (const zu of [[strasse], [hof]]) { const e = laufe(zu); assert.ok(e.hat(Z.plattenladen.x, Z.plattenladen.z), 'shop, closed at ' + zu); assert.ok(e.hat(Z.studio.x, Z.studio.z)); }
  for (const zu of [[tuer], [spalt]]) assert.ok(laufe(zu).hat(Z.studio.x, Z.studio.z), 'studio, closed at ' + zu);
  assert.ok(!laufe([strasse, hof]).hat(Z.plattenladen.x, Z.plattenladen.z)); assert.ok(!laufe([tuer, spalt]).hat(Z.studio.x, Z.studio.z));
  assert.ok(hoehe(E, ...innen(2, -3)) > BORD + 0.3, 'the stage');
});
test('concrete barriers are the exception; what replaced them is solid cover', () => {
  assert.ok(SPERREN.length <= 5); for (const a of SPERREN) for (const b of SPERREN) assert.ok(a === b || Math.hypot(a[0] - b[0], a[1] - b[1]) > 30, 'never two together');
  const raum = new Raum(P.kaesten); for (const [art, x, z, a, y] of hindernisse()) { const b = { x: x - Math.sin(a) * 2.2, y: y + 0.02, z: z - Math.cos(a) * 2.2, vy: 0, r: 0.35, h: 1.8, boden: true }; for (let i = 0; i < 40; i++) raum.bewege(b, Math.sin(a) * 0.1, Math.cos(a) * 0.1, 0.02, null, P.grenze); assert.ok((b.x - x) * Math.sin(a) + (b.z - z) * Math.cos(a) < 0, art + ' lets a body walk through'); }
});
