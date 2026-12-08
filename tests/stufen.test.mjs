import test from 'node:test';
import assert from 'node:assert/strict';
import { naechsteStufe, startStufe, STUFEN } from '../quelle/stufen.js';

test('Qualität stuft sich bei Ruckeln herunter und nie von selbst hinauf', () => {
  assert.equal(naechsteStufe('hoch', 20), 'mittel');
  assert.equal(naechsteStufe('mittel', 20), 'niedrig');
  assert.equal(naechsteStufe('niedrig', 5), 'niedrig');
  assert.equal(naechsteStufe('hoch', 50), 'hoch');
  assert.equal(naechsteStufe('niedrig', 120), 'niedrig');
});

test('Startstufe: Handy mittel, schwaches Handy niedrig, Rechner hoch', () => {
  assert.equal(startStufe({ handy: true, kerne: 8, speicher: 8 }), 'mittel');
  assert.equal(startStufe({ handy: true, kerne: 4, speicher: 2 }), 'niedrig');
  assert.equal(startStufe({ handy: false, kerne: 8 }), 'hoch');
  for (const n in STUFEN) assert.ok(STUFEN[n].pixel >= 1 && STUFEN[n].fern >= 3);
});
