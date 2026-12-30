// Töne, im Browser erzeugt (keine Dateien). Mischpult:
//   Schicht → Kanal (Entfernung: leiser, dumpfer, mehr Hall) → fx → sanfter Kompressor → Ducking (unter Stimmen −7,5 dB)
//   → aus (dazu Musik, Stimmen, Oberfläche) → Lautstärke → Limiter (−1,5 dBFS) → Lautsprecher.
// Ein gemeinsamer Hall (Straße), dessen Impuls hier im Code entsteht. Rauschpuffer einmal angelegt, dann nur wiederverwendet.
import { Stimmen } from './gefuehl.js';
import { Mischer, ordneKlang, BUDGET, RESERVE } from './audiomixer.js';
const DUCK = 0.42, SCHICHTEN = BUDGET.hoch + RESERVE;   // slots; the mixer says how many a priority may use (UI layers always play)

export class Klang {
  constructor() { this.ctx = null; this.pegel = 0.7; this._zuletzt = {}; this.ort = { dach: 0, eng: 0.4, weit: 12 }; this.stimmen = new Stimmen(SCHICHTEN); this.mix = new Mischer(); this.gruppe = 'waffen'; this.prio = 70; ordneKlang(this); }

  // was in fn an Schichten entsteht, läuft in dieser Gruppe mit dieser Priorität
  als(gruppe, prio, fn) {
    const g = this.gruppe, p = this.prio; this.gruppe = gruppe; this.prio = prio;
    try { return fn(); } finally { this.gruppe = g; this.prio = p; }
  }
  _faktor() { return this.mix.faktor(this.gruppe, this.ctx.currentTime); }
  // Regler der Gruppen (0..1); Musik und Stimmen haben eigene Knoten
  regler(name, v) { this.mix.setze(name, v); this._busse(); }
  ducke(was, dauer) { if (!this.ctx) return; this.mix.ducke(was, this.ctx.currentTime, dauer); this._busse(dauer); }
  _busse(dauer = 0) {
    if (!this.ctx || !this.musikBus) return;
    const t = this.ctx.currentTime, p = this.musikBus.gain;
    p.cancelScheduledValues(t); p.setTargetAtTime(this.mix.faktor('musik', t), t, 0.08);
    if (dauer) p.setTargetAtTime(this.mix.pegel.musik, t + dauer, 0.4);
    this.stimmenBus.gain.setTargetAtTime(this.mix.pegel.stimmen, t, 0.05);
  }
  // Grafikstufe: Budget, und auf den schwächsten Geräten kein Hall
  stufe(s) { this.mix.stufe(s); if (this.hallIn) this.hallIn.gain.value = s === 'kartoffel' ? 0 : 1; }

  // Lautstärke 0..1
  laut(v) { this.pegel = v; if (this.ctx) this.master.gain.value = v * 0.8; }

  // Muss aus einem Klick heraus aufgerufen werden, sonst bleibt der Browser stumm.
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const c = this.ctx = new AC(), neu = (ziel, v = 1) => { const g = c.createGain(); g.gain.value = v; g.connect(ziel); return g; };
      const [lim, limTrim] = this._komp(-1.5, 0, 20, 0.002, 0.12);   // nothing clips, however many blasts overlap
      lim.connect(neu(c.destination, limTrim));
      this.master = neu(lim, this.pegel * 0.8);
      this.aus = neu(this.master);   // the mix: music (musik.js) and voices (stimme.js) plug in here
      this.ui = neu(this.aus);       // hit markers and jingles: dry, never ducked
      this.musikBus = neu(this.aus, this.mix.pegel.musik); this.stimmenBus = neu(this.aus, this.mix.pegel.stimmen);
      this.bgm = neu(this.musikBus);   // the boss music below: ducked like the effects
      const [glue, glueTrim] = this._komp(-4, 8, 2.5, 0.008, 0.25);  // slow attack: the transients keep their punch
      this._fxPegel = glueTrim; this.duckFx = neu(this.aus, glueTrim); this.dumpf = c.createBiquadFilter(); this.dumpf.type = 'lowpass'; this.dumpf.Q.value = 0; this.dumpf.frequency.value = 22000; glue.connect(this.dumpf); this.dumpf.connect(this.duckFx);
      this.fx = neu(glue);
      // der Druck der Waffen: ihre tiefen Schichten laufen durch eine Sättigung. Die Obertöne hört man auch aus kleinen Lautsprechern.
      this.druck = this.fx;
      if (c.createWaveShaper) {
        const sa = c.createWaveShaper(), kurve = new Float32Array(1024);
        for (let i = 0; i < 1024; i++) kurve[i] = Math.tanh(3 * (i / 511.5 - 1));
        sa.curve = kurve; sa.oversample = '2x'; sa.connect(neu(this.fx, 0.62)); this.druck = neu(sa, 1.3);
      }
      const hall = c.createConvolver(); hall.normalize = false; hall.buffer = this._hallImpuls(c); hall.connect(this.fx);
      this.hallIn = neu(hall, this.mix.budget === BUDGET.kartoffel ? 0 : 1);
      // noise, made once: white, and crackle (sparse pops: embers, sparks, grit, debris)
      const n = c.sampleRate * 2, puffer = this.rauschen = c.createBuffer(1, n, c.sampleRate), d = puffer.getChannelData(0), kn = this.knister = c.createBuffer(1, n, c.sampleRate), dk = kn.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      for (let i = 0; i < n - 32; i++) if (Math.random() < 0.004) { const a = (Math.random() < 0.5 ? -1 : 1) * (0.25 + 0.75 * Math.random() ** 2); for (let j = 0; j < 32; j++) dk[i + j] += a * Math.exp(-j / 4) * (Math.random() * 2 - 1); }
      if (c.state === 'suspended') c.resume().catch(() => {});
      // ein verdeckter Tab schweigt
      if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { (document.hidden ? c.suspend() : c.resume()).catch(() => {}); });
    } catch (e) { this.ctx = null; }
  }

  // DynamicsCompressor adds its own make-up gain (spec: (1 / gain at 0 dBFS)^0.6); the trim takes it out again
  _komp(thr, knee, ratio, attack, release) {
    const k = this.ctx.createDynamicsCompressor();
    k.threshold.value = thr; k.knee.value = knee; k.ratio.value = ratio; k.attack.value = attack; k.release.value = release;
    const u = -thr, red = u <= 0 ? 0 : u < knee ? (1 - 1 / ratio) * u * u / (2 * knee) : (1 - 1 / ratio) * (u - knee / 2);
    return [k, Math.pow(10, -0.6 * red / 20)];
  }

  // street reverb: early reflections off the facades, the slap from across the street (~95 ms), a short dark tail
  // (RT60 ≈ 0.6 s). Energy 1 in total, so a send level is the wet/dry ratio. Left and right differ (width).
  _hallImpuls(c) {
    const sr = c.sampleRate, n = Math.floor(sr * 0.7), b = c.createBuffer(2, n, sr), z = () => Math.random() * 2 - 1;
    const reflexe = [[9, 0.07], [16, 0.06], [23, 0.06], [34, 0.05], [52, 0.05], [95, 0.2], [148, 0.07]];
    for (let k = 0; k < 2; k++) {
      const d = b.getChannelData(k); let tp = 0, e = 0;
      for (let i = 0; i < n; i++) { const t = i / sr; tp += (z() - tp) * (0.5 - 0.38 * Math.min(1, t / 0.45)); d[i] = tp * Math.min(1, t / 0.015) * Math.exp(-t / 0.09); e += d[i] * d[i]; }
      for (let i = 0, s = Math.sqrt(0.44 / e); i < n; i++) d[i] *= s;
      for (const [ms, w] of reflexe) {   // each reflection a 2.5 ms diffuse burst (no metallic comb)
        const i0 = Math.round((ms * (k ? 1.08 : 1) + k * 0.7) * sr / 1000), m = Math.round(sr * 0.0025), x = [];
        let ex = 0; for (let i = 0; i < m; i++) { x.push(z() * Math.exp(-3 * i / m)); ex += x[i] * x[i]; }
        for (let i = 0, s = Math.sqrt(w / ex); i < m && i0 + i < n; i++) d[i0 + i] += x[i] * s;
      }
    }
    return b;
  }

  // distance model, one for all: weit (m) against the method's range R → level (1 − x)^1.3, a low-pass that closes
  // with distance (16 kHz → 1 kHz) and more reverb the further away. _kanal: the node one sound's layers plug into.
  _nah(weit, R) { return Math.pow(1 - Math.min(1, Math.max(0, weit / R)), 1.3); }
  // seite: −1 links … 1 rechts
  _kanal(weit = 0, R = 1, hall = 0.12, seite = 0) {
    const c = this.ctx, x = Math.min(1, Math.max(0, weit / R)), l = this._nah(weit, R);
    if (l < 0.03) return null;
    const g = c.createGain(); g.gain.value = l;
    let aus = g;
    if (x > 0.02) { aus = c.createBiquadFilter(); aus.type = 'lowpass'; aus.frequency.value = 16000 * Math.pow(0.065, x); aus.Q.value = -3; g.connect(aus); }
    if (seite && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, seite)); aus.connect(p); aus = p; }
    aus.connect(this.fx);
    if (hall > 0) { const s = c.createGain(); s.gain.value = hall * (0.6 + 1.6 * x); aus.connect(s); s.connect(this.hallIn); }
    return g;
  }
  // voice cap: the same kind at most every `abstand` s (a clearly louder one still cuts in)
  _frei(art, abstand, l = 1) {
    const t = this.ctx.currentTime, z = this._zuletzt[art];
    if (z && t - z.t < abstand && l < z.l * 1.4) return false;
    this._zuletzt[art] = { t, l }; return true;
  }
  // a voice talks from t for dauer s: effects and boss music step back (−7.5 dB); dauer 0 = come back now
  ducken(t, dauer) {
    if (!this.ctx) return;
    for (const [p, v] of [[this.duckFx.gain, this._fxPegel], [this.bgm.gain, 1]]) {
      p.cancelScheduledValues(t);
      if (dauer > 0) { p.setTargetAtTime(v * DUCK, t, 0.05); p.setTargetAtTime(v, t + dauer, 0.3); } else p.setTargetAtTime(v, t, 0.12);
    }
  }

  // layers. o: { ziel (node, default fx), bei (s from now), an (attack s), halt (hold s), bis (filter sweep end Hz),
  // gleit (pitch sweep s), tp (low-pass Hz for a tone), puffer (noise buffer) }
  _huelle(p, t, laut, dauer, o) {
    const an = o.an || 0, halt = o.halt || 0; laut = Math.max(laut, 0.0002);
    if (an) { p.setValueAtTime(0.0001, t); p.exponentialRampToValueAtTime(laut, t + an); } else p.setValueAtTime(laut, t);
    if (halt) p.setValueAtTime(laut, t + an + halt);
    p.exponentialRampToValueAtTime(Math.min(0.0008, laut * 0.01), t + Math.max(dauer, an + halt + 0.01));
    return t + Math.max(dauer, an + halt + 0.01) + 0.02;
  }
  // a free layer until the envelope ends? (UI sounds skip the cap: hit markers must never drop out)
  _platz(o, t, dauer) {
    if (o.ziel === this.ui) return true;
    const jetzt = this.ctx.currentTime;
    return this.stimmen.laufend(jetzt) < this.mix.grenze(this.prio) && this.stimmen.frei(jetzt, t + Math.max(dauer, (o.an || 0) + (o.halt || 0)) + 0.03);
  }
  _stoss(dauer, freq, laut, art = 'bandpass', guete = 1, o = {}) {
    const c = this.ctx, t = c.currentTime + (o.bei || 0);
    laut *= this._faktor();
    if (laut <= 0 || !this._platz(o, t, dauer)) return;
    const q = c.createBufferSource(); q.buffer = o.puffer || this.rauschen; q.loop = true;
    const f = c.createBiquadFilter(); f.type = art; f.frequency.setValueAtTime(freq, t); f.Q.value = guete;
    if (o.bis) f.frequency.exponentialRampToValueAtTime(o.bis, t + dauer);
    const g = c.createGain(), ende = this._huelle(g.gain, t, laut, dauer, o);
    q.connect(f); f.connect(g); g.connect(o.ziel || this.fx);
    q.start(t, Math.random() * 1.5); q.stop(ende);
  }
  _ton(form, f0, f1, dauer, laut, o = {}) {
    const c = this.ctx, t = c.currentTime + (o.bei || 0);
    laut *= this._faktor();
    if (laut <= 0 || !this._platz(o, t, dauer)) return;
    const s = c.createOscillator(); s.type = form; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + (o.gleit || dauer));
    const g = c.createGain(), ende = this._huelle(g.gain, t, laut, dauer, o);
    if (o.tp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.tp; s.connect(f); f.connect(g); } else s.connect(g);
    g.connect(o.ziel || this.fx);
    s.start(t); s.stop(ende);
  }
  // struck metal: inharmonic partials, the higher ones quieter and shorter
  _metall(fs, dauer, laut, o = {}) { fs.forEach((f, i) => this._ton('sine', f, f * 0.996, dauer / (1 + i * 0.6), laut / (1 + i * 0.35), o)); }

  // Justin, 30. Dezember: „die Schüsse müssen sich krasser anhören“. Diese vier Schichten liegen unter jeder Heldenwaffe:
  // Peitschenknall, Schlag in die Magengrube, gesättigtes Bellen und eine Fahne, die durch die Straße rollt.
  // stark: Wucht (Gewehr = 1), hoch: Tonhöhe (kleine Waffen höher, schwere tiefer)
  wumms(stark = 1, hoch = 1) {
    if (!this.ctx) return;
    const v = hoch * (0.95 + Math.random() * 0.1), druck = { ziel: this.druck }, k = this._kanal(0, 1, 0.3);
    stark *= 0.8;
    this._ton('sine', 190 * v, 40 * v, 0.22, 0.75 * stark, druck);
    this._stoss(0.09, 1100 * v, 0.6 * stark, 'lowpass', 0.8, { ...druck, bis: 160 });
    this._stoss(0.016, 4200 * v, 0.7 * stark, 'highpass', 0, { ziel: k });
    this._stoss(0.36, 1500 * v, 0.17 * stark, 'bandpass', 0.6, { ziel: k, an: 0.012, bis: 320 });
  }

  // Funke's ember rifle: crack (transient) + thump (the bass of every shot, bible) + a falling hiss and crackle of embers
  schuss() {
    if (!this.ctx) return;
    this.letzterSchuss = this.ctx.currentTime;   // the music hears the fight
    const v = 0.94 + Math.random() * 0.12, R = this.ort, k = this._kanal(0, 1, 0.12 + 0.5 * R.dach + 0.12 * R.eng), o = { ziel: k };
    // where the shot is fired: indoors it booms, in a street canyon it slaps back from the walls, in the open it stays dry
    if (R.dach > 0.5) this._stoss(0.16, 260, 0.2, 'lowpass', 0, o);
    else if (R.eng > 0.3) this._stoss(0.1, 1500 * v, 0.1 * R.eng, 'bandpass', 1, { ziel: k, bei: Math.min(0.22, 0.03 + R.weit / 170) });
    this.wumms(1);
    this._stoss(0.012, 3600 * v, 0.4, 'highpass', 0, o); this._ton('sine', 170 * v, 48, 0.12, 0.36, o); this._stoss(0.07, 650 * v, 0.34, 'lowpass', 0, o);
    this._stoss(0.26, 5600 * v, 0.12, 'bandpass', 0.8, { ziel: k, an: 0.006, bis: 2300 });
    this._stoss(0.16, 2800, 0.2, 'highpass', 0, { ziel: k, puffer: this.knister, bei: 0.012 });
  }
  // a bullet hits the street: tick, impact, grit falling
  einschlag(weit) {
    if (!this.ctx) return;
    const l = this._nah(weit, 90); if (l < 0.03 || !this._frei('einschlag', 0.025, l)) return;
    const k = this._kanal(weit, 90, 0.1), o = { ziel: k };
    this._stoss(0.008, 4200, 0.28, 'highpass', 0, o); this._stoss(0.1, 1400 + Math.random() * 900, 0.26, 'bandpass', 2, o); this._ton('triangle', 300, 90, 0.07, 0.1, o);
    this._stoss(0.2, 1800, 0.12, 'bandpass', 1, { ziel: k, puffer: this.knister, bei: 0.02 });
  }
  nachladen() {
    if (!this.ctx) return;
    this._stoss(0.04, 3200, 0.3, 'bandpass', 4);
    setTimeout(() => { if (this.ctx) { this._stoss(0.05, 1800, 0.35, 'bandpass', 5); this._ton('sine', 500, 1400, 0.25, 0.07); } }, 900);
  }
  leer() { if (this.ctx) this._stoss(0.03, 2400, 0.2, 'bandpass', 6); }
  // --- Kampf
  // blast: crack (transient), punch + sub (body), a roar that darkens, crackle and falling debris (tail).
  // gross scales the low end and the tail; from 2 on (pressure tanks, landings) the metal groans as well
  explosion(weit, gross = 1) {
    if (!this.ctx) return;
    const l = this._nah(weit, 170); if (l < 0.03 || !this._frei('explosion', 0.05, l * Math.min(3, gross))) return;   // size counts: a tank blast cuts through a small pop
    const k = this._kanal(weit, 170, 0.2), o = { ziel: k }, g = Math.min(3, gross), v = 0.9 + Math.random() * 0.2;
    this._stoss(0.02, 1400, 0.5, 'highpass', 0, o); this._ton('sine', 150 * v, 50, 0.14, 0.45, { ziel: k, gleit: 0.08 }); this._ton('sine', 62 * v, 26, 0.4 + 0.25 * g, 0.28 + 0.1 * g, o);
    this._stoss(0.45 + 0.3 * g, 900, 0.75, 'lowpass', 0, { ziel: k, bis: 160 });
    this._stoss(0.5 + 0.35 * g, 2200, 0.24, 'bandpass', 0.7, { ziel: k, puffer: this.knister, bei: 0.03 });
    for (let i = 0, n = Math.round(2 + 1.5 * g); i < n; i++) this._stoss(0.05, 1600 + Math.random() * 3200, 0.07, 'bandpass', 5, { ziel: k, bei: 0.22 + Math.random() * (0.35 + 0.3 * g) });
    if (g >= 2) this._metall([170 * v, 283 * v, 446 * v], 0.7, 0.07, { ziel: k, bei: 0.04 });
  }
  roboSchuss(weit) {
    if (!this.ctx) return;
    if (weit < 80) this.letzterSchuss = this.ctx.currentTime;
    const l = this._nah(weit, 85); if (l < 0.03 || !this._frei('roboSchuss', 0.03, l)) return;
    const o = { ziel: this._kanal(weit, 85, 0.15) };
    this._stoss(0.008, 3500, 0.1, 'highpass', 0, o); this._ton('square', 640, 150, 0.12, 0.085, o); this._ton('sine', 170, 55, 0.13, 0.2, o); this._stoss(0.05, 1500, 0.11, 'bandpass', 2, o);
  }
  // panic (Justin, 10 Dec): a robot takes aim at you – a short rising servo whine, louder the closer it is
  anlegen(weit) {
    if (!this.ctx) return;
    const l = this._nah(weit, 45); if (l < 0.05 || !this._frei('anlegen', 0.12, l)) return;
    const o = { ziel: this._kanal(weit, 45, 0.14) };
    this._ton('sawtooth', 380, 1500, 0.32, 0.05, o); this._ton('sine', 760, 2900, 0.3, 0.04, o);
  }
  // a heavy hit on you: a dull thump and a ringing in the ears that fades
  schwerTreffer(stark) {
    if (!this.ctx) return;
    const s = Math.min(1, stark);
    this._ton('sine', 70, 35, 0.35, 0.5 * s); this._stoss(0.25, 300, 0.45 * s, 'lowpass');
    if (s > 0.5) this._ton('sine', 4300, 4250, 1.6, 0.035 * s, { an: 0.02 });
    if (this.duck) this.duck(0.5 * s, 1.2);
  }
  // low health: a heartbeat, double thump, faster the lower it gets
  herz(stark) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime; if (t < (this._herzBis || 0)) return;
    const schlag = this.herzTakt ? this.herzTakt(stark > 0.5) : null, b = schlag === null ? 0 : Math.max(0, schlag - t);   // it beats in time with the music
    this._herzBis = b || schlag !== null ? t + b + 0.12 : t + 1.05 - 0.45 * stark;
    const o = { ziel: this.ui };
    this._ton('sine', 58, 40, 0.16, 0.5 * stark, { ...o, bei: b }); this._ton('sine', 52, 36, 0.14, 0.38 * stark, { ...o, bei: b + 0.2 });
  }
  aua() { if (this.ctx) { this._ton('sawtooth', 170, 60, 0.2, 0.22); this._stoss(0.12, 480, 0.34, 'lowpass'); } }
  // bullet on a robot: a metallic tick (click + ringing plate + small punch); a kill bangs harder (clank, deep ring, thud, rattle)
  blech(weit, tot = false) {
    if (!this.ctx) return;
    const l = this._nah(weit, 90); if (l < 0.03 || !this._frei(tot ? 'blechTot' : 'blech', 0.03, l)) return;
    const k = this._kanal(weit, 90, 0.1), o = { ziel: k }, v = 0.95 + Math.random() * 0.1;
    if (!tot) {
      this._stoss(0.006, 5000, 0.34, 'highpass', 0, o); this._metall([2150 * v, 3370 * v, 5230 * v], 0.1, 0.075, o);
      this._stoss(0.05, 2400 * v, 0.16, 'bandpass', 3, o); this._ton('sine', 180 * v, 80, 0.07, 0.15, o);
      return;
    }
    this._stoss(0.012, 3500, 0.45, 'highpass', 0, o); this._stoss(0.2, 900 * v, 0.45, 'bandpass', 1, o); this._ton('sine', 95, 38, 0.26, 0.32, o);
    this._metall([610 * v, 1010 * v, 1590 * v, 2480 * v], 0.4, 0.09, o);
    this._stoss(0.32, 2600, 0.2, 'bandpass', 1.2, { ziel: k, puffer: this.knister, bei: 0.04 });
  }
  // Landeschiffe: tiefes Triebwerksdröhnen (Dauerton, l = 0..1) und das Zischen der Luke
  triebwerk(l) { this._dauer('schiffTon', 170, 0.7, 0.55 * l, l > 0.02, 'lowpass'); this._dauer('schiffPfeifen', 1300, 3, 0.05 * l, l > 0.15, 'bandpass'); }
  // Skyhook hatch: latch click and clunk, a falling pneumatic hiss with a servo under it, then the hatch hits its stop
  luke(weit) {
    if (!this.ctx) return;
    const k = this._kanal(weit, 90, 0.16); if (!k) return;
    const o = { ziel: k }, spaet = { ziel: k, bei: 0.5 };
    this._stoss(0.012, 2500, 0.26, 'highpass', 0, o); this._ton('sine', 120, 55, 0.18, 0.2, o); this._stoss(0.1, 500, 0.2, 'lowpass', 0, o);
    this._stoss(0.6, 3200, 0.3, 'bandpass', 0.8, { ziel: k, bei: 0.04, an: 0.03, bis: 1100 });
    this._ton('triangle', 170, 260, 0.4, 0.06, { ziel: k, bei: 0.08, an: 0.05 });
    this._metall([330, 520, 790], 0.25, 0.07, spaet); this._ton('sine', 95, 45, 0.12, 0.2, spaet);
  }
  // a pressure tank venting: a jet of gas, a whistle that climbs, the tank groaning
  zischen(weit) {
    if (!this.ctx) return;
    const k = this._kanal(weit, 50, 0.12); if (!k) return;
    this._stoss(0.45, 5200, 0.28, 'highpass', 0, { ziel: k, an: 0.015 }); this._stoss(0.4, 2400, 0.1, 'bandpass', 6, { ziel: k, an: 0.04, bis: 3800 });
    this._metall([410, 655], 0.35, 0.05, { ziel: k, bei: 0.05 });
  }
  // hit confirm (dry, never ducked): a soft tick; a kill adds a bright chime; head/core hits a crisp plate "tink" on top
  marker(tot, kopf = false) {
    if (!this.ctx || !this._frei(tot ? 'markerTot' : 'marker', tot ? 0.05 : 0.03, kopf ? 2 : 1)) return;
    const o = { ziel: this.ui };
    this._stoss(0.008, 2800, tot ? 0.12 : 0.09, 'bandpass', 1.5, o);
    if (tot) { this._ton('triangle', 1250, 1320, 0.12, 0.15, o); this._ton('sine', 2500, 2560, 0.18, 0.05, o); }
    else this._ton('triangle', 950, 1080, 0.045, 0.1, o);
    if (kopf) { this._metall([2350, 3620, 5300], 0.12, 0.07, o); this._ton('sine', 520, 300, 0.04, 0.07, o); }
  }
  // Jeder Robotertyp hat ein eigenes Geräusch (Bibel); der gefährlichste (Brecher) ist am lautesten.
  roboter(art, weit) {
    if (!this.ctx) return;
    const k = this._kanal(weit, 45, 0.1); if (!k) return;
    const o = { ziel: k };
    if (art === 'laeufer') { this._stoss(0.05, 1900, 0.12, 'bandpass', 5, o); this._ton('square', 420, 300, 0.05, 0.03, { ziel: k, bei: 0.06 }); }   // Servo-Tritt im Takt
    else if (art === 'spaeher') this._ton('sawtooth', 880, 940, 0.35, 0.035, o);                                                                     // Surren
    else if (art === 'brecher') { this._stoss(0.18, 140, 0.4, 'lowpass', 1, o); this._ton('square', 70, 48, 0.25, 0.1, o); this._ton('sine', 1040, 1040, 0.22, 0.07, o); }   // heavy step + the reversing-truck beep (player's table)
    else if (art === 'trooper' || art === 'engineer') this._stoss(0.05, 1300, 0.1, 'bandpass', 3, o);
    else if (art === 'bulwark') { this._stoss(0.12, 220, 0.3, 'lowpass', 1, o); this._ton('square', 90, 60, 0.12, 0.05, o); }
    else if (art === 'hound') for (let i = 0; i < 2; i++) this._stoss(0.025, 3400, 0.09, 'bandpass', 4, { ziel: k, bei: i * 0.09 });
    else if (art === 'drifter') this._ton('sine', 210, 160, 0.45, 0.05, o);
    else if (art === 'goliath') { this._stoss(0.25, 90, 0.4, 'lowpass', 1, o); this._ton('sine', 52, 40, 0.5, 0.2, o); }
    else if (art === 'krabbler') for (let i = 0; i < 3; i++) this._stoss(0.02, 5200, 0.07, 'highpass', 1, { ziel: k, bei: i * 0.045 });            // Klackern
    else if (art === 'koloss') this._ton('sine', 46, 40, 0.8, 0.22, o);                                                                              // Grollen
  }
  warnung(weit) { if (this.ctx) { const k = this._kanal(weit, 60, 0.1); if (k) this._ton('sawtooth', 220, 440, 0.3, 0.1, { ziel: k }); } }
  // a Screamer: for a few seconds the effects sound as if under water, then the world comes back
  taub(sek) { if (!this.ctx) return; const f = this.dumpf.frequency, t = this.ctx.currentTime; f.cancelScheduledValues(t); f.setValueAtTime(700, t); f.setValueAtTime(700, t + sek * 0.5); f.exponentialRampToValueAtTime(22000, t + sek); this._ton('sine', 3100, 3000, sek * 0.8, 0.03); }
  // AEGIS, Hollow and Goliath (aegis.js, goliath.js): every announced attack has a sound of its own
  aegis(art, weit) {
    if (!this.ctx) return;
    const boss = art.startsWith('boss_'), k = this._kanal(weit, boss ? 110 : 55, 0.14); if (!k) return;
    const o = { ziel: k }, t = (f, a, b, d, l, bei = 0) => this._ton(f, a, b, d, l, { ziel: k, bei }), s = (d, f, l, a = 'bandpass', q = 1, bei = 0) => this._stoss(d, f, l, a, q, { ziel: k, bei });
    switch (art) {
      case 'ausholen': t('sawtooth', 200, 520, 0.4, 0.1); break;
      case 'stoss': case 'hieb': s(0.18, 700, 0.35); t('sine', 140, 60, 0.15, 0.2); break;
      case 'bruch': this._metall([310, 495, 830], 0.6, 0.16, o); s(0.25, 1800, 0.3); break;
      case 'knurren': t('sawtooth', 95, 190, 0.6, 0.14); t('square', 48, 96, 0.6, 0.08); t('sine', 1500, 2300, 0.12, 0.05, 0.45); break;
      case 'sprung': s(0.3, 900, 0.3); t('sawtooth', 300, 700, 0.18, 0.08); break;
      case 'reparatur': for (let i = 0; i < 4; i++) t('triangle', 620 + i * 90, 700 + i * 90, 0.09, 0.07, i * 0.09); break;
      case 'aufbau': s(0.08, 1600, 0.3, 'bandpass', 5); t('square', 300, 600, 0.14, 0.08, 0.08); break;
      case 'riss': t('sine', 90, 340, 0.85, 0.16); t('triangle', 1900, 420, 0.8, 0.05); s(0.8, 3000, 0.08, 'highpass'); break;
      case 'rissAus': s(0.2, 2600, 0.3, 'highpass'); t('sine', 420, 70, 0.3, 0.18); break;
      case 'huepfen': s(0.1, 700, 0.2); break;
      case 'wanken': this._metall([240, 377, 610], 0.35, 0.1, o); t('sawtooth', 420, 120, 0.4, 0.08); break;
      case 'laser': t('sine', 700, 1900, 1.6, 0.07); for (let i = 0; i < 5; i++) t('square', 1500, 1500, 0.05, 0.05, 0.3 + i * (0.36 - i * 0.03)); break;
      case 'praezision': s(0.06, 3200, 0.6, 'highpass'); s(0.35, 500, 0.5, 'lowpass'); t('sine', 160, 45, 0.25, 0.3); break;
      case 'seil': s(0.12, 2400, 0.25); t('sawtooth', 180, 620, 0.8, 0.07, 0.1); break;
      case 'anlauf': t('sawtooth', 70, 210, 0.8, 0.2); s(0.7, 400, 0.2, 'lowpass'); break;
      case 'schrot': s(0.05, 2600, 0.8, 'highpass'); s(0.4, 420, 0.8, 'lowpass'); t('sine', 130, 38, 0.3, 0.35); break;
      case 'lueften': s(1.8, 4200, 0.22, 'highpass'); t('sine', 900, 300, 1.2, 0.05); break;
      case 'befehl': t('square', 880, 880, 0.08, 0.08); t('square', 1175, 1175, 0.14, 0.08, 0.12); break;
      case 'funkruf': for (let i = 0; i < 6; i++) t('square', i % 2 ? 990 : 740, i % 2 ? 990 : 740, 0.12, 0.07, i * 0.3); break;
      case 'zischen': s(0.5, 3600, 0.22, 'highpass'); t('triangle', 900, 1700, 0.45, 0.06); break;
      case 'kern': t('sine', 1600, 300, 0.25, 0.18); s(0.15, 2800, 0.3, 'highpass'); break;
      case 'teilung': s(0.3, 600, 0.4, 'lowpass'); t('triangle', 260, 900, 0.3, 0.12); break;
      case 'laden': t('sine', 180, 1300, 1.85, 0.12); t('sawtooth', 184, 1320, 1.85, 0.05); break;
      case 'schrei': t('sawtooth', 1700, 380, 1.1, 0.2); t('square', 1130, 260, 1.1, 0.1); s(0.8, 1800, 0.4); break;
      case 'schreiAus': t('sawtooth', 900, 90, 0.4, 0.12); break;
      case 'boss_ramme': t('sawtooth', 60, 190, 1.0, 0.22); t('square', 660, 660, 0.12, 0.08); t('square', 660, 660, 0.12, 0.08, 0.25); break;
      case 'boss_kanone': t('sawtooth', 300, 1200, 1.1, 0.09); t('sine', 600, 2400, 1.1, 0.05); break;
      case 'boss_stampf': t('sine', 120, 260, 0.8, 0.2); s(0.5, 500, 0.2, 'lowpass'); break;
      case 'boss_sperrfeuer': for (let i = 0; i < 4; i++) t('square', 520, 480, 0.2, 0.1, i * 0.45); break;
      case 'boss_verkeilt': s(0.5, 260, 0.6, 'lowpass'); this._metall([120, 205, 333], 0.7, 0.2, o); break;
      case 'boss_zu': s(0.2, 400, 0.4, 'lowpass'); this._metall([190, 300], 0.3, 0.12, o); break;
    }
  }
  funk() { this._folge([[1250, 0, 0.05], [1660, 70, 0.06]], 'sine', 0.04); }
  _folge(toene, form = 'triangle', laut = 0.12) { if (!this.ctx) return; for (const [f, ms, d] of toene) this._ton(form, f, f * 0.995, d || 0.22, laut, { ziel: this.ui, bei: ms / 1000 }); }
  fanfare() { this._folge([[392, 0], [523, 130], [659, 260], [784, 420, 0.5]], 'sawtooth', 0.09); }
  geschafft() { this._folge([[523, 0], [659, 110], [784, 220], [1047, 360, 0.6]], 'triangle', 0.14); }
  // the menu: a small mechanical click
  tick() { if (!this.ctx) return; this._stoss(0.012, 3400, 0.09, 'bandpass', 2.2); this._ton('square', 210, 150, 0.014, 0.03); }
  sammeln() { this._folge([[880, 0, 0.1], [1320, 70, 0.16]], 'sine', 0.12); }
  gefallen() { this._folge([[330, 0, 0.3], [247, 220, 0.3], [165, 460, 0.8]], 'sawtooth', 0.12); }
  // --- Bosskampf
  bruellen(weit, gross = false) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime, k = this._kanal(Math.min(weit, 84), 120, 0.25), d = gross ? 2.2 : 1.6;
    // tiefes, mechanisches Brüllen: zwei verstimmte Sägezähne mit Vibrato durch einen wandernden Tiefpass
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 6;
    f.frequency.setValueAtTime(200, t); f.frequency.linearRampToValueAtTime(900, t + 0.4); f.frequency.exponentialRampToValueAtTime(150, t + d);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    const vib = c.createOscillator(); vib.frequency.value = 13; const vt = c.createGain(); vt.gain.value = 9;
    vib.connect(vt);
    for (const [f0, typ] of [[62, 'sawtooth'], [93, 'sawtooth'], [41, 'square']]) {
      const o = c.createOscillator(); o.type = typ; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * 0.7, t + d);
      vt.connect(o.frequency); o.connect(f); o.start(t); o.stop(t + d + 0.05);
    }
    vib.start(t); vib.stop(t + d + 0.05);
    f.connect(g); g.connect(k);
    this._stoss(d * 0.8, 380, 0.35, 'lowpass', 1, { ziel: k });
    if (gross) this.explosion(weit, 2.5);
  }
  taumeln() { if (this.ctx) { this._ton('sawtooth', 300, 40, 0.9, 0.18); this._stoss(0.4, 2200, 0.25, 'bandpass', 3); this._folge([[1568, 0, 0.12], [1175, 90, 0.2]], 'triangle', 0.1); } }
  // --- Granit
  schwung(schwer) { if (this.ctx) { this._stoss(schwer ? 0.24 : 0.14, schwer ? 520 : 760, schwer ? 0.32 : 0.22, 'bandpass', 0.9); } }
  faust(kern) {
    if (!this.ctx) return;
    this._ton('sine', 140, 45, 0.16, 0.55); this._stoss(0.08, 380, 0.5, 'lowpass');
    this._stoss(0.06, 2400, 0.18, 'bandpass', 3);
    if (kern) this._ton('triangle', 900, 300, 0.2, 0.14);
  }
  geblockt() { if (this.ctx) { this._ton('triangle', 1350, 900, 0.22, 0.16); this._ton('square', 260, 120, 0.12, 0.1); this._stoss(0.1, 3000, 0.22, 'bandpass', 6); } }
  erdstoss(hoch) {
    if (!this.ctx) return;
    this._ton('sine', 70, 22, 0.9, 0.85); this._stoss(0.9, 180, 1.0, 'lowpass');
    this._stoss(0.35, 900, 0.35, 'bandpass', 0.8);
    if (hoch) this._ton('sawtooth', 110, 30, 0.6, 0.2);
  }
  ansturm() { if (this.ctx) { this._stoss(0.45, 300, 0.4, 'lowpass'); this._ton('sawtooth', 90, 55, 0.4, 0.14); } }
  // --- Volta
  blitzTakt() { if (this.ctx) { this._stoss(0.05, 3500 + Math.random() * 2500, 0.18, 'bandpass', 3); if (Math.random() < 0.4) this._ton('square', 1800 + Math.random() * 1200, 600, 0.05, 0.03); } }
  blitzSummen(an) {
    if (!this.ctx) return;
    if (!this.summen) {
      const c = this.ctx, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.value = 118; o2.type = 'square'; o2.frequency.value = 237;
      f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.2; g.gain.value = 0;
      o.connect(f); o2.connect(f); f.connect(g); g.connect(this.fx); o.start(); o2.start();
      this.summen = g;
    }
    this.summen.gain.setTargetAtTime(an ? 0.07 : 0, this.ctx.currentTime, 0.04);
  }
  blitzsprung() { if (this.ctx) { this._ton('sawtooth', 300, 2400, 0.12, 0.12); this._stoss(0.12, 4000, 0.25, 'highpass'); } }
  donner(hoch) {
    if (!this.ctx) return;
    this._stoss(0.06, 5000, 0.6, 'highpass');
    this._stoss(1.4, 140, 0.9, 'lowpass'); this._ton('sine', 80, 25, 1.1, 0.5);
    if (hoch) this._stoss(1.2, 90, 0.6, 'lowpass', 1, { bei: 0.18 });
  }
  schweben(an) { this._dauer('wind', 520, 0.7, 0.2, an, 'bandpass', 0.12); }
  ausweichen() { if (this.ctx) { this._stoss(0.22, 900, 0.22, 'bandpass', 0.8); this._ton('sine', 220, 120, 0.15, 0.06); } }

  // --- Dauerton aus gefiltertem Rauschen (Froststrahl, Zeitlupe): einmal anlegen, dann nur lauter und leiser
  _dauer(name, freq, guete, laut, an, art = 'bandpass', zeit = 0.06) {
    if (!this.ctx) return;
    if (!this[name]) {
      const c = this.ctx, q = c.createBufferSource(); q.buffer = this.rauschen; q.loop = true;
      const f = c.createBiquadFilter(); f.type = art; f.frequency.value = freq; f.Q.value = guete;
      const g = c.createGain(); g.gain.value = 0; g.filter = f; q.connect(f); f.connect(g); g.connect(this.fx); q.start();
      this[name] = g;
    }
    this[name].filter.frequency.setTargetAtTime(freq, this.ctx.currentTime, zeit);   // the hiss of the heat climbs
    this[name].gain.setTargetAtTime(an ? laut * this._faktor() : 0, this.ctx.currentTime, zeit);
  }
  // --- Superkraft
  superBereit() { this._folge([[660, 0, 0.12], [880, 90, 0.12], [1320, 180, 0.35]], 'triangle', 0.11); }
  superkraft() { if (!this.ctx) return; this._stoss(0.7, 220, 0.6, 'lowpass'); this._ton('sawtooth', 110, 660, 0.5, 0.16); this._folge([[523, 60, 0.2], [784, 160, 0.2], [1047, 260, 0.6]], 'sawtooth', 0.1); }
  superEnde() { if (this.ctx) this._ton('triangle', 700, 180, 0.4, 0.09); }
  // --- Haken
  flinte() { if (!this.ctx) return; this.wumms(1.2, 0.85); this._stoss(0.22, 900, 0.75, 'lowpass'); this._stoss(0.09, 3200, 0.45, 'highpass'); this._ton('square', 190, 45, 0.2, 0.3); this._stoss(0.04, 2200, 0.2, 'bandpass', 5, { bei: 0.19 }); this._stoss(0.05, 1500, 0.24, 'bandpass', 5, { bei: 0.3 }); }
  kette() { if (!this.ctx) return; for (let i = 0; i < 5; i++) this._stoss(0.03, 3800 + Math.random() * 2500, 0.16, 'bandpass', 7, { bei: i * 0.028 }); this._ton('sawtooth', 500, 1500, 0.14, 0.06); }
  hakenFest() { if (!this.ctx) return; this.kette(); this._ton('triangle', 1700, 900, 0.1, 0.16, { bei: 0.12 }); this._stoss(0.06, 2600, 0.3, 'bandpass', 6, { bei: 0.12 }); }
  // --- Frost
  // the pilot flame catching: a short gas hiss and a soft whump (Funke's ultimate, before the horn)
  zuendflamme() { if (this.ctx) { this._stoss(0.7, 3400, 0.22, 'highpass'); this._stoss(0.35, 500, 0.3, 'lowpass'); this._ton('sine', 90, 45, 0.3, 0.18); } }
  flammen(an) { this._dauer('flammTon', 420, 0.5, 0.55, an, 'lowpass'); this._dauer('flammZisch', 2600, 1.2, 0.08, an, 'bandpass'); }   // Funke's flamethrower roar
  froststrahl(an) { this._dauer('frostTon', 3400, 0.9, 0.16, an, 'highpass'); }
  gefriert() { if (!this.ctx) return; this._ton('triangle', 2400, 3600, 0.16, 0.1); this._stoss(0.18, 5200, 0.22, 'highpass'); }
  klirr(laut = 1) { if (!this.ctx) return; this._stoss(0.3, 6000, 0.4 * laut, 'highpass'); for (let i = 0; i < 4; i++) this._ton('triangle', 2200 + Math.random() * 2600, 1500, 0.09, 0.09 * laut, { bei: i * 0.035 }); }
  zapfen() { if (!this.ctx) return; this._ton('triangle', 1900, 500, 0.12, 0.16); this._stoss(0.1, 4200, 0.3, 'highpass'); }
  eisbahn() { if (!this.ctx) return; this._stoss(0.6, 2600, 0.24, 'bandpass', 0.8); this._ton('sine', 500, 1300, 0.4, 0.06); }
  eiswand() { if (!this.ctx) return; this._stoss(0.5, 300, 0.5, 'lowpass'); this._ton('triangle', 300, 1900, 0.35, 0.12); this._stoss(0.35, 5000, 0.2, 'highpass'); }
  // --- Kurbel
  niete() { if (!this.ctx) return; const v = 0.93 + Math.random() * 0.14; this._ton('square', 310 * v, 90, 0.07, 0.17); this._stoss(0.05, 2100, 0.32, 'bandpass', 2); }
  kanone() { if (!this.ctx) return; this._stoss(0.2, 500, 0.6, 'lowpass'); this._ton('sawtooth', 240, 50, 0.18, 0.24); this._stoss(0.06, 3000, 0.25, 'highpass'); }
  aufbau() { this._folge([[300, 0, 0.08], [450, 80, 0.08], [600, 160, 0.08], [900, 240, 0.2]], 'square', 0.07); if (this.ctx) this._stoss(0.25, 1500, 0.25, 'bandpass', 3); }
  abbau() { this._folge([[700, 0, 0.1], [420, 90, 0.2]], 'square', 0.06); }
  mine() { if (!this.ctx) return; this._stoss(0.05, 1200, 0.3, 'bandpass', 4); this._ton('sine', 1500, 1500, 0.07, 0.07, { bei: 0.52 }); }
  turmSchuss(weit) { if (!this.ctx) return; const k = this._kanal(weit, 70, 0.1); if (!k) return; this._ton('square', 520, 140, 0.05, 0.1, { ziel: k }); this._stoss(0.04, 2600, 0.2, 'bandpass', 2, { ziel: k }); }
  // --- Schatten
  gewehr() { if (!this.ctx) return; this._stoss(0.05, 4500, 0.7, 'highpass'); this._stoss(0.5, 380, 0.7, 'lowpass'); this._ton('sawtooth', 900, 60, 0.3, 0.25); this._ton('sine', 2600, 700, 0.5, 0.05); }
  tarnung(an) { if (!this.ctx) return; if (an) { this._ton('sine', 1400, 300, 0.4, 0.1); this._stoss(0.4, 2400, 0.16, 'bandpass', 2); } else { this._ton('sine', 300, 1400, 0.25, 0.1); } }
  zeitlupe(an) { this._dauer('zeitTon', 160, 2.5, 0.3, an, 'lowpass'); if (this.ctx && an) this._ton('sine', 900, 90, 1.1, 0.14); }
  // footsteps (player 10 Dec: "small details, sound details like footsteps"): heel (thump + tick), the toe a moment later
  schritt(boden = 'stein', laut = 1) {
    if (!this.ctx) return;
    const v = 0.9 + Math.random() * 0.2, l = 0.15 * laut, k = this._kanal(0, 1, 0.05), o = { ziel: k }, zeh = { ziel: k, bei: 0.03 + Math.random() * 0.015 };
    if (boden === 'holz') {          // hollow planks
      this._ton('sine', 190 * v, 110, 0.09, l * 0.9, o); this._stoss(0.08, 520 * v, l * 0.9, 'bandpass', 4, o);
      this._stoss(0.04, 1100 * v, l * 0.35, 'bandpass', 3, zeh);
    } else if (boden === 'nass') {   // a splash and droplets
      this._ton('sine', 130 * v, 70, 0.06, l * 0.45, o); this._stoss(0.12, 2300 * v, l * 0.8, 'bandpass', 0.8, { ziel: k, an: 0.008 });
      this._stoss(0.1, 4500, l * 0.5, 'highpass', 0, { ziel: k, puffer: this.knister, bei: 0.02 });
    } else if (boden === 'metall') { // steel deck, car roof: a short ringing plate
      this._ton('sine', 160 * v, 80, 0.06, l * 0.6, o); this._metall([520 * v, 870 * v, 1390 * v], 0.16, l * 0.34, o);
      this._stoss(0.02, 2400 * v, l * 0.45, 'bandpass', 3, zeh);
    } else if (boden === 'laub') {   // dry leaves: two rustles and crackle
      this._ton('sine', 120 * v, 70, 0.05, l * 0.4, o); this._stoss(0.13, 3600 * v, l * 0.55, 'bandpass', 0.7, { ziel: k, an: 0.012 });
      this._stoss(0.14, 3000, l * 0.9, 'highpass', 0, { ziel: k, puffer: this.knister, bei: 0.02 });
    } else if (boden === 'asphalt') { // softer, lower, hardly any grit
      this._ton('sine', 120 * v, 58, 0.055, l * 0.85, o); this._stoss(0.035, 950 * v, l * 0.65, 'lowpass', 0, o);
      this._stoss(0.04, 2000 * v, l * 0.25, 'bandpass', 1, zeh);
    } else {                         // stone: dull heel, gritty scuff
      this._ton('sine', 140 * v, 65, 0.05, l * 0.75, o); this._stoss(0.03, 1600 * v, l * 0.6, 'lowpass', 0, o);
      this._stoss(0.05, 2600 * v, l * 0.45, 'bandpass', 1.2, zeh); this._stoss(0.03, 5200, l * 0.15, 'highpass', 0, zeh);
    }
  }
  landung(stark) {
    if (!this.ctx) return;
    const l = Math.min(1, stark), k = this._kanal(0, 1, 0.08), o = { ziel: k };
    this._ton('sine', 120, 42, 0.2, 0.34 * l, o); this._stoss(0.13, 650, 0.32 * l, 'lowpass', 0, o); this._stoss(0.015, 3000, 0.18 * l, 'highpass', 0, o);
    this._stoss(0.14, 3200, 0.12 * l, 'bandpass', 1, { ziel: k, puffer: this.knister, bei: 0.02 });   // the gear rattles
  }
  // a robot's foot: Walkers a light tick and clank with a servo after it; Breakers and the Colossus a stomp with sub
  // weight, a ringing steel leg and a hiss of hydraulics
  roboSchritt(schwer, weit) {
    if (!this.ctx) return;
    const k = this._kanal(weit, schwer ? 45 : 26, 0.1); if (!k) return;
    const v = 0.92 + Math.random() * 0.16, o = { ziel: k };
    if (schwer) {
      this._ton('sine', 72 * v, 32, 0.28, 0.32, o); this._stoss(0.16, 420 * v, 0.28, 'lowpass', 0, o);
      this._metall([205 * v, 338 * v, 527 * v], 0.24, 0.05, o); this._stoss(0.14, 3800, 0.05, 'bandpass', 1, { ziel: k, bei: 0.05, an: 0.03 });
    } else {
      this._stoss(0.006, 4200 * v, 0.12, 'highpass', 0, o); this._metall([1270 * v, 1990 * v, 3080 * v], 0.07, 0.035, o);
      this._ton('sine', 150 * v, 80, 0.06, 0.08, o); this._ton('square', 420 * v, 300, 0.05, 0.015, { ziel: k, bei: 0.07 });
    }
  }
  // Air-raid siren over the city (mission 1): a slow rise and fall, on until switched off
  sirene(an) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime;
    if (an && !this._sirene) {
      const o = c.createOscillator(), o2 = c.createOscillator(); o.type = 'sawtooth'; o2.type = 'square';
      const lfo = c.createOscillator(), tief = c.createGain(); lfo.frequency.value = 0.09; tief.gain.value = 230;
      o.frequency.value = 520; o2.frequency.value = 523; lfo.connect(tief); tief.connect(o.frequency); tief.connect(o2.frequency);
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400;
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 3);
      o.connect(f); o2.connect(f); f.connect(g); g.connect(this._kanal(0, 1, 0.35));   // over the rooftops: wet
      o.start(t); o2.start(t); lfo.start(t);
      this._sirene = { o, o2, lfo, g };
    } else if (!an && this._sirene) {
      const s = this._sirene; this._sirene = null;
      // dies away like a siren losing its power
      s.g.gain.cancelScheduledValues(t); s.g.gain.setValueAtTime(s.g.gain.value, t); s.g.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);
      s.o.frequency.cancelScheduledValues(t); s.o.frequency.linearRampToValueAtTime(120, t + 2.5);
      for (const x of [s.o, s.o2, s.lfo]) x.stop(t + 2.6);
    }
  }
  // Police sirens (two-tone) coming closer; weit 0..1 (1 = far)
  polizei(an, weit = 0) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime;
    if (an && !this._polizei) {
      const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = 660;
      const lfo = c.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 1.4;
      const tief = c.createGain(); tief.gain.value = 110; lfo.connect(tief); tief.connect(o.frequency);
      const g = c.createGain(); g.gain.value = 0.0001;
      o.connect(g); g.connect(this.fx); o.start(t); lfo.start(t);
      this._polizei = { o, lfo, g };
    } else if (!an && this._polizei) {
      const s = this._polizei; this._polizei = null;
      s.g.gain.setTargetAtTime(0.0001, t, 0.4); s.o.stop(t + 2); s.lfo.stop(t + 2);
    }
    if (an && this._polizei) this._polizei.g.gain.setTargetAtTime(0.012 + 0.06 * (1 - weit), t, 0.3);
  }
  // Anti-aircraft gun on the quay: a dull far thump with a wet city echo; the shell bursts up high a moment later
  flak(weit) {
    if (!this.ctx) return;
    const k = this._kanal(weit, 400, 0.3); if (!k) return;
    const o = { ziel: k };
    this._stoss(0.015, 1200, 0.25, 'highpass', 0, o); this._ton('sine', 110, 36, 0.35, 0.36, o); this._stoss(0.22, 500, 0.26, 'lowpass', 0, o);
    const hoch = this._kanal(weit + 140, 400, 0.4);
    if (hoch) this._stoss(0.2, 800, 0.16, 'lowpass', 0, { ziel: hoch, bei: 0.45 + Math.random() * 0.4 });
  }
  // the grid comes back: two breakers clunk, sparks, and the city's hum swells up and settles at 100 Hz
  stromAn() {
    if (!this.ctx) return;
    const k = this._kanal(0, 1, 0.25), o = { ziel: k }, zwei = { ziel: k, bei: 0.32 };
    this._stoss(0.012, 2000, 0.28, 'highpass', 0, o); this._ton('sine', 130, 50, 0.16, 0.3, o); this._stoss(0.12, 600, 0.28, 'lowpass', 0, o);
    this._metall([240, 395], 0.3, 0.05, o); this._stoss(0.25, 4000, 0.15, 'highpass', 0, { ziel: k, puffer: this.knister, bei: 0.01 });
    this._ton('sine', 110, 45, 0.14, 0.26, zwei); this._stoss(0.1, 520, 0.24, 'lowpass', 0, zwei);
    this._ton('sine', 40, 100, 1.9, 0.2, { ziel: k, an: 0.6, halt: 0.4, gleit: 0.9 });
    this._ton('sawtooth', 30, 100, 1.8, 0.06, { ziel: k, an: 0.55, halt: 0.4, gleit: 0.9, tp: 420 });
  }
  // an elevated train passing (bahn.js), weit m away, t = speed 0..1: wheels on a rail joint over a low rumble
  bahn(weit, t) {
    if (!this.ctx || !this._frei('bahn', 0.2)) return; const k = this._kanal(weit, 130, 0.3); if (!k) return;
    this._stoss(0.03, 1100, 0.2 * t, 'bandpass', 4, { ziel: k }); this._ton('triangle', 70, 45, 0.09, 0.14 * t, { ziel: k, bei: 0.09 }); this._stoss(0.6, 160, 0.3 * t, 'lowpass', 1, { ziel: k, an: 0.12 });
  }
  // cars and trains of the big city (stadtverkehr.js, hochbahn.js)
  hupe(weit, art = 'hell') {
    if (!this.ctx || !this._frei('hupe', 0.35)) return; const k = this._kanal(weit, 80, 0.25); if (!k) return; const f = art === 'tief' ? 185 : 390 + Math.random() * 60;
    for (const [v, l] of [[1, 0.09], [1.26, 0.08]]) { this._ton('sawtooth', f * v, f * v * 0.995, 0.16, l, { ziel: k, tp: 1700 }); this._ton('sawtooth', f * v, f * v * 0.99, 0.42, l, { ziel: k, tp: 1700, bei: 0.24 }); }
  }
  zugHorn(weit) { if (!this.ctx || !this._frei('zughorn', 1)) return; const k = this._kanal(weit, 180, 0.45); if (k) for (const f of [311, 370, 466]) this._ton('sawtooth', f, f * 0.985, 1.1, 0.075, { ziel: k, tp: 1500, an: 0.05 }); }
  tuerAuf(weit) { if (!this.ctx || !this._frei('tuerauf', 0.3)) return; const k = this._kanal(weit, 45, 0.25); if (k) { this._stoss(0.5, 2600, 0.1, 'bandpass', 0.8, { ziel: k, bis: 900 }); this._stoss(0.08, 240, 0.25, 'lowpass', 1, { ziel: k, bei: 0.95 }); } }
  tuerGong(weit) { if (!this.ctx || !this._frei('tuergong', 0.3)) return; const k = this._kanal(weit, 50, 0.3); if (k) { this._ton('sine', 784, 780, 0.5, 0.13, { ziel: k }); this._ton('sine', 622, 619, 0.8, 0.13, { ziel: k, bei: 0.38 }); } }
  // the power fails: a heavy clunk, sparks, the city's hum sinks away
  strom() {
    if (!this.ctx) return;
    const k = this._kanal(0, 1, 0.3), o = { ziel: k };
    this._stoss(0.015, 1800, 0.35, 'highpass', 0, o); this._ton('sine', 110, 38, 0.3, 0.4, o); this._stoss(0.4, 320, 0.45, 'lowpass', 0, o);
    this._stoss(0.18, 3500, 0.16, 'highpass', 0, { ziel: k, puffer: this.knister });
    this._ton('sawtooth', 100, 25, 1.8, 0.13, { ziel: k, tp: 380 }); this._ton('sine', 60, 20, 1.3, 0.28, o);
  }
  // Sieg über einen Boss: dumpfer Schlag, dann ein heller Akkord, der aufblüht
  sieg() {
    if (!this.ctx) return;
    this.explosion(0, 3);
    const c = this.ctx, t = c.currentTime + 0.5;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 1.2); g.gain.exponentialRampToValueAtTime(0.0008, t + 6);
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(4000, t + 2);
    f.connect(g); g.connect(this.ui);
    for (const fr of [220, 277.2, 329.6, 440, 554.4]) for (const v of [-4, 4]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.detune.value = v; o.connect(f); o.start(t); o.stop(t + 6.2); }
  }

  // Bossmusik: Brummen, düsterer Chor, Trommeln. stufe 0 = aus, 1 = erste Phase, 2 = zweite Phase (schneller, lauter)
  musik(stufe) {
    if (!this.ctx || stufe === this.musikStufe) return;
    const c = this.ctx, t = c.currentTime;
    this.musikStufe = stufe;
    if (!stufe) {
      if (this.m) { const m = this.m; m.aus.gain.cancelScheduledValues(t); m.aus.gain.setTargetAtTime(0.0001, t, 0.8); clearInterval(m.uhr); setTimeout(() => m.quellen.forEach((o) => { try { o.stop(); } catch (e) { /* schon aus */ } }), 4000); this.m = null; }
      return;
    }
    if (!this.m) {
      const aus = c.createGain(); aus.gain.value = 0.0001; aus.connect(this.bgm);
      const quellen = [];
      // Brummen
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 180; lp.connect(aus);
      for (const [f, v] of [[55, -7], [55, 7], [27.5, 0]]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = v; const g = c.createGain(); g.gain.value = 0.09; o.connect(g); g.connect(lp); o.start(); quellen.push(o); }
      // Chor: Moll-Akkord durch zwei Formantfilter, langsam atmend
      const chor = c.createGain(); chor.gain.value = 0.0; chor.connect(aus);
      const f1 = c.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 700; f1.Q.value = 5; f1.connect(chor);
      const f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1150; f2.Q.value = 7; f2.connect(chor);
      const toene = [];
      for (const f of [110, 130.8, 164.8, 220]) for (const v of [-9, 0, 9]) {
        const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = v; const g = c.createGain(); g.gain.value = 0.05;
        o.connect(g); g.connect(f1); g.connect(f2); o.start(); quellen.push(o); toene.push(o);
      }
      const lfo = c.createOscillator(); lfo.frequency.value = 0.12; const lg = c.createGain(); lg.gain.value = 0.11; lfo.connect(lg); lg.connect(chor.gain); lfo.start(); quellen.push(lfo);
      chor.gain.value = 0.14;
      this.m = { aus, quellen, toene, takt: 0, naechster: c.currentTime + 0.1, schlag: 0 };
      // Trommeln: kleiner Planer mit Vorlauf
      const m = this.m;
      m.uhr = setInterval(() => {
        if (!this.ctx || !this.m) return;
        const jetzt = this.ctx.currentTime, schnell = this.musikStufe === 2, dauer = schnell ? 0.34 : 0.5;
        while (m.naechster < jetzt + 0.25) {
          const i = m.schlag++ % 8, z = m.naechster;
          const muster = schnell ? [1, 0.5, 0.7, 0.5, 1, 0.5, 0.8, 0.9] : [1, 0, 0.6, 0, 1, 0, 0.5, 0.3];
          if (muster[i] > 0) this._trommel(z, muster[i], m.aus);
          m.naechster += dauer;
        }
      }, 90);
    }
    const m = this.m;
    m.aus.gain.cancelScheduledValues(t);
    m.aus.gain.setTargetAtTime(stufe === 2 ? 0.95 : 0.7, t, 1.2);
    // zweite Phase: Chor einen Halbton höher und unruhiger
    for (const o of m.toene) o.detune.setTargetAtTime((stufe === 2 ? 100 : 0) + (Math.random() - 0.5) * 18, t, 1.5);
  }
  _trommel(t, laut, ziel) {
    const c = this.ctx;
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.35);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.55 * laut, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.5);
    o.connect(g); g.connect(ziel); o.start(t); o.stop(t + 0.55);
    const q = c.createBufferSource(); q.buffer = this.rauschen;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
    const g2 = c.createGain(); g2.gain.setValueAtTime(0.25 * laut, t); g2.gain.exponentialRampToValueAtTime(0.0008, t + 0.12);
    q.connect(f); f.connect(g2); g2.connect(ziel); q.start(t, Math.random()); q.stop(t + 0.15);
  }
}
