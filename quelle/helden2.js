// Die vier neuen Helden als Regelwerk (ohne Grafik) und die Superkraft, die jeder Held im Kampf auflädt.
//   Haken    – Schrotflinte, Greifhaken zum Schwingen, Kettenzug holt Roboter heran; Superkraft: Kettenwirbel
//   Frost    – Froststrahl friert ein, Eiszapfen zersplittert, Eisbahn, Eiswand; Superkraft: Schneesturm
//   Kurbel   – Nietenwerfer, Geschütz, Minen, Reparaturdrohne; Superkraft: Kampfanzug „Eisenkurbel“
//   Schatten – Präzisionsgewehr mit Zielfernrohr, Tarnung mit Köder; Superkraft: Zeitlupe
// Wo eine Kraft die Welt braucht (Ziel suchen, Platz finden), liefert die Klasse nur eine Anfrage als Ereignis;
// das Spiel (kraefte.js) schaut nach und meldet das Ergebnis zurück.

// --- Superkraft: lädt durch ausgeteilten Schaden und langsam von selbst
export const SUPER = { voll: 100, jeSchaden: 100 / 1400, jeSekunde: 0.45 };

export class Superkraft {
  constructor() { this.neu(); }
  neu() { this.ladung = 0; this.aktiv = 0; this.dauer = 0; }
  get bereit() { return this.ladung >= SUPER.voll && this.aktiv <= 0; }
  get anteil() { return this.aktiv > 0 ? this.aktiv / this.dauer : this.ladung / SUPER.voll; }
  laden(schaden) { if (this.aktiv <= 0) this.ladung = Math.min(SUPER.voll, this.ladung + schaden * SUPER.jeSchaden); }
  zuende(dauer) {
    if (!this.bereit) return false;
    this.ladung = 0; this.aktiv = dauer; this.dauer = dauer;
    return true;
  }
  // passiv: charge per second by time alone (heroes with their own rule pass theirs, or 0)
  schritt(dt, passiv = SUPER.jeSekunde) {
    if (this.aktiv > 0) {
      this.aktiv -= dt;
      if (this.aktiv <= 0) { this.aktiv = 0; return [{ typ: 'ende' }]; }
      return [];
    }
    this.ladung = Math.min(SUPER.voll, this.ladung + (typeof passiv === 'number' ? passiv : SUPER.jeSekunde) * dt);
    return [];
  }
}

// --- Magazin: Takt, Nachladen (von Hand oder wenn leer)
export class Magazin {
  constructor(o) { this.groesse = o.groesse; this.takt = o.takt; this.ladezeit = o.ladezeit; this.neu(); }
  neu() { this.magazin = this.groesse; this.warte = 0; this.rest = 0; }
  get laedt() { return this.rest > 0; }
  // Liefert 1, wenn in dieser Runde ein Schuss fällt.
  schritt(dt, abzug, nachladen) {
    if (this.rest > 0) {
      this.rest -= dt;
      if (this.rest <= 0) { this.rest = 0; this.magazin = this.groesse; this.warte = 0; }
      return 0;
    }
    if (nachladen && this.magazin < this.groesse) { this.rest = this.ladezeit; return 0; }
    this.warte = Math.max(0, this.warte - dt);
    if (abzug && this.warte <= 0 && this.magazin > 0) {
      this.magazin--; this.warte = this.takt;
      if (this.magazin === 0) this.rest = this.ladezeit;
      return 1;
    }
    return 0;
  }
}

// --- Haken: Schrotflinte, Greifhaken, Kettenzug
export const HAKEN = {
  flinte: { groesse: 6, takt: 0.72, ladezeit: 1.5, kugeln: 9, schaden: 11, streu: 0.075, nah: 8, fern: 30, fernF: 0.2, stoss: 5 },
  greif: { weit: 70, tempo: 30, abklingen: 3, laengstens: 2.6, fehl: 0.5 },
  zug: { weit: 34, abklingen: 6, schaden: 25, starr: 1.1, tempo: 30, fehl: 0.8 },
  wirbel: { radius: 6.5, takt: 0.25, schaden: 22, tempoF: 1.3, ruestung: 0.5 },
};

export class Haken {
  constructor() { this.flinte = new Magazin(HAKEN.flinte); this.neu(); }
  neu() { this.flinte.neu(); this.zieht = 0; this.greifUhr = 0; this.zugUhr = 0; this.wurf = false; }
  // Das Spiel meldet: der Haken hat in dieser Entfernung gegriffen (oder mit 0: nichts getroffen).
  haenge(weit) {
    this.wurf = false;
    if (weit > 0) this.zieht = Math.min(HAKEN.greif.laengstens, weit / HAKEN.greif.tempo + 0.35);
    else this.greifUhr = HAKEN.greif.fehl;
  }
  zugTraf(ja) { this.zugUhr = ja ? HAKEN.zug.abklingen : HAKEN.zug.fehl; }
  // e: { feuer, nachladen, greif (einmal), zug (einmal) }
  schritt(dt, e) {
    const aus = [];
    this.greifUhr = Math.max(0, this.greifUhr - dt); this.zugUhr = Math.max(0, this.zugUhr - dt);
    if (this.zieht > 0) {
      this.zieht -= dt;
      if (e.greif || this.zieht <= 0) { this.zieht = 0; this.greifUhr = HAKEN.greif.abklingen; aus.push({ typ: 'greifEnde' }); }
    } else if (e.greif && this.greifUhr <= 0) { this.wurf = true; aus.push({ typ: 'greifWurf' }); }
    if (e.zug && this.zugUhr <= 0) aus.push({ typ: 'zugWurf' });
    const lud = this.flinte.laedt;
    if (this.flinte.schritt(dt, !!e.feuer, !!e.nachladen)) aus.push({ typ: 'schuss', kugeln: HAKEN.flinte.kugeln, schaden: HAKEN.flinte.schaden, streu: HAKEN.flinte.streu });
    if (this.flinte.laedt && !lud) aus.push({ typ: 'laden' });
    return aus;
  }
}

// --- Frost: Froststrahl aus Kälte, Eiszapfen, Eisbahn, Eiswand
export const FROST = {
  max: 100,
  strahl: { weit: 20, winkel: 0.2, takt: 0.1, schaden: 4, kuehlt: 0.09, kosten: 22, erholung: 28, ruhe: 0.5, leer: 20 },
  zapfen: { abklingen: 0.9, schaden: 70, eisF: 1.6, weit: 90 },   // eisF: zusätzlich zum Frostbonus der Roboter
  bahn: { dauer: 2.2, tempoF: 2.1, abklingen: 6.5 },
  wand: { abklingen: 9, dauer: 7, breit: 7, hoch: 3.6, dick: 0.9, weit: 22 },
  sturm: { radius: 26, takt: 0.25, schaden: 6, kuehlt: 0.14 },
};

export class Frost {
  constructor() { this.neu(); }
  neu() { this.energie = FROST.max; this.leer = false; this.ruhe = 0; this.takt = 0; this.strahlt = false; this.zapfenUhr = 0; this.bahnUhr = 0; this.wandUhr = 0; this.rutscht = 0; }
  // e: { feuer, zapfen (einmal), bahn (einmal), wand (einmal) }
  schritt(dt, e) {
    const F = FROST, aus = [];
    this.zapfenUhr = Math.max(0, this.zapfenUhr - dt); this.bahnUhr = Math.max(0, this.bahnUhr - dt); this.wandUhr = Math.max(0, this.wandUhr - dt);
    if (this.leer && this.energie >= F.strahl.leer) this.leer = false;
    this.strahlt = !!e.feuer && !this.leer;
    if (this.strahlt) {
      this.energie -= F.strahl.kosten * dt; this.ruhe = F.strahl.ruhe;
      this.takt -= dt;
      while (this.takt <= 0) { this.takt += F.strahl.takt; aus.push({ typ: 'frost', schaden: F.strahl.schaden, kuehlt: F.strahl.kuehlt }); }
      if (this.energie <= 0) { this.energie = 0; this.leer = true; this.strahlt = false; aus.push({ typ: 'leer' }); }
    } else {
      this.takt = Math.min(this.takt, 0);
      this.ruhe -= dt;
      if (this.ruhe <= 0) this.energie = Math.min(F.max, this.energie + F.strahl.erholung * dt);
    }
    if (e.zapfen && this.zapfenUhr <= 0) { this.zapfenUhr = F.zapfen.abklingen; aus.push({ typ: 'zapfen', schaden: F.zapfen.schaden }); }
    if (this.rutscht > 0) { this.rutscht -= dt; if (this.rutscht <= 0) { this.rutscht = 0; aus.push({ typ: 'bahnEnde' }); } }
    else if (e.bahn && this.bahnUhr <= 0) { this.bahnUhr = F.bahn.abklingen; this.rutscht = F.bahn.dauer; aus.push({ typ: 'bahn' }); }
    if (e.wand && this.wandUhr <= 0) { this.wandUhr = F.wand.abklingen; aus.push({ typ: 'wand' }); }
    return aus;
  }
}

// --- Kurbel: Nietenwerfer, Geschütz, Minen; im Kampfanzug zwei Kanonen
export const KURBEL = {
  niete: { groesse: 40, takt: 0.11, ladezeit: 1.6, schaden: 11, streu: 0.022 },
  geschuetz: { abklingen: 11, dauer: 18, weit: 34, takt: 0.2, schaden: 8, wurf: 16 },
  mine: { max: 3, nachschub: 5, radius: 5.5, schaden: 95, ausloeser: 2.8, scharf: 0.6, wurf: 9 },
  drohne: { ruhe: 2.5, heilt: 9 },
  mech: { ruestung: 0.35, takt: 0.15, schaden: 30, flaeche: 2.8, flaechenSchaden: 14, stampf: { radius: 8, schaden: 80 } },
};

export class Kurbel {
  constructor() { this.niete = new Magazin(KURBEL.niete); this.neu(); }
  neu() { this.niete.neu(); this.geschuetzUhr = 0; this.minen = KURBEL.mine.max; this.minenUhr = 0; this.kanone = 0; this.seite = 1; }
  // e: { feuer, nachladen, geschuetz (einmal), mine (einmal), mech (Kampfanzug läuft) }
  schritt(dt, e) {
    const K = KURBEL, aus = [];
    this.geschuetzUhr = Math.max(0, this.geschuetzUhr - dt);
    if (this.minen < K.mine.max) { this.minenUhr += dt; if (this.minenUhr >= K.mine.nachschub) { this.minenUhr = 0; this.minen++; } } else this.minenUhr = 0;
    if (e.geschuetz && this.geschuetzUhr <= 0) { this.geschuetzUhr = K.geschuetz.abklingen; aus.push({ typ: 'geschuetz' }); }
    if (e.mine && this.minen > 0) { this.minen--; aus.push({ typ: 'mine' }); }
    if (e.mech) {
      this.kanone = Math.max(0, this.kanone - dt);
      if (e.feuer && this.kanone <= 0) { this.kanone = K.mech.takt; this.seite = -this.seite; aus.push({ typ: 'kanone', seite: this.seite, schaden: K.mech.schaden }); }
      return aus;
    }
    const lud = this.niete.laedt;
    if (this.niete.schritt(dt, !!e.feuer, !!e.nachladen)) aus.push({ typ: 'schuss', schaden: K.niete.schaden, streu: K.niete.streu });
    if (this.niete.laedt && !lud) aus.push({ typ: 'laden' });
    return aus;
  }
}

// --- Schatten: Präzisionsgewehr, Zielfernrohr, Tarnung (lässt einen Köder zurück)
export const SCHATTEN = {
  gewehr: { groesse: 5, takt: 0.95, ladezeit: 1.7, schaden: 80, zoomF: 1.4, tarnF: 2, streu: 0.014, zoomStreu: 0, kopfF: 1.5 },
  tarn: { dauer: 5.5, abklingen: 11, tempoF: 1.3 },
  koeder: { schaden: 70, radius: 6.5 },
  zeit: { faktor: 0.22 },
};

export class Schatten {
  constructor() { this.gewehr = new Magazin(SCHATTEN.gewehr); this.neu(); }
  neu() { this.gewehr.neu(); this.tarnung = 0; this.tarnUhr = 0; this.zoom = false; }
  get getarnt() { return this.tarnung > 0; }
  // e: { feuer, nachladen, zoom (gehalten), tarn (einmal) }
  schritt(dt, e) {
    const S = SCHATTEN, aus = [];
    this.tarnUhr = Math.max(0, this.tarnUhr - dt);
    this.zoom = !!e.zoom && !this.gewehr.laedt;
    const endeTarn = () => { this.tarnung = 0; this.tarnUhr = S.tarn.abklingen; aus.push({ typ: 'tarnEnde' }); };
    if (this.tarnung > 0) { this.tarnung -= dt; if (this.tarnung <= 0) endeTarn(); }
    else if (e.tarn && this.tarnUhr <= 0) { this.tarnung = S.tarn.dauer; aus.push({ typ: 'tarn', dauer: S.tarn.dauer }); }
    const lud = this.gewehr.laedt;
    if (this.gewehr.schritt(dt, !!e.feuer, !!e.nachladen)) {
      const ausTarnung = this.tarnung > 0;
      aus.push({ typ: 'schuss', schaden: S.gewehr.schaden * (ausTarnung ? S.gewehr.tarnF : this.zoom ? S.gewehr.zoomF : 1), streu: this.zoom ? S.gewehr.zoomStreu : S.gewehr.streu, zoom: this.zoom, ausTarnung });
      if (ausTarnung) endeTarn();
    }
    if (this.gewehr.laedt && !lud) aus.push({ typ: 'laden' });
    return aus;
  }
}

// --- Bauten: was die Helden in die Welt stellen (Geschütz, Minen, Eiswände, Köder)
export class Bauten {
  constructor() { this.leeren(); }
  leeren() { this.turm = null; this.minen = []; this.waende = []; this.koeder = null; this.kaesten = []; this.nr = 0; }

  geschuetz(x, z, y = 0) { this.turm = { x, z, y, rest: KURBEL.geschuetz.dauer, uhr: 0.4, gier: 0, nr: ++this.nr, ziel: null }; return this.turm; }
  mine(x, z, y = 0) {
    const m = { x, z, y, scharf: KURBEL.mine.scharf, nr: ++this.nr };
    this.minen.push(m);
    while (this.minen.length > KURBEL.mine.max) this.minen.shift();
    return m;
  }
  // Eiswand mit Mitte (x, z), quer zur Blickrichtung gier (Kasten achsparallel: die längere Seite folgt der Wandrichtung)
  wand(x, z, gier, y = 0) {
    const W = FROST.wand, quer = Math.abs(Math.cos(gier)) >= Math.abs(Math.sin(gier));   // Blick entlang z → Wand entlang x
    const bx = (quer ? W.breit : W.dick) / 2, bz = (quer ? W.dick : W.breit) / 2;
    const kasten = { x0: x - bx, x1: x + bx, y0: y, y1: y + W.hoch, z0: z - bz, z1: z + bz, eis: true };
    const w = { x, z, y, quer, rest: W.dauer, dauer: W.dauer, kasten, nr: ++this.nr };
    this.waende.push(w); this.kaesten.push(kasten);
    return w;
  }
  koederAn(x, y, z, gier, dauer) { this.koeder = { x, y, z, gier, rest: dauer, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true, falsch: true }; return this.koeder; }
  koederAus() {
    const k = this.koeder; this.koeder = null;
    return k ? { typ: 'koederBumm', x: k.x, y: k.y, z: k.z } : null;
  }

  // sicht(x0, y0, z0, x1, y1, z1) → frei? Liefert Ereignisse: gSchuss { von, g }, gWeg, mineBumm { x, z }, wandWeg { w }, koederBumm { x, y, z }
  schritt(dt, gegner, sicht) {
    const aus = [], G = KURBEL.geschuetz, M = KURBEL.mine;
    const t = this.turm;
    if (t) {
      t.rest -= dt; t.uhr -= dt;
      if (t.rest <= 0) { this.turm = null; aus.push({ typ: 'gWeg', x: t.x, y: t.y, z: t.z }); }
      else {
        // Ziel alle paar Takte neu wählen: der nächste sichtbare Roboter
        if (!t.ziel || t.ziel.leben <= 0 || t.uhr <= 0) {
          let best = null, bd = G.weit;
          for (const g of gegner) {
            if (g.leben <= 0) continue;
            const d = Math.hypot(g.k.x - t.x, g.k.z - t.z);
            if (d < bd && sicht(t.x, t.y + 1.3, t.z, g.k.x, g.k.y + g.a.h * 0.6, g.k.z)) { bd = d; best = g; }
          }
          t.ziel = best;
        }
        if (t.ziel) t.gier = Math.atan2(-(t.ziel.k.x - t.x), -(t.ziel.k.z - t.z));
        if (t.uhr <= 0) {
          t.uhr = G.takt;
          if (t.ziel) aus.push({ typ: 'gSchuss', von: { x: t.x, y: t.y + 1.3, z: t.z }, g: t.ziel, schaden: G.schaden });
        }
      }
    }
    for (let i = this.minen.length - 1; i >= 0; i--) {
      const m = this.minen[i];
      m.scharf -= dt;
      if (m.scharf > 0) continue;
      if (gegner.some((g) => g.leben > 0 && !g.a.flug && Math.hypot(g.k.x - m.x, g.k.z - m.z) < M.ausloeser + g.a.r)) {
        this.minen.splice(i, 1);
        aus.push({ typ: 'mineBumm', x: m.x, y: m.y, z: m.z, radius: M.radius, schaden: M.schaden });
      }
    }
    for (let i = this.waende.length - 1; i >= 0; i--) {
      const w = this.waende[i];
      w.rest -= dt;
      if (w.rest <= 0) {
        this.waende.splice(i, 1);
        const k = this.kaesten.indexOf(w.kasten); if (k >= 0) this.kaesten.splice(k, 1);
        aus.push({ typ: 'wandWeg', w });
      }
    }
    if (this.koeder) {
      this.koeder.rest -= dt;
      if (this.koeder.rest <= 0) aus.push(this.koederAus());
    }
    return aus;
  }
}
