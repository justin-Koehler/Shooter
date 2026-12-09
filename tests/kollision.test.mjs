import test from 'node:test';
import assert from 'node:assert/strict';
import { Raum } from '../quelle/kollision.js';

const koerper = (x = 0, z = 0) => ({ x, y: 0, z, vy: 0, r: 0.35, h: 1.8, boden: true });
const wand = { x0: 5, x1: 6, z0: -10, z1: 10, y0: 0, y1: 10 };

test('läuft nicht durch eine Wand, auch im Sprint', () => {
  const R = new Raum([wand]), k = koerper();
  for (let n = 0; n < 60; n++) R.bewege(k, 9 * 0.05, 0, 0.05);
  assert.ok(k.x <= 5 - 0.35 + 1e-6, `x = ${k.x}`);
  assert.ok(k.x > 4.5);
});

test('ein riesiger Zeitschritt (Tab war im Hintergrund) tunnelt nicht', () => {
  const R = new Raum([wand]), k = koerper();
  R.bewege(k, 45, 0, 5);
  assert.ok(k.x <= 5 - 0.35 + 1e-6, `x = ${k.x}`);
  assert.ok(k.y >= 0);
});

test('steigt auf den Gehweg (0,16 m)', () => {
  const R = new Raum([{ x0: 2, x1: 20, z0: -5, z1: 5, y0: 0, y1: 0.16 }]), k = koerper();
  for (let n = 0; n < 40; n++) R.bewege(k, 0.2, 0, 0.05);
  assert.ok(k.x > 6);
  assert.ok(Math.abs(k.y - 0.16) < 1e-6, `y = ${k.y}`);
  assert.equal(k.boden, true);
});

test('bleibt an einer 1 m hohen Kante hängen', () => {
  const R = new Raum([{ x0: 2, x1: 20, z0: -5, z1: 5, y0: 0, y1: 1 }]), k = koerper();
  for (let n = 0; n < 40; n++) R.bewege(k, 0.2, 0, 0.05);
  assert.ok(k.x <= 2 - 0.35 + 1e-6);
  assert.equal(k.y, 0);
});

test('landet nach einem Sprung auf einem 0,9 m hohen Kasten (Motorhaube)', () => {
  const R = new Raum([{ x0: 1.2, x1: 6, z0: -2, z1: 2, y0: 0, y1: 0.9 }]), k = koerper();
  k.vy = 6.5; k.boden = false;
  for (let n = 0; n < 60; n++) R.bewege(k, 0.1, 0, 0.02);
  assert.ok(k.x > 2);
  assert.ok(Math.abs(k.y - 0.9) < 1e-6, `y = ${k.y}`);
});

test('fällt nie unter den Boden und bleibt in der Grenze', () => {
  const R = new Raum([]), k = koerper();
  k.y = 30; k.boden = false;
  for (let n = 0; n < 200; n++) R.bewege(k, 1, 0, 0.05, null, { x0: -50, x1: 50, z0: -50, z1: 50 });
  assert.equal(k.y, 0);
  assert.ok(k.x <= 50);
});

test('bewegliche Kästen (Autos) schieben den Körper weg', () => {
  const R = new Raum([]), k = koerper(0, 0);
  R.bewege(k, 0, 0, 0.02, [{ x0: -1, x1: 0.2, z0: -1, z1: 1, y0: 0, y1: 1.4 }]);
  assert.ok(k.x >= 0.2 + 0.35 - 1e-6, `x = ${k.x}`);
});

test('Strahl trifft den nächsten Kasten und sonst nichts', () => {
  const a = { x0: 10, x1: 12, z0: -1, z1: 1, y0: 0, y1: 3 }, b = { x0: 30, x1: 32, z0: -1, z1: 1, y0: 0, y1: 3 };
  const R = new Raum([b, a]);
  const t = R.strahl(0, 1.5, 0, 1, 0, 0, 100);
  assert.equal(t.kasten, a);
  assert.ok(Math.abs(t.t - 10) < 1e-6);
  assert.equal(R.strahl(0, 1.5, 0, -1, 0, 0, 100), null);
  assert.equal(R.strahl(0, 5, 0, 1, 0, 0, 100), null, 'fliegt über die Kästen hinweg');
  assert.equal(R.strahl(0, 1.5, 0, 1, 0, 0, 8), null, 'Reichweite zu kurz');
  const schraeg = R.strahl(0, 1.5, -40, 0.6, 0, 0.8, 100);
  assert.equal(schraeg.kasten, b);
  const e = { x0: 3, x1: 4, z0: -1, z1: 1, y0: 0, y1: 2 };
  assert.equal(R.strahl(0, 1.5, 0, 1, 0, 0, 100, [e]).kasten, e);
});

test('freie Sicht zwischen zwei Punkten', () => {
  const R = new Raum([wand]);
  assert.equal(R.sicht(0, 1.5, 0, 20, 1.5, 0), false);
  assert.equal(R.sicht(0, 1.5, 0, 4, 1.5, 3), true);
});

// --- schräge Kästen (gedrehte Häuser in Lichthafen) ---
import { schraegerKasten, normaleAn } from '../quelle/kollision.js';

test('schräger Kasten: Hülle umschließt ihn, Mitte und Maße stimmen', () => {
  const b = schraegerKasten(10, 0, 8, 4, Math.PI / 4, 0, 12);
  const h = (8 + 4) / 2 * Math.SQRT1_2;
  assert.ok(Math.abs(b.x0 - (10 - h)) < 1e-9 && Math.abs(b.x1 - (10 + h)) < 1e-9);
  assert.ok(Math.abs(b.z0 + h) < 1e-9 && Math.abs(b.z1 - h) < 1e-9);
  assert.equal(b.y1, 12);
});

test('man läuft nicht durch eine schräge Wand, rutscht aber an ihr entlang', () => {
  // 45° gedrehte Wand, 40 m lang, 1 m dick, Mitte bei (6, 0)
  const R = new Raum([schraegerKasten(6, 0, 40, 1, Math.PI / 4, 0, 10)]), k = koerper(0, 0);
  for (let n = 0; n < 30; n++) R.bewege(k, 9 * 0.05, 0, 0.05);   // 13,5 m: noch vor dem Wandende
  // Abstand zur Wandmitte-Linie (Richtung (1,1)/√2, Normale (1,-1)/√2) bleibt ≥ halbe Dicke + Radius
  const d = Math.abs(((k.x - 6) - k.z) * Math.SQRT1_2);
  assert.ok(d >= 0.5 + 0.35 - 1e-6, 'd = ' + d);
  assert.ok(k.z > 1, 'gleitet entlang der Wand (z = ' + k.z + ')');
});

test('in der Ecke der Hülle, aber außerhalb des schrägen Kastens: frei', () => {
  const b = schraegerKasten(0, 0, 10, 2, Math.PI / 4, 0, 10);
  const R = new Raum([b]), k = koerper(b.x1 - 0.6, b.z0 + 0.6);   // leere Ecke der achsparallelen Hülle
  const x = k.x, z = k.z;
  R.bewege(k, 0, 0, 0.05);
  assert.ok(Math.abs(k.x - x) < 1e-9 && Math.abs(k.z - z) < 1e-9, 'wurde geschoben, obwohl frei');
});

test('auf einen schrägen flachen Kasten kann man steigen (Bordstein)', () => {
  const R = new Raum([schraegerKasten(2, 0, 4, 4, 0.5, 0, 0.3)]), k = koerper(0, 0);
  for (let n = 0; n < 20; n++) R.bewege(k, 3 * 0.05, 0, 0.05);
  assert.ok(Math.abs(k.y - 0.3) < 1e-6, 'y = ' + k.y);
});

test('Strahl trifft einen schrägen Kasten an der richtigen Stelle, die Hülle allein zählt nicht', () => {
  const b = schraegerKasten(10, 0, 10, 2, Math.PI / 4, 0, 10);
  const R = new Raum([b]);
  // Waagrecht von links auf die Mitte: trifft die Fläche bei x = 10 - 1/sin45 = 10 - √2
  const t = R.strahl(0, 1, 0, 1, 0, 0, 50);
  assert.ok(t && Math.abs(t.t - (10 - Math.SQRT2)) < 1e-6, JSON.stringify(t && t.t));
  // in der leeren Ecke der Hülle: freie Sicht
  assert.ok(13.8 > b.x0 && 14.1 < b.x1 && -3.9 > b.z0);
  assert.equal(R.sicht(13.8, 1, -3.9, 14.1, 1, -3.6), true);
  // Normale zeigt schräg nach außen
  const n = normaleAn(b, { x: 10 - Math.SQRT2, y: 1, z: 0 });
  assert.ok(Math.abs(n.x + Math.SQRT1_2) < 1e-6 && Math.abs(n.z - Math.SQRT1_2) < 1e-6 || Math.abs(n.x + Math.SQRT1_2) < 1e-6 && Math.abs(n.z + Math.SQRT1_2) < 1e-6, JSON.stringify(n));
  // achsparallele Kästen: Normale wie bisher
  assert.deepEqual(normaleAn({ x0: 0, x1: 2, y0: 0, y1: 2, z0: 0, z1: 2 }, { x: 1, y: 2, z: 1 }), { x: 0, y: 1, z: 0 });
});
