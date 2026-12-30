import test from 'node:test';
import assert from 'node:assert/strict';
import { Radbremse, ORI, Magazin, Falten, Klingen, Flieger, Drache, kranichZiel, trifftPanzer, streift } from '../quelle/ori.js';
import { TRIO } from '../quelle/heldenkonfig.js';
const G = (x = 0, z = 0, a = {}) => ({ leben: 100, gier: 0, k: { x, y: 0, z }, a: { r: 0.4, h: 1.8, ...a } });

test('Ori steht mit Justins Werten in der Heldenwahl', () => { assert.equal(TRIO.ori.leben, 225); assert.equal(TRIO.ori.rolle, 'Damage'); assert.ok(TRIO.ori.spielbar); });
test('Magazin: 18 Klingen, 4 je Sekunde, 1,25 s Nachladen', () => {
  const m = new Magazin(); let n = 0; for (let i = 0; i < 120; i++) n += m.schritt(1 / 60, { feuer: true }).filter((x) => x === 'schuss').length;
  assert.ok(n >= 8 && n <= 9, n); m.zahl = 1; m.uhr = 0; assert.deepEqual(m.schritt(1 / 60, { feuer: true }), ['schuss', 'laden']);
  let t = 0; while (!m.schritt(1 / 60, {}).includes('geladen')) t += 1 / 60; assert.ok(Math.abs(t - 1.25) < 0.05); assert.equal(m.zahl, 18);
  m.zahl = 10; m.lade(); m.dazu(20); assert.equal(m.zahl, 18); assert.equal(m.laedt, 0);
});
test('Faltlinien: drei Treffer markieren vier Sekunden', () => {
  const f = new Falten(), g = G(); assert.equal(f.treffer(g), false); f.treffer(g); assert.equal(f.gefaltet(g), false); assert.equal(f.treffer(g), true); assert.ok(f.gefaltet(g));
  f.schritt(3.9); assert.ok(f.gefaltet(g)); f.schritt(0.2); assert.equal(f.stand(g), 0);
  f.treffer(g); f.schritt(6.1); assert.equal(f.stand(g), 0); for (let i = 0; i < 3; i++) f.treffer(g); assert.ok(f.verbrauche(g)); assert.equal(f.verbrauche(g), false);
});
test('Unfold: alle Klingen zurück, je Ziel höchstens fünf Treffer, 5 s Abklingzeit', () => {
  const K = new Klingen(), g = G(), p = { x: 0, y: 1, z: -5 }, d = { x: 0, y: 0, z: -1 }; assert.equal(K.rufe(), 0); assert.equal(K.kuehl, 0);
  for (let i = 0; i < 8; i++) K.steckt(K.wirf(p, d), p); assert.equal(K.rufe(), 8); assert.equal(K.liste.filter((k) => K.darf(k, g)).length, 5); assert.equal(K.darf(K.liste[0], g), false);
  K.wirf(p, d); assert.equal(K.rufe(), 0); K.schritt(5.01); assert.equal(K.rufe(), 1); assert.ok(K.darf(K.liste.at(-1), g));
});
test('Steckende Klingen wandern mit dem Roboter und verschwinden irgendwann', () => {
  const K = new Klingen(), g = G(), k = K.wirf({ x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: -1 }); K.steckt(k, { x: 0, y: 1, z: 0.4 }, g); g.k.x = 3; K.schritt(0.1); assert.ok(Math.abs(k.x - 3) < 1e-9);
  g.gier = Math.PI / 2; K.schritt(0.1); assert.ok(Math.abs(k.x - 3.4) < 1e-6 && Math.abs(k.z) < 1e-6); K.schritt(20); assert.equal(K.liste.length, 0);
});
test('Papierflieger: 2,5 s, danach 9 s Pause', () => { const f = new Flieger(); assert.ok(f.starte()); assert.equal(f.schritt(2.4), false); assert.equal(f.schritt(0.2), true); f.lande(); assert.equal(f.starte(), false); f.schritt(8.9); assert.equal(f.starte(), false); f.schritt(0.2); assert.ok(f.starte()); });
test('Kraniche nehmen zuerst gefaltete Ziele', () => { const f = new Falten(), a = G(0, -5), b = G(0, -20); const p = { x: 0, y: 2, z: 0 }; assert.equal(kranichZiel(p, [a, b], f, () => true), a); for (let i = 0; i < 3; i++) f.treffer(b); assert.equal(kranichZiel(p, [a, b], f, () => true), b); assert.equal(kranichZiel(p, [a], f, () => false), null); });
test('Schildkröte fängt Schüsse von vorn, nicht von hinten und nicht daneben', () => {
  const t = { x: 0, y: 0, z: 0, gier: 0 }, s = { x: 0, y: 1, z: -1, vx: 0, vy: 0, vz: 60 }; assert.ok(trifftPanzer(t, s, 1 / 60)); assert.ok(!trifftPanzer(t, { ...s, x: 3 }, 1 / 60)); assert.ok(!trifftPanzer(t, { ...s, y: 4 }, 1 / 60)); assert.ok(!trifftPanzer(t, { ...s, z: 0.5, vz: -60 }, 1 / 60)); assert.ok(!trifftPanzer(t, { ...s, z: -9 }, 1 / 60));
});
test('Senbazuru: 6 s, 110 je Sekunde, höchstens 550 je Ziel', () => {
  const D = new Drache(), g = G(0, 0); assert.equal(D.starte({ x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: -1 }), false); D.lade(ORI.ladung); assert.ok(D.bereit && D.starte({ x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: -1 }));
  assert.ok(Math.abs(D.biss(g, 0.5) - 55) < 1e-9); let s = 55; for (let i = 0; i < 30; i++) s += D.biss(g, 0.5); assert.equal(s, 550); assert.equal(D.biss(G(30, 30), 1), 0);
  let t = 0; for (; t < 2; t += 1 / 60) D.schritt(1 / 60, { x: 0, y: 1, z: -90 }, 1); const q = D.punkt(18), l = Math.hypot(D.p.x - q.x, D.p.y - q.y, D.p.z - q.z); assert.ok(l > 12 && l <= 18.1, l); assert.ok(D.p.z < -25); while (!D.schritt(1 / 60, { x: 0, y: 1, z: -90 }, 1)) t += 1 / 60; assert.ok(Math.abs(t - 6) < 0.05);
});
test('streift', () => { const a = { x: 0, y: 1, z: -5 }, b = { x: 0, y: 1, z: 5 }; assert.ok(streift(a, b, { x: 0.3, y: 0, z: 0 }, 0.5, 1.8) >= 0); assert.equal(streift(a, b, { x: 1, y: 0, z: 0 }, 0.5, 1.8), -1); assert.equal(streift(a, b, { x: 0, y: 3, z: 0 }, 0.5, 1.8), -1); });

test('Mausrad: ein langes Wischen auf dem Trackpad schaltet die Form nur langsam weiter', () => {
  const b = new Radbremse(); let n = 0; for (let i = 0; i < 60; i++) if (b.schritt(1 / 60, true)) n++;
  assert.equal(n, 2); for (let i = 0; i < 60; i++) assert.equal(b.schritt(1 / 60, false), false); assert.equal(b.schritt(1 / 60, true), true);
});
