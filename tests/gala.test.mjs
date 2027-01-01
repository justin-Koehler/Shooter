// HEIST 06: the stages in order, what the answers to the guests change, the safe and the security.
import fs from 'node:fs';
import { GALA } from '../quelle/koepfe.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../quelle/gala.js';

const innen = (hilfe = 'liste') => { const r = new M.Gala(); assert.ok(r.starte()); assert.ok(r.vorbereite(hilfe)); assert.ok(r.hinein()); return r; };

test('from Mint to the decision, in order', () => {
  const r = innen();
  assert.ok(!r.halte(20, ...M.TRESOR.ort, 'ori'), 'not before the guests');
  for (const g of M.GAESTE) { assert.ok(r.antworte(g.id, g.antworten[1].id)); assert.equal(r.antworte(g.id, g.antworten[0].id), null, 'only once'); }
  assert.equal(r.phase, 'tresor'); assert.ok(!r.halte(20, 99, 99, 'ori')); assert.ok(r.halte(M.TRESOR.dauer / 2, ...M.TRESOR.ort, M.TRESOR.schnell));
  assert.ok(!r.hinaus()); assert.ok(!r.besiegt(1)); assert.ok(r.besiegt(0)); assert.ok(r.hinaus()); assert.ok(!r.entkommen(100, 1)); assert.ok(r.entkommen(60, 0));
  assert.equal(r.entscheide('behalten').lohn, 9000);
  assert.equal(new M.Gala(r.stand()).stufe, 'fertig');
  assert.equal(new M.Gala({ stufe: 'flucht', hilfe: 'liste' }).stufe, 'tuer');
});

test('what you say decides: suspicion, the coat, the waiter', () => {
  const laut = innen(); laut.antworte('holm', 'echt'); assert.ok(laut.argwohn);
  const mantel = innen('mantel'); mantel.antworte('holm', 'echt'); assert.equal(mantel.verdacht, 1); assert.ok(!mantel.argwohn);
  const nett = innen(); nett.antworte('teo', 'helfen'); assert.ok(nett.hilfeVomKellner);
  const groesse = (a, k) => M.wellen(a, k).flat().length;
  assert.ok(groesse(true, false) > groesse(false, false)); assert.ok(groesse(false, true) < groesse(false, false));
});

test('jeder Gast hat ein Abendkleidungs-Modell in gala.glb', () => {
  const glb = fs.readFileSync(new URL('../modelle/gala.glb', import.meta.url)), namen = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12))).nodes.map((n) => n.name);
  for (const g of M.GAESTE) assert.ok(GALA.includes(`gala_${g.id}`), g.id);
  for (const n of GALA) assert.ok(namen.includes(n), n);
});
