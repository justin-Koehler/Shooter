// The music director: listens to the game and decides which stems of the piece are heard (musikdaten.js, doku/sound-und-musik.md 3 and 10).
// All stems run in sync from the first bar; only their levels move. More intensity enters on the next half bar, less leaves on the next
// bar. Hits, White Heat and the end of a fight answer at once (on the next eighth note).
// The old story missions keep their own music (musik.js: the hummed Lichterlied, Brask); it also steps in if the files are missing.
import { Musik } from './musik.js';
import { AKZENTE, EBENEN, FACH, LAENGE, RAND, RUN, SPUREN, STAND, TAKT, THEMA, akkord } from './musikdaten.js';

// --- style (section 10): variety counts, repeating the same trick does not. Rank 0 = D … 6 = PANTHEON
export const RAENGE = ['D', 'C', 'B', 'A', 'S', 'SS', 'PANTHEON'];
const SCHWELLE = [0, 12, 28, 48, 72, 100, 135], HOECHST = 160;
export const WERT = { abschuss: 6, kopf: 4, trick: 12, finisher: 14, elite: 14 };
export class Stil {
  constructor() { this.neu(); }
  neu() { this.punkte = 0; this.letzte = []; this.ruhe = 0; }
  // art: a key of WERT; name: what exactly it was (the same one again is worth less each time)
  tat(art, name = art) {
    const oft = this.letzte.filter((n) => n === name).length;
    this.letzte.push(name); if (this.letzte.length > 5) this.letzte.shift();
    this.punkte = Math.min(HOECHST, this.punkte + (WERT[art] || 0) / (1 + (art === 'abschuss' ? 0.15 : 0.7) * oft)); this.ruhe = 0;
  }
  getroffen(schaden = 10) { this.punkte = Math.max(0, this.punkte - Math.min(30, 6 + schaden * 0.6)); }
  schritt(dt) { this.ruhe += dt; if (this.ruhe > 2.5) this.punkte = Math.max(0, this.punkte - (4 + this.punkte * 0.06) * dt); }
  get rang() { let r = 0; while (r < 6 && this.punkte >= SCHWELLE[r + 1]) r++; return r; }
}

// --- how dangerous is it? 0 calm, 1 robots near, 2 fight, 3 a big group. l: { nah (m), viele (robots within 45 m), kampf (s since the last shot or hit) }
export function gefahr(l) {
  if (!(l.nah < 75)) return 0;
  if (l.kampf < 5) return l.viele >= 6 ? 3 : 2;
  return l.nah < 60 ? 1 : 0;
}

// --- the mix: level 0..1 of every layer
export function mischung({ stufe = 0, rang = 0, ulti = false, boss = false }) {
  const m = Object.fromEntries(EBENEN.map((e) => [e, 0]));
  if (boss) stufe = Math.max(stufe, 2);
  if (ulti) stufe = 3;
  m.flaeche = stufe >= 2 ? 0.6 : 1;
  if (stufe >= 1) { m.perkussion = stufe === 1 ? 0.7 : 0.85; m.bass = stufe === 1 ? 0.6 : 1; }
  if (stufe >= 2) {
    m.schlagzeug = 1;
    if (rang >= 1) m.perkussion = 1;                       // C more percussion
    if (rang >= 2) m.synth = 0.45;                         // B short accents
    if (stufe >= 3 || rang >= 5) m.synth = 1;              // a big group, SS
    if (rang >= 3) m.held = 1;                             // A the hero's instruments
    if (rang >= 4) m.orchester = rang >= 6 ? 1 : 0.8;      // S the signature
  }
  if (ulti) m.held = m.orchester = 1;
  if (boss) { m.boss = 1; m.orchester = Math.max(m.orchester, 0.5); }
  return m;
}

// layers → files: a merged file is as loud as its loudest layer; the boss file takes the place of the last one if the budget is full
export function dateiPegel(m, plan) {
  const aus = {};
  for (const [d, ebenen] of Object.entries(plan.dateien)) aus[d] = ebenen.length > 1 && ebenen[0] === 'flaeche' ? 0.55 + 0.45 * m.bass : Math.max(...ebenen.map((e) => m[e]));   // the merged ground: quieter while it is calm
  const an = Object.keys(aus).filter((d) => aus[d] > 0);
  if (an.length > plan.max) { const weg = an.filter((d) => d !== 'boss' && d !== 'schlagzeug').pop(); aus[weg] = 0; }
  return aus;
}

// the next time on the grid (every `je` steps from t0), at least `vor` seconds from now
export function raster(jetzt, t0, je, vor = 0.03) { const d = je * RUN.schritt; return t0 + Math.max(0, Math.ceil((jetzt + vor - t0) / d - 1e-6)) * d; }

const LAUT = 0.62;   // the recordings in the game's mix
const HALTEN = 4;    // s a calmer situation has to last before the music follows

export class Musikdirektor extends Musik {
  constructor(klang, { url = 'musik/', stufe = 'hoch' } = {}) {
    super(klang);
    this.url = url; this.spuren = SPUREN[stufe] || SPUREN.hoch; this.stil = new Stil();
    this.roh = {}; this.quellen = null; this.lauf = 0; this.letzte = { stufe: 0, rang: 0 };
  }

  // fetch the files this machine needs, once. Missing files: the browser-made music of musik.js plays instead
  lade() {
    if (this.ladend || typeof fetch === 'undefined') return this.ladend || Promise.resolve(false);
    const hol = (d) => fetch(`${this.url}run_${d}.mp3?v=${STAND}`).then((r) => { if (!r.ok) throw new Error(d); return r.arrayBuffer(); }).then((b) => { this.roh[d] = b; });
    this.ladend = Promise.all([...Object.keys(this.spuren.dateien), 'akzente'].map(hol)).then(() => true).catch(() => { this.fehlt = true; return false; });
    return this.ladend;
  }
  _puffer() {
    return this.decodiert || (this.decodiert = this.lade().then((ok) => ok && Promise.all(Object.keys(this.roh).map((d) => this.k.ctx.decodeAudioData(this.roh[d]).then((p) => { this.roh[d] = p; }))).then(() => true)).catch(() => { this.fehlt = true; return false; }));
  }

  _knoten() {
    const c = this.k.ctx;
    if (!c) return false;
    if (this.haupt) return true;
    this.haupt = c.createGain(); this.haupt.gain.value = LAUT;      // on the way out: start, stop, ducking under voices
    this.duckS = c.createGain(); this.haupt.connect(this.duckS); this.duckS.connect(this.k.musikBus || this.k.aus);
    this.senke = c.createGain(); this.senke.connect(this.haupt);    // the held breath before White Heat
    return true;
  }

  // --- the menu: the main theme, streamed (2:20 would be 54 MB decoded)
  menue() {
    this.imMenue = true; this._stemsAus(0.3);
    this.lade();
    if (!this._knoten() || this.fehlt) return;
    if (!this.thema) {
      const a = this.thema = new Audio(`${this.url}${THEMA}.mp3?v=${STAND}`); a.loop = true; a.preload = 'auto';
      this.themaG = this.k.ctx.createGain(); this.themaG.gain.value = 0; this.k.ctx.createMediaElementSource(a).connect(this.themaG); this.themaG.connect(this.haupt);
    }
    const t = this.k.ctx.currentTime; this.themaG.gain.cancelScheduledValues(t); this.themaG.gain.setTargetAtTime(1, t, 0.4);
    if (this.thema.paused) { this.thema.currentTime = 0; this.thema.play().catch(() => {}); }
  }
  vonVorn() { this.menue(); if (this.thema) this.thema.currentTime = 0; }   // for the film of the first start (szene_stadt.js)
  _themaAus() {
    this.imMenue = false;
    if (!this.thema || this.thema.paused) return;
    const t = this.k.ctx.currentTime; this.themaG.gain.cancelScheduledValues(t); this.themaG.gain.setTargetAtTime(0, t, 0.25);
    setTimeout(() => { if (!this.imMenue) this.thema.pause(); }, 1200);
  }

  // --- start and stop. summen: the old mission 1, the city hums (musik.js)
  beginne(opt = {}) {
    this._themaAus(); this._stemsAus(0.3); this.stil.neu();
    this.alt = !!opt.summen || !!this.fehlt; this.laeuft = !this.alt;
    if (this.alt) { super.beginne(opt); return; }
    super.schnitt();
    if (!this._knoten()) return;
    const nr = ++this.lauf;
    this._puffer().then((ok) => {
      if (nr !== this.lauf || !this.laeuft) return;
      if (ok) this._stemsAn(this.k.ctx.currentTime + 0.08); else this.beginne(opt);
    });
  }
  _stemsAn(t0, einblenden = 1.2) {
    const c = this.k.ctx; this._stemsAus(0.05); this.t0 = t0; this.quellen = {}; this.pegel = {}; this.runter = 0; this.warKampf = false; this.stufe = 0;
    this.senke.gain.cancelScheduledValues(0); this.senke.gain.setValueAtTime(1, c.currentTime);
    for (const d of Object.keys(this.spuren.dateien)) {
      const q = c.createBufferSource(), g = c.createGain(); q.buffer = this.roh[d]; q.loop = true; q.loopStart = RAND; q.loopEnd = RAND + LAENGE;
      g.gain.value = 0; q.connect(g); g.connect(this.senke); q.start(t0, RAND); this.quellen[d] = { q, g }; this.pegel[d] = 0;
    }
    this._stelle(mischung({}), t0, einblenden / 3);
  }
  _stemsAus(zeit) {
    const Q = this.quellen; this.quellen = null;
    if (!Q) return;
    const t = this.k.ctx.currentTime;
    for (const { q, g } of Object.values(Q)) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, zeit / 4); q.stop(t + zeit * 1.5); }
  }
  // bring every file to its level from time ab on (tc: how fast)
  _stelle(m, ab, tc, nurRunter = false) {
    const p = dateiPegel(m, this.spuren);
    for (const [d, v] of Object.entries(p)) {
      if (Math.abs(v - this.pegel[d]) < 0.01 || (nurRunter && v > this.pegel[d])) continue;
      const g = this.quellen[d].g.gain; g.cancelScheduledValues(ab); g.setTargetAtTime(v, ab, tc); this.pegel[d] = v;
    }
  }

  // hard cut (defeat, victory, cutscene); pause = seconds until the music may come back, null = it stays off
  schnitt(pause = null) {
    this._themaAus();
    if (this.alt || !this.haupt) { super.schnitt(pause); return; }
    this._stemsAus(0.12); const nr = ++this.lauf;
    this.laeuft = pause !== null;
    if (this.laeuft) this._puffer().then((ok) => { if (ok && nr === this.lauf) this._stemsAn(this.k.ctx.currentTime + pause); });
  }
  abbruch() { if (this.alt) super.abbruch(); }
  bisPause() { return this.alt ? super.bisPause() : 0; }
  brask(dauer) {
    if (!this.alt && this.quellen) { const g = this.senke.gain, t = this.k.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, 0.15); g.setTargetAtTime(1, t + dauer + 1.6, 0.6); }
    if (!this.alt) { if (!this._bau()) return; this.an = true; this.schritt = 0; this.naechster = this.k.ctx.currentTime + 0.1; }   // the parent only speaks here, its layers stay out
    super.brask(dauer);
    if (!this.alt) { const nr = ++this.braskNr || (this.braskNr = 1); setTimeout(() => { if (nr === this.braskNr && !this.alt) super.schnitt(); }, (dauer + 1.4) * 1000); }
  }

  // --- the situation, about four times a second. l: { nah, viele, kampf, boss, ulti, bereit, dt }
  lage(l) {
    if (this.alt) { super.lage(l); return; }
    this.stil.schritt(l.dt || 0.25);
    if (!this.quellen || this.k.ctx.currentTime < this.t0) return;
    const c = this.k.ctx, jetzt = c.currentTime, S = this.stil, stufe = this.zwang != null ? this.zwang : gefahr(l), rang = S.rang;
    if (l.bereit && !this.warBereit) this._akzent('bereit', raster(jetzt, this.t0, 1), 0.55);
    this.warBereit = !!l.bereit;
    const kampf = stufe >= 2 || l.boss, m = mischung({ stufe, rang, ulti: l.ulti, boss: l.boss });
    if (kampf && rang > this.letzte.rang && !l.ulti) this._akzent('rang', raster(jetzt, this.t0, 1), 0.5, [1, 1, 1.189, 1.335, 1.498, 1.782, 2][rang]);
    // the last robot is down: a closing hit, the drums stop with it, bass and tools fade over the next bars
    if (this.warKampf && l.viele === 0 && !l.boss && !l.ulti && !(l.nah < 75)) {
      const t = raster(jetzt, this.t0, 1); this._akzent('ende' + this._akkord(t), t, 0.8);
      this._stelle({ ...mischung({ stufe: 1 }), perkussion: 0.5 }, t, 0.03); this._stelle(mischung({}), t + 2 * TAKT, 1.2);
      this.warKampf = false; this.stufe = 0; this.runter = 0; this.letzte = { stufe: 0, rang }; return;
    }
    if (kampf) this.warKampf = true;
    // up: on the next half bar. Down: only when it stays calmer for a while, on the next bar
    const neu = dateiPegel(m, this.spuren), hoch = Object.keys(neu).some((d) => neu[d] > this.pegel[d] + 0.01), tief = Object.keys(neu).some((d) => neu[d] < this.pegel[d] - 0.01);
    if (hoch) { this._stelle(this._mindestens(m), raster(jetzt, this.t0, 4), 0.02); }
    if (!tief) this.runter = 0;
    else if ((this.runter += l.dt || 0.25) >= HALTEN) { this._stelle(m, raster(jetzt, this.t0, 8), 0.35); this.runter = 0; }
    this.stufe = stufe; this.letzte = { stufe, rang };
  }
  // while waiting to calm down no layer drops: what is up stays, what rises rises
  _mindestens(m) { const x = { ...m }; for (const [d, eb] of Object.entries(this.spuren.dateien)) for (const e of eb) x[e] = Math.max(x[e], this.pegel[d] > Math.max(...eb.map((q) => m[q])) ? this.pegel[d] : 0); return x; }
  _akkord(t) { return akkord(Math.round((t - this.t0) / RUN.schritt)); }

  _akzent(name, t, laut = 1, tempo = 1) {
    const c = this.k.ctx, i = AKZENTE.indexOf(name), p = this.roh.akzente;
    if (i < 0 || !p || !p.duration) return;
    const q = c.createBufferSource(), g = c.createGain(); q.buffer = p; q.playbackRate.value = tempo; g.gain.value = laut;
    q.connect(g); g.connect(this.haupt); q.start(Math.max(t, c.currentTime), i * FACH, FACH);
  }
  // White Heat: the music holds its breath, then everything comes in on one hit
  ulti(held) {
    if (this.alt) { super.ulti(held); return; }
    if (!this.quellen) return;
    const t = this.k.ctx.currentTime, los = raster(t, this.t0, 1, 0.36), g = this.senke.gain;
    g.cancelScheduledValues(t); g.setTargetAtTime(0.06, t, 0.03); g.setValueAtTime(1, los);
    this._akzent('glut' + this._akkord(los), los, 1); this._stelle(mischung({ ulti: true, rang: 6 }), los, 0.01); this.runter = 0; this.warKampf = true;
  }
  // a boss is down, a mission is done: one big hit, then the calm layer. false: nothing plays, the caller has its own jingle
  finale(gross = true) {
    if (this.alt || !this.quellen || this.k.ctx.currentTime < this.t0) return false;
    const t = raster(this.k.ctx.currentTime, this.t0, 1);
    this._akzent((gross ? 'glut' : 'ende') + this._akkord(t), t, 1); this._stelle(mischung({}), t, 0.05);
    this.warKampf = false; this.runter = 0; this.letzte = { stufe: 0, rang: this.stil.rang }; return true;
  }
  // what the player did: 'abschuss' | 'kopf' | 'trick' | 'finisher' | 'elite' (name: which trick)
  tat(art, name) { this.stil.tat(art, name); }
  getroffen(schaden) { this.stil.getroffen(schaden); }

  duck(t, dauer) {
    super.duck(t, dauer);
    if (!this.duckS) return;
    const g = this.duckS.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0.5, t, 0.08); g.setTargetAtTime(1, t + dauer, 0.4);   // −6 dB
  }
}
