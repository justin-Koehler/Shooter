import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Schwarm, RabenSchwarm, TAUBE, PLAETZE, SITZE } from '../quelle/stadttauben.js';
import { zufall } from '../quelle/zufall.js';

const lauf = (s, sek, held = null, je = null) => { for (let t = 0; t < sek; t += 1 / 30) { s.schritt(1 / 30, held); if (je) je(t); } };
const fliegen = (s) => s.v.filter((v) => v.az === 'fliegt').length;

test('left alone they stay near their spot and on the ground', () => {
  const s = new Schwarm(12); lauf(s, 60);
  for (const v of s.v) { assert.equal(v.h, 0); assert.ok(Math.hypot(v.x - v.heim[0], v.z - v.heim[1]) < 5, `${v.x} ${v.z}`); }
});

test('they watch, step aside and only fly when you are close', () => {
  const s = new Schwarm(1, [[0, 0]]), v = s.v[0]; v.x = v.z = 0;
  lauf(s, 0.5, { x: 8, z: 0 }); assert.equal(v.az, 'schaut');
  lauf(s, 0.5, { x: 4, z: 0 }); assert.equal(v.az, 'weicht'); assert.ok(v.x < -0.3);
  lauf(s, 0.4, { x: v.x + 1, z: v.z }); assert.equal(v.az, 'fliegt');
});

test('a blast lifts the flock one after the other, and it comes back when it is quiet', () => {
  const s = new Schwarm(12, [[0, 0]]), zeiten = []; s.schreck(3, 0);
  lauf(s, 1.5, null, (t) => zeiten.push(fliegen(s)));
  assert.equal(fliegen(s), 12); assert.ok(zeiten.some((n) => n > 0 && n < 12), 'staggered');
  lauf(s, TAUBE.zurueck[1] + 15);
  assert.equal(fliegen(s), 0); for (const v of s.v) assert.equal(v.h, 0);
});

test('running at a pigeon makes it fly earlier than strolling up', () => {
  const ab = (v) => { const s = new Schwarm(1, [[0, 0]]), t = s.v[0]; t.x = t.z = 0; for (let x = 9; x > 0; x -= v / 30) { s.schritt(1 / 30, { x, z: 0, vx: -v, vz: 0 }); if (t.start !== undefined || t.az === 'fliegt') return Math.hypot(x - t.x, t.z); } return 0; };
  assert.ok(ab(9) > ab(1) + 1, `${ab(9)} ${ab(1)}`);
});

test('ravens come closer instead of fleeing, and back off only at their feet', () => {
  const s = new RabenSchwarm(1, [[0, 0]]), v = s.v[0]; v.x = v.z = 0;
  lauf(s, 3, { x: 7, z: 0 }); assert.notEqual(v.az, 'fliegt'); assert.ok(v.x > 0.5, `${v.x}`);
  lauf(s, 8, { x: 7, z: 0 }); const d = Math.hypot(7 - v.x, v.z); assert.ok(d > 2.5 && d < 6, `${d}`);
});

test('ravens go up together, circle as a swarm and land at another spot', () => {
  const s = new RabenSchwarm(5), a = s.v[0].heim; let hoch = 0, eng = 0, n = 0;
  lauf(s, 70, null, () => { const o = s.v.filter((v) => v.az === 'fliegt' && v.h > 5); hoch = Math.max(hoch, o.length); if (o.length === 5 && s.flug > 0 && s.flug < 6) { n++; eng += Math.max(...o.map((v) => Math.hypot(v.x - o[0].x, v.z - o[0].z))); } });
  assert.equal(hoch, 5); assert.ok(eng / n < 14, `${eng / n}`); assert.notEqual(s.v[0].heim, a);
  s.rast = 1e9; lauf(s, 40); assert.equal(fliegen(s), 0); for (const v of s.v) assert.ok(Math.hypot(v.x - v.heim[0], v.z - v.heim[1]) < 5);
});

test('a bang sends the ravens up and they circle over whoever made it', () => {
  const s = new RabenSchwarm(5, [[0, 0]]); s.schreck(12, 0); lauf(s, 6, { x: 12, z: 0 });
  assert.equal(fliegen(s), 5); assert.deepEqual([s.ziel.x, s.ziel.z], [12, 0]);
});

test('pigeons on the steel sit still, flutter up when a train passes and come back to their ledge', () => {
  const s = new Schwarm(6, PLAETZE, zufall(17), SITZE), sitzer = s.v.filter((v) => v.sitz !== undefined);
  assert.equal(sitzer.length, 2);
  lauf(s, 20, { x: sitzer[0].x, z: sitzer[0].z }); for (const v of sitzer) assert.deepEqual([v.az, v.h, v.x, v.z], ['sitzt', 0, ...v.heim]);
  s.ruckeln(sitzer[0].x + 3, sitzer[0].z); lauf(s, 1); for (const v of sitzer) { assert.equal(v.az, 'fliegt'); assert.ok(v.x < v.heim[0], 'away from the track'); }
  lauf(s, 40); for (const v of sitzer) assert.deepEqual([v.az, v.h, v.x, v.z], ['sitzt', 0, ...v.heim]);
});
