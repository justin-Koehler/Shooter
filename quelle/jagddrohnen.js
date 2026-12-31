// The pursuit drones (Justin, 31 Dec): while you are wanted they circle you and can be shot down; with none of them around
// you and a good way between you and where they last had you, the city loses you. Pure rules, tests/jagddrohnen.test.mjs.
// How many per level and how long a replacement takes: ALARM in offenplan.js. The robot itself: 'jagddrohne' in gegner.js.

// erste: s until the first one sets off · abstand: s between two · fern: m away they come in from
// nah: m, this close a drone counts as around you · weg: m from the last known spot · frist: s like that and they have lost you
export const JAGD = { erste: 3, abstand: 2.5, fern: 55, nah: 22, weg: 30, frist: 4 };

export class Drohnenjagd {
  constructor() { this.neu(); }
  neu() { this.uhr = JAGD.erste; this.zahl = 0; this.da = false; this.allein = 0; }
  // o: { soll, nach: of the level · leben: drones in the air · nah: of them around you · gesehen · abstand: to the last known spot }
  // → { eine: send one now, verloren: they have lost you }
  schritt(dt, o) {
    if (!o.soll) { this.neu(); return {}; }
    if (o.leben < this.zahl) this.uhr = Math.max(this.uhr, o.nach);   // one is gone: the next one takes its time
    this.zahl = o.leben; if (o.nah) this.da = true;
    this.allein = this.da && !o.nah && !o.gesehen && o.abstand >= JAGD.weg ? this.allein + dt : 0;
    if (this.allein >= JAGD.frist) { this.neu(); return { verloren: true }; }
    if (o.leben >= o.soll || (this.uhr -= dt) > 0) return {};
    this.uhr = JAGD.abstand; return { eine: true };
  }
}
