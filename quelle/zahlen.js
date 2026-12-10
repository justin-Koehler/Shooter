// Schadenszahlen über den Gegnern (Regeln ohne Grafik): Treffer auf denselben Gegner sammeln sich kurz zu einer
// Zahl, die mit jedem Treffer anschwillt. Kopftreffer färben die Zahl, ein tödlicher Treffer schließt sie ab.
// Arten: 'normal' (weiß), 'kopf' (rot, groß), 'kern' (orange, groß), 'panzer' (gelb, Schaden gedämpft), 'frost' (eisblau).

export const ZAHLEN = { sammeln: 0.55, dauer: 1.25, steigen: 1.1, max: 36 };
const RANG = { normal: 0, warm: 0.4, heiss: 0.5, glut: 0.6, frost: 1, panzer: 1, kern: 3, kopf: 3 };

export class Zahlen {
  constructor() { this.l = []; this.nr = 0; }

  // g: Gegner (wird als Anker verfolgt, solange er lebt), w: Schaden, art, tot: dieser Treffer war tödlich, (x, y, z): Ort
  treffer(g, w, art, tot, x, y, z) {
    let z0 = null;
    for (let i = this.l.length - 1; i >= 0; i--) {
      const s = this.l[i];
      if (s.g === g && !s.tot && s.offen > 0) { z0 = s; break; }
    }
    if (!z0) {
      z0 = { nr: ++this.nr, g, wert: 0, art: 'normal', tot: false, x, y, z, alter: 0, offen: ZAHLEN.sammeln, puls: 0, sicht: 1, seit: ((this.nr * 37) % 11 - 5) / 10 };
      this.l.push(z0);
      if (this.l.length > ZAHLEN.max) this.l.shift();
    }
    z0.wert += w;
    if (RANG[art] >= RANG[z0.art]) z0.art = art;
    z0.x = x; z0.y = y; z0.z = z;
    z0.offen = ZAHLEN.sammeln; z0.alter = 0; z0.puls = 1;
    if (tot) { z0.tot = true; z0.offen = 0; }
    return z0;
  }

  schritt(dt) {
    for (const s of this.l) {
      s.alter += dt; s.offen -= dt; s.puls = Math.max(0, s.puls - dt * 6);
      s.sicht = Math.max(0, Math.min(1, (ZAHLEN.dauer - s.alter) / (ZAHLEN.dauer * 0.35)));
    }
    this.l = this.l.filter((s) => s.alter < ZAHLEN.dauer);
  }

  liste() { return this.l; }
  leeren() { this.l.length = 0; }
}
