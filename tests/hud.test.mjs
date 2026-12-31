import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Ruhe, RUHE, mass, markerOrt } from '../quelle/hudruhe.js';
import { SYMBOL } from '../quelle/hudzeichen.js';
import { TRIO } from '../quelle/heldenkonfig.js';
import { seiten } from '../quelle/anzeige.js';

test('the crosshair steps back after five quiet seconds and is back at once', () => {
  const r = new Ruhe(), ruhig = { dt: 1, feind: 1e9 };
  for (let i = 0; i < 4; i++) assert.ok(!r.schritt(ruhig));
  assert.ok(r.schritt(ruhig));
  assert.ok(!r.schritt({ ...ruhig, feind: RUHE.nah - 1 }), 'an enemy near');
  for (let i = 0; i < 9; i++) r.schritt(ruhig);
  r.regung(); assert.ok(!r.schritt(ruhig), 'a shot');
  assert.ok(r.schritt({ ...ruhig, lage: 'gespraech' })); assert.equal(r.art, 'gespraech');
  assert.ok(!r.schritt({ ...ruhig, lage: 'gefahr' })); assert.equal(r.art, 'kampf');
});
test('one scale: 1 at 1920 × 1080, never unreadable, wide screens pull the groups in', () => {
  assert.deepEqual(mass(1920, 1080), { zoom: 1, seite: 0 });
  assert.equal(mass(3840, 2160).zoom, 2); assert.equal(mass(800, 450).zoom, 0.62); assert.ok(mass(2560, 1080).seite > 100);
});
test('the objective marker stays on the screen, also for a target behind', () => {
  assert.deepEqual(markerOrt(0, 0, false, 1000, 500, 40), { x: 500, y: 250, rand: false, winkel: 0 });
  for (const [x, y, h] of [[4, 0.2, false], [-3, -9, false], [0.2, 0.1, true], [0, 0, true]]) {
    const m = markerOrt(x, y, h, 1000, 500, 40); assert.ok(m.rand && m.x >= 39.9 && m.x <= 960.1 && m.y >= 39.9 && m.y <= 460.1, JSON.stringify(m));
  }
});
test('every ability of the trio has a sign', () => {
  for (const h of Object.values(TRIO)) { for (const c of h.chips) assert.ok(SYMBOL[c.symbol] || /^<svg/.test(c.symbol), h.id + ' ' + c.symbol); }
  for (const g of ['medi', 'buddy', 'bumper', 'dome']) assert.ok(SYMBOL[g], g);
});
test('radio lines are cut between words, nothing is lost', () => {
  const t = 'The platform is moving down Fulton Avenue and it will not stop for anybody, so keep to the side streets and wait for my word.', s = seiten(t, 60);
  assert.ok(s.length > 1 && s.every((x) => x.length <= 60)); assert.equal(s.join(' '), t);
});
test('files the page asks for are there, three fonts only', () => {
  const css = fs.readFileSync('hud.css', 'utf8') + fs.readFileSync('stil.css', 'utf8') + fs.readFileSync('index.html', 'utf8');
  for (const m of css.matchAll(/url\(['"]?(schrift\/[^'")]+)/g)) assert.ok(fs.existsSync(m[1]), m[1]);
  assert.deepEqual([...new Set([...css.matchAll(/@font-face\s*\{[^}]*font-family:\s*['"]?([^'";]+)/g)].map((m) => m[1]))].sort(), ['Barlow Condensed', 'Inter', 'Rajdhani']);
});
