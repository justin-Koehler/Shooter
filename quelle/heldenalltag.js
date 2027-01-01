// Heroes you are not playing (Justin, 31.12.): they stay where you left them, shifted a little, and live there as people of the city.
// Only rules here, no drawing: where somebody was left, where he is found again and what he is doing there (drawn in heldenszenen.js).
export const TAETIG = {   // what fits whom and needs no room of its own: [scene, line]
  funke: [['kaffee', 'Still warm. Somebody at the station made it right for once.'], ['training', 'Forty-one. Forty-two. Do not talk to me.'], ['schlauch', 'A hose you roll badly is a hose that fails you.']],
  ori: [['kraniche', 'One for everyone who was here.'], ['falten', 'Crease, turn, crease. The paper decides.'], ['drache', 'It knows where the wind goes. I only hold on.']],
  chalk: [['dose', 'Shake it like you mean it.'], ['boden', 'Every queen needs a crown. This sidewalk too.']],
};

// remember the spot, only on solid ground that does not drive away
export function merke(stand, held, k) {
  if (!TAETIG[held] || !k.boden || k.traeger || k.y < -0.5) return;
  (stand.helden ||= {})[held] = [+k.x.toFixed(1), +k.z.toFixed(1), +k.y.toFixed(1)];
}

// a few steps away from [x, z, y], walked through the collision boxes, so never into a wall or off a roof
export function nahe(raum, [x, z, y], r = Math.random, von = 1.5, bis = 4) {
  for (let n = 0; n < 8; n++) {
    const a = r() * 6.2832, d = von + r() * (bis - von), k = { x, y: y + 0.05, z, vy: 0, r: 0.4, h: 1.7, boden: true }; let gut = true;
    for (let i = 0; i < 20 && gut; i++) { raum.bewege(k, Math.cos(a) * d / 20, Math.sin(a) * d / 20, 0.02); gut = Math.abs(k.y - y) < 0.4; }
    if (gut && Math.hypot(k.x - x, k.z - z) > von * 0.6) return [k.x, k.z, k.y];
  }
  return [x, z, y];
}

// a scene different from last time: [scene, line]
export function waehle(liste, zuletzt, r = Math.random) { const L = liste.filter((q) => q[0] !== zuletzt); return L[Math.floor(r() * L.length)] || liste[0]; }

// which way to face so that the camera (ahead, a bit to the side) and the view afterwards have room
export function blickfrei(raum, [x, z, y], r = Math.random) {
  const frei = (g, weit) => raum.strahl(x, y + 1.4, z, Math.sin(g), 0, Math.cos(g), weit)?.t ?? weit, start = r() * 6.2832; let best = start, wert = -1;
  for (let i = 0; i < 8; i++) { const g = start + i * 0.7854, w = frei(g + 0.75, 3.8) + frei(g, 12) / 6; if (w > wert) { wert = w; best = g; } }
  return best;
}
