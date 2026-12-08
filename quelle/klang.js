// Töne, im Browser erzeugt (keine Dateien): Schuss, Einschlag, Nachladen, Regen.
export class Klang {
  constructor() { this.ctx = null; }

  // Muss aus einem Klick heraus aufgerufen werden, sonst bleibt der Browser stumm.
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const c = this.ctx = new AC();
      this.aus = c.createGain(); this.aus.gain.value = 0.55; this.aus.connect(c.destination);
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
}
