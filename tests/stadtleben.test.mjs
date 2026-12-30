// Prüft Umfang (doku/stadtleben.md, Abschnitt 12) und Regeln der Stadtleben-Daten für Brooklyn.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ORTE, MARKEN, VERPACKUNGEN, PLAKATE, VERANSTALTUNGEN, GRAFFITI, ZEITUNGEN, COMICS, HELIOS_PRAESENZ, HELIOS_SPUREN } from '../quelle/stadtleben_daten.js';
import { BEWOHNER, GESCHICHTEN, RADIO, HELIOS_HINWEISE, EASTER_EGGS } from '../quelle/stadtleben_geschichten.js';

test('Umfang wie in Abschnitt 12', () => {
  assert.equal(MARKEN.length, 12);
  assert.equal(PLAKATE.length, 40);
  assert.equal(VERANSTALTUNGEN.length, 15);
  assert.equal(GRAFFITI.length, 25);
  assert.equal(ZEITUNGEN.length, 8);
  assert.equal(VERPACKUNGEN.length, 30);
  assert.equal(BEWOHNER.length, 8);
  assert.equal(GESCHICHTEN.length, 12);
  assert.equal(HELIOS_HINWEISE.length, 15);
  assert.equal(EASTER_EGGS.length, 20);
  assert.equal(RADIO.length, 30);
  assert.equal(COMICS.length, 10);
});

test('Verweise und Orte stimmen', () => {
  const marken = new Set(MARKEN.map((m) => m.id));
  for (const p of [...PLAKATE, ...VERPACKUNGEN]) if (p.marke) assert.ok(marken.has(p.marke), p.marke);
  for (const x of [...PLAKATE, ...GRAFFITI, ...GESCHICHTEN, ...HELIOS_HINWEISE]) assert.ok(ORTE.includes(x.ort), x.ort);
  assert.equal(new Set(GESCHICHTEN.map((g) => g.id)).size, GESCHICHTEN.length);
});

test('Funksätze höchstens 170 Zeichen, keine Ricochet-Reste', () => {
  for (const r of RADIO) assert.ok(r.text.length <= 170, r.text);
  const alles = JSON.stringify([MARKEN, PLAKATE, GRAFFITI, ZEITUNGEN, BEWOHNER, GESCHICHTEN, RADIO, EASTER_EGGS]);
  assert.ok(!/Ricochet|Ethan/.test(alles));
});

test('Mysterium der Zahl 11 ist angelegt', () => {
  assert.ok(HELIOS_HINWEISE.filter((h) => h.elf).length >= 6);
});

test('Brooklyn nutzt nur die zwölf ausgewählten Marken', () => {
  const ids = MARKEN.map((m) => m.id).sort();
  assert.deepEqual(ids, ['bolt', 'brickbean', 'bunnys', 'fizz', 'helios', 'metro9', 'nightowl', 'nimbus', 'orbit', 'pulse', 'rush', 'wave44']);
  const alles = JSON.stringify([PLAKATE, VERPACKUNGEN, VERANSTALTUNGEN, GRAFFITI, ZEITUNGEN, COMICS, BEWOHNER, GESCHICHTEN, RADIO, HELIOS_HINWEISE, EASTER_EGGS]);
  assert.ok(!/SUNBURST|BIG AL|PIGEON|HALO\b|MOTORHEAD|TITAN|LUMEN|GOODBOY|SECOND CHANCE|GoodBoy|Motorhead|Titan|Lumen|CLOUD NINE/.test(alles));
});

test('HELIOS: neun Erscheinungsformen, sechs Spuren mit offener Schuldfrage', () => {
  assert.equal(HELIOS_PRAESENZ.length, 9);
  assert.equal(HELIOS_SPUREN.length, 6);
  for (const x of [...HELIOS_PRAESENZ, ...HELIOS_SPUREN]) assert.ok(ORTE.includes(x.ort), x.ort);
  for (const x of HELIOS_SPUREN) assert.ok(x.harmlos && x.belastend, x.text);
  assert.ok(HELIOS_SPUREN.some((x) => x.text === 'THEY KNEW'));
});
