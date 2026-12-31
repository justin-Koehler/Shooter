// Chalk als bewegte Figur (modelle/chalk.glb, werkzeuge/blender/held_chalk.py): Grundbewegung wie Ori (Atem, Blick, Blinzeln, Schritte),
// dazu sein eigenes Wesen: er nickt zur Musik aus den Kopfhörern, grinst schief, schüttelt in der Heldenauswahl die Spraydose und wirft sie hoch.
// Knochen der Dose: waffe (alles), stand (Farbsäule, scale.y = Füllstand), duese (Austritt).
import * as THREE from 'three';
import { OriFigur, ein } from './orifigur.js';

const klemm = (x) => Math.max(0, Math.min(1, x)), Z = new THREE.Vector3(), F = new THREE.Vector3(), N = new THREE.Vector3(), FORMEN = ['grinsen', 'kampfgrinsen', 'lachen', 'ueberrascht', 'schmerz', 'konzentriert', 'stolz'];
const TAKT = 1.55;   // Nicken je Sekunde
export class ChalkFigur extends OriFigur {
  constructor(fig) { super(fig); this.spiel = -1; this.naechster = 5; this.form = Object.fromEntries(FORMEN.map((n) => [n, 0])); this.faellt = this.land = this.weh = 0; this.pack = [0, 0]; }
  schritt(dt, o = {}) {
    dt = Math.min(dt, 0.06); super.schritt(dt, { ...o, menue: false }); const t = this.t, tempo = o.tempo || 0, ruhig = Math.max(0, 1 - tempo / 2) * (1 - this.schwebe);
    // Musik: Kopf nickt, Schultern wippen gegen, der rechte Fuß bleibt am Boden
    const takt = Math.pow(0.5 + 0.5 * Math.sin(t * TAKT * 6.28319), 2), phrase = 0.35 + 0.65 * ein(0.5 + 0.9 * Math.sin(t * 0.23)), n = takt * phrase * ruhig;
    this._dreh('kopf', 0.075 * n, 0, 0.02 * n * Math.sin(t * 0.8)); this._dreh('brust', 0.012 * n); this._dreh('schulter_l', 0, 0, 0.02 * n); this._dreh('schulter_r', 0, 0, -0.02 * n);
    // Rucksack: schwere Feder hinter den Schritten
    const P = this.pack, ziel = 0.05 * Math.sin(this.gang * 2) * Math.min(1, tempo / 5) + 0.02 * n; P[1] += ((ziel - P[0]) * 90 - P[1] * 9) * dt; P[0] += P[1] * dt; this._dreh('rucksack', P[0]);
    // Landen: in die Knie; Treffer: das Gesicht verzieht sich
    const vy = o.y === undefined || this.y0 === undefined ? 0 : (o.y - this.y0) / Math.max(dt, 1e-3); if (vy < -2.5) this.faellt = Math.min(1, -vy / 9); else if (this.faellt) { this.land = this.faellt; this.faellt = 0; } this.y0 = o.y;
    if (this.land > 0) { const s = this.land = Math.max(0, this.land - dt * 3.2), k = Math.sin(Math.min(1, s * 1.6) * Math.PI / 2) * 0.8; this.T.rumpf.position.y -= 0.15 * k; for (const b of ['l', 'r']) { this._dreh('bein_' + b, -0.72 * k); this._dreh('schenkel_' + b, 1.3 * k); this._dreh('fuss_' + b, -0.58 * k); } this._dreh('bauch', 0.18 * k); }
    if (o.leben !== undefined) { if (this.leben0 !== undefined && o.leben < this.leben0 - 0.01) this.weh = 0.55; this.leben0 = o.leben; } this.weh = Math.max(0, this.weh - dt);
    // Mimik: schiefes Grinsen steckt in der Ruheform, der Rest kommt aus dem, was er gerade tut
    const G = {}; let ruck = 0, wurf = 0, sprueht = o.feuer ? 1 : 0; const K = o.kraft, an = K ? ein(K.t / 0.3) * ein((K.d - K.t) / 0.35) : 0;
    if (o.kampf || o.feuer) G.kampfgrinsen = 1;
    if (this.weh) G.schmerz = 1;
    if (K) {   // Vorführung in der Heldenauswahl
      if (K.taste === 'LMB') { sprueht = an; G.kampfgrinsen = an; }
      else if (K.taste === 'Q') { wurf = K.t / 1.1 - 0.35; G.ueberrascht = K.t < 0.9 ? an : 0; G.lachen = K.t < 0.9 ? 0 : an; this._dreh('kopf', -0.16 * an); this._hand(0.25, 1.62, 0.32, 1, an); }
      else { const w = K.t * 6.5, r = K.taste === 'E' ? 0.2 : 0.13; G.konzentriert = an; this._dreh('kopf', 0.05 * an, 0.22 * an); this._hand(0.2 + r * Math.cos(w), 1.36 + (K.taste === 'E' ? 0 : r * Math.sin(w)), 0.46, 0.3, an); }
    } else if (o.menue && !o.kampf) {   // zwischendurch: Dose schütteln, hochwerfen, fangen, grinsen
      this.naechster -= dt; if (this.naechster < 0) { this.naechster = 9 + 4 * Math.random(); this.spiel = 0; }
      if (this.spiel >= 0) { const w = (this.spiel += dt); if (w > 4) this.spiel = -1; ruck = ein((w - 0.2) / 0.25) * ein((1.35 - w) / 0.2) * Math.sin(w * 34); wurf = (w - 1.6) / 0.75; const hoch = ein(w / 0.4) * ein((2.9 - w) / 0.5); G.konzentriert = w < 2.3 ? hoch : 0; G.grinsen = w > 2.3 ? ein((4 - w) / 0.5) : 0; this._dreh('kopf', 0.06 * hoch - 0.2 * Math.sin(Math.PI * klemm(wurf)), -0.2 * hoch, 0.04 * hoch); this._dreh('arm_r', -0.2 * hoch); this._dreh('unterarm_r', -0.25 * hoch + 0.16 * ruck); this._dreh('hand_r', 0.45 * hoch); }
      else if (Math.sin(t * 0.31) > -0.2) G.stolz = 1;   // ihr schiefes Grinsen, etwas mehr als die halbe Zeit
    }
    if (sprueht) { this._dreh('arm_r', -0.62 * sprueht, 0.1 * sprueht); this._dreh('unterarm_r', -0.12 * sprueht); this._dreh('hand_r', 0.74 * sprueht); }
    if (this.T.waffe) { this.T.waffe.position.y += 0.02 * ruck; if (wurf > 0 && wurf < 1) { this.T.waffe.position.y += 1.6 * wurf * (1 - wurf); this._dreh('waffe', -6.28319 * wurf); } }
    for (const n of FORMEN) { const w = this.form[n] += ((G[n] || 0) - this.form[n]) * Math.min(1, dt * (n === 'schmerz' ? 18 : 8)); this.mimik(n, w); }
  }
  // linke Hand an einen Ort vor ihm, hoch: Finger zeigen nach oben statt nach vorn
  _hand(x, y, z, hoch, w) { this.fig.updateMatrixWorld(true); this.greif('l', Z.set(x, y, z), F.set(0, hoch, 1 - hoch * 0.8), N.set(-0.3, -0.5, 0.6), w); }
}
