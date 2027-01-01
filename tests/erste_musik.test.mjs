import test from 'node:test';
import assert from 'node:assert';
import { szene, geraeusche, STELLEN } from '../quelle/erste_musik.js';
import { klang, NAMEN } from '../quelle/erste_klang.js';
import { SZENEN, Musikdirektor } from '../quelle/musikdirektor.js';
import { existsSync } from 'node:fs';

const q = (o) => szene({ intro: false, film: null, riss: false, mission: null, schritt: 0, ...o });
const { LOS, LAST, TRAGE, MORGEN, STUMM, FREI, KAMPF, KIND } = STELLEN;

test('die Szenen der ersten 20 Minuten', () => {
  assert.ok(LOS > 0 && FREI > LOS && KAMPF > 0 && KIND > KAMPF);
  assert.equal(q({ mission: 'first', riss: true }), 'stille');
  assert.equal(q({ mission: 'sekunden', schritt: 1 }), 'fragil');
  assert.equal(q({ mission: 'sekunden', schritt: KAMPF }), null);
  assert.equal(q({ mission: 'sekunden', schritt: KIND }), 'trost');
  assert.equal(q({ mission: 'sekunden', film: 20 }), 'fragil');
  assert.equal(q({}), null);
});

test('First Response: Wache, Weg, Unfall, Klopfen, Daniel, dann verstummt eine Lage nach der anderen', () => {
  const m = (schritt, o) => q({ mission: 'first', schritt, ...o });
  assert.equal(q({ intro: true }), 'wache');
  assert.equal(m(1), 'wache');
  assert.equal(m(LOS), 'weg');
  assert.equal(m(LOS + 1), 'unfall');
  assert.equal(m(LAST), 'unfall');
  assert.equal(m(LAST, { gegriffen: true }), 'klopf');
  assert.equal(m(TRAGE), 'daniel');
  const danach = [];
  for (let i = TRAGE; i <= STUMM + 1; i++) if (danach.at(-1) !== m(i)) danach.push(m(i));
  assert.deepEqual(danach, ['daniel', 'daniel2', 'daniel1', 'daniel0']);
  assert.equal(m(MORGEN), 'daniel2');
});

test('Geräusche nur beim Weitergehen, nicht beim Laden eines Spielstands', () => {
  assert.deepEqual(geraeusche(1, 2), []);   // the locker sounds with its own movement (spindbild.js)
  assert.deepEqual(geraeusche(STELLEN.MORGEN - 4, STELLEN.MORGEN - 3), []);
  assert.deepEqual(geraeusche(null, 2), []);
  assert.deepEqual(geraeusche(0, MORGEN), []);
  assert.deepEqual(geraeusche(MORGEN - 1, MORGEN), ['kranich']);
  const rufe = [];
  const k = { ctx: {}, als: (g, p, fn) => fn(), _stoss: () => rufe.push(1), _ton: () => rufe.push(1), _metall: () => rufe.push(1) };
  for (const n of NAMEN) { const vorher = rufe.length; klang(k, n); assert.ok(rufe.length > vorher, n); }
  klang(k, undefined); klang({ ctx: null }, 'dose');
});

test('jede Szene mit eigener Schleife hat ihre Dateien', () => {
  for (const s of Object.values(SZENEN)) if (s.bett) for (const d of s.bett.lagen || [s.bett.datei]) assert.ok(existsSync(`musik/${d}.mp3`), d);
  assert.ok(existsSync('musik/titel.mp3'));
});

test('die Lagen einer Schleife gehen einzeln aus', () => {
  const ziele = [];
  const gain = () => ({ gain: { cancelScheduledValues() {}, setTargetAtTime: (v) => ziele.push(v) } });
  const d = Object.create(Musikdirektor.prototype);
  Object.assign(d, { k: { ctx: { currentTime: 0 } }, bettName: 'daniel', bett: { g: gain(), spuren: [{ w: gain() }, { w: gain() }, { w: gain() }], laut: 0.85, lagen: 3 } });
  d._bett({ datei: 'daniel', lagen: ['a', 'b', 'c'] }, 0.85, 0.5, 1);
  assert.deepEqual(ziele, [1, 0, 0]);
});
