import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zufall } from '../quelle/zufall.js';
import { Wetter } from '../quelle/wetter.js';

function lauf(w, sek, dt = 0.05, je) {
  for (let t = 0; t < sek; t += dt) { w.schritt(dt); if (je) je(t); }
}

test('fängt trocken an, der erste Regen kommt nach 40 bis 120 Sekunden', () => {
  const w = new Wetter(zufall(1));
  assert.equal(w.regen, 0);
  let erster = -1;
  lauf(w, 200, 0.05, (t) => { if (erster < 0 && w.regen > 0) erster = t; });
  assert.ok(erster >= 40 && erster <= 120, 'erster Regen bei ' + erster);
});

test('Regen setzt weich ein und hört weich auf', () => {
  const w = new Wetter(zufall(2));
  let vor = 0, sprung = 0, max = 0;
  lauf(w, 900, 0.05, () => { sprung = Math.max(sprung, Math.abs(w.regen - vor)); vor = w.regen; max = Math.max(max, w.regen); });
  assert.ok(sprung < 0.01, 'größter Sprung ' + sprung);
  assert.ok(max >= 0.6, 'stärkster Regen ' + max);
});

test('es regnet manchmal: zwischen 15 und 45 Prozent der Zeit', () => {
  const w = new Wetter(zufall(3));
  let nass = 0, n = 0;
  lauf(w, 3600, 0.1, () => { n++; if (w.regen > 0.05) nass++; });
  const anteil = nass / n;
  assert.ok(anteil > 0.15 && anteil < 0.45, 'Anteil ' + anteil);
});

test('die Straße wird im Regen nass und trocknet danach langsam', () => {
  const w = new Wetter(zufall(4));
  w.erzwinge('regen');
  lauf(w, 40);
  assert.ok(w.regen > 0.5);
  assert.ok(w.nass > 0.9, 'nass ' + w.nass);
  w.erzwinge('trocken');
  lauf(w, 30);
  assert.ok(w.regen < 0.01);
  assert.ok(w.nass > 0.3, 'nach 30 s noch nass: ' + w.nass);
  lauf(w, 90);   // die Trockenzeit dauert mindestens 130 s, es regnet also noch nicht wieder
  assert.ok(w.nass < 0.1, 'nach 120 s fast trocken: ' + w.nass);
});

test('gleicher Startwert, gleiches Wetter; große Zeitschritte schaden nicht', () => {
  const a = new Wetter(zufall(5)), b = new Wetter(zufall(5));
  lauf(a, 500, 0.05); lauf(b, 500, 0.05);
  assert.equal(a.regen, b.regen);
  const c = new Wetter(zufall(6));
  lauf(c, 2000, 5);
  assert.ok(c.regen >= 0 && c.regen <= 1 && c.nass >= 0 && c.nass <= 1);
});
