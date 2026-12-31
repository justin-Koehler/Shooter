import test from 'node:test';
import assert from 'node:assert/strict';
import { Raum, schraegerKasten } from '../quelle/kollision.js';
import { bohre, drin, hinaus } from '../quelle/chalkloch.js';
import { CHALK } from '../quelle/chalk.js';

const koerper = (x, z) => ({ x, y: 0, z, vy: 0, r: 0.36, h: 1.78, boden: true });
const lauf = (R, k, dx, dz, s = 3) => { for (let i = 0; i < s * 60; i++) R.bewege(k, dx * 5 / 60, dz * 5 / 60, 1 / 60); return k; };
test('Loch: durch eine Hauswand laufen und schießen, daneben nicht', () => {
  const R = new Raum([{ x0: 0, x1: 6, z0: -10, z1: 10, y0: 0, y1: 12 }]), L = bohre(R, { x: 0, y: 1.5, z: 0 }, { x: -1, y: 0, z: 0 });
  assert.ok(!L.zu); assert.ok(Math.abs(L.l - 6) < 0.3, String(L.l)); assert.equal(L.y0, 0);
  assert.ok(lauf(R, koerper(-3, 0), 1, 0).x < 0, 'ohne Loch steht die Wand'); R.loecher.push(L);
  assert.ok(lauf(R, koerper(-3, 0), 1, 0).x > 6.5); assert.ok(lauf(R, koerper(-3, 3), 1, 0).x < 0);
  assert.equal(R.strahl(-3, 1.5, 0, 1, 0, 0, 50), null); assert.ok(R.strahl(-3, 1.5, 3, 1, 0, 0, 50)); const s = R.strahl(-3, 1.5, 0, 0.8, 0, 0.6, 50); assert.ok(!s || s.t > 3);
  const k = koerper(3, 0); lauf(R, k, 0, 1, 1); assert.ok(Math.abs(k.x - 3) < 0.01 && k.z < 0.9 && drin(L, k), 'bleibt im Gang'); hinaus(L, k); R.loecher.length = 0; assert.ok(!drin(L, k)); const x = k.x; lauf(R, k, 0, 0, 0.2); assert.ok(Math.abs(k.x - x) < 0.05);
});
test('Loch: auch ein dickes Haus geht ganz durch, am Kartenrand bleibt es eine Nische', () => {
  const R = new Raum([{ x0: 0, x1: 40, z0: -10, z1: 10, y0: 0, y1: 12 }]), L = bohre(R, { x: 0, y: 1.5, z: 0 }, { x: -1, y: 0, z: 0 }); assert.ok(!L.zu && Math.abs(L.l - 40) < 0.3, String(L.l)); R.loecher.push(L); assert.ok(lauf(R, koerper(-3, 0), 1, 0, 10).x > 40.5);
  const Q = new Raum([{ x0: 0, x1: 2, z0: -10, z1: 10, y0: 0, y1: 12 }]), N = bohre(Q, { x: 0, y: 1.5, z: 0 }, { x: -1, y: 0, z: 0 }, null, { x0: -20, x1: 2.5, z0: -20, z1: 20 }); assert.ok(N.zu); assert.equal(N.l, CHALK.radierer.nische); Q.loecher.push(N); assert.ok(lauf(Q, koerper(-3, 0), 1, 0).x < N.l);
});
test('Loch: auch durch einen schrägen Kasten', () => {
  const b = schraegerKasten(0, 0, 8, 1.8, 0.6, 0, 3), R = new Raum([b]), n = { x: -Math.sin(0.6), y: 0, z: Math.cos(0.6) }, p = { x: n.x * 0.9, y: 1.4, z: n.z * 0.9 }, L = bohre(R, p, n); assert.ok(!L.zu); R.loecher.push(L); const k = koerper(n.x * 3, n.z * 3); lauf(R, k, -n.x, -n.z, 1.5); assert.ok(k.x * n.x + k.z * n.z < -1.5); assert.equal(R.strahl(n.x * 3, 1.4, n.z * 3, -n.x, 0, -n.z, 20), null);
});
test('Loch in etwas Niedrigem ist nur so hoch wie es selbst', () => { const r = new Raum([{ x0: 2, x1: 4, z0: -4, z1: 4, y0: 0, y1: 1.4 }]); const L = bohre(r, { x: 2, y: 0.8, z: 0 }, { x: -1, y: 0, z: 0 }); assert.ok(L.hoch > 1.2 && L.hoch < 1.6, String(L.hoch)); });
test('Loch: ein Sprung im Gang endet an der Decke und wirft niemanden zur Seite, bei jeder Bildrate', () => {
  for (const hz of [30, 60, 90, 144]) for (const ab of [-0.6, 0.2, 1, 3, 5.6]) for (const schraeg of [0, 0.4]) {
    const R = new Raum([{ x0: 0, x1: 6, z0: -10, z1: 10, y0: 0, y1: 12 }]); R.loecher.push(bohre(R, { x: 0, y: 1.5, z: 0 }, { x: -1, y: 0, z: 0 })); const k = koerper(ab, 0); k.vy = 7.6;
    for (let i = 0; i < 2 * hz; i++) { R.bewege(k, 5 / hz, schraeg * 5 / hz, 1 / hz); if (k.x < 6) assert.ok(Math.abs(k.z) < 0.95 && k.y < 1.2, `${hz} Hz ab ${ab}: ${k.x} ${k.y} ${k.z}`); if (k.boden && k.x < 5) k.vy = 7.6; } assert.ok(k.x > 6.3, `${hz} Hz ab ${ab}: ${k.x}`);
  }
});
test('Loch: ein zugebauter Winkel dahinter zählt nicht als andere Seite', () => {
  const w = [{ x0: 0, x1: 2, z0: -10, z1: 10 }, { x0: 3.6, x1: 5, z0: -10, z1: 10 }, { x0: 2, x1: 3.6, z0: -10, z1: -1 }, { x0: 2, x1: 3.6, z0: 1, z1: 10 }].map((b) => ({ ...b, y0: 0, y1: 12 })), p = { x: 0, y: 1.5, z: 0 }, n = { x: -1, y: 0, z: 0 };
  const L = bohre(new Raum(w), p, n); assert.ok(!L.zu && L.l > 4.8, String(L.l)); w[1].x1 = 400; assert.ok(bohre(new Raum(w), p, n).zu);
});
test('Loch: auch eine dünne Trennwand schließt einen Raum ab', () => {
  const kasten = (d) => [{ x0: 0, x1: 2, z0: -10, z1: 10 }, { x0: 4.63 - d, x1: 4.63, z0: -10, z1: 10 }, { x0: 2, x1: 4.63, z0: -1.6 - d, z1: -1.6 }, { x0: 2, x1: 4.63, z0: 1.6, z1: 1.6 + d }].map((b) => ({ ...b, y0: 0, y1: 12 })), p = { x: 0, y: 1.5, z: 0 }, n = { x: -1, y: 0, z: 0 };
  for (const d of [0.1, 0.12, 0.2]) { const w = kasten(d), L = bohre(new Raum(w), p, n); assert.ok(L.zu || L.l > 4.5, d + ' ' + L.l); w.length = 1; assert.ok(!bohre(new Raum(w), p, n).zu); }
});
test('Loch führt nie durch eine Randmauer der Karte', () => {
  const rand = { x0: 1.2, x1: 2.2, z0: -10, z1: 10, y0: 0, y1: 12, rand: true }, R = new Raum([{ x0: 0, x1: 1.4, z0: -10, z1: 10, y0: 0, y1: 12 }, rand]), p = { x: 0, y: 1.5, z: 0 }, n = { x: -1, y: 0, z: 0 };
  assert.ok(bohre(R, p, n).zu); R.raus(rand); assert.ok(!bohre(R, p, n).zu);
});
test('Loch: hoch oben gezielt beginnt der Gang trotzdem am Boden', () => {
  const R = new Raum([{ x0: 0, x1: 2, z0: -10, z1: 10, y0: 0, y1: 12 }]), L = bohre(R, { x: 0, y: 9, z: 0 }, { x: -1, y: 0, z: 0 }); assert.equal(L.y0, 0); assert.ok(!L.zu);
});
test('Loch: liegt die andere Seite höher, führt der Gang hinauf und wieder hinab', () => {
  for (const art of ['Hang', 'Terrasse']) {
    const w = [{ x0: 0, x1: 2, z0: -10, z1: 10, y0: 0, y1: 12 }]; if (art === 'Terrasse') w.push({ x0: 2, x1: 400, z0: -10, z1: 10, y0: 0, y1: 1.5 });
    const R = new Raum(w); if (art === 'Hang') R.gelaende = (x) => (x > 1 ? 1.5 : 0);
    const L = bohre(R, { x: 0, y: 1, z: 0 }, { x: -1, y: 0, z: 0 }); assert.ok(!L.zu && Math.abs(L.y2 - 1.5) < 0.01, art + ' ' + L.y2); R.loecher.push(L);
    const k = lauf(R, koerper(-3, 0), 1, 0, 1.6); assert.ok(k.x > 3 && Math.abs(k.y - 1.5) < 0.05, `${art} hinauf ${k.x} ${k.y}`);
    lauf(R, k, -1, 0, 2); assert.ok(k.x < -1 && k.y < 0.05, `${art} hinab ${k.x} ${k.y}`);
  }
});
