// Sounds of the small things in the open world (Justin, 30 Dec: "die kleinen interaktionen … gebäude feelings welt"):
// coffee, bench, carousel, train, comic pages, what a rescue breaks, and the tear into the other Brooklyn.
// All single sounds and melodies, no noise loops. Over the mixer of klang.js, group 'umgebung'.
const WALZER = [523, 659, 784, 659, 784, 880, 784, 659, 587, 698, 880, 698, 784, 659, 587, 523];
export function weltKlang(klang) {
  const leise = (fn) => (...a) => { if (klang.ctx) klang.als('umgebung', 60, () => fn(...a)); };
  const st = (bei, dauer, f, laut, art = 'bandpass', guete = 1, o = {}) => klang._stoss(dauer, f, laut, art, guete, { bei, ...o });
  const t = (bei, form, f0, f1, dauer, laut, o = {}) => klang._ton(form, f0, f1, dauer, laut, { bei, ...o });
  const glas = (bei, f, laut) => { t(bei, 'sine', f, f * 0.996, 0.18, laut); t(bei, 'sine', f * 2.76, f * 2.75, 0.07, laut * 0.4); };
  let takt = 0, note = 0, riss = 0, rissUhr = 0;
  const k = {
    // the cup is set down, coffee runs in and fills it
    kaffee: leise(() => { glas(0, 2100, 0.06); st(0.12, 0.55, 500, 0.16, 'bandpass', 3, { bis: 1500, an: 0.05 }); for (let i = 0; i < 6; i++) t(0.2 + i * 0.07, 'sine', 300 + i * 70, 520 + i * 90, 0.05, 0.05); glas(0.78, 2500, 0.08); }),
    // wood takes the weight, clothes rustle
    setzen: leise(() => { st(0, 0.2, 2200, 0.08, 'bandpass', 0.7, { puffer: klang.knister }); t(0.08, 'sine', 140, 80, 0.14, 0.18); t(0.1, 'sawtooth', 210, 170, 0.18, 0.03, { tp: 700 }); }),
    aufstehen: leise(() => { t(0, 'sawtooth', 170, 230, 0.14, 0.03, { tp: 800 }); st(0.04, 0.18, 1800, 0.08, 'bandpass', 0.7, { puffer: klang.knister }); }),
    // ratchet, a knock on the box, the motor catches
    reparieren: leise(() => { for (let i = 0; i < 8; i++) st(i * 0.07, 0.015, 3200 - (i % 2) * 700, 0.2, 'bandpass', 4); klang._metall([310, 520], 0.25, 0.09, { bei: 0.62 }); t(0.8, 'sawtooth', 40, 120, 0.9, 0.12, { tp: 500 }); for (let i = 0; i < 4; i++) t(1.2 + i * 0.16, 'triangle', WALZER[i], WALZER[i], 0.2, 0.08); }),
    // doors of the train: two tones and the slide
    bahn: leise(() => { t(0, 'sine', 784, 782, 0.35, 0.1); t(0.3, 'sine', 587, 585, 0.5, 0.1); st(0.75, 0.45, 900, 0.14, 'bandpass', 1.5, { bis: 2600, an: 0.04 }); t(1.2, 'sine', 110, 70, 0.12, 0.22); }),
    // a comic page is picked up and turned
    seite: leise(() => { st(0, 0.16, 1400, 0.16, 'bandpass', 1, { bis: 4200, puffer: klang.knister }); st(0.2, 0.012, 4600, 0.2, 'highpass', 0.8); glas(0.24, 1568, 0.05); glas(0.34, 2093, 0.05); }),
    karte: leise(() => { for (let i = 0; i < 3; i++) st(i * 0.07, 0.09, 1800 + i * 700, 0.13, 'bandpass', 1.2, { puffer: klang.knister }); }),
    zettel: leise(() => { st(0, 0.012, 3000, 0.16, 'highpass', 0.8); t(0.01, 'sine', 190, 90, 0.08, 0.16); st(0.09, 0.14, 2400, 0.08, 'bandpass', 1, { puffer: klang.knister }); }),
    // a new place: a soft chord that opens
    entdeckt: leise(() => { [392, 494, 587, 784].forEach((f, i) => t(i * 0.09, 'sine', f, f, 0.9 - i * 0.1, 0.07, { an: 0.03 })); }),
    // the hours pass on the bench
    zeit: leise(() => { st(0, 1.1, 300, 0.14, 'bandpass', 2, { bis: 3200, an: 0.5 }); for (let i = 0; i < 7; i++) st(i * (0.17 - i * 0.012), 0.012, 3600, 0.14, 'bandpass', 5); glas(1.0, 1318, 0.07); }),
    // what a rescue breaks or switches on
    holz: leise(() => { st(0, 0.02, 2400, 0.4, 'highpass', 0.8); t(0, 'square', 170, 60, 0.12, 0.14, { tp: 900 }); for (let i = 0; i < 7; i++) st(0.03 + i * 0.035 + Math.random() * 0.02, 0.03, 900 + Math.random() * 2200, 0.18, 'bandpass', 3); }),
    stein: leise(() => { t(0, 'sine', 95, 40, 0.4, 0.4); st(0, 0.6, 700, 0.3, 'lowpass', 0.8, { bis: 150 }); for (let i = 0; i < 8; i++) st(0.08 + i * 0.06 + Math.random() * 0.03, 0.04, 500 + Math.random() * 1400, 0.14, 'bandpass', 2); }),
    strom: leise(() => { st(0, 0.03, 1500, 0.3, 'bandpass', 2); klang._metall([220, 460], 0.2, 0.08); t(0.12, 'sawtooth', 60, 240, 0.7, 0.08, { tp: 900, an: 0.1 }); t(0.55, 'sine', 960, 960, 0.4, 0.05); }),
    // the carousel plays its waltz while it turns; weit: distance in metres
    karussell(dt, weit) {
      if (!klang.ctx || weit > 45 || (takt -= dt) > 0) return; takt = 0.26; const n = note++;
      klang.als('umgebung', 25, () => { const ziel = klang._kanal(weit, 45, 0.25); if (!ziel) return; const f = WALZER[n % WALZER.length]; klang._ton('triangle', f, f, 0.22, 0.09, { ziel }); klang._ton('square', f * 2.01, f * 2, 0.12, 0.012, { ziel }); if (n % 3 === 0) klang._ton('sine', WALZER[(n / 3 | 0) % 8] / 4, WALZER[(n / 3 | 0) % 8] / 4, 0.5, 0.1, { ziel }); });
    },
    // the tear (dimensionsriss.js): auf 0…1 how far it is open, weit: distance. It rips open once, then hums and whispers
    // in single swells; closing it snaps shut.
    riss(dt, auf, weit) {
      if (!klang.ctx) return;
      if (auf > 0 && riss === 0) klang.als('umgebung', 80, () => { for (let i = 0; i < 22; i++) st(i * 0.075 * (1 - i * 0.015), 0.05, 900 + i * 210, 0.22, 'bandpass', 1.4, { puffer: klang.knister }); t(0, 'sine', 46, 34, 2.4, 0.5, { an: 0.2 }); t(0.3, 'sawtooth', 92, 138, 2.0, 0.08, { tp: 600, an: 0.6 }); [622, 934, 1397].forEach((f, i) => t(1.3 + i * 0.12, 'sine', f, f * 1.02, 1.6, 0.05, { an: 0.4 })); });
      else if (auf < riss && !this.zu && riss > 0.5) { this.zu = true; klang.als('umgebung', 60, () => { st(0, 0.4, 3200, 0.2, 'bandpass', 1, { bis: 500, puffer: klang.knister }); t(0.36, 'sine', 120, 38, 0.3, 0.4); }); }
      if (auf >= riss) this.zu = false; riss = auf;
      if (auf < 0.9 || weit > 30 || (rissUhr -= dt) > 0) return; rissUhr = 1.6 + Math.random() * 1.8;
      klang.als('umgebung', 25, () => { const ziel = klang._kanal(weit, 30, 0.5); if (!ziel) return; const f = [55, 58, 65][Math.floor(Math.random() * 3)]; klang._ton('sine', f, f * 1.03, 2.2, 0.22, { ziel, an: 0.8 }); klang._ton('sine', f * 11.3, f * 10.6, 1.4, 0.03, { ziel, an: 0.6 }); klang._stoss(0.9, 1100 + Math.random() * 1400, 0.07, 'bandpass', 7, { ziel, an: 0.4, bis: 500 + Math.random() * 700 }); });
    },
  };
  return k;
}
