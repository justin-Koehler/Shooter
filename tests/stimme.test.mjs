import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stimmKey, Stimme } from '../quelle/stimme.js';
import { SZENEN } from '../quelle/szenen.js';
import { zeilen } from '../werkzeuge/stimmen_liste.mjs';
import { figurenZeilen } from '../werkzeuge/figuren_liste.mjs';

test('voice key: speaker + text hash, stable', () => {
  assert.equal(stimmKey('mara', 'Hello'), stimmKey('mara', 'Hello'));
  assert.notEqual(stimmKey('mara', 'Hello'), stimmKey('oskar', 'Hello'));
  assert.match(stimmKey('mara', 'Hello'), /^mara:[0-9a-f]{8}$/);
});

test('stimmen.mp3 has a recording for every chapter 1 line (run werkzeuge/stimmen.py after changing a line)', () => {
  const b = readFileSync(new URL('../stimmen.mp3', import.meta.url)), daten = 0;
  const liste = JSON.parse(readFileSync(new URL('../stimmen.json', import.meta.url), 'utf8'));
  const fehlt = zeilen().filter((z) => !liste[z.key]).map((z) => `${z.wer}: ${z.text}`);
  assert.deepEqual(fehlt, []);
  for (const e of Object.values(liste)) {
    for (const [o, n, s] of [e, ...(e[4] || [])]) { assert.ok(daten + o + n <= b.length); assert.ok(s > 0.3 && s < 15); }
    if (e[4]) { assert.ok(e[3] === 0 || e[3] === 1); assert.ok(e[4].length >= 1 && e[4].length <= 2); }
  }
  // repeated callouts and barks have more than one take
  const oft = zeilen().filter((z) => z.oft);
  assert.ok(oft.length > 10);
  for (const z of oft) assert.ok(liste[z.key][4], `${z.wer}: ${z.text} has only one take`);
});

test('takes: a line with several takes never plays the same take twice in a row; dauer is the longest', () => {
  for (const zufall of [() => 0, () => 0.999, Math.random]) {
    const s = new Stimme({}, 'x', zufall);
    s.kopf = { daten: 0, liste: { 'a:1': [0, 10, 1.2, 0, [[10, 10, 1.5], [20, 10, 1.1]]], 'b:2': [30, 10, 2] } };
    let vor = -1;
    for (let k = 0; k < 50; k++) { const { i, t } = s.take('a:1'); assert.notEqual(i, vor); assert.ok(i >= 0 && i < 3); assert.equal(t[0], [0, 10, 20][i]); vor = i; }
    assert.equal(s.take('b:2').i, 0);
  }
  const s = new Stimme({}); s.kopf = { daten: 0, liste: { [stimmKey('a', 'x')]: [0, 10, 1.2, 0, [[10, 10, 1.5]]] } };
  assert.equal(s.dauer('a', 'x'), 1.5);
});

test('the narrator: every line he speaks in a cutscene has a recording that fits its time', () => {
  const liste = JSON.parse(readFileSync(new URL('../stimmen.json', import.meta.url), 'utf8'));
  const L = SZENEN.stadt.worte.filter((w) => w.wer === 'erzaehler'); assert.equal(L.length, 6);
  for (const w of L) { const e = liste[stimmKey(w.wer, w.text)]; assert.ok(e, 'no recording: ' + w.text); assert.ok(e[2] <= w.d + 0.1, `${w.text}: ${e[2]} s of voice in ${w.d} s`); }
  for (const t of ['Brooklyn. A Thursday in October.', 'Nothing special. The best kind of day.']) assert.ok(liste[stimmKey('erzaehler', t)], t);   // the box on the page
});

test('every line of mission 01, lockdown and the open world has a recording (werkzeuge/figuren_stimmen.py)', () => {
  const liste = JSON.parse(readFileSync(new URL('../stimmen.json', import.meta.url), 'utf8'));
  assert.deepEqual(figurenZeilen().filter((z) => !liste[z.key]).map((z) => `${z.wer}: ${z.text}`), []);
});
