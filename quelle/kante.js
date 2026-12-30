// Pull up on ledges (player's table: "Springen – zieht sich an Kanten hoch").
// In the air, pushing against a wall whose top is within reach of the hands: returns the height of the top, else null.
export const KANTE = { greif: 2.35, mind: 0.55, vor: 0.45, frei: 1.7 };

// extra: boxes that move (cars); a robot is never a ledge. opt.brust: how high the wall is felt for (default 0.9), opt.vor: how far ahead
export function kanteFinden(raum, k, fx, fz, extra = null, opt = null) {
  const brust = opt && opt.brust || 0.9, vorn = opt && opt.vor || KANTE.vor;
  const l = Math.hypot(fx, fz); if (l < 1e-6) return null;
  fx /= l; fz /= l;
  // a wall right in front at chest height?
  const wand = raum.strahl(k.x, k.y + brust, k.z, fx, 0, fz, k.r + vorn, extra);
  if (!wand || wand.kasten.robot) return null;
  // its top: look down from hand reach just behind the face of the wall
  const t = wand.t + 0.25, px = k.x + fx * t, pz = k.z + fz * t, oben = k.y + KANTE.greif;
  const unten = raum.strahl(px, oben, pz, 0, -1, 0, KANTE.greif, extra);
  if (!unten) return null;
  const y = oben - unten.t;
  if (y < k.y + KANTE.mind) return null;
  // room to stand up there?
  if (raum.strahl(px, y + 0.05, pz, 0, 1, 0, KANTE.frei, extra)) return null;
  // nothing over your own head on the way up (never pull up through a ceiling onto the floor above)
  if (raum.strahl(k.x, k.y + 1, k.z, 0, 1, 0, y + KANTE.frei - k.y - 1)) return null;
  return y;
}

// Vault: running at something low (up to HOPP.hoch) hops over or onto it. Returns the height of its top, else null.
// Never over a railing with a drop behind it.
export const HOPP = { hoch: 1.25, vor: 0.7, tief: 1.6 };
export function hoppFinden(raum, k, fx, fz, extra = null) {
  const y = kanteFinden(raum, k, fx, fz, extra, { brust: 0.6, vor: HOPP.vor });
  if (y === null || y > k.y + HOPP.hoch) return null;
  const l = Math.hypot(fx, fz), t = k.r + HOPP.vor + 1.1, x = k.x + fx / l * t, z = k.z + fz / l * t;
  const unten = raum.strahl(x, y + 0.3, z, 0, -1, 0, y + 0.3 - k.y + HOPP.tief, extra);
  return unten || raum.grund(x, z) > k.y - HOPP.tief ? y : null;
}
