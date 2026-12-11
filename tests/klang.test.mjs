// Mischpult (klang.js) und Stimmen-Funk (stimme.js) gegen ein nachgebautes AudioContext: der Graph hängt zusammen,
// jede Methode läuft ohne Fehler (start() verschluckt Fehler sonst still und das Spiel bleibt stumm), Hüllkurven gültig.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Klang } from '../quelle/klang.js';
import { Stimme, stimmKey } from '../quelle/stimme.js';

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
  start(t = 0, o = 0) { ok(t); ok(o); assert.ok(!this.an, 'started twice'); this.an = t; }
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
  decodeAudioData() { return Promise.resolve({ duration: 1.5 }); }
}
globalThis.window = { AudioContext: Ctx };

// reaches the speakers? (through nodes; a connection into an AudioParam is modulation, not output)
const erreicht = (k, ziel, seen = new Set()) => k === ziel || (!seen.has(k) && seen.add(k) && k.aus.some((z) => z instanceof Knoten && erreicht(z, ziel, seen)));

const neu = () => { const k = new Klang(); k.start(); assert.ok(k.ctx, 'start() failed silently'); return k; };

test('mix bus: effects, reverb, ui and the mix all reach the speakers through the limiter; nothing else does', () => {
  const k = neu(), c = k.ctx, D = c.destination;
  for (const n of ['aus', 'fx', 'ui', 'bgm', 'hallIn', 'duckFx', 'master']) assert.ok(erreicht(k[n], D), n);
  const lim = c.knoten.filter((n) => n.art === 'komp').find((n) => n.threshold.value === -1.5);
  assert.ok(lim && erreicht(k.aus, lim) && erreicht(k.fx, lim), 'limiter in the master path');
  assert.equal(D.aus.length, 0);
  const zuD = c.knoten.filter((n) => n.aus.includes(D)); assert.equal(zuD.length, 1, 'one node feeds the speakers');
  // reverb: one convolver, own normalisation (energy ≈ 1 per channel)
  const hall = c.knoten.filter((n) => n.art === 'hall'); assert.equal(hall.length, 1); assert.equal(hall[0].normalize, false);
  for (let ch = 0; ch < 2; ch++) { const d = hall[0].buffer.getChannelData(ch); let e = 0; for (const x of d) e += x * x; assert.ok(e > 0.9 && e < 1.1, 'IR energy ' + e); }
  // volume sits before the limiter
  k.laut(0.5); assert.equal(k.master.gain.value, 0.4);
});

test('every public sound runs, every source is stopped and reaches the speakers', () => {
  const k = neu(), c = k.ctx, D = c.destination;
  const auf = [['schuss'], ['einschlag', 5], ['einschlag', 80], ['nachladen'], ['leer'], ['regen', 0.5], ['explosion', 3, 1], ['explosion', 60, 2.2], ['explosion', 200, 3],
    ['roboSchuss', 20], ['aua'], ['blech', 2], ['blech', 40, true], ['triebwerk', 0.6], ['luke', 30], ['zischen', 10], ['marker', false], ['marker', true, true],
    ['roboter', 'laeufer', 10], ['roboter', 'spaeher', 10], ['roboter', 'brecher', 10], ['roboter', 'krabbler', 10], ['roboter', 'koloss', 10], ['warnung', 10],
    ['funk'], ['fanfare'], ['geschafft'], ['sammeln'], ['gefallen'], ['bruellen', 50, true], ['taumeln'], ['schwung', true], ['faust', true], ['geblockt'], ['erdstoss', true],
    ['ansturm'], ['blitzTakt'], ['blitzSummen', true], ['blitzsprung'], ['donner', true], ['schweben', true], ['ausweichen'], ['superBereit'], ['superkraft'], ['superEnde'],
    ['flinte'], ['kette'], ['hakenFest'], ['zuendflamme'], ['flammen', true], ['froststrahl', true], ['gefriert'], ['klirr'], ['zapfen'], ['eisbahn'], ['eiswand'],
    ['niete'], ['kanone'], ['aufbau'], ['abbau'], ['mine'], ['turmSchuss', 10], ['gewehr'], ['tarnung', true], ['tarnung', false], ['zeitlupe', true],
    ['schritt', 'stein', 1], ['schritt', 'holz', 1.2], ['schritt', 'nass', 0.85], ['landung', 0.8], ['roboSchritt', false, 8], ['roboSchritt', true, 20],
    ['sirene', true], ['sirene', false], ['polizei', true, 0.5], ['polizei', false], ['flak', 150], ['stromAn'], ['strom'], ['sieg'], ['musik', 1], ['musik', 2]];
  for (const [m, ...a] of auf) { assert.equal(typeof k[m], 'function', m); k[m](...a); c.currentTime += 0.2; }
  clearInterval(k.m.uhr);
  const quellen = c.knoten.filter((n) => n instanceof Quelle);
  assert.ok(quellen.length > 300);
  for (const q of quellen) {
    assert.ok(q.an !== undefined, q.art + ' never started');
    const modulation = q.aus.every((z) => z instanceof Param) || q.aus.every((z) => z instanceof Knoten && z.aus.every((y) => y instanceof Param));
    if (!modulation) assert.ok(erreicht(q, D), q.art + ' does not reach the speakers');
    if (!q.loop && q.art === 'puffer') assert.ok(q.aus_t > q.an, 'one-shot noise without stop');
  }
});

test('distance model: quieter, darker and further away = gone; voice cap drops a pile of equal hits', () => {
  const k = neu();
  assert.ok(k._nah(0, 90) === 1 && k._nah(30, 90) > k._nah(60, 90) && k._nah(89, 90) < 0.03);
  const f = (w) => k._kanal(w, 90).aus[0].frequency.value;
  assert.ok(f(20) > f(50) && f(50) > f(80) && f(80) > 900);
  assert.equal(k._kanal(95, 90), null);
  const vor = k.ctx.knoten.length; k.blech(60); const eins = k.ctx.knoten.length - vor;
  for (let i = 0; i < 6; i++) k.blech(60);
  assert.equal(k.ctx.knoten.length - vor, eins, 'same-frame hits are capped');
  k.blech(5);   // clearly louder (nearer): still plays
  assert.ok(k.ctx.knoten.length - vor > eins);
  // a pressure-tank blast (2.2) right after a small pop at the same spot still plays
  k.explosion(5, 0.35); const n1 = k.ctx.knoten.length; k.explosion(5, 2.2);
  assert.ok(k.ctx.knoten.length > n1, 'big blast not swallowed by the cap');
  // one-shot sounds stop every source they start (noise layers loop, so a missing stop would play forever)
  const v2 = k.ctx.knoten.length; k.schuss(); k.explosion(30, 3); k.luke(10); k.stromAn(); k.schritt('nass');
  for (const q of k.ctx.knoten.slice(v2)) if (q instanceof Quelle) assert.ok(q.aus_t > q.an, q.art + ' without stop');
});

test('ducking: effects and boss music go down ~7.5 dB for the line and come back; 0 = back now', () => {
  const k = neu(), g = k.duckFx.gain, v = k._fxPegel;
  k.ducken(2, 3);
  assert.deepEqual(g.ev.map((e) => e[0] + e[2]), ['ziel2', 'ziel5']);
  assert.ok(Math.abs(g.ev[0][1] / v - 0.42) < 1e-9 && g.ev[1][1] === v);
  k.ducken(2.5, 0);
  assert.deepEqual(g.ev.map((e) => e[1]), [v * 0.42, v]);
  assert.equal(k.bgm.gain.ev.at(-1)[1], 1);
});

test('voice: radio lines click at start and end, the duck follows the line, a skip stops clicks and releases the duck', async () => {
  const k = neu(), s = new Stimme(k), c = k.ctx, rufe = [];
  k.duck = (t, d) => rufe.push(['musik', t, d]);
  const fu = stimmKey('mara', 'Hello'), nah = stimmKey('funke', 'Hi');
  s.kopf = { liste: { [fu]: [0, 4, 2, 1], [nah]: [4, 4, 1.5] }, daten: 0 }; s.puffer = new ArrayBuffer(8);
  const vor = c.knoten.length;
  assert.ok(s.sag('mara', 'Hello'));
  await new Promise((r) => setTimeout(r, 0));
  const neuQ = c.knoten.slice(vor).filter((n) => n instanceof Quelle);
  assert.equal(neuQ.length, 3, 'voice + two clicks');
  const [stimme, auf, zu] = neuQ;
  assert.ok(auf.an === stimme.an && zu.an > stimme.an + 1.9 && zu.aus_t < stimme.an + 2 + 0.15, 'clicks inside the lead-in and the gap');
  assert.ok(rufe.length === 1 && Math.abs(rufe[0][2] - 2.2) < 1e-9, 'music ducked for the line');
  assert.equal(k.duckFx.gain.ev.at(-1)[2], stimme.an + 2.2);
  s.weiter();
  assert.ok(zu.aus_t <= c.currentTime + 1e-9 && stimme.aus_t !== undefined, 'skip stops the voice and the end click');
  assert.equal(k.duckFx.gain.ev.at(-1)[1], k._fxPegel); assert.equal(rufe.length, 2);
  // a near voice: no click
  const vor2 = c.knoten.length; s.sag('funke', 'Hi'); await new Promise((r) => setTimeout(r, 0));
  assert.equal(c.knoten.slice(vor2).filter((n) => n instanceof Quelle).length, 1);
});

test('game-feel sounds (gefuehlklang.js) all run and reach the speakers; UI ones go to the ui bus', async () => {
  const { TOENE } = await import('../quelle/gefuehlklang.js');
  const k = neu(), c = k.ctx, D = c.destination;
  for (const [m, ...a] of [['sprung'], ['sprint'], ['heil'], ['fund'], ['waffe'], ['gerettet'], ['panzer'], ['serie', 2], ['serie', 7], ['heiss'], ['ziel'], ['klick'], ['ueber']]) {
    const vor = c.knoten.length; TOENE[m](k, ...a); c.currentTime += 0.3;
    assert.ok(c.knoten.length > vor, m + ' made no sound');
  }
  clearInterval(k.m && k.m.uhr);
  for (const q of c.knoten.filter((n) => n instanceof Quelle)) { assert.ok(q.an !== undefined); assert.ok(erreicht(q, D), q.art + ' silent'); }
});

test('layer cap: a pile of blasts in one instant stops at the cap, UI sounds still play, slots free up later', () => {
  const k = neu(), c = k.ctx;
  for (let i = 0; i < 200; i++) k._stoss(0.5, 800, 0.1, 'lowpass', 1, { ziel: k.fx });
  assert.equal(k.stimmen.laufend(c.currentTime), 96);
  const vor = c.knoten.length; k._stoss(0.5, 800, 0.1); assert.equal(c.knoten.length, vor, 'over the cap: dropped');
  k.marker(true); assert.ok(c.knoten.length > vor, 'hit marker still plays');
  c.currentTime += 1; const n = c.knoten.length; k._stoss(0.5, 800, 0.1); assert.ok(c.knoten.length > n, 'free again once they ended');
});
