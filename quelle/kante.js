// Pull up on ledges (player's table: "Springen – zieht sich an Kanten hoch").
// In the air, pushing against a wall whose top is within reach of the hands: returns the height of the top, else null.
export const KANTE = { greif: 2.35, mind: 0.55, vor: 0.45, frei: 1.7 };

export function kanteFinden(raum, k, fx, fz) {
  const l = Math.hypot(fx, fz); if (l < 1e-6) return null;
  fx /= l; fz /= l;
  // a wall right in front at chest height?
  const wand = raum.strahl(k.x, k.y + 0.9, k.z, fx, 0, fz, k.r + KANTE.vor);
  if (!wand) return null;
  // its top: look down from hand reach just behind the face of the wall
  const t = wand.t + 0.25, px = k.x + fx * t, pz = k.z + fz * t, oben = k.y + KANTE.greif;
  const unten = raum.strahl(px, oben, pz, 0, -1, 0, KANTE.greif);
  if (!unten) return null;
  const y = oben - unten.t;
  if (y < k.y + KANTE.mind) return null;
  // room to stand up there?
  if (raum.strahl(px, y + 0.05, pz, 0, 1, 0, KANTE.frei)) return null;
  // nothing over your own head on the way up (never pull up through a ceiling onto the floor above)
  if (raum.strahl(k.x, k.y + 1, k.z, 0, 1, 0, y + KANTE.frei - k.y - 1)) return null;
  return y;
}
