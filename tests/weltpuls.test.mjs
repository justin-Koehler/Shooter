import test from 'node:test'; import assert from 'node:assert/strict';
import { Weltpuls, naehe, pause, spur, SPUR } from '../quelle/weltpuls.js';
test('near the core the pulse comes sooner and stronger', () => { assert.ok(naehe(280, -296) === 1); assert.ok(naehe(-300, 300) < 0.05); assert.ok(pause(1) < pause(0) / 3); });
test('one pulse reaches the player once, shows for about two seconds and ends', () => {
  const p = new Weltpuls(() => 0.5); p.warte = 0.01; let t = 0, da = 0, an = 0; for (; t < 12; t += 1 / 60) { if (p.schritt(1 / 60, 0, 0, true)) da++; if (p.hier > 0.2 * p.stark) an += 1 / 60; }
  assert.equal(da, 1); assert.ok(an > 1.4 && an < 2.4, an); assert.equal(p.r, -1); assert.ok(p.warte > 60);
});
test('no pulse in a mission, and a running one stops', () => { const p = new Weltpuls(); p.warte = 0.01; assert.equal(p.schritt(1, 0, 0, false), false); assert.equal(p.r, -1); p.los(); p.schritt(0.1, 0, 0, false); assert.equal(p.hier, 0); assert.equal(p.r, -1); assert.equal(spur(10, 20), 0); assert.equal(spur(SPUR + 30, 20), 0); });
