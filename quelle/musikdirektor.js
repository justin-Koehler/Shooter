// The music director: listens to the game and decides which stems of the piece are heard (musikdaten.js, doku/sound-und-musik.md 3 and 10).
// All stems run in sync from the first bar; only their levels move. More intensity enters on the next half bar, less leaves on the next
// bar. Hits, White Heat and the end of a fight answer at once (on the next eighth note).
// The old story missions keep their own music (musik.js: the hummed Lichterlied, Brask); it also steps in if the files are missing.
import { nachMenue } from './spaeter.js';
import { Musik } from './musik.js';
import { ABSCHNITT, AKZENTE, EBENEN, FACH, FRAGIL, TITELSTUECK, LAENGE, MENUE, RAND, RATE, RUN, SPUREN, STAND, TAKT, THEMA, akkord, DANIEL, UNFALL, WACHE, WEG } from './musikdaten.js';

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

// --- hardly any health left? From 40 % on, until half is back (leben: 0..1, war: was it so a moment ago)
export const knappheit = (leben, war = false) => leben < (war ? 0.5 : 0.4);
// how far the muffled band opens then (Hz): the less health, the darker
export const dumpf = (leben) => 350 + 1100 * Math.max(0, Math.min(1, leben / 0.5));
const OFFEN = 20000, KAMPF = 1.4;   // KAMPF: a fight is 3 dB louder, over the guns

// --- the mix: level 0..1 of every layer
export function mischung({ stufe = 0, rang = 0, ulti = false, boss = false, knapp = false }) {
  const m = Object.fromEntries(EBENEN.map((e) => [e, 0]));
  if (boss) stufe = Math.max(stufe, 2);
  if (ulti) stufe = 3;
  m.flaeche = stufe >= 2 ? 0.5 : 1.5;                      // alone it may be louder than inside the band
  if (stufe >= 1) { m.perkussion = stufe === 1 ? 0.7 : 0.85; m.bass = stufe === 1 ? 0.6 : 1; }
  if (stufe >= 2) {
    m.schlagzeug = 1; m.gitarre = 0.7;                     // a fight is the whole band from the first shot on
    if (rang >= 1) m.perkussion = 1;                       // C more percussion
    if (stufe >= 3 || rang >= 2) m.gitarre = 1;            // a big group, B: the guitars in front
    if (rang >= 3) m.held = 1;                             // A the hero's instruments
    if (rang >= 4) m.orchester = rang >= 6 ? 1 : 0.8;      // S the signature
  }
  if (ulti) { m.held = 0.7; m.orchester = m.glut = 1; m.gitarre = 0.7; m.flaeche = 0; }   // White Heat has its own track on top; the calm layer makes room
  if (boss) { m.boss = 1; m.orchester = Math.max(m.orchester, 0.5); }
  // low health: everything that shines is gone, a clock and nervous strings take over. White Heat is stronger than the fear
  if (knapp && !ulti) { m.not = 1.4; m.schlagzeug *= 0.7; m.flaeche = m.gitarre = m.held = m.orchester = 0; m.perkussion = 0; m.bass = Math.min(m.bass, 0.8); }
  return m;
}

// which take (0 or 1) of a stem plays in section nr. Counting the ones of a number gives a row that never repeats itself and never has
// the same three times; every stem reads it from another place, so the band keeps meeting in new combinations
export function fassung(datei, nr) { let n = nr + [...datei].reduce((a, c) => a + c.charCodeAt(0), 0) % 32, e = 0; while (n) { e += n & 1; n >>= 1; } return e % 2; }

// layers → files: a merged file is as loud as its loudest layer; the boss file takes the place of the last one if the budget is full
export function dateiPegel(m, plan) {
  const aus = {};
  for (const [d, ebenen] of Object.entries(plan.dateien)) aus[d] = ebenen.length > 1 && ebenen[0] === 'flaeche' ? 0.55 + 0.45 * m.bass : Math.max(...ebenen.map((e) => m[e]));   // the merged ground: quieter while it is calm
  const an = Object.keys(aus).filter((d) => aus[d] > 0);
  for (let zuviel = an.length - plan.max; zuviel > 0; zuviel--) { const i = Math.max(0, an.includes('flaeche') ? an.indexOf('flaeche') : an.findLastIndex((d) => d !== 'boss' && d !== 'not' && d !== 'schlagzeug')); aus[an[i]] = 0; an.splice(i, 1); }   // the calm layer goes first
  return aus;
}

// the next time on the grid (every `je` steps from t0), at least `vor` seconds from now
export function raster(jetzt, t0, je, vor = 0.03) { const d = je * RUN.schritt; return t0 + Math.max(0, Math.ceil((jetzt + vor - t0) / d - 1e-6)) * d; }

// --- scenes of the story (erste_musik.js sets .szene): a quiet loop or a thinned band instead of the adaptive mix.
// A fight brings the normal mix back, except in the seven seconds
export const SZENEN = {
  wache: { bett: WACHE, laut: 0.8 },                                  // Station 9: guitar, piano, Jonas' motif
  weg: { bett: WEG, laut: 0.8 },                                      // the way there: a light rhythm
  unfall: { bett: UNFALL, laut: 0.85, tc: 0.9 },                      // the crash: low strings
  klopf: { bett: UNFALL, laut: 0.07, tc: 0.4 },                       // two knocks: almost nothing
  daniel: { bett: DANIEL, laut: 0.85 },                               // the motif, calm: Daniel
  daniel2: { bett: DANIEL, laut: 0.85, lagen: 2 },                    // before the rift the layers leave one by one
  daniel1: { bett: DANIEL, laut: 0.85, lagen: 1 },
  daniel0: { bett: DANIEL, laut: 0.85, lagen: 0 },                    // only the world
  stille: { tc: 0.12 },                                               // seven seconds: nothing
  fragil: { bett: FRAGIL, laut: 0.9 },                                // afterwards: single notes
};

const LAUT = 0.62;   // the recordings in the game's mix
const LANG = 10;     // s of fighting after which the hero's brass joins, however plain the style is
const HALTEN = 4;    // s a calmer situation has to last before the music follows

export class Musikdirektor extends Musik {
  constructor(klang, { url = 'musik/', stufe = 'hoch' } = {}) {
    super(klang);
    this.url = url; this.spuren = SPUREN[stufe] || SPUREN.hoch; this.stil = new Stil();
    this.szene = null; this.roh = {}; this.quellen = null; this.lauf = 0; this.letzte = { stufe: 0, rang: 0 };
  }

  // fetch the files this machine needs, once. Missing files: the browser-made music of musik.js plays instead
  lade() {
    if (this.ladend || typeof fetch === 'undefined') return this.ladend || Promise.resolve(false);
    const hol = (d) => fetch(`${this.url}run_${d}.mp3?v=${STAND}`).then((r) => { if (!r.ok) throw new Error(d); return r.arrayBuffer(); }).then((b) => { this.roh[d] = b; });
    this.ladend = Promise.all([...Object.keys(this.spuren.dateien), ...this.spuren.zwei.map((d) => d + '_b'), 'akzente', 'schluss'].map(hol)).then(() => true).catch(() => { this.fehlt = true; return false; });
    return this.ladend;
  }
  // decoded at RATE, whatever the sound card runs at
  _decodiere(b) { const O = typeof OfflineAudioContext !== 'undefined' ? OfflineAudioContext : null; return (O ? new O(2, 1, RATE) : this.k.ctx).decodeAudioData(b); }
  _puffer() {
    return this.decodiert || (this.decodiert = this.lade().then((ok) => ok && Promise.all(Object.keys(this.roh).map((d) => this._decodiere(this.roh[d]).then((p) => { this.roh[d] = p; }))).then(() => true)).catch(() => { this.fehlt = true; return false; }));
  }

  _knoten() {
    const c = this.k.ctx;
    if (!c) return false;
    if (this.haupt) return true;
    this.haupt = c.createGain(); this.haupt.gain.value = LAUT;      // on the way out: start, stop, ducking under voices
    this.duckS = c.createGain(); this.haupt.connect(this.duckS); this.duckS.connect(this.k.musikBus || this.k.aus);
    this.senke = c.createGain(); this.senke.connect(this.haupt); this.dumpf = c.createBiquadFilter(); this.dumpf.type = 'lowpass'; this.dumpf.frequency.value = OFFEN; this.wucht = c.createGain(); this.dumpf.connect(this.wucht); this.wucht.connect(this.senke);    // the held breath before White Heat
    return true;
  }

  // --- the menu: the main theme once (streamed: 2:20 would be 36 MB decoded), then its quiet version as an exact loop.
  // vorspann: true plays the theme from the start again (the intro film), false goes straight to the loop
  menue({ vorspann = !this.gehoert } = {}) {
    if (this.imMenue && !(vorspann && this.gehoert)) { if (this.thema && this.thema.paused && !this.schleife && this.themaLaeuft) this.thema.play().catch(() => {}); return; }
    this._szeneAus(); this._stemsAus(0.3); nachMenue.then(() => this.lade());   // the fight music is not needed for the menu
    if (!this._knoten() || this.fehlt) return;
    const c = this.k.ctx, t = c.currentTime; this.imMenue = true;
    if (!this.themaG) { this.themaG = c.createGain(); this.themaG.gain.value = 0; const f = this.themaF = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 20000; this.themaG.connect(f); f.connect(this.haupt); if (this.farbe) this.stimmung(this.farbe); }
    this.themaG.gain.cancelScheduledValues(t); this.themaG.gain.setTargetAtTime(1, t, 0.4);
    this._ladeSchleife();
    if (!vorspann) { this._schleifeAn(0.8); return; }
    this._schleifeAus(0.2); this.gehoert = true; this.themaLaeuft = true;
    if (!this.thema) {
      const a = this.thema = new Audio(`${this.url}${THEMA}.mp3?v=${STAND}`); a.preload = 'auto'; c.createMediaElementSource(a).connect(this.themaG);
      a.addEventListener('timeupdate', () => { if (this.imMenue && this.themaLaeuft && a.currentTime > a.duration - 4) { this.themaLaeuft = false; this._schleifeAn(3); } });   // the city of the ending becomes the city of the loop
    }
    this.thema.currentTime = 0; this.thema.play().catch(() => {});
  }
  // the difficulty screen colours the menu theme: STORY far away and soft, HERO as it is, GODSLAYER over a dark drone. null: as written
  stimmung(id) {
    this.farbe = id; const c = this.k.ctx, F = this.themaF; if (!c || !F) return; const t = c.currentTime, W = { story: 1100, godslayer: 1700 }[id] || 20000;
    F.frequency.cancelScheduledValues(t); F.frequency.setTargetAtTime(W, t, 0.35); F.Q.setTargetAtTime(id === 'godslayer' ? 3 : 0.7, t, 0.3);
    const an = id === 'godslayer' ? 0.16 : 0;
    if (this.unter && this.unter.id !== id) { const u = this.unter; this.unter = null; u.g.gain.setTargetAtTime(0, t, 0.2); for (const o of u.o) o.stop(t + 1.2); }
    if (!an || this.unter) return;
    const g = c.createGain(), o = []; g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(an, t, 0.5); g.connect(this.haupt); this.unter = { id, g, o };
    for (const [f, v] of [[36.7, 1], [55, 0.5], [55.4, 0.5], [77.8, 0.18]]) { const q = c.createOscillator(), w = c.createGain(); q.type = f > 60 ? 'triangle' : 'sawtooth'; q.frequency.value = f; w.gain.value = v; const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 160; q.connect(l); l.connect(w); w.connect(g); q.start(t); o.push(q); }
  }
  // seconds into the main theme while it plays, for pictures that follow it (doku/umsetzung.md); null: it does not play
  themaZeit() { return this.imMenue && this.themaLaeuft && this.thema && !this.thema.paused ? this.thema.currentTime : null; }
  _ladeSchleife() {
    return this.menueLadend || (this.menueLadend = fetch(`${this.url}${MENUE.datei}.mp3?v=${STAND}`).then((r) => { if (!r.ok) throw new Error('menu'); return r.arrayBuffer(); }).then((b) => { this.menueRoh = b; }).catch(() => { this.menueLadend = null; }));
  }
  _schleifeAn(einblenden) {
    this._ladeSchleife().then(() => this.menueRoh && this._decodiere(this.menueRoh.slice(0))).then((p) => {
      if (!p || !this.imMenue || this.schleife || this.themaLaeuft) return;
      const c = this.k.ctx, q = c.createBufferSource(), g = c.createGain(), t = c.currentTime; q.buffer = p; q.loop = true; q.loopStart = RAND; q.loopEnd = RAND + MENUE.laenge;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + einblenden); q.connect(g); g.connect(this.themaG); q.start(t, RAND); this.schleife = { q, g };
    }).catch(() => {});
  }
  _schleifeAus(zeit) { const s = this.schleife; this.schleife = null; if (s) { const t = this.k.ctx.currentTime; s.g.gain.cancelScheduledValues(t); s.g.gain.setTargetAtTime(0, t, zeit / 4); s.q.stop(t + zeit * 1.5); } }
  _themaAus() {
    if (!this.imMenue) return; this.stimmung(null);
    this.imMenue = this.themaLaeuft = false;
    const t = this.k.ctx.currentTime; this.themaG.gain.cancelScheduledValues(t); this.themaG.gain.setTargetAtTime(0, t, 0.25); this._schleifeAus(1.2);
    if (this.thema) setTimeout(() => { if (!this.imMenue) this.thema.pause(); }, 1200);
  }

  // --- the scenes. a loop of its own beside the stems; name null: off
  _lied(datei) { return fetch(`${this.url}${datei}.mp3?v=${STAND}`).then((r) => { if (!r.ok) throw new Error(datei); return r.arrayBuffer(); }).then((b) => this._decodiere(b)); }
  // B: { datei, laenge } or with lagen: [files] that run in sync; `lagen` says how many of them are heard
  _bett(B, laut = 1, tc = 0.5, lagen = B?.lagen?.length) {
    const name = B ? B.datei : null;
    if (name === (this.bettName || null)) { this._bettPegel(laut, tc, lagen); return; }
    this.bettName = name; const alt = this.bett; this.bett = null;
    if (alt) { const t = this.k.ctx.currentTime; alt.g.gain.cancelScheduledValues(t); alt.g.gain.setTargetAtTime(0, t, tc); for (const { q } of alt.spuren) q.stop(t + tc * 6); }
    this.bettSoll = { laut, lagen };
    if (!name || !this._knoten()) return;
    Promise.all((B.lagen || [B.datei]).map((d) => this._lied(d))).then((puffer) => {
      if (this.bettName !== name || this.bett) return;
      const c = this.k.ctx, g = c.createGain(), t = c.currentTime, soll = this.bettSoll; g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(soll.laut, t, 0.8); g.connect(this.haupt);
      const spuren = puffer.map((p, i) => {
        const q = c.createBufferSource(), w = c.createGain(); q.buffer = p; q.loop = true; q.loopStart = RAND; q.loopEnd = RAND + B.laenge;
        w.gain.value = !B.lagen || i < soll.lagen ? 1 : 0; q.connect(w); w.connect(g); q.start(t, RAND); return { q, w };
      });
      this.bett = { g, spuren, laut: soll.laut, lagen: soll.lagen };
    }).catch(() => { if (this.bettName === name) this.bettName = null; });
  }
  _bettPegel(laut, tc, lagen) {
    this.bettSoll = { laut, lagen };
    const b = this.bett; if (!b) return;
    const t = this.k.ctx.currentTime;
    if (b.laut !== laut) { b.laut = laut; b.g.gain.cancelScheduledValues(t); b.g.gain.setTargetAtTime(laut, t, tc); }
    if (lagen != null && b.lagen !== lagen) { b.lagen = lagen; b.spuren.forEach(({ w }, i) => { w.gain.cancelScheduledValues(t); w.gain.setTargetAtTime(i < lagen ? 1 : 0, t, 1.5); }); }
  }
  // the main theme's great entry, once (the title card)
  titel() {
    if (this.fehlt || !this._knoten()) return;
    const c = this.k.ctx; this.titelBis = c.currentTime + 14;
    this._lied(TITELSTUECK).then((p) => { if (!this.titelBis) return; const q = c.createBufferSource(); q.buffer = p; q.connect(this.haupt); q.start(); this.titelQ = q; }).catch(() => {});
  }
  _szeneAus() { this.szene = this.szeneWar = null; this._bett(null); this.titelBis = 0; this.titelQ?.stop(); this.titelQ = null; }
  // true: a scene holds the music, the adaptive mix waits
  _szeneMischt(l) {
    const c = this.k.ctx;
    if (this.szene !== this.szeneWar) { this.szeneWar = this.szene; if (this.szene === 'trost') this.finale(false); }   // the child is safe: the warm closing bars, once
    if (!c) return false;
    const kampf = gefahr(l) >= 2 || l.boss || l.ulti, S = SZENEN[this.szene] || (c.currentTime < this.titelBis ? SZENEN.stille : null);
    if (!S || (kampf && this.szene !== 'stille')) { this._bett(null); return false; }
    this._bett(S.bett, S.laut, S.tc, S.lagen);
    if (!this.quellen || c.currentTime < this.t0) return true;
    this._schlussAus(); this._oeffne(0.1); this._wucht(1, c.currentTime, 0.5); this.warKampf = false; this.runter = 0; this.dauer = 0; this.stufe = 0; this.letzte = { stufe: 0, rang: 0 };
    const m = Object.fromEntries(EBENEN.map((e) => [e, S.ebenen?.[e] || 0])), p = dateiPegel(m, this.spuren);
    for (const [d, ebenen] of Object.entries(this.spuren.dateien)) {
      const v = ebenen.some((e) => m[e] > 0) ? p[d] : 0;
      if (Math.abs(v - this.pegel[d]) < 0.01) continue;
      const g = this.quellen[d].g.gain; g.cancelScheduledValues(c.currentTime); g.setTargetAtTime(v, c.currentTime, S.tc || 0.5); this.pegel[d] = v;
    }
    return true;
  }

  // --- start and stop. summen: the old mission 1, the city hums (musik.js)
  beginne(opt = {}) {
    this._themaAus(); this._szeneAus(); this._stemsAus(0.3); this.stil.neu();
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
    const c = this.k.ctx; this._stemsAus(0.05); this.t0 = t0; this.quellen = {}; this.pegel = {}; this.runter = 0; this.warKampf = false; this.dauer = 0; this.ruheSeit = -99; this.stufe = 0; this._oeffne(0.01); this._wucht(1, c.currentTime, 0.01);
    this.senke.gain.cancelScheduledValues(0); this.senke.gain.setValueAtTime(1, c.currentTime);
    for (const d of Object.keys(this.spuren.dateien)) {
      const g = c.createGain(); g.gain.value = 0; g.connect(d === 'not' ? this.senke : this.dumpf); this.pegel[d] = 0;
      const fassungen = (this.spuren.zwei.includes(d) ? [d, d + '_b'] : [d]).map((n, i) => {
        const q = c.createBufferSource(), w = c.createGain(); q.buffer = this.roh[n]; q.loop = true; q.loopStart = RAND; q.loopEnd = RAND + LAENGE;
        w.gain.value = this.spuren.zwei.includes(d) && i !== fassung(d, 0) ? 0 : 1; q.connect(w); w.connect(g); q.start(t0, RAND); return { q, w };
      });
      this.quellen[d] = { g, fassungen };
    }
    this.nr = 0; this._stelle(mischung({}), t0, einblenden / 3);
  }
  // every eight bars the stems with two takes choose again: the same fight does not sound the same for long
  _wechsle() {
    const nr = Math.floor((this.k.ctx.currentTime + 1 - this.t0) / ABSCHNITT);
    if (nr <= this.nr) return;
    this.nr = nr; const t = this.t0 + nr * ABSCHNITT;
    for (const [d, { fassungen: f }] of Object.entries(this.quellen)) if (f.length > 1) { const b = fassung(d, nr); f.forEach((x, i) => { x.w.gain.cancelScheduledValues(t - 0.02); x.w.gain.setTargetAtTime(i === b ? 1 : 0, t - 0.012, 0.004); }); }
  }
  _stemsAus(zeit) {
    const Q = this.quellen; this.quellen = null; this._schlussAus();
    if (!Q) return;
    const t = this.k.ctx.currentTime;
    for (const { g, fassungen } of Object.values(Q)) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, zeit / 4); for (const { q } of fassungen) q.stop(t + zeit * 1.5); }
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
    this._themaAus(); this.szene = null; this._bett(null);   // the title keeps ringing over the end of a mission
    if (this.alt || !this.haupt) { super.schnitt(pause); return; }
    this._stemsAus(0.12); const nr = ++this.lauf;
    if (pause !== null && this.titelBis) pause = Math.max(pause, this.titelBis - this.k.ctx.currentTime);   // after the title has rung out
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

  // --- the situation, about four times a second. l: { nah, viele, kampf, boss, ulti, bereit, leben (0..1), dt }
  lage(l) {
    if (this.alt) { super.lage(l); return; }
    this.stil.schritt(l.dt || 0.25);
    if (this._szeneMischt(l)) return;
    if (!this.quellen || this.k.ctx.currentTime < this.t0) return;
    const c = this.k.ctx, jetzt = c.currentTime, S = this.stil, stufe = this.zwang != null ? this.zwang : gefahr(l), rang = S.rang;
    if (l.bereit && !this.warBereit) this._akzent('bereit', raster(jetzt, this.t0, 1), 0.55);
    this.warBereit = !!l.bereit;
    this._wechsle();
    if (jetzt < (this.endeBis || 0)) { if (!(stufe >= 2 || l.boss || l.ulti)) return; this._schlussAus(); }   // the end of a mission plays out, unless a new fight begins
    const kampf = stufe >= 2 || l.boss, leben = l.leben ?? 1, knapp = !l.ulti && knappheit(leben, this.knapp), m = mischung({ stufe, rang: this.dauer >= LANG ? Math.max(rang, 3) : rang, ulti: l.ulti, boss: l.boss, knapp });
    this.dauer = Math.max(0, Math.min(2 * LANG, this.dauer + (kampf ? 1 : -1) * (l.dt || 0.25)));   // a short lull between two waves does not start from nothing
    // health runs out or is back: at once, on the next eighth note
    if (knapp !== !!this.knapp) {
      const t = raster(jetzt, this.t0, 1); this.knapp = knapp;
      if (!knapp) this._oeffne(0.25, t);
      if (!l.ulti) { this._akzent(knapp ? 'not' : 'heil', t, 0.9); this._stelle(m, t, knapp ? 0.06 : 0.15); this.runter = 0; }
    }
    if (knapp) this.dumpf.frequency.setTargetAtTime(dumpf(leben), jetzt, 0.12);
    if (kampf && rang > this.letzte.rang && !l.ulti && !knapp && this.warKampf) this._akzent('rang', raster(jetzt, this.t0, 1), 0.5, [1, 1, 1.189, 1.335, 1.498, 1.782, 2][rang]);
    // the last robot is down: a closing hit, the drums stop with it, bass and tools fade over the next bars
    if (this.warKampf && l.viele === 0 && !l.boss && !l.ulti && !(l.nah < 75)) {
      const t = raster(jetzt, this.t0, 1); this._akzent('ende' + this._akkord(t), t, 0.8);
      this._stelle({ ...mischung({ stufe: 1, knapp }), perkussion: 0.5 }, t, 0.03); this._stelle(mischung({ knapp }), t + 2 * TAKT, 1.2);
      this.ruheSeit = jetzt; this.warKampf = false; this.stufe = 0; this.runter = 0; this.letzte = { stufe: 0, rang }; return;
    }
    // the fight begins: the whole band on one hit, on the next beat
    if (kampf && !this.warKampf && !l.ulti) { const t = raster(jetzt, this.t0, 2); if (jetzt - this.ruheSeit > 8) this._akzent('kampf' + this._akkord(t), t, 0.9); this._stelle(this._mindestens(m), t, 0.01); }
    this._wucht(kampf || l.ulti ? KAMPF : stufe ? 1.15 : 1, raster(jetzt, this.t0, 2), kampf ? 0.01 : 0.8);
    if (kampf) this.warKampf = true;
    // up: on the next half bar. Down: only when it stays calmer for a while, on the next bar
    const neu = dateiPegel(m, this.spuren), hoch = Object.keys(neu).some((d) => neu[d] > this.pegel[d] + 0.01), tief = Object.keys(neu).some((d) => neu[d] < this.pegel[d] - 0.01);
    if (hoch) { this._stelle(l.ulti ? m : this._mindestens(m), raster(jetzt, this.t0, 4), 0.02); }
    if (!tief) this.runter = 0;
    else if ((this.runter += l.dt || 0.25) >= HALTEN) { this._stelle(m, raster(jetzt, this.t0, 8), 0.35); this.runter = 0; }
    this.stufe = stufe; this.letzte = { stufe, rang };
  }
  // while waiting to calm down no layer drops: what is up stays, what rises rises
  _mindestens(m) { const x = { ...m }; for (const [d, eb] of Object.entries(this.spuren.dateien)) for (const e of eb) x[e] = Math.max(x[e], this.pegel[d] > Math.max(...eb.map((q) => m[q])) ? this.pegel[d] : 0); return x; }
  _wucht(v, t, tc) { if (v !== this.laut) { this.laut = v; this.wucht.gain.setTargetAtTime(v, t, tc); } }
  _oeffne(tc, t = this.k.ctx.currentTime) { this.knapp = false; const f = this.dumpf.frequency; f.cancelScheduledValues(t); f.setTargetAtTime(OFFEN, t, tc); }   // the band is clear again
  // the next half bar (schnell: beat) of the music, so that other sounds can pulse with it; null: nothing plays
  puls(schnell) { return this.quellen && !this.alt && this.t0 ? raster(this.k.ctx.currentTime, this.t0, schnell ? 2 : 4, 0) : null; }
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
    this._schlussAus(); this._oeffne(0.03);
    const t = this.k.ctx.currentTime, los = raster(t, this.t0, 1, 0.36), g = this.senke.gain;
    g.cancelScheduledValues(t); g.setTargetAtTime(0.06, t, 0.03); g.setValueAtTime(1, los);
    this._akzent('glut' + this._akkord(los), los, 1); this._stelle(mischung({ ulti: true, rang: 6 }), los, 0.01); this.runter = 0; this.warKampf = true;
  }
  // a boss is down, a mission is done: one big hit, then the calm layer. false: nothing plays, the caller has its own jingle
  finale(gross = true) {
    if (this.alt || !this.quellen || this.k.ctx.currentTime < this.t0) return false;
    if (this.k.ctx.currentTime < this.titelBis) return true;   // the title theme is the ending
    const t = raster(this.k.ctx.currentTime, this.t0, 1); this._oeffne(0.1);
    if (gross) this._akzent('glut' + this._akkord(t), t, 1);
    // six bars: the last hit rings, a warm bass stays, the piano has the motif, Brooklyn comes back
    const p = this.roh.schluss;
    if (p && p.duration) {
      const c = this.k.ctx, q = c.createBufferSource(), g = c.createGain(); this._schlussAus(); q.buffer = p; g.gain.value = 1.3; q.connect(g); g.connect(this.haupt); q.start(gross ? t + 2 * RUN.schritt : t); this.ende = { q, g };
      this.endeBis = t + 5 * TAKT;
      for (const [d, { g: { gain } }] of Object.entries(this.quellen)) { gain.cancelScheduledValues(t); gain.setTargetAtTime(0, t, 0.05); this.pegel[d] = 0; }
      const d = this.quellen.flaeche ? 'flaeche' : 'grund'; this.pegel[d] = dateiPegel(mischung({}), this.spuren)[d]; this.quellen[d].g.gain.setTargetAtTime(this.pegel[d], this.endeBis, 1);
    } else this._stelle(mischung({}), t, 0.05);
    this.warKampf = false; this.runter = 0; this.letzte = { stufe: 0, rang: this.stil.rang }; return true;
  }
  _schlussAus() { const e = this.ende; this.ende = null; this.endeBis = 0; if (e) { const t = this.k.ctx.currentTime; e.g.gain.cancelScheduledValues(t); e.g.gain.setTargetAtTime(0, t, 0.2); e.q.stop(t + 1.2); } }
  // what the player did: 'abschuss' | 'kopf' | 'trick' | 'finisher' | 'elite' (name: which trick)
  tat(art, name) { this.stil.tat(art, name); }
  getroffen(schaden) { this.stil.getroffen(schaden); }

  duck(t, dauer) {
    super.duck(t, dauer);
    if (!this.duckS) return;
    const g = this.duckS.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0.5, t, 0.08); g.setTargetAtTime(1, t + dauer, 0.4);   // −6 dB
  }
}
