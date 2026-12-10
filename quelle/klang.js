// Töne, im Browser erzeugt (keine Dateien): Schuss, Einschlag, Nachladen, Regen.
export class Klang {
  constructor() { this.ctx = null; this.pegel = 0.7; }

  // Lautstärke 0..1
  laut(v) { this.pegel = v; if (this.ctx) this.aus.gain.value = v * 0.8; }

  // Muss aus einem Klick heraus aufgerufen werden, sonst bleibt der Browser stumm.
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const c = this.ctx = new AC();
      this.aus = c.createGain(); this.aus.gain.value = this.pegel * 0.8; this.aus.connect(c.destination);
      const n = c.sampleRate * 2, puffer = c.createBuffer(1, n, c.sampleRate), d = puffer.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.rauschen = puffer;
      // Regen: gefiltertes Rauschen in Dauerschleife
      const q = c.createBufferSource(); q.buffer = puffer; q.loop = true;
      const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
      const tp = c.createBiquadFilter(); tp.type = 'lowpass'; tp.frequency.value = 7000;
      this.regenLaut = c.createGain(); this.regenLaut.gain.value = 0;
      q.connect(hp); hp.connect(tp); tp.connect(this.regenLaut); this.regenLaut.connect(this.aus);
      q.start();
      if (c.state === 'suspended') c.resume().catch(() => {});
    } catch (e) { this.ctx = null; }
  }

  _stoss(dauer, freq, laut, art = 'bandpass', guete = 1) {
    const c = this.ctx, t = c.currentTime;
    const q = c.createBufferSource(); q.buffer = this.rauschen; q.loopStart = Math.random(); 
    const f = c.createBiquadFilter(); f.type = art; f.frequency.value = freq; f.Q.value = guete;
    const g = c.createGain(); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dauer);
    q.connect(f); f.connect(g); g.connect(this.aus);
    q.start(t, Math.random()); q.stop(t + dauer + 0.02);
  }
  _ton(form, f0, f1, dauer, laut) {
    const c = this.ctx, t = c.currentTime;
    const o = c.createOscillator(); o.type = form; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dauer);
    const g = c.createGain(); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dauer);
    o.connect(g); g.connect(this.aus);
    o.start(t); o.stop(t + dauer + 0.02);
  }

  schuss() {
    if (!this.ctx) return;
    this.letzterSchuss = this.ctx.currentTime;   // the music hears the fight
    const v = 0.94 + Math.random() * 0.12;
    this._ton('sawtooth', 1150 * v, 170, 0.14, 0.2);
    this._ton('square', 420 * v, 70, 0.11, 0.16);
    this._stoss(0.09, 2600, 0.3, 'highpass');
    this._ton('sine', 120 * v, 42, 0.13, 0.26);   // Bibel: jeder Schuss hat einen Bass
  }
  einschlag(weit) {
    if (!this.ctx) return;
    const l = Math.max(0, 1 - weit / 90);
    if (l < 0.03) return;
    this._stoss(0.12, 1400 + Math.random() * 900, 0.3 * l, 'bandpass', 2);
    this._ton('triangle', 300, 90, 0.08, 0.12 * l);
  }
  nachladen() {
    if (!this.ctx) return;
    this._stoss(0.04, 3200, 0.3, 'bandpass', 4);
    setTimeout(() => { if (this.ctx) { this._stoss(0.05, 1800, 0.35, 'bandpass', 5); this._ton('sine', 500, 1400, 0.25, 0.07); } }, 900);
  }
  leer() { if (this.ctx) this._stoss(0.03, 2400, 0.2, 'bandpass', 6); }
  regen(v) { if (this.ctx) this.regenLaut.gain.setTargetAtTime(v * 0.3, this.ctx.currentTime, 0.6); }
  // --- Kampf
  explosion(weit, gross = 1) {
    if (!this.ctx) return;
    const l = Math.max(0, 1 - weit / 170);
    if (l < 0.03) return;
    this._stoss(0.45 + 0.3 * gross, 260, 0.9 * l, 'lowpass');
    this._ton('sine', 95, 28, 0.35 + 0.25 * gross, 0.5 * l);
    this._stoss(0.14, 1900, 0.28 * l, 'bandpass', 1.5);
  }
  roboSchuss(weit) {
    if (!this.ctx) return;
    if (weit < 80) this.letzterSchuss = this.ctx.currentTime;
    const l = Math.max(0, 1 - weit / 85);
    if (l < 0.03) return;
    this._ton('square', 640, 150, 0.12, 0.085 * l);
    this._stoss(0.05, 1500, 0.11 * l, 'bandpass', 2);
  }
  aua() { if (this.ctx) { this._ton('sawtooth', 170, 60, 0.2, 0.22); this._stoss(0.12, 480, 0.34, 'lowpass'); } }
  // bullet on a robot: metal clank with a punch; a kill bangs harder
  blech(weit, tot = false) {
    if (!this.ctx) return;
    const l = Math.max(0, 1 - weit / 90); if (l < 0.03) return;
    this._stoss(tot ? 0.22 : 0.08, tot ? 900 : 2400, (tot ? 0.55 : 0.32) * l, 'bandpass', tot ? 1 : 3);
    this._ton('square', tot ? 220 : 520, tot ? 60 : 380, tot ? 0.16 : 0.05, (tot ? 0.16 : 0.07) * l);
    this._ton('sine', tot ? 90 : 160, 40, tot ? 0.25 : 0.1, (tot ? 0.32 : 0.14) * l);
  }
  // Landeschiffe: tiefes Triebwerksdröhnen (Dauerton, l = 0..1) und das Zischen der Luke
  triebwerk(l) { this._dauer('schiffTon', 170, 0.7, 0.55 * l, l > 0.02, 'lowpass'); this._dauer('schiffPfeifen', 1300, 3, 0.05 * l, l > 0.15, 'bandpass'); }
  luke(weit) { if (this.ctx) { const l = Math.max(0, 1 - weit / 90); if (l > 0.03) { this._stoss(0.6, 1100, 0.35 * l, 'bandpass', 0.7); this._ton('square', 140, 70, 0.3, 0.08 * l); } } }
  zischen(weit) { if (this.ctx) { const l = Math.max(0, 1 - weit / 50); if (l > 0.03) { this._stoss(0.2, 5200, 0.3 * l, 'highpass'); this._ton('sawtooth', 500, 1700, 0.18, 0.07 * l); } } }
  marker(tot, kopf = false) {
    if (!this.ctx) return;
    this._ton('triangle', tot ? 1300 : 950, tot ? 2000 : 1150, tot ? 0.09 : 0.045, tot ? 0.16 : 0.1);
    // Kopftreffer: helles, kurzes Klingen obendrauf
    if (kopf) { this._ton('sine', 2350, 2300, 0.07, 0.09); this._ton('square', 3100, 3000, 0.03, 0.025); }
  }
  // Jeder Robotertyp hat ein eigenes Geräusch (Bibel); der gefährlichste (Brecher) ist am lautesten.
  roboter(art, weit) {
    if (!this.ctx) return;
    const l = Math.max(0, 1 - weit / 45); if (l < 0.05) return;
    if (art === 'laeufer') { this._stoss(0.05, 1900, 0.12 * l, 'bandpass', 5); setTimeout(() => this.ctx && this._ton('square', 420, 300, 0.05, 0.03 * l), 60); }   // Servo-Tritt im Takt
    else if (art === 'spaeher') this._ton('sawtooth', 880, 940, 0.35, 0.035 * l);                                                                       // Surren
    else if (art === 'brecher') { this._stoss(0.18, 140, 0.4 * l, 'lowpass'); this._ton('square', 70, 48, 0.25, 0.1 * l); this._ton('sine', 1040, 1040, 0.22, 0.07 * l); }   // heavy step + the reversing-truck beep (player's table)
    else if (art === 'krabbler') { for (let i = 0; i < 3; i++) setTimeout(() => this.ctx && this._stoss(0.02, 5200, 0.07 * l, 'highpass'), i * 45); } // Klackern
    else if (art === 'koloss') this._ton('sine', 46, 40, 0.8, 0.22 * l);                                                                               // Grollen
  }
  warnung(weit) { if (this.ctx) { const l = Math.max(0, 1 - weit / 60); if (l > 0.03) this._ton('sawtooth', 220, 440, 0.3, 0.1 * l); } }
  funk() { if (this.ctx) { this._ton('sine', 1250, 1250, 0.05, 0.05); setTimeout(() => this.ctx && this._ton('sine', 1660, 1660, 0.06, 0.05), 70); } }
  _folge(toene, form = 'triangle', laut = 0.12) { if (!this.ctx) return; toene.forEach(([f, ms, d], k) => setTimeout(() => this.ctx && this._ton(form, f, f * 0.995, d || 0.22, laut), ms)); }
  fanfare() { this._folge([[392, 0], [523, 130], [659, 260], [784, 420, 0.5]], 'sawtooth', 0.09); }
  geschafft() { this._folge([[523, 0], [659, 110], [784, 220], [1047, 360, 0.6]], 'triangle', 0.14); }
  sammeln() { this._folge([[880, 0, 0.1], [1320, 70, 0.16]], 'sine', 0.12); }
  gefallen() { this._folge([[330, 0, 0.3], [247, 220, 0.3], [165, 460, 0.8]], 'sawtooth', 0.12); }
  // --- Bosskampf
  bruellen(weit, gross = false) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime, l = Math.max(0.25, 1 - weit / 120), d = gross ? 2.2 : 1.6;
    // tiefes, mechanisches Brüllen: zwei verstimmte Sägezähne mit Vibrato durch einen wandernden Tiefpass
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 6;
    f.frequency.setValueAtTime(200, t); f.frequency.linearRampToValueAtTime(900, t + 0.4); f.frequency.exponentialRampToValueAtTime(150, t + d);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * l, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    const vib = c.createOscillator(); vib.frequency.value = 13; const vt = c.createGain(); vt.gain.value = 9;
    vib.connect(vt);
    for (const [f0, typ] of [[62, 'sawtooth'], [93, 'sawtooth'], [41, 'square']]) {
      const o = c.createOscillator(); o.type = typ; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * 0.7, t + d);
      vt.connect(o.frequency); o.connect(f); o.start(t); o.stop(t + d + 0.05);
    }
    vib.start(t); vib.stop(t + d + 0.05);
    f.connect(g); g.connect(this.aus);
    this._stoss(d * 0.8, 380, 0.35 * l, 'lowpass');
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
      o.connect(f); o2.connect(f); f.connect(g); g.connect(this.aus); o.start(); o2.start();
      this.summen = g;
    }
    this.summen.gain.setTargetAtTime(an ? 0.07 : 0, this.ctx.currentTime, 0.04);
  }
  blitzsprung() { if (this.ctx) { this._ton('sawtooth', 300, 2400, 0.12, 0.12); this._stoss(0.12, 4000, 0.25, 'highpass'); } }
  donner(hoch) {
    if (!this.ctx) return;
    this._stoss(0.06, 5000, 0.6, 'highpass');
    this._stoss(1.4, 140, 0.9, 'lowpass'); this._ton('sine', 80, 25, 1.1, 0.5);
    if (hoch) setTimeout(() => { if (this.ctx) this._stoss(1.2, 90, 0.6, 'lowpass'); }, 180);
  }
  schweben(an) {
    if (!this.ctx) return;
    if (!this.wind) {
      const c = this.ctx, q = c.createBufferSource(); q.buffer = this.rauschen; q.loop = true;
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 0.7;
      const g = c.createGain(); g.gain.value = 0; q.connect(f); f.connect(g); g.connect(this.aus); q.start();
      this.wind = g;
    }
    this.wind.gain.setTargetAtTime(an ? 0.2 : 0, this.ctx.currentTime, 0.12);
  }
  ausweichen() { if (this.ctx) { this._stoss(0.22, 900, 0.22, 'bandpass', 0.8); this._ton('sine', 220, 120, 0.15, 0.06); } }

  // --- Dauerton aus gefiltertem Rauschen (Froststrahl, Zeitlupe): einmal anlegen, dann nur lauter und leiser
  _dauer(name, freq, guete, laut, an, art = 'bandpass') {
    if (!this.ctx) return;
    if (!this[name]) {
      const c = this.ctx, q = c.createBufferSource(); q.buffer = this.rauschen; q.loop = true;
      const f = c.createBiquadFilter(); f.type = art; f.frequency.value = freq; f.Q.value = guete;
      const g = c.createGain(); g.gain.value = 0; q.connect(f); f.connect(g); g.connect(this.aus); q.start();
      this[name] = g;
    }
    this[name].gain.setTargetAtTime(an ? laut : 0, this.ctx.currentTime, 0.06);
  }
  // --- Superkraft
  superBereit() { this._folge([[660, 0, 0.12], [880, 90, 0.12], [1320, 180, 0.35]], 'triangle', 0.11); }
  superkraft() { if (!this.ctx) return; this._stoss(0.7, 220, 0.6, 'lowpass'); this._ton('sawtooth', 110, 660, 0.5, 0.16); this._folge([[523, 60, 0.2], [784, 160, 0.2], [1047, 260, 0.6]], 'sawtooth', 0.1); }
  superEnde() { if (this.ctx) this._ton('triangle', 700, 180, 0.4, 0.09); }
  // --- Haken
  flinte() { if (!this.ctx) return; this._stoss(0.22, 900, 0.75, 'lowpass'); this._stoss(0.09, 3200, 0.45, 'highpass'); this._ton('square', 190, 45, 0.2, 0.3); setTimeout(() => { if (this.ctx) { this._stoss(0.04, 2200, 0.2, 'bandpass', 5); setTimeout(() => this.ctx && this._stoss(0.05, 1500, 0.24, 'bandpass', 5), 110); } }, 190); }
  kette() { if (!this.ctx) return; for (let i = 0; i < 5; i++) setTimeout(() => this.ctx && this._stoss(0.03, 3800 + Math.random() * 2500, 0.16, 'bandpass', 7), i * 28); this._ton('sawtooth', 500, 1500, 0.14, 0.06); }
  hakenFest() { if (!this.ctx) return; this.kette(); setTimeout(() => { if (this.ctx) { this._ton('triangle', 1700, 900, 0.1, 0.16); this._stoss(0.06, 2600, 0.3, 'bandpass', 6); } }, 120); }
  // --- Frost
  // the pilot flame catching: a short gas hiss and a soft whump (Funke's ultimate, before the horn)
  zuendflamme() { if (this.ctx) { this._stoss(0.7, 3400, 0.22, 'highpass'); this._stoss(0.35, 500, 0.3, 'lowpass'); this._ton('sine', 90, 45, 0.3, 0.18); } }
  flammen(an) { this._dauer('flammTon', 420, 0.5, 0.55, an, 'lowpass'); this._dauer('flammZisch', 2600, 1.2, 0.08, an, 'bandpass'); }   // Funke's flamethrower roar
  froststrahl(an) { this._dauer('frostTon', 3400, 0.9, 0.16, an, 'highpass'); }
  gefriert() { if (!this.ctx) return; this._ton('triangle', 2400, 3600, 0.16, 0.1); this._stoss(0.18, 5200, 0.22, 'highpass'); }
  klirr(laut = 1) { if (!this.ctx) return; this._stoss(0.3, 6000, 0.4 * laut, 'highpass'); for (let i = 0; i < 4; i++) setTimeout(() => this.ctx && this._ton('triangle', 2200 + Math.random() * 2600, 1500, 0.09, 0.09 * laut), i * 35); }
  zapfen() { if (!this.ctx) return; this._ton('triangle', 1900, 500, 0.12, 0.16); this._stoss(0.1, 4200, 0.3, 'highpass'); }
  eisbahn() { if (!this.ctx) return; this._stoss(0.6, 2600, 0.24, 'bandpass', 0.8); this._ton('sine', 500, 1300, 0.4, 0.06); }
  eiswand() { if (!this.ctx) return; this._stoss(0.5, 300, 0.5, 'lowpass'); this._ton('triangle', 300, 1900, 0.35, 0.12); this._stoss(0.35, 5000, 0.2, 'highpass'); }
  // --- Kurbel
  niete() { if (!this.ctx) return; const v = 0.93 + Math.random() * 0.14; this._ton('square', 310 * v, 90, 0.07, 0.17); this._stoss(0.05, 2100, 0.32, 'bandpass', 2); }
  kanone() { if (!this.ctx) return; this._stoss(0.2, 500, 0.6, 'lowpass'); this._ton('sawtooth', 240, 50, 0.18, 0.24); this._stoss(0.06, 3000, 0.25, 'highpass'); }
  aufbau() { this._folge([[300, 0, 0.08], [450, 80, 0.08], [600, 160, 0.08], [900, 240, 0.2]], 'square', 0.07); if (this.ctx) this._stoss(0.25, 1500, 0.25, 'bandpass', 3); }
  abbau() { this._folge([[700, 0, 0.1], [420, 90, 0.2]], 'square', 0.06); }
  mine() { if (!this.ctx) return; this._stoss(0.05, 1200, 0.3, 'bandpass', 4); setTimeout(() => this.ctx && this._ton('sine', 1500, 1500, 0.07, 0.07), 520); }
  turmSchuss(weit) { if (!this.ctx) return; const l = Math.max(0, 1 - weit / 70); if (l < 0.03) return; this._ton('square', 520, 140, 0.05, 0.1 * l); this._stoss(0.04, 2600, 0.2 * l, 'bandpass', 2); }
  // --- Schatten
  gewehr() { if (!this.ctx) return; this._stoss(0.05, 4500, 0.7, 'highpass'); this._stoss(0.5, 380, 0.7, 'lowpass'); this._ton('sawtooth', 900, 60, 0.3, 0.25); this._ton('sine', 2600, 700, 0.5, 0.05); }
  tarnung(an) { if (!this.ctx) return; if (an) { this._ton('sine', 1400, 300, 0.4, 0.1); this._stoss(0.4, 2400, 0.16, 'bandpass', 2); } else { this._ton('sine', 300, 1400, 0.25, 0.1); } }
  zeitlupe(an) { this._dauer('zeitTon', 160, 2.5, 0.3, an, 'lowpass'); if (this.ctx && an) this._ton('sine', 900, 90, 1.1, 0.14); }
  // Sieg über einen Boss: dumpfer Schlag, dann ein heller Akkord, der aufblüht
  // Air-raid siren over the city (mission 1): a slow rise and fall, on until switched off
  // footsteps (player 10 Dec: "small details, sound details like footsteps"): a soft heel thump and a scuff, by ground
  schritt(boden = 'stein', laut = 1) {
    if (!this.ctx) return;
    const v = 0.9 + Math.random() * 0.2, l = 0.15 * laut;
    if (boden === 'holz') { this._ton('sine', 190 * v, 95, 0.09, l); this._stoss(0.06, 850 * v, l * 0.7, 'bandpass', 2.2); }
    else if (boden === 'nass') { this._stoss(0.1, 2300 * v, l * 0.9, 'bandpass', 0.8); this._ton('sine', 140 * v, 70, 0.07, l * 0.55); }
    else { this._ton('sine', 150 * v, 70, 0.06, l * 0.8); this._stoss(0.05, 1500 * v, l * 0.75, 'bandpass', 1.4); }
  }
  landung(stark) { if (!this.ctx) return; const l = Math.min(1, stark); this._ton('sine', 120, 45, 0.16, 0.32 * l); this._stoss(0.12, 700, 0.3 * l, 'lowpass'); }
  // a robot's foot: light clank for Walkers, a heavy stomp for Breakers and the Colossus
  roboSchritt(schwer, weit) {
    if (!this.ctx) return;
    const l = Math.max(0, 1 - weit / (schwer ? 45 : 26)); if (l < 0.05) return;
    const v = 0.92 + Math.random() * 0.16;
    this._ton('square', (schwer ? 70 : 140) * v, schwer ? 38 : 85, schwer ? 0.18 : 0.07, (schwer ? 0.2 : 0.07) * l);
    this._stoss(schwer ? 0.14 : 0.05, (schwer ? 900 : 2600) * v, (schwer ? 0.2 : 0.09) * l, 'bandpass', 2);
  }
  sirene(an) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime;
    if (an && !this._sirene) {
      const o = c.createOscillator(), o2 = c.createOscillator(); o.type = 'sawtooth'; o2.type = 'square';
      const lfo = c.createOscillator(), tief = c.createGain(); lfo.frequency.value = 0.09; tief.gain.value = 230;
      o.frequency.value = 520; o2.frequency.value = 523; lfo.connect(tief); tief.connect(o.frequency); tief.connect(o2.frequency);
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400;
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 3);
      o.connect(f); o2.connect(f); f.connect(g); g.connect(this.aus);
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
      o.connect(g); g.connect(this.aus); o.start(t); lfo.start(t);
      this._polizei = { o, lfo, g };
    } else if (!an && this._polizei) {
      const s = this._polizei; this._polizei = null;
      s.g.gain.setTargetAtTime(0.0001, t, 0.4); s.o.stop(t + 2); s.lfo.stop(t + 2);
    }
    if (an && this._polizei) this._polizei.g.gain.setTargetAtTime(0.012 + 0.06 * (1 - weit), t, 0.3);
  }
  // Anti-aircraft gun on the quay: a dull thump
  flak(weit) {
    if (!this.ctx) return;
    const l = Math.max(0, 1 - weit / 400);
    if (l < 0.03) return;
    this._ton('sine', 110, 38, 0.35, 0.35 * l);
    this._stoss(0.2, 500, 0.25 * l, 'lowpass');
  }
  // The power fails: the city's hum drops away, a heavy clunk
  // the grid comes back: a rising hum and the clunk of the breakers
  stromAn() {
    if (!this.ctx) return;
    this._ton('sine', 40, 120, 1.4, 0.22);
    this._ton('sawtooth', 30, 90, 1.1, 0.05);
    this._stoss(0.18, 900, 0.4, 'bandpass', 1.2);
  }
  strom() {
    if (!this.ctx) return;
    this._ton('sawtooth', 120, 30, 1.8, 0.16);
    this._ton('sine', 60, 20, 1.2, 0.3);
    this._stoss(0.4, 300, 0.5, 'lowpass');
  }
  sieg() {
    if (!this.ctx) return;
    this.explosion(0, 3);
    const c = this.ctx, t = c.currentTime + 0.5;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 1.2); g.gain.exponentialRampToValueAtTime(0.0008, t + 6);
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(4000, t + 2);
    f.connect(g); g.connect(this.aus);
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
      const aus = c.createGain(); aus.gain.value = 0.0001; aus.connect(this.aus);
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
