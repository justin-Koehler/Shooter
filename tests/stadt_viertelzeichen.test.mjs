import test from 'node:test';
import assert from 'node:assert/strict';
import '../quelle/stadtplan.js';   // first: the modules import each other in a circle
import { plaetze, VIERTEL, MOEBEL, mitte } from '../quelle/stadt_viertelzeichen.js';
import { mitte as strasse } from '../quelle/brooklynplan.js';

test('jedes Viertel hat Straßenschilder und eigene Möbel', () => {
  const P = plaetze();
  for (const [v, V] of Object.entries(VIERTEL)) {
    assert.ok(P[v].schilder.length >= 1, v + ' ohne Schild');
    assert.ok(P[v].dinge.length >= 2, v + ' ohne Möbel');
    for (const d of V.dinge) assert.ok(MOEBEL[d], d);
  }
  const alle = Object.values(VIERTEL).flatMap((V) => V.dinge);
  assert.equal(new Set(alle).size, alle.length);
});

test('die Krümmung der Fulton Avenue ist dieselbe wie im handgebauten Block', () => {
  for (let z = -75; z <= 75; z += 5) assert.equal(mitte(z), strasse(z));
});
