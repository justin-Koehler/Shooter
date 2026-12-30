// Funke after the player's table (9 December):
//   LMB Fire rounds: 14 damage, 8 shots a second, magazine 24.
//   Passive Overheat: every hit makes the rifle glow more (a fifth of an ember level), +6 % damage per level, at most +60 %
//     (player 10 Dec: "the hotter, the more damage" – the damage numbers turn orange, then yellow, and the HUD shows the bonus).
//     About 48 hits in a row (two magazines) to white heat. 2.5 s without a hit and it cools, slowly (one level a second).
//   RMB Vent pressure: only when the rifle is overheated (upper half of the heat bar): all the ember in one burst of fire,
//     300 damage at half heat up to 1200 at full heat (Nutzer 10 Dec: far above the flamethrower's 320 a second, but once),
//     then the rifle is cold.
//   E Pressure tank (Justin, 9 December): Funke throws a compressed-air cylinder from his breathing set – far. It lies there,
//     harmless, until something hits it. A rifle round blows it up – the hotter the rifle glows in that moment, the bigger the
//     blast (3.5 m and 110 damage cold, up to 11 m and 450 damage white-hot). A Halligan blow rips the valve off and it shoots
//     like a rocket through the robots' line (160 to each robot it passes), then blows up where it hits. Left lying, a Breaker
//     tears it open like any cover – and blows itself up at full force. Every 8 s, one tank at a time.
//   V Melee (every hero has one; Funke's is the Halligan tool): a blow that rips off armour, 40 damage. Not an ability.
//   Space: jump, pulls himself up on ledges.
//   Passive Heatproof: his own fire and his own tank's blast do not hurt him; in burning ground the rifle does not cool down.
//   White heat (Justin, 9 December – replaces the Q ultimate): the top of the overheat. At full ember the rifle bursts into
//     flame from its openings by itself, and every shot is a jet of fire (12 m, 320 damage a second, no ammunition).
//     It stays white as long as the flame keeps hitting; one second without a hit and it falls back to hot (60 %).
//     One system, one display: the big moment comes from playing well, not from waiting for a bar. No lock any more.
//   25 armour on top of his health (shown yellow); armour halves the damage.
export const FUNKE = {
  gewehr: { schaden: 14, takt: 1 / 8, magazin: 24 },
  ueberhitzen: { jeStufe: 0.06, stufen: 10, jeTreffer: 0.2, kuehlNach: 2.5, kuehl: 1 },   // 11 Dec: faster but not too fast – white heat after ~50 hits (about two magazines), vent ready after ~13   // Justin 10 Dec: heats ~40 % slower   // Justin 9 Dec: white heat must take a while – 48 hits in a row
  weissglut: { halt: 1, fallAuf: 6, reichweite: 12, kegel: 0.5, dps: 320, brand: 3 },
  ablassen: { ab: 2.5, basis: 300, jeStufe: 180, max: 1200, abklingen: 1, reichweite: 11, kegel: 0.6, stoss: 12, rest: 0 },   // rest: heat levels that stay after venting (Infinity card)
  flasche: {
    reserve: 0,   // spare tanks on top of the first (Infinity card)
    abklingen: 8, wurf: 30, hoch: 5, schwere: 14, r: 0.55, liegt: 40,
    knall: { radius: [4.5, 12], schaden: [240, 850], stoss: [8, 18] },   // Nutzer 10 Dec: mehr Schaden
    rakete: { tempo: 36, weite: 55, schaden: 160, breite: 1.7 },
  },
  halligan: { schaden: 40, reichweite: 2.8, kegel: 0.7, abklingen: 0.8, reisst: 150 },   // balance 10 Dec: tears off up to 150 armour a blow (a Breaker needs three)
  panzer: 25,
  brand: { dps: 10, ruestung: 60 },
};

// Blast of the pressure tank: stufen 0..10 (the rifle's heat when it goes off); voll = a Breaker tore it open (full force).
export function flaschenKnall(stufen, voll = false) {
  const K = FUNKE.flasche.knall, f = voll ? 1 : Math.max(0, Math.min(1, stufen / FUNKE.ueberhitzen.stufen));
  const l = ([a, b]) => a + (b - a) * f;
  return { radius: l(K.radius), schaden: Math.round(l(K.schaden)), stoss: l(K.stoss), f };
}

export class Brenner {
  constructor() { this.neu(); }
  neu() { this.weiss = false; this.fehl = 0; this.stufen = 0; this.ruhe = 9; this.ablassUhr = 0; this.flaschenUhr = 0; this.halliganUhr = 0; this.reserveWeg = 0; this.reserveUhr = 0; }
  // whole ember levels 0..10
  get stufe() { return Math.floor(this.stufen + 1e-9); }
  // damage factor of the rifle: 1.0 .. 1.5
  get faktor() { return 1 + this.stufe * FUNKE.ueberhitzen.jeStufe; }
  // 0..100 for the glow of the rifle and the HUD
  get hitze() { return this.stufen / FUNKE.ueberhitzen.stufen * 100; }
  // white heat: the rifle is the flamethrower
  get flammenwerfer() { return this.weiss; }
  // a rifle hit on a robot; at full ember the rifle goes white
  treffer() { const U = FUNKE.ueberhitzen; this.stufen = Math.min(U.stufen, this.stufen + U.jeTreffer); this.ruhe = 0; if (this.stufen >= U.stufen - 1e-6 && !this.weiss) { this.weiss = true; this.fehl = 0; } }
  // n whole heat levels at once (Infinity card)
  waerme(n) { const U = FUNKE.ueberhitzen; this.stufen = Math.min(U.stufen, this.stufen + Math.max(0, n - U.jeTreffer)); this.treffer(); }
  // the jet of fire touched a robot: white heat holds
  flammeTrifft() { if (this.weiss) { this.fehl = 0; this.ruhe = 0; } }
  // overheated (upper half): the only time RMB works
  get ueberhitzt() { return this.stufen >= FUNKE.ablassen.ab - 1e-6; }
  // imFeuer: Funke stands in burning ground – the rifle keeps its heat (but white heat needs hits)
  schritt(dt, imFeuer = false) {
    const U = FUNKE.ueberhitzen, W = FUNKE.weissglut;
    this.ablassUhr = Math.max(0, this.ablassUhr - dt); this.flaschenUhr = Math.max(0, this.flaschenUhr - dt);
    this.halliganUhr = Math.max(0, this.halliganUhr - dt);
    // a used spare tank refills after the first one is back
    if (this.reserveWeg > 0 && this.flaschenUhr <= 0 && (this.reserveUhr -= dt) <= 0) { this.reserveWeg--; this.reserveUhr = FUNKE.flasche.abklingen; }
    if (this.weiss) {
      this.fehl += dt; this.ruhe = 0;
      if (this.fehl > W.halt) { this.weiss = false; this.stufen = W.fallAuf; }
      return;
    }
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
    this.stufen = Math.min(heiss, A.rest); this.ruhe = A.rest ? 0 : 9; this.weiss = false;
    return { schaden: Math.min(A.max, A.basis + A.jeStufe * Math.max(0, heiss - A.ab)), reichweite: A.reichweite, kegel: A.kegel, stoss: A.stoss, stufe };
  }
  // E: throw a pressure tank – { wurf, hoch, schwere } or null while it reloads
  flasche() {
    const F = FUNKE.flasche;
    if (this.flaschenUhr > 0) {
      if (this.reserveWeg >= F.reserve) return null;
      this.reserveWeg++; this.reserveUhr = F.abklingen;
    } else this.flaschenUhr = F.abklingen;
    return { wurf: F.wurf, hoch: F.hoch, schwere: F.schwere };
  }
  // the blast of a tank at the rifle's present heat
  knall() { return flaschenKnall(this.stufen); }
  // V: { schaden, reichweite, kegel } or null
  halligan() {
    const H = FUNKE.halligan;
    if (this.halliganUhr > 0) return null;
    this.halliganUhr = H.abklingen;
    return { schaden: H.schaden, reichweite: H.reichweite, kegel: H.kegel };
  }
}

// the state of the heat ring at the crosshair: weiss (flamethrower), bereit (overheated: right click vents), kalt (just vented),
// glut (glowing, not yet half), '' (cold)
export function hitzeZustand(b) {
  if (b.weiss) return 'weiss';
  if (b.ueberhitzt) return 'bereit';   // not 'voll': that is a global full-screen class in index.html
  if (b.ablassUhr > 0) return 'kalt';
  return b.stufe >= 2 ? 'glut' : '';
}
