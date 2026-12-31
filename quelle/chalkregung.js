// Chalks rechte Hand lebt (Justin, 31.12., 14:49): atmen, gehen, sprinten, springen, landen, und wenn lange nichts passiert, spielt sie mit der Dose.
// Reine Rechnung ohne three.js: aus dem, was Chalk tut, wird eine Verschiebung der Hand (Meter, Bogenmaß) und eine der Dose allein.
import { klemm } from './mathe.js';

const ein = (x) => { x = klemm(x); return x * x * (3 - 2 * x); };
const glocke = (t, von, dauer) => (t > von && t < von + dauer ? Math.sin((t - von) / dauer * Math.PI) : 0);
// Sekunden Ruhe, ab denen etwas passiert, und wie lange es dauert. Nach dem letzten fängt es von vorn an.
export const SPIELE = [['drehen', 5.5, 1.6], ['tippen', 9, 1.4], ['schuetteln', 13, 1.1], ['ansehen', 22, 2.9], ['smiley', 29, 3], ['werfen', 38, 1.2]];   // smiley: selten, nur in jeder zweiten Runde
const RUNDE = 44;

export class Regung {
  constructor() { this.zeit = 0; this.ruhe = 0; this.takt = 0; this.lauf = 0; this.renn = 0; this.luft = 0; this.feder = 0; this.federV = 0; this.war = true; this.fall = 0; this.neu = null; this.runde = 0; }
  // tempo m/s, rennt, boden, vy (m/s), still: Chalk tut sonst nichts
  schritt(dt, { tempo = 0, rennt = false, boden = true, vy = 0, still = true }) {
    const d = Math.min(dt, 0.05), e = Math.min(1, d * 7); this.zeit += d;
    this.lauf += ((boden ? klemm(tempo / 5) : 0) - this.lauf) * e; this.renn += ((rennt && boden && tempo > 6 ? 1 : 0) - this.renn) * e; this.luft += ((boden ? 0 : 1) - this.luft) * Math.min(1, d * 10);
    this.takt += d * (5.2 + tempo * 0.55) * (this.lauf > 0.05 ? 1 : 0);
    if (!boden) this.fall = Math.min(this.fall, vy); if (boden && !this.war) { this.federV -= klemm(-this.fall / 14, 0.15, 1) * 0.55; this.fall = 0; } if (!boden && this.war && vy > 0) this.federV -= 0.22; this.war = boden;   // Absprung und Landung: die Hand sackt kurz ab
    this.federV += (-this.feder * 190 - this.federV * 15) * d; this.feder += this.federV * d;

    const vor = this.ruhe; this.ruhe = still && tempo < 0.4 && boden ? this.ruhe + d : 0; if (this.ruhe > RUNDE) { this.ruhe -= RUNDE; this.runde++; }
    let dreh = 0, hoch = 0, tipp = 0, ruettel = 0, malt = 0, zeigt = 0; this.neu = null;
    for (const [was, von, dauer] of SPIELE) {
      if (vor < von && this.ruhe >= von) this.neu = was;
      const t = this.ruhe - von; if (t < 0 || t > dauer) continue;
      if (was === 'drehen') dreh = Math.sin(ein(t / dauer) * Math.PI) * 1.5;                 // die Dose dreht sich in den Fingern hin und zurück
      else if (was === 'tippen') tipp = 0.45 * (glocke(t, 0.1, 0.3) + glocke(t, 0.55, 0.25) + glocke(t, 0.95, 0.35));
      else if (was === 'schuetteln') ruettel = (glocke(t, 0, 0.5) + glocke(t, 0.55, 0.5)) * Math.sin(t * 38);
      else if (was === 'smiley') { if (this.runde % 2) { malt = klemm(t / 2.2); zeigt = Math.sin(klemm(t / dauer) * Math.PI); } }
      else if (was === 'werfen') { const q = klemm((t - 0.2) / 0.7); hoch = 0.3 * q * (1 - q) * 4 * 0.55 - 0.02 * glocke(t, 0, 0.25) - 0.025 * glocke(t, 0.9, 0.3); dreh = q * Math.PI * 2; }
    }
    const L = this.lauf * (1 - this.renn), R = this.renn, s = Math.sin(this.takt), c = Math.cos(this.takt * 2), atem = Math.sin(this.zeit * 1.7), ruhig = 1 - this.lauf;
    return {   // +x ist nach links, +z nach vorn (Raum der Hand in chalkego)
      malt, x: L * 0.012 * s + R * (-0.07 + 0.03 * s), y: 0.004 * atem * ruhig + L * 0.011 * c + R * (-0.075 + 0.04 * Math.abs(s)) - 0.012 * this.luft + this.feder * 0.16 + 0.012 * ruettel,
      z: R * -0.055, rx: 0.018 * atem * ruhig + L * 0.03 * Math.sin(this.takt * 2 - 0.8) + R * (0.22 + 0.07 * s) - this.feder * 0.5 - 0.08 * this.luft + 0.1 * ruettel,
      rz: -0.14 * zeigt + 0.012 * Math.sin(this.zeit * 0.9) * ruhig + L * 0.05 * Math.sin(this.takt - 0.7) + R * (0.12 + 0.1 * Math.sin(this.takt - 0.6)), dreh, hoch, tipp, ruettel,
    };
  }
}
