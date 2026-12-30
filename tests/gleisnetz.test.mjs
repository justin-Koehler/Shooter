import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { netz, pruefe, SCHRITT } from '../quelle/gleisnetz.js';

const ende = (x, z, w, y = 0) => ({ x, z, y, w, art: 'prellbock' });
const gleis = (id, von, nach, mehr) => ({ id, von: [von, '+'], nach: [nach, '-'], system: 'gueter', art: 'anschluss', ...mehr });

test('Viertelkreis: Länge, Punkte alle 0,5 m, Richtung', () => {
  const N = netz({ knoten: { a: ende(0, 0, 0), b: ende(100, 100, 90) }, gleise: [gleis('G-1', 'a', 'b')] });
  const g = N.gleise.get('G-1');
  assert.ok(Math.abs(g.laenge - 50 * Math.PI) < 0.2);
  assert.ok(Math.abs(g.radius - 100) < 2);
  assert.ok(Math.abs(g.punkte[1].s - SCHRITT) < 1e-9);
  assert.ok(Math.abs(g.punkte.at(-1).x - 100) < 1e-6 && Math.abs(g.punkte.at(-1).w - 90) < 0.01);
  assert.deepEqual(pruefe(N).fehler, []);
});

test('Rampe läuft weich, Kreuzung auf gleicher Höhe und offenes Ende werden gemeldet', () => {
  const rampe = netz({ knoten: { a: ende(0, 0, 0), b: { x: 150, z: 0, y: -2, w: 0 }, c: ende(300, 0, 0, -4) }, gleise: [gleis('G-1', 'a', 'b'), gleis('G-2', 'b', 'c')] });
  assert.ok(Math.abs(rampe.gleise.get('G-1').punkte.at(-1).y + 2) < 1e-6);
  assert.ok(rampe.gleise.get('G-1').steigung < 2.1);
  assert.deepEqual(pruefe(rampe).fehler, []);
  const kreuz = { knoten: { a: ende(0, 0, 0), b: ende(100, 0, 0), c: ende(50, -50, 90), d: { x: 50, z: 50, y: 0, w: 90 } }, gleise: [gleis('G-1', 'a', 'b'), gleis('G-2', 'c', 'd')] };
  const text = pruefe(netz(kreuz)).fehler.join('\n');
  assert.match(text, /G-1 × G-2/);
  assert.match(text, /endet ohne Prellbock/);
  assert.match(text, /nicht mit dem Netz verbunden/);
});

test('zu enger Bogen wird gemeldet, mit ausnahme nur als Hinweis', () => {
  const eng = (mehr) => pruefe(netz({ knoten: { a: ende(0, 0, 0), b: ende(50, 50, 90) }, gleise: [gleis('G-1', 'a', 'b', mehr)] }));
  assert.match(eng().fehler.join(), /Radius/);
  assert.deepEqual(eng({ ausnahme: 'Kai' }).fehler, []);
  assert.match(eng({ ausnahme: 'Kai' }).hinweise.join(), /Radius/);
});

const PLAN = new URL('../quelle/gleisplan.json', import.meta.url);
test('der Gleisplan der Stadt besteht die Prüfung', { skip: !fs.existsSync(PLAN) && 'noch kein Plan in main' }, () => {
  assert.deepEqual(pruefe(netz(JSON.parse(fs.readFileSync(PLAN)))).fehler, []);
});
