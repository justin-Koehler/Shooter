// Die Helden als Regelwerk (ohne Grafik). Jeder spielt sich anders (die vier neuen stehen in helden2.js):
//   Funke  – Fernkampf mit dem Impulsblaster (Magazin, Nachladen, Ausweichrolle)
//   Granit – Nahkampf: Faust-Kombos, Schild (blockt von vorn, kostet Ausdauer), Ansturm, Erdstoß
//   Volta  – Luft und Blitz: Kettenblitz aus Energie, Schweben, Blitzsprung, Donnerschlag aus der Höhe
// chips: die Fähigkeiten-Leiste (taste: Beschriftung am Rechner, touch: Knopf am Handy, uhr: Name der Abklinguhr im Spiel)
// super: die Superkraft auf Q – lädt sich im Kampf auf
export const HELDEN = {
  funke: {
    id: 'funke', name: 'Funke', titel: 'Die Stimme der Stadt', farbe: '#3fd0ff', rolle: 'Fernkampf',
    leben: 100, ruestung: 1, lauf: 5.0, renn: 8.6,
    waffe: 'IMPULSBLASTER', kraft: 'NACHLADEN',
    text: 'Schnell, treffsicher, immer in Bewegung. Hält Roboter mit dem Impulsblaster auf Abstand.',
    werte: { leben: 2, tempo: 3, reichweite: 5, wucht: 2 },
    tasten: ['Linksklick: Impulsblaster', 'R: Nachladen', 'C / Rechtsklick: Ausweichrolle', 'Q: Überladung'],
    chips: [{ taste: 'C', name: 'Rolle', touch: 'ROLLE', uhr: 'rolle' }, { taste: 'R', name: 'Laden', touch: 'LADEN', uhr: 'laden' }],
    super: { name: 'Überladung', dauer: 7, text: 'Der Blaster glüht: kein Nachladen, doppelt so schnell, mehr Wucht.' },
  },
  granit: {
    id: 'granit', name: 'Granit', titel: 'Das Bollwerk', farbe: '#ff8a2a', rolle: 'Nahkampf',
    leben: 190, ruestung: 0.8, lauf: 4.4, renn: 7.4,
    waffe: 'STEINFÄUSTE', kraft: 'ERDSTOSS',
    text: 'Fäuste aus glühendem Fels. Geht mitten hinein, blockt, was kommt, und wirft Roboter durch die Straße.',
    werte: { leben: 5, tempo: 1, reichweite: 1, wucht: 5 },
    tasten: ['Linksklick: Faust-Kombo', 'Rechtsklick halten: Schild', 'C: Ansturm', 'R: Erdstoß (aus der Luft stärker)', 'Q: Bergzorn'],
    chips: [{ taste: 'RMB', name: 'Schild', touch: 'SCHILD', uhr: 'schild' }, { taste: 'C', name: 'Ansturm', touch: 'STURM', uhr: 'ansturm' }, { taste: 'R', name: 'Erdstoß', touch: 'STOSS', uhr: 'erd' }],
    super: { name: 'Bergzorn', dauer: 8, text: 'Jeder Schlag lässt die Straße beben. Granit steckt fast alles weg.' },
  },
  volta: {
    id: 'volta', name: 'Volta', titel: 'Die Gewitterschwinge', farbe: '#b48cff', rolle: 'Luftkampf',
    leben: 80, ruestung: 1, lauf: 5.6, renn: 9.4,
    waffe: 'KETTENBLITZ', kraft: 'DONNERSCHLAG',
    text: 'Reitet auf dem Sturm. Schwebt über der Straße, ein Blitz springt von Roboter zu Roboter.',
    werte: { leben: 1, tempo: 5, reichweite: 4, wucht: 3 },
    tasten: ['Linksklick halten: Kettenblitz', 'Leertaste halten: Schweben', 'C / Rechtsklick: Blitzsprung', 'R: Donnerschlag (aus der Luft stärker)', 'Q: Gewittersturm'],
    chips: [{ taste: 'C', name: 'Sprung', touch: 'BLITZ', uhr: 'sprung' }, { taste: 'R', name: 'Donner', touch: 'DONNER', uhr: 'donner' }],
    super: { name: 'Gewittersturm', dauer: 7, text: 'Blitze schlagen rundum in jeden Roboter ein. Die Energie geht nicht aus.' },
  },
  haken: {
    id: 'haken', name: 'Haken', titel: 'Der Dachspringer', farbe: '#ffd23a', rolle: 'Beweglich',
    leben: 120, ruestung: 1, lauf: 5.4, renn: 9.0,
    waffe: 'SCHROTFLINTE', kraft: 'KETTENZUG',
    text: 'Schwingt am Greifhaken über die Dächer, holt sich Roboter mit der Kette heran und räumt aus nächster Nähe auf.',
    werte: { leben: 3, tempo: 5, reichweite: 2, wucht: 4 },
    tasten: ['Linksklick: Schrotflinte', 'Rechtsklick: Greifhaken (nochmal: loslassen)', 'C / E: Kettenzug – holt einen Roboter heran', 'R: Nachladen', 'Q: Kettenwirbel'],
    chips: [{ taste: 'RMB', name: 'Greifhaken', touch: 'HAKEN', uhr: 'greif' }, { taste: 'C', name: 'Kettenzug', touch: 'ZUG', uhr: 'zug' }],
    super: { name: 'Kettenwirbel', dauer: 5, text: 'Die Kette kreist: alles in der Nähe wird zerschlagen. Schneller, zäher.' },
  },
  frost: {
    id: 'frost', name: 'Frost', titel: 'Die Winterhand', farbe: '#9ff0ff', rolle: 'Kontrolle',
    leben: 110, ruestung: 1, lauf: 5.0, renn: 8.4,
    waffe: 'FROSTSTRAHL', kraft: 'EISWAND',
    text: 'Friert Roboter ein und zersplittert sie mit Eiszapfen. Baut Wände aus Eis und gleitet auf der eigenen Bahn davon.',
    werte: { leben: 2, tempo: 3, reichweite: 3, wucht: 3 },
    tasten: ['Linksklick halten: Froststrahl (friert ein)', 'Rechtsklick: Eiszapfen (zersplittert Gefrorene)', 'C / E: Eisbahn', 'R: Eiswand', 'Q: Schneesturm'],
    chips: [{ taste: 'RMB', name: 'Eiszapfen', touch: 'ZAPFEN', uhr: 'zapfen' }, { taste: 'C', name: 'Eisbahn', touch: 'BAHN', uhr: 'bahn' }, { taste: 'R', name: 'Eiswand', touch: 'WAND', uhr: 'wand' }],
    super: { name: 'Schneesturm', dauer: 6, text: 'Ein Sturm aus Eis um Frost herum: alles in weitem Umkreis friert ein.' },
  },
  kurbel: {
    id: 'kurbel', name: 'Kurbel', titel: 'Die Tüftlerin', farbe: '#ff6a4d', rolle: 'Baumeisterin',
    leben: 130, ruestung: 0.9, lauf: 4.8, renn: 8.0,
    waffe: 'NIETENWERFER', kraft: 'GESCHÜTZ',
    text: 'Baut ein Geschütz, legt Minen und lässt sich von ihrer Drohne flicken. Wer klug baut, kämpft nie allein.',
    werte: { leben: 3, tempo: 2, reichweite: 4, wucht: 3 },
    tasten: ['Linksklick halten: Nietenwerfer', 'Rechtsklick: Geschütz aufstellen', 'C / E: Mine legen (bis zu drei)', 'R: Nachladen', 'Q: Kampfanzug „Eisenkurbel“'],
    chips: [{ taste: 'RMB', name: 'Geschütz', touch: 'TURM', uhr: 'geschuetz' }, { taste: 'C', name: 'Mine', touch: 'MINE', uhr: 'mine' }],
    super: { name: 'Eisenkurbel', dauer: 10, text: 'Steigt in den Kampfanzug: dicke Panzerung, zwei Kanonen, ein Stampfen zum Einstieg.' },
  },
  schatten: {
    id: 'schatten', name: 'Schatten', titel: 'Die Unsichtbare', farbe: '#7dffb0', rolle: 'Scharfschützin',
    leben: 85, ruestung: 1, lauf: 5.4, renn: 9.0,
    waffe: 'PRÄZISIONSGEWEHR', kraft: 'TARNUNG',
    text: 'Ein Schuss, ein Treffer. Verschwindet, lässt ein Trugbild zurück und schlägt aus dem Nichts zu.',
    werte: { leben: 1, tempo: 4, reichweite: 5, wucht: 4 },
    tasten: ['Linksklick: Präzisionsgewehr', 'Rechtsklick halten: Zielfernrohr (mehr Schaden)', 'C / E: Tarnung – ein Trugbild lenkt ab', 'R: Nachladen', 'Q: Zeitlupe'],
    chips: [{ taste: 'RMB', name: 'Zielfernrohr', touch: 'ZOOM', uhr: 'zoom' }, { taste: 'C', name: 'Tarnung', touch: 'TARNEN', uhr: 'tarn' }],
    super: { name: 'Zeitlupe', dauer: 6, text: 'Die Welt wird langsam. Roboter und ihre Schüsse kriechen, Schatten nicht.' },
  },
};
export const HELDEN_LISTE = ['funke', 'granit', 'volta', 'haken', 'frost', 'kurbel', 'schatten'];
// Im Menü wählbar. Haken, Frost, Kurbel und Schatten sind eingebaut, aber noch nicht abgestimmt (zum Ausprobieren: ?held=haken).
export const HELDEN_WAEHLBAR = ['funke', 'granit', 'volta'];

// --- Granit: Fäuste, Schild, Ansturm, Erdstoß
export const FAUST = {
  schaden: [30, 30, 72],        // links, rechts, Haken
  takt: [0.34, 0.34, 0.66],     // bis zum nächsten Schlag
  ausholen: 0.11,               // bis der Schlag sitzt
  reichweite: [3.1, 3.1, 7.5],   // der Haken schickt eine Druckwelle nach vorn (trifft auch Drohnen)
  stoss: [3, 3, 11],            // wie weit es den Roboter zurückwirft (m/s)
  pause: 0.85,                  // so lange ohne Schlag, dann beginnt die Kombo von vorn
  ansturm: { dauer: 0.42, tempo: 18, schaden: 44, abklingen: 4.5, ausdauer: 20 },
  erdstoss: { abklingen: 7, radius: 9.5, schaden: 120, hochRadius: 12.5, hochSchaden: 170 },
};

export class Faeuste {
  constructor() { this.neu(); }
  neu() {
    this.kombo = 0; this.warte = 0; this.seit = 9; this.ausgeholt = -1;
    this.block = false; this.ansturm = 0; this.ansturmUhr = 0; this.erdUhr = 0; this.sturz = false;
  }
  get bereitErd() { return this.erdUhr <= 0; }
  get bereitAnsturm() { return this.ansturmUhr <= 0; }

  // e: { feuer, block, ansturm (einmal), kraft (einmal), boden, held (für Ausdauer) }. Liefert Ereignisse.
  schritt(dt, e) {
    const aus = [], F = FAUST;
    this.warte -= dt; this.seit += dt;
    this.ansturmUhr = Math.max(0, this.ansturmUhr - dt); this.erdUhr = Math.max(0, this.erdUhr - dt);
    if (this.seit > F.pause && this.warte <= 0) this.kombo = 0;
    // Ansturm läuft: nichts anderes
    if (this.ansturm > 0) {
      this.ansturm -= dt; this.block = false;
      if (this.ansturm <= 0) aus.push({ typ: 'ansturmEnde' });
      return aus;
    }
    // ausgeholter Schlag sitzt
    if (this.ausgeholt >= 0) {
      this.ausgeholtUhr -= dt;
      if (this.ausgeholtUhr <= 0) {
        const n = this.ausgeholt; this.ausgeholt = -1;
        aus.push({ typ: 'schlag', nr: n, schaden: F.schaden[n], reichweite: F.reichweite[n], stoss: F.stoss[n], hoch: n === 2 });
      }
    }
    // Erdstoß: am Boden sofort, in der Luft erst beim Aufprall (dann stärker)
    if (this.sturz && e.boden) {
      this.sturz = false;
      aus.push({ typ: 'erdstoss', hoch: true, radius: F.erdstoss.hochRadius, schaden: F.erdstoss.hochSchaden });
    }
    if (e.kraft && this.bereitErd && !this.sturz) {
      this.erdUhr = F.erdstoss.abklingen;
      if (e.boden) aus.push({ typ: 'erdstoss', hoch: false, radius: F.erdstoss.radius, schaden: F.erdstoss.schaden });
      else { this.sturz = true; aus.push({ typ: 'sturz' }); }
    }
    // Ansturm
    const held = e.held;
    if (e.ansturm && this.bereitAnsturm && (!held || held.ausdauer >= F.ansturm.ausdauer)) {
      if (held) { held.ausdauer -= F.ansturm.ausdauer; held.atem = 0.8; held.schutz = Math.max(held.schutz, 0.25); }
      this.ansturm = F.ansturm.dauer; this.ansturmUhr = F.ansturm.abklingen; this.block = false; this.ausgeholt = -1;
      aus.push({ typ: 'ansturm', dauer: F.ansturm.dauer, tempo: F.ansturm.tempo, schaden: F.ansturm.schaden });
      return aus;
    }
    // Schild: solange gehalten und Ausdauer da ist (blocken selbst kostet erst, wenn etwas trifft)
    this.block = !!e.block && (!held || !held.erschoepft) && this.ausgeholt < 0;
    // Schlagen (nicht hinter dem Schild)
    if (e.feuer && !this.block && this.warte <= 0 && this.ausgeholt < 0) {
      const n = this.kombo;
      this.ausgeholt = n; this.ausgeholtUhr = F.ausholen;
      this.warte = F.takt[n]; this.seit = 0;
      this.kombo = (n + 1) % 3;
      aus.push({ typ: 'ausholen', nr: n });
    }
    return aus;
  }
}

// --- Volta: Energie für Blitz und Schweben, Blitzsprung, Donnerschlag
export const BLITZ = {
  max: 100,
  strahlKosten: 17,       // je Sekunde
  schweben: 15,           // je Sekunde
  erholung: 30,           // je Sekunde, wenn nichts zehrt
  ruhe: 0.45,             // so lange nach dem letzten Zehren, bis die Energie zurückkommt
  takt: 0.1,              // ein Blitzschlag je Takt
  schaden: 7,             // je Takt am ersten Ziel (70 je Sekunde)
  kette: [0.6, 0.4],      // Anteil für das zweite und dritte Ziel
  ketteWeit: 10,
  reichweite: 36,
  leer: 25,               // nach leerer Energie erst ab diesem Stand wieder
  sprung: { kosten: 22, abklingen: 0.55 },
  donner: { abklingen: 6, radius: 7.5, schaden: 95, hochRadius: 11, hochSchaden: 150, fall: 32 },
};

export class Blitz {
  constructor() { this.neu(); }
  neu() { this.energie = BLITZ.max; this.ruhe = 0; this.leer = false; this.takt = 0; this.feuert = false; this.schwebt = false; this.sprungUhr = 0; this.donnerUhr = 0; this.sturz = false; }
  get bereitDonner() { return this.donnerUhr <= 0; }

  _zehre(w) { this.energie -= w; this.ruhe = BLITZ.ruhe; if (this.energie <= 0) { this.energie = 0; this.leer = true; } }

  // e: { feuer, hoch (Leertaste gehalten), inLuft, sprung (einmal), kraft (einmal), boden }
  schritt(dt, e) {
    const B = BLITZ, aus = [];
    this.sprungUhr = Math.max(0, this.sprungUhr - dt); this.donnerUhr = Math.max(0, this.donnerUhr - dt);
    if (this.leer && this.energie >= B.leer) this.leer = false;
    // Kettenblitz
    this.feuert = !!e.feuer && !this.leer && !this.sturz;
    if (this.feuert) {
      this._zehre(B.strahlKosten * dt);
      this.takt -= dt;
      while (this.takt <= 0 && this.feuert) { this.takt += B.takt; aus.push({ typ: 'blitz', schaden: B.schaden }); }
      if (this.leer) { this.feuert = false; aus.push({ typ: 'leer' }); }
    } else this.takt = Math.min(this.takt, 0);
    // Schweben: in der Luft mit gehaltener Leertaste
    this.schwebt = !!e.hoch && !!e.inLuft && !this.leer && !this.sturz;
    if (this.schwebt) this._zehre(B.schweben * dt);
    // Blitzsprung
    if (e.sprung && this.sprungUhr <= 0 && this.energie >= B.sprung.kosten && !this.leer) {
      this._zehre(B.sprung.kosten); this.sprungUhr = B.sprung.abklingen;
      aus.push({ typ: 'blitzsprung' });
    }
    // Donnerschlag: aus der Luft stürzt Volta erst herab
    if (this.sturz && e.boden) {
      this.sturz = false;
      aus.push({ typ: 'donner', hoch: true, radius: B.donner.hochRadius, schaden: B.donner.hochSchaden });
    }
    if (e.kraft && this.bereitDonner && !this.sturz) {
      this.donnerUhr = B.donner.abklingen;
      if (e.boden) aus.push({ typ: 'donner', hoch: false, radius: B.donner.radius, schaden: B.donner.schaden });
      else { this.sturz = true; aus.push({ typ: 'sturz', fall: B.donner.fall }); }
    }
    // Erholung
    if (!this.feuert && !this.schwebt) {
      this.ruhe -= dt;
      if (this.ruhe <= 0) this.energie = Math.min(B.max, this.energie + B.erholung * dt);
    }
    return aus;
  }
}

// Kettenblitz: vom ersten Ziel springt der Blitz zu den nächsten Robotern in der Nähe (jeder nur einmal).
// gegner: [{ k: {x,y,z}, a: {h} , leben }], erstes: der getroffene; liefert die Kette als Liste von Gegnern.
export function kette(gegner, erstes, weit = BLITZ.ketteWeit, n = BLITZ.kette.length) {
  const liste = [erstes];
  let von = erstes;
  for (let i = 0; i < n; i++) {
    let best = null, bd = weit;
    for (const g of gegner) {
      if (liste.includes(g) || g.leben <= 0) continue;
      const d = Math.hypot(g.k.x - von.k.x, g.k.y + g.a.h / 2 - (von.k.y + von.a.h / 2), g.k.z - von.k.z);
      if (d < bd) { bd = d; best = g; }
    }
    if (!best) break;
    liste.push(best); von = best;
  }
  return liste;
}

// Nahkampf: welche Roboter liegen vor dem Helden im Schlagbereich? (Kegel um die Blickrichtung, flach gemessen)
export function imSchlag(gegner, x, y, z, gier, reichweite, winkel = 0.75, hoch = false) {
  const fx = -Math.sin(gier), fz = -Math.cos(gier), aus = [];
  for (const g of gegner) {
    if (g.leben <= 0) continue;
    const dx = g.k.x - x, dz = g.k.z - z, d = Math.hypot(dx, dz) - g.a.r;
    if (d > reichweite) continue;
    if (g.k.y > y + (hoch ? 9 : 2.2) || g.k.y + g.a.h < y - 1.2) continue;   // zu hoch (Drohne in der Luft) oder zu tief
    const l = Math.hypot(dx, dz) || 1e-3, c = (dx * fx + dz * fz) / l;
    if (d > 0.3 && c < Math.cos(winkel)) continue;
    aus.push({ g, d: Math.max(0, d), nx: dx / l, nz: dz / l });
  }
  return aus.sort((a, b) => a.d - b.d);
}
