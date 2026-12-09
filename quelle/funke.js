// Funke after the player's table (9 December):
//   LMB Fire rounds: 14 damage, 8 shots a second, magazine 24.
//   Passive Overheat: every hit makes the rifle glow more (a third of an ember level), +5 % damage per level, at most +50 %.
//     About 30 hits to overheat. 2.5 s without a hit and it cools, slowly (one level a second).
//   RMB Vent pressure: only when the rifle is overheated (upper half of the heat bar): all the ember in one burst of fire,
//     80 damage at half heat up to 400 at full heat, then the rifle is cold.
//   E Fire grenade: sets a 4 m patch alight for 6 s, 25 damage a second. Every 10 s.
//   V Melee (every hero has one; Funke's is the Halligan tool): a blow that rips off armour, 40 damage. Not an ability.
//   Space: jump, pulls himself up on ledges.
//   Passive Heatproof: his own fire does not hurt him; in the flames of his grenade the rifle does not cool down.
//   Q Flamethrower: flames from the rifle's openings, no burning ring on the ground. 8 s, 12 m, 320 damage a second, no push.
//   25 armour on top of his health (shown yellow); armour halves the damage.
export const FUNKE = {
  gewehr: { schaden: 14, takt: 1 / 8, magazin: 24 },
  ueberhitzen: { jeStufe: 0.05, stufen: 10, jeTreffer: 0.34, kuehlNach: 2.5, kuehl: 1 },
  ablassen: { ab: 5, basis: 80, jeStufe: 64, max: 400, abklingen: 1, reichweite: 9, kegel: 0.5, stoss: 7 },
  granate: { abklingen: 10, radius: 2, dauer: 6, schaden: 25, wurf: 17 },
  halligan: { schaden: 40, reichweite: 2.8, kegel: 0.7, abklingen: 0.8 },
  werfer: { dauer: 8, reichweite: 12, kegel: 0.5, dps: 320, brand: 3 },
  panzer: 25,
  brand: { dps: 10, ruestung: 60 },
  superJeVolltreffer: 0.6, superJeBuerger: 10,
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
  treffer() { const U = FUNKE.ueberhitzen; this.stufen = Math.min(U.stufen, this.stufen + U.jeTreffer); this.ruhe = 0; }
  // overheated: the only time RMB works
  get ueberhitzt() { return this.stufen >= FUNKE.ablassen.ab - 1e-6; }
  // imFeuer: Funke stands in his own grenade's flames – the rifle keeps its heat
  schritt(dt, imFeuer = false) {
    const U = FUNKE.ueberhitzen;
    this.ablassUhr = Math.max(0, this.ablassUhr - dt); this.granatUhr = Math.max(0, this.granatUhr - dt);
    this.halliganUhr = Math.max(0, this.halliganUhr - dt); this.werferUhr = Math.max(0, this.werferUhr - dt);
    if (imFeuer) { this.ruhe = 0; return; }
    this.ruhe += dt;
    if (this.ruhe > U.kuehlNach) this.stufen = Math.max(0, this.stufen - U.kuehl * dt);
  }
  // RMB: { schaden, reichweite, kegel, stoss, stufe } or null unless overheated. Empties the ember.
  ablassen() {
    const A = FUNKE.ablassen;
    if (this.ablassUhr > 0 || !this.ueberhitzt) return null;
    this.ablassUhr = A.abklingen;
    const stufe = this.stufe, heiss = this.stufen;
    this.stufen = 0; this.ruhe = 9;
    return { schaden: Math.min(A.max, A.basis + A.jeStufe * Math.max(0, heiss - A.ab)), reichweite: A.reichweite, kegel: A.kegel, stoss: A.stoss, stufe };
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
