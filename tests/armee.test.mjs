import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Armee, ARMEE } from '../quelle/armee.js';
import { denkTakt, naechsterWeg } from '../quelle/aegiskern.js';
import { Raum } from '../quelle/kollision.js';
import { Schlacht } from '../quelle/gegner.js';
import { zufall } from '../quelle/zufall.js';

const neu = () => { let n = 0; const A = new Armee((a, b) => { n++; return { x: b.x, z: b.z }; }); A.fragen = () => n; return A; };
const sp = { x: 0, y: 0, z: 0, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true, dx: 0, dz: -1 };
test('a column marches up, stops out of reach and asks for its way once, not per soldier', () => {
  const A = neu(); A.kolonne(Array(100).fill('trooper'), { x: 0, z: -110 }); let auf = 0;
  for (let t = 0; t < 40; t += 1 / 30) auf += A.schritt(1 / 30, sp).length;
  const K = A.kolonnen[0]; assert.ok(Math.abs(Math.hypot(K.x, K.z) - ARMEE.halt) < 1); assert.equal(auf, 0); assert.equal(A.zahl, 100); assert.ok(A.fragen() < 80, String(A.fragen()));
  for (const m of A.alle()) assert.ok(Number.isFinite(m.x + m.z + m.w));
});
test('come close and they step up one by one, never more than the field takes', () => {
  const A = neu(); A.kolonne(Array(20).fill('trooper'), { x: 0, z: -40 }); let auf = 0; for (let t = 0; t < 15; t += 1 / 30) auf += A.schritt(1 / 30, sp, 4 - auf).length;
  assert.equal(auf, 4); assert.equal(A.zahl, 16);
});
test('the director takes what it needs from the column; shots find the front soldier; sent away it leaves', () => {
  const A = neu(); A.kolonne(['bulwark', 'trooper', 'trooper'], { x: 0, z: -70 }, { reihe: 1, winkel: Math.PI });
  assert.deepEqual(A.hol(['trooper', 'warden']).map((m) => m.art), ['trooper']);
  const h = A.strahl(0, 1.2, 0, 0, 0, -1, 200); assert.equal(h.m.art, 'bulwark'); assert.ok(!A.treffe(h, 10)); assert.ok(A.treffe(h, 9999)); assert.equal(A.zahl, 1);
  A.abziehen(); for (let t = 0; t < 40; t += 1 / 10) A.schritt(1 / 10, sp); assert.equal(A.zahl, 0);
});
test('far ones think less, but whoever announces an attack thinks every tick; bodies move every tick', () => {
  assert.ok(denkTakt({}, 5) === 0 && denkTakt({}, 20) < denkTakt({}, 40) && denkTakt({}, 40) < denkTakt({}, 80)); assert.equal(denkTakt({ warn: {} }, 80), 0); assert.equal(denkTakt({ linie: {} }, 40), 0);
  const s = new Schlacht(new Raum([]), zufall(3)), g = s.setze('trooper', 0, -48); g.zustand = 'jagt'; g.k.y = 0; let still = 0, n = 0, z = g.k.z;
  for (let i = 0; i < 120; i++) { s.schritt(1 / 60, sp, null); if (i > 40) { n++; if (Math.abs(g.k.z - z) < 1e-6 && g.tempo < 0.01) still++; } z = g.k.z; } assert.ok(still < n * 0.2, still + '/' + n);
});
test('neighbours share a path answer', () => {
  const S = { zeit: 1 }; naechsterWeg(S, { x: 0, z: 0 }, { x: 80, z: 80 }); naechsterWeg(S, { x: 0.4, z: 0.3 }, { x: 80.5, z: 80 }); assert.equal(S.wegGeteilt, 1); S.zeit = 2; naechsterWeg(S, { x: 0, z: 0 }, { x: 80, z: 80 }); assert.equal(S.wegGeteilt, 1);
});
