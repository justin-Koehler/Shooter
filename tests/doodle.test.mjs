// Doodle: Schaden, Zeiten und das Zusammenspiel mit Chalks Zeichnungen (ohne Grafik)
import test from 'node:test'; import assert from 'node:assert/strict';
import { Doodle, DOODLE } from '../quelle/doodle.js';
const g = (x, z, o = {}) => ({ k: { x, y: 0, z }, a: { r: 0.4, h: 1.8 }, leben: 500, ...o });
const welt = (o = {}) => ({ gegner: [], held: { x: 0, z: 0 }, bauten: [], bewege: (k, x, z) => { k.x += x; k.z += z; }, boden: () => 0, fertig: () => true, ...o });
const lauf = (d, w, sek, bis) => { const E = []; for (let t = 0; t < sek && !d.weg; t += 1 / 60) { for (const e of d.schritt(1 / 60, w)) { E.push(e); w.je && w.je(e); if (e.typ === bis) return E; } } return E; };
const neu = () => { const d = new Doodle({ x: 0, y: 0, z: 0, gier: 0 }); lauf(d, welt(), 3, 'da'); return d; };
test('Werte aus dem Heldenblatt', () => { assert.deepEqual([DOODLE.leben, DOODLE.dauer, DOODLE.schlag.schaden, DOODLE.stampf.schaden, DOODLE.hoehe], [1800, 14, 140, 100, 5]); });
test('bleibt 14 Sekunden und verschwindet dann', () => { const d = neu(); let n = 0; while (!d.weg && n < 2000) { d.schritt(1 / 60, welt()); n++; } assert.ok(Math.abs(n / 60 - 14 - DOODLE.abgang) < 0.1, n / 60); });
test('läuft zum Gegner und schlägt ihn', () => { const d = neu(), z = g(0, -12), E = lauf(d, welt({ gegner: [z] }), 6, 'schlag'); assert.equal(E.at(-1).typ, 'schlag'); assert.deepEqual(E.at(-1).getroffen, [z]); });
test('stampft, wenn mehrere nah stehen', () => { const E = lauf(neu(), welt({ gegner: [g(0, -3), g(2, -2), g(-2, -2)] }), 6, 'stampf'); assert.equal(E.at(-1).typ, 'stampf'); });
test('Ziel per Q geht vor dem nächsten Gegner', () => { const d = neu(), nah = g(3, 0), fern = g(0, -15); d.auftrag(fern); d.schritt(1 / 60, welt({ gegner: [nah, fern] })); assert.equal(d.ziel, fern); fern.leben = 0; d.schritt(1 / 60, welt({ gegner: [nah, fern] })); assert.equal(d.ziel, nah); });
test('frisst eine Mauer und bekommt Panzerung, die zuerst abgeht', () => { const d = neu(), b = { art: 'linie', x: 0, y: 0, z: -4 }, w = welt({ bauten: [b] }), E = lauf(d, w, 4, 'gefressen'); assert.equal(E.at(-1).b, b); assert.equal(d.panzer, 450); d.nimmSchaden(500); assert.equal(d.panzer, 0); assert.equal(d.leben, 1750); });
test('springt vom Trampolin auf den Gegner', () => { const d = neu(), z = g(0, -16), w = welt({ gegner: [z], bauten: [{ art: 'dreieck', x: 1, y: 0, z: -2 }] }), E = lauf(d, w, 5, 'stampf'); assert.ok(E.some((e) => e.typ === 'brett')); assert.ok(E.at(-1).sprung); assert.ok(Math.hypot(d.x - z.k.x, d.z - z.k.z) < 2.5); });
test('schlägt einen Stern zum Gegner', () => { const d = neu(), z = g(0, -14), b = { art: 'stern', x: 1, y: 0, z: -2 }, E = lauf(d, welt({ gegner: [z], bauten: [b] }), 5, 'schwung'); assert.equal(E.at(-1).b, b); assert.equal(E.at(-1).g, z); });
test('folgt Chalk, wenn niemand da ist', () => { const d = neu(); lauf(d, welt({ held: { x: 20, z: 0 } }), 5); assert.ok(Math.hypot(d.x - 20, d.z) < DOODLE.folge + 0.2); });
test('Geschosse treffen den Körper, zu viel Schaden beendet ihn', () => { const d = neu(); assert.ok(d.trifft({ x: 0.5, y: 2.5, z: 0 })); assert.ok(!d.trifft({ x: 3, y: 2, z: 0 })); d.nimmSchaden(1900); assert.equal(d.phase, 'ende'); });
