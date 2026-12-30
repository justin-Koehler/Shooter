import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ABSCHNITT, AKZENTE, EBENEN, FACH, LAENGE, MENUE, RAND, RUN, SPUREN, TAKT, akkord } from '../quelle/musikdaten.js';
import { Musikdirektor, Stil, dateiPegel, dumpf, fassung, gefahr, knappheit, mischung, raster } from '../quelle/musikdirektor.js';
const an = (m) => EBENEN.filter((e) => m[e] > 0);

test('files: every stem is there and exactly one loop long, so all of them stay in sync', () => {
  const namen = new Set(Object.values(SPUREN).flatMap((p) => [...Object.keys(p.dateien), ...p.zwei.map((d) => d + '_b')]));
  // 128 kbit/s constant = 16000 bytes a second
  for (const d of namen) assert.ok(Math.abs(readFileSync(new URL(`../musik/run_${d}.mp3`, import.meta.url)).length / 16000 - (LAENGE + 2 * RAND)) < 0.2, d);
  assert.ok(Math.abs(readFileSync(new URL('../musik/run_akzente.mp3', import.meta.url)).length / 10000 - AKZENTE.length * FACH) < 0.3);
  assert.ok(readFileSync(new URL('../musik/thema.mp3', import.meta.url)).length > 1e6);
  assert.ok(Math.abs(readFileSync(new URL('../musik/thema_menue.mp3', import.meta.url)).length / 16000 - (MENUE.laenge + 2 * RAND)) < 0.2);
  assert.ok(readFileSync(new URL('../musik/run_schluss.mp3', import.meta.url)).length / 16000 > 5 * TAKT);
  assert.ok(60 / (2 * RUN.schritt) > 105 && 60 / (2 * RUN.schritt) < 115);   // Funke: 105–115 BPM
});

test('every machine hears every layer and stays inside its track budget', () => {
  for (const [n, p] of Object.entries(SPUREN)) {
    for (const e of EBENEN) if (!(e === 'boss' && n === 'kartoffel') && !(e === 'not' && n === 'kartoffel') && !(e === 'glut' && ['kartoffel', 'niedrig'].includes(n))) assert.ok(Object.values(p.dateien).some((l) => l.includes(e)), n + e);
    for (const knapp of [false, true]) for (const boss of [false, true]) for (const ulti of [false, true]) for (let rang = 0; rang < 7; rang++) for (let stufe = 0; stufe < 4; stufe++) {
      const v = dateiPegel(mischung({ stufe, rang, ulti, boss, knapp }), p);
      assert.ok(Object.values(v).filter((x) => x > 0).length <= p.max, n);
      if (boss && p.dateien.boss) { assert.equal(v.boss, 1); }
      if (knapp && !ulti && p.dateien.not) assert.ok(v.not > 1);
    }
  }
});

test('danger: calm, robots near, fight after the first shot or hit, a big group', () => {
  assert.equal(gefahr({ nah: Infinity, viele: 0, kampf: 0 }), 0);
  assert.equal(gefahr({ nah: 40, viele: 2, kampf: Infinity }), 1);
  assert.equal(gefahr({ nah: 40, viele: 2, kampf: 1 }), 2);
  assert.equal(gefahr({ nah: 20, viele: 7, kampf: 1 }), 3);
});

test('four levels build up, style adds the hero (A), the signature (S) and everything (PANTHEON)', () => {
  assert.deepEqual(an(mischung({ stufe: 0 })), ['flaeche']);
  assert.deepEqual(an(mischung({ stufe: 1 })), ['flaeche', 'perkussion', 'bass']);
  assert.deepEqual(an(mischung({ stufe: 2 })), ['flaeche', 'perkussion', 'bass', 'schlagzeug', 'gitarre']);   // the whole band from the first shot on
  assert.deepEqual(an(mischung({ stufe: 3 })), an(mischung({ stufe: 2 }))); assert.ok(mischung({ stufe: 3 }).gitarre > mischung({ stufe: 2 }).gitarre);
  assert.equal(mischung({ stufe: 2, rang: 2 }).held, 0);
  assert.equal(mischung({ stufe: 2, rang: 3 }).held, 1);
  assert.ok(mischung({ stufe: 2, rang: 4 }).orchester > 0);
  assert.deepEqual(an(mischung({ stufe: 2, rang: 6 })), EBENEN.slice(0, 7));
  assert.deepEqual(an(mischung({ stufe: 0, rang: 6 })), ['flaeche']);   // no fanfares without a fight
  assert.deepEqual(an(mischung({ ulti: true })), EBENEN.slice(1, 8));   // White Heat: its own track on top, the calm layer makes room
});

test('style: variety climbs, one trick over and over does not, rest and hits cost', () => {
  const bunt = new Stil(), stur = new Stil();
  for (const n of ['abpraller', 'rutschen', 'flasche', 'axt', 'praezision']) { bunt.tat('trick', n); stur.tat('trick', 'abpraller'); }
  assert.ok(bunt.rang >= 3 && stur.rang < bunt.rang);
  const vorher = bunt.punkte; bunt.getroffen(20); assert.ok(bunt.punkte < vorher);
  for (let i = 0; i < 60; i++) bunt.schritt(0.5);
  assert.equal(bunt.rang, 0);
});

test('grid: changes land on the bar, the closing chord fits the music', () => {
  const t = raster(100 + 1.3 * TAKT, 100, 8);
  assert.ok(Math.abs(t - (100 + 2 * TAKT)) < 1e-9);
  assert.ok(raster(100, 100, 1) > 100.02);
  assert.deepEqual([0, 8, 16, 24, 56, 60, 64].map(akkord), [0, 1, 2, 3, 3, 0, 0]);
});

test('two takes: every stem changes every eight bars or so, never three times the same, and the band meets in new combinations', () => {
  const namen = SPUREN.hoch.zwei, kombi = new Set();
  for (let nr = 0; nr < 40; nr++) kombi.add(namen.map((d) => fassung(d, nr)).join('') + nr % 2);
  for (const d of namen) for (let nr = 0; nr < 60; nr++) assert.ok(new Set([0, 1, 2].map((i) => fassung(d, nr + i))).size === 2, d);
  assert.ok(kombi.size >= 8, String(kombi.size));   // at 17.5 s a section: more than two minutes before anything comes back
  const { ctx, m } = pult(); ctx.currentTime = ABSCHNITT - 0.5; m.lage({ nah: 20, viele: 3, kampf: 0 });
  for (const d of namen) { const w = m.quellen[d].fassungen.map((f) => f.w.gain.log.at(-1)); assert.equal(w[0][0] + w[1][0], 1); assert.equal(w[fassung(d, 1)][0], 1); assert.ok(Math.abs(w[0][1] - ABSCHNITT) < 0.02); }
});

// a clock and nodes that only remember what they are told
function pult() {
  const param = () => ({ value: 1, log: [], cancelScheduledValues() {}, setValueAtTime(v, t) { this.log.push([v, t]); }, setTargetAtTime(v, t) { this.log.push([v, t]); }, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const ctx = { currentTime: 0, createGain: () => ({ gain: param(), connect() {} }), createBiquadFilter: () => ({ frequency: param(), connect() {} }), createBufferSource: () => ({ playbackRate: param(), connect() {}, start(...a) { ctx.starts.push(a); }, stop() {} }), starts: [] };
  const m = new Musikdirektor({ ctx, aus: {} }); m._knoten(); m.laeuft = true;
  for (const d of [...Object.keys(m.spuren.dateien), ...m.spuren.zwei.map((d) => d + '_b'), 'akzente', 'schluss']) m.roh[d] = { duration: 1 };
  m._stemsAn(0); return { ctx, m };
}

test('a fight: the beat enters on a half bar, stays through a short lull, and ends with a hit when the last robot falls', () => {
  const { ctx, m } = pult(), sag = (t, l) => { ctx.currentTime = t; m.lage({ dt: 0.25, ...l }); }, k = { nah: 20, viele: 3, kampf: 0 };
  assert.ok(new Set(ctx.starts.map((a) => a[0])).size === 1);   // all stems start together
  sag(1, { nah: 50, viele: 0, kampf: Infinity }); assert.ok(m.pegel.bass > 0 && !m.pegel.schlagzeug);
  sag(3, k); assert.equal(m.pegel.schlagzeug, 1);
  const wann = m.quellen.schlagzeug.g.gain.log.at(-1)[1] / (TAKT / 2); assert.ok(Math.abs(wann - Math.round(wann)) < 1e-6);
  sag(4, { ...k, kampf: 9 }); assert.equal(m.pegel.schlagzeug, 1);
  const n = ctx.starts.length; sag(5, { nah: Infinity, viele: 0, kampf: 1 });
  assert.equal(ctx.starts.length, n + 1); assert.equal(m.pegel.schlagzeug, 0); assert.equal(m.pegel.flaeche, 1.5);
  assert.equal(m.finale(), true); assert.equal(m.pegel.bass, 0); assert.ok(m.endeBis > 5 + 5 * TAKT - 1);   // six quiet bars, then the calm layer again
  sag(8, { nah: Infinity, viele: 0, kampf: 9 }); assert.ok(m.ende); sag(9, k); assert.equal(m.ende, null); assert.equal(m.pegel.schlagzeug, 1);   // a new fight cuts it short
});

test('White Heat brings every layer at once; without sound nothing breaks', () => {
  const { ctx, m } = pult(); ctx.currentTime = 2; m.ulti('funke');
  assert.equal(m.pegel.orchester, 1); assert.equal(m.pegel.glut, 1); assert.equal(m.pegel.flaeche, 0);
  m.tat('trick', 'a'); ctx.currentTime = 3; m.lage({ nah: 20, viele: 3, kampf: 0, ulti: true, dt: 0.25 }); assert.equal(m.pegel.glut, 1);   // it stays while White Heat lasts
  const v = pult(); v.ctx.currentTime = 1; v.m.lage({ nah: 20, viele: 8, kampf: 0 }); v.m.lage({ nah: 20, viele: 8, kampf: 0, ulti: true }); assert.equal(v.m.pegel.glut, 1); assert.equal(v.m.pegel.flaeche, 0);
  const s = new Musikdirektor({ ctx: null }); s.menue(); s.beginne(); s.lage({ nah: 5, viele: 1, kampf: 0 }); s.ulti('funke'); s.schnitt(); s.tat('trick', 'x'); s.duck(0, 1);
  assert.equal(s.finale(), false);
});

test('low health: the band is muffled and the clock takes over at once; healed, it opens again; White Heat is stronger', () => {
  assert.ok(knappheit(0.39) && !knappheit(0.41) && knappheit(0.45, true) && !knappheit(0.5, true));
  assert.ok(dumpf(0.05) < dumpf(0.35) && dumpf(0.4) < 2000);
  const { ctx, m } = pult(), k = { nah: 20, viele: 3, kampf: 0, dt: 0.25 }, sag = (t, l) => { ctx.currentTime = t; m.lage({ ...k, ...l }); }, hz = () => m.dumpf.frequency.log.at(-1)[0];
  m.stil.punkte = 150; sag(1, { leben: 1 }); assert.equal(m.pegel.held, 1); assert.equal(m.pegel.not, 0);
  sag(2, { leben: 0.3 }); assert.equal(m.pegel.not, 1.4); assert.equal(m.pegel.held, 0); assert.ok(m.pegel.schlagzeug < 1); assert.ok(hz() < 1500);
  assert.ok(m.quellen.not.g.gain.log.at(-1)[1] < 2.4);
  sag(3, { leben: 0.45 }); assert.equal(m.pegel.not, 1.4);
  sag(4, { leben: 0.6 }); assert.equal(m.pegel.not, 0); assert.equal(m.pegel.gitarre, 1); assert.equal(hz(), 20000);
  sag(5, { leben: 0.2 }); m.ulti('funke'); assert.equal(m.pegel.not, 0); assert.equal(hz(), 20000);
  sag(6, { leben: 0.2, ulti: true }); assert.equal(m.pegel.glut, 1); assert.equal(m.pegel.not, 0);
});

test('a long fight brings the hero\'s brass even with a plain style; the opening hit does not come after every short lull', () => {
  const { ctx, m } = pult(), k = { nah: 20, viele: 3, kampf: 0, dt: 0.25 }, ruhe = { nah: Infinity, viele: 0, kampf: 1, dt: 0.25 }; let t = 1;
  const hit = () => { const n = ctx.starts.length; ctx.currentTime = t += 0.25; m.lage(k); return ctx.starts.length - n; };
  assert.equal(hit(), 1); assert.equal(m.pegel.held, 0);
  for (let i = 0; i < 44; i++) hit();
  assert.equal(m.pegel.held, 1); assert.equal(m.pegel.orchester, 0);
  ctx.currentTime = t += 0.25; m.lage(ruhe); assert.equal(m.pegel.held, 0);
  t += 3; assert.equal(hit(), 0); assert.equal(m.pegel.schlagzeug, 1);
  ctx.currentTime = t += 0.25; m.lage(ruhe); t += 20; assert.equal(hit(), 1);
});
