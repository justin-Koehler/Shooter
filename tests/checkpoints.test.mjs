// CP01 to CP10 (vorgaben/erste-20-minuten.md, section 25): where they are, and that loading one goes on from there.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kampagne, sicherSchritt } from '../quelle/kampagne.js';
import { FIRST } from '../quelle/erste_first.js';
import { SEKUNDEN } from '../quelle/erste_sekunden.js';

const punkte = [FIRST, SEKUNDEN].flatMap((m) => m.schritte.map((s, nr) => ({ m, s, nr })).filter((q) => q.s.cp));

// loads the checkpoint like offenspiel.js starteMission does, without a picture
function lade(m, nr) {
  const log = { waffen: 'alle', ziel: null };
  const welt = new Proxy({ ort: () => ({ x: 0, z: 0 }), waffen: (a) => { log.waffen = a; }, weiter: () => false }, { get: (o, k) => o[k] || (() => 0) });
  const K = new Kampagne([{ ...m, startNah: 1e9 }], welt, { schritt: nr, ort: [1, 2] }); K.freiUhr = 0; K.schritt(0.02);
  return { K, log };
}

test('CP01 to CP10 are safe points, in this order', () => {
  assert.deepEqual(punkte.map((q) => q.s.cp), ['CP01', 'CP02', 'CP03', 'CP04', 'CP05', 'CP06', 'CP07', 'CP08', 'CP09', 'CP10']);
  assert.ok(punkte.every((q) => q.s.typ === 'sicher'));
});

test('loading a checkpoint goes on with the next step and the weapons of that moment', () => {
  const waffen = { CP01: 'keine', CP02: 'keine', CP03: 'keine', CP04: 'keine', CP05: 'keine', CP06: 'alle', CP07: 'alle', CP08: 'keine', CP09: 'alle', CP10: 'keine' };
  for (const { m, s, nr } of punkte) {
    const { K, log } = lade(m, nr);
    assert.equal(K.schrittNr, nr + 1, s.cp);
    assert.equal(log.waffen, waffen[s.cp], s.cp);
  }
});

test('what stands there after the rescue is rebuilt from the events before CP03', () => {
  const { nr } = punkte[2], was = FIRST.schritte.slice(0, nr + 1).flatMap((s) => s.ereignis || []).map((e) => e.was);
  assert.deepEqual(was, ['wache', 'autobrand', 'strasse', 'vorher', 'leben', 'kaffee', 'autoaus', 'tueroffen', 'daniel']);
});

test('a save whose step is no safe point any more falls back to the one before', () => {
  const trage = FIRST.schritte.findIndex((s) => s.szene === 'trage');
  assert.equal(FIRST.schritte[sicherSchritt(FIRST.schritte, trage)].cp, 'CP02');
  for (const { m, s, nr } of punkte) assert.equal(sicherSchritt(m.schritte, nr), nr, s.cp);
});
