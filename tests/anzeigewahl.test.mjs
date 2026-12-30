import test from 'node:test';
import assert from 'node:assert/strict';
import { WAHL, lies, schreib, setze, comicKraft } from '../quelle/anzeigewahl.js';
import { auszeichnungen } from '../quelle/auszeichnung.js';

test('display options: defaults, round trip, damaged or unknown values fall back', () => {
  const vor = lies(null); for (const k of Object.keys(WAHL)) assert.equal(vor[k], WAHL[k].vor);
  const w = setze(vor, 'kreuz:punkt'); assert.equal(w.kreuz, 'punkt'); assert.deepEqual(lies(schreib(w)), w);
  for (const t of ['{', '[]', 'null', '{"f":99,"w":{"kreuz":"punkt"}}', '{"f":1,"w":{"kreuz":"toString"}}']) assert.deepEqual(lies(t), vor);
  for (const b of ['kreuz:quatsch', 'constructor:x', '', undefined]) assert.equal(setze(vor, b), vor);
  for (const c of Object.keys(WAHL.comic.werte)) assert.equal(comicKraft({ comic: c }).length, 2);
});
test('awards: none for nothing, at most three, wording from the counted values', () => {
  assert.deepEqual(auszeichnungen(), []);
  const a = auszeichnungen({ roboter: 90, combo: 20, kopf: 50, bosse: 2, sekunden: 600, raus: true });
  assert.equal(a.length, 3); assert.equal(a[0].text, '50 headshots'); assert.equal(a[2].text, '2 bosses down');
});
