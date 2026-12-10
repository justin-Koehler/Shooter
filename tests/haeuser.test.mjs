// Prüft modelle/haeuser.glb (werkzeuge/blender/haeuser.py) und die Typwahl in haeuserbild.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ladeGlb, flach } from '../quelle/modelle.js';
import { HAUSTYPEN, waehleTyp } from '../quelle/haeuserbild.js';
import { baueGraubox } from '../quelle/lichtgrau.js';

const BYTES = new Uint8Array(fs.readFileSync(new URL('../modelle/haeuser.glb', import.meta.url)));
const M = await ladeGlb(BYTES);

test('haeuser.glb: alle Typen, Dreiecke im Rahmen, Wände färbbar', () => {
  for (const n of Object.keys(HAUSTYPEN)) {
    assert.ok(M[n], n);
    const teile = flach(M[n]);
    const d = teile.reduce((s, t) => s + (t.geo.index ? t.geo.index.count : t.geo.attributes.position.count) / 3, 0);
    assert.ok(d > 800 && d < 13000, `${n}: ${d} Dreiecke`);
    assert.ok(teile.some((t) => t.art === 'putz' || t.art === 'ziegel'), `${n}: Wand`);
  }
});

test('Typwahl: Familie nach Viertel, jedes Grundstück bekommt einen Typ', () => {
  assert.equal(waehleTyp({ viertel: 'hafen', w: 10, d: 12, y1: 8 }), 'speicher_k');
  assert.equal(waehleTyp({ viertel: 'muenz', w: 18, d: 16, y1: 75 }), 'turm_hoch');
  assert.equal(waehleTyp({ viertel: 'florian', w: 10, d: 10, y1: 11 }), 'backstein_k');
  for (const t of baueGraubox().teile.filter((q) => q.art === 'haus')) assert.ok(HAUSTYPEN[waehleTyp(t)], t.viertel);
});
