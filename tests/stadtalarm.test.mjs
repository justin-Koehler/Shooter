import test from 'node:test';
import assert from 'node:assert/strict';
import { Stadtalarm, STADTALARM } from '../quelle/stadtalarm.js';
import { Leben } from '../quelle/volk.js';
import { Hochbahn } from '../quelle/hochbahn.js';

const Z = STADTALARM.zurueck;
test('the city shuts by level and opens only after the search has ended', () => {
  const S = new Stadtalarm();
  assert.equal(S.schritt(1, 3).laeden, false);
  assert.equal(S.schritt(1, 4).laeden, true); assert.equal(S.evak, false); assert.equal(S.zuege, false);
  S.schritt(1, 5); assert.equal(S.evak && S.zuege, true);
  S.schritt(100, 2); assert.equal(S.laeden && S.evak && S.zuege, true);   // still looking: nothing opens
  S.schritt(Z.zuege, 0); assert.equal(S.zuege, false); assert.equal(S.evak, true);
  S.schritt(Z.evak, 0); assert.equal(S.evak, false); assert.equal(S.laeden, true);
  S.schritt(Z.laeden, 0); assert.equal(S.laeden, false);
});

test('residents with a fixed place go indoors and come back', () => {
  const L = new Leben(8);
  L.evakuiert = true; for (let i = 0; i < 300; i++) L.schritt(0.1, null);
  assert.ok(L.v.every((v) => v.weg));
  L.evakuiert = false; L.schritt(0.1, null);
  assert.ok(L.v.every((v) => !v.weg && !v.eil));
});

test('trains run through while the line is not served, and stop again', () => {
  const B = new Hochbahn({ raum: { mobil: [] } });
  const lauf = (s) => { let offen = false; for (let i = 0; i < s * 10; i++) { B.schritt(0.1, null); offen ||= B.zuege.some((z) => z.zustand === 'offen'); } return offen; };
  B.stelleAuf?.(0.3); lauf(60);
  B.durch = true; lauf(30); assert.equal(lauf(200), false); assert.equal(B.wartet('STATION 9'), Infinity);
  B.durch = false; assert.equal(lauf(400), true);
});
