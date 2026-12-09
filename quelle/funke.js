// Funke after the player's table (9 December):
//   LMB Fire rounds: 14 damage, 8 shots a second, magazine 24.
//   Passive Overheat: every hit makes the rifle glow more (a third of an ember level), +5 % damage per level, at most +50 %.
//     About 30 hits to overheat. 2.5 s without a hit and it cools, slowly (one level a second).
//   RMB Vent pressure: only when the rifle is overheated (upper half of the heat bar): all the ember in one burst of fire,
//     80 damage at half heat up to 400 at full heat, then the rifle is cold.
//   E Pressure tank (Justin, 9 December): Funke throws a compressed-air cylinder from his breathing set – far. It lies there,
//     harmless, until something hits it. A rifle round blows it up – the hotter the rifle glows in that moment, the bigger the
//     blast (3.5 m and 110 damage cold, up to 11 m and 450 damage white-hot). A Halligan blow rips the valve off and it shoots
//     like a rocket through the robots' line (160 to each robot it passes), then blows up where it hits. Left lying, a Breaker
//     tears it open like any cover – and blows itself up at full force. Every 8 s, one tank at a time.
//   V Melee (every hero has one; Funke's is the Halligan tool): a blow that rips off armour, 40 damage. Not an ability.
//   Space: jump, pulls himself up on ledges.
//   Passive Heatproof: his own fire and his own tank's blast do not hurt him; in burning ground the rifle does not cool down.
//   Q Flamethrower: flames from the rifle's openings, no burning ring on the ground. 8 s, 12 m, 320 damage a second, no push.
//     Charges extremely slowly on its own (Justin, 9 December: it must feel special): 0.2 % a second, full after 500 s
//     (over 8 minutes). Every robot Funke's side brings down adds to it – a Walker 2.5 %, a Breaker 10 %. Roughly once a mission.
//   25 armour on top of his health (shown yellow); armour halves the damage.
export const FUNKE = {
  gewehr: { schaden: 14, takt: 1 / 8, magazin: 24 },
  ueberhitzen: { jeStufe: 0.05, stufen: 10, jeTreffer: 0.26, kuehlNach: 2.5, kuehl: 1, sperrBis: 4, sperrKuehl: 2.2 },   // Justin 9 Dec: a bit slower; at 100 % the rifle locks until it is down to 40 % (or RMB vents it)
  ablassen: { ab: 5, basis: 80, jeStufe: 64, max: 400, abklingen: 1, reichweite: 9, kegel: 0.5, stoss: 7 },
  flasche: {
    abklingen: 8, wurf: 30, hoch: 5, schwere: 14, r: 0.55, liegt: 40,
    knall: { radius: [3.5, 11], schaden: [110, 450], stoss: [6, 16] },
    rakete: { tempo: 36, weite: 55, schaden: 160, breite: 1.7 },
  },
  halligan: { schaden: 40, reichweite: 2.8, kegel: 0.7, abklingen: 0.8 },
  werfer: { dauer: 8, reichweite: 12, kegel: 0.5, dps: 520, brand: 3 },
  panzer: 25,
  brand: { dps: 10, ruestung: 60 },
  ulti: { jeSekunde: 0.1, abschuss: { laeufer: 1.5, spaeher: 1.2, brecher: 6, krabbler: 0.25, koloss: 20 }, sonst: 1.5 },   // player (9 Dec): harder to get, hits harder
};

// Blast of the pressure tank: stufen 0..10 (the rifle's heat when it goes off); voll = a Breaker tore it open (full force).
export function flaschenKnall(stufen, voll = false) {
  const K = FUNKE.flasche.knall, f = voll ? 1 : Math.max(0, Math.min(1, stufen / FUNKE.ueberhitzen.stufen));
  const l = ([a, b]) => a + (b - a) * f;
  return { radius: l(K.radius), schaden: Math.round(l(K.schaden)), stoss: l(K.stoss), f };
}

// Flamethrower charge (0..100) for a robot that fell
export const ultiFuerAbschuss = (art) => FUNKE.ulti.abschuss[art] ?? FUNKE.ulti.sonst;

export class Brenner {
  constructor() { this.neu(); }
  neu() { this.gesperrt = false; this.stufen = 0; this.ruhe = 9; this.ablassUhr = 0; this.flaschenUhr = 0; this.halliganUhr = 0; this.werferUhr = 0; }
  // whole ember levels 0..10
  get stufe() { return Math.floor(this.stufen + 1e-9); }
  // damage factor of the rifle: 1.0 .. 1.5
  get faktor() { return 1 + this.stufe * FUNKE.ueberhitzen.jeStufe; }
  // 0..100 for the glow of the rifle and the HUD
  get hitze() { return this.stufen / FUNKE.ueberhitzen.stufen * 100; }
  get flammenwerfer() { return this.werferUhr > 0; }
  // a rifle hit on a robot
  treffer() { const U = FUNKE.ueberhitzen; this.stufen = Math.min(U.stufen, this.stufen + U.jeTreffer); this.ruhe = 0; if (this.stufen >= U.stufen - 1e-6) this.gesperrt = true; }
  // fully overheated: the rifle won't fire until it has cooled down (it cools at once and faster) – or RMB vents it
  // overheated: the only time RMB works
  get ueberhitzt() { return this.stufen >= FUNKE.ablassen.ab - 1e-6; }
  // imFeuer: Funke stands in his own grenade's flames – the rifle keeps its heat
  schritt(dt, imFeuer = false) {
    const U = FUNKE.ueberhitzen;
    this.ablassUhr = Math.max(0, this.ablassUhr - dt); this.flaschenUhr = Math.max(0, this.flaschenUhr - dt);
    this.halliganUhr = Math.max(0, this.halliganUhr - dt); this.werferUhr = Math.max(0, this.werferUhr - dt);
    if (this.gesperrt) { this.stufen = Math.max(0, this.stufen - U.sperrKuehl * dt); if (this.stufen <= U.sperrBis) this.gesperrt = false; return; }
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
    this.stufen = 0; this.ruhe = 9; this.gesperrt = false;
    return { schaden: Math.min(A.max, A.basis + A.jeStufe * Math.max(0, heiss - A.ab)), reichweite: A.reichweite, kegel: A.kegel, stoss: A.stoss, stufe };
  }
  // E: throw a pressure tank – { wurf, hoch, schwere } or null while it reloads
  flasche() {
    if (this.flaschenUhr > 0) return null;
    const F = FUNKE.flasche;
    this.flaschenUhr = F.abklingen;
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
  ulti() { this.werferUhr = FUNKE.werfer.dauer; }
}
