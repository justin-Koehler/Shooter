// Funke after the bible (second version) and the player's ruling:
//   Rifle (LMB): hits heat the burner, head/core hits double. From half heat the shots are ember bolts (set robots alight).
//   Full heat = White heat: 6 s piercing shots, then the heat drops to half (a reward, no punishment).
//   RMB Fire grenade: lays a burning patch on the ground for 5 s. E Pressure blast: pushes robots back, carries Funke,
//   and drives burning ground forward as a wave; hotter = further. Fireproof: flames don't hurt him and heat the burner.
//   Roll: two charges that refill by themselves; from a sprint he slides instead.
//   Ultimate: a flamethrower for 8 s (player's ruling: "die Ulti ist ein Flammenwerfer").
export const FUNKE = {
  voll: 100, glut: 50, jeTreffer: 3.5, jeVolltreffer: 7, kuehlNach: 1.5, kuehl: 9,
  weiss: { dauer: 6, danach: 50 },
  granate: { abklingen: 6, radius: 4, dauer: 5, schaden: 20, wurf: 17 },
  druck: { abklingen: 7, reichweite: 9, jeHitzeWeit: 0.05, kegel: 0.45, schaden: 12, stoss: 13, selbst: 12, betaeube: 0.7, jeHitze: 0.006, welle: 8 },
  feuerfest: 12,
  rolle: { ladungen: 2, laden: 4 },
  rutschen: { dauer: 0.7, tempo: 13 },
  werfer: { dauer: 8, reichweite: 12, kegel: 0.55, dps: 110, brand: 4, feld: 2.6 },
  brand: { dps: 10, ruestung: 60 },
  superJeVolltreffer: 2.2, superJeBuerger: 10,
};

export class Brenner {
  constructor() { this.neu(); }
  neu() { this.hitze = 0; this.ruhe = 9; this.weissUhr = 0; this.druckUhr = 0; this.granatUhr = 0; this.werferUhr = 0; this.ladungen = FUNKE.rolle.ladungen; this.ladeUhr = 0; }
  get weiss() { return this.weissUhr > 0; }
  get durchschlag() { return this.weiss; }
  get glut() { return this.weiss || this.hitze >= FUNKE.glut; }
  get flammenwerfer() { return this.werferUhr > 0; }
  // a rifle hit (voll = head or core)
  treffer(voll) { if (this.weiss) return; this.hitze = Math.min(FUNKE.voll, this.hitze + (voll ? FUNKE.jeVolltreffer : FUNKE.jeTreffer)); this.ruhe = 0; }
  // imFeuer: Funke stands in flames. Returns events: { typ: 'weiss' } at full heat, { typ: 'weissEnde' }.
  schritt(dt, imFeuer = false) {
    const aus = [];
    this.ruhe += dt;
    this.druckUhr = Math.max(0, this.druckUhr - dt); this.granatUhr = Math.max(0, this.granatUhr - dt); this.werferUhr = Math.max(0, this.werferUhr - dt);
    if (this.ladungen < FUNKE.rolle.ladungen) { this.ladeUhr += dt; if (this.ladeUhr >= FUNKE.rolle.laden) { this.ladungen++; this.ladeUhr = 0; } } else this.ladeUhr = 0;
    if (this.weissUhr > 0) {
      this.weissUhr -= dt;
      if (this.weissUhr <= 0) { this.weissUhr = 0; this.hitze = FUNKE.weiss.danach; this.ruhe = 0; aus.push({ typ: 'weissEnde' }); }
      return aus;
    }
    if (imFeuer) { this.hitze = Math.min(FUNKE.voll, this.hitze + FUNKE.feuerfest * dt); this.ruhe = 0; }
    if (this.hitze >= FUNKE.voll) { this.weissUhr = FUNKE.weiss.dauer; aus.push({ typ: 'weiss' }); return aus; }
    if (this.ruhe > FUNKE.kuehlNach) this.hitze = Math.max(0, this.hitze - FUNKE.kuehl * dt);
    return aus;
  }
  // RMB: { radius, dauer, schaden, wurf } or null while cooling down
  granate() {
    if (this.granatUhr > 0) return null;
    this.granatUhr = FUNKE.granate.abklingen;
    const G = FUNKE.granate;
    return { radius: G.radius, dauer: G.dauer, schaden: G.schaden, wurf: G.wurf };
  }
  // E: { staerke, reichweite, ... } or null
  druckstoss() {
    const D = FUNKE.druck;
    if (this.druckUhr > 0) return null;
    const f = 1 + this.hitze * D.jeHitze;
    this.druckUhr = D.abklingen;
    return { staerke: f, schaden: D.schaden * f, stoss: D.stoss * f, selbst: D.selbst * Math.min(1.3, f), reichweite: D.reichweite + this.hitze * D.jeHitzeWeit, kegel: D.kegel, betaeube: D.betaeube, welle: D.welle * f };
  }
  // roll: uses a charge, false when none is left
  rolle() { if (this.ladungen <= 0) return false; this.ladungen--; return true; }
  ulti() { this.werferUhr = FUNKE.werfer.dauer; }
}
