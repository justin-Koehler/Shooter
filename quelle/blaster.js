// Der Impulsblaster als Regelwerk (ohne Grafik): Feuerrate, Magazin, Nachladen, Streuung.
export class Blaster {
  // w: { magazin, takt (Sekunden je Schuss), ladezeit }
  constructor(w) {
    this.groesse = w.magazin;
    this.magazin = w.magazin;
    this.takt = w.takt;
    this.ladezeit = this.dauer = w.ladezeit;   // dauer: Ladezeit des laufenden Nachladens
    this.warte = 0;         // Zeit bis zum nächsten Schuss
    this.rest = 0;          // verbleibende Ladezeit
    this.streuung = 0;      // Halbwinkel in Bogenmaß
    this.klick = false; this._abzug = false;   // leer abgedrückt (ohne Selbstnachladen)
  }

  get laedt() { return this.rest > 0; }

  // Liefert, wie viele Schüsse in dieser Runde fallen.
  schritt(dt, abzug, nachladen) {
    this.streuung = Math.max(0, this.streuung - dt * 0.045);
    this.klick = !Blaster.selbst && abzug && !this._abzug && this.magazin === 0 && this.rest <= 0;
    this._abzug = abzug;
    if (this.rest > 0) {
      this.rest -= dt;
      if (this.rest <= 0) { this.rest = 0; this.magazin = this.groesse; this.warte = 0; }
      return 0;
    }
    if (nachladen && this.magazin < this.groesse) { this.lade(); return 0; }
    this.warte = this.warte > 0 ? this.warte - dt : 0;   // der Rest eines Bildes zählt weiter: genau 1/takt Schuss je Sekunde
    let n = 0;
    while (abzug && this.warte <= 0 && this.magazin > 0 && n < 2) {
      n++; if (!Blaster.endlos) this.magazin--;
      this.warte += this.takt;
      this.streuung = Math.min(0.032, this.streuung + 0.0075);
    }
    if (this.magazin === 0 && Blaster.selbst) this.lade();
    return n;
  }

  lade(dauer = this.ladezeit) { this.rest = this.dauer = dauer; this.versucht = false; }
  // Perfektes Nachladen: ein Versuch je Nachladen. P: { ab, fenster, bonus }. Daneben kostet nichts
  imFenster(P) { const t = this.dauer - this.rest - P.ab * this.dauer; return this.laedt && !this.versucht && t >= 0 && t <= P.fenster; }
  perfekt(P) {
    if (!this.laedt || this.versucht) return false;
    const gut = this.imFenster(P); this.versucht = true;
    if (!gut) return false;
    this.rest = Math.max(0.02, this.rest - P.bonus); return true;
  }
  // Abbrechen erlaubt: ab hier sitzt das neue Magazin schon, der Rest ist nur noch Handgriff
  abbrechen() { if (!this.laedt || this.fortschritt < 0.72) return false; this.rest = 0; this.magazin = this.groesse; this.warte = 0; return true; }
  // 0 = lädt nicht, sonst bis 1
  get fortschritt() { return this.laedt ? 1 - this.rest / this.dauer + 0.001 : 0; }
}
Blaster.selbst = true;   // Einstellung: leeres Magazin lädt von selbst
