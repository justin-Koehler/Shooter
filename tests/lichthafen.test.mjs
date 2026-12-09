import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LICHTHAFEN as L, block, ort, imViertel } from '../quelle/lichthafen.js';

test('der Kern hat 5 × 5 Blöcke, jeder gehört zu einem der sieben Viertel', () => {
  assert.equal(L.spalten, 5);
  assert.equal(L.reihen, 5);
  assert.equal(Object.keys(L.viertel).length, 7);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    const b = block(i, j);
    assert.ok(b, `Block ${i},${j} fehlt`);
    assert.ok(L.viertel[b.viertel], `Block ${i},${j}: unbekanntes Viertel ${b.viertel}`);
  }
  assert.equal(block(5, 0), null);
  assert.equal(block(-1, 0), null);
});

test('Avenues heißen 3 AV bis 8 AV, Straßen W 40 ST bis W 44 ST, darunter der Kai', () => {
  assert.deepEqual(L.avenues, ['3 AV', '4 AV', '5 AV', '6 AV', '7 AV', '8 AV']);
  assert.deepEqual(L.strassen, ['W 40 ST', 'W 41 ST', 'W 42 ST', 'W 43 ST', 'W 44 ST', 'Harbor Front']);
});

test('jeder Ort der Bibel steht genau einmal da, im richtigen Viertel, mit englischem Namen', () => {
  const soll = {
    lichter: ['platz', 'rathaus', 'glockenhof'],
    nordstadt: ['zentralstation', 'markthalle', 'funkhaus'],
    florian: ['klinikum', 'umspannwerk', 'wache9'],
    theater: ['sternentheater'],
    linden: ['lindenpark', 'praesidium'],
    muenz: ['boerse', 'muenzplatz', 'brask'],
    hafen: ['fischmarkt', 'fischhalle', 'werft', 'zollhof', 'containerhof', 'leuchtfeuer'],
  };
  const alle = L.orte.map((o) => o.key);
  assert.equal(new Set(alle).size, alle.length, 'doppelte Orte');
  for (const [v, keys] of Object.entries(soll)) for (const k of keys) {
    const o = ort(k);
    assert.ok(o, `Ort ${k} fehlt`);
    assert.ok(imViertel(o, v), `${k} liegt nicht im Viertel ${v}`);
    assert.match(o.name, /^[A-Za-z0-9 .'’-]+$/, `${k}: Name nicht englisch geschrieben: ${o.name}`);
  }
  assert.equal(ort('platz').name, 'Plaza of Lights');
  assert.equal(ort('wache9').name, 'Station 9');
});

test('Lage wie auf der Karte: Platz in der Mitte, Bahnhof im Norden, Park im Osten, Hafen im Süden', () => {
  const p = ort('platz');
  assert.deepEqual([p.i, p.j], [2, 2]);
  assert.equal(ort('zentralstation').j, 0);
  assert.ok(ort('lindenpark').i >= 3);
  assert.equal(ort('lindenpark').bloecke.length, 2, 'der Park mit See reicht über zwei Blöcke');
  for (const k of ['fischmarkt', 'werft', 'zollhof']) assert.equal(ort(k).j, 4, k);
  assert.ok(ort('klinikum').i === 0 && ort('umspannwerk').i === 0, 'Florianviertel liegt im Westen');
});

test('die Höhe der Häuser hängt am Viertel: Münzviertel hoch, Hafen und Florianviertel niedrig', () => {
  const h = (v) => L.viertel[v].hoehe;
  assert.ok(h('muenz')[1] > h('lichter')[1]);
  assert.ok(h('florian')[1] < h('nordstadt')[1]);
  assert.ok(h('hafen')[1] <= 16);
  for (const v of Object.values(L.viertel)) assert.ok(v.hoehe[0] < v.hoehe[1] && v.farbe && v.name);
});

test('Wahrzeichen und Linien: Brask-Turm überragt alles, Hochbahn, Leuchtfeuerweg, Fluss im Osten, Meer im Süden', () => {
  const turm = L.wahrzeichen.find((w) => w.key === 'brask');
  assert.ok(turm.hoehe > Math.max(...Object.values(L.viertel).map((v) => v.hoehe[1])));
  assert.ok(L.wahrzeichen.some((w) => w.key === 'sendemast'));
  assert.ok(L.wahrzeichen.some((w) => w.key === 'leuchtfeuer'));
  // Hochbahn mit Halt an der Zentralstation
  assert.ok(L.linien.hochbahn.punkte.length >= 2);
  assert.equal(L.linien.hochbahn.halt, 'zentralstation');
  // Leuchtfeuerweg: schräg, führt über den Platz und endet am Leuchtfeuer
  const w = L.linien.leuchtfeuerweg;
  const lf = ort('leuchtfeuer');
  const letzter = w[w.length - 1];
  assert.ok(Math.hypot(letzter[0] - lf.u, letzter[1] - lf.v) < 0.01);
  assert.ok(w.some(([u, v]) => u === 2.5 && v === 2.5), 'über die Mitte des Platzes');
  // Fluss östlich der 8 AV, Meer südlich des Kais
  assert.ok(L.wasser.fluss.u0 > 5);
  assert.ok(L.wasser.meer.v0 >= 5);
  assert.ok(L.wasser.bruecken.length >= 2);
});

test('der Tunnel Baulos 7 liegt unter der 4 AV', () => {
  assert.equal(L.linien.baulos7.avenue, '4 AV');
  assert.equal(L.avenues.indexOf(L.linien.baulos7.avenue), L.linien.baulos7.k);
});
