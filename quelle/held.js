// Lebensenergie und Ausdauer des Helden (ohne Grafik).
export class Held {
  constructor() { this.max = 100; this.ausdauerMax = 100; this.neu(); }
  neu() { this.leben = this.max; this.ruhe = 0; this.tot = false; this.ausdauer = this.ausdauerMax; this.schutz = 0; this.atem = 0; this.erschoepft = false; }
  // Liefert, ob der Treffer zählt (im Ausweichen nicht).
  schaden(w) {
    if (this.tot || this.schutz > 0) return false;
    this.leben -= w; this.ruhe = 0;
    if (this.leben <= 0) { this.leben = 0; this.tot = true; }
    return true;
  }
  heile(w) { if (!this.tot) this.leben = Math.min(this.max, this.leben + w); }
  // Ausweichrolle: kostet Ausdauer, schützt kurz vor jedem Treffer.
  ausweichen() {
    if (this.tot || this.ausdauer < 22) return false;
    this.ausdauer -= 24; this.schutz = 0.42; this.atem = 0.75;
    return true;
  }
  // Rennen zehrt; wer leer ist, muss erst verschnaufen.
  rennt(dt) {
    if (this.erschoepft || this.tot) return false;
    this.ausdauer -= 8 * dt; this.atem = 0.5;
    if (this.ausdauer <= 0) { this.ausdauer = 0; this.erschoepft = true; return false; }
    return true;
  }
  // Wer fünf Sekunden nicht getroffen wird, erholt sich.
  schritt(dt) {
    if (this.tot) return;
    this.schutz = Math.max(0, this.schutz - dt);
    this.atem -= dt;
    if (this.atem <= 0) this.ausdauer = Math.min(this.ausdauerMax, this.ausdauer + 30 * dt);
    if (this.erschoepft && this.ausdauer > 35) this.erschoepft = false;
    this.ruhe += dt;
    if (this.ruhe > 5 && this.leben < this.max) this.leben = Math.min(this.max, this.leben + 14 * dt);
  }
}
