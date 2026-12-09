import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zufall } from '../quelle/zufall.js';
import { welle, Wellen } from '../quelle/wellen.js';
import { Held } from '../quelle/held.js';

const summe = (w) => w.laeufer + w.spaeher + w.brecher + w.koloss;

test('Wellen werden größer und bunter; jede fünfte bringt einen Koloss', () => {
  assert.deepEqual(welle(1), { laeufer: 6, spaeher: 0, brecher: 0, krabbler: 20, koloss: 0 });
  assert.ok(welle(2).spaeher > 0);
  assert.ok(welle(3).brecher > 0);
  for (let n = 1; n < 30; n++) {
    assert.equal(welle(n).koloss > 0, n % 5 === 0, 'Welle ' + n);
    if (n % 5 !== 0 && (n + 1) % 5 !== 0) assert.ok(summe(welle(n + 1)) >= summe(welle(n)), 'Welle ' + n);
    assert.ok(summe(welle(n)) <= 44, 'zu viele große Roboter in Welle ' + n);
  }
});

test('eine Welle: Pause, dann kommen alle Roboter nach und nach, nie mehr als erlaubt zugleich', () => {
  const w = new Wellen(zufall(1), { gleichzeitig: 6, schwarm: 30 });
  let gross = 0, schwarm = 0, gesetzt = 0, krabbler = 0, max = 0, start = -1, t = 0, fertig = null;
  for (; t < 400 && fertig === null; t += 0.1) {
    const a = w.schritt(0.1, gross + schwarm, schwarm);
    if (a.neu) start = t;
    for (const art of a.setze) { if (art === 'krabbler') { schwarm++; krabbler++; } else gross++; gesetzt++; }
    max = Math.max(max, gross);
    if (t % 1 < 0.1 && gross > 0) gross--;            // der Held erledigt einen großen pro Sekunde
    if (t % 0.5 < 0.1) schwarm = Math.max(0, schwarm - 3);   // und Krabbler schnell
    if (a.geschafft) fertig = a.geschafft;
  }
  assert.ok(start >= 2, 'Pause vor der ersten Welle: ' + start);
  assert.equal(fertig, 1);
  assert.equal(gesetzt - krabbler, summe(welle(1)));
  assert.equal(krabbler, welle(1).krabbler);
  assert.ok(max <= 6);
  // danach wieder Pause, dann Welle 2
  let neu = null;
  for (let s = 0; s < 20 && !neu; s += 0.1) { const a = w.schritt(0.1, 0); assert.equal(a.setze.length, neu ? a.setze.length : 0); if (a.neu) neu = a.neu; }
  assert.equal(neu, 2);
});

test('der Held: Schaden, Tod, Erholung nach Ruhe, Heilen', () => {
  const h = new Held();
  h.schaden(30);
  assert.equal(h.leben, 70);
  for (let t = 0; t < 4; t += 0.1) h.schritt(0.1);
  assert.equal(h.leben, 70, 'erholt sich nicht sofort');
  for (let t = 0; t < 10; t += 0.1) h.schritt(0.1);
  assert.equal(h.leben, 100);
  h.schaden(60); h.heile(25);
  assert.equal(h.leben, 65);
  h.heile(500);
  assert.equal(h.leben, 100);
  h.schaden(250);
  assert.ok(!h.tot && h.leben === 1, 'aus vollem Leben tötet kein Treffer (Bibel: Nachsicht)');
  h.schaden(250);
  assert.ok(h.tot);
  assert.equal(h.leben, 0);
  h.schritt(20); h.heile(50);
  assert.equal(h.leben, 0, 'wer besiegt ist, erholt sich nicht');
  h.neu();
  assert.ok(!h.tot && h.leben === 100);
});
