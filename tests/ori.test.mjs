import test from 'node:test';
import assert from 'node:assert/strict';
import { ORI, Magazin, Falten, Klingen, Flieger, Drache, kranichZiel, faltbar, faltZiele, streift, Sen } from '../quelle/ori.js';
import { TRIO } from '../quelle/heldenkonfig.js';
const G = (x = 0, z = 0, a = {}) => ({ leben: 100, gier: 0, k: { x, y: 0, z }, a: { r: 0.4, h: 1.8, ...a } });

test('Ori steht mit Justins Werten in der Heldenwahl', () => { assert.equal(TRIO.ori.leben, 225); assert.equal(TRIO.ori.rolle, 'Damage'); assert.ok(TRIO.ori.spielbar); });
test('Magazin: 18 Klingen, 4 je Sekunde, 1,25 s Nachladen', () => {
  const m = new Magazin(); let n = 0; for (let i = 0; i < 120; i++) n += m.schritt(1 / 60, { feuer: true }).filter((x) => x === 'schuss').length;
  assert.ok(n >= 8 && n <= 9, n); m.zahl = 1; m.uhr = 0; assert.deepEqual(m.schritt(1 / 60, { feuer: true }), ['schuss', 'laden']);
  let t = 0; while (!m.schritt(1 / 60, {}).includes('geladen')) t += 1 / 60; assert.ok(Math.abs(t - 1.25) < 0.05); assert.equal(m.zahl, 18);
  m.zahl = 10; m.lade(); m.dazu(20); assert.equal(m.zahl, 18); assert.equal(m.laedt, 0);
});
test('Goldene Falten: ein Treffer markiert, die Marke bleibt, mehr Falten zeigen verlorenes Leben', () => {
  const f = new Falten(), g = { ...G(), max: 100 }; assert.equal(f.stand(g), 0); f.treffer(g); assert.ok(f.hat(g)); assert.equal(f.stand(g), 1); g.leben = 45; assert.equal(f.stand(g), 2); g.leben = 20; assert.equal(f.stand(g), 3);
  for (let i = 0; i < 1200; i++) f.schritt([g]); assert.ok(f.hat(g)); f.schritt([]); assert.equal(f.hat(g), false); f.treffer(g); g.leben = 0; f.schritt([g]); assert.equal(f.hat(g), false);
});
test('Falten: Kleine und Große, Bosse nie', () => {
  const b = { ...G(0, 0, { schwer: true }), leben: 900, max: 900 }; assert.ok(faltbar({ ...G(), max: 100 }) && faltbar(b)); for (const x of [{ boss: true }, { art: 'koloss' }, { art: 'goliath' }, { friedlich: true }, { leben: 0 }]) assert.equal(faltbar({ ...b, ...x }), false);
});
test('Fold nimmt alle markierten Gegner in Reichweite, auch hinter ihm, keinen anderen', () => {
  const o = { x: 0, y: 1, z: 0 }, f = new Falten(), a = G(0, -8), b = G(9, -8), h = G(0, 6), ohne = G(1, -8), fern = G(0, -ORI.falten.weit - 3), alle = [a, b, h, ohne, fern], ja = () => true; assert.deepEqual(faltZiele(o, alle, f, ja), { ziele: [], warum: 'marke' });
  f.treffer(fern); assert.equal(faltZiele(o, alle, f, ja).warum, 'weit'); for (const g of [a, b, h]) f.treffer(g); assert.deepEqual(faltZiele(o, alle, f, ja), { ziele: [a, b, h], warum: null }); assert.equal(faltZiele(o, alle, f, () => false).ziele.length, 0);
  const chef = { ...G(0, -5), boss: true }, k = new Falten(); k.treffer(chef); assert.deepEqual(faltZiele(o, [chef], k, ja), { ziele: [], warum: 'boss' });
});
test('Rückenwind: ein gefalteter Gegner macht den Papierflieger sofort bereit', () => { const f = new Flieger(); f.starte(); f.lande(); assert.equal(f.starte(), false); assert.equal(f.bereit(), true); assert.ok(f.starte()); });
test('Unfold: alle Klingen zurück, je Ziel höchstens fünf Treffer, 5 s Abklingzeit', () => {
  const K = new Klingen(), g = G(), p = { x: 0, y: 1, z: -5 }, d = { x: 0, y: 0, z: -1 }; assert.equal(K.rufe(), 0); assert.equal(K.kuehl, 0);
  for (let i = 0; i < 8; i++) K.steckt(K.wirf(p, d), p); assert.equal(K.rufe(), 8); assert.equal(K.liste.filter((k) => K.darf(k, g)).length, 5); assert.equal(K.darf(K.liste[0], g), false);
  K.wirf(p, d); assert.equal(K.rufe(), 0); K.schritt(5.01); assert.equal(K.rufe(), 1); assert.ok(K.darf(K.liste.at(-1), g));
});
test('Steckende Klingen wandern mit dem Roboter und verschwinden irgendwann', () => {
  const K = new Klingen(), g = G(), k = K.wirf({ x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: -1 }); K.steckt(k, { x: 0, y: 1, z: 0.4 }, g); g.k.x = 3; K.schritt(0.1); assert.ok(Math.abs(k.x - 3) < 1e-9);
  g.gier = Math.PI / 2; K.schritt(0.1); assert.ok(Math.abs(k.x - 3.4) < 1e-6 && Math.abs(k.z) < 1e-6); K.schritt(20); assert.equal(K.liste.length, 0);
});
test('Kombi: im Flug gefaltet fliegt er sofort weiter, abgeschossen reißt die Kette', () => {
  const f = new Flieger(); f.starte(); assert.equal(f.starte(), false); f.schritt(1); assert.equal(f.bereit(), true); assert.equal(f.bereit(), false); assert.ok(f.starte()); assert.equal(f.rest, ORI.flug.dauer); f.bereit(); f.lande(); assert.equal(f.kuehl, 0);
  f.starte(); f.bereit(); f.getroffen(ORI.flug.haelt - 1); assert.equal(f.kaputt, false); f.getroffen(1); assert.ok(f.kaputt); f.stuerze(); assert.equal(f.kuehl, ORI.flug.abklingen); assert.equal(f.bereit(), false); assert.equal(f.starte(), false); f.schritt(ORI.flug.abklingen); assert.ok(f.starte()); assert.equal(f.wucht, 0);
});
test('Papierflieger: 2,5 s, danach 9 s Pause', () => { const f = new Flieger(); assert.ok(f.starte()); assert.equal(f.schritt(2.4), false); assert.equal(f.schritt(0.2), true); f.lande(); assert.equal(f.starte(), false); f.schritt(8.9); assert.equal(f.starte(), false); f.schritt(0.2); assert.ok(f.starte()); });
test('Kraniche nehmen den nächsten freien Gegner, den sie sehen', () => { const a = G(0, -5), b = G(0, -20), p = { x: 0, y: 2, z: 0 }; assert.equal(kranichZiel(p, [b, a], () => true), a); assert.equal(kranichZiel(p, [a, b], () => true, new Set([a])), b); assert.equal(kranichZiel(p, [a], () => false), null); });
test('Senbazuru: 6 s, Schaden je Sekunde und Grenze je Ziel aus ORI.drache', () => {
  const D = new Drache(), g = G(0, 0); assert.equal(D.starte({ x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: -1 }), false); D.lade(ORI.ladung); assert.ok(D.bereit && D.starte({ x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: -1 }));
  assert.equal(D.biss(g, 0.5), 0); for (let t = 0; t < ORI.drache.vorlauf - 0.01; t += 0.1) assert.equal(D.schritt(0.1, { x: 0, y: 1, z: -30 }, 0.7), false); assert.deepEqual([D.rest, D.p.z, D.an], [ORI.drache.dauer, 0, true]);   // beim Falten steht seine Uhr, er kämpft danach die vollen sechs Sekunden
  assert.ok(Math.abs(D.biss(g, 0.5) - ORI.drache.dps / 2) < 1e-9); let s = ORI.drache.dps / 2; for (let i = 0; i < 30; i++) s += D.biss(g, 0.5); assert.equal(s, ORI.drache.jeZiel); assert.equal(D.biss(G(30, 30), 1), 0);
  let t = 0; for (; t < 2; t += 1 / 60) D.schritt(1 / 60, { x: 0, y: 1, z: -90 }, 1); const q = D.punkt(18), l = Math.hypot(D.p.x - q.x, D.p.y - q.y, D.p.z - q.z); assert.ok(l > 12 && l <= 18.1, l); assert.ok(D.p.z < -25); while (!D.schritt(1 / 60, { x: 0, y: 1, z: -90 }, 1)) t += 1 / 60; assert.ok(Math.abs(t - 6) < 0.05);
});
test('streift', () => { const a = { x: 0, y: 1, z: -5 }, b = { x: 0, y: 1, z: 5 }; assert.ok(streift(a, b, { x: 0.3, y: 0, z: 0 }, 0.5, 1.8) >= 0); assert.equal(streift(a, b, { x: 1, y: 0, z: 0 }, 0.5, 1.8), -1); assert.equal(streift(a, b, { x: 0, y: 3, z: 0 }, 0.5, 1.8), -1); });

test('Sen greift nur an, wer nahe ist, pickt einmal zu und kommt zurück', () => {
  const S = new Sen(), o = { x: 0, y: 1.6, z: 0 }, g = { leben: 100, a: { r: 0.4, h: 1.8 }, k: { x: 0, y: 0, z: -20 } }, T = []; const lauf = (s, frei = true, sieht = () => true) => { for (let t = 0; t < s; t += 1 / 60) { const q = S.schritt(1 / 60, o, [g], sieht, frei); if (q) T.push(q); } };
  lauf(3); assert.ok(S.da); g.k.z = -5; lauf(2, false); assert.ok(S.da); lauf(2, true, () => false); assert.ok(S.da); lauf(0.8); assert.deepEqual(T, [g]); lauf(0.5); assert.ok(S.da); assert.ok(Math.hypot(S.p.x - o.x, S.p.z - o.z) < 0.01); lauf(ORI.sen.pause + 0.6); assert.equal(T.length, 2);
});
