import test from 'node:test';
import assert from 'node:assert/strict';
import { Ansehen, stufe, SPERRE, GRUPPEN, SAETZE } from '../quelle/ansehen.js';
import { Weltbus } from '../quelle/weltbus.js';

const tat = (type, mehr = {}) => ({ type, actorId: 'player', targetId: null, timestamp: 0, daten: {}, ...mehr });

test('steps from 20 and 50, both ways', () => {
  assert.deepEqual([-60, -20, -19, 0, 19, 20, 50].map(stufe), [-2, -1, 0, 0, 0, 1, 2]);
});
test('one deed, several opinions: liked by the people and wanted by AEGIS at once', () => {
  const a = new Ansehen();
  for (let i = 0; i < 4; i++) a.ereignis(tat('CIVILIAN_RESCUED'));
  for (let i = 0; i < 4; i++) a.ereignis(tat('AEGIS_ATTACKED'));
  assert.equal(a.stufe('volk'), 1); assert.equal(a.stufe('aegis'), -1); assert.equal(a.argwohn(), 10);
});
test('only the player counts, mission fights do not, values stay in range and survive saving', () => {
  const a = new Ansehen();
  assert.equal(a.ereignis(tat('CIVILIAN_INJURED', { actorId: null })), false);
  assert.equal(a.ereignis(tat('AEGIS_DESTROYED')), false);
  for (let i = 0; i < 40; i++) a.ereignis(tat('CIVILIAN_INJURED'));
  assert.equal(a.s.volk, -100);
  assert.equal(new Ansehen(JSON.stringify(a.s)).s.volk, -100);
  assert.equal(new Ansehen('kaputt').s.volk, 0);
});
test('buying does not farm: once a minute', () => {
  const a = new Ansehen();
  a.ereignis(tat('ITEM_PURCHASED')); a.ereignis(tat('ITEM_PURCHASED', { timestamp: 1000 }));
  assert.equal(a.s.haendler, 1);
  a.ereignis(tat('ITEM_PURCHASED', { timestamp: SPERRE * 1000 })); assert.equal(a.s.haendler, 2);
});
test('prices and loot follow the standing', () => {
  assert.equal(new Ansehen('{"haendler":-60}').preisfaktor(), 1.3);
  assert.equal(new Ansehen('{"haendler":25}').preisfaktor(), 0.92);
  assert.equal(new Ansehen('{"unterwelt":60}').beutefaktor(), 1.3);
  assert.equal(new Ansehen().preisfaktor(), 1);
});
test('every group has something to say, and the bus knows the painting', () => {
  for (const g of GRUPPEN) assert.ok(SAETZE[g]['+'].length, g);
  assert.ok(new Weltbus().sende('ART_PAINTED'));
});
