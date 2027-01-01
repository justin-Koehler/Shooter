// What every corner of the small city sounds like (Justin, 31.12., section 6): single sounds only, never a constant hiss.
// Adds places and events to the soundscape of brooklynklang.js; how loud depends on the distance, so a back yard after
// the loud avenue has little but leaves. Places are [x, z].
import { Kulisse, QUELLEN, ZEITEN } from './brooklynklang.js';
import { braune } from './stadt_geschichten.js';
import './stadt_viertelklang.js';   // two sounds of its own for each of the nine quarters
import './stadt_unten_klang.js';   // the camp below Station 9 and the studio

const WOHNEN = braune().filter((_, i) => i % 3 === 0).map((h) => [h.x, h.z]);
const HOCHBAHN = [-160, -125, -90, -55, -20].map((x) => [x, -40]);
const AVENUE = [[-150, -8], [-132, -38], [-112, -70], [-96, -100], [-80, 40], [0, -60]];
const HOEFE = [[-60, 18], [-45, -2], [-47, -64], [-140, -90], [-140, 75]];
const UFER = [[68, -90], [72, -55], [70, -20], [72, 30], [80, 60], [76, 100]];
const STEG = [[102, 14], [112, 10], [112, 20]];
const WACHE = [[38, 60], [46, 68]];
const RISSE = [[-177, -30], [-55.5, -13], [68, -74], [-180, -108]];   // where the city does what it should not (stadt_wunder.js)

Object.assign(QUELLEN, { boe: WOHNEN, fenster: WOHNEN, knarzen: HOCHBAHN, knacken: HOCHBAHN, fernalarm: AVENUE, schild: AVENUE, papier: AVENUE, tropfen: HOEFE, lueftung: HOEFE, wellen: UFER, moewe: [...UFER, ...STEG], laub: [...UFER, ...HOEFE], holz: STEG, tau: STEG, elektrik: WACHE, riss: RISSE });
// the sounds that were there before also belong to these corners
QUELLEN.voegel = [...QUELLEN.voegel, ...WOHNEN]; QUELLEN.tauben = [...QUELLEN.tauben, ...HOEFE]; QUELLEN.radio = [...QUELLEN.radio, ...WACHE]; QUELLEN.kaffee = [...QUELLEN.kaffee, ...WACHE]; QUELLEN.klima = [...QUELLEN.klima, ...WOHNEN];
Object.assign(ZEITEN, {
  boe: [9, 22, 24, 0.1], fenster: [20, 50, 20, 0.15], knarzen: [6, 16, 34, 0.6], knacken: [11, 28, 34, 0.7], fernalarm: [30, 70, 60, 0.5], schild: [5, 12, 16, 0.1], papier: [7, 18, 20, 0.1],
  tropfen: [2, 6, 18, 0.35], lueftung: [8, 16, 18, 0.2], wellen: [5, 10, 34, 0.15], moewe: [8, 20, 45, 0.2], laub: [6, 14, 24, 0.08], holz: [6, 15, 22, 0.15], tau: [9, 20, 20, 0.15], elektrik: [7, 15, 18, 0.15], riss: [6, 11, 26, 0.6],
});
Object.assign(Kulisse.prototype, {
  _boe(ziel, l) { this.klang._stoss(2.6, 500 + this.zufall() * 300, 0.05 * l, 'lowpass', 0, { ziel, an: 1.1, halt: 0.3 }); },
  _fenster(ziel, l) { for (let i = 0, bei = 0; i < 6; i++, bei += 0.05 + this.zufall() * 0.09) this.klang._stoss(0.03, 900 + this.zufall() * 500, 0.06 * l, 'bandpass', 5, { ziel, bei }); },
  _knarzen(ziel, l) { const f = 70 + this.zufall() * 50; this.klang._ton('sawtooth', f, f * 1.6, 1.4, 0.035 * l, { ziel, an: 0.5, tp: 500 }); this.klang._ton('sawtooth', f * 2.03, f * 1.7, 0.9, 0.018 * l, { ziel, bei: 0.7, an: 0.2, tp: 800 }); },
  _knacken(ziel, l) { const f = 380 + this.zufall() * 300; this.klang._stoss(0.02, 2200, 0.12 * l, 'bandpass', 3, { ziel }); this.klang._metall([f, f * 2.41, f * 3.9], 1.1, 0.04 * l, { ziel }); },
  _fernalarm(ziel, l) { for (let i = 0; i < 6; i++) this.klang._ton('square', i % 2 ? 690 : 880, i % 2 ? 690 : 880, 0.3, 0.012 * l, { ziel, bei: i * 0.36, tp: 1400 }); },
  _schild(ziel, l) { this.klang._ton('sawtooth', 100, 100, 1.8, 0.02 * l, { ziel, an: 0.3, tp: 900 }); for (let i = 0; i < 4; i++) this.klang._stoss(0.015, 3500, 0.03 * l, 'highpass', 0, { ziel, bei: 0.3 + this.zufall() * 1.3 }); },
  _papier(ziel, l) { for (let i = 0, bei = 0; i < 7; i++, bei += 0.06 + this.zufall() * 0.13) this.klang._stoss(0.06, 2600 + this.zufall() * 1800, 0.04 * l, 'bandpass', 1.5, { ziel, bei, an: 0.015 }); },
  _tropfen(ziel, l) { const f = 900 + this.zufall() * 700; this.klang._ton('sine', f, f * 1.8, 0.07, 0.06 * l, { ziel }); if (this.zufall() < 0.4) this.klang._ton('sine', f * 0.8, f * 1.4, 0.06, 0.035 * l, { ziel, bei: 0.28 }); },
  _lueftung(ziel, l) { for (let i = 0; i < 10; i++) this.klang._stoss(0.09, 260, 0.04 * l, 'lowpass', 1, { ziel, bei: i * 0.21, an: 0.03 }); },
  _wellen(ziel, l) { this.klang._stoss(3.2, 700, 0.07 * l, 'lowpass', 0, { ziel, an: 1.3, halt: 0.3 }); this.klang._stoss(1.4, 2400, 0.018 * l, 'bandpass', 0.8, { ziel, bei: 1.5, an: 0.3 }); },
  _moewe(ziel, l) { for (let i = 0, n = 2 + Math.floor(this.zufall() * 3); i < n; i++) this.klang._ton('sawtooth', 1500, 900, 0.28, 0.025 * l, { ziel, bei: i * 0.36, an: 0.05, tp: 2600 }); },
  _laub(ziel, l) { for (let i = 0, bei = 0; i < 14; i++, bei += 0.05 + this.zufall() * 0.1) this.klang._stoss(0.08, 3200 + this.zufall() * 2000, 0.016 * l, 'bandpass', 1, { ziel, bei, an: 0.03 }); },
  _holz(ziel, l) { const f = 110 + this.zufall() * 70; this.klang._ton('triangle', f, f * 0.7, 0.45, 0.07 * l, { ziel, an: 0.12 }); this.klang._stoss(0.05, 500, 0.08 * l, 'bandpass', 4, { ziel, bei: 0.4 }); },
  _tau(ziel, l) { const f = 210 + this.zufall() * 90; for (const bei of [0, 0.7]) this.klang._ton('sawtooth', f, f * 1.25, 0.5, 0.02 * l, { ziel, bei, an: 0.2, tp: 600 }); },
  _elektrik(ziel, l) { for (const [bei, f] of [[0, 1760], [0.14, 2093]]) this.klang._ton('square', f, f, 0.08, 0.012 * l, { ziel, bei, tp: 3000 }); this.klang._ton('sine', 120, 120, 1.2, 0.025 * l, { ziel, bei: 0.3, an: 0.2 }); },
  _riss(ziel, l) { this.klang._ton('sine', 48, 44, 4, 0.11 * l, { ziel, an: 1.6 }); this.klang._ton('sine', 72.5, 66, 3.6, 0.05 * l, { ziel, an: 1.8 }); this.klang._ton('triangle', 510 + this.zufall() * 60, 260, 2.4, 0.012 * l, { ziel, bei: 0.8, an: 1.2, tp: 900 }); },
});
