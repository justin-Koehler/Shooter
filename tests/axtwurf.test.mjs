import test from 'node:test';
import assert from 'node:assert/strict';
import { Axtwurf } from '../quelle/axtwurf.js';
import { Flaschen } from '../quelle/flasche.js';
import { Blaster } from '../quelle/blaster.js';
import { FUNKE, Brenner } from '../quelle/funke.js';

const frei = { strahl: () => null }, hand = { x: 0, y: 1.4, z: 0 }, vorn = { x: 0, y: 0, z: -1 };
const robot = (z, leben = 100) => ({ k: { x: 0.1, y: 0, z }, a: { r: 0.4, h: 1.8 }, leben });
const flug = (w, raum, gegner, fl, s = 3) => { const aus = []; for (let t = 0; t < s && w.unterwegs; t += 1 / 60) { const e = w.schritt(1 / 60, raum, gegner, fl, hand); if (e) aus.push(e); } return aus; };

test('Axtwurf: trifft den ersten lebenden Roboter und kommt immer zurück', () => {
  const w = new Axtwurf(), tot = robot(-4, 0), nah = robot(-8), fern = robot(-12);
  w.wirf(hand, vorn, {}); const e = flug(w, frei, [fern, tot, nah], null);
  assert.deepEqual(e.map((x) => x.typ), ['robot', 'da']); assert.equal(e[0].g, nah); assert.ok(!w.unterwegs);
});

test('Axtwurf: ohne Treffer dreht sie nach der Reichweite um, eine Wand hält sie auf', () => {
  const w = new Axtwurf(); w.wirf(hand, vorn, {}); assert.deepEqual(flug(w, frei, [], null).map((x) => x.typ), ['da']);
  const wand = { strahl: (x, y, z, dx, dy, dz, max) => { const t = z + 5; return t >= 0 && t <= max ? { t } : null; } };
  w.wirf(hand, vorn, {}); assert.deepEqual(flug(w, wand, [robot(-8)], null).map((x) => x.typ), ['wand', 'da']);
});

test('Axtwurf: die Druckflasche im Weg wird getroffen, bei jeder Bildrate', () => {
  for (const dt of [1 / 144, 1 / 60, 1 / 20]) {
    const w = new Axtwurf(), F = new Flaschen(), f = F.wirf({ x: 0, y: 1.1, z: -9 }, vorn, { wurf: 0, hoch: 0, schwere: 0 });
    w.wirf(hand, vorn, {}); let e = null; for (let t = 0; t < 2 && !e; t += dt) e = w.schritt(dt, frei, [robot(-11)], F, hand);
    assert.equal(e.typ, 'flasche'); assert.equal(e.f, f);
  }
  const b = new Brenner(); assert.equal(b.hieb(0, 'wurf').schaden, Math.round(FUNKE.hieb.schaden * FUNKE.hieb.arten.wurf.mal));
});

test('Nachladen abbrechen: erst wenn das neue Magazin sitzt', () => {
  const b = new Blaster({ magazin: 36, takt: 0.1, ladezeit: 1.4 }); b.magazin = 3; b.lade();
  b.schritt(0.9, false, false); assert.ok(!b.abbrechen() && b.laedt); b.schritt(0.15, false, false);
  assert.ok(b.abbrechen()); assert.equal(b.magazin, 36); assert.ok(!b.laedt);
});
