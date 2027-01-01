// The two knocks (Mission 1, section 12.5): glove on metal, body thump, a short ring. Elias uses the same sound in
// mission 12, so it lives on its own: klopfen(klang, 1), then klopfen(klang, 2). The second is the harder one.
export function klopfen(K, nr = 1, rohr = false) {
  if (!K.ctx) return;
  if (rohr) { K._stoss(0.02, 900, 0.3, 'bandpass', 2, { ziel: K.ui }); K._ton('sine', 120, 60, 0.18, 0.35, { ziel: K.ui }); K._metall([233, 371, 602], 1.4, 0.16, { ziel: K.ui }); K.absenken(1); return; }   // on a pipe, far below
  const s = nr < 2 ? 0.75 : 1, o = { ziel: K.ui };   // ui: stays up while the world steps back
  K._stoss(0.012, 1800, 0.35 * s, 'bandpass', 1.5, o);
  K._ton('sine', 190, 70, 0.11, 0.6 * s, o); K._ton('sine', 62, 40, 0.25, 0.4 * s, o);
  K._metall([420, 690, 1130], 0.45, 0.13 * s, o);
  K.absenken(0.35);
}
