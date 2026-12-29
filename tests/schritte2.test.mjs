// The step kinds of chapters 2 to 6 (quelle/schritte2.js): patrols, light cones, the voice route, leaving nobody behind.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MEHR, streifeOrt, imKegel, seite, KEGEL } from '../quelle/schritte2.js';
import { MISSIONEN } from '../quelle/kampagne_daten.js';

test('Streife: läuft ihren Weg hin und zurück, ohne Sprünge', () => {
  const w = { weg: [[0, 0], [10, 0], [10, 8]], tempo: 1.5 }; let v = streifeOrt(w, 0), weit = 0;
  for (let t = 0.05; t < 60; t += 0.05) {
    const o = streifeOrt(w, t); assert.ok(Math.hypot(o.x - v.x, o.z - v.z) < 0.12, `Sprung bei ${t}`);
    assert.ok(o.x >= -0.01 && o.x <= 10.01 && o.z >= -0.01 && o.z <= 8.01); weit = Math.max(weit, o.x + o.z); v = o;
  }
  assert.ok(weit > 17.9, 'reaches the end');
});

test('Lichtkegel: sieht nach vorn, nicht nach hinten, nicht durch Wände und nicht zu weit', () => {
  const w = { x: 0, z: 0, gier: 0 };
  assert.equal(imKegel({ x: 0, z: 8 }, w), true); assert.equal(imKegel({ x: 0, z: -4 }, w), false);
  assert.equal(imKegel({ x: 6, z: 2 }, w), false); assert.equal(imKegel({ x: 0, z: KEGEL.weit + 1 }, w), false);
  assert.equal(imKegel({ x: 0, z: 8 }, w, () => false), false);
});

test('Ansage: links, rechts, geradeaus, hinter dir (Blick nach Norden, −z)', () => {
  const h = { x: 0, z: 0 }, b = { x: 0, z: -1 };
  assert.equal(seite(h, b, [0, -20]), 'Straight ahead'); assert.equal(seite(h, b, [20, 0]), 'Right');
  assert.equal(seite(h, b, [-20, 0]), 'Left'); assert.equal(seite(h, b, [0, 20]), 'Behind you');
});

test('Streifen lassen Lücken: jede bewachte Strecke ist zeitweise frei', () => {
  for (const m of MISSIONEN) for (const s of m.schritte) if (s.typ === 'streife') {
    let frei = 0, n = 0;
    for (let t = 0; t < 60; t += 0.5) { n++; if (!s.wachen.some((w) => imKegel({ x: s.ort[0], z: s.ort[1] }, streifeOrt(w, t)))) frei++; }
    assert.ok(frei / n > 0.25, `${m.id}: goal watched ${Math.round(100 - frei / n * 100)} % of the time`);
  }
});

test('Befehl: gehen darf man auch, wenn noch jemand drin ist, und dann wird es gesagt', () => {
  for (const alle of [true, false]) {
    const da = new Set(), K = { funkListe: [], ereignis: [], w: { sammler: () => da.size + (K.n = (K.n || 0) + 1), gesammelt: () => alle, marke() {} } };
    const d = { ort: [0, 0], retten: [[1, 1], [2, 2]], alle: [{ wer: 'zirkel', text: 'All.' }], nicht: [{ wer: 'zirkel', text: 'Not all.' }] }, s = { ids: [] };
    MEHR.befehl.beginne(K, s, d);
    let fertig = false; for (let i = 0; i < 100 && !fertig; i++) fertig = MEHR.befehl.schritt(K, s, d, { x: 0, z: 0 }, 0.1);
    assert.ok(fertig); assert.equal(K.funkListe.at(-1).text, alle ? 'All.' : 'Not all.');
    assert.equal(K.ereignis.some((e) => e.typ === 'leuteWeg'), !alle);
  }
});
