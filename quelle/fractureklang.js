// Der Klang der Fracture (doku/sound-und-musik.md, Abschnitt 6): tiefes Dröhnen und Glasresonanz, solange der Riss am
// Himmel steht; an den Anomalien im Boden wird er räumlich und verzerrt. Direkt darüber hört man kurz die normale Stadt.
const WEIT = 24, DRUNTER = 3.5, PAUSE = 60;

export class FractureKlang {
  constructor(klang, kulisse = null, zufall = Math.random) {
    Object.assign(this, { klang, kulisse, zufall, bett: null, uhr: 3, warPuls: false, ruhe: 0 });
  }
  // stark: 0..1 wie offen der Riss ist, puls: rissPuls.value, orte: Anomalien [{x, z}], ort: Spieler
  schritt(dt, { stark = 0, puls = 0, ort, orte = [] }) {
    const K = this.klang; if (!K.ctx) return;
    let weit = Infinity; for (const a of orte) weit = Math.min(weit, Math.hypot(a.x - ort.x, a.z - ort.z));
    const nah = K._nah(weit, WEIT), laut = Math.max(stark * 0.5, nah);
    this.ruhe -= dt;
    if (laut <= 0.01) { this.aus(); return; }
    const t = K.ctx.currentTime, f = K.mix.faktor('umgebung', t);
    if (!this.bett) this._bett();
    this.bett.tief.setTargetAtTime(0.05 * laut * f, t, 0.8);
    this.bett.glas.setTargetAtTime(0.006 * laut * f * (weit < 5 ? 2.5 : 1), t, 0.5);
    if (puls > 0 && !this.warPuls && stark > 0) this._spiel(() => this._welle(stark));
    this.warPuls = puls > 0;
    if ((this.uhr -= dt) <= 0) {
      this.uhr = 2 + this.zufall() * (nah > 0.5 ? 2 : 9);
      this._spiel(() => this._funke(laut, weit));
    }
    if (weit < DRUNTER && this.ruhe <= 0) { this.ruhe = PAUSE; this._normal(ort); }
  }
  aus() {
    const b = this.bett; if (!b) return;
    this.bett = null;
    const t = this.klang.ctx.currentTime;
    for (const g of [b.tief, b.glas]) { g.cancelScheduledValues(t); g.setTargetAtTime(0, t, 0.2); }
    for (const q of b.quellen) q.stop(t + 1.2);
  }
  _spiel(fn) { this.klang.als('umgebung', 30, fn); }
  _bett() {
    const K = this.klang, c = K.ctx, quellen = [];
    const gain = (v, ziel) => { const g = c.createGain(); g.gain.value = v; g.connect(ziel); return g; };
    const osc = (form, f, ziel) => { const o = c.createOscillator(); o.type = form; o.frequency.value = f; o.connect(ziel); o.start(); quellen.push(o); };
    const tief = gain(0, K.fx), glas = gain(0, K.fx);
    osc('sine', 46, tief); osc('sine', 46.7, tief); osc('triangle', 69, gain(0.4, tief));
    const schimmer = gain(0.5, glas), hub = gain(0.5, schimmer.gain);   // das Glas atmet
    osc('sine', 0.11, hub); osc('sine', 1760, schimmer); osc('sine', 2637, gain(0.6, schimmer));
    this.bett = { tief: tief.gain, glas: glas.gain, quellen };
  }
  // ein einzelnes Ereignis: Glasknacken, Knistern, verbogene Glocke oder rückwärts laufender Impuls
  _funke(l, weit) {
    const K = this.klang, r = this.zufall, art = Math.floor(r() * 4), o = { ziel: K.fx };
    if (art === 0) for (let i = 0; i < 4; i++) K._stoss(0.02, 4000 + r() * 4000, 0.12 * l, 'bandpass', 8, { ...o, bei: i * 0.03 + r() * 0.05 });
    else if (art === 1) for (let i = 0; i < 9; i++) K._stoss(0.012, 1500 + r() * 2500, 0.07 * l, 'highpass', 0, { ...o, bei: r() * 0.5 });
    else if (art === 2) { const f = 300 + r() * 200; K._ton('sine', f, f * 0.93, 2.5, 0.05 * l, o); K._ton('sine', f * 2.76, f * 2.6, 1.6, 0.025 * l, o); }
    else K._stoss(0.9, 900, 0.16 * l, 'bandpass', 2, { ...o, an: 0.85 });
    if (weit < 5) K._ton('sawtooth', 190 + r() * 300, 40 + r() * 60, 0.5, 0.05 * l, o);
  }
  _welle(l) {
    const K = this.klang, o = { ziel: K.fx };
    K._ton('sine', 38, 62, 3.5, 0.18 * l, { ...o, an: 1.5 });
    [1175, 1568, 2349].forEach((f, i) => K._ton('triangle', f, f * 1.01, 2.2, 0.025 * l, { ...o, bei: 1 + i * 0.25, an: 0.4 }));
  }
  // die normale Stadt, gut drei Sekunden lang: Kinder, ein Auto, Gespräche, die Bahn. Dann ist alles wieder weg.
  _normal(ort) {
    const K = this.klang, u = this.kulisse;
    this._spiel(() => {
      const o = { ziel: K.fx };
      for (let i = 0; i < 7; i++) { const f = 700 + this.zufall() * 500; K._ton('triangle', f, f * 1.35, 0.11, 0.05, { ...o, bei: 0.2 + i * 0.19 + this.zufall() * 0.08, an: 0.02 }); }
      K._stoss(2.6, 380, 0.14, 'lowpass', 0, { ...o, bei: 0.4, an: 1.3 });
      if (u) { u._stimmen(K.fx, 0.9); u._zug(K.fx, 0.7); }
    });
  }
}
