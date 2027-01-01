// The voices of the animals (Justin, 31.12.: dogs bark, rats squeak, the station's cat meows and purrs). Synthesised through the
// mixer of klang.js like the rest of the street (no files); quieter and duller with the distance, from the animal's side.
// [range m, reverb]
export const LAUTE = { bellen: [34, 0.2], knurren: [16, 0.1], quieken: [16, 0.08], miau: [18, 0.1], schnurren: [7, 0.02] };

// one note through a "mouth" (band-pass), so that a plain saw wave sounds like a throat
function maul(K, ziel, freq, guete) { const f = K.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = guete; f.connect(ziel); return f; }

const STIMMEN = {
  // two short barks; hoch > 1: the small dog
  bellen(K, k, h, z) {
    const mund = maul(K, k, 850 * h, 1.4);
    for (let i = 0, n = z() < 0.3 ? 3 : 2; i < n; i++) {
      const bei = i * 0.24 / Math.sqrt(h), f = (330 + z() * 50) * h;
      K._ton('sawtooth', f, f * 0.55, 0.13 / Math.sqrt(h), 0.32, { ziel: mund, bei, an: 0.012 });
      K._stoss(0.07, 1100 * h, 0.09, 'bandpass', 1.2, { ziel: k, bei, an: 0.008 });
    }
  },
  knurren(K, k, h) { const mund = maul(K, k, 320 * h, 0.9); for (let i = 0; i < 16; i++) K._ton('sawtooth', 78 * h, 66 * h, 0.075, 0.2, { ziel: mund, bei: i * 0.062, an: 0.02 }); },
  quieken(K, k, h, z) { for (let i = 0, n = 2 + (z() * 2 | 0); i < n; i++) { const f = 3100 + z() * 900; K._ton('sine', f, f * 1.35, 0.06, 0.05, { ziel: k, bei: i * 0.09, an: 0.008 }); } },
  miau(K, k, h, z) {
    const mund = maul(K, k, 1300, 2), f = 520 + z() * 90;
    K._ton('sawtooth', f, f * 1.55, 0.2, 0.34, { ziel: mund, an: 0.06 }); K._ton('sawtooth', f * 1.55, f * 0.9, 0.42, 0.3, { ziel: mund, bei: 0.18, an: 0.03 });
  },
  // about two seconds of soft pulses, breathing in and out; not a loop
  schnurren(K, k) { for (let i = 0; i < 48; i++) K._stoss(0.035, i % 24 < 12 ? 190 : 150, 0.45, 'lowpass', 2, { ziel: k, bei: i * 0.042 + (i >= 24 ? 0.12 : 0), an: 0.01 }); },
};

// l: { art, x, z, hoch }; held: { x, z } or null; rechts: the camera's right { x, z }. false: silent (no sound yet or too far)
export function tierLaut(K, l, held, rechts = null, z = Math.random) {
  if (!K || !K.ctx || !held) return false;
  const [R, hall] = LAUTE[l.art], dx = l.x - held.x, dz = l.z - held.z, weit = Math.hypot(dx, dz);
  const k = K._kanal(weit, R, hall, rechts && weit > 0 ? 0.8 * (dx * rechts.x + dz * rechts.z) / weit : 0);
  if (!k) return false;
  const an = () => STIMMEN[l.art](K, k, l.hoch || 1, z); if (K.als) K.als('umgebung', 20, an); else an();
  return true;
}
