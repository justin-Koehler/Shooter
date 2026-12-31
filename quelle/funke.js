// Funke, überarbeitet (Justin, 30. Dezember: statt Ricochet; Werte und Regeln nach Report.md, Abschnitt 3, wo sie passen)
//   Links        Sturmgewehr: 36 Schuss, 10 je Sekunde. Jeder Schuss heizt es auf (Justins Funke-Text, 30. Dezember): bis +30 % Schaden.
//   Hitze        ab 25 % glüht die Axt, ab 50 % schlägt sie härter, ab 75 % schickt sie eine Feuerwelle los. Sie bleibt beim Nachladen
//                und ist die Ladung der Ultimate: bei 100 % geht der Flammenwerfer VON SELBST an (Justin, 30. Dezember, 18:25 und 18:26).
//   Rechts       Backblast: Druckstoß nach vorn, wirft Gegner und Schüsse zurück und Funke in die Gegenrichtung (Boden = hoch, Wand = weg).
//                Verbraucht Hitze; ohne genug Hitze schwächer. Ersetzt das Zielen (Justins Funke-Text).
//   Abpraller    ein Glutschuss prallt einmal ab, ab 75 % Hitze zweimal. Glas und dünnes Holz durchschlägt er.
//   R            Nachladen. Ein zweites R im richtigen Moment (türkis im Display) verkürzt es. Ist das Gewehr heiß, geht dabei ein Feuerstoß ab.
//   Shift        Breach: ein kurzer, gerader Rammstoß mit der Schulter, zwei Ladungen, auch in der Luft. Bricht durch Türen, Scheiben und
//                Hauswände (funkebreach.js). Ab 75 % Hitze Feuerspur und Druckwelle beim Aufprall. Sprung bricht ab. Rennen geht von selbst.
//   E            Druckflasche: werfen (prallt ab, rollt, haftet an Gegnern), nochmal E zündet; angeschossen 20 % stärker.
//                Vor den eigenen Füßen trägt die Explosion Funke hoch (feuerfest).
//   V            Axt: ein schneller Schlag, reißt Rüstung ab, schlägt der Flasche das Ventil ab.
//   Zündfunke    (von selbst) wer brennt, explodiert beim Axtschlag und steckt seine Nachbarn an.
//   Die Axthaltung (axt.js) gibt es nur noch dort, wo eine Mission ihm nur die Axt lässt.
export const FUNKE = {
  heiss: 7.5,   // Hitzestufen (75 %): zweiter Abpraller, Feuerspur und Druckwelle beim Breach
  // Rechtsklick. rueck: Tempo, mit dem es ihn selbst wegdrückt; kostet: Hitzestufen; schwach: Werte ohne genug Hitze (eigene Werte außer 45, 6 m, 30 %, 2,5 s)
  backblast: { schaden: 45, reichweite: 6, kegel: 0.7, stoss: 14, rueck: 11, kostet: 3, abklingen: 2.5, weissAbklingen: 1.2, schwach: { schaden: 30, rueck: 7 } },
  gewehr: { schaden: 17, krit: 1.75, takt: 0.1, magazin: 36, ladezeit: 1.4, ladezeitHeiss: 0.9, luftLaden: 0.8, prall: { max: 1, f: 1, weit: 60, je: 1, lenkt: 0, sprung: 0 },
    perfekt: { ab: 0.45, fenster: 0.18, bonus: 0.35 } },   // ab: Anteil der Nachladezeit, ab dem das Fenster offen ist; fenster, bonus in Sekunden
  ueberhitzen: { jeStufe: 0.03, stufen: 10, jeSchuss: 0.07, kuehlNach: 4, kuehl: 0.4 },   // rund vier Magazine bis zum Flammenwerfer (eigener Wert)
  weissglut: { dauer: 7, fallAuf: 0, reichweite: 12, kegel: 0.5, dps: 420, brand: 3, tempo: 1.15, rutschen: 1.15, aexte: 0, aus: 0 },   // aus: Karte in Infinity, die die Ultimate opfert
  taten: { heizt: 0.5, pause: 6 },   // ein Kunststück heizt das Gewehr; dasselbe zählt erst nach so vielen Sekunden wieder
  // Breach: 9 m in 0,32 s (Justins Text, 17:18). wand: so dick darf eine Mauer sein, durch die er bricht; prallt: Zusatzschaden, wenn der Gegner gegen eine Wand fliegt
  rutschen: { breach: true, tempo: 28, max: 32, danach: 9, rempeln: { schaden: 35, prallt: 25, stoss: 16, weit: 1.5 }, dauer: 0.32, ladungen: 2, laden: 6, treffer: 3, spur: { abstand: 1.1, r: 0.9, dauer: 2, dps: 25, immer: 0 },
    welle: { radius: 3, schaden: 40, stoss: 8 },
    wand: { breit: 1.7, hoch: 2.3, dauer: 6, tief: 5, nische: 0.4, frei: 6 } },
  ablassen: { ab: 2.5, basis: 300, jeStufe: 180, max: 1200, abklingen: 6, reichweite: 11, kegel: 0.6, stoss: 12, kostet: 1 },   // kostet: Hitzestufen, die der Stoß verbraucht
  flasche: {
    reserve: 0,   // spare tanks on top of the first (Infinity card)
    abklingen: 8, wurf: 30, hoch: 5, schwere: 14, r: 0.55, liegt: 40,
    knall: { radius: [4.5, 12], schaden: [240, 850], stoss: [8, 18] },   // Nutzer 10 Dec: mehr Schaden
    rakete: { tempo: 36, weite: 55, schaden: 160, breite: 1.7 },
    sprung: { radius: 4.5, hoch: 17.9, weg: 6 },   // hoch: rund 8 m
    treffer: 1.2,   // mit dem Gewehr angeschossen
  },
  // reisst: tears off up to 150 armour a blow; kostet: heat of a quick strike; the melt strike (V held) takes all of it
  hieb: { schaden: 70, reichweite: 3, kegel: 0.8, abklingen: 0.4, reisst: 150, valkyrie: 0, kostet: 0.5, mehr: 1.5, mehrAb: 5, welleAb: 7.5, brandAb: 2.5,
    // Kombo: quer, zurück, von oben; dazu der Schlag aus dem Sprung (kracht bei der Landung herunter) und der tiefe Schwung im Powerslide
    fenster: 0.7, arten: {
      seite: { mal: 1, ziele: 3, stoss: 5 }, rueck: { mal: 1.15, ziele: 3, stoss: 5, kegel: 0.95 }, oben: { mal: 1.9, ziele: 2, stoss: 9, kegel: 0.55 },
      sprung: { mal: 1.9, ziele: 8, stoss: 8, reichweite: 3.6, kegel: Math.PI, jeMeter: 0.18 }, rutsch: { mal: 1.4, ziele: 6, stoss: 8, kegel: 1.35 }, },
    halt: 0.03, haltSchmelz: 0.06, abbrechen: 0.14,
    halten: 0.28, voll: 0.55, schmelz: { basis: 140, jeStufe: 46, reichweite: 3.8, kegel: 1.1, stoss: 12, tatAb: 4 },
    welle: { schaden: 170, reichweite: 10, kegel: 0.5, stoss: 7, brand: 3 } },
  panzer: 50,
  brand: { dps: 10, ruestung: 60 },
  zuendfunke: { schaden: 110, radius: 4, brand: 4, stoss: 6 },   // eigene Werte
};

// Blast of the pressure tank: stufen 0..10 (the rifle's heat when it goes off); voll = a Breaker tore it open (full force).
export function flaschenKnall(stufen, voll = false) {
  const K = FUNKE.flasche.knall, f = voll ? 1 : Math.max(0, Math.min(1, stufen / FUNKE.ueberhitzen.stufen));
  const l = ([a, b]) => a + (b - a) * f;
  return { radius: l(K.radius), schaden: Math.round(l(K.schaden)), stoss: l(K.stoss), f };
}

// Kunststücke, die das Gewehr heizen (jedes mit eigener Sperrzeit)
export const TATEN = { abpraller: 'RICOCHET', rutschen: 'BREACH FIRE', flasche: 'DOUBLE BLAST', ablassen: 'BACKDRAFT', axt: 'SPARKED', finisher: 'FINISHER', praezision: 'PRECISION' };

export class Brenner {
  constructor() { this.neu(); }
  neu() {
    this.weissUhr = 0; this.stufen = 0; this.ruhe = 9; this.ablassUhr = 0; this.blastUhr = 0; this.flaschenUhr = 0; this.hiebUhr = 0;
    this.tatUhr = {}; this.ladungen = FUNKE.rutschen.ladungen; this.rutschUhr = 0; this.rutschTreffer = 0;
    this.reserveWeg = 0; this.reserveUhr = 0;   // used spare tanks (Infinity card)
  }
  // Niederschlag: alles Laufende endet
  gefallen() { if (this.weiss) this._ende(); this.stufen = 0; this.ruhe = 9; this.ladungen = FUNKE.rutschen.ladungen; this.rutschUhr = 0; }
  get weiss() { return this.weissUhr > 0; }
  // whole ember levels 0..10
  get stufe() { return Math.floor(this.stufen + 1e-9); }
  // damage factor of the rifle: 1.0 .. 1.3
  get faktor() { return 1 + this.stufe * FUNKE.ueberhitzen.jeStufe; }
  // 0..100 for the glow of the rifle and the HUD
  get hitze() { return this.stufen / FUNKE.ueberhitzen.stufen * 100; }
  // jeder Schuss heizt das Gewehr. Ist es ganz heiß, geht der Flammenwerfer von selbst an; liefert dann true
  schuss() { return this.heize(FUNKE.ueberhitzen.jeSchuss); }
  heize(n) {
    if (this.weiss || !(n > 0)) return false;
    const U = FUNKE.ueberhitzen; this.ruhe = 0; this.stufen = Math.min(U.stufen, Math.round((this.stufen + n) * 1e4) / 1e4);
    if (this.stufen < U.stufen - 1e-6) return false;
    if (FUNKE.weissglut.aus) { this.stufen = U.stufen - 0.1; return false; }
    this.weissUhr = FUNKE.weissglut.dauer; this.stufen = U.stufen; return true;
  }
  get heiss() { return this.stufen >= FUNKE.heiss - 1e-6; }
  // Rechtsklick: { schaden, reichweite, kegel, stoss, rueck, voll } oder null, solange er nachlädt. Im Flammenwerfer kostet er nichts
  backblast() {
    if (this.blastUhr > 0) return null;
    const B = FUNKE.backblast, voll = this.weiss || this.stufen >= B.kostet - 1e-6;
    this.blastUhr = this.weiss ? B.weissAbklingen : B.abklingen;
    if (voll && !this.weiss) { this.stufen = Math.max(0, this.stufen - B.kostet); this.ruhe = 0; }
    const w = voll ? B : B.schwach;
    return { schaden: w.schaden, rueck: w.rueck, reichweite: B.reichweite, kegel: B.kegel, stoss: B.stoss, voll };
  }
  get ueberhitzt() { return this.stufen >= FUNKE.ablassen.ab - 1e-6; }
  // Stand der Ultimate für Gewehr und Anzeige: sechs Felder, mit Nachkommastelle; im Flammenwerfer laufen sie leer
  get glutStand() { return (this.weiss ? this.weissUhr / FUNKE.weissglut.dauer : this.stufen / FUNKE.ueberhitzen.stufen) * 6; }
  // ein Kunststück (TATEN) heizt das Gewehr, dieselbe Art erst nach der Sperrzeit wieder
  tat(art) {
    if (this.weiss || this.tatUhr[art] > 0) return false;
    this.tatUhr[art] = FUNKE.taten.pause; this.heize(FUNKE.taten.heizt); return true;
  }
  _ende() { this.weissUhr = 0; this.stufen = FUNKE.weissglut.fallAuf; this.ruhe = 0; }

  // --- Breach
  rutsche() {
    if (this.ladungen <= 0) return null;
    const R = FUNKE.rutschen;
    if (this.ladungen === R.ladungen) this.rutschUhr = R.laden;
    this.ladungen--; this.rutschTreffer = 0;
    const f = this.weiss ? FUNKE.weissglut.rutschen : 1;   // im Flammenwerfer schneller
    return f === 1 ? R : { ...R, tempo: R.tempo * f, max: R.max * f };
  }
  // laufende Abklingzeiten um s Sekunden verkürzen (FIZZY ZERO)
  schneller(s) { this.flaschenUhr = Math.max(0, this.flaschenUhr - s); this.reserveUhr -= s; if (this.ladungen < FUNKE.rutschen.ladungen) this.rutschUhr -= s; }
  // Treffer kurz nach dem Breach: true beim dritten
  trefferImSlide() { return ++this.rutschTreffer === FUNKE.rutschen.treffer; }

  // imFeuer: Funke stands in burning ground – the rifle keeps its heat. Liefert 'ende', wenn der Flammenwerfer gerade ausgeht
  schritt(dt, imFeuer = false) {
    const U = FUNKE.ueberhitzen, R = FUNKE.rutschen;
    this.ablassUhr = Math.max(0, this.ablassUhr - dt); this.flaschenUhr = Math.max(0, this.flaschenUhr - dt);
    this.blastUhr = Math.max(0, this.blastUhr - dt); this.hiebUhr = Math.max(0, this.hiebUhr - dt);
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
  // R mit heißem Gewehr: { schaden, reichweite, kegel, stoss, stufe } oder null
  ablassen() {
    const A = FUNKE.ablassen;
    if (this.ablassUhr > 0 || !this.ueberhitzt || this.weiss) return null;
    this.ablassUhr = A.abklingen;
    const stufe = this.stufe, heiss = this.stufen;
    this.stufen = Math.max(0, heiss - A.kostet); this.ruhe = 0;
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
  knall(angeschossen = false) { const K = flaschenKnall(this.stufen); if (angeschossen) K.schaden = Math.round(K.schaden * FUNKE.flasche.treffer); return K; }
  // V: a strike of the axe. f 0 = quick, 0..1 = drawn back for the thrown axe (Infinity card). Takes heat (not with the flamethrower on) and says what it does:
  // { schaden, reichweite, kegel, stoss, brand, welle, schmelz, stufe } or null while the axe is not ready
  // art: which swing (FUNKE.hieb.arten), fall: metres fallen before the slam
  hieb(f = 0, art = 'seite', fall = 0) {
    const H = FUNKE.hieb, M = H.schmelz, A = H.arten[art];
    if (this.hiebUhr > 0) return null;
    this.hiebUhr = H.abklingen;
    const h = this.weiss ? FUNKE.ueberhitzen.stufen : this.stufen, schmelz = f > 0;
    if (!this.weiss) { this.stufen = schmelz ? 0 : Math.max(0, h - H.kostet); this.ruhe = 0; }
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
