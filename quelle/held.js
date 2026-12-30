import { nachsicht } from './gefuehl.js';
import { NORMAL } from './schwierigkeit.js';
// Lebensenergie und Ausdauer des Helden (ohne Grafik).
export class Held {
  constructor() { this.max = 100; this.ausdauerMax = 100; this.ruestung = 1; this.panzerMax = 0; this.mass = 1; this.schwer = NORMAL; this.neu(); }
  // Werte des gewählten Helden übernehmen (siehe helden.js)
  setze(def) { this.max = def.leben; this.ruestung = def.ruestung; this.panzerMax = def.panzer || 0; this.mass = def.mass || 1; this.neu(); }
  neu() { this.leben = this.max; this.panzer = this.panzerMax; this.ruhe = 0; this.tot = false; this.ausdauer = this.ausdauerMax; this.schutz = 0; this.schildPunkte = 0; this.atem = 0; this.erschoepft = false; this.block = false; this.geblockt = false; this.faktor = 1; }
  // Liefert, ob der Treffer zählt (im Ausweichen nicht). vonVorn: kommt der Treffer aus Blickrichtung?
  // Mit erhobenem Schild (block) schluckt ein Treffer von vorn Ausdauer statt Leben – bis die Ausdauer bricht.
  schaden(w, vonVorn = false) {
    this.geblockt = false;
    if (this.tot || this.schutz > 0) return false;
    w *= this.ruestung * this.faktor * this.mass * this.schwer.schaden;   // faktor: Superkraft (Bergzorn, Kettenwirbel, Kampfanzug)
    if (this.block && vonVorn) {
      const kosten = w * 1.1;
      if (this.ausdauer >= kosten) { this.ausdauer -= kosten; this.atem = 0.9; this.geblockt = true; w *= 0.1; }
      else { this.ausdauer = 0; this.erschoepft = true; this.atem = 1.2; this.block = false; w *= 0.6; }
    }
    // schirm(w): Schild des Helden (Ballasts Notbremsung), liefert den Rest
    if (this.schirm && w > 0) { const r = this.schirm(w); if (r <= 0) { this.geblockt = true; return true; } w = r; }
    // armour (yellow, Funke 25): halves the damage while it lasts; what it can't hold goes to health in full
    if (this.panzer > 0 && w > 0) {
      const halb = w / 2;
      if (halb <= this.panzer) { this.panzer -= halb; w = 0; } else { w = (halb - this.panzer) * 2; this.panzer = 0; }
      this.ruhe = 0;
    }
    if (w <= 0) return true;
    w = nachsicht(this.leben, this.max, w);
    this.leben -= w; this.ruhe = 0;
    if (this.leben <= 0) { this.leben = 0; this.tot = true; }
    return true;
  }
  // w in Werten eines Helden mit 100 Leben (mass, heldenkonfig.js)
  // Infinity curses: nurBlut – only blood (kills) and rest heal; heilBis – healing stops at this share of the life
  heile(w, blut = false) { if (this.tot || (this.nurBlut && !blut)) return; w *= this.mass; const l = Math.max(0, Math.min(this.max * (this.heilBis || 1) - this.leben, w)); this.leben += l; this.panzer = Math.min(this.panzerMax, this.panzer + w - l); }
  // Ausweichrolle: kostet Ausdauer, schützt kurz vor jedem Treffer.
  ausweichen() {
    if (this.tot || this.ausdauer < 22) return false;
    this.ausdauer -= 24; this.schutz = 0.42 * this.schwer.ausweichen; this.atem = 0.75;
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
    if (this.ruhe > this.schwer.regenAb && (this.leben < this.max || this.panzer < this.panzerMax)) this.heile(this.schwer.regen * dt, true);   // armour refills with health
  }
}
