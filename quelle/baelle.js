// Basketballs one can play with, as in Overwatch. The balls are loose things of physik.js, so walking, shots,
// melee and explosions move them by themselves. Here: where they lie, the two hoops, baskets and bringing lost ones back.
import { BORD } from './brooklynplan.js';
import { KORB, BALL } from './brooklynhof.js';

const WEG = 26;   // metres from its place before a ball counts as lost
// hoops: the court, and the one on the depot wall by Station 9 (brooklynvorplatz.js). ring: radius of the rim
export const KOERBE = [
  { x: KORB.x, y: KORB.y, z: KORB.ring, ring: 0.25, brett: { x0: KORB.x - 0.92, x1: KORB.x + 0.92, y0: KORB.y - 0.15, y1: KORB.y + 0.95, z0: KORB.brett - 0.08, z1: KORB.brett } },
  { x: 28.63, y: BORD + 4.2, z: 57, ring: 0.29, brett: { x0: 29.03, x1: 29.12, y0: BORD + 4.1, y1: BORD + 5.3, z0: 56.08, z1: 57.92 } },
];
const HEIM = [[BALL[0], BALL[1]], [-34, -62], [-36.5, -60.5], [28.4, 52.4], [27.2, 55.6]];

// what only the loose things collide with: the backboards and the rims (eight little boxes round each)
export function korbKaesten() {
  return KOERBE.flatMap((k) => [k.brett, ...Array.from({ length: 8 }, (_, i) => {
    const a = (i + 0.5) / 8 * 6.2832, x = k.x + Math.cos(a) * k.ring, z = k.z + Math.sin(a) * k.ring, hw = k.ring * 0.4, hd = 0.015, dreh = a + Math.PI / 2;
    return { x0: x - hw, x1: x + hw, y0: k.y - 0.02, y1: k.y + 0.02, z0: z - hw, z1: z + hw, cx: x, cz: z, hw, hd, dreh };
  })]);
}
// did a ball fall through a hoop between height altY and where it is now?
export const imKorb = (b, altY) => KOERBE.find((k) => altY >= k.y && b.y < k.y && Math.hypot(b.x - k.x, b.z - k.z) < k.ring) || null;

export class Baelle {
  constructor({ klang, schuss, anzeige, gefecht }) { Object.assign(this, { klang, schuss, anzeige, gefecht }); this.liste = []; this.serie = 0; }
  aufstellen(P) {
    for (const q of this.liste) if (!q.weg) return;   // still there
    this.serie = 0;
    this.liste = HEIM.map(([x, z]) => Object.assign(P.ding('ball', x, BORD + 0.02, z), { heim: [x, BORD + 0.15, z], altY: 0, fern: 0 }));
    this.gefecht.pbild.dinge(P.dinge);
  }
  // k: the hero's feet. A sprinting hero rolls over a ball as much as into it, so the foot kicks it on.
  tritt(dt, P, k) {
    const a = this.alt, vx = a ? (k.x - a[0]) / dt : 0, vz = a ? (k.z - a[1]) / dt : 0, v = Math.hypot(vx, vz);
    this.alt = [k.x, k.z];
    for (const b of this.liste) {
      b.ruhe = Math.max(0, (b.ruhe || 0) - dt);
      const dx = b.x - k.x, dz = b.z - k.z;
      if (b.ruhe || v < 3 || v > 30 || Math.hypot(dx, dz) > 0.75 || b.y - k.y > 0.7 || b.y - k.y < -0.2 || dx * vx + dz * vz < 0) continue;
      P.stupse(b, vx * 0.9, 1.4, vz * 0.9); b.ruhe = 0.4;
    }
  }
  schritt(dt, P, k) {
    if (!P || !(dt > 0)) return;
    this.aufstellen(P);   // someone cleared the street (new round)
    if (k) this.tritt(dt, P, k);
    for (const b of this.liste) {
      const k = imKorb(b, b.altY); b.altY = b.y;
      if (k) this.treffer(k);
      b.fern = Math.hypot(b.x - b.heim[0], b.z - b.heim[2]) > WEG ? b.fern + dt : 0;
      if (b.fern > 4 || b.y < -3) { P.setze(b, ...b.heim); this.gefecht.pbild.dinge(P.dinge); b.fern = 0; b.altY = 0; }
    }
  }
  treffer(k) {
    this.serie++;
    this.klang.sammeln();
    this.schuss.funkenWurf({ x: k.x, y: k.y - 0.2, z: k.z }, { x: 0, y: 1, z: 0 }, 70, [1.0, 0.7, 0.2], 7);
    this.anzeige.hinweis(this.serie > 1 ? `BUCKET! ×${this.serie}` : 'BUCKET!', 2);
  }
}
