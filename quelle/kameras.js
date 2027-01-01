// The surveillance cameras on the corners (open-world-2, section 4: Camera Detection). At peace they only look around;
// once somebody is wanted, whoever a camera sees is reported, and it can be shot. Pure rules, picture in kamerabild.js,
// tests/kameras.test.mjs. Places and numbers are our proposal.
import { STRASSEN } from './stadtplan.js';

// weit: m it sees · kegel: half the field of view · schwenk: how far the head swings to each side · hoch: m of the lens
// leben: damage it takes · wieder: s until a shot one is replaced · nah: m, no replacement while you stand this close
export const KAMERA = { weit: 26, kegel: 35 * Math.PI / 180, schwenk: 60 * Math.PI / 180, takt: 0.5, hoch: 4.5, leben: 40, wieder: 120, nah: 40 };

// [x road, z road] of the crossings that carry one, and the corner it stands on (±1, ±1)
const ECKEN = [[0, -40, 1, 1], [0, -125, -1, 1], [0, 115, -1, -1], [-90, -40, -1, -1], [-90, -125, 1, 1], [-90, 36, 1, -1], [-180, -40, 1, 1], [-180, -125, 1, 1]];
const halb = (ax, p) => STRASSEN.find((s) => s[0] === ax && s[1] === p)?.[2] ?? 8;   // 8: the diagonal
export const ORTE = ECKEN.map(([x, z, sx, sz]) => ({ x: x + sx * (halb('x', x) + 0.7), z: z + sz * (halb('z', z) + 0.7), blick: Math.atan2(sx, sz) }));   // looks back at the crossing

export class Kameras {
  constructor(orte = ORTE) { this.L = orte.map((o, i) => ({ ...o, kamera: true, gier: o.blick, leben: KAMERA.leben, fort: 0, sieht: false, y: 0, phase: i * 1.7 })); this.uhr = 0; }

  // can this camera see the hero? sicht(ax, ay, az, bx, by, bz) → free line
  erkennt(c, held, sicht) {
    if (!(c.leben > 0)) return false;
    const dx = held.x - c.x, dz = held.z - c.z, d = Math.hypot(dx, dz);
    if (d > KAMERA.weit || d < 0.8) return false;
    if (!c.sieht && -(dx * Math.sin(c.gier) + dz * Math.cos(c.gier)) / d < Math.cos(KAMERA.kegel)) return false;   // once it has you it turns with you
    return sicht(c.x + dx / d * 0.7, c.y + KAMERA.hoch, c.z + dz / d * 0.7, held.x, held.y + 1.4, held.z);
  }

  // o: { stufe, held, sicht } → does any camera have the hero
  schritt(dt, o) {
    this.uhr += dt; let wer = false;
    for (const c of this.L) {
      if (c.leben <= 0) { if ((c.fort -= dt) <= 0 && Math.hypot(c.x - o.held.x, c.z - o.held.z) > KAMERA.nah) c.leben = KAMERA.leben; c.sieht = false; continue; }
      c.sieht = !!o.stufe && this.erkennt(c, o.held, o.sicht); wer ||= c.sieht;
      c.gier = c.sieht ? Math.atan2(c.x - o.held.x, c.z - o.held.z) : c.blick + Math.sin(this.uhr * KAMERA.takt + c.phase) * KAMERA.schwenk;
    }
    return wer;
  }

  // → { neu: first hit, tot } or null if it is broken already
  treffer(c, schaden) {
    if (!(c.leben > 0)) return null;
    const neu = c.leben === KAMERA.leben; c.leben -= schaden;
    if (c.leben > 0) return { neu, tot: false };
    c.fort = KAMERA.wieder; c.sieht = false; return { neu, tot: true };
  }
  knall(x, z, radius) { return this.L.filter((c) => c.leben > 0 && Math.hypot(c.x - x, c.z - z) < radius + 0.5); }
}
