// Funke after the player's table (9 December):
//   LMB Fire rounds: 14 damage, 8 shots a second, magazine 24.
//   Passive Overheat: every hit in a row makes the rifle glow more: +5 % damage per hit (one ember level), at most +50 %.
//     One second without a hit and it cools down.
//   RMB Vent pressure: all the ember in one burst of fire, 20 + 8 per ember level (max 100), then the rifle is cold. Every 6 s.
//   E Fire grenade: sets a 4 m patch alight for 6 s, 25 damage a second. Every 10 s.
//   V Halligan tool: a blow that rips off armour, 40 damage.
//   Space: jump, pulls himself up on ledges.
//   Passive Heatproof: his own fire does not hurt him; in the flames of his grenade the rifle does not cool down.
//   Q Flamethrower: flames from the rifle's openings, no burning ring on the ground. 8 s, 12 m, 90 damage a second.
//   25 armour on top of his health (shown yellow); armour halves the damage.
export const FUNKE = {
  gewehr: { schaden: 14, takt: 1 / 8, magazin: 24 },
  ueberhitzen: { jeStufe: 0.05, stufen: 10, kuehlNach: 1, kuehl: 6 },
  ablassen: { basis: 20, jeStufe: 8, max: 100, abklingen: 6, reichweite: 9, kegel: 0.5, stoss: 7 },
  granate: { abklingen: 10, radius: 2, dauer: 6, schaden: 25, wurf: 17 },
  halligan: { schaden: 40, reichweite: 2.8, kegel: 0.7, abklingen: 0.8 },
  werfer: { dauer: 8, reichweite: 12, kegel: 0.5, dps: 90, brand: 3 },
  panzer: 25,
  brand: { dps: 10, ruestung: 60 },
  superJeVolltreffer: 2.2, superJeBuerger: 10,
};

export class Brenner {
  constructor() { this.neu(); }
  neu() { this.stufen = 0; this.ruhe = 9; this.ablassUhr = 0; this.granatUhr = 0; this.halliganUhr = 0; this.werferUhr = 0; }
  // whole ember levels 0..10
  get stufe() { return Math.floor(this.stufen + 1e-9); }
  // damage factor of the rifle: 1.0 .. 1.5
  get faktor() { return 1 + this.stufe * FUNKE.ueberhitzen.jeStufe; }
  // 0..100 for the glow of the rifle and the HUD
  get hitze() { return this.stufen / FUNKE.ueberhitzen.stufen * 100; }
  get flammenwerfer() { return this.werferUhr > 0; }
  // a rifle hit on a robot
  treffer() { this.stufen = Math.min(FUNKE.ueberhitzen.stufen, this.stufe + 1); this.ruhe = 0; }
  // imFeuer: Funke stands in his own grenade's flames – the rifle keeps its heat
  schritt(dt, imFeuer = false) {
    const U = FUNKE.ueberhitzen;
    this.ablassUhr = Math.max(0, this.ablassUhr - dt); this.granatUhr = Math.max(0, this.granatUhr - dt);
    this.halliganUhr = Math.max(0, this.halliganUhr - dt); this.werferUhr = Math.max(0, this.werferUhr - dt);
    if (imFeuer) { this.ruhe = 0; return; }
    this.ruhe += dt;
    if (this.ruhe > U.kuehlNach) this.stufen = Math.max(0, this.stufen - U.kuehl * dt);
  }
  // RMB: { schaden, reichweite, kegel, stoss, stufe } or null while cooling down. Empties the ember.
  ablassen() {
    const A = FUNKE.ablassen;
    if (this.ablassUhr > 0) return null;
    this.ablassUhr = A.abklingen;
    const stufe = this.stufe;
    this.stufen = 0; this.ruhe = 9;
    return { schaden: Math.min(A.max, A.basis + A.jeStufe * stufe), reichweite: A.reichweite, kegel: A.kegel, stoss: A.stoss, stufe };
  }
  // E: { radius, dauer, schaden, wurf } or null
  granate() {
    if (this.granatUhr > 0) return null;
    const G = FUNKE.granate;
    this.granatUhr = G.abklingen;
    return { radius: G.radius, dauer: G.dauer, schaden: G.schaden, wurf: G.wurf };
  }
  // V: { schaden, reichweite, kegel } or null
  halligan() {
    const H = FUNKE.halligan;
    if (this.halliganUhr > 0) return null;
    this.halliganUhr = H.abklingen;
    return { schaden: H.schaden, reichweite: H.reichweite, kegel: H.kegel };
  }
  ulti() { this.werferUhr = FUNKE.werfer.dauer; }
}
