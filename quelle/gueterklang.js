// The sound of the HELIOS freight (Dead Freight), made over the mixer of klang.js, group 'umgebung'. Single sounds only, no loops
// and no running noise (Justin, 30 Dec): wheels over the rail joints, the slow beat of the diesel, couplings, the brakes, and what
// the hero's hands do to the strongbox and the brake wheel.
const FUGE = 6, TAKT = 0.62;   // metres between two rail joints; seconds between two beats of the engine

export function gueterKlang(klang, wuerfel = Math.random) {
  let weg = 0, takt = 0, ruck = 4, quiet = 0, hand = 0;
  const spiele = (prio, weit, R, fn) => klang.als('umgebung', prio, () => {
    const ziel = klang.ctx && klang._kanal(weit, R, 0.2); if (!ziel) return;
    fn((form, f0, f1, dauer, laut, o = {}) => klang._ton(form, f0, f1, dauer, laut, { ziel, ...o }),
      (dauer, f, laut, art, guete, o = {}) => klang._stoss(dauer, f, laut, art, guete, { ziel, ...o }));
  });
  return {
    // every frame while the train is there. v: m/s, weit: metres to the wagons, lok: metres to the engine, brems: 0..1
    fahrt(dt, v, weit, lok, brems = 0) {
      if (!klang.ctx || v < 0.2) return;
      const t = Math.min(1, v / 6);
      if ((weg += v * dt) >= FUGE) {   // two axles of a bogie, close after each other
        weg %= FUGE;
        spiele(45, weit, 120, (ton, st) => { for (const [bei, k] of [[0, 1], [0.13, 0.86]]) { st(0.035, 1500 * k, 0.17 * t, 'bandpass', 4, { bei }); ton('triangle', 95 * k, 52 * k, 0.11, 0.2 * t, { bei }); } });
      }
      if ((takt -= dt) <= 0) { takt = TAKT / (0.6 + 0.4 * t); spiele(35, lok, 90, (ton) => { ton('sawtooth', 52, 38, 0.34, 0.1, { tp: 260, an: 0.04 }); ton('sine', 41, 36, 0.5, 0.14, { an: 0.08 }); }); }
      if ((ruck -= dt) <= 0) { ruck = 4 + wuerfel() * 5; spiele(30, weit, 60, (ton, st) => { st(0.07, 700, 0.12, 'bandpass', 5); ton('triangle', 310, 190, 0.3, 0.06); ton('triangle', 174, 120, 0.4, 0.06, { bei: 0.07 }); }); }
      if (brems > 0.05 && (quiet -= dt) <= 0) { quiet = 0.28 + wuerfel() * 0.2; const f = 2100 + wuerfel() * 700; spiele(50, weit, 100, (ton, st) => { ton('sine', f, f * 0.94, 0.42, 0.045 * brems, { an: 0.1 }); ton('sine', f * 1.5, f * 1.43, 0.3, 0.018 * brems, { an: 0.1 }); st(0.2, f, 0.05 * brems, 'bandpass', 9, { an: 0.05 }); }); }
    },
    // the deep two-tone horn of a freight, once long, once short
    horn(weit = 0) { spiele(70, weit, 200, (ton) => { for (const [bei, d] of [[0, 1.3], [1.55, 0.6]]) for (const f of [185, 233]) ton('sawtooth', f, f * 0.99, d, 0.09, { bei, tp: 1100, an: 0.08 }); }); },
    // every frame while the hero holds the spot. rad: the brake wheel (ratchet), else the strongbox (the cutting flame)
    arbeit(dt, rad) {
      if ((hand -= dt) > 0) return;
      if (rad) { hand = 0.2; spiele(75, 0, 20, (ton, st) => { st(0.025, 2300, 0.22, 'bandpass', 6); ton('triangle', 520, 330, 0.07, 0.08, { bei: 0.02 }); }); }
      else { hand = 0.09; spiele(75, 0, 20, (ton, st) => { st(0.07, 3200 + wuerfel() * 2600, 0.11, 'bandpass', 2, { puffer: klang.knister }); st(0.09, 900, 0.05, 'highpass', 0.7); }); }
    },
    // the strongbox gives: the bolt, the heavy door
    auf() { spiele(85, 0, 20, (ton, st) => { st(0.06, 1800, 0.3, 'bandpass', 5); ton('triangle', 240, 110, 0.22, 0.2); ton('sawtooth', 70, 112, 0.7, 0.08, { bei: 0.18, tp: 600, an: 0.15 }); ton('sine', 62, 34, 0.5, 0.3, { bei: 0.85 }); st(0.12, 420, 0.25, 'lowpass', 1, { bei: 0.85 }); }); },
    // the brakes bite
    zu(weit = 0) { spiele(85, weit, 100, (ton, st) => { ton('sine', 84, 38, 0.45, 0.32); st(0.08, 1300, 0.28, 'bandpass', 3); st(0.7, 2600, 0.13, 'highpass', 0.8, { bei: 0.08, an: 0.05 }); ton('sine', 2500, 1900, 1.1, 0.05, { bei: 0.15, an: 0.2 }); }); },
    // it stands: the last jolt through all couplings and the air let off
    steht(weit = 0) { spiele(85, weit, 100, (ton, st) => { for (let i = 0; i < 4; i++) { ton('triangle', 150 - i * 14, 60, 0.25, 0.18 - i * 0.03, { bei: i * 0.16 }); st(0.06, 800, 0.2 - i * 0.035, 'bandpass', 4, { bei: i * 0.16 }); } st(1.4, 5200, 0.17, 'highpass', 0.7, { bei: 0.7, an: 0.08 }); }); },
  };
}
