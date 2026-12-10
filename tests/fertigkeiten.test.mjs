import test from 'node:test';
import assert from 'node:assert/strict';
import { BAEUME, leer, lies, missionGeschafft, platzWelle, naechste, kaufe, wende } from '../quelle/fertigkeiten.js';
import { FUNKE } from '../quelle/funke.js';
import { FAUST, BLITZ } from '../quelle/helden.js';

test('Skilltree: ein Ast je Held mit fünf Stufen', () => {
  for (const h of ['funke', 'granit', 'volta']) assert.equal(BAEUME[h].stufen.length, 5);
});

test('Punkte: Mission +1, Nebenziel +1, nur einmal; Plaza jede fünfte Welle', () => {
  let { st, dazu } = missionGeschafft(leer(), 'blech', false); assert.equal(dazu, 1);
  ({ st, dazu } = missionGeschafft(st, 'blech', false)); assert.equal(dazu, 0, 'replay gives nothing');
  ({ st, dazu } = missionGeschafft(st, 'blech', true)); assert.equal(dazu, 1, 'the side goal later still counts');
  ({ st, dazu } = platzWelle(st, 12)); assert.equal(dazu, 2);
  ({ st, dazu } = platzWelle(st, 14)); assert.equal(dazu, 0);
  assert.equal(st.punkte, 4);
  assert.deepEqual(lies(JSON.stringify(st)), st); assert.deepEqual(lies('kaputt'), leer());
});

test('Kaufen: der Reihe nach, mit Punkten, Story-Freischaltung zuerst', () => {
  let st = { ...leer(), punkte: 3 };
  assert.equal(naechste(st, 'funke').grund, 'story', "Wendt's Grip comes from the story (Back to Station 9)");
  ({ st } = kaufe(st, 'funke', { wendt: true })); ({ st } = kaufe(st, 'funke', { wendt: true }));
  assert.equal(naechste(st, 'funke', { wendt: true }).grund, 'story', 'the valve comes from the story');
  const r = kaufe(st, 'funke', { wendt: true, zweit: true }); assert.ok(r.ok); st = r.st;
  st = { ...st, punkte: st.punkte + 1 };
  assert.equal(st.gekauft.funke, 3);
  assert.equal(kaufe({ ...st, punkte: 0 }, 'granit').grund, 'points');
});

test('Wirkung: Werte steigen und lassen sich zurücksetzen', async () => {
  const { AXT } = await import('../quelle/axt.js');
  const T = { funke: FUNKE, faust: FAUST, blitz: BLITZ, axt: AXT }, s0 = FUNKE.gewehr.schaden, f0 = FAUST.schaden[2], b0 = BLITZ.sprung.kosten;
  wende({ ...leer(), gekauft: { funke: 3, granit: 1, volta: 4 } }, T);
  assert.ok(FUNKE.gewehr.schaden > s0 && AXT.leicht.schaden > 52 && FUNKE.ablassen.basis > 300 && FAUST.schaden[2] > f0 && BLITZ.sprung.kosten < b0);
  wende(leer(), T);
  assert.equal(FUNKE.gewehr.schaden, s0); assert.equal(FAUST.schaden[2], f0); assert.equal(BLITZ.sprung.kosten, b0);
});
