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

// Story-Gebäude (werkzeuge/blender/bau_*.py): ein Wurzelobjekt je Ort, bekannte Stoffe, Dreiecke im Rahmen, Lampen eingetragen
test('bau_*.glb: Story-Gebäude laden, Stoffe bekannt, Dreiecke im Rahmen', async () => {
  const { BAUTEN } = await import('../quelle/hausstoff.js'), { MODELLIERT } = await import('../quelle/strassenplan.js');
  const ARTEN = new Set(['ziegel', 'stein', 'putz', 'lack', 'matt', 'dach', 'metall', 'gold', 'glas', 'licht', 'leucht']);
  const DECKEL = { boerse: 26000, brask: 30000 };
  const orte = new Set(baueGraubox().teile.filter((t) => t.ort).map((t) => t.ort)), haus = new Set(baueGraubox().teile.filter((t) => t.art === 'haus').map((t) => t.ort));
  const dateien = fs.readdirSync(new URL('../modelle/', import.meta.url)).filter((f) => /^bau_.+\.glb$/.test(f));
  assert.ok(dateien.length >= 4, `nur ${dateien.length}`);
  for (const f of dateien) {
    const k = f.slice(4, -4), B = await ladeGlb(new Uint8Array(fs.readFileSync(new URL('../modelle/' + f, import.meta.url))));
    assert.ok(B[k], `${f}: Wurzel ${k}`); assert.ok(orte.has(k), `${k}: kein Grundstück`); assert.ok(BAUTEN[k], `${k}: fehlt in BAUTEN`);
    assert.ok(!haus.has(k) || MODELLIERT[k], `${k}: fehlt in MODELLIERT (Vorplatz frei)`);
    const teile = flach(B[k]), d = teile.reduce((s, t) => s + (t.geo.index ? t.geo.index.count : t.geo.attributes.position.count) / 3, 0);
    assert.ok(d > 3000 && d <= (DECKEL[k] || 20000), `${k}: ${d} Dreiecke`);
    for (const t of teile) assert.ok(ARTEN.has(t.art), `${k}: Stoff ${t.art}`);
  }
});
