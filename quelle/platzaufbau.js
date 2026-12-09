// Empty plaza test (bible, Spielgefühl): a little to play with – low cover walls and one high point with steps.
// Pure data: boxes in the frame of the start point, facing the plaza. Only used in the plaza mode.
import { schraegerKasten } from './kollision.js';

export const STUFE_HOCH = 0.45;     // one step (the body climbs up to 0.5 m without jumping)
export const HOCHPUNKT = 2.7;       // platform height

// start: { x, z, blick: { x, z } }. Returns [{ art: 'deckung'|'hoch'|'stufe', cx, cz, w, d, dreh, y0, y1 }].
export function platzAufbau(start) {
  const dx = start.blick.x - start.x, dz = start.blick.z - start.z, l = Math.hypot(dx, dz) || 1;
  const fx = dx / l, fz = dz / l, sx = -fz, sz = fx, dreh = Math.atan2(fz, fx);
  const at = (f, s) => [start.x + fx * f + sx * s, start.z + fz * f + sz * s];
  const teile = [];
  const box = (art, f, s, w, d, y1, quer = false) => { const [cx, cz] = at(f, s); teile.push({ art, cx, cz, w, d, dreh: quer ? dreh + Math.PI / 2 : dreh, y0: 0, y1 }); };
  // low cover across the line of fire (1.2 m: crouch-high, you shoot over it)
  box('deckung', 9, -3.5, 0.6, 3.2, 1.2);
  box('deckung', 13, 4.5, 0.6, 3.6, 1.2);
  box('deckung', 18, -0.5, 3.0, 0.6, 1.2);
  box('deckung', 23, 6, 0.6, 3.2, 1.2);
  // high point to the left, steps lead up from the start side
  box('hoch', 16, -10, 4.4, 4.4, HOCHPUNKT);
  const n = Math.round(HOCHPUNKT / STUFE_HOCH) - 1;
  for (let k = 1; k <= n; k++) box('stufe', 13.8 - (n - k + 0.5) * 0.7, -10, 0.7, 2.0, k * STUFE_HOCH);
  return teile;
}

export function platzKaesten(teile) {
  return teile.map((t) => schraegerKasten(t.cx, t.cz, t.w, t.d, t.dreh, t.y0, t.y1, { platz: true, aus: true }));
}
