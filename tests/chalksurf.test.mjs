// Chalks Paint Surf: Regeln ohne Grafik
import test from 'node:test'; import assert from 'node:assert/strict';
import { Surf, SURF, fahrtempo } from '../quelle/chalksurf.js'; import { Leinwand } from '../quelle/chalk.js';
const K = (o = {}) => ({ x: 0, y: 0, z: 0, boden: true, ...o }), frei = { wand: () => null, bemalt: false };
const lauf = (s, b, sek, e = {}, k = K(), um = frei) => { let w = 0; const W = []; for (let t = 0; t < sek && s.an; t += 1 / 60) { const r = s.schritt(1 / 60, { haelt: true, sprung: false, ziel: 0, nick: 0, ...e }, k, b, um); W.push(...r.was); if (s.an) w += Math.hypot(r.vx, r.vz) / 60; } return { w, W }; };
test('keine Ladungen, keine Abklingzeit: zehnmal hintereinander, solange Farbe da ist', () => { const b = new Leinwand(), s = new Surf(); for (let i = 0; i < 10; i++) { assert.ok(s.start(b, 0)); lauf(s, b, 1, { haelt: false }); assert.ok(!s.an); } b.farbe = 1; assert.equal(s.start(b, 0), false); });
test('antippen: ein Schub von gut sechs Metern', () => { const b = new Leinwand(), s = new Surf(); s.start(b, 0); const { w, W } = lauf(s, b, 1, { haelt: false }); assert.ok(w > 5.5 && w < 9, w); assert.deepEqual(W, ['ende']); });
test('gehalten: läuft auf Fahrtempo aus und endet mit der Farbe, auf eigener Farbe hält sie länger', () => { const z = (bemalt) => { const b = new Leinwand(), s = new Surf(); s.start(b, 0); let t = 0; while (s.an && t < 90) { s.schritt(1 / 60, { haelt: true, ziel: 0, nick: 0 }, K(), b, { ...frei, bemalt }); t += 1 / 60; if (t > 3 && s.an) assert.ok(Math.abs(s.v - fahrtempo()) < 0.01); } return t; }; const a = z(false), b = z(true); assert.ok(Math.abs(a - (100 - SURF.mindest) / SURF.kosten) < 0.2, a); assert.ok(b > a * 2.5, b); });
test('Wand: im Sprung fährt er an ihr entlang und stößt sich mit der Leertaste ab', () => {
  const b = new Leinwand(), s = new Surf(), um = { bemalt: false, wand: (x) => (x > 0.7 ? { t: 0.3, n: { x: -1, z: 0 } } : null) }, k = K({ boden: false }); s.start(b, -0.3);
  let r = s.schritt(1 / 60, { haelt: true, ziel: -0.3, nick: 0 }, k, b, um); assert.deepEqual(r.was, ['wand']); assert.ok(r.vy > 0 && r.vz < -15, r.vz);
  r = s.schritt(1 / 60, { haelt: true, sprung: true, ziel: 0, nick: 0 }, k, b, um); assert.deepEqual(r.was, ['abstoss']); assert.ok(r.vx < -5 && r.vy === SURF.wand.hoch); r = s.schritt(1 / 60, { haelt: true, ziel: 0, nick: 0 }, k, b, um); assert.equal(s.wand, null);
});
