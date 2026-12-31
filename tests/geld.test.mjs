import test from 'node:test';
import assert from 'node:assert/strict';
import { lies, leer, kaufe, finde, verkaufe, bank, benutze, belohne, zahle, fundBeiRoboter, BEUTE, STARTGELD, BUCH } from '../quelle/geld.js';
import { stelleBei, STELLEN } from '../quelle/handel.js';

test('buying: cash first, then the account; a look only once; no money, nothing taken', () => {
  const s = leer();
  assert.equal(kaufe(s, 'kaffee'), 'ok'); assert.equal(s.bar, STARTGELD - 5); assert.equal(s.tasche.kaffee, 1);
  assert.equal(kaufe(s, 'jacke'), 'teuer'); assert.equal(s.bar, STARTGELD - 5);
  s.konto = 1000; assert.equal(kaufe(s, 'jacke'), 'ok'); assert.deepEqual([s.bar, s.konto, s.besitz.jacke], [0, 285, 1]);
  assert.equal(kaufe(s, 'jacke'), 'schon'); assert.equal(zahle(s, 286), false);
});
test('loot is sold, not spent; the bank keeps what one pays in', () => {
  const s = leer(); finde(s, 'uhr'); finde(s, 'uhr');
  assert.equal(verkaufe(s, 'uhr'), 2 * BEUTE.uhr.preis); assert.deepEqual(s.beute, {}); assert.equal(verkaufe(s, 'uhr'), 0);
  bank(s, 1e9); assert.equal(s.bar, 0); bank(s, -10); assert.equal(s.bar, 10); bank(s, -1e9); assert.equal(s.konto, 0);
  assert.equal(belohne(s, -5), 0);
});
test('food is used up, a meal only when it is quiet', () => {
  const s = leer(); kaufe(s, 'sandwich');
  assert.equal(benutze(s, 'sandwich', false), null); assert.equal(benutze(s, 'sandwich').leben, 75); assert.equal(benutze(s, 'sandwich'), null);
});
test('the save: round trip, rubbish starts fresh, unknown goods fall out', () => {
  const s = leer(); kaufe(s, 'wasser'); finde(s, 'schrott'); assert.deepEqual(lies(JSON.stringify(s)), s);
  assert.deepEqual(lies(null), leer()); assert.deepEqual(lies('{'), leer());
  assert.deepEqual(lies('{"bar":-4,"konto":"x","tasche":{"nix":2}}'), { bar: 0, konto: 0, tasche: {}, beute: {}, besitz: {} });
});
test('robots leave parts now and then; the counters do not overlap', () => {
  assert.equal(fundBeiRoboter(0.9), null); assert.equal(fundBeiRoboter(0.9, true), 'heliosteil');
  for (const [id, s] of Object.entries(STELLEN)) assert.equal(stelleBei(s.ort[0], s.ort[1]), id);
  assert.equal(stelleBei(-108, 1.6, 5), null);
});

test('the transactions list every movement, newest first, and survive saving', () => {
  const s = leer(); belohne(s, 100); bank(s, 50); zahle(s, 120, 'Flat');   // 90 in cash, the other 30 by card
  assert.deepEqual(s.buch, [['Flat', -30, 1], ['Flat', -90, 0], ['Paid in', 50, 1], ['Payment received', 100, 0]]);
  assert.deepEqual(lies(JSON.stringify(s)).buch, s.buch);
  for (let i = 0; i < 20; i++) belohne(s, 1); assert.equal(s.buch.length, BUCH);
});
