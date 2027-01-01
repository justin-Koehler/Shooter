// What a Second Alarm sounds like at the scene, synthesised through the mixer of klang.js (no files); quieter with the distance.
// art: 'feuer' crackling, 'klopfen' somebody knocking from inside, 'strom' the buzz and snap of a live wire.
const ART = {
  feuer: [26, (K, k) => { K._stoss(0.5, 420, 0.1, 'lowpass', 0.7, { ziel: k, an: 0.15 }); for (let i = 0; i < 6; i++) K._stoss(0.02, 1800 + Math.random() * 2600, 0.06 + Math.random() * 0.1, 'bandpass', 3, { ziel: k, bei: Math.random() * 0.5 }); }],
  klopfen: [34, (K, k) => { for (let i = 0; i < 3; i++) { K._ton('sine', 150, 70, 0.09, 0.4, { ziel: k, bei: i * 0.28 }); K._stoss(0.04, 900, 0.14, 'bandpass', 2, { ziel: k, bei: i * 0.28 }); } }],
  strom: [30, (K, k) => { K._ton('sawtooth', 100, 100, 0.9, 0.08, { ziel: k, an: 0.05, halt: 0.7 }); for (let i = 0; i < 4; i++) K._stoss(0.03, 3500 + Math.random() * 3000, 0.16, 'highpass', 1, { ziel: k, bei: Math.random() * 0.8 }); }],
};
export function einsatzLaut(K, art, weit) {
  if (!K?.ctx) return false;
  const [R, laut] = ART[art], k = K._kanal(weit, R, 0.12); if (!k) return false;
  const an = () => laut(K, k); if (K.als) K.als('umgebung', 40, an); else an();
  return true;
}
