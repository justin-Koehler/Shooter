// The painted vehicles and the Line A car: names, sizes, budgets, wheels, doors, and that one can walk through the car.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { FAHRZEUGE, LACKE, bereite, fahrzeugStoff, Wagenpark, Parkplatz, wagenFuer } from '../quelle/fahrzeuge.js';
import { BAHN, BAHN_KOLLISION } from '../quelle/bahnplan.js';
const lade = async (n) => { const b = fs.readFileSync(new URL(`../bemalt/${n}.glb`, import.meta.url)); assert.ok(b.length < 4e6, n + ' is too big: ' + b.length); const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), ''); return bereite(Object.fromEntries([...g.scene.children].map((o) => [o.name, o]))); };
const W = await lade('fahrzeuge'), B = await lade('bahn_neu'), drei = (g) => g.index.count / 3;
const NAMEN = ['taxi', 'limousine', 'kleinwagen', 'kombi', 'lieferwagen', 'kastenwagen', 'bus', 'muellwagen', 'polizei', 'krankenwagen', 'helios', 'aegis', 'fahrrad', 'motorrad'];

test('every kind has three levels, one mesh each, wheels of its own', () => {
  for (const n of [...NAMEN, 'taxi_offen', 'polizei_offen']) {
    assert.ok(FAHRZEUGE[n], n + ' in the plan'); for (const s of [0, 1, 2]) assert.ok(W[`${n}_${s}`], `${n}_${s}`); for (const s of [0, 1]) assert.ok(W[`${n}_rad_${s}`], `${n}_rad_${s}`);
    const [a, b, c] = [0, 1, 2].map((s) => drei(W[`${n}_${s}`])), [ga, gb, gc] = n === 'bus' ? [25000, 5000, 1700] : n === 'fahrrad' ? [5000, 1500, 800] : [20000, 4200, 1700]; assert.ok(a <= ga && b <= gb && c <= gc, `${n}: ${a}/${b}/${c}`); assert.ok(drei(W[n + '_rad_0']) <= 1500, n + ' wheel');
  }
});
test('sizes in metres, wheels stand on the ground', () => {
  const G = { taxi: [5.2, 1.75], limousine: [5.2, 1.55], kleinwagen: [4.2, 1.5], kombi: [5.2, 1.95], lieferwagen: [5.8, 2.5], kastenwagen: [7.6, 3.4], bus: [11.8, 3.25], muellwagen: [8.5, 3.4], helios: [5.2, 1.5], aegis: [7, 3.4], fahrrad: [1.75, 1.1], motorrad: [2.1, 1.35] };
  for (const [n, [l, h]] of Object.entries(G)) { const b = FAHRZEUGE[n].box; assert.ok(Math.abs(b[3] - b[0] - l) < 0.35, `${n} length ${b[3] - b[0]}`); assert.ok(Math.abs(b[4] - h) < 0.2, `${n} height ${b[4]}`); }
  for (const n of NAMEN) { const p = FAHRZEUGE[n], r = W[n + '_rad_0'].boundingBox; for (const q of p.rad) assert.ok(Math.abs(q[1] - p.r) < 0.02, n); assert.ok(Math.abs(r.max.y - p.r) < 0.02 && Math.abs(r.min.y + p.r) < 0.02, n + ' wheel radius ' + r.max.y); }
});
test('paint of the civilian cars takes the colour of the instance, glass and lamps do not', () => {
  for (const n of ['limousine', 'kleinwagen', 'kombi', 'lieferwagen', 'kastenwagen', 'fahrrad', 'motorrad']) { const F = W[n + '_0'].attributes.aFarbe, S = W[n + '_0'].attributes.aStoff; let ton = 0; for (let i = 0; i < F.count; i++) if (F.getW(i) > 0.5) { ton++; assert.ok(S.getX(i) === 0 || S.getX(i) === 7 || S.getX(i) === 8, 'tint on surface ' + S.getX(i)); } assert.ok(ton > F.count * 0.1, n + ' ' + ton); }
  const F = W.taxi_0.attributes.aFarbe; for (let i = 0; i < F.count; i++) assert.equal(F.getW(i), 0);
});
test('Wagenpark: levels by distance, four wheels per car, farthest first', () => {
  const s = new THREE.Scene(), p = new Wagenpark(s, W, { stoff: fahrzeugStoff() }), wagen = (typ, x) => ({ typ, m: new THREE.Matrix4().makeTranslation(x, 0, 0), farbe: new THREE.Color(LACKE[0]), bremse: 1 });
  p.zeichne([wagen('limousine', 0), wagen('limousine', 10), wagen('limousine', 40), wagen('limousine', 200), wagen('bus', 5), wagen('bus', 900)], new THREE.Vector3()); const n = (k) => (p.b.get(k) ? p.b.get(k).count : 0);
  assert.deepEqual([n('limousine_0'), n('limousine_rad_0'), n('limousine_1'), n('limousine_2'), n('bus_0'), n('bus_1')], [2, 8, 1, 1, 1, 0]); const m = new THREE.Matrix4(); p.b.get('limousine_0').getMatrixAt(0, m); assert.equal(m.elements[12], 10); assert.equal(p.b.get('limousine_0').geometry.attributes.aZustand.getX(0), 1);
  p.zeichne([], new THREE.Vector3()); assert.equal(n('limousine_0'), 0);
});
test('parked cars: more vans in the Iron District, taxis and Helios downtown, and only short kinds', () => {
  const z = (v) => { const q = {}; for (let i = 0; i < 300; i++) { const w = wagenFuer(v, i * 7.3, i * 3.1); q[w.typ] = (q[w.typ] || 0) + 1; assert.ok(FAHRZEUGE[w.typ].box[3] - FAHRZEUGE[w.typ].box[0] < 5.9); } return q; }; const i = z('iron'), d = z('downtown');
  assert.ok(i.lieferwagen > 90 && !i.helios); assert.ok(d.taxi > 60 && d.helios > 10 && d.polizei > 10); assert.equal(new Parkplatz(new THREE.Scene(), [{ typ: 'taxi', x: 0, z: 0, a: 0 }]).liste.length, 1);
});
test('Line A: two cars, door leaves and wheelsets within the budget', () => {
  for (const [n, L] of Object.entries({ bahn_kopf: [27000, 5200, 1200], bahn_mitte: [25000, 5000, 1000] })) L.forEach((g, s) => assert.ok(drei(B[`${n}_${s}`]) <= g, `${n}_${s} ${drei(B[`${n}_${s}`])}`));
  for (const n of ['bahn_tuer_a', 'bahn_tuer_b', 'bahn_rad']) for (const s of [0, 1]) assert.ok(B[`${n}_${s}`], n); const b = B.bahn_mitte_0.boundingBox; assert.ok(b.max.z < 1.52 && b.max.x < 7.8);
  assert.equal(BAHN.tueren.length, 12); assert.equal(new Set(BAHN.tueren.map((t) => t.x + '/' + t.seite)).size, 6);
  for (const t of BAHN.tueren) { const g = B[t.netz === 'a' ? 'bahn_tuer_a_0' : 'bahn_tuer_b_0'].boundingBox, mitte = (g.min.x + g.max.x) / 2 * Math.cos(t.dreh); assert.ok(Math.sign(mitte) === Math.sign(t.zu), 'a leaf slides away from the middle of its door'); }
});
test('Line A: a player (radius 0.35) walks in by every door, along the car and through the passage', () => {
  for (const art of ['kopf', 'mitte']) {
    const K = BAHN_KOLLISION[art].filter((k) => k[6] !== 'tuer'), frei = (x, z, y) => !K.some(([x0, x1, y0, y1, z0, z1]) => y1 > y + 0.3 && y0 < y + 1.75 && x > x0 - 0.35 && x < x1 + 0.35 && z > z0 - 0.35 && z < z1 + 0.35);
    const boden = (x, z) => Math.max(0, ...K.filter((k) => (k[6] === 'boden' || k[6] === 'stufe') && x >= k[0] && x <= k[1] && z >= k[4] && z <= k[5]).map((k) => k[3]));
    const [xe, ze] = art === 'kopf' ? [5.5, 0.6] : [7.6, 0], N = 0.1, da = new Set(), offen = [[-7.6, 0]], id = (x, z) => x.toFixed(1) + '/' + z.toFixed(1);
    while (offen.length) { const [x, z] = offen.pop(), k = id(x, z); if (da.has(k) || Math.abs(x) > 7.7 || Math.abs(z) > 1.9) continue; const y = boden(x, z); if (!frei(x, z, y)) continue; da.add(k); for (const [a, b] of [[N, 0], [-N, 0], [0, N], [0, -N]]) if (Math.abs(boden(x + a, z + b) - y) < 0.3) offen.push([+(x + a).toFixed(2), +(z + b).toFixed(2)]); }
    for (const x of [-5.2, 0, 5.2]) for (const z of [-1.8, 1.8]) assert.ok(da.has(id(x, z)), `${art}: door ${x} ${z}`); assert.ok(da.has(id(xe, ze)), art + ' far end');
  }
});
