// Der Impulsblaster als Regelwerk (ohne Grafik): Feuerrate, Magazin, Nachladen, Streuung.
export class Blaster {
  constructor() {
    this.groesse = 24;      // Schuss im Magazin
    this.magazin = 24;
    this.takt = 0.125;      // seconds between two shots (Funke: 8 a second)
    this.ladezeit = 1.35;
    this.warte = 0;         // Zeit bis zum nächsten Schuss
    this.rest = 0;          // verbleibende Ladezeit
    this.streuF = 1;        // spread factor (Infinity cards)
    this.streuung = 0;      // Halbwinkel in Bogenmaß
  }

  get laedt() { return this.rest > 0; }

  // Liefert, wie viele Schüsse in dieser Runde fallen.
  schritt(dt, abzug, nachladen) {
    this.streuung = Math.max(0, this.streuung - dt * 0.045);
    if (this.rest > 0) {
      this.rest -= dt;
      if (this.rest <= 0) { this.rest = 0; this.magazin = this.groesse; this.warte = 0; }
      return 0;
    }
    if (nachladen && this.magazin < this.groesse) { this.rest = this.ladezeit; return 0; }
    this.warte = Math.max(0, this.warte - dt);
    let n = 0;
    while (abzug && this.warte <= 0 && this.magazin > 0 && n < 2) {
      n++; this.magazin--;
      this.warte += this.takt;
      this.streuung = Math.min(0.032 * this.streuF, this.streuung + 0.0075 * this.streuF);
    }
    if (this.magazin === 0) this.rest = this.ladezeit;
    return n;
  }
}
