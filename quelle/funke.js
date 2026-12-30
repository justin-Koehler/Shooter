// Funke, überarbeitet (Justin, 30. Dezember: statt Ricochet; Werte und Regeln nach Report.md, Abschnitt 3, wo sie passen)
//   Links        Sturmgewehr: 36 Schuss, 10 je Sekunde. Jeder Treffer heizt es auf: bis +60 % Schaden.
//   Rechts       Zielen: enge Streuung, leichte Vergrößerung. Zeigt, wohin der Schuss abprallt.
//   Abpraller    ein Glutschuss prallt einmal ab: von Stahl mit 75 %, von Beton mit 50 % Schaden. Glas und dünnes Holz durchschlägt er.
//   R            Nachladen. Ist das Gewehr heiß, reißt der Druck das Magazin heraus: alle Hitze als Feuerstoß nach vorn.
//                Die Entscheidung: heiß bleiben und mehr Schaden machen, oder alles auf einmal ablassen.
//   Shift        Powerslide, zwei Ladungen. Mit heißem Gewehr bleibt eine Feuerspur liegen. Rennen geht von selbst.
//   E            Druckflasche: werfen, dann anschießen. Vor den eigenen Füßen trägt die Explosion Funke hoch (feuerfest).
//   2 / Mausrad  Feuerwehraxt mit drei Schlagrichtungen (axt.js); sie nimmt die Hitze des Gewehrs in die Klinge.
//   V            Halligan: reißt Rüstung ab, schlägt der Flasche das Ventil ab
//   Q            White Heat: sechs Glutzellen am Gewehr. Eine je 400 direktem Schaden (Gewehr, Axt) oder für ein Kunststück.
//                Alle sechs voll: 8 Sekunden ohne Munition. Links Dauerfeuer, anderthalbmal so schnell, drei Abpraller ohne Verlust,
//                rechts der Flammenstrahl. Funke ist schneller. Währenddessen lädt nichts.
export const FUNKE = {
  gewehr: { schaden: 14, takt: 0.1, magazin: 36, ladezeit: 1.4, ladezeitHeiss: 0.9, prall: { max: 1, f: 1, weit: 60 }, visier: { streu: 0.3, fov: -16, tempo: 0.72, blick: 0.72 } },
  ueberhitzen: { jeStufe: 0.06, stufen: 10, jeTreffer: 0.14, kuehlNach: 2.5, kuehl: 1 },   // voll nach gut 70 Treffern = zwei Magazine
  weissglut: { dauer: 8, fallAuf: 3, reichweite: 12, kegel: 0.5, dps: 320, brand: 3, feuerrate: 1.5, abpraller: 3, tempo: 1.15 },
  zellen: { anzahl: 6, jeSchaden: 400, pause: 6 },   // pause: dasselbe Kunststück zählt erst nach so vielen Sekunden wieder
  rutschen: { tempo: 14, max: 15, rempeln: { schaden: 15, stoss: 7, weit: 1.2 }, dauer: 0.45, ladungen: 2, laden: 4, treffer: 3, spur: { abstand: 1.1, r: 0.9, dauer: 2, dps: 25 } },
  ablassen: { ab: 2.5, basis: 300, jeStufe: 180, max: 1200, abklingen: 1, reichweite: 11, kegel: 0.6, stoss: 12, rest: 0 },   // rest: heat levels that stay after venting (Infinity card)
  flasche: {
    reserve: 0,   // spare tanks on top of the first (Infinity card)
    abklingen: 8, wurf: 30, hoch: 5, schwere: 14, r: 0.55, liegt: 40,
    knall: { radius: [4.5, 12], schaden: [240, 850], stoss: [8, 18] },   // Nutzer 10 Dec: mehr Schaden
    rakete: { tempo: 36, weite: 55, schaden: 160, breite: 1.7 },
    sprung: { radius: 4.5, hoch: 11.5, weg: 6 },
  },
  halligan: { schaden: 40, reichweite: 2.8, kegel: 0.7, abklingen: 0.8, reisst: 150 },   // balance 10 Dec: tears off up to 150 armour a blow (a Breaker needs three)
  panzer: 50,
  brand: { dps: 10, ruestung: 60 },
};

// Blast of the pressure tank: stufen 0..10 (the rifle's heat when it goes off); voll = a Breaker tore it open (full force).
export function flaschenKnall(stufen, voll = false) {
  const K = FUNKE.flasche.knall, f = voll ? 1 : Math.max(0, Math.min(1, stufen / FUNKE.ueberhitzen.stufen));
  const l = ([a, b]) => a + (b - a) * f;
  return { radius: l(K.radius), schaden: Math.round(l(K.schaden)), stoss: l(K.stoss), f };
}

// Kunststücke, die eine Glutzelle füllen (jedes mit eigener Sperrzeit)
export const TATEN = { abpraller: 'RICOCHET', rutschen: 'SLIDE FIRE', flasche: 'DOUBLE BLAST', ablassen: 'BACKDRAFT', finisher: 'FINISHER', praezision: 'PRECISION' };

export class Brenner {
  constructor() { this.neu(); }
  neu() {
    this.weissUhr = 0; this.stufen = 0; this.ruhe = 9; this.ablassUhr = 0; this.flaschenUhr = 0; this.halliganUhr = 0;
    this.zellen = 0; this.rest = 0; this.tatUhr = {}; this.ladungen = FUNKE.rutschen.ladungen; this.rutschUhr = 0; this.rutschTreffer = 0;
    this.reserveWeg = 0; this.reserveUhr = 0;   // used spare tanks (Infinity card)
  }
  // Niederschlag: die Zellen bleiben, alles Laufende endet
  gefallen() { if (this.weiss) this._ende(); this.stufen = 0; this.ruhe = 9; this.ladungen = FUNKE.rutschen.ladungen; this.rutschUhr = 0; }
  get weiss() { return this.weissUhr > 0; }
  // whole ember levels 0..10
  get stufe() { return Math.floor(this.stufen + 1e-9); }
  // damage factor of the rifle: 1.0 .. 1.6
  get faktor() { return 1 + this.stufe * FUNKE.ueberhitzen.jeStufe; }
  // 0..100 for the glow of the rifle and the HUD
  get hitze() { return this.stufen / FUNKE.ueberhitzen.stufen * 100; }
  // white heat: right click is the flamethrower, left click fires without ammunition
  get flammenwerfer() { return this.weiss; }
  // a rifle hit on a robot heats the rifle
  treffer() { const U = FUNKE.ueberhitzen; this.stufen = Math.min(U.stufen, this.stufen + U.jeTreffer); this.ruhe = 0; }
  get ueberhitzt() { return this.stufen >= FUNKE.ablassen.ab - 1e-6; }

  // --- Glutzellen (Ulti). Zustand: sammeln → bereit → aktiv (weiss) → sammeln
  get bereit() { return !this.weiss && this.zellen >= FUNKE.zellen.anzahl; }
  // Stand für Gewehr und Anzeige: 0..6, mit Nachkommastelle; im White Heat laufen die Zellen leer
  get zellenStand() { const Z = FUNKE.zellen; return this.weiss ? this.weissUhr / FUNKE.weissglut.dauer * Z.anzahl : Math.min(Z.anzahl, this.zellen + this.rest / Z.jeSchaden); }
  // wirklich angerichteter direkter Schaden (Gewehr, Axt); liefert die Zahl neuer Zellen
  schaden(w) {
    const Z = FUNKE.zellen;
    if (this.weiss || this.zellen >= Z.anzahl || !(w > 0)) return 0;
    this.rest += w; let n = 0;
    while (this.rest >= Z.jeSchaden && this.zellen < Z.anzahl) { this.rest -= Z.jeSchaden; this.zellen++; n++; }
    if (this.zellen >= Z.anzahl) this.rest = 0;
    return n;
  }
  // ein Kunststück (TATEN): höchstens eine Zelle, dieselbe Art erst nach der Sperrzeit wieder
  tat(art) {
    const Z = FUNKE.zellen;
    if (this.weiss || this.zellen >= Z.anzahl || this.tatUhr[art] > 0) return false;
    this.tatUhr[art] = Z.pause; this.zellen++; if (this.zellen >= Z.anzahl) this.rest = 0;
    return true;
  }
  zuende() {
    if (!this.bereit) return false;
    this.weissUhr = FUNKE.weissglut.dauer; this.zellen = 0; this.rest = 0; this.stufen = FUNKE.ueberhitzen.stufen;
    return true;
  }
  _ende() { this.weissUhr = 0; this.stufen = FUNKE.weissglut.fallAuf; this.ruhe = 0; }

  // --- Powerslide
  rutsche() {
    if (this.ladungen <= 0) return null;
    const R = FUNKE.rutschen;
    if (this.ladungen === R.ladungen) this.rutschUhr = R.laden;
    this.ladungen--; this.rutschTreffer = 0;
    return R;
  }
  // Treffer im Slide: true beim dritten
  trefferImSlide() { return ++this.rutschTreffer === FUNKE.rutschen.treffer; }

  // imFeuer: Funke stands in burning ground – the rifle keeps its heat. Liefert 'ende', wenn der White Heat gerade ausläuft
  schritt(dt, imFeuer = false) {
    const U = FUNKE.ueberhitzen, R = FUNKE.rutschen;
    this.ablassUhr = Math.max(0, this.ablassUhr - dt); this.flaschenUhr = Math.max(0, this.flaschenUhr - dt);
    this.halliganUhr = Math.max(0, this.halliganUhr - dt);
    // a used spare tank refills after the first one is back
    if (this.reserveWeg > 0 && this.flaschenUhr <= 0 && (this.reserveUhr -= dt) <= 0) { this.reserveWeg--; this.reserveUhr = FUNKE.flasche.abklingen; }
    for (const k in this.tatUhr) this.tatUhr[k] = Math.max(0, this.tatUhr[k] - dt);
    if (this.ladungen < R.ladungen && (this.rutschUhr -= dt) <= 0) { this.ladungen++; this.rutschUhr += R.laden; }
    if (this.weiss) {
      this.weissUhr -= dt; this.ruhe = 0;
      if (this.weissUhr <= 0) { this._ende(); return 'ende'; }
      return null;
    }
    if (imFeuer) { this.ruhe = 0; return null; }
    this.ruhe += dt;
    if (this.ruhe > U.kuehlNach) this.stufen = Math.max(0, this.stufen - U.kuehl * dt);
    return null;
  }
  // R mit heißem Gewehr: { schaden, reichweite, kegel, stoss, stufe } or null. Empties the ember.
  ablassen() {
    const A = FUNKE.ablassen;
    if (this.ablassUhr > 0 || !this.ueberhitzt || this.weiss) return null;
    this.ablassUhr = A.abklingen;
    const stufe = this.stufe, heiss = this.stufen;
    this.stufen = Math.min(heiss, A.rest); this.ruhe = A.rest ? 0 : 9;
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

// the state of the heat ring at the crosshair: weiss (flamethrower), bereit (overheated: R vents), kalt (just vented),
// glut (glowing, not yet half), '' (cold)
export function hitzeZustand(b) {
  if (b.weiss) return 'weiss';
  if (b.ueberhitzt) return 'bereit';   // not 'voll': that is a global full-screen class in index.html
  if (b.ablassUhr > 0) return 'kalt';
  return b.stufe >= 2 ? 'glut' : '';
}

// Druckwelle der eigenen Flasche: hebt Funke hoch, ohne ihn zu verletzen. held/knall: { x, y, z } → { vx, vy, vz } oder null
export function flaschenSprung(held, knall) {
  const S = FUNKE.flasche.sprung, dx = held.x - knall.x, dz = held.z - knall.z, d = Math.hypot(dx, held.y - knall.y, dz);
  if (d >= S.radius) return null;
  const f = 1 - 0.45 * d / S.radius, l = Math.hypot(dx, dz) || 1;
  return { vx: dx / l * S.weg * f, vy: S.hoch * f, vz: dz / l * S.weg * f };
}
