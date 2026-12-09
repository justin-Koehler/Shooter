// Funke nach der Bibel: Hitze ist seine eigene Regel.
//   Treffer heizen den Brenner. Ab halber Hitze werden die Schüsse zu Glutbolzen (setzen Roboter in Brand).
//   Flammenstoß (Zweitfeuer) und Druckstoß (Kraft) verbrauchen Hitze; je heißer, desto stärker.
//   Bei voller Hitze muss er sie in 3 s loswerden, sonst kühlt der Brenner ab und er steht kurz ohne Feuer da.
//   Überkraft Gegenfeuer: eine Feuerwand quer über die Straße, 10 s; Roboter, die hindurchgehen, überhitzen.
export const FUNKE = {
  voll: 100, glut: 50, jeTreffer: 3.5, jeVolltreffer: 6, kuehlNach: 1.5, kuehl: 9, frist: 3, aus: 4,
  flamme: { mind: 10, kosten: 22, reichweite: 7.5, kegel: 0.5, schaden: 28, jeHitze: 0.35, brand: 3.5, abklingen: 0.6 },
  druck: { abklingen: 7, reichweite: 9, kegel: 0.45, schaden: 12, stoss: 13, selbst: 12, betaeube: 0.7, kosten: 15, jeHitze: 0.006 },
  brand: { dps: 10, ruestung: 60 },
  gegenfeuer: { dauer: 10, breite: 20, offen: 5 },
  superJeVolltreffer: 2.2, superJeBuerger: 10,
};

export class Brenner {
  constructor() { this.neu(); }
  neu() { this.hitze = 0; this.ruhe = 9; this.vollUhr = 0; this.ausUhr = 0; this.druckUhr = 0; this.flammUhr = 0; }
  get glut() { return this.ausUhr <= 0 && this.hitze >= FUNKE.glut; }
  get kalt() { return this.ausUhr > 0; }
  // ein Treffer des Blasters (voll = Kopf oder Kern)
  treffer(voll) { if (this.ausUhr > 0) return; this.hitze = Math.min(FUNKE.voll, this.hitze + (voll ? FUNKE.jeVolltreffer : FUNKE.jeTreffer)); this.ruhe = 0; }
  // liefert Ereignisse: { typ: 'voll' } beim Erreichen, { typ: 'aus' } wenn die Frist verstrichen ist
  schritt(dt) {
    const aus = [];
    this.ruhe += dt; this.druckUhr = Math.max(0, this.druckUhr - dt); this.flammUhr = Math.max(0, this.flammUhr - dt);
    if (this.ausUhr > 0) { this.ausUhr = Math.max(0, this.ausUhr - dt); return aus; }
    if (this.hitze >= FUNKE.voll) {
      if (this.vollUhr === 0) aus.push({ typ: 'voll' });
      this.vollUhr += dt;
      if (this.vollUhr >= FUNKE.frist) { this.hitze = 0; this.vollUhr = 0; this.ausUhr = FUNKE.aus; aus.push({ typ: 'aus' }); }
      return aus;
    }
    this.vollUhr = 0;
    if (this.ruhe > FUNKE.kuehlNach) this.hitze = Math.max(0, this.hitze - FUNKE.kuehl * dt);
    return aus;
  }
  // Zweitfeuer: { schaden, brand, reichweite, kegel } oder null
  flammenstoss() {
    const F = FUNKE.flamme;
    if (this.ausUhr > 0 || this.flammUhr > 0 || this.hitze < F.mind) return null;
    const h = this.hitze;
    this.hitze = Math.max(0, h - F.kosten); this.flammUhr = F.abklingen; this.vollUhr = 0;
    return { schaden: F.schaden + h * F.jeHitze, brand: F.brand, reichweite: F.reichweite, kegel: F.kegel };
  }
  // Kraft: { staerke (1…1.6), ... } oder null
  druckstoss() {
    const D = FUNKE.druck;
    if (this.druckUhr > 0) return null;
    const f = this.ausUhr > 0 ? 0.6 : 1 + this.hitze * D.jeHitze;
    this.hitze = Math.max(0, this.hitze - D.kosten); this.druckUhr = D.abklingen; this.vollUhr = 0;
    return { staerke: f, schaden: D.schaden * f, stoss: D.stoss * f, selbst: D.selbst * Math.min(1.3, f), reichweite: D.reichweite, kegel: D.kegel, betaeube: D.betaeube };
  }
}
