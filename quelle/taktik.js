// The robots' squad brain: pure rules, no pictures. Runs a few times a second for the whole field and gives each robot a job.
// Ideas from how shooters make enemies feel clever (F.E.A.R., Halo, DOOM 2016):
//  - a squad, not lone fighters: one keeps you busy, the others spread around you (flanking slots)
//  - more than one target: some go for the people you protect, so you have to choose – but the Legion never shoots
//    at citizens (bible): it walks up and takes them along, politely; a Walker pair comes for Oskar
//  - they only know what they saw: unseen robots go to where you were last seen and search there
//  - they value their life: a badly hurt Walker falls back out of your sight, then returns ("smart mistake": it runs in the open)
//  - they react to danger: they leave burning ground and sidestep when you aim at them
//  - they say what they do (barks), so the player can read the plan – polite, as the bible's clearance crew
//  - fairness stays: at most three fire at once (gefuehl.js), the first shot after losing you misses
export const TAKTIK = {
  takt: 0.4,              // seconds between two plans
  ring: [0, 60, -60, 115, -115, 165],   // flanking slots: degrees around the player, 0 = the side the squad comes from
  auftrag: 0.35,          // share of the Walkers that go for the protected people (a crowd) …
  auftragFern: 0.6,       // … when the player is far from them (more than 'fern' metres)
  fern: 18,
  wissenAlt: 5,           // after this long without contact the squad learns again where you are (noise, scans)
  suchen: 7,              // search radius around the last known spot
  rueckzug: 0.35,         // a Walker below this share of life+armour falls back …
  rueckzugZeit: 3.5,      // … for so long (seconds), once
  ausweichen: { winkel: 0.07, weit: 32, chance: 0.35, klug: 0.6, zeit: 0.35, pause: 2.5, tempo: 2.4 },
  ruf: 3.2,               // seconds between two barks of the whole squad
};

export const RUFE = {
  flanke: ['Moving around you. Please hold still.', 'Second crew, take the left side.', 'Surrounding the obstruction.'],
  auftrag: ['Securing the civilians. Please do not resist.', 'Civilians located. Proceeding.'],
  begleiter: ['Civilian located. Please remain calm, sir.', 'The technician is not authorised to be here.'],
  rueckzug: ['Unit damaged. Withdrawing.', 'Falling back. Please wait.'],
  suche: ['Last position reached. Searching.', 'Where did you go? Please come out.'],
  feuer: ['Fire on the ground. Avoiding.'],
};

const winkel = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

export class Trupp {
  constructor(r = Math.random) {
    this.r = r; this.uhr = 0; this.zeit = 0;
    this.wissen = null;      // { x, z, t } last known position of the player (shared by the squad)
    this.rufUhr = 0;
  }

  _ruf(e, g, art) {
    if (this.rufUhr > 0) return;
    const L = RUFE[art];
    this.rufUhr = TAKTIK.ruf;
    e.push({ typ: 'ruft', g, art, text: L[Math.floor(this.r() * L.length) % L.length] });
  }

  // S: the battle (gegner, schuetzlinge, raum, klug, felder), held: the player (x, z, dx, dz = look direction), e: event list
  plane(dt, S, held, e) {
    this.zeit += dt; this.rufUhr -= dt;
    const G = S.gegner.filter((g) => g.leben > 0 && g.zustand === 'jagt' && !g.boss && g.art !== 'koloss');
    // what the squad knows: anyone who sees the player tells the rest
    if (G.some((g) => g.sieht)) this.wissen = { x: held.x, z: held.z, t: this.zeit };
    else if (!this.wissen || this.zeit - this.wissen.t > TAKTIK.wissenAlt) this.wissen = { x: held.x, z: held.z, t: this.zeit, neu: true };
    // per-robot reactions every frame: burning ground, aimed at
    for (const g of G) this._reagiere(g, dt, S, held, e);
    this.uhr -= dt;
    if (this.uhr > 0) return;
    this.uhr = TAKTIK.takt;
    this._auftraege(G, S, held, e);
    this._flanken(G, held, e);
    for (const g of G) if (g.art === 'laeufer') this._rueckzug(g, S, held, e);
  }

  // who goes for the protected people (Oskar, the crowd at the monument)
  _auftraege(G, S, held, e) {
    const L = (S.schuetzlinge || []).filter((s) => !s.tot);
    for (const g of G) if (g.auftrag && !L.includes(g.auftrag)) g.auftrag = null;
    if (!L.length) return;
    const kandidaten = G.filter((g) => g.art === 'laeufer');
    for (const s of L) {
      const fern = Math.hypot(held.x - s.x, held.z - s.z) > TAKTIK.fern;
      const jetzt = kandidaten.filter((g) => g.auftrag === s);
      // one person (Oskar): always a pair; just freed: they back off; being taken: the escort stays as it is
      const soll = s.abfuehren ? (s.ruhe ? 0 : s.gefangen ? jetzt.length : Math.min(2, kandidaten.length))
        : Math.round(kandidaten.length * (fern ? TAKTIK.auftragFern : TAKTIK.auftrag) / L.length);
      if (jetzt.length < soll) {
        // the nearest free ones take the job
        // for someone being led away, the ones at the crowd may switch over (the pair that takes them)
        const frei = kandidaten.filter((g) => !g.auftrag || (s.abfuehren && g.auftrag !== s && !g.auftrag.abfuehren)).sort((a, b) => Math.hypot(a.k.x - s.x, a.k.z - s.z) - Math.hypot(b.k.x - s.x, b.k.z - s.z));
        for (const g of frei.slice(0, soll - jetzt.length)) { g.auftrag = s; g.platz = null; if (g.art !== 'krabbler' && s.wer !== 'generator') this._ruf(e, g, s.wer === 'leute' ? 'auftrag' : 'begleiter'); }
      } else if (jetzt.length > soll + (s.abfuehren ? 0 : 1)) for (const g of jetzt.slice(soll)) g.auftrag = null;
    }
  }

  // flanking: the fighters against the player take slots around him, starting on the side they come from
  _flanken(G, held, e) {
    const F = G.filter((g) => g.art === 'laeufer' && !g.auftrag && !(g.rueck > 0) && g.rolle !== 'sichert');
    if (!F.length) { for (const g of G) g.platz = null; return; }
    let mx = 0, mz = 0;
    for (const g of F) { mx += g.k.x; mz += g.k.z; }
    const vorn = Math.atan2(mx / F.length - held.x, mz / F.length - held.z);
    // nearest slot for each, in order of distance, so they do not cross paths
    const frei = TAKTIK.ring.slice(0, Math.max(1, F.length)).map((w) => vorn + w * Math.PI / 180);
    const sortiert = F.slice().sort((a, b) => Math.hypot(a.k.x - held.x, a.k.z - held.z) - Math.hypot(b.k.x - held.x, b.k.z - held.z));
    let neu = false;
    for (const g of sortiert) {
      const meins = Math.atan2(g.k.x - held.x, g.k.z - held.z);
      let best = 0, bw = Infinity;
      frei.forEach((w, i) => { const d = Math.abs(winkel(w - meins)); if (d < bw) { bw = d; best = i; } });
      const w = frei.splice(best, 1)[0] ?? meins, R = (g.a.halte || 15) * (g.drinnen ? 0.25 : 1);
      if (bw > 0.6) neu = true;
      g.platz = { x: held.x + Math.sin(w) * R, z: held.z + Math.cos(w) * R };
      if (!frei.length) frei.push(...TAKTIK.ring.map((x) => vorn + x * Math.PI / 180));
    }
    if (neu && F.length >= 2) this._ruf(e, sortiert[1], 'flanke');
  }

  // hurt badly: fall back out of the player's sight (once), then come back
  _rueckzug(g, S, held, e) {
    if (g.rueck > 0 || g.zurueckGewesen) return;
    const max = g.a.leben + (g.a.ruestung || 0);
    if ((g.leben + (g.ruestung || 0)) / max > TAKTIK.rueckzug || !g.sieht) return;
    // look for a spot 8–12 m away, away from the player, that he cannot see
    const weg = Math.atan2(g.k.x - held.x, g.k.z - held.z);
    let ort = null;
    for (const d of [0, 0.7, -0.7, 1.4, -1.4]) {
      const w = weg + d, x = g.k.x + Math.sin(w) * 10, z = g.k.z + Math.cos(w) * 10;
      if (!S.raum || !S.raum.sicht || !S.raum.sicht(held.x, 1.6, held.z, x, 1.2, z)) { ort = { x, z }; break; }
    }
    if (!ort) ort = { x: g.k.x + Math.sin(weg) * 10, z: g.k.z + Math.cos(weg) * 10 };
    g.rueck = TAKTIK.rueckzugZeit; g.rueckOrt = ort; g.zurueckGewesen = true; g.platz = null;
    this._ruf(e, g, 'rueckzug');
  }

  // every frame: leave burning ground, sidestep when the player aims at it
  _reagiere(g, dt, S, held, e) {
    if (g.rueck > 0) g.rueck -= dt;
    if (g.weich > 0) g.weich -= dt;
    g.weichPause = Math.max(0, (g.weichPause || 0) - dt);
    g.flieht = null;
    if (S.felder && S.felder.length && !g.a.flug) for (const f of S.felder) {
      const d = Math.hypot(g.k.x - f.x, g.k.z - f.z);
      if (d < f.r + 1.2) { g.flieht = { x: (g.k.x - f.x) / (d || 1), z: (g.k.z - f.z) / (d || 1) }; if (g.art === 'laeufer') this._ruf(e, g, 'feuer'); break; }
    }
    const A = TAKTIK.ausweichen;
    if (g.art !== 'laeufer' || !g.sieht || g.weichPause > 0 || held.dx === undefined) return;
    const vx = g.k.x - held.x, vz = g.k.z - held.z, l = Math.hypot(vx, vz);
    if (l > A.weit || l < 2) return;
    const dl = Math.hypot(held.dx, held.dz) || 1, c = (vx * held.dx + vz * held.dz) / (l * dl);
    if (Math.acos(Math.max(-1, Math.min(1, c))) > A.winkel + 1 / l) return;
    g.weichPause = A.pause;
    if (this.r() > (S.klug ? A.klug : A.chance)) return;
    const s = this.r() < 0.5 ? 1 : -1;
    g.weich = A.zeit; g.weichDir = { x: -vz / l * s, z: vx / l * s };
  }

  // Where an unseen robot should go: the last known spot, and around it when it has been reached.
  suchOrt(g) {
    const W = this.wissen;
    if (!W) return null;
    const d = Math.hypot(W.x - g.k.x, W.z - g.k.z);
    if (d > 3) return { x: W.x, z: W.z };
    if (!g.suchPunkt || Math.hypot(g.suchPunkt.x - g.k.x, g.suchPunkt.z - g.k.z) < 1.5 || g.suchFuer !== W.t) {
      const a = this.r() * Math.PI * 2, R = 2 + this.r() * TAKTIK.suchen;
      g.suchPunkt = { x: W.x + Math.sin(a) * R, z: W.z + Math.cos(a) * R }; g.suchFuer = W.t;
    }
    return g.suchPunkt;
  }
}
