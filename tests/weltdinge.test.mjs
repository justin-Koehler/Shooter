// Interaktive Karte: was sich wann löst, zerbricht und wiederkommt (weltdinge.js), dazu die Körper der Physik
import test from 'node:test'; import assert from 'node:assert/strict';
import { Weltdinge, WELT } from '../quelle/weltdinge.js';
import { schraegerKasten, Raum } from '../quelle/kollision.js';
import { planeBrooklyn } from '../quelle/brooklynplan.js';
import { Physik, ladeJolt } from '../quelle/physik.js';
const kasten = (x, z, w, d, h, ex = {}) => schraegerKasten(x, z, w, d, 0.3, 0, h, { ding: true, ...ex });
const welt = () => new Weltdinge([kasten(0, -2, 1, 1, 1, { was: 'kiste_holz' }), kasten(5, 0, 2, 1.5, 2, { was: 'zeitungsstand' }), kasten(-8, 0, 12, 1, 1), { x0: 9, x1: 10, z0: 0, z1: 1, y0: 0, y1: 1 }]);

test('nur Dinge in handlicher Größe zählen', () => { const W = welt(); assert.equal(W.liste.length, 2); assert.equal(W.liste[0].stoff, 'holz'); assert.ok(W.liste[1].masse > W.liste[0].masse * 5); });
test('ein Schuss löst Leichtes sofort und Schweres erst nach Schaden', () => {
  const W = welt(), [leicht, schwer] = W.liste, d = { x: 1, y: 0, z: 0 };
  W.treffe(leicht, 5, 'schuss', d); assert.equal(leicht.zustand, 'lose'); assert.equal(leicht.b.aus, true);
  W.treffe(schwer, 5, 'schuss', d); assert.equal(schwer.zustand, 'fest'); W.treffe(schwer, schwer.max * WELT.angriff, 'schuss', d); assert.equal(schwer.zustand, 'lose');
  assert.deepEqual(W.schritt(0.1, null).map((e) => e.typ), ['los', 'wackelt', 'los']);
});
test('ohne Leben zerbricht es, kommt später zurück, aber nicht vor den Augen des Spielers', () => {
  const W = welt(), o = W.liste[0]; W.treffe(o, 999, 'knall', { x: 0, y: 1, z: 0 }); assert.equal(o.zustand, 'weg'); assert.equal(W.schritt(0.1, null)[0].typ, 'bruch');
  W.schritt(WELT.zurueck + 1, { x: 0, y: 0, z: 20 }, () => true); assert.equal(o.zustand, 'weg'); W.schritt(5, { x: 0, y: 0, z: 20 }, () => false); assert.equal(o.zustand, 'fest'); assert.equal(o.b.aus, false); assert.equal(o.leben, o.max);
});
test('Hieb trifft vorn, nicht hinten; Anlaufen wirft nur Leichtes um; Ballast mehr', () => {
  const W = welt(), H = { x: 0, y: 0, z: 0, r: 0.4 };
  assert.equal(W.hieb(0, 0, 0, Math.PI, 2.5, 5).length, 0); assert.equal(W.hieb(0, 0, 0, 0, 2.5, 5).length, 1); W.neu();
  H.z = -1; assert.equal(W.lauf(H, 0, -3), 0); assert.equal(W.lauf(H, 0, -8), W.liste[0].masse <= WELT.loest.lauf ? 1 : 0); W.neu(); assert.equal(W.lauf(H, 0, -10, 5), 1);
});
test('höchstens max Dinge sind zugleich lose', () => { const W = new Weltdinge(Array.from({ length: 12 }, (_, i) => kasten(i * 3, 0, 1, 1, 1))); W.max = 5; for (const o of W.liste) W.treffe(o, 1, 'schuss', { x: 1, y: 0, z: 0 }); assert.equal(W.lose.length, 5); assert.equal(W.liste.filter((o) => !o.b.aus).length, 7); });
test('auf der echten Karte gibt es viele Dinge, und ein gelöstes hält keinen Schuss mehr auf', () => {
  const K = planeBrooklyn().kaesten, W = new Weltdinge(K), R = new Raum(K); assert.ok(W.liste.length > 40, String(W.liste.length));
  const o = W.liste.find((q) => q.b.was === 'briefkasten'), n = () => { const t = R.strahl(o.x, 4, o.z, 0, -1, 0, 5); return t && t.kasten; }; assert.equal(n(), o.b); W.treffe(o, o.max * 0.5, 'hieb', { x: 1, y: 0, z: 0 }); assert.notEqual(n(), o.b);
});
test('ein Stapel zerfällt in seine Einzelteile, Fremdes darüber bleibt in der Karte', async () => {
  const { einzelteile } = await import('../quelle/weltdingebild.js'), THREE = await import('three'), { mergeGeometries } = await import('three/addons/utils/BufferGeometryUtils.js');
  const g = mergeGeometries([[0, 0.5, 0], [1.02, 0.5, 0], [0.5, 1.5, 0], [3, 4, 0]].map((o) => new THREE.BoxGeometry(1, 1, 1).translate(...o))), T = [{ n: { geometry: g }, alt: [...g.index.array], wo: Array.from({ length: g.index.count / 3 }, (_, i) => i * 3) }];
  const L = einzelteile(T, 7, (b) => b[1] > 2.5); assert.equal(L.length, 3); assert.equal(T[0].wo.length, 36); assert.equal(T[0].alt.length, 108); assert.equal(einzelteile(T, 2).length, 2);
});
test('Physik: der feste Körper geht weg und kommt wieder, das lose Ding fällt', async () => {
  const J = await ladeJolt(() => import('jolt-physics/wasm-compat')), P = new Physik(J), b = kasten(0, 0, 1, 1, 1); P.welt([b]); P.festWeg(b); P.festWeg(b);
  const k = P.frei({ x: 0.5, y: 0.5, z: 0.5 }, { x: 0, y: 2, z: 0 }, { x: 0, y: 0, z: 0, w: 1 }, 20); let s = 0; k.beiSchaden = (w) => { s += w; };
  for (let i = 0; i < 120; i++) P.schritt(1 / 60); assert.ok(k.y < 0.6, String(k.y)); P.stoss(1, 0, 0, 5, 8, 10); assert.ok(s > 0); for (let i = 0; i < 60; i++) P.schritt(1 / 60); assert.ok(Math.hypot(k.x, k.z) > 0.5);
  P.dingWeg(k); assert.equal(P.dinge.length, 0); P.festDazu(b); P.welt([b]); P.ende();
});
