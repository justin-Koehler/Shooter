// Die Helden als Regelwerk (ohne Grafik). Jeder spielt sich anders (die vier neuen stehen in helden2.js):
//   Funke  – Fernkampf mit dem Impulsblaster (Magazin, Nachladen, Ausweichrolle)
//   Granit – Nahkampf: Faust-Kombos, Schild (blockt von vorn, kostet Ausdauer), Ansturm, Erdstoß
//   Volta  – Luft und Blitz: Kettenblitz aus Energie, Schweben, Blitzsprung, Donnerschlag aus der Höhe
// chips: die Fähigkeiten-Leiste (taste: Beschriftung am Rechner, touch: Knopf am Handy, uhr: Name der Abklinguhr im Spiel)
// super: die Superkraft auf Q – lädt sich im Kampf auf
export const HELDEN = {
  funke: {
    id: 'funke', name: 'Funke', titel: 'The Voice of the City', farbe: '#3fd0ff', rolle: 'Ranged',
    leben: 100, panzer: 25, ruestung: 1, lauf: 5.0, renn: 8.6,
    waffe: 'FIRE ROUNDS', kraft: 'PRESSURE TANK',
    text: 'A firefighter with a fire rifle. Every hit in a row makes it glow hotter – at white heat the rifle itself turns into a flamethrower.',
    werte: { leben: 2, tempo: 3, reichweite: 4, wucht: 3 },
    tasten: ['Left click: fire rounds (hits heat the rifle, up to +50 % damage)', 'White heat: at full ember every shot is a jet of fire – it holds as long as you keep hitting, one second without a hit and it falls back', 'Right click: vent pressure – from half heat, the hotter the rifle the harder it hits (up to 400)', 'E: pressure tank – throw it far; shoot it (the hotter the rifle, the bigger the blast), hit it with the Halligan (a rocket through their line), or let a Breaker grab it', 'V: melee – Halligan tool, rips off armour', 'Space: jump, pulls up on ledges'],
    chips: [{ taste: 'RMB', name: 'Vent Pressure', touch: 'VENT', uhr: 'ablassen', symbol: 'druck' }, { taste: 'E', name: 'Pressure Tank', touch: 'TANK', uhr: 'flasche', symbol: 'flasche' }, { taste: 'Shift', name: 'Sprint', symbol: 'sprint' }],
    super: { name: 'White Heat', dauer: 0, ohneTaste: true, ansage: 'Backfire.', text: 'No key: hit again and again until the rifle glows white – then every shot is a jet of fire, for as long as you keep hitting.' },
  },
  granit: {
    id: 'granit', name: 'Granit', titel: 'The Bulwark', farbe: '#ff8a2a', rolle: 'Brawler',
    leben: 190, ruestung: 0.8, lauf: 4.4, renn: 7.4,
    waffe: 'STONE FISTS', kraft: 'GROUND SLAM',
    text: 'Fists of glowing rock. Wades right in, blocks whatever comes and hurls robots down the street.',
    werte: { leben: 5, tempo: 1, reichweite: 1, wucht: 5 },
    tasten: ['Left click: punch combo', 'Hold right click: shield', 'C: charge', 'E: ground slam (stronger from the air)', 'Blocked hits heat your fists – white-hot, the third punch grabs and throws', 'Q: Controlled Demolition'],
    chips: [{ taste: 'RMB', name: 'Shield', touch: 'SHIELD', uhr: 'schild', symbol: 'schild' }, { taste: 'C', name: 'Charge', touch: 'CHARGE', uhr: 'ansturm', symbol: 'ansturm' }, { taste: 'E', name: 'Ground Slam', touch: 'SLAM', uhr: 'erd', symbol: 'erd' }],
    super: { name: 'Controlled Demolition', dauer: 3.2, ansage: 'Three. Two. One.', text: 'Three charges into the ground, a countdown – then everything in the field goes up.' },
  },
  volta: {
    id: 'volta', name: 'Volta', titel: 'The Storm Wing', farbe: '#b48cff', rolle: 'Aerial',
    leben: 80, ruestung: 1, lauf: 5.6, renn: 5.6,   // Justin: Volta does not sprint – she flies
    waffe: 'CHAIN LIGHTNING', kraft: 'LIGHTNING ROD',
    text: 'Rides the storm. Hovers above the street while lightning jumps from robot to robot.',
    werte: { leben: 1, tempo: 5, reichweite: 4, wucht: 3 },
    tasten: ['Hold left click: chain lightning – a steady beam that jumps to two more robots', 'Hold Space: fly – lift off and stay up', 'Shift: lightning dash – untouchable for a moment; a kill in the dash makes it ready again', 'E: throw the lightning rod – sticks in walls and roofs, draws your lightning and passes it on', 'Rod into a robot: nailed to the ground, your lightning finds him and hits three times as hard', 'E again: teleport to the rod with a thunderclap', 'Q: Thunderstorm'],
    chips: [{ taste: 'Shift', name: 'Lightning Dash', touch: 'DASH', uhr: 'sprung', symbol: 'blitz' }, { taste: 'E', name: 'Rod · Teleport', touch: 'ROD', uhr: 'stab', symbol: 'stab' }],
    super: { name: 'Thunderstorm', dauer: 10, ansage: 'Here comes the storm.', text: 'A storm cloud follows her for ten seconds. Every second a bolt comes down – first at her lightning rod.' },
  },
  haken: {
    id: 'haken', name: 'Haken', titel: 'The Roof Runner', farbe: '#ffd23a', rolle: 'Mobility',
    leben: 120, ruestung: 1, lauf: 5.4, renn: 9.0,
    waffe: 'SHOTGUN', kraft: 'CHAIN PULL',
    text: 'Swings across rooftops on a grappling hook, drags robots in with the chain and cleans up up close.',
    werte: { leben: 3, tempo: 5, reichweite: 2, wucht: 4 },
    tasten: ['Left click: shotgun', 'Right click: grapple (again: let go)', 'C / E: chain pull – drags a robot in', 'R: reload', 'Q: Chain Whirl'],
    chips: [{ taste: 'RMB', name: 'Grapple', touch: 'HOOK', uhr: 'greif', symbol: 'greif' }, { taste: 'C', name: 'Chain Pull', touch: 'PULL', uhr: 'zug', symbol: 'zug' }],
    super: { name: 'Chain Whirl', dauer: 5, text: 'The chain whirls: everything nearby gets smashed. Faster, tougher.' },
  },
  frost: {
    id: 'frost', name: 'Frost', titel: 'The Winter Hand', farbe: '#9ff0ff', rolle: 'Control',
    leben: 110, ruestung: 1, lauf: 5.0, renn: 8.4,
    waffe: 'FROST BEAM', kraft: 'ICE WALL',
    text: 'Freezes robots and shatters them with icicles. Raises walls of ice and glides away on her own ice trail.',
    werte: { leben: 2, tempo: 3, reichweite: 3, wucht: 3 },
    tasten: ['Hold left click: frost beam (freezes)', 'Right click: icicle (shatters frozen robots)', 'C / E: ice trail', 'R: ice wall', 'Q: Blizzard'],
    chips: [{ taste: 'RMB', name: 'Icicle', touch: 'ICICLE', uhr: 'zapfen', symbol: 'zapfen' }, { taste: 'C', name: 'Ice Trail', touch: 'TRAIL', uhr: 'bahn', symbol: 'bahn' }, { taste: 'R', name: 'Ice Wall', touch: 'WALL', uhr: 'wand', symbol: 'wand' }],
    super: { name: 'Blizzard', dauer: 6, text: 'A storm of ice around Frost: everything in a wide radius freezes.' },
  },
  kurbel: {
    id: 'kurbel', name: 'Kurbel', titel: 'The Tinkerer', farbe: '#ff6a4d', rolle: 'Builder',
    leben: 130, ruestung: 0.9, lauf: 4.8, renn: 8.0,
    waffe: 'RIVET GUN', kraft: 'TURRET',
    text: 'Builds a turret, lays mines and gets patched up by her drone. Build smart and you never fight alone.',
    werte: { leben: 3, tempo: 2, reichweite: 4, wucht: 3 },
    tasten: ['Hold left click: rivet gun', 'Right click: deploy turret', 'C / E: lay mine (up to three)', 'R: reload', 'Q: battle suit "Iron Crank"'],
    chips: [{ taste: 'RMB', name: 'Turret', touch: 'TURRET', uhr: 'geschuetz', symbol: 'geschuetz' }, { taste: 'C', name: 'Mine', touch: 'MINE', uhr: 'mine', symbol: 'mine' }],
    super: { name: 'Iron Crank', dauer: 10, text: 'Climbs into the battle suit: heavy armor, two cannons and a stomp to enter.' },
  },
  schatten: {
    id: 'schatten', name: 'Schatten', titel: 'The Unseen', farbe: '#7dffb0', rolle: 'Sniper',
    leben: 85, ruestung: 1, lauf: 5.4, renn: 9.0,
    waffe: 'PRECISION RIFLE', kraft: 'CLOAK',
    text: 'One shot, one hit. Vanishes, leaves a decoy behind and strikes out of nowhere.',
    werte: { leben: 1, tempo: 4, reichweite: 5, wucht: 4 },
    tasten: ['Left click: precision rifle', 'Hold right click: scope (more damage)', 'C / E: cloak – a decoy distracts', 'R: reload', 'Q: Slow Motion'],
    chips: [{ taste: 'RMB', name: 'Scope', touch: 'ZOOM', uhr: 'zoom', symbol: 'zoom' }, { taste: 'C', name: 'Cloak', touch: 'CLOAK', uhr: 'tarn', symbol: 'tarn' }],
    super: { name: 'Slow Motion', dauer: 6, text: 'The world slows down. Robots and their shots crawl, Schatten does not.' },
  },
};
// 29 Dec (Justin): only Funke and Volta stay; Origami and Schwarm come next. The others are gone from the game
// (their rules still sit below until the code is cleaned out – nothing can pick them any more).
export const HELDEN_LISTE = ['funke', 'volta'];
// Im Menü wählbar. Haken, Frost, Kurbel und Schatten sind eingebaut, aber noch nicht abgestimmt (zum Ausprobieren: ?held=haken).
export const HELDEN_WAEHLBAR = ['funke', 'volta'];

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
  schaden: 9,             // je Takt am ersten Ziel (90 je Sekunde; balance 10 Dec)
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
      if (this.ruhe <= 0) this.energie = Math.min(B.max, this.energie + B.erholung * (this.ladeF || 1) * dt);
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
