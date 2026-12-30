// Below ground: station hall, platform, tunnel and the hidden room.
import test from 'node:test'; import assert from 'node:assert/strict';
import { ohne } from '../quelle/kollision.js';
import { RAEUME, STUFEN, OEFFNUNGEN, TIEF } from '../quelle/brooklynuntenplan.js';
import { wegDurch } from '../quelle/innen.js'; import { Schlacht } from '../quelle/gegner.js'; import { zufall } from '../quelle/zufall.js'; import { GRENZE } from '../quelle/plan.js'; import { nutzeNetz } from '../quelle/pfad.js';
import { P, erreichbar, raumB } from './brooklynlauf.mjs';
const E = erreichbar();
const ZU = OEFFNUNGEN.map((o) => ({ x0: o.x0, x1: o.x1, z0: o.z0, z1: o.z1 + 1, y0: 0.2, y1: 3 }));   // a lid on each way down
test('below ground: both flights lead all the way through, and only they do', () => {
  const orte = [[9.5, 5], [40.5, 4.4], [29, 7], [-17.4, 2.7], [-33, 1.9]];
  for (const [i, zu] of ZU.entries()) { const e = erreichbar({ zu: [zu] }); for (const [x, z] of orte) assert.ok(e.hat(x, z, 1, TIEF), `${x},${z} with way ${i} closed`); }
  const e = erreichbar({ zu: ZU }); assert.ok(![...e.da.values()].some((y) => y < -0.6), 'no third way in');
});
test('below ground: closed on all sides, head room everywhere, steps the body can climb', () => {
  const raum = raumB();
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
  const raum = raumB();
  for (const [von, y, wo] of [[[34, 32], 0.2, [-17.4, TIEF, 6]], [[-33, 20], 0.2, [9.5, TIEF, 5]], [[-30, 1.9], TIEF, [-33, 0.14, 24]], [[17, 7], TIEF, [34, 0.14, 33]]]) for (const art of ['laeufer', 'krabbler']) {
    const s = new Schlacht(raum, zufall(3)); s.innen = P.innen; const g = s.setze(art, von[0], von[1]); g.k.y = y; const sp = { x: wo[0], y: wo[1], z: wo[2], h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true }; let da = Infinity;
    for (let t = 0; t < 70 && da > 15; t += 1 / 30) { s.schritt(1 / 30, sp, null); da = Math.abs(g.k.y - sp.y) < 1.5 ? Math.hypot(g.k.x - sp.x, g.k.z - sp.z) : Infinity; }   // on the same floor and near
    assert.ok(da <= 15, `${art} from ${von} to ${wo}: stuck at ${g.k.x.toFixed(1)},${g.k.y.toFixed(1)},${g.k.z.toFixed(1)}`);
  }
});
