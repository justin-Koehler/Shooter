import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AUFNAHMEN, RAND, stueckFuer, stelle, Musik, lied, laenge, liedSchritte, waehleStufe, TEMPO, MOTIVE, AKKORDE, BRASK } from '../quelle/musik.js';

test('150 BPM: one beat is 0.4 s, a bar 1.6 s', () => {
  assert.equal(TEMPO.schlag, 60 / TEMPO.bpm);
  assert.equal(TEMPO.takt, 4 * TEMPO.schlag);
});

test('Lichterlied: D F# A · B A F# · G A B, pause, high D – 16 beats, KERN 15 without the pause', () => {
  const dur = lied('dur');
  assert.deepEqual(dur.map((n) => n[0]), [0, 4, 7, 9, 7, 4, 5, 7, 9, null, 12]);
  assert.equal(laenge(dur), 16);
  assert.deepEqual(lied('moll').map((n) => n[0]), [0, 3, 7, 8, 7, 3, 5, 7, 8, null, 12]);
  const kern = lied('kern');
  assert.equal(laenge(kern), 15);
  assert.ok(kern.every((n) => n[0] !== null));
});

test('the song in eighth steps: the pause is a gap before the high D', () => {
  const s = liedSchritte('dur');
  assert.deepEqual(s.get(0), [0, 2]);
  assert.equal(s.has(22), false);            // beat 12 = the pause
  assert.deepEqual(s.get(24), [12, 8]);      // the high D on beat 13, four beats long
});

test('layers: city, danger, fight, boss/ultimate', () => {
  assert.equal(waehleStufe({ nah: Infinity, kampf: Infinity }), 0);
  assert.equal(waehleStufe({ nah: 50, kampf: Infinity }), 1);
  assert.equal(waehleStufe({ nah: 50, kampf: 2 }), 2);
  assert.equal(waehleStufe({ nah: 50, kampf: 2, boss: true }), 3);
  assert.equal(waehleStufe({ nah: Infinity, kampf: Infinity, ulti: true }), 3);
});

test("Funke's motif is the rising fourth, two bars; chords one per bar", () => {
  const m = MOTIVE.funke;
  assert.equal(m[1][1] - m[0][1], 5);
  assert.ok(m.every(([a, , d]) => a + d <= 16));
  const v = MOTIVE.volta.map((n) => n[1]);
  assert.equal(new Set(v).size, v.length);   // Volta: never the same note twice
  assert.equal(AKKORDE.dur.length, 4);
});

test('Brask has no motif: under him the city song runs at half tempo – 16 beats take 12.8 s', () => {
  assert.equal(BRASK.langsam, 2);
  assert.equal(laenge(lied('dur')) * TEMPO.schlag * BRASK.langsam, 12.8);
  assert.equal(MOTIVE.brask, undefined);
});

test('recordings: every piece is there, loops have whole bars and hold the song grid, one file per layer', () => {
  for (const [n, schritte] of Object.entries(AUFNAHMEN)) {
    const b = readFileSync(new URL(`../musik/${n}.mp3`, import.meta.url));
    assert.equal(schritte % 32, 0, n);   // four bars: one round of the Lichterlied, so bisPause() stays right
    // 128 kbit/s constant: 16000 bytes a second
    if (schritte) assert.ok(Math.abs(b.length / 16000 - (schritte * TEMPO.schritt + 2 * RAND)) < 0.2, n);
  }
  assert.deepEqual([stueckFuer(0, false), stueckFuer(0, true), stueckFuer(1), stueckFuer(2), stueckFuer(3)], ['stadt', 'fest', 'gefahr', 'kampf', 'boss']);
  assert.ok(Math.abs(stelle('kampf', 256 + 8) - (RAND + TEMPO.takt)) < 1e-9);
});

test('without the files nothing breaks: no recording, the caller plays its jingle', () => {
  const m = new Musik({ ctx: null });
  assert.equal(m.hat('sieg'), false);
  assert.equal(m.einmal('sieg'), false);
  m.menue(); m.schnitt(); m.beginne();
  assert.equal(m.band, null);
});
