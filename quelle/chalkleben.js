// Chalk als bewegte Figur (modelle/chalk.glb, werkzeuge/blender/held_chalk.py): Grundbewegung wie Ori (Atem, Blick, Blinzeln, Schritte),
// dazu sein eigenes Wesen: er nickt zur Musik aus den Kopfhörern, grinst schief und wirbelt in der Heldenauswahl den SCRIBBLER.
import { OriFigur, ein } from './orifigur.js';

const TAKT = 1.55;   // Nicken je Sekunde
export class ChalkFigur extends OriFigur {
  constructor(fig) { super(fig); this.wirbel = -1; this.naechster = 5; this.grins = 0; this.pack = [0, 0]; }
  schritt(dt, o = {}) {
    dt = Math.min(dt, 0.06); super.schritt(dt, { ...o, menue: false }); const t = this.t, tempo = o.tempo || 0, ruhig = Math.max(0, 1 - tempo / 2) * (1 - this.schwebe);
    // Musik: Kopf nickt, Schultern wippen gegen, der rechte Fuß bleibt am Boden
    const takt = Math.pow(0.5 + 0.5 * Math.sin(t * TAKT * 6.28319), 2), phrase = 0.35 + 0.65 * ein(0.5 + 0.9 * Math.sin(t * 0.23)), n = takt * phrase * ruhig;
    this._dreh('kopf', 0.075 * n, 0, 0.02 * n * Math.sin(t * 0.8)); this._dreh('brust', 0.012 * n); this._dreh('schulter_l', 0, 0, 0.02 * n); this._dreh('schulter_r', 0, 0, -0.02 * n);
    // Rucksack: schwere Feder hinter den Schritten
    const P = this.pack, ziel = 0.05 * Math.sin(this.gang * 2) * Math.min(1, tempo / 5) + 0.02 * n; P[1] += ((ziel - P[0]) * 90 - P[1] * 9) * dt; P[0] += P[1] * dt; this._dreh('rucksack', P[0]);
    // Mimik: schiefes Grinsen steckt in der Ruheform; in der Auswahl wird es zwischendurch breit
    let breit = 0, kampf = 0;
    if (o.menue) {
      this.naechster -= dt; if (this.naechster < 0) { this.naechster = 9 + 4 * Math.random(); this.wirbel = 0; }
      if (this.wirbel >= 0) {
        const w = (this.wirbel += dt), an = ein(w / 0.45) * ein((3.1 - w) / 0.6); breit = an; if (w > 3.1) this.wirbel = -1;
        this._dreh('arm_r', -0.55 * an, 0, -0.10 * an); this._dreh('unterarm_r', -0.95 * an); this._dreh('waffe', -6.28319 * 2 * ein((w - 0.5) / 1.1)); this._dreh('kopf', -0.05 * an, -0.16 * an, 0.07 * an);
      }
    } else if (o.kampf) kampf = 1;
    this.grins += (breit - this.grins) * Math.min(1, dt * 7); this.mimik('grinsen', this.grins); this.mimik('kampfgrinsen', kampf);
  }
}
