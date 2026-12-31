// Was Ballasts Teile an den Armen zeigen (werte in ballastanzeige.js), ohne Bild.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Ballast, BALLAST } from '../quelle/ballast.js';
import { werte, plattenStufe, signal } from '../quelle/ballastanzeige.js';
const H = { panzer: 200, panzerMax: 200, leben: 450, max: 450 };

test('Ruhe: 0 km/h, volle Rüstung, Bremse bereit, Signal rot', () => { const w = werte(new Ballast(), H); assert.deepEqual([w.kmh, w.ruestung, w.bremse, signal(w)], [0, 1, 1, 0]); });
test('Tacho zeigt die wirkliche Geschwindigkeit, die rote Zone beginnt beim vollen Lauf', () => { const b = new Ballast(); b.vx = 10; assert.equal(werte(b, H).kmh, 36); const w = werte(b, H); assert.ok(w.schnellAb < w.wuchtAb && w.wuchtAb < BALLAST.lauf.max * 3.6); });
test('Rüstung hat vier Zustände', () => { assert.deepEqual([1, 0.6, 0.2, 0].map(plattenStufe), [0, 1, 2, 3]); assert.equal(werte(new Ballast(), { ...H, panzer: 50 }).ruestung, 0.25); });
test('Signal: rot, gelb, grün; kurz vor Schluss wieder gelb', () => { const b = new Ballast(); b.rad.einschlag = b.rad.traegheit = true; assert.equal(signal(werte(b, H)), 1); b.phase = 'bereit'; assert.equal(signal(werte(b, H)), 2); b.phase = 'aktiv'; b.ultiRest = 8; assert.equal(signal(werte(b, H)), 2); b.ultiRest = 1; assert.equal(signal(werte(b, H)), 1); });
test('Umbau: ohne Schwungräder, Bremse und Konstanten gilt der Rückfall, nichts wird NaN', () => { const w = werte({ tempo: 5, phase: 'sammeln', ultiLadung: 0.7 }, {}, {}); for (const k in w) assert.ok(typeof w[k] === 'boolean' || Number.isFinite(w[k]), k); assert.deepEqual([w.kmh, w.bremse, signal(w)], [18, 1, 1]); assert.equal(werte({}, undefined, {}).kmh, 0); });
