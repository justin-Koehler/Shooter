// Small handling sounds of First Response (vorgaben/mission-1-first-response.md, section 16: interaction foley, FIZZ! and
// the paper crane). Synthesised on klang.js like everything else; erste_musik.js says when.
const KLAENGE = {
  // the locker, in time with spindbild.js: latch, door, the jacket going on, its zip, the gloves, the axe off its hook
  spind(k) {
    k._stoss(0.03, 2600, 0.22, 'bandpass', 4, { bei: 0.22 }); k._metall([420, 690, 1130], 0.5, 0.06, { bei: 0.3 });
    for (const bei of [0.65, 1.15, 1.5]) k._stoss(0.28, 1100, 0.09, 'bandpass', 0.8, { bei, an: 0.09 });
    k._stoss(0.35, 3800, 0.05, 'bandpass', 3, { bei: 1.9, an: 0.1 }); for (const bei of [2.38, 2.55]) k._stoss(0.06, 900, 0.07, 'bandpass', 1.5, { bei });
    k._metall([640, 1010, 1590], 0.6, 0.07, { bei: 2.85 }); k._ton('sine', 110, 60, 0.18, 0.18, { bei: 2.85 });
  },
  tasse(k) { k._metall([1850, 2870], 0.22, 0.05); k._stoss(0.05, 700, 0.05, 'lowpass', 0, { bei: 0.7 }); k._metall([1500, 2300], 0.18, 0.05, { bei: 1.1 }); },
  // FIZZ!: the can's tab and the fizz, the same sound every time it turns up
  dose(k) {
    k._stoss(0.012, 3800, 0.24, 'highpass'); k._metall([2400, 3900], 0.09, 0.05);
    k._stoss(0.55, 6200, 0.08, 'highpass', 0, { bei: 0.04, an: 0.02 }); for (let i = 0; i < 7; i++) k._stoss(0.012, 5200 + i * 310, 0.04, 'bandpass', 6, { bei: 0.15 + i * 0.07 });
  },
  papier(k) { for (const [bei, f] of [[0, 2600], [0.09, 3400], [0.22, 2900]]) k._stoss(0.08, f, 0.06, 'bandpass', 1.4, { bei, an: 0.02 }); },
  kranich(k) { for (let i = 0; i < 9; i++) k._stoss(0.06, 3000 + (i % 3) * 700, 0.045 - i * 0.003, 'bandpass', 1.6, { bei: i * 0.085, an: 0.015 }); },   // it flies a few beats
};
export function klang(k, name) {
  const spiel = KLAENGE[name];
  if (spiel && k?.ctx) k.als('bewegung', 80, () => spiel(k));
}
export const NAMEN = Object.keys(KLAENGE);
