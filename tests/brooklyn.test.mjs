// Brooklyn block: every required place can be reached on foot, robots start on free ground, hero surfaces exist.
import test from 'node:test'; import assert from 'node:assert/strict';
import { planeBrooklyn, HAEUSER, lage, AUTOS_B, anLinie, STEG } from '../quelle/brooklynplan.js';
import { Raum, ohne } from '../quelle/kollision.js';
import { RAEUME, STUFEN, OEFFNUNGEN, TIEF } from '../quelle/brooklynuntenplan.js';
import { wegDurch } from '../quelle/innen.js'; import { Schlacht } from '../quelle/gegner.js'; import { zufall } from '../quelle/zufall.js'; import { GRENZE } from '../quelle/plan.js'; import { nutzeNetz } from '../quelle/pfad.js';
const P = planeBrooklyn();
// flood fill with the real body and the real collision, half a metre at a time
function erreichbar(zu = [], st = { x: P.start.x, z: P.start.z, y: 0.2 }) {
  const raum = new Raum([...P.kaesten, ...zu, ...AUTOS_B.map(([, x, z]) => ({ x0: x - 2.4, x1: x + 2.4, z0: z - 2.4, z1: z + 2.4, y0: 0, y1: 1.5 }))]); for (const b of P.innen) raum.gruben.push(...b.gruben);
  const da = new Map(), k = (x, z, y = 0) => Math.round(x * 2) + ',' + Math.round(z * 2) + ',' + Math.round(y);   // floors a metre apart count as different places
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
  return { hat: (x, z, r = 1, y = 0) => { for (let a = -r; a <= r; a += 0.5) for (let b = -r; b <= r; b += 0.5) if (da.has(k(x + a, z + b, y)) || da.has(k(x + a, z + b, y + 1))) return true; return false; }, da };
}
const E = erreichbar();
const ZU = OEFFNUNGEN.map((o) => ({ x0: o.x0, x1: o.x1, z0: o.z0, z1: o.z1 + 1, y0: 0.2, y1: 3 }));   // a lid on each way down
test('all places of the mission are reachable on foot', () => { for (const [n, z] of Object.entries(P.ziele)) assert.ok(E.hat(z.x, z.z, 1, z.y || 0), n); });
test('the catwalk beside the railway can be climbed', () => { const [q, y] = [anLinie(26), STEG.h], m = (STEG.q0 + STEG.q1) / 2, x = q.x + q.nx * m, z = q.z + q.nz * m; let da = false; for (let a = -1; a <= 1; a += 0.5) for (let b = -1; b <= 1; b += 0.5) { const e = E.da.get(Math.round((x + a) * 2) + ',' + Math.round((z + b) * 2) + ',' + Math.round(y)); if (e !== undefined && Math.abs(e - y) < 0.1) da = true; } assert.ok(da); });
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
test('below ground: both flights lead all the way through, and only they do', () => {
  const orte = [[9.5, 5], [40.5, 4.4], [29, 7], [-17.4, 2.7], [-33, 1.9]];
  for (const [i, zu] of ZU.entries()) { const e = erreichbar([zu]); for (const [x, z] of orte) assert.ok(e.hat(x, z, 1, TIEF), `${x},${z} with way ${i} closed`); }
  const e = erreichbar(ZU); assert.ok(![...e.da.values()].some((y) => y < -0.6), 'no third way in');
});
test('below ground: closed on all sides, head room everywhere, steps the body can climb', () => {
  const raum = new Raum(P.kaesten); for (const b of P.innen) raum.gruben.push(...b.gruben);
  for (const s of E.da.keys()) { const [x, z] = s.split(',').map((v) => v / 2), y = E.da.get(s); if (y > -0.6) continue;
    const r = Object.values(RAEUME).find((q) => x > q.x0 - 0.01 && x < q.x1 + 0.01 && z > q.z0 - 0.01 && z < q.z1 + 0.01); assert.ok(r, `outside every room: ${x},${z},${y}`);
    if (r.oben !== null) { const t = raum.strahl(x, y + 0.05, z, 0, 1, 0, 9); assert.ok(t, `open to the sky: ${x},${z}`); } }
  for (const F of Object.values(STUFEN)) for (let i = 1; i < F.length; i++) assert.ok(F[i - 1].y - F[i].y < 0.45);
  for (const r of Object.values(RAEUME)) if (r.oben !== null && r !== RAEUME.kehle) assert.ok(r.oben - r.y >= 2.1);
  assert.ok(raum.strahl(29, 1.7, 26.5, 0, -0.5, -0.866, 40) && Number.isFinite(raum.bodenStrahl(0, 1.7, 30, 0, -1, 0)) && raum.bodenStrahl(10, 1, 5, 0, -1, 0) > 6);
});
test('a robot finds a way through the tunnel graph from either end', () => {
  const [b] = P.innen, N = b.knoten; assert.equal(wegDurch(b, N.aussen, N.hof).at(-1).id, 'hof'); assert.equal(wegDurch(b, N.hof, N.fund).at(-1).id, 'fund');
  for (const n of Object.values(N)) assert.ok(E.hat(n.x, n.z, 0.5, Math.round(n.y)), n.id);
});
test('a rectangle with a hole keeps its area', () => { const a = (L) => L.reduce((s, [x0, x1, z0, z1]) => s + (x1 - x0) * (z1 - z0), 0); assert.ok(Math.abs(a(ohne([0, 10, 0, 10], [[2, 4, 3, 6], [9, 12, 9, 12]])) - 93) < 1e-9); });
test('robots follow a hero down and come up again, through both entrances', () => {
  Object.assign(GRENZE, P.grenze); nutzeNetz(P.netz, P.punkte);
  const raum = new Raum(P.kaesten); for (const b of P.innen) raum.gruben.push(...b.gruben);
  for (const [von, y, wo] of [[[34, 32], 0.2, [-17.4, TIEF, 6]], [[-33, 20], 0.2, [9.5, TIEF, 5]], [[-30, 1.9], TIEF, [-33, 0.14, 24]], [[17, 7], TIEF, [34, 0.14, 33]]]) for (const art of ['laeufer', 'krabbler']) {
    const s = new Schlacht(raum, zufall(3)); s.innen = P.innen; const g = s.setze(art, von[0], von[1]); g.k.y = y; const sp = { x: wo[0], y: wo[1], z: wo[2], h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true }; let da = Infinity;
    for (let t = 0; t < 70 && da > 15; t += 1 / 30) { s.schritt(1 / 30, sp, null); da = Math.abs(g.k.y - sp.y) < 1.5 ? Math.hypot(g.k.x - sp.x, g.k.z - sp.z) : Infinity; }   // on the same floor and near
    assert.ok(da <= 15, `${art} from ${von} to ${wo}: stuck at ${g.k.x.toFixed(1)},${g.k.y.toFixed(1)},${g.k.z.toFixed(1)}`);
  }
});
