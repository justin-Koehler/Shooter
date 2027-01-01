import test from 'node:test';
import assert from 'node:assert/strict';
import { setzeGross, planeBrooklyn } from '../quelle/brooklynplan.js';
import { Raum } from '../quelle/kollision.js';
setzeGross(); const P = planeBrooklyn(), { stadtplan, verkehrsnetz, hoeheBei, teilHoehe } = await import('../quelle/stadtplan.js');
const { orte, kaesten, VIERTEL, MOEBEL, MASS, VIERTELZEICHEN } = await import('../quelle/stadt_viertelzeichen.js'), { baueWege } = await import('../quelle/volk_wege.js');

// the net of the residents' ways, as volk.js builds it
const wege = (liste) => {
  const raum = new Raum(liste.map((b) => ({ ...b })));
  const boden = (x, z) => { const q = { x, y: (hoeheBei(x, z) || 0) + 1, z, vy: 0, r: 0.2, h: 1.7, boden: false }; for (let i = 0; i < 20 && !q.boden; i++) raum.bewege(q, 0, 0, 0.05); return q.y; };
  return baueWege(verkehrsnetz(), (a, b, c, d) => raum.sicht(a, boden(a, b) + 0.5, b, c, boden(c, d) + 0.5, d));
};

test('jedes Viertel hat Straßenschilder und eigene Möbel', () => {
  for (const [v, V] of Object.entries(VIERTEL)) {
    assert.ok(orte[v].schilder.length >= 1, v + ' ohne Schild');
    assert.ok(orte[v].dinge.length >= 2, v + ' ohne Möbel');
    for (const d of V.dinge) assert.ok(MOEBEL[d] && MASS[d], d);
  }
  const alle = Object.values(VIERTEL).flatMap((V) => V.dinge);
  assert.equal(new Set(alle).size, alle.length);
});

test('die festen Dinge lassen die Wege der Bewohner, wie sie waren', () => {
  const mit = wege(P.kaesten), ohne = wege(P.kaesten.filter((b) => !kaesten.includes(b)));
  assert.deepEqual(mit.K, ohne.K); assert.deepEqual(mit.N, ohne.N);
});

test('fest, wo man die Dinge sieht, offen auf den schwachen Stufen', () => {
  assert.ok(kaesten.length > 60 && kaesten.every((b) => stadtplan().kaesten.includes(b)));
  for (const T of VIERTELZEICHEN) assert.equal(teilHoehe(T), 0);
  for (const [stufe, weg] of [['niedrig', true], ['kartoffel', true], ['mittel', false], ['hoch', false]]) {
    VIERTELZEICHEN[0].stufe(stufe); assert.ok(kaesten.every((b) => b.aus === weg), stufe);
  }
});
