// Gegnersignale: jede Art hat drei eigene, Warnungen teilen den steigenden Alarm und sind gedeckelt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GegnerAudio, GEGNER_KLANG_ARTEN } from '../quelle/gegneraudio.js';
import { GEGNER_LISTE } from '../quelle/gegnerliste.js';
import { Klang } from '../quelle/klang.js';

// Mischpult-Attrappe mit dem echten Deckel (_frei): schreibt mit, was gespielt wird
const misch = () => {
  const log = [];
  return {
    log, ctx: { currentTime: 0 }, _zuletzt: {}, _frei: Klang.prototype._frei, _kanal: () => ({}),
    _ton: (form, a, b, d, l) => log.push(['t', form, a, b, d, l]), _stoss: (d, f, l, art) => log.push(['s', d, f, l, art]), _metall: (fs, d, l) => log.push(['m', fs, d, l]),
  };
};
const spiel = (was, art, weit = 5) => { const k = misch(); new GegnerAudio(k)[was](art, weit); return k.log; };

test('jede Art: drei Signale, alle verschieden', () => {
  for (const { art } of GEGNER_LISTE) assert.ok(GEGNER_KLANG_ARTEN.includes(art), art);
  for (const art of ['turm', 'spaeher', 'laeufer', 'brecher', 'krabbler', 'koloss']) assert.ok(GEGNER_KLANG_ARTEN.includes(art), art);
  const eigene = GEGNER_KLANG_ARTEN.filter((a) => a !== 'breacher' && a !== 'krabbler');   // Zwillinge
  for (const was of ['praesenz', 'warnung', 'zerstoert']) {
    const bilder = eigene.map((art) => JSON.stringify(spiel(was, art)));
    assert.ok(bilder.every((b) => b !== '[]'), was);
    assert.equal(new Set(bilder).size, eigene.length, was);
  }
});

test('Warnung: gemeinsamer steigender Alarm, lauter als die Anwesenheit', () => {
  for (const art of GEGNER_KLANG_ARTEN) {
    const [a, b] = spiel('warnung', art);
    assert.ok(a[1] === 'square' && b[1] === 'square' && b[2] > a[2], art);
  }
});

test('Deckel: zehn Gegner stapeln nicht; still ohne ctx, zu weit oder unbekannt', () => {
  const k = misch(), g = new GegnerAudio(k);
  g.warnung('trooper', 10); const eins = k.log.length;
  for (let i = 0; i < 9; i++) g.warnung('trooper', 10);
  g.warnung('hound', 10);
  assert.equal(k.log.length, eins);
  k.ctx.currentTime = 1; g.warnung('hound', 10); assert.ok(k.log.length > eins);
  const vor = k.log.length; k.ctx.currentTime = 2;
  g.warnung('trooper', 500); g.praesenz('nichts', 1); k.ctx = null; g.warnung('trooper', 1); g.praesenz('hound', 1); g.zerstoert('koloss', 1);
  assert.equal(k.log.length, vor);
});
