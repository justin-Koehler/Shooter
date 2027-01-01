// A voice for each of the nine quarters (Justin 31.12., visual overhaul section 11): two single sounds per quarter that
// fit its houses and street furniture (stadt_viertelzeichen.js) and are heard nowhere else. Which sound belongs where is a
// proposal. Only single sounds, no constant hiss; they come on top of brooklynklang.js and stadt_klang.js.
import { Kulisse, QUELLEN, ZEITEN } from './brooklynklang.js';

const SPALTE = { A: [-188, -90], B: [-90, 0], C: [0, 96] }, ZEILE = { 1: [-127, -40], 2: [-40, 36], 3: [36, 127] };   // as viertelVon (stadt_viertel.js)
// six places spread over a quarter, [x, z]
const orte = (v) => {
  const [x0, x1] = SPALTE[v[0]], [z0, z1] = ZEILE[v[1]];
  return [1, 3, 5].flatMap((i) => [1, 3].map((j) => [x0 + (x1 - x0) * i / 6, z0 + (z1 - z0) * j / 4]));
};
export const VIERTELKLANG = {
  A1: ['turmuhr', 'gartentor'],       // historic
  A2: ['radklingel', 'hund'],         // shops and newspapers
  A3: ['ball', 'kinder'],             // families
  B1: ['klavier', 'geschirr'],        // courtyards, open windows
  B2: ['wachglocke', 'druckluft'],    // the fire station
  B3: ['hammer', 'ratsche'],          // industry
  C1: ['windspiel', 'specht'],        // the park
  C2: ['drehorgel', 'dose'],          // carousel and vending machine
  C3: ['schiffshorn', 'sackkarre'],   // delivery and harbour
};
// per sound: [earliest s, latest s, range m, reverb]
const REICH = 36;
const TAKT = {
  turmuhr: [25, 55, 0.6], gartentor: [9, 20, 0.15], radklingel: [8, 18, 0.1], hund: [12, 28, 0.25], ball: [6, 14, 0.15], kinder: [8, 17, 0.2],
  klavier: [14, 30, 0.35], geschirr: [7, 16, 0.2], wachglocke: [20, 45, 0.4], druckluft: [11, 24, 0.15], hammer: [6, 13, 0.35], ratsche: [8, 18, 0.2],
  windspiel: [7, 15, 0.3], specht: [9, 20, 0.35], drehorgel: [18, 36, 0.3], dose: [12, 26, 0.1], schiffshorn: [28, 60, 0.6], sackkarre: [9, 20, 0.15],
};
for (const [v, namen] of Object.entries(VIERTELKLANG)) for (const n of namen) { const [a, b, hall] = TAKT[n]; QUELLEN[n] = orte(v); ZEITEN[n] = [a, b, REICH, hall]; }

const LIED = [392, 494, 587, 494, 523, 440, 392];
Object.assign(Kulisse.prototype, {
  _turmuhr(ziel, l) { for (let i = 0, n = 2 + Math.floor(this.zufall() * 3); i < n; i++) this.klang._metall([294, 588, 705, 882], 2.6, 0.03 * l, { ziel, bei: i * 1.7 }); },
  _gartentor(ziel, l) { const f = 520 + this.zufall() * 120; this.klang._ton('sawtooth', f, f * 1.35, 0.55, 0.018 * l, { ziel, an: 0.25, tp: 1600 }); this.klang._metall([410, 987, 1630], 0.5, 0.045 * l, { ziel, bei: 0.75 }); },
  _radklingel(ziel, l) {
    for (const bei of [0, 0.13, 0.5, 0.63]) this.klang._metall([2350, 2960], 0.18, 0.03 * l, { ziel, bei });
    for (let i = 0; i < 9; i++) this.klang._stoss(0.012, 3800, 0.03 * l, 'bandpass', 3, { ziel, bei: 0.9 + i * (0.055 + i * 0.006) });   // freewheel
  },
  _hund(ziel, l) { const mund = this._band(800, 1.4, ziel), h = 0.85 + this.zufall() * 0.5; for (let i = 0; i < 3; i++) this.klang._ton('sawtooth', 340 * h, 190 * h, 0.12, 0.16 * l, { ziel: mund, bei: i * 0.27, an: 0.012 }); },
  _ball(ziel, l) { for (let i = 0, bei = 0, d = 0.5; i < 6; i++, bei += d, d *= 0.82) { this.klang._ton('sine', 150, 75, 0.11, 0.1 * l * (1 - i * 0.12), { ziel, bei }); this.klang._stoss(0.02, 900, 0.05 * l, 'bandpass', 2, { ziel, bei }); } },
  _kinder(ziel, l) { const ende = this._gerede(ziel, 0.08 * l, 4 + Math.floor(this.zufall() * 3), 330); for (let i = 0; i < 5; i++) this.klang._ton('triangle', 880 - i * 55, 700 - i * 50, 0.09, 0.022 * l, { ziel, bei: ende + 0.15 + i * 0.13, an: 0.02 }); },
  _klavier(ziel, l) {
    const ab = Math.floor(this.zufall() * 4);
    for (let i = 0; i < 5; i++) { const f = [262, 330, 392, 440, 523, 587, 659, 784][ab + [0, 2, 4, 3, 1][i]]; this.klang._ton('triangle', f, f, 0.7, 0.045 * l, { ziel, bei: i * 0.32, an: 0.008, tp: 1800 }); this.klang._ton('sine', f * 2, f * 2, 0.3, 0.012 * l, { ziel, bei: i * 0.32 }); }
  },
  _geschirr(ziel, l) { for (let i = 0, bei = 0; i < 5; i++, bei += 0.12 + this.zufall() * 0.28) { const f = 1700 + this.zufall() * 1500; this.klang._metall([f, f * 2.76], 0.14, 0.022 * l, { ziel, bei }); } },
  _wachglocke(ziel, l) { for (const bei of [0, 0.35, 1.1, 1.45]) this.klang._metall([740, 1480, 2010, 2960], 1.3, 0.027 * l, { ziel, bei }); },
  _druckluft(ziel, l) { this.klang._stoss(0.5, 3600, 0.045 * l, 'highpass', 0, { ziel, an: 0.01 }); this.klang._stoss(0.18, 3000, 0.03 * l, 'highpass', 0, { ziel, bei: 0.75 }); this.klang._ton('sine', 90, 60, 0.15, 0.07 * l, { ziel, bei: 0.95 }); },
  _hammer(ziel, l) { for (let i = 0; i < 4; i++) { this.klang._metall([520, 1245, 2090], 0.4, 0.028 * l, { ziel, bei: i * 0.52 }); this.klang._ton('sine', 110, 55, 0.12, 0.045 * l, { ziel, bei: i * 0.52 }); } },
  _ratsche(ziel, l) { for (const ab of [0, 0.75]) for (let i = 0; i < 11; i++) { this.klang._stoss(0.018, 1900 + i * 60, 0.3 * l, 'bandpass', 5, { ziel, bei: ab + i * 0.045 }); } },
  _windspiel(ziel, l) { for (let i = 0, bei = 0; i < 7; i++, bei += 0.1 + this.zufall() * 0.3) { const f = [1047, 1175, 1319, 1568, 1760][Math.floor(this.zufall() * 5)]; this.klang._ton('sine', f, f, 1.4, 0.022 * l, { ziel, bei }); } },
  _specht(ziel, l) { for (const ab of [0, 1.1]) for (let i = 0; i < 9; i++) this.klang._stoss(0.022, 1150, 0.6 * l * (1 - i * 0.07), 'bandpass', 6, { ziel, bei: ab + i * 0.055 }); },
  _drehorgel(ziel, l) {
    LIED.forEach((f, i) => { const bei = i * 0.28, d = i === LIED.length - 1 ? 0.8 : 0.24; this.klang._ton('square', f, f, d, 0.017 * l, { ziel, bei, an: 0.02, tp: 1700 }); this.klang._ton('triangle', f * 2.005, f * 2.005, d, 0.016 * l, { ziel, bei, an: 0.02 }); });
  },
  _dose(ziel, l) {
    this.klang._ton('sawtooth', 130, 130, 0.5, 0.02 * l, { ziel, an: 0.05, tp: 500 });
    this.klang._ton('sine', 140, 70, 0.14, 0.11 * l, { ziel, bei: 0.75 }); this.klang._metall([610, 1390, 2480], 0.35, 0.03 * l, { ziel, bei: 0.76 });
  },
  _schiffshorn(ziel, l) { for (const [bei, d] of [[0, 1.4], [2, 2.4]]) for (const f of [98, 123.5]) this.klang._ton('sawtooth', f, f * 0.99, d, 0.035 * l, { ziel, bei, an: 0.35, tp: 520 }); },
  _sackkarre(ziel, l) { for (let i = 0, bei = 0; i < 6; i++, bei += 0.34) for (const v of [0, 0.09]) { this.klang._stoss(0.03, 520, 0.11 * l, 'bandpass', 2, { ziel, bei: bei + v }); this.klang._metall([870, 2030], 0.08, 0.015 * l, { ziel, bei: bei + v }); } },
});
