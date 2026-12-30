// Klangkulisse des Brooklyn-Blocks, über das Mischpult aus klang.js (keine Dateien). Alles leise: es liegt unter dem Gefecht.
//   Dauerschichten: Stadtrauschen + Wind, Klimaanlage an der nächsten Wand, Generator an der Station (zusammen 4 Oszillatoren).
//   Einzelklänge: nach ZEITEN, an den Orten aus QUELLEN; leiser mit der Entfernung, im Kampf seltener und leiser.
import { HAEUSER, LAEDEN_H, BAEUME, LAMPEN, STATION, WAGEN_B, anLinie, lage } from './brooklynplan.js';

// Orte [x, z]
const HAUS = HAEUSER.filter((h) => !h.kulisse), OHNE_MARKISE = ['friseur', 'lager'];
const front = (h, u, v = 0.5) => { const p = lage(h).welt(h.w * u, v); return [p.x, p.z]; };
const UNTERBAHN = LAEDEN_H.map((L) => { const o = anLinie(L.z); return [o.x, o.z]; });
const LAEDEN = [...UNTERBAHN, ...HAUS.filter((h) => h.laden !== 'lager').map((h) => front(h, 0.5))];
const BAHNHOF = [(STATION.x0 + STATION.x1) / 2, (STATION.z0 + STATION.z1) / 2];
export const QUELLEN = {
  sirene: [[-240, -40], [230, -60], [30, -270], [-60, 250]],          // weit draußen
  zug: [[14, 190], [-190, -40]],                                      // ferne Enden der Hochbahn
  tauben: [...BAEUME, ...LAMPEN],
  voegel: BAEUME,
  klingel: LAEDEN,
  leiter: HAUS.map((h) => front(h, 0.2)),
  markise: [...UNTERBAHN, ...HAUS.filter((h) => !OHNE_MARKISE.includes(h.laden)).map((h) => front(h, 0.5, 1))],
  blech: [...LAMPEN, ...UNTERBAHN],
  stimmen: LAEDEN,
  radio: LAEDEN,
  kaffee: [[WAGEN_B[0], WAGEN_B[1]]],
  werkzeug: [[STATION.x1 + 1.5, STATION.z1 - 2]],
  durchsage: [BAHNHOF],
  klima: HAUS.map((h) => front(h, 0.75, 0.3)),                        // Dauerton
  generator: [[STATION.x0 - 1.5, STATION.z0 + 1]],                    // Dauerton
};
// je Einzelklang: [frühestens s, spätestens s, Reichweite m, Hall]
export const ZEITEN = {
  voegel: [6, 15, 30, 0.1], klingel: [25, 60, 40, 0.15], leiter: [20, 45, 30, 0.2],
  sirene: [35, 80, 520, 0.4], zug: [28, 60, 420, 0.35], tauben: [7, 18, 26, 0.1], markise: [5, 13, 22, 0.08],
  blech: [12, 30, 40, 0.3], stimmen: [6, 14, 24, 0.15], radio: [30, 70, 24, 0.15], kaffee: [11, 24, 22, 0.1],
  werkzeug: [4, 11, 26, 0.15], durchsage: [25, 55, 60, 0.45],
};

export class Kulisse {
  constructor(klang, zufall = Math.random) {
    this.klang = klang; this.zufall = zufall; this.dauer = null;
    this.rest = {}; for (const n in ZEITEN) this.rest[n] = zufall() * ZEITEN[n][1];   // erster Einsatz irgendwann
  }
  // rechts: Richtung {x, z} nach rechts aus Sicht der Kamera; damit kommt jeder Einzelklang von seiner Seite
  schritt(dt, ort, kampf = false, rechts = null) {
    this.rechts = rechts;
    if (!this.klang.ctx) return;
    if (!this.dauer) this._bett();
    const t = this.klang.ctx.currentTime, nah = (liste, R) => this.klang._nah(Math.min(...liste.map(([x, z]) => Math.hypot(x - ort.x, z - ort.z))), R);
    this.dauer.klima.setTargetAtTime(0.018 * nah(QUELLEN.klima, 14) * this.klang.mix.faktor('umgebung', t), t, 0.3);
    this.dauer.generator.setTargetAtTime(0.05 * nah(QUELLEN.generator, 30) * this.klang.mix.faktor('umgebung', t), t, 0.3);
    this.dauer.bett.setTargetAtTime(0.022 * this.klang.mix.faktor('umgebung', t), t, 1);
    for (const n in ZEITEN) {
      if ((this.rest[n] -= kampf ? dt * 0.4 : dt) > 0) continue;
      const [a, b] = ZEITEN[n]; this.rest[n] = a + this.zufall() * (b - a);
      this.spiel(n, ort, kampf);
    }
  }
  // ein Einzelklang an einer zufälligen Quelle in Hörweite; false: keine da
  spiel(name, ort, kampf = false) {
    const K = this.klang; if (!K.ctx) return false;
    const [, , R, hall] = ZEITEN[name], nahe = QUELLEN[name].map(([x, z]) => Math.hypot(x - ort.x, z - ort.z)).filter((d) => K._nah(d, R) >= 0.03);
    if (!nahe.length) return false;
    const i = Math.floor(this.zufall() * nahe.length), weit = nahe[i];
    const [qx, qz] = QUELLEN[name].filter(([x, z]) => K._nah(Math.hypot(x - ort.x, z - ort.z), R) >= 0.03)[i];
    const seite = this.rechts && weit > 0 ? 0.8 * ((qx - ort.x) * this.rechts.x + (qz - ort.z) * this.rechts.z) / weit : 0;
    const k = K._kanal(weit, R, hall, seite);
    const an = () => this['_' + name](k, kampf ? 0.5 : 1); if (K.als) K.als('umgebung', 20, an); else an();
    return true;
  }
  aus() {
    const d = this.dauer; if (!d) return;
    this.dauer = null;
    const t = this.klang.ctx.currentTime;
    for (const g of [d.bett, d.klima, d.generator]) { g.cancelScheduledValues(t); g.setTargetAtTime(0, t, 0.15); }
    for (const q of d.quellen) q.stop(t + 1);
  }

  _bett() {
    const K = this.klang, c = K.ctx, quellen = [];
    const gain = (v, ziel) => { const g = c.createGain(); g.gain.value = v; g.connect(ziel); return g; };
    const filter = (art, f, q, ziel) => { const x = c.createBiquadFilter(); x.type = art; x.frequency.value = f; x.Q.value = q; x.connect(ziel); return x; };
    const osc = (form, f, ziel) => { const o = c.createOscillator(); o.type = form; o.frequency.value = f; o.connect(ziel); o.start(); quellen.push(o); };
    const rauschen = (ziel) => { const q = c.createBufferSource(); q.buffer = K.rauschen; q.loop = true; q.connect(ziel); q.start(); quellen.push(q); };
    const bett = gain(0, K.fx), klima = gain(0, K.fx), generator = gain(0, K.fx);
    // Stadt (tiefes Rauschen) und Wind (schwillt langsam an und ab)
    rauschen(filter('lowpass', 220, 0, gain(0.7, bett)));
    const boe = gain(0.3, bett), wind = filter('bandpass', 520, 0.8, boe), hub = c.createGain();
    hub.gain.value = 0.18; hub.connect(boe.gain); osc('sine', 0.07, hub); rauschen(wind);
    osc('triangle', 119, klima);                                        // Brummen; das Rauschen ist der Lüfter
    rauschen(filter('bandpass', 900, 1.5, gain(0.6, klima)));
    const tuckern = gain(0.6, generator), takt = c.createGain();        // Generator: tiefer Sägezahn, der stottert
    takt.gain.value = 0.4; takt.connect(tuckern.gain); osc('square', 13, takt); osc('sawtooth', 52, filter('lowpass', 260, 0, tuckern));
    bett.gain.setTargetAtTime(0.022, c.currentTime, 1.5);
    this.dauer = { bett: bett.gain, klima: klima.gain, generator: generator.gain, quellen };
  }
  // Filter vor dem Kanal (kleiner Lautsprecher, Mundraum)
  _band(f, q, ziel) { const x = this.klang.ctx.createBiquadFilter(); x.type = 'bandpass'; x.frequency.value = f; x.Q.value = q; x.connect(ziel); return x; }
  // unverständliches Gerede: Sägezahn-Silben durch zwei wandernde Formanten; gibt die Dauer zurück
  _gerede(ziel, laut, silben, hoehe, ab = 0) {
    const c = this.klang.ctx, r = this.zufall, mund = c.createGain(), f1 = this._band(600, 5, ziel), f2 = this._band(1400, 7, ziel);
    mund.connect(f1); mund.connect(f2);
    let bei = ab;
    for (let i = 0; i < silben; i++) {
      const d = 0.09 + r() * 0.12, f = hoehe * (0.85 + r() * 0.35);
      f1.frequency.setValueAtTime(350 + r() * 450, c.currentTime + bei); f2.frequency.setValueAtTime(950 + r() * 1200, c.currentTime + bei);
      this.klang._ton('sawtooth', f, f * (0.9 + r() * 0.2), d, laut, { ziel: mund, bei, an: 0.025 });
      bei += d + (r() < 0.2 ? 0.2 + r() * 0.2 : 0.02);
    }
    return bei;
  }

  // --- Einzelklänge: (ziel, l = Lautstärkefaktor)
  _sirene(ziel, l) {
    for (let i = 0; i < 4; i++) {
      const o = { ziel, an: 0.3, halt: 0.5, gleit: 1.1, tp: 1800 }, laut = 0.035 * l * [0.6, 1, 0.9, 0.5][i];
      this.klang._ton('triangle', 620, 940, 1.5, laut, { ...o, bei: i * 2.4 });
      this.klang._ton('triangle', 940, 620, 1.5, laut, { ...o, bei: i * 2.4 + 1.2 });
    }
  }
  _zug(ziel, l) {
    this.klang._stoss(6, 130, 0.22 * l, 'lowpass', 0, { ziel, an: 2.2, halt: 1.5 });
    for (let i = 0; i < 8; i++) for (const v of [0, 0.13]) this.klang._stoss(0.04, 900, 0.09 * l * Math.sin((i + 1) / 9 * Math.PI), 'bandpass', 4, { ziel, bei: 1 + i * 0.55 + v });
  }
  _tauben(ziel, l) {
    const f = 430 + this.zufall() * 90;
    for (const [bei, d, h] of [[0, 0.18, 1], [0.24, 0.42, 1.18], [0.75, 0.3, 0.95]]) this.klang._ton('sine', f * h, f * h * 0.82, d, 0.07 * l, { ziel, bei, an: 0.06 });
    if (this.zufall() < 0.25) for (let i = 0; i < 6; i++) this.klang._stoss(0.04, 1700, 0.05 * l, 'bandpass', 1, { ziel, bei: 1.3 + i * 0.075 });   // Flügel
  }
  _voegel(ziel, l) {
    const f = 2600 + this.zufall() * 1400;
    for (let i = 0, n = 3 + Math.floor(this.zufall() * 4); i < n; i++) this.klang._ton('sine', f, f * (i % 2 ? 0.8 : 1.25), 0.07, 0.035 * l, { ziel, bei: i * 0.12, an: 0.015 });
  }
  _klingel(ziel, l) { for (const bei of [0, 0.16]) this.klang._metall([2100, 3150, 4600], 0.35, 0.04 * l, { ziel, bei }); }
  _leiter(ziel, l) {
    for (let i = 0; i < 4; i++) { const f = 320 + this.zufall() * 260; this.klang._metall([f, f * 2.4], 0.25, 0.04 * l, { ziel, bei: i * 0.13 + this.zufall() * 0.08 }); }
  }
  _markise(ziel, l) {
    for (let i = 0, bei = 0; i < 5; i++, bei += 0.14 + this.zufall() * 0.2) this.klang._stoss(0.11, 420 + this.zufall() * 300, 0.09 * l, 'lowpass', 1, { ziel, bei, an: 0.025 });
  }
  _blech(ziel, l) {
    const f = 140 + this.zufall() * 80;
    this.klang._ton('sawtooth', f, f * 1.5, 1.1, 0.03 * l, { ziel, an: 0.4, tp: 700 });
    this.klang._ton('sawtooth', f * 1.47, f * 1.1, 0.8, 0.02 * l, { ziel, bei: 0.9, an: 0.2, tp: 900 });
    this.klang._metall([f * 2.3, f * 3.7], 0.6, 0.025 * l, { ziel, bei: 1.5 });
  }
  _stimmen(ziel, l) {
    const h = 100 + this.zufall() * 120, ende = this._gerede(ziel, 0.11 * l, 4 + Math.floor(this.zufall() * 6), h);
    if (this.zufall() < 0.6) this._gerede(ziel, 0.08 * l, 3 + Math.floor(this.zufall() * 4), h < 160 ? h * 1.6 : h * 0.65, ende + 0.25);   // die Antwort
  }
  _radio(ziel, l) {
    const box = this._band(1500, 1.2, ziel);
    this.klang._stoss(1.9, 2600, 0.012 * l, 'bandpass', 0.8, { ziel: box, an: 0.1, halt: 1.5 });
    [523, 659, 784, 659, 880, 1047].forEach((f, i) => this.klang._ton('square', f, f, i < 5 ? 0.17 : 0.5, 0.035 * l, { ziel: box, bei: 0.2 + i * 0.18 }));
  }
  _kaffee(ziel, l) {
    this.klang._stoss(1.6, 4200, 0.045 * l, 'highpass', 0, { ziel, an: 0.25, halt: 0.8 });
    for (let i = 0; i < 9; i++) this.klang._ton('sine', 260 + this.zufall() * 200, 520, 0.05, 0.035 * l, { ziel, bei: 1.5 + i * 0.09 + this.zufall() * 0.04 });
  }
  _werkzeug(ziel, l) {
    for (let i = 0, n = 2 + Math.floor(this.zufall() * 3); i < n; i++) { const f = 1500 + this.zufall() * 1200; this.klang._metall([f, f * 1.53, f * 2.31], 0.16, 0.045 * l, { ziel, bei: i * 0.28 + this.zufall() * 0.1 }); }
  }
  _durchsage(ziel, l) {
    const box = this._band(1300, 1.6, ziel);
    this.klang._ton('sine', 880, 880, 0.5, 0.05 * l, { ziel }); this.klang._ton('sine', 659, 659, 0.8, 0.05 * l, { ziel, bei: 0.45 });   // Ding-dong
    this.klang._stoss(3.8, 1900, 0.014 * l, 'bandpass', 0.7, { ziel: box, bei: 1.1, an: 0.1, halt: 3 });
    this._gerede(box, 0.14 * l, 14, 150, 1.3);
  }
}
