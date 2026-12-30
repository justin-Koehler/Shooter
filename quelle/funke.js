// Funke, überarbeitet (Justin, 30. Dezember: statt Ricochet; Werte und Regeln nach Report.md, Abschnitt 3, wo sie passen)
//   Links        Sturmgewehr: 36 Schuss, 10 je Sekunde. Jeder Schuss heizt es auf (Justins Funke-Text, 30. Dezember): bis +30 % Schaden.
//   Hitze        ab 25 % glüht die Axt, ab 50 % schlägt sie härter, ab 75 % schickt sie eine Feuerwelle los. Bei 100 % sperrt das Gewehr:
//                R oder die Axt nehmen die Hitze, sonst öffnet es sich nach einem Moment selbst. Von selbst nachladen kühlt still ab,
//                wer nur schießt und nachlädt, stößt also nie an die Grenze.
//   Rechts       Zielen: enge Streuung, leichte Vergrößerung. Zeigt, wohin der Schuss abprallt.
//   Abpraller    ein Glutschuss prallt einmal ab: von Stahl mit 75 %, von Beton mit 50 % Schaden. Glas und dünnes Holz durchschlägt er.
//   R            Nachladen. Ist das Gewehr heiß, reißt der Druck das Magazin heraus: alle Hitze als Feuerstoß nach vorn.
//                Die Entscheidung: heiß bleiben und mehr Schaden machen, oder alles auf einmal ablassen.
//   Shift        Powerslide, zwei Ladungen. Mit heißem Gewehr bleibt eine Feuerspur liegen. Rennen geht von selbst.
//   E            Druckflasche: werfen, dann anschießen. Vor den eigenen Füßen trägt die Explosion Funke hoch (feuerfest).
//   2 / Mausrad  Feuerwehraxt mit drei Schlagrichtungen (axt.js); sie nimmt die Hitze des Gewehrs in die Klinge.
//   V            Axt: ein schneller Schlag, reißt Rüstung ab, schlägt der Flasche das Ventil ab
//   V halten     Schmelzschlag: verbraucht die ganze Hitze, je heißer, desto härter
//   Q            White Heat: sechs Glutzellen am Gewehr. Eine je 400 direktem Schaden (Gewehr, Axt) oder für ein Kunststück.
//                Alle sechs voll: 8 Sekunden ohne Munition. Links Dauerfeuer, anderthalbmal so schnell, drei Abpraller ohne Verlust,
//                rechts der Flammenstrahl. Funke ist schneller. Währenddessen lädt nichts.
export const FUNKE = {
  gewehr: { schaden: 17, krit: 1.75, takt: 0.1, magazin: 36, ladezeit: 1.4, ladezeitHeiss: 0.9, luftLaden: 0.8, prall: { max: 1, f: 1, weit: 60, je: 1, lenkt: 0, sprung: 0 }, visier: { streu: 0.3, fov: -16.4, tempo: 0.72, blick: 0.72 } },
  ueberhitzen: { jeStufe: 0.03, stufen: 10, jeSchuss: 0.2, sperre: 0.7, geladen: 2.4, kuehlNach: 2.5, kuehl: 1, schmelz: 0 },   // schmelz: seconds as a flamethrower instead of the lock (Infinity card)
    // ein Magazin = 72 %; geladen: so viel bleibt nach dem Nachladen höchstens
  weissglut: { dauer: 8, fallAuf: 3, reichweite: 12, kegel: 0.5, dps: 320, brand: 3, feuerrate: 1.5, abpraller: 3, tempo: 1.15, rutschen: 1.2, aexte: 0 },
  zellen: { anzahl: 6, jeSchaden: 400, pause: 6 },   // pause: dasselbe Kunststück zählt erst nach so vielen Sekunden wieder
  rutschen: { tempo: 14, max: 15, rempeln: { schaden: 15, stoss: 7, weit: 1.2 }, dauer: 0.45, weiterAb: 7, ladungen: 2, laden: 4, treffer: 3, spur: { abstand: 1.1, r: 0.9, dauer: 2, dps: 25, immer: 0 } },
  ablassen: { ab: 2.5, basis: 300, jeStufe: 180, max: 1200, abklingen: 1, reichweite: 11, kegel: 0.6, stoss: 12, rest: 0 },   // rest: heat levels that stay after venting (Infinity card)
  flasche: {
    reserve: 0,   // spare tanks on top of the first (Infinity card)
    abklingen: 8, wurf: 30, hoch: 5, schwere: 14, r: 0.55, liegt: 40,
    knall: { radius: [4.5, 12], schaden: [240, 850], stoss: [8, 18] },   // Nutzer 10 Dec: mehr Schaden
    rakete: { tempo: 36, weite: 55, schaden: 160, breite: 1.7 },
    sprung: { radius: 4.5, hoch: 11.5, weg: 6 },
  },
  // reisst: tears off up to 150 armour a blow; kostet: heat of a quick strike; the melt strike (V held) takes all of it
  hieb: { schaden: 70, reichweite: 3, kegel: 0.8, abklingen: 0.4, reisst: 150, valkyrie: 0, kostet: 2, mehr: 1.5, mehrAb: 5, welleAb: 7.5, brandAb: 2.5,
    // Kombo: quer, zurück, von oben; dazu der Schlag aus dem Sprung (kracht bei der Landung herunter) und der tiefe Schwung im Powerslide
    fenster: 0.7, arten: {
      seite: { mal: 1, ziele: 3, stoss: 5 }, rueck: { mal: 1.15, ziele: 3, stoss: 5, kegel: 0.95 }, oben: { mal: 1.9, ziele: 2, stoss: 9, kegel: 0.55 },
      sprung: { mal: 1.9, ziele: 6, stoss: 8, reichweite: 3.6, kegel: 1.4, jeMeter: 0.18 }, rutsch: { mal: 1.4, ziele: 6, stoss: 8, kegel: 1.35 }, wurf: { mal: 1.6, ziele: 1, stoss: 6 } },
    // Zielen + V wirft die Axt: tempo in m/s, steckt: Sekunden bis sie zurückkommt
    wurf: { tempo: 34, weit: 25, breit: 0.25, steckt: 0.12, dreh: 22 }, halt: 0.03, haltSchmelz: 0.06, abbrechen: 0.14,
    halten: 0.28, voll: 0.55, schmelz: { basis: 140, jeStufe: 46, reichweite: 3.8, kegel: 1.1, stoss: 12, tatAb: 4 },
    welle: { schaden: 170, reichweite: 10, kegel: 0.5, stoss: 7, brand: 3 } },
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
export const TATEN = { abpraller: 'RICOCHET', rutschen: 'SLIDE FIRE', flasche: 'DOUBLE BLAST', ablassen: 'BACKDRAFT', axt: 'MELTDOWN', finisher: 'FINISHER', praezision: 'PRECISION' };

export class Brenner {
  constructor() { this.neu(); }
  neu() {
    this.weissUhr = 0; this.stufen = 0; this.ruhe = 9; this.ablassUhr = 0; this.flaschenUhr = 0; this.hiebUhr = 0; this.sperre = -1;
    this.zellen = 0; this.rest = 0; this.tatUhr = {}; this.ladungen = FUNKE.rutschen.ladungen; this.rutschUhr = 0; this.rutschTreffer = 0; this.schmelzUhr = 0;
    this.reserveWeg = 0; this.reserveUhr = 0;   // used spare tanks (Infinity card)
  }
  // Niederschlag: die Zellen bleiben, alles Laufende endet
  gefallen() { if (this.weiss) this._ende(); this.schmelzUhr = 0; this.stufen = 0; this.sperre = -1; this.ruhe = 9; this.ladungen = FUNKE.rutschen.ladungen; this.rutschUhr = 0; }
  get weiss() { return this.weissUhr > 0; }
  // whole ember levels 0..10
  get stufe() { return Math.floor(this.stufen + 1e-9); }
  // damage factor of the rifle: 1.0 .. 1.3
  get faktor() { return 1 + this.stufe * FUNKE.ueberhitzen.jeStufe; }
  // 0..100 for the glow of the rifle and the HUD
  get hitze() { return this.stufen / FUNKE.ueberhitzen.stufen * 100; }
  // white heat: right click is the flamethrower, left click fires without ammunition
  get flammenwerfer() { return this.weiss || this.schmilzt; }
  get schmilzt() { return this.schmelzUhr > 0; }
  // every round heats the rifle; at the top it locks (sperre counts the seconds down until it opens by itself)
  schuss() { const U = FUNKE.ueberhitzen; if (this.weiss || this.schmilzt) return; this.stufen = Math.min(U.stufen, Math.round((this.stufen + U.jeSchuss) * 1e4) / 1e4); this.ruhe = 0; if (this.stufen >= U.stufen - 1e-6 && this.sperre < 0) { if (U.schmelz) this.schmelzUhr = U.schmelz; else this.sperre = U.sperre; } }
  get gesperrt() { return this.sperre >= 0; }
  // the new magazine is in: what is left of the heat goes quietly; offen: the rifle had opened by itself – all of it
  geladen(offen = false) { this.stufen = offen ? 0 : Math.min(this.stufen, FUNKE.ueberhitzen.geladen); }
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
    const f = this.weiss ? FUNKE.weissglut.rutschen : 1;   // White Heat: schnellerer Slide
    return f === 1 ? R : { ...R, tempo: R.tempo * f, max: R.max * f };
  }
  // laufende Abklingzeiten um s Sekunden verkürzen (FIZZY ZERO)
  schneller(s) { this.flaschenUhr = Math.max(0, this.flaschenUhr - s); this.reserveUhr -= s; if (this.ladungen < FUNKE.rutschen.ladungen) this.rutschUhr -= s; }
  // Treffer im Slide: true beim dritten
  trefferImSlide() { return ++this.rutschTreffer === FUNKE.rutschen.treffer; }

  // imFeuer: Funke stands in burning ground – the rifle keeps its heat. Liefert 'ende', wenn der White Heat gerade ausläuft
  schritt(dt, imFeuer = false) {
    const U = FUNKE.ueberhitzen, R = FUNKE.rutschen;
    this.ablassUhr = Math.max(0, this.ablassUhr - dt); this.flaschenUhr = Math.max(0, this.flaschenUhr - dt);
    this.hiebUhr = Math.max(0, this.hiebUhr - dt);
    // a used spare tank refills after the first one is back
    if (this.reserveWeg > 0 && this.flaschenUhr <= 0 && (this.reserveUhr -= dt) <= 0) { this.reserveWeg--; this.reserveUhr = FUNKE.flasche.abklingen; }
    for (const k in this.tatUhr) this.tatUhr[k] = Math.max(0, this.tatUhr[k] - dt);
    if (this.ladungen < R.ladungen && (this.rutschUhr -= dt) <= 0) { this.ladungen++; this.rutschUhr += R.laden; }
    if (this.stufen < FUNKE.ueberhitzen.stufen - 1e-6 || this.weiss) this.sperre = -1;
    if (this.weiss) {
      this.weissUhr -= dt; this.ruhe = 0;
      if (this.weissUhr <= 0) { this._ende(); return 'ende'; }
      return null;
    }
    if (this.schmilzt) { this.ruhe = 0; if ((this.schmelzUhr -= dt) <= 0) { this.schmelzUhr = 0; this.stufen = 3; return 'erstarrt'; } return null; }
    if (this.gesperrt && (this.sperre -= dt) < 0) { this.sperre = 0; return 'offen'; }   // nobody took the heat: it opens by itself
    if (imFeuer) { this.ruhe = 0; return null; }
    this.ruhe += dt;
    if (this.ruhe > U.kuehlNach) this.stufen = Math.max(0, this.stufen - U.kuehl * dt);
    return null;
  }
  // R mit heißem Gewehr: { schaden, reichweite, kegel, stoss, stufe } or null. Empties the ember.
  ablassen() {
    const A = FUNKE.ablassen;
    if (this.ablassUhr > 0 || !this.ueberhitzt || this.flammenwerfer) return null;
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
  // V: a strike of the axe. f 0 = quick, 0..1 = the melt strike after holding. Takes heat (not in White Heat) and says what it does:
  // { schaden, reichweite, kegel, stoss, brand, welle, schmelz, stufe } or null while the axe is not ready
  // art: which swing (FUNKE.hieb.arten), fall: metres fallen before the slam
  hieb(f = 0, art = 'seite', fall = 0) {
    const H = FUNKE.hieb, M = H.schmelz, A = H.arten[art];
    if (this.hiebUhr > 0) return null;
    this.hiebUhr = H.abklingen;
    const h = this.weiss ? FUNKE.ueberhitzen.stufen : this.stufen, schmelz = f > 0;
    if (!this.weiss) { this.stufen = schmelz ? 0 : Math.max(0, h - H.kostet); this.ruhe = 0; this.sperre = -1; }
    const mal = h >= H.mehrAb ? H.mehr : 1;
    return { schmelz, stufe: h, brand: h >= H.brandAb ? 2 + h * 0.2 : 0, welle: h >= H.welleAb,
      schaden: Math.round((schmelz ? (M.basis + M.jeStufe * h) * (0.5 + 0.5 * f) : H.schaden * mal * A.mal) * (1 + Math.min(1.2, (A.jeMeter || 0) * fall))),
      reichweite: Math.max(schmelz ? M.reichweite : H.reichweite, A.reichweite || 0), kegel: Math.max(schmelz ? M.kegel : A.kegel || H.kegel, art === 'sprung' || art === 'rutsch' ? A.kegel : 0), stoss: schmelz ? M.stoss : A.stoss, ziele: schmelz ? 99 : A.ziele };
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
