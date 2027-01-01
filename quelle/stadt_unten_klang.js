// What one hears in the camp below Station 9 and in the studio behind Blue Note Records (Justin, 31 Dec: every room as good
// as Nora's Kiosk). Single sounds only, never a constant hiss; only whoever is really down there (or in the studio) hears them.
import { Kulisse, QUELLEN, ZEITEN, BEREICH } from './brooklynklang.js';
import { studioWelt } from './raumlicht_studio.js';

const [sx, , sz] = studioWelt(10.5, 0, -11);
const unten = (o) => o.y < -0.8, studio = (o) => o.y > -0.8 && Math.hypot(o.x - sx, o.z - sz) < 4;
// name: [places [x, z], who hears it, earliest s, latest s, range m, reverb]
export const RAUMKLANG = {
  topf: [[[31.9, 2.4]], unten, 2.5, 5, 11, 0.25],
  lagerfunk: [[[33, 10]], unten, 9, 20, 14, 0.35],
  summen: [[[24, 3.8]], unten, 11, 24, 14, 0.45],
  sickern: [[[24, 12], [40, 8], [3, -4], [3, 8], [-8, 5], [-17, 3], [-33, 2]], unten, 1.5, 4, 14, 0.6],
  grollen: [[[3, -8], [3, 18], [-40, 2]], unten, 18, 40, 50, 0.7],
  spule: [[[sx, sz - 1.5]], studio, 3, 7, 6, 0.1],
  nadel: [[[sx, sz]], studio, 5, 11, 6, 0.1],
  takte: [[[sx + 0.5, sz]], studio, 12, 22, 6, 0.15],
};
for (const [n, [orte, wer, a, b, R, hall]] of Object.entries(RAUMKLANG)) { QUELLEN[n] = orte; BEREICH[n] = wer; ZEITEN[n] = [a, b, R, hall]; }

Object.assign(Kulisse.prototype, {
  // bubbles in the pot, now and then the lid rattles
  _topf(ziel, l) {
    for (let i = 0, bei = 0; i < 9; i++, bei += 0.07 + this.zufall() * 0.16) { const f = 170 + this.zufall() * 220; this.klang._ton('sine', f, f * 1.9, 0.06, 0.04 * l, { ziel, bei, an: 0.008 }); }
    if (this.zufall() < 0.35) for (const bei of [0.4, 0.52, 0.61]) this.klang._metall([1250, 2980], 0.12, 0.018 * l, { ziel, bei });
  },
  _lagerfunk(ziel, l) {   // the camp radio: a voice through a small speaker, framed by two clicks
    const kasten = this._band(1700, 1.6, ziel); this.klang._stoss(0.04, 2400, 0.08 * l, 'bandpass', 3, { ziel });
    const ende = this._gerede(kasten, 0.09 * l, 5 + Math.floor(this.zufall() * 6), 140, 0.15);
    this.klang._stoss(0.03, 1800, 0.06 * l, 'bandpass', 3, { ziel, bei: ende + 0.1 });
  },
  _summen(ziel, l) { [523, 587, 659, 587, 523, 440].forEach((f, i) => this.klang._ton('sine', f, f * 0.99, 0.34, 0.028 * l, { ziel, bei: i * 0.38, an: 0.07 })); },   // the child hums to itself
  _sickern(ziel, l) { const f = 800 + this.zufall() * 900; this.klang._ton('sine', f, f * 1.7, 0.06, 0.07 * l, { ziel, an: 0.004 }); },
  _grollen(ziel, l) { this.klang._stoss(4.5, 90, 0.2 * l, 'lowpass', 0, { ziel, an: 2, halt: 0.6 }); this.klang._ton('sine', 41, 36, 3.5, 0.06 * l, { ziel, bei: 0.6, an: 1.4 }); },   // a train somewhere that no longer runs
  _spule(ziel, l) { for (let i = 0; i < 4; i++) this.klang._stoss(0.012, 2600, 0.07 * l, 'bandpass', 6, { ziel, bei: i * 0.42 }); },   // the splice passing the head
  _nadel(ziel, l) { for (let i = 0, bei = 0; i < 12; i++, bei += 0.03 + this.zufall() * 0.2) this.klang._stoss(0.008, 2000 + this.zufall() * 3000, (0.02 + this.zufall() * 0.04) * l, 'bandpass', 2, { ziel, bei }); },
  _takte(ziel, l) {   // a few bars left on the monitors, turned low
    const T = [[110, 0], [110, 0.45], [131, 0.9], [147, 1.35], [110, 1.8], [98, 2.25]];
    for (const [f, bei] of T) { this.klang._ton('triangle', f, f, 0.38, 0.07 * l, { ziel, bei, an: 0.015, tp: 700 }); this.klang._stoss(0.02, 1500, 0.025 * l, 'bandpass', 2, { ziel, bei: bei + 0.22 }); }
    for (const [f, bei] of [[440, 0.9], [523, 1.35], [494, 2.25]]) this.klang._ton('sine', f, f, 0.5, 0.02 * l, { ziel, bei, an: 0.04 });
  },
});
