import test from 'node:test';
import assert from 'node:assert/strict';
import { erkenne, abtasten, ZEICHEN_NAMEN } from '../quelle/chalkzeichen.js';
import { krakel, zufall } from './krakel.mjs';
import { CHALK, Scribbler, Nass, Leinwand, Ladungen, absprung, wandDrehung, inWand } from '../quelle/chalk.js';
import { TRIO } from '../quelle/heldenkonfig.js';

const quote = (stress, n = 300) => Object.fromEntries(ZEICHEN_NAMEN.map((z) => { const r = zufall(z.length * 977 + n); let ja = 0; for (let i = 0; i < n; i++) if (erkenne(krakel(z, r, stress)).name === z) ja++; return [z, ja / n]; }));
test('Zeichen: ordentlich gemalt immer erkannt', () => { for (const [z, q] of Object.entries(quote(0.5))) assert.ok(q >= 0.99, z + ' ' + q); });
test('Zeichen: sehr hastig gemalt noch zu neun Zehnteln', () => { for (const [z, q] of Object.entries(quote(1))) assert.ok(q >= 0.9, z + ' ' + q); });
test('Zeichen: Klick und Winzstrich sind nichts', () => { assert.equal(erkenne([{ x: 0, y: 0 }]).name, null); assert.equal(erkenne([{ x: 0, y: 0 }, { x: 9, y: 4 }]).name, null); assert.equal(erkenne([]).name, null); assert.equal(erkenne(null).name, null); });
test('Zeichen: offener Kreis zählt, Richtung und Größe sind egal', () => { for (const g of [25, 400]) for (const s of [1, -1]) assert.equal(erkenne(Array.from({ length: 20 }, (_, i) => ({ x: Math.cos(s * i * 0.27) * g, y: Math.sin(s * i * 0.27) * g }))).name, 'kreis'); });
test('Zeichen: Lage der Linie', () => { const w = (x, y) => erkenne([{ x: 0, y: 0 }, { x, y }]).winkel; assert.ok(Math.abs(w(200, 0)) < 1e-6); assert.ok(Math.abs(Math.abs(w(0, 200)) - Math.PI / 2) < 1e-6); });
test('Zeichen: Abtasten ohne Weg bleibt endlich', () => { assert.equal(abtasten([{ x: 1, y: 1 }, { x: 1, y: 1 }]).length, 32); });
test('Wand: waagerecht gemalt steht sie quer, senkrecht gemalt längs', () => {
  for (const g of [0, 0.7, -2]) { const vor = [-Math.sin(g), -Math.cos(g)], d = wandDrehung(g, 0), e = wandDrehung(g, Math.PI / 2); assert.ok(Math.abs(Math.cos(d) * vor[0] + Math.sin(d) * vor[1]) < 1e-9); assert.ok(Math.abs(Math.abs(Math.cos(e) * vor[0] + Math.sin(e) * vor[1]) - 1) < 1e-9); }
  const b = { x: 0, z: 0, dreh: 0 }; assert.ok(inWand(b, { x: 1.8, z: 0.3 }, 0.36)); assert.ok(!inWand(b, { x: 0, z: 1 }, 0.36));
});
test('Scribbler: 6 Schuss je Sekunde aus dem Farbvorrat, kein Magazin', () => { const l = new Leinwand(), w = new Scribbler(l); let n = 0; for (let i = 0; i < 60; i++) n += w.schritt(1 / 60, { feuer: true }).filter((x) => x === 'schuss').length; assert.ok(n >= 6 && n <= 7, String(n)); assert.ok(Math.abs(l.farbe - (100 - n * CHALK.scribbler.farbe)) < 1e-6); });
test('Scribbler: ohne Farbe einmal leer, danach geht es von selbst weiter', () => { const l = new Leinwand(), w = new Scribbler(l), E = []; l.farbe = 4; for (let i = 0; i < 90; i++) { E.push(...w.schritt(1 / 60, { feuer: true })); l.schritt(1 / 60); } assert.deepEqual(E.slice(0, 3), ['schuss', 'schuss', 'leer']); assert.ok(l.farbe >= 0); assert.ok(E.length > 4 && E[3] === 'schuss'); assert.equal(E.filter((x) => x === 'leer').length, 1); });
test('Waffe und Zeichnungen teilen sich die Farbe', () => { const l = new Leinwand(), w = new Scribbler(l); l.farbe = 36; w.schritt(0.01, { feuer: true }); assert.equal(l.reicht('stern'), false); assert.equal(l.zeichne('stern', { x: 0, y: 0, z: 0 }), null); });
test('Wet Paint: vier Treffer markieren vier Sekunden, 15 % mehr', () => { const n = new Nass(), g = { leben: 100 }; for (let i = 0; i < 3; i++) assert.ok(!n.treffer(g)); assert.ok(!n.an(g)); assert.ok(n.treffer(g)); assert.ok(n.an(g)); assert.ok(Math.abs(n.schaden(g, 100) - 115) < 1e-9); n.schritt(3.9); assert.ok(n.an(g)); n.schritt(0.2); assert.ok(!n.an(g)); assert.ok(n.treffer(g, true)); g.leben = 0; assert.deepEqual(n.schritt(0.1), [g]); });
test('Farbe: Kosten, Pause, Nachfluss, nie über 100', () => { const l = new Leinwand(); assert.ok(l.zeichne('linie', { x: 0, y: 0, z: 0 })); assert.equal(l.farbe, 70); l.schritt(CHALK.farbe.ruhe); assert.equal(l.farbe, 70); l.schritt(1); assert.ok(Math.abs(l.farbe - 70 - CHALK.farbe.jeSek) < 1e-9); l.schritt(9); assert.equal(l.farbe, 100); l.farbe = 10; assert.equal(l.zeichne('stern', { x: 0, y: 0, z: 0 }), null); assert.equal(l.farbe, 10); });
test('Beliebig viele Zeichnungen, solange Farbe da ist', () => { const l = new Leinwand(), o = { x: 0, y: 0, z: 0 }, B = []; for (let i = 0; i < 12; i++) { l.farbe = 100; B.push(l.zeichne('dreieck', o)); } assert.equal(l.liste.length, 12); assert.ok(B.every((b) => !b.weg)); l.farbe = 5; assert.equal(l.zeichne('dreieck', o), null); });
test('Radierer gibt die Hälfte zurück', () => { const l = new Leinwand(), b = l.zeichne('kreis', { x: 0, y: 0, z: 0 }); assert.equal(l.radiere(b), 22.5); assert.equal(l.radiere(b), 0); assert.equal(l.liste.length, 0); });
test('Wand hält 450, Sprungbrett dreimal, alles läuft ab', () => { const l = new Leinwand(), o = { x: 0, y: 0, z: 0 }, w = l.zeichne('linie', o); l.treffe(w, 449); assert.ok(!w.weg); l.treffe(w, 1); assert.equal(w.weg, 'kaputt'); l.farbe = 100; const d = l.zeichne('dreieck', o); for (let i = 0; i < 3; i++) l.benutzt(d); assert.equal(d.weg, 'verbraucht'); l.farbe = 100; const s = l.zeichne('stern', o); l.schritt(15.1); assert.equal(s.weg, 'zeit'); });
test('Sprungbrett wirft 9 m hoch', () => { const v = absprung(9); assert.ok(Math.abs(v * v / 40 - 9) < 1e-9); });
test('Slide: zwei Ladungen, 6 s je Ladung', () => { const l = new Ladungen(2, 6); assert.ok(l.nimm() && l.nimm() && !l.nimm()); l.schritt(6.1); assert.equal(l.zahl, 1); l.schritt(6.1); assert.equal(l.zahl, 2); });
test('Chalk steht in der Heldenwahl', () => { assert.ok(TRIO.chalk.spielbar); assert.equal(TRIO.chalk.leben, 250); });
