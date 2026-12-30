import test from 'node:test';
import assert from 'node:assert';
import { Physik, ladeJolt } from '../quelle/physik.js';
import { Baelle, KOERBE, korbKaesten, imKorb } from '../quelle/baelle.js';

const J = await ladeJolt(() => import('jolt-physics/wasm-compat'));
// dropped from above: a thing sleeps until something wakes it
const fallen = (P, x, y, z) => { const b = P.ding('ball', x, 0, z); P.setze(b, x, y, z); return b; };
const lauf = (P, b, s) => { let korb = null, alt = b.y, hoch = 0; for (let i = 0; i < s * 60; i++) { P.schritt(1 / 60); korb = imKorb(b, alt) || korb; if (b.y > alt) hoch = Math.max(hoch, b.y); alt = b.y; } return { korb, hoch }; };

test('a ball bounces and comes to rest on the ground', () => {
  const P = new Physik(J); P.welt([]);
  const b = fallen(P, 0, 2, 0), r = lauf(P, b, 8);
  assert.ok(r.hoch > 0.6, `bounced only ${r.hoch}`);
  assert.ok(Math.abs(b.y - 0.13) < 0.05, `rests at ${b.y}`);
  P.ende();
});
test('a ball dropped over a hoop goes through and counts, beside it not', () => {
  for (const k of KOERBE) {
    const P = new Physik(J); P.welt(korbKaesten());
    assert.equal(lauf(P, fallen(P, k.x, k.y + 0.6, k.z), 1).korb, k);
    assert.equal(lauf(P, fallen(P, k.x + 0.8, k.y + 0.6, k.z), 1).korb, null);
    P.ende();
  }
});
test('melee and a shot move a ball, setze brings it back', () => {
  const P = new Physik(J); P.welt([]);
  const b = P.ding('ball', 0, 0, 0);
  P.stoss(-1, 0.5, 0, 3, 8); lauf(P, b, 0.5); assert.ok(b.x > 1, `after melee at ${b.x}`);
  P.setze(b, 0, 0.15, 0); lauf(P, b, 0.5); assert.ok(Math.abs(b.x) < 0.05);
  P.treffe(b, 14, 0, 0, -1, b.x, b.y, b.z); lauf(P, b, 0.3); assert.ok(b.z < -0.6, `after the shot at ${b.z}`);
  P.ende();
});
test('a sprinting hero kicks a ball ahead', () => {
  const P = new Physik(J); P.welt([]);
  const b = P.ding('ball', 0, 0, 0), bs = new Baelle({}); bs.liste = [b];
  for (let i = 0; i < 40; i++) { bs.tritt(1 / 60, P, { x: -2 + i * 8 / 60, y: 0, z: 0 }); P.schritt(1 / 60); }
  assert.ok(b.x > 3, `ball at ${b.x}`);
  P.ende();
});
