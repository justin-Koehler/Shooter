// Brooklyn block: every required place can be reached on foot, robots start on free ground, hero surfaces exist.
import test from 'node:test'; import assert from 'node:assert/strict';
import { planeBrooklyn, HAEUSER, lage, AUTOS_B, anLinie, STEG } from '../quelle/brooklynplan.js';
import { ARENA, BUEHNE, KABINE, SUEDTOR, TOR_A } from '../quelle/brooklynarena.js';
import { Raum } from '../quelle/kollision.js';
const P = planeBrooklyn();
// flood fill with the real body and the real collision, half a metre at a time
// ab: start; feld: only inside this field; zu: extra boxes; r, h: size of the body
function erreichbar(ab = P.start, { feld = P.grenze, zu = [], r = 0.35, h = 1.8 } = {}) {
  const raum = new Raum([...P.kaesten.map((b) => ({ ...b })), ...zu, ...AUTOS_B.map(([, x, z]) => ({ x0: x - 2.4, x1: x + 2.4, z0: z - 2.4, z1: z + 2.4, y0: 0, y1: 1.5 }))]);
  const da = new Map(), k = (x, z, y = 0) => Math.round(x * 2) + ',' + Math.round(z * 2) + ',' + Math.round(y * 2), st = { x: ab.x, z: ab.z, y: ab.y ?? 0.2 };
  const reihe = [st]; da.set(k(st.x, st.z, st.y), st.y);
  while (reihe.length) {
    const p = reihe.pop();
    for (const [dx, dz] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) {
      const zx = p.x + dx, zz = p.z + dz;
      const b = { x: p.x, y: p.y, z: p.z, vy: 0, r, h, boden: true };
      raum.bewege(b, dx, dz, 0.05, null, feld); if (Math.hypot(b.x - zx, b.z - zz) > 0.12) continue;
      raum.bewege(b, 0, 0, 0.6, null, feld); const key = k(zx, zz, b.y); if (da.has(key)) continue; da.set(key, b.y); reihe.push({ x: zx, z: zz, y: b.y });
    }
  }
  return { hat: (x, z, r = 1, y = 0) => { for (let a = -r; a <= r; a += 0.5) for (let b = -r; b <= r; b += 0.5) if (da.has(k(x + a, z + b, y))) return true; return false; }, da };
}
const E = erreichbar();
test('all places of the mission are reachable on foot', () => { for (const [n, z] of Object.entries(P.ziele)) assert.ok(E.hat(z.x, z.z), n); });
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

// --- Transit Depot
const HOF = { x0: 18, x1: 56.4, z0: 72.4, z1: ARENA.z1 }, zu = (x0, x1, z0, z1) => ({ x0, x1, z0, z1, y0: 0, y1: 9 }), B = BUEHNE, K = KABINE, unten = { x: 37.5, z: 99, y: 0.14 };
test('depot: only the gate and the south door lead in, each of them alone is enough', () => {
  const gate = zu(TOR_A.x0, TOR_A.x1, TOR_A.z0, TOR_A.z1), tuer = zu(SUEDTOR[0], SUEDTOR[1], 71.5, 72), feld = { x0: 6, x1: 56.4, z0: 40, z1: ARENA.z1 }, ab = { x: 27, z: 62, y: 0.14 };
  for (const [Z, da] of [[[gate], true], [[tuer], true], [[gate, tuer], false]]) assert.equal(erreichbar(ab, { feld, zu: Z }).hat(unten.x, unten.z), da);
});
test('depot: cabin and high way can be climbed at both ends', () => {
  assert.ok(E.hat(21.4, 115.6, 1, K.h) && E.hat(55, 98, 0.5, B.h), 'from the start of the map');
  const N = [zu(K.x0, K.treppe[1], 109, 112), zu(B.treppe[0], B.x1, 80, 82.5)], S = [zu(K.x0, K.treppe[1], 119.5, 122), zu(B.treppe[0], B.x1, 113.5, 116)];
  for (const Z of [N, S]) { const e = erreichbar(unten, { feld: HOF, zu: Z }); assert.ok(e.hat(21.4, 115.6, 1, K.h), 'cabin'); assert.ok(e.hat(55, 98, 0.5, B.h), 'high way'); }
  assert.ok(E.hat(25.85, 99, 0.5, 0.54), 'inside the car'); assert.ok(!E.hat(0, 84, 4) && !E.hat(-30, 84, 4), 'the avenue south of z = 75 stays closed');
});
test('depot: Goliath has a free middle, a free lane round it, and cannot leave the ground', () => {
  const fest = P.kaesten.filter((b) => !b.tritt && !b.rand && b.y0 < 6 && b.y1 > 0.3), frei = (x0, x1, z0, z1, was) => { for (const b of fest) assert.ok(b.x1 <= x0 + 0.01 || b.x0 >= x1 - 0.01 || b.z1 <= z0 + 0.01 || b.z0 >= z1 - 0.01, was + ' ' + JSON.stringify(b)); };
  const [x0, x1, z0, z1] = ARENA.mitte; assert.ok(x1 - x0 >= 18 && z1 - z0 >= 18); frei(x0, x1, z0, z1, 'middle');
  frei(19.3, 24.4, 78, 109.9, 'west'); frei(19.3, 52.9, 77.5, 81, 'north'); frei(47.85, 52.85, 77.5, 121.4, 'east'); frei(24, 52.8, 115, 121.4, 'south');
  const g = erreichbar({ ...unten }, { feld: HOF, r: 1.7, h: 5 }); for (const [x, z] of [[22, 95], [22, 80], [38, 80], [50, 80], [50, 99], [50, 118], [38, 118], [27, 117], [27, 110]]) assert.ok(g.hat(x, z, 1), `${x},${z}`);
  assert.ok([...g.da.values()].every((y) => y < 0.8), 'stays down: ' + Math.max(...g.da.values())); assert.ok(!g.hat(43, 70, 1), 'the station is a refuge');
});
