// The rift's own sound (Justin: „Die Fracture bekommt einen eigenen Klang“, doku/sound-und-musik.md, section 6) for the
// rift walls (risswand.js): reversed impulses, cracking glass, electric crackle, a slow deep drone, distant bent bells.
// Its signature: everything that breaks is heard twice, the second time a little late and out of tune, like the wall's
// petrol echo. Single sounds only, no loops. Over the mixer of klang.js, group 'umgebung'.
const WEIT = 30, DOPPELT = 0.17, SCHIEF = 0.944;   // metres it carries; delay and detune of the other reality

export function rissKlang(klang, wuerfel = Math.random) {
  const vorher = new WeakMap(); let uhr = 0;
  const spiele = (prio, weit, fn) => klang.als('umgebung', prio, () => {
    const ziel = klang._kanal(weit, WEIT, 0.5); if (!ziel) return;
    fn((form, f0, f1, dauer, laut, o = {}) => klang._ton(form, f0, f1, dauer, laut, { ziel, ...o }),
      (dauer, f, laut, art, guete, o = {}) => klang._stoss(dauer, f, laut, art, guete, { ziel, ...o }));
  });
  // crackle: short dry sparks, thicker the closer you stand
  const knistern = (st, bei, n, laut) => { for (let i = 0; i < n; i++) st(0.018, 2600 + wuerfel() * 3800, laut, 'bandpass', 3, { bei: bei + wuerfel() * 0.4, puffer: klang.knister }); };

  return {
    // the wall breaks out: sucked in backwards, then glass cracks, the floor gives, a bent bell, and all of it once more
    auf(weit) {
      if (!klang.ctx || !klang._frei('rissauf', 0.5)) return;
      spiele(80, weit, (t, st) => {
        st(0.34, 500, 0.2, 'bandpass', 2, { an: 0.32, bis: 3400 });                        // backwards impulse
        t('sine', 90, 240, 0.34, 0.1, { an: 0.32 });
        t('sine', 58, 31, 1.1, 0.34, { bei: 0.34 });                                        // the floor
        for (const [bei, k, l] of [[0.34, 1, 1], [0.34 + DOPPELT, SCHIEF, 0.5]]) {
          st(0.05, 5200 * k, 0.22 * l, 'highpass', 0.8, { bei, puffer: klang.knister });    // crack
          t('sine', 2350 * k, 2320 * k, 0.3, 0.05 * l, { bei });                            // crystal
          t('sine', 415 * k, 392 * k, 1.3, 0.07 * l, { bei });                              // the bell sags
          t('sine', 415 * k * 2.76, 392 * k * 2.76, 0.5, 0.025 * l, { bei });
        }
        knistern(st, 0.36, 5, 0.1);
      });
    },
    // the wall goes: the crack runs backwards and shuts with a dull knock
    zu(weit) {
      if (!klang.ctx || !klang._frei('risszu', 0.5)) return;
      spiele(60, weit, (t, st) => {
        t('sine', 392 * SCHIEF, 830, 0.3, 0.05, { an: 0.27 });
        st(0.3, 4200, 0.14, 'bandpass', 2, { an: 0.27, bis: 700, puffer: klang.knister });
        t('sine', 110, 40, 0.28, 0.26, { bei: 0.29 });
      });
    },
    // while a wall stands: now and then one slow swell; within 5 m it crackles and turns unsteady
    steht(dt, weit) {
      if (!klang.ctx || weit > WEIT || (uhr -= dt) > 0) return;
      uhr = 2.4 + wuerfel() * 2.2;
      spiele(25, weit, (t, st) => {
        const f = [46, 49, 55][Math.floor(wuerfel() * 3)], g = [1568, 1865, 2217][Math.floor(wuerfel() * 3)];
        t('sine', f, f * 1.02, 2.4, 0.15, { an: 0.9 });
        t('sine', f * 2.03, f * 1.98, 2.0, 0.05, { an: 0.8 });                              // beats against the first
        t('sine', g, g * 0.995, 1.1, 0.018, { an: 0.2, bei: 0.5 });
        t('sine', g * SCHIEF, g * SCHIEF, 1.0, 0.01, { an: 0.2, bei: 0.5 + DOPPELT });
        if (weit < 5) { knistern(st, 0.2, 4, 0.07); t('sine', g * 0.25, g * 0.21, 0.5, 0.04, { an: 0.35, bei: 1.1 }); }
      });
    },
    // every frame: waende as risswand() returns them, ort the player [x, z]
    schritt(dt, waende, ort) {
      let nah = Infinity;
      for (const q of waende) {
        const weit = Math.hypot(q.netz.position.x - ort[0], q.netz.position.z - ort[1]), war = vorher.get(q) || false;
        if (q.steht && !war) this.auf(weit); else if (!q.steht && war) this.zu(weit);
        vorher.set(q, !!q.steht); if (q.steht) nah = Math.min(nah, weit);
      }
      if (nah < Infinity) this.steht(dt, nah);
    },
  };
}
