// Dauertöne und Aufpralle der zerstörbaren Dinge (bruch.js). Nutzt nur die Bausteine aus klang.js: _dauer (Schleife), _stoss (Rauschen), _ton, _metall, _kanal.
const HOERT = 34;
export class Bruchklang {
  constructor(klang) { this.k = klang; this.uhr = { strom: 0, feuer: 0, alarm: 0, prall: 0 }; }
  _nah(liste, held, wert = () => 1) { let l = 0; for (const q of liste) l = Math.max(l, wert(q) * Math.max(0, 1 - Math.hypot(q.x - held.x, q.z - held.z) / HOERT) ** 1.6); return l; }
  // einmal je Bild; stuecke: lose Bruchstücke (bruchbild.js) mit p, v und dem physikalischen Körper k
  schritt(dt, bruch, held, stuecke) {
    const K = this.k, U = this.uhr; if (!K.ctx || !(dt > 0)) return; for (const n in U) U[n] -= dt;
    const wasser = this._nah(bruch.wasser, held, (w) => w.druck); K._dauer('bruchWasser', 1500, 0.5, 0.3 * wasser, wasser > 0.02, 'bandpass', 0.1); K._dauer('bruchGischt', 5200, 0.4, 0.09 * wasser, wasser > 0.02, 'highpass', 0.1);
    const feuer = this._nah(bruch.liste.filter((o) => o.brand > 0), held); K._dauer('bruchFeuer', 380, 0.5, 0.26 * feuer, feuer > 0.02, 'lowpass', 0.15);
    if (feuer > 0.03 && U.feuer <= 0) { U.feuer = 0.05 + Math.random() * 0.2; K._stoss(0.02, 2600 + Math.random() * 2000, 0.16 * feuer, 'bandpass', 3); }
    const strom = this._nah([...bruch.kabel, ...bruch.wasser.filter((w) => w.strom)], held);
    if (strom > 0.03 && U.strom <= 0) { U.strom = 0.04 + Math.random() * 0.16; const v = 0.8 + Math.random() * 0.5; K._stoss(0.03 + Math.random() * 0.05, 3400 * v, 0.2 * strom, 'highpass', 0); K._ton('sawtooth', 120 * v, 100, 0.07, 0.07 * strom); }
    const alarm = this._nah(bruch.autos.filter((q) => q.alarm > 0), held);
    if (alarm > 0.02 && U.alarm <= 0) { U.alarm = 0.385; this.hoch = !this.hoch; K._ton('square', this.hoch ? 880 : 660, this.hoch ? 860 : 650, 0.3, 0.055 * alarm); }
    // was am Boden aufschlägt, klingt nach Größe: Dosen ticken, Bretter klopfen, Blech poltert
    for (const s of stuecke) {
      const vy = s.k ? (s.k.y - (s.tonY ?? s.k.y)) / dt : s.v.y; if (s.k) s.tonY = s.k.y; const alt = s.tonV; s.tonV = vy; if (!(alt < -1.6 && vy > -0.4) || U.prall > 0) continue;
      const l = Math.max(0, 1 - Math.hypot(s.p.x - held.x, s.p.z - held.z) / 26) * Math.min(1, -alt / 6); if (l < 0.05) continue; U.prall = 0.035; const v = 0.85 + Math.random() * 0.3, m = s.masse || 1;
      if (s.art === 'glas') K._ton('sine', 3800 * v, 3500, 0.08, 0.05 * l); else if (s.k && s.k.dose !== undefined) K._metall([1900 * v, 3100 * v], 0.09, 0.06 * l);
      else if (s.klirrt === 'obst' || (s.k && s.k.frucht)) K._ton('sine', 170 * v, 80, 0.07, 0.2 * l); else { K._stoss(0.05, (900 / Math.sqrt(m) + 260) * v, 0.26 * l, 'bandpass', 1.4); K._ton('sine', 260 * v / Math.sqrt(m) + 60, 60, 0.09, 0.16 * l); }
    }
  }
}
