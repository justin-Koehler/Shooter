// Klangkulisse (brooklynklang.js) gegen ein nachgebautes AudioContext wie in klang.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Klang } from '../quelle/klang.js';
import { Kulisse, QUELLEN, ZEITEN, BEREICH } from '../quelle/brooklynklang.js';
import '../quelle/stadt_klang.js';   // the sounds of the corners of the small city

const ok = (t) => assert.ok(Number.isFinite(t) && t >= 0, 'time ' + t);
class Param {
  constructor(v = 0) { this.value = v; this.ev = []; }
  setValueAtTime(v, t) { assert.ok(Number.isFinite(v)); ok(t); this.ev.push(['set', v, t]); return this; }
  linearRampToValueAtTime(v, t) { assert.ok(Number.isFinite(v)); ok(t); this.ev.push(['lin', v, t]); return this; }
  exponentialRampToValueAtTime(v, t) { assert.ok(Number.isFinite(v) && v > 0, 'exp ramp to ' + v); ok(t); this.ev.push(['exp', v, t]); return this; }
  setTargetAtTime(v, t, k) { assert.ok(Number.isFinite(v) && k > 0); ok(t); this.ev.push(['ziel', v, t]); return this; }
  cancelScheduledValues(t) { ok(t); this.ev = this.ev.filter((e) => e[2] < t); return this; }
}
class Knoten {
  constructor(c, art, params = {}) { this.c = c; this.art = art; this.aus = []; Object.assign(this, params); c.knoten.push(this); }
  connect(z) { assert.ok(z instanceof Knoten || z instanceof Param, this.art + ' connects to nothing'); this.aus.push(z); return z; }
}
class Quelle extends Knoten {
  start(t = 0, o = 0) { ok(t); ok(o); assert.ok(this.an === undefined, 'started twice'); this.an = t; }
  stop(t = 0) { ok(t); this.aus_t = t; }
}
class Ctx {
  constructor() { this.knoten = []; this.currentTime = 1; this.sampleRate = 48000; this.state = 'running'; this.destination = new Knoten(this, 'ziel'); }
  resume() { return Promise.resolve(); }
  createGain() { return new Knoten(this, 'gain', { gain: new Param(1) }); }
  createBiquadFilter() { return new Knoten(this, 'filter', { type: 'lowpass', frequency: new Param(350), Q: new Param(1), gain: new Param(0) }); }
  createDynamicsCompressor() { return new Knoten(this, 'komp', { threshold: new Param(), knee: new Param(), ratio: new Param(), attack: new Param(), release: new Param() }); }
  createConvolver() { return new Knoten(this, 'hall', { normalize: true, buffer: null }); }
  createOscillator() { return new Quelle(this, 'osc', { type: 'sine', frequency: new Param(440), detune: new Param(0) }); }
  createBufferSource() { return new Quelle(this, 'puffer', { buffer: null, loop: false }); }
  createBuffer(n, len, sr) { const d = Array.from({ length: n }, () => new Float32Array(len)); return { numberOfChannels: n, length: len, sampleRate: sr, getChannelData: (i) => d[i] }; }
}
globalThis.window = { AudioContext: Ctx };

const erreicht = (k, ziel, seen = new Set()) => k === ziel || (!seen.has(k) && seen.add(k) && k.aus.some((z) => z instanceof Knoten && erreicht(z, ziel, seen)));
const neu = (zufall) => { const k = new Klang(); k.start(); assert.ok(k.ctx); return [k, new Kulisse(k, zufall)]; };
const quellen = (c, ab) => c.knoten.slice(ab).filter((n) => n instanceof Quelle);
const ORT = { x: 29, z: 19 };

test('without ctx nothing happens', () => {
  const s = new Kulisse(new Klang());
  s.schritt(100, ORT); s.schritt(100, ORT, true); s.aus(); s.aus();
  assert.equal(s.spiel('tauben', ORT), false);
  assert.equal(s.dauer, null);
});

test('every event runs, stops its sources and reaches the speakers; out of earshot it stays silent', () => {
  const [k, s] = neu(() => 0.1), c = k.ctx;
  for (const name in ZEITEN) {
    const [x, z] = QUELLEN[name][0], vor = c.knoten.length;
    const y = [-4.5, 0.14].find((y) => !BEREICH[name] || BEREICH[name]({ x, y, z }));   // some are only heard below ground or in the studio
    assert.ok(s.spiel(name, { x, y, z }), name);
    const q = quellen(c, vor);
    assert.ok(q.length, name + ' made no sound');
    for (const n of q) { assert.ok(n.an !== undefined && n.aus_t > n.an, name + ' without stop'); assert.ok(erreicht(n, c.destination), name + ' silent'); }
    const leer = c.knoten.length;
    assert.equal(s.spiel(name, { x: 2000, z: 2000 }), false); assert.equal(c.knoten.length, leer);
    c.currentTime += 10;
  }
});

test('the camp below Station 9 is not heard on the street above it', () => {
  const [, s] = neu(() => 0.1), oben = { x: 31.9, y: 0.14, z: 2.4 };
  for (const name of ['topf', 'lagerfunk', 'summen', 'sickern', 'grollen']) assert.equal(s.spiel(name, oben), false, name);
});

test('beds: built once, audible, few oscillators; aus() silences them and is idempotent', () => {
  const [k, s] = neu(() => 0.99), c = k.ctx, vor = c.knoten.length;
  s.schritt(0.016, ORT); const n = c.knoten.length; s.schritt(0.016, ORT);
  assert.equal(c.knoten.length, n, 'nothing new on the next frame');
  const q = quellen(c, vor), d = s.dauer;
  assert.equal(q.filter((x) => x.art === 'osc').length, 3);
  for (const x of q) assert.ok(x.aus.every((z) => z instanceof Param || z.aus.every((y) => y instanceof Param)) || erreicht(x, c.destination));
  assert.ok(d.generator.ev.at(-1)[1] > 0, 'audible at the station');
  s.aus(); s.aus();
  for (const g of [d.klima, d.generator]) assert.equal(g.ev.at(-1)[1], 0);
  for (const x of q) assert.ok(x.aus_t !== undefined, 'loop stopped');
  s.schritt(0.016, ORT); assert.ok(s.dauer, 'comes back');
});

test('timers: events follow ZEITEN, fights make them rarer', () => {
  const zaehle = (kampf) => {
    const [, s] = neu(() => 0.5); let n = 0; s.spiel = () => n++;
    for (let i = 0; i < 600; i++) s.schritt(1, ORT, kampf);
    return n;
  };
  assert.ok(zaehle(true) < zaehle(false) * 0.6);
});

test('every quarter has two sounds of its own, heard there', async () => {
  const { VIERTELKLANG } = await import('../quelle/stadt_viertelklang.js');
  const { viertelVon } = await import('../quelle/stadt_viertel.js');
  const alle = Object.values(VIERTELKLANG).flat();
  assert.equal(new Set(alle).size, 18, 'no sound belongs to two quarters');
  for (const [v, namen] of Object.entries(VIERTELKLANG)) for (const n of namen) {
    assert.ok(QUELLEN[n].every(([x, z]) => viertelVon(x, z) === v), n);
    const [, s] = neu(() => 0.5), [x, z] = QUELLEN[n][0];
    assert.equal(s.spiel(n, { x, z }), true, n);
  }
});
