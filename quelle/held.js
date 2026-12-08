// Lebensenergie des Helden (ohne Grafik).
export class Held {
  constructor() { this.max = 100; this.neu(); }
  neu() { this.leben = this.max; this.ruhe = 0; this.tot = false; }
  schaden(w) {
    if (this.tot) return;
    this.leben -= w; this.ruhe = 0;
    if (this.leben <= 0) { this.leben = 0; this.tot = true; }
  }
  heile(w) { if (!this.tot) this.leben = Math.min(this.max, this.leben + w); }
  // Wer fünf Sekunden nicht getroffen wird, erholt sich.
  schritt(dt) {
    if (this.tot) return;
    this.ruhe += dt;
    if (this.ruhe > 5 && this.leben < this.max) this.leben = Math.min(this.max, this.leben + 14 * dt);
  }
}
