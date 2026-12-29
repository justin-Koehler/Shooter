// Adaptive music (bible, tab "Musik"). 150 BPM, one beat = 0.4 s, key of D.
// Plays the recorded loops musik/*.mp3 (composed and rendered by werkzeuge/musik.py: the hero theme grows out of Funke's
// rising fourth). Until a loop is loaded, or without the files, the same layers are made in the browser:
// Four layers stacked on each other: 0 city (major, warm), 1 danger (minor, pulse, ticking), 2 fight (drums,
// strings, the song in brass), 3 boss / ultimate (choir, timpani, double-time strings, the song an octave up).
// The layer only changes at the start of a bar. Hard cuts only for defeat, victory and the blackout.

export const TEMPO = { bpm: 150, schlag: 0.4, takt: 1.6, schritt: 0.2 };   // schritt = an eighth note
export const BRASK = { langsam: 2 };   // under Brask the song runs at half tempo

// Lichterlied (bible): D F# A · B A F# · G A B (pause) · high D. Semitones above D, length in beats, null = the pause.
// The city sings it in major with the pause; the heroes in minor with the pause; KERN in minor without it (15 beats).
export function lied(art = 'dur') {
  if (art === 'kern') return [[0, 1], [3, 1], [7, 2], [8, 1], [7, 1], [3, 2], [5, 1], [7, 1], [8, 1], [12, 4]];
  const m = art === 'moll';
  return [[0, 1], [m ? 3 : 4, 1], [7, 2], [m ? 8 : 9, 1], [7, 1], [m ? 3 : 4, 2], [5, 1], [7, 1], [m ? 8 : 9, 1], [null, 1], [12, 4]];
}
export const laenge = (noten) => noten.reduce((s, n) => s + n[1], 0);

// the song as eighth-note steps: { step -> [semitone, steps] }, only where a note starts
export function liedSchritte(art) {
  const aus = new Map(); let s = 0;
  for (const [ton, d] of lied(art)) { if (ton !== null) aus.set(s, [ton, d * 2]); s += d * 2; }
  return aus;
}

// chords under the song, one per bar (root + intervals, semitones above D)
export const AKKORDE = {
  dur: [[0, [0, 4, 7]], [-3, [0, 3, 7]], [-7, [0, 4, 7]], [-5, [0, 4, 7]]],    // D · Bm · G · A
  moll: [[0, [0, 3, 7]], [-4, [0, 4, 7]], [-7, [0, 3, 7]], [-5, [0, 4, 7]]],   // Dm · Bb · Gm · A
};

// the recorded pieces: length in steps (0 = plays once). Each loop file carries RAND seconds of the neighbouring pass on
// both sides, so the loop points never touch the edges of the mp3.
export const AUFNAHMEN = { titel: 480, stadt: 256, fest: 128, gefahr: 256, kampf: 256, boss: 256, sieg: 0, geschafft: 0 };
export const RAND = 0.1;
export const stueckFuer = (stufe, summen) => (stufe === 0 ? (summen ? 'fest' : 'stadt') : ['gefahr', 'kampf', 'boss'][stufe - 1]);
// where in the file the loop stands at a step (seconds)
export const stelle = (name, schritt) => RAND + (AUFNAHMEN[name] ? schritt % AUFNAHMEN[name] : 0) * TEMPO.schritt;
const LAUT = 1.35;   // the recordings against the browser-made layers

// hero motifs (bible): two bars, eighth-note steps [step, semitone, steps]
export const MOTIVE = {
  funke: [[0, -5, 1], [1, 0, 3], [4, -5, 1], [5, 0, 3], [8, -5, 1], [9, 0, 7]],       // the rising fourth, like a fire engine siren
  granit: [[0, -12, 1], [2, -12, 1], [4, -12, 1], [6, -17, 10]],                       // three heavy hits, then a long tone
  volta: [[0, 0, 1], [1, 2, 1], [2, 3, 1], [3, 7, 1], [4, 10, 1], [5, 12, 1], [6, 14, 1], [7, 15, 1], [8, 19, 1], [9, 22, 1], [10, 24, 1], [11, 26, 5]],   // upward, never twice the same note
};

// which layer the situation wants. lage: { boss, ulti, kampf (s since the last shot), nah (m to the nearest robot) }
export function waehleStufe(l) {
  if (l.boss || l.ulti) return 3;
  if (l.kampf < 7) return 2;
  if (l.nah < 70) return 1;
  return 0;
}

const D = 146.83;   // D3
const hz = (ton, okt = 0) => D * Math.pow(2, ton / 12 + okt);

export class Musik {
  constructor(klang, url = 'musik/') {
    this.url = url; this.roh = {}; this.puffer = {}; this.band = null; this.imMenue = false;
    this.k = klang; this.an = false; this.stufe = 0; this.wunsch = 0; this.schritt = 0; this.naechster = 0;
    this.stille = 0; this.summen = false; this.motiv = null;
  }

  // --- the recordings
  // fetch them (title first: the menu needs it right away); decoded only when a piece is first wanted
  lade() {
    if (this.ladend || typeof fetch === 'undefined') return this.ladend;
    const hol = (n) => fetch(this.url + n + '.mp3').then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => { if (b) this.roh[n] = b; }).catch(() => {});
    this.ladend = hol('titel').then(() => { if (this.imMenue) this.menue(); return Promise.all(Object.keys(AUFNAHMEN).filter((n) => n !== 'titel').map(hol)); });
    return this.ladend;
  }
  hat(name) { return !!(this.puffer[name] || this.roh[name]); }
  _dekodiere(name) {
    if (this.puffer[name]) return Promise.resolve(this.puffer[name]);
    const b = this.roh[name];
    if (!b || !this.k.ctx) return Promise.resolve(null);
    if (b.dann) return b.dann;
    const dann = this.k.ctx.decodeAudioData(b.slice(0)).then((p) => (this.puffer[name] = p)).catch(() => { delete this.roh[name]; return null; });
    b.dann = dann; return dann;
  }
  _bandAus(t, blende = 0.05) {
    const b = this.band; this.band = null;
    if (!b) return;
    b.g.gain.cancelScheduledValues(t); b.g.gain.setValueAtTime(1, t); b.g.gain.linearRampToValueAtTime(0, t + blende); b.q.stop(t + blende + 0.05);
  }
  // play a loop from step s at time t; the old one fades under it, both stand at the same bar
  _bandAn(name, s, t) {
    const c = this.k.ctx, los = Math.max(t, c.currentTime + 0.005), q = c.createBufferSource(), g = c.createGain(), n = AUFNAHMEN[name];
    const wechsel = !!this.band;
    this._bandAus(los, 0.3);
    q.buffer = this.puffer[name]; q.loop = n > 0; q.loopStart = RAND; q.loopEnd = RAND + n * TEMPO.schritt;
    g.gain.setValueAtTime(wechsel ? 0 : 1, los); if (wechsel) g.gain.linearRampToValueAtTime(1, los + 0.03);
    q.connect(g); g.connect(this.bandG); q.start(los, stelle(name, s) + los - t);
    this.band = { name, q, g };
  }
  // the title theme behind the menu
  menue() {
    this.imMenue = true;
    if (!this._bau()) return;
    this._dekodiere('titel').then((p) => {
      if (!p || !this.imMenue || (this.band && this.band.name === 'titel')) return;
      const t = this.k.ctx.currentTime + 0.05, b = this.bus.gain;
      this.an = false; b.cancelScheduledValues(t); b.setValueAtTime(0.42, t); this._bandAn('titel', 0, t);
    });
  }
  // a piece that plays once (boss down, mission done), beside the cut music. false: no recording, the caller has a jingle
  einmal(name, warte = 0) {
    if (!this.hat(name) || !this._bau()) return false;
    const t = this.k.ctx.currentTime + warte;
    this._dekodiere(name).then((p) => {
      if (!p || this.imMenue) return;
      const c = this.k.ctx, q = c.createBufferSource(), g = c.createGain(); g.gain.value = 0.42 * LAUT;
      q.buffer = p; q.connect(g); g.connect(this.duckG); q.start(Math.max(t, c.currentTime)); this.solo = { q, g };
      q.onended = () => { if (this.solo && this.solo.q === q) this.solo = null; };
    });
    return true;
  }
  _soloAus() { if (this.solo) { this.solo.g.gain.setTargetAtTime(0, this.k.ctx.currentTime, 0.15); this.solo.q.stop(this.k.ctx.currentTime + 1); this.solo = null; } }

  _bau() {
    const c = this.k.ctx;
    if (!c || this.bus) return !!this.bus;
    this.bus = c.createGain(); this.bus.gain.value = 0.0001;
    this.duckG = c.createGain(); this.duckG.gain.value = 1;
    this.bandG = c.createGain(); this.bandG.gain.value = LAUT; this.bandG.connect(this.bus);
    this.bus.connect(this.duckG); this.duckG.connect(this.k.aus);
    // a little room: two short echoes
    const hall = c.createGain(); hall.gain.value = 0.22;
    const e1 = c.createDelay(); e1.delayTime.value = 0.13; const e2 = c.createDelay(); e2.delayTime.value = 0.29;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
    this.raum = c.createGain(); this.raum.connect(this.bus); this.raum.connect(lp); lp.connect(e1); lp.connect(e2); e1.connect(hall); e2.connect(hall); hall.connect(this.bus);
    // the pad: four chord voices, two detuned saws each, through one lowpass
    this.padF = c.createBiquadFilter(); this.padF.type = 'lowpass'; this.padF.frequency.value = 900; this.padF.Q.value = 0.7;
    this.padG = c.createGain(); this.padG.gain.value = 0; this.padF.connect(this.padG); this.padG.connect(this.raum);
    this.pad = [];
    for (let i = 0; i < 4; i++) {
      const paar = [];
      for (const v of [-7, 7]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.detune.value = v; o.frequency.value = D; const g = c.createGain(); g.gain.value = 0.045; o.connect(g); g.connect(this.padF); o.start(); paar.push(o); }
      this.pad.push(paar);
    }
    // the choir (layer 3): formant-filtered saws on the chord
    this.chorG = c.createGain(); this.chorG.gain.value = 0; this.chorG.connect(this.raum);
    const f1 = c.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 720; f1.Q.value = 5; f1.connect(this.chorG);
    const f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1180; f2.Q.value = 7; f2.connect(this.chorG);
    this.chor = [];
    for (let i = 0; i < 3; i++) for (const v of [-11, 0, 11]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.detune.value = v; o.frequency.value = D; const g = c.createGain(); g.gain.value = 0.05; o.connect(g); g.connect(f1); g.connect(f2); o.start(); this.chor.push([i, o]); }
    this.uhr = setInterval(() => this._plane(), 40);
    return true;
  }

  // start / stop (menu, new mission). summen: the city hums the song (mission 1, the Lights Festival)
  beginne(opt = {}) {
    this.imMenue = false;
    if (!this._bau()) return;
    const c = this.k.ctx, t = c.currentTime;
    this._bandAus(t, 0.4); this._soloAus();
    for (const n of [opt.summen ? 'fest' : 'stadt', 'gefahr', 'kampf', 'boss']) this._dekodiere(n);
    this.an = true; this.summen = !!opt.summen; this.stille = 0; this.motiv = null;
    this.stufe = this.wunsch = 0; this.schritt = 0; this.naechster = t + 0.15;
    this.bus.gain.cancelScheduledValues(t); this.bus.gain.setValueAtTime(0.0001, t); this.bus.gain.exponentialRampToValueAtTime(0.42, t + 2.5);
  }
  // hard cut (defeat, victory, cutscene); pause = seconds of silence before the music may come back (null = stays off)
  schnitt(pause = null) {
    this.imMenue = false;
    if (!this.bus) return;
    const t = this.k.ctx.currentTime;
    this.bus.gain.cancelScheduledValues(t); this.bus.gain.setValueAtTime(this.bus.gain.value, t); this.bus.gain.linearRampToValueAtTime(0.0001, t + 0.05);
    this.padG.gain.cancelScheduledValues(t); this.padG.gain.setTargetAtTime(0, t, 0.05);
    this.chorG.gain.cancelScheduledValues(t); this.chorG.gain.setTargetAtTime(0, t, 0.05);
    this._bandAus(t); if (pause === null) this._soloAus();
    this.motiv = null;
    if (pause === null) { this.an = false; return; }
    this.stille = pause; this.stufe = this.wunsch = Math.min(this.wunsch, 1);
    this.bus.gain.setValueAtTime(0.0001, t + pause); this.bus.gain.exponentialRampToValueAtTime(0.42, t + pause + 1.5);
    this.naechster = t + pause; this.schritt = 0;
  }
  // seconds until the pause of the city's song (the beat before the high D); 0 if nobody hums
  bisPause() {
    const c = this.k.ctx;
    if (!c || !this.an || !this.summen) return 0;
    const jetzt = this.schritt - (this.naechster - c.currentTime) / TEMPO.schritt;   // current step, fractional
    let p = Math.floor(jetzt / 32) * 32 + 22;
    if (p < jetzt + 0.5) p += 32;
    return (p - jetzt) * TEMPO.schritt;
  }
  // the blackout in mission 1, called in the pause: everything stops, the high D never comes
  abbruch() {
    if (!this.an) return;
    this.summen = false; this.schnitt(3.2);
  }

  // Brask speaks (bible: he has no motif – under his speeches the Lichterlied plays too slow and too big).
  // The normal layers stop; the city's song in major, half tempo, low brass + horn + choir, with the pause.
  brask(dauer) {
    if (!this._bau()) return;
    const c = this.k.ctx, t0 = c.currentTime + 0.12, bis = t0 + dauer + 1.2;
    if (!this.an) this.beginne();
    this.brasks = { bis }; this._bandAus(t0 - 0.1, 0.4);
    const b = this.bus.gain;
    b.cancelScheduledValues(t0 - 0.1); b.setTargetAtTime(0.5, t0 - 0.1, 0.3);
    this.chorG.gain.setTargetAtTime(0.55, t0, 0.6); this.padG.gain.setTargetAtTime(0.6, t0, 0.6); this.padF.frequency.setTargetAtTime(1500, t0, 0.6);
    let t = t0, i = 0;
    for (const [ton, d] of lied('dur')) {
      const lang = d * TEMPO.schlag * BRASK.langsam;
      if (t >= bis) break;
      if (ton !== null) {
        this._stimme('blech', hz(ton, 0), lang, t, 0.13);
        this._stimme('horn', hz(ton, -1), lang, t, 0.12);
        // the chord under each note: big, slow
        const akk = AKKORDE.dur[Math.min(3, Math.floor(i / 3))];
        this.pad.forEach((paar, k) => { for (const o of paar) o.frequency.setTargetAtTime(hz(akk[0] + [...akk[1], 12][k], -1), t, 0.3); });
        this.chor.forEach(([k, o]) => o.frequency.setTargetAtTime(hz(akk[0] + akk[1][k], 0), t, 0.3));
        if (i === 0 || ton === 12) this._trommel('pauke', t, 0.5);
      }
      t += lang; i++;
    }
  }

  lage(l) { this.wunsch = this.zwang != null ? this.zwang : waehleStufe(l); }   // zwang: fixed layer (testing)
  ulti(held) { if (this.an && !this.motiv) { this.motiv = { held: MOTIVE[held] ? held : 'funke', ab: null }; } }
  duck(t, dauer) {
    if (!this.duckG) return;
    const g = this.duckG.gain;
    g.cancelScheduledValues(t); g.setTargetAtTime(0.45, t, 0.08); g.setTargetAtTime(1, t + dauer, 0.4);
  }

  // --- the planner: schedules eighth notes 0.3 s ahead
  _plane() {
    const c = this.k.ctx;
    if (!c || !this.an) return;
    while (this.naechster < c.currentTime + 0.3) { this._schritt(this.schritt, this.naechster); this.schritt++; this.naechster += TEMPO.schritt; }
  }

  _schritt(s, t) {
    if (this.brasks) { if (t < this.brasks.bis) return; this.brasks = null; this.chorG.gain.setTargetAtTime(0, t, 0.8); }   // his speech: nothing else plays
    const imTakt = s % 8, takt = Math.floor(s / 8), zyklus = s % 32;
    if (imTakt === 0) this._taktAnfang(takt, t, s);
    const st = this.stufe, art = st === 0 ? 'dur' : 'moll', akk = AKKORDE[art][takt % 4];
    // hero motif (ultimate): full orchestra, it takes the melody for two bars
    if (this.motiv) {
      if (this.motiv.ab === null && imTakt === 0) this.motiv.ab = s;
      if (this.motiv.ab !== null) {
        const k = s - this.motiv.ab;
        for (const [a, ton, d] of MOTIVE[this.motiv.held]) if (a === k) this._stimme(this.motiv.held === 'volta' ? 'streich' : 'horn', hz(ton, this.motiv.held === 'volta' ? 1 : 0), d * TEMPO.schritt, t, 0.2);
        if (this.motiv.held === 'funke') this._trommel('snare', t, k % 2 ? 0.25 : 0.45);
        if (k >= 15) this.motiv = null;
      }
    }
    if (this.band || this.puffer[stueckFuer(st, this.summen)]) return;   // the recording plays (or comes in at the next bar)
    const melodie = !this.motiv || this.motiv.ab === null;
    if (st === 0) {
      // the city: plucked chords, and every second round the song (whistled, or hummed at the festival)
      if (imTakt === 0 || imTakt === 3 || imTakt === 4) this._zupf(akk, t, imTakt === 0 ? 0.11 : 0.07);
      if (melodie && (takt % 8 < 4 || this.summen)) { const n = liedSchritte('dur').get(zyklus); if (n) this._stimme(this.summen ? 'summ' : 'pfeif', hz(n[0], 1), n[1] * TEMPO.schritt, t, this.summen ? 0.15 : 0.09); }
    } else {
      // pulse on the root, ticking clockwork
      this._stimme('puls', hz(akk[0], -2), 0.16, t, st === 1 ? 0.12 : 0.15);
      this._tick(t, imTakt % 2 ? 0.03 : 0.06);
      if (st === 1) {
        // low brass hints the song: only its beginnings
        if (melodie && (zyklus < 8 || (zyklus >= 16 && zyklus < 24))) { const n = liedSchritte('moll').get(zyklus); if (n) this._stimme('blech', hz(n[0], -1), n[1] * TEMPO.schritt, t, 0.11); }
      } else {
        // fight: drums, eighth-note strings, the song in brass (an octave up for the boss)
        if (st === 3) { if (imTakt === 0 || imTakt === 4) this._trommel('pauke', t, 0.55); if (imTakt === 7 && takt % 2) this._trommel('pauke', t, 0.35); }
        else { if (imTakt === 0 || imTakt === 4) this._trommel('kick', t, 0.5); }
        if (imTakt === 2 || imTakt === 6) this._trommel('snare', t, 0.32);
        this._trommel('hat', t, imTakt % 2 ? 0.05 : 0.08);
        const fig = [0, 7, 12, 7], ton = akk[0] + fig[imTakt % 4];
        this._stimme('streich', hz(ton, 0), 0.17, t, 0.07);
        if (st === 3) this._stimme('streich', hz(ton + 12, 0), 0.08, t + TEMPO.schritt / 2, 0.05);
        if (melodie) { const n = liedSchritte('moll').get(zyklus); if (n) this._stimme('blech', hz(n[0], st === 3 ? 1 : 0), n[1] * TEMPO.schritt, t, 0.13); }
      }
    }
  }

  _taktAnfang(takt, t, s = takt * 8) {
    // the layer changes only here
    if (this.stille > 0) this.stille = 0;
    this.stufe = this.wunsch;
    const name = stueckFuer(this.stufe, this.summen);
    if (this.puffer[name]) {
      if (!this.band || this.band.name !== name) this._bandAn(name, s, t);
      this.padG.gain.setTargetAtTime(0, t, 0.1); this.chorG.gain.setTargetAtTime(0, t, 0.1);
      return;
    }
    this._dekodiere(name); this._bandAus(t, 0.3);
    const st = this.stufe, art = st === 0 ? 'dur' : 'moll', [wurzel, iv] = AKKORDE[art][takt % 4];
    const toene = [wurzel + iv[0], wurzel + iv[1], wurzel + iv[2], wurzel + iv[0] + 12];
    this.pad.forEach((paar, i) => { for (const o of paar) o.frequency.setTargetAtTime(hz(toene[i], st === 0 ? 0 : -1), t, 0.12); });
    const padLaut = [0.55, 0.42, 0.32, 0.4][st], padHell = [1100, 520, 900, 1400][st];
    this.padG.gain.setTargetAtTime(padLaut, t, 0.6); this.padF.frequency.setTargetAtTime(padHell, t, 0.6);
    this.chor.forEach(([i, o]) => o.frequency.setTargetAtTime(hz(toene[i], 0), t, 0.2));
    this.chorG.gain.setTargetAtTime(st === 3 ? 0.5 : 0, t, 0.8);
  }

  // --- instruments
  _hin(g) { g.connect(this.raum); }
  _stimme(art, f, dauer, t, laut) {
    const c = this.k.ctx, g = c.createGain(), aus = t + dauer + 0.4;
    g.gain.setValueAtTime(0.0001, t);
    const oszi = (typ, fr, det = 0) => { const o = c.createOscillator(); o.type = typ; o.frequency.value = fr; o.detune.value = det; o.start(t); o.stop(aus); return o; };
    if (art === 'pfeif') {
      const o = oszi('sine', f * 2), v = oszi('sine', 5.5), vg = c.createGain(); vg.gain.value = f * 0.012; v.connect(vg); vg.connect(o.frequency);
      o.connect(g); g.gain.exponentialRampToValueAtTime(laut, t + 0.06); g.gain.setTargetAtTime(0.0001, t + dauer * 0.85, 0.07);
    } else if (art === 'summ') {
      // many people humming: detuned saws through an "mm" formant
      const f1 = c.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 330; f1.Q.value = 3;
      const f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 900; f2.Q.value = 6;
      for (const d of [-14, -5, 4, 13]) { const o = oszi('sawtooth', f, d); o.connect(f1); o.connect(f2); }
      f1.connect(g); f2.connect(g);
      g.gain.exponentialRampToValueAtTime(laut, t + 0.12); g.gain.setTargetAtTime(0.0001, t + dauer * 0.9, 0.12);
    } else if (art === 'blech' || art === 'horn') {
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.5;
      const hell = art === 'horn' ? 2600 : 1700;
      lp.frequency.setValueAtTime(350, t); lp.frequency.exponentialRampToValueAtTime(hell, t + 0.07); lp.frequency.exponentialRampToValueAtTime(hell * 0.55, t + 0.35);
      for (const d of [-6, 6]) oszi('sawtooth', f, d).connect(lp);
      if (art === 'horn') oszi('sawtooth', f / 2, 0).connect(lp);
      lp.connect(g); g.gain.exponentialRampToValueAtTime(laut, t + 0.05); g.gain.setTargetAtTime(0.0001, t + dauer * 0.92, 0.06);
    } else if (art === 'streich') {
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(4000, f * 3); bp.Q.value = 0.8;
      for (const d of [-8, 8]) oszi('sawtooth', f, d).connect(bp);
      bp.connect(g); g.gain.exponentialRampToValueAtTime(laut, t + 0.015); g.gain.setTargetAtTime(0.0001, t + dauer * 0.7, 0.04);
    } else if (art === 'puls') {
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(700, t); lp.frequency.exponentialRampToValueAtTime(140, t + dauer);
      oszi('sawtooth', f).connect(lp); lp.connect(g);
      g.gain.exponentialRampToValueAtTime(laut, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    }
    this._hin(g);
  }
  _zupf(akk, t, laut) {
    const c = this.k.ctx, [w, iv] = akk;
    iv.forEach((s, i) => {
      const t0 = t + i * 0.018, o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle'; o.frequency.value = hz(w + s, 0) * (w + s < -2 ? 2 : 1);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(laut, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
      o.connect(g); this._hin(g); o.start(t0); o.stop(t0 + 0.95);
    });
  }
  _tick(t, laut) {
    const c = this.k.ctx, q = c.createBufferSource(); q.buffer = this.k.rauschen;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 5200; f.Q.value = 9;
    const g = c.createGain(); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    q.connect(f); f.connect(g); g.connect(this.bus); q.start(t, Math.random()); q.stop(t + 0.04);
  }
  _trommel(art, t, laut) {
    const c = this.k.ctx;
    if (art === 'kick' || art === 'pauke') {
      const o = c.createOscillator(), g = c.createGain(), tief = art === 'pauke';
      o.frequency.setValueAtTime(tief ? 110 : 130, t); o.frequency.exponentialRampToValueAtTime(tief ? 55 : 42, t + (tief ? 0.5 : 0.18));
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + (tief ? 0.9 : 0.3));
      o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + 1);
      if (!tief) return;
    }
    const q = c.createBufferSource(); q.buffer = this.k.rauschen;
    const f = c.createBiquadFilter();
    f.type = art === 'hat' ? 'highpass' : 'bandpass'; f.frequency.value = art === 'hat' ? 7000 : art === 'pauke' ? 400 : 1800; f.Q.value = art === 'snare' ? 0.9 : 0.7;
    const g = c.createGain(), d = art === 'hat' ? 0.04 : art === 'pauke' ? 0.25 : 0.16;
    g.gain.setValueAtTime(laut * (art === 'pauke' ? 0.4 : 1), t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    q.connect(f); f.connect(g); g.connect(this.bus); q.start(t, Math.random()); q.stop(t + d + 0.02);
    if (art === 'snare') { const o = c.createOscillator(), g2 = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(160, t + 0.08); g2.gain.setValueAtTime(laut * 0.5, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.1); o.connect(g2); g2.connect(this.bus); o.start(t); o.stop(t + 0.12); }
  }
}
