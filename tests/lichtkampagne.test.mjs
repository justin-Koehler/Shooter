import test from 'node:test';
import assert from 'node:assert/strict';
import { baueGraubox } from '../quelle/lichtgrau.js';
import { nutzeNetz } from '../quelle/pfad.js';
import { MISSIONEN, SPRECHER } from '../quelle/kampagne_daten.js';
import { pruefe } from '../quelle/kampagne.js';
import { kampagneNachLichthafen } from '../quelle/lichtkampagne.js';

test('Campaign in Lighthaven: every place lies on a Lighthaven street and the data still checks out', () => {
  const G = baueGraubox();
  const M = structuredClone(MISSIONEN);
  kampagneNachLichthafen(M, G.punkte);
  nutzeNetz(G.netz, G.punkte);
  try {
    assert.deepEqual(pruefe(M, SPRECHER), []);
    // the walk targets of one mission do not all collapse onto the start
    for (const m of M) {
      const ziele = m.schritte.filter((s) => s.ort).map((s) => s.ort.join());
      assert.ok(new Set([m.start.join(), ...ziele]).size >= Math.min(2, ziele.length + 1), m.id);
    }
    // the first mission starts on W 44 ST south of the Plaza of Lights (bible: Funke lives there, the fight walks up to the plaza)
    const M0 = M.find((m) => m.id === 'blech'), d0 = Math.hypot(M0.start[0], M0.start[1]);   // Lights Out starts on the harbour (the prologue and the first story missions come before it)
    assert.ok(d0 > 120 && d0 < 230, JSON.stringify(M0.start));
  } finally { nutzeNetz(null, null); }
});
