import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Ruhe, RUHE, hitzeStufe, HITZEFARBE, mass, markerOrt } from '../quelle/hudruhe.js';
import { platten, bossbild, BOSSBILD } from '../quelle/hudboss.js';
import { teileFuer, fuellungen } from '../quelle/hudinstrumente.js';
import { SYMBOL, WAFFENBILD } from '../quelle/hudzeichen.js';
import { TRIO } from '../quelle/heldenkonfig.js';
import { seiten } from '../quelle/anzeige.js';

const ruhig = { dt: 1, feind: 1e9, boss: false, dauernd: false, leben: 1, munition: 1, faehig: true, ulti: 0, ultiAktiv: false };
test('the HUD steps back after five quiet seconds and is back at once', () => {
  const r = new Ruhe(); let z;
  for (let i = 0; i < 4; i++) z = r.schritt(ruhig);
  assert.ok(!z.leben && !z.waffe && !z.faehig && !z.ulti);
  z = r.schritt(ruhig); assert.ok(z.leben && z.waffe && z.faehig && z.ulti);
  assert.ok(!r.schritt({ ...ruhig, feind: RUHE.nah - 1 }).leben, 'an enemy near');
  for (let i = 0; i < 9; i++) z = r.schritt(ruhig);
  r.regung(); assert.ok(!r.schritt(ruhig).waffe, 'a shot');
});
test('what still matters stays: missing life, a half empty magazine, a running ultimate, the setting', () => {
  const nach = (o) => { const r = new Ruhe(); let z; for (let i = 0; i < 20; i++) z = r.schritt({ ...ruhig, ...o }); return z; };
  assert.ok(!nach({ leben: 0.6 }).leben); assert.ok(!nach({ munition: 0.5 }).waffe); assert.ok(!nach({ ultiAktiv: true }).ulti); assert.ok(!nach({ boss: true }).leben);
  assert.ok(Object.values(nach({ dauernd: true })).every((w) => !w));
});
test('the mission folds after six seconds and opens for a new objective', () => {
  const r = new Ruhe(); let z; for (let i = 0; i < 7; i++) z = r.schritt({ ...ruhig, feind: 3 });
  assert.ok(z.mission); r.neuesZiel(); assert.ok(!r.schritt(ruhig).mission);
});
test('heat has five colours, white heat wins', () => {
  assert.deepEqual([0, 0.3, 0.7, 0.95].map((h) => hitzeStufe(h)), ['kalt', 'warm', 'heiss', 'voll']);
  assert.equal(hitzeStufe(0.1, false, true), 'voll'); assert.equal(hitzeStufe(0, true, true), 'weiss');
  assert.equal(new Set(Object.values(HITZEFARBE)).size, 5);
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
test('the boss bar has one plate per phase', () => {
  const p = platten(0.5, 0.1, [0.7, 0.32]);
  assert.equal(p.length, 3); assert.ok(Math.abs(p.reduce((s, q) => s + q.breite, 0) - 1) < 1e-9);
  assert.equal(p[0].voll, 0); assert.ok(Math.abs(p[1].voll - 0.18 / 0.38) < 1e-9 && p[1].nach > p[1].voll); assert.equal(p[2].voll, 1);
  assert.equal(platten(1, 0).length, 1); assert.equal(bossbild({ name: 'nobody' }), BOSSBILD.sonst);
});
test('the ultimate is a line with one part per cell, wheel or mech part', () => {
  assert.deepEqual(['funke', 'ballast', 'patch'].map(teileFuer), [6, 3, 3]);
  assert.deepEqual(fuellungen(3.5 / 6, 6), [1, 1, 1, 0.5, 0, 0]);
});
test('every ability of the trio has a sign, every hero a weapon drawing', () => {
  for (const h of Object.values(TRIO)) { assert.ok(WAFFENBILD[h.id] || h.waffenbild, h.id); for (const c of h.chips) assert.ok(SYMBOL[c.symbol] || /^<svg/.test(c.symbol), h.id + ' ' + c.symbol); }
  for (const g of ['medi', 'buddy', 'bumper', 'dome']) assert.ok(SYMBOL[g], g);
});
test('radio lines are cut between words, nothing is lost', () => {
  const t = 'The platform is moving down Fulton Avenue and it will not stop for anybody, so keep to the side streets and wait for my word.', s = seiten(t, 60);
  assert.ok(s.length > 1 && s.every((x) => x.length <= 60)); assert.equal(s.join(' '), t);
});
test('files the page asks for are there, three fonts only', () => {
  const css = fs.readFileSync('hud.css', 'utf8') + fs.readFileSync('stil.css', 'utf8') + fs.readFileSync('index.html', 'utf8');
  for (const m of css.matchAll(/url\(['"]?(schrift\/[^'")]+)/g)) assert.ok(fs.existsSync(m[1]), m[1]);
  assert.ok(fs.existsSync('zeichen/goliath-auftritt.webp'));
  assert.deepEqual([...new Set([...css.matchAll(/@font-face\s*\{[^}]*font-family:\s*['"]?([^'";]+)/g)].map((m) => m[1]))].sort(), ['Barlow Condensed', 'Inter', 'Rajdhani']);
});
test('the open world says what is going on: exploring clears the fight away, danger brings all of it back, a talk hides it', () => {
  const o = { dt: 0.5, feind: 1e9, leben: 1, munition: 0.4, faehig: true, ultiAktiv: false }, r = new Ruhe(); let z;
  for (let i = 0; i < 5; i++) z = r.schritt({ ...o, lage: 'erkunden' });
  assert.ok(z.leben && z.faehig && z.waffe && z.kreuz, 'half a magazine does not keep the corner open'); assert.equal(r.art, 'ruhig');
  assert.ok(!r.schritt({ ...o, lage: 'erkunden', leben: 0.5 }).leben, 'a wound stays in sight');
  z = r.schritt({ ...o, lage: 'gefahr' }); assert.ok(!z.leben && !z.faehig && !z.waffe && !z.kreuz); assert.equal(r.art, 'kampf');
  assert.ok(r.schritt({ ...o, lage: 'gespraech', leben: 0.5, dauernd: true }).leben); assert.equal(r.art, 'gespraech');
});
