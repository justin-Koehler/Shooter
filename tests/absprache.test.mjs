import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zufall } from '../quelle/zufall.js';
import { Raum } from '../quelle/kollision.js';
import { Schlacht } from '../quelle/gegner.js';
import { BEFEHLE } from '../quelle/absprache.js';

const held = (x = 0, z = 0) => ({ x, y: 0, z, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true, dx: 0, dz: -1 });
const neu = (saat = 3, w = []) => new Schlacht(new Raum(w), zufall(saat));
const da = (s, art, x, z) => { const g = s.setze(art, x, z); g.zustand = 'jagt'; g.k.y = 0; g.gier = Math.atan2(x, z); return g; };
function lauf(s, sp, sek, je, dt = 1 / 30) { const L = []; for (let t = 0; t < sek; t += dt) { const e = s.schritt(dt, sp, null); L.push(...e); if (je && je(t, e) === false) break; } return L; }
const befehl = (e) => e.find((x) => x.typ === 'ruft' && x.befehl);
const mitte = (L) => { let s = 0, n = 0; for (const a of L) for (const b of L) if (a !== b) { s += Math.hypot(a.k.x - b.k.x, a.k.z - b.k.z); n++; } return s / n; };

test('the Commander reads you: close in = spread out, sit still = flank, white heat = fall back', () => {
  let s = neu(), sp = { ...held(), vx: 5 }; da(s, 'commander', 0, -24); da(s, 'trooper', 1, -7); da(s, 'trooper', -1, -7);
  assert.equal(befehl(lauf(s, sp, 6)).befehl, 'verteilen');
  s = neu(); da(s, 'commander', 0, -24); da(s, 'trooper', 1, -18); da(s, 'trooper', -1, -18);
  assert.equal(befehl(lauf(s, held(), 7)).befehl, 'umgehen');
  s = neu(); s.heldGlut = true; da(s, 'commander', 0, -24); const t = da(s, 'trooper', 1, -14); da(s, 'trooper', -1, -14);
  const e = lauf(s, sp, 12); assert.equal(befehl(e).befehl, 'zurueck'); assert.ok(Math.hypot(t.k.x, t.k.z) > 16, 'the squad backs off');
});
test('spread out: the Troopers really take more room', () => {
  const sum = [0, 0];
  for (let saat = 1; saat <= 12; saat++) [0, 1].forEach((mit) => { const s = neu(saat); s.schwer = { ...s.schwer, geist: 0 };   // from HERO on they spread out by themselves
    const L = [-1, 0, 1].map((x) => da(s, 'trooper', x, -14)); for (const g of L) { g.gewarnt = g.still = true; if (mit) g.befehl = { art: 'verteilen', t: 99 }; } lauf(s, { ...held(), vx: 5 }, 6); sum[mit] += mitte(L) / 12; });
  assert.ok(sum[1] > sum[0] * 1.15, sum.join());
});
test('without a Commander nobody gives orders, and his death cancels the running one', () => {
  let s = neu(); da(s, 'trooper', 1, -14); da(s, 'trooper', -1, -14); assert.ok(!befehl(lauf(s, held(), 15)));
  s = neu(); const c = da(s, 'commander', 0, -22), t = da(s, 'trooper', 2, -16); da(s, 'trooper', -2, -16);
  lauf(s, held(), 20, () => !t.befehl); assert.ok(t.befehl); s.treffe(c, 9999, false, false, 1); lauf(s, held(), 0.5);
  assert.ok(!t.befehl && t.verwirrt > 0);
});
test('one sees you, the others near him know', () => {
  const s = neu(3, [{ x0: 2, x1: 30, z0: -11, z1: -10, y0: 0, y1: 6 }]); const a = da(s, 'trooper', -1, -18), b = da(s, 'trooper', 8, -20);
  a.still = b.still = true; b.fest = a.fest = true; lauf(s, held(), 1.5); assert.ok(a.sieht && !b.sieht); assert.ok(b.gewarnt);
});
test('surprise: caught unaware it stands there for a moment and does not shoot; a warned one is not surprised', () => {
  const s = neu(), g = da(s, 'trooper', 0, -9); g.feuerUhr = 0; const e = lauf(s, held(), 0.6);
  assert.equal(g.az, 'staunt'); assert.ok(!e.some((x) => x.typ === 'anlegen'));
  const s2 = neu(), h = da(s2, 'trooper', 0, -9); h.gewarnt = true; lauf(s2, held(), 0.6); assert.notEqual(h.az, 'staunt');
});
test('fear: two comrades fall, the last Trooper runs and holds its fire, then comes back; robots and Hollow know no fear', () => {
  const s = neu(5), sp = held(), g = da(s, 'trooper', 0, -14); g.gewarnt = true; const a = da(s, 'trooper', 3, -14), b = da(s, 'trooper', -3, -14), c = da(s, 'trooper', 2, -16), h = da(s, 'hound', 0, -20), d = da(s, 'crawler', 6, -20);
  lauf(s, sp, 0.3); for (const o of [a, b, c]) s.treffe(o, 9999, false, false, 1);
  let floh = false, schoss = false; lauf(s, sp, 12, (t, e) => { if (g.furcht > 0) { floh = true; if (e.some((x) => x.typ === 'anlegen' && x.g === g)) schoss = true; } });
  assert.ok(floh, 'never ran'); assert.ok(!schoss); assert.ok(!(g.furcht > 0), 'calms down'); assert.ok(!(h.angst > 0) && !(d.angst > 0));
});
test('a living Commander steadies them', () => {
  const f = (mit) => { const s = neu(5), g = da(s, 'trooper', 0, -14), a = da(s, 'trooper', 3, -14); if (mit) da(s, 'commander', 0, -22); lauf(s, held(), 0.2); s.treffe(a, 9999, false, false, 1); lauf(s, held(), 0.1); return g.angst; };
  assert.ok(f(true) < f(false) * 0.6);
});
test('several Bulwarks stand side by side, not in one spot', () => {
  const s = neu(4); const A = [0, 1, 2].map((i) => da(s, 'bulwark', i - 1, -14)); for (const x of [-2, 2]) { const t = da(s, 'trooper', x, -18); t.fest = true; } for (const b of A) b.still = true;
  lauf(s, { ...held(), vx: 5 }, 8); const x = A.map((b) => b.k.x).sort((p, q) => p - q); assert.ok(x[2] - x[0] > 2.4, x.join());
});
test('every order has words', () => { for (const t of Object.values(BEFEHLE)) assert.ok(t.length > 5); });
