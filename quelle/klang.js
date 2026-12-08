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
    const v = 0.94 + Math.random() * 0.12;
    this._ton('sawtooth', 1150 * v, 170, 0.14, 0.2);
    this._ton('square', 420 * v, 70, 0.11, 0.16);
    this._stoss(0.09, 2600, 0.3, 'highpass');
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
    const l = Math.max(0, 1 - weit / 85);
    if (l < 0.03) return;
    this._ton('square', 640, 150, 0.12, 0.085 * l);
    this._stoss(0.05, 1500, 0.11 * l, 'bandpass', 2);
  }
  aua() { if (this.ctx) { this._ton('sawtooth', 170, 60, 0.2, 0.22); this._stoss(0.12, 480, 0.34, 'lowpass'); } }
  marker(tot) { if (this.ctx) this._ton('triangle', tot ? 1300 : 950, tot ? 2000 : 1150, tot ? 0.09 : 0.045, tot ? 0.16 : 0.1); }
  warnung(weit) { if (this.ctx) { const l = Math.max(0, 1 - weit / 60); if (l > 0.03) this._ton('sawtooth', 220, 440, 0.3, 0.1 * l); } }
  funk() { if (this.ctx) { this._ton('sine', 1250, 1250, 0.05, 0.05); setTimeout(() => this.ctx && this._ton('sine', 1660, 1660, 0.06, 0.05), 70); } }
  _folge(toene, form = 'triangle', laut = 0.12) { if (!this.ctx) return; toene.forEach(([f, ms, d], k) => setTimeout(() => this.ctx && this._ton(form, f, f * 0.995, d || 0.22, laut), ms)); }
  fanfare() { this._folge([[392, 0], [523, 130], [659, 260], [784, 420, 0.5]], 'sawtooth', 0.09); }
  geschafft() { this._folge([[523, 0], [659, 110], [784, 220], [1047, 360, 0.6]], 'triangle', 0.14); }
  sammeln() { this._folge([[880, 0, 0.1], [1320, 70, 0.16]], 'sine', 0.12); }
  gefallen() { this._folge([[330, 0, 0.3], [247, 220, 0.3], [165, 460, 0.8]], 'sawtooth', 0.12); }
}
