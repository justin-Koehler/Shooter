// Finisher (Justin, 10 Dec): a badly damaged robot (a quarter of its life or less, never a boss) can be taken apart with
// V up close – short slow motion, a big blast. Pure rules, no picture.
export const FINISHER = { anteil: 0.25, weit: 4.5, kegel: 0.9, zeitlupe: 0.9 };
const SPRUCH = {
  funke: ['Halligan. Right through the core.', 'Lights out.', 'Back to scrap.'],
  granit: ['Stay down.', 'Rubble.', 'That was a wall once.'],
  volta: ['Grounded.', 'Short circuit.', 'Feel that?'],
};
export const angeschlagen = (g) => g.leben > 0 && !g.boss && g.art !== 'koloss' && g.zustand !== 'landet' && g.leben <= (g.max || g.a.leben) * FINISHER.anteil;
// the nearest finishable robot in front of the hero: k = { x, z }, gier = look direction (camera: forward is −sin, −cos)
export function finisherZiel(gegner, k, gier) {
  const fx = -Math.sin(gier), fz = -Math.cos(gier);
  let best = null, bd = FINISHER.weit;
  for (const g of gegner) {
    if (!angeschlagen(g)) continue;
    const dx = g.k.x - k.x, dz = g.k.z - k.z, d = Math.hypot(dx, dz);
    if (d > bd || d < 1e-3) continue;
    if ((dx * fx + dz * fz) / d < Math.cos(FINISHER.kegel)) continue;
    best = g; bd = d;
  }
  return best;
}
export const finisherSpruch = (held, n) => { const L = SPRUCH[held] || SPRUCH.funke; return L[n % L.length]; };
