// Wetter (ohne Grafik, damit es getestet werden kann): manchmal Regen, danach trocknet die Straße langsam.
export class Wetter {
  constructor(r) {
    this.r = r;
    this.regen = 0;        // Stärke des Regens 0..1
    this.nass = 0;         // Nässe der Straße 0..1
    this.ziel = 0;
    this.rest = r.b(45, 110);   // Sekunden bis zum nächsten Wechsel
  }

  // 'regen' oder 'trocken' sofort einleiten (Taste, Mission).
  erzwinge(was) {
    if (was === 'regen') { this.ziel = Math.max(0.75, this.ziel); this.rest = this.r.b(55, 130); }
    else { this.ziel = 0; this.rest = this.r.b(130, 290); }
  }

  schritt(dt) {
    this.rest -= dt;
    if (this.rest <= 0) {
      if (this.ziel > 0) { this.ziel = 0; this.rest = this.r.b(130, 290); }
      else { this.ziel = this.r.b(0.6, 1); this.rest = this.r.b(55, 130); }
    }
    const d = this.ziel - this.regen, s = dt / 12;
    this.regen += Math.max(-s, Math.min(s, d));
    if (this.regen > 0.05) this.nass = Math.min(1, this.nass + dt * this.regen / 10);
    else this.nass *= Math.exp(-dt / 45);
  }
}
