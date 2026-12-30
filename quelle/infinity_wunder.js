// Infinity: marked robots (gameplay design, chapter 17) and divine laws (chapter 14) in the fight. No picture; infinitybild.js
// draws what stands here. d: what InfinityLauf has. Everything that can feed on itself runs through a budget (Kontingent)
// or a fixed list length, so no build can bring the browser down.

// The marks: what you see, what it does. ab: first level
export const MARKEN = {
  brennend: { ab: 6, farbe: 0xff7a1f, name: 'BURNING', text: 'leaves fire behind' },
  gepanzert: { ab: 6, farbe: 0xb9c6d6, name: 'PLATED', text: 'extra armour – the Halligan (V) tears it off' },
  fluechtig: { ab: 6, farbe: 0xfff04a, name: 'VOLATILE', text: 'explodes after it falls – step out of the ring' },
  gespalten: { ab: 7, farbe: 0xa45cff, name: 'SPLIT', text: 'two Crawlers come out of it' },
  magnetisch: { ab: 8, farbe: 0x39e0e0, name: 'MAGNETIC', text: 'bends rounds from afar – get close' },
  chronal: { ab: 9, farbe: 0xffd36a, name: 'CHRONAL', text: 'every shot comes a second time' },
  verbunden: { ab: 11, farbe: 0xff4fa0, name: 'LINKED', text: 'two robots share the damage' },
  umgekehrt: { ab: 12, farbe: 0x7dffb0, name: 'INVERTED', text: 'near it you weigh almost nothing' },
};
export const MAGNET = { ab: 9, f: 0.4 }, KNALL = { warn: 1.1, r: 4.5, schaden: 26 }, SCHWEBE = 8;
// Ceilings
export const GRENZEN = { feuer: 14, bomben: 6, nachSchuesse: 24, helfer: 5, zusatz: 40, zusatzJeS: 40, knalle: 5, knalleJeS: 4, zeitZiele: 40 };

// a budget: 'max' at once, refilled at 'jeS' per second
export class Kontingent {
  constructor(max, jeS) { this.max = this.n = max; this.jeS = jeS; }
  schritt(dt) { this.n = Math.min(this.max, this.n + this.jeS * dt); }
  nimm(k = 1) { if (this.n < k) return false; this.n -= k; return true; }
}

export class Wunder {
  // d: { gefecht, spieler, held, schade(w, x, z), strahl(x, y, z, g, farbe), zone(x, z, r, farbe), hinweis(text), knallBild(x, z, r), mitAxt() }
  constructor(d, r = Math.random) {
    this.d = d; this.r = r; this.S = d.gefecht.schlacht;
    this.feuer = []; this.bomben = []; this.spaet = []; this.helfer = []; this.zeit = new Map(); this.kennt = new Set();
    this.zusatz = new Kontingent(GRENZEN.zusatz, GRENZEN.zusatzJeS); this.knalle = new Kontingent(GRENZEN.knalle, GRENZEN.knalleJeS);
    this.hat = () => false; this.raub = 0; this.befehl = 0; this.faktor = () => 1; this.effekte = null; this.schlaege = 0; this.tote = 0; this.lahm = new Map(); this.groesster = 0; this.knallF = 1; this.feuerUhr = 0; this.tief = 0;
    this.S.wandle = (g, w, voll) => this._wandle(g, w, voll); this.S.nachSchuss = (g, ku) => this._nachSchuss(g, ku);
  }
  weg() { this.S.wandle = null; this.S.nachSchuss = null; this.raeume(); }
  raeume() { this.feuer.length = this.bomben.length = this.spaet.length = this.helfer.length = 0; this.zeit.clear(); for (const [g, l] of this.lahm) g.tempoF = l.alt; this.lahm.clear(); }

  // --- marks
  // gives a robot n marks out of those known on this level
  zeichne(g, ebene, n = 1, partner = null) {
    const L = Object.keys(MARKEN).filter((m) => ebene >= MARKEN[m].ab && !(m === 'verbunden' && !partner) && !(m === 'chronal' && !g.a.salve));
    if (!L.length) L.push('brennend', 'gepanzert', 'fluechtig');   // an elite room before level 6
    g.marken = [];
    while (g.marken.length < n && L.length) g.marken.push(L.splice(Math.floor(this.r() * L.length), 1)[0]);
    if (g.marken.includes('gepanzert')) g.ruestung = Math.round((g.ruestung || 0) + g.max * 0.7);
    if (g.marken.includes('verbunden')) { g.band = partner; partner.band = g; if (!partner.marken) partner.marken = []; if (!partner.marken.includes('verbunden')) partner.marken.push('verbunden'); }
    for (const m of g.marken) if (!this.kennt.has(m)) { this.kennt.add(m); this.d.hinweis(`${MARKEN[m].name} – ${MARKEN[m].text}`); }
    return g.marken;
  }

  // Schlacht.treffe asks here for every hit: g the robot, w the damage so far
  _wandle(g, w, voll) {
    const d = this.d, k = d.spieler.k;
    if (this.tief) return w;   // a hit made by a mark or a law: no second round of them
    if (g.regel) w *= g.regel();   // a boss with rules of its own (infinity_bosse.js)
    if (g.marken && g.marken.includes('magnetisch') && Math.hypot(g.k.x - k.x, g.k.z - k.z) > MAGNET.ab) w *= MAGNET.f;
    if (this.hat('g_masse')) w *= 1 + 0.6 * Math.min(1, Math.hypot(d.spieler.vx || 0, d.spieler.vz || 0) / 14);
    w *= this.faktor(); if (w > this.groesster) this.groesster = w;
    if (this.hat('g_zeit') && voll) this._langsam(g.k.x, g.k.z);
    if (this.hat('g_feuer') && this.effekte && ++this.schlaege >= 10) { this.schlaege = 0; this.effekte.sonne(g.k.x, g.k.z, { dauer: 3, r: 2.4, dps: 90 }); }
    if (g.band && g.band.leben > 0) { w /= 2; const h = w / (this.S.mehr || 1); this._neben(() => this.S.treffe(g.band, h, false, false, 0.5)); }
    if (this.raub) d.held.heile(Math.min(w, g.leben) * this.raub);
    if (this.hat('g_spiegel')) { const z = this.zeit.get(g); if (z) z.w += w * 0.4; else if (this.zeit.size < GRENZEN.zeitZiele) this.zeit.set(g, { w: w * 0.4, uhr: 0.8 }); }
    if (this.hat('g_resonanz') && (g.hall = (g.hall || 0) + 1) >= 10) { g.hall = 0; if (this.spaet.length < 2 * GRENZEN.nachSchuesse) this.spaet.push({ art: 'hall', uhr: 0.05, x: g.k.x, y: g.k.y, z: g.k.z }); }
    return w;
  }
  // Law of Time: everybody within 7 m walks at less than half speed for 2.5 s
  _langsam(x, z) {
    for (const g of this.S.gegner) if (g.leben > 0 && !g.boss && Math.hypot(g.k.x - x, g.k.z - z) < 7) { const l = this.lahm.get(g); if (l) l.uhr = 2.5; else if (this.lahm.size < 40) { this.lahm.set(g, { uhr: 2.5, alt: g.tempoF }); g.tempoF = (g.tempoF || 1) * 0.4; } }
  }
  _neben(f) { this.tief++; try { f(); } finally { this.tief--; } }

  // online, host: a hit the partner's cards have already worked on. Only what belongs to the robot counts here
  fernTreffer(g, w, von) {
    if (g.regel) w *= g.regel(von);
    if (g.band && g.band.leben > 0 && !this.tief) { w /= 2; this._neben(() => this.S.treffe(g.band, w, false, false, 0.5)); }
    return w;
  }

  // the chronal robot's shot once more, from the same spot in the same direction
  _nachSchuss(g, ku) {
    if (!g.marken.includes('chronal') || ku.nach || this.spaet.length >= GRENZEN.nachSchuesse) return;
    this.spaet.push({ art: 'schuss', uhr: 0.7, ku: { ...ku, nach: true } });
  }

  // extra rounds from (x, y, z) to the n nearest other robots in reach; returns how many
  streu(x, y, z, n, schaden, weit, ohne = null, farbe = null, durchWand = false) {
    const G = this.d.gefecht, L = this.S.gegner.filter((g) => g !== ohne && g.leben > 0).map((g) => [Math.hypot(g.k.x - x, g.k.z - z), g]).filter(([w]) => w < weit).sort((a, b) => a[0] - b[0]);
    let k = 0;
    for (const [, g] of L) {
      if (k >= n) break;
      const zy = g.k.y + g.a.h * 0.6;
      if (!durchWand && G.raum && !G.raum.sicht(x, y, z, g.k.x, zy, g.k.z, G.extra)) continue;
      if (!this.zusatz.nimm()) break;
      this._neben(() => this.S.treffe(g, schaden, false, false, 0.5)); this.d.strahl(x, y, z, g, farbe); k++;
    }
    return k;
  }
  // fremd: laid by the partner's world (online) – here it only hurts this player
  bombe(x, z, uhr = KNALL.warn + 0.4, fremd = false) { if (this.bomben.length >= GRENZEN.bomben) return; this.bomben.push({ x, z, uhr, fremd }); if (!fremd && this.d.bombe) this.d.bombe(x, z, uhr); }
  // where the reflection stands: across from the player
  _spiegel() { const s = this.d.spieler, a = (s.gier || 0) + 1.2; return [s.k.x + Math.sin(a) * 3, s.k.y + 1.4, s.k.z + Math.cos(a) * 3]; }
  knall(x, y, z, r, schaden) {
    if (!this.knalle.nimm()) return false;
    this._neben(() => this.d.gefecht.wucht(x, y + 0.5, z, r, schaden * this.knallF, 8)); this.d.knallBild(x, z, r);
    return true;
  }
  helfe(art, x, z, dauer) {
    if (this.helfer.length >= GRENZEN.helfer) this.helfer.shift();
    this.helfer.push({ art, x, y: art === 'turm' ? 1.0 : 1.5, z, uhr: dauer, takt: 0.4 });
  }

  // Law of Space: a round that hit nobody comes back in through a rift behind the nearest robot
  daneben(x, y, z, schaden) { if (this.hat('g_raum')) return this.streu(x, y, z, 1, schaden * 0.6, 60, null, 'raum', true); return 0; }

  // a robot fell (after its points): marks and laws that wait for it
  // nur: 'marken' (the partner's kill, host) – no laws of this player; 'gesetze' (this player's kill, guest) – the host's world plays the marks
  tot(g, ebene, nur = '') {
    const k = g.k, d = this.d, G = d.gefecht, m = nur === 'gesetze' ? [] : g.marken || [];
    this.zeit.delete(g);
    if (g.band && g.band.band === g) g.band.band = null;
    if (m.includes('fluechtig')) this.bombe(k.x, k.z, KNALL.warn);
    if (m.includes('gespalten')) for (const s of [-1, 1]) if (G.schlacht.gegner.length < 24) { const n = G.setze('splitter', k.x + s * 0.8, k.z); if (n) n.marken = null; }
    if (nur === 'marken') return;
    if (this.hat('g_leere') && !g.a.schwarm && this.effekte) { this.effekte.feld(k.x, k.z); d.zone(k.x, k.z, 5, [0.6, 0.3, 1.2]); }
    if (this.befehl && !g.a.schwarm && ++this.tote % 8 === 0) this.helfe('geist', k.x, k.z, 12);
  }

  schritt(dt) {
    const S = this.S, d = this.d, p = d.spieler.k;
    this.zusatz.schritt(dt); this.knalle.schritt(dt);
    // robots' marks that act all the time
    let leicht = false;
    for (const g of S.gegner) {
      if (!g.marken || g.leben <= 0) continue;
      if (g.marken.includes('brennend') && (!g.brandOrt || Math.hypot(g.k.x - g.brandOrt[0], g.k.z - g.brandOrt[1]) > 1.6) && g.k.y < 0.6) {
        g.brandOrt = [g.k.x, g.k.z];
        const f = S.feuerfeld(g.k.x, g.k.z, 0.9, 3.5, 0, true); this.feuer.push(f);
        if (this.feuer.length > GRENZEN.feuer) this.feuer.shift().t = 0;
      }
      if (g.marken.includes('umgekehrt') && Math.hypot(g.k.x - p.x, g.k.z - p.z) < SCHWEBE) leicht = true;
    }
    if (leicht && !p.boden) p.vy = Math.min(9, p.vy + 14 * dt);   // gravity is 20: a third is left
    this.leicht = leicht;
    this.feuer = this.feuer.filter((f) => f.t > 0);
    this.feuerUhr -= dt;
    if (this.feuerUhr <= 0 && p.y < 0.8 && this.feuer.some((f) => Math.hypot(p.x - f.x, p.z - f.z) < f.r)) { this.feuerUhr = 0.5; d.schade(4, p.x, p.z); }
    for (let i = this.bomben.length - 1; i >= 0; i--) {
      const b = this.bomben[i]; if (!b.ruf) { b.ruf = true; d.zone(b.x, b.z, KNALL.r, [1.6, 1.3, 0.2], KNALL.warn); }
      if ((b.uhr -= dt) > 0) continue;
      this.bomben.splice(i, 1); d.knallBild(b.x, b.z, KNALL.r);
      if (!b.fremd) this._neben(() => d.gefecht.wucht(b.x, 0.6, b.z, KNALL.r, 120, 9));
      const w = Math.hypot(p.x - b.x, p.z - b.z); if (w < KNALL.r && p.y < 3) d.schade(KNALL.schaden * (1 - 0.5 * w / KNALL.r), b.x, b.z);
    }
    for (let i = this.spaet.length - 1; i >= 0; i--) {
      const s = this.spaet[i]; if ((s.uhr -= dt) > 0) continue;
      this.spaet.splice(i, 1);
      if (s.art === 'schuss') S.schiesse(s.ku); else this.knall(s.x, s.y, s.z, 4.5, 60);
    }
    for (const [g, z] of this.zeit) if ((z.uhr -= dt) <= 0) { this.zeit.delete(g); if (g.leben > 0) { this._neben(() => S.treffe(g, z.w / (S.mehr || 1), false, false, 0.2)); d.strahl(...this._spiegel(), g, 'ich'); } }
    for (const [g, l] of this.lahm) if ((l.uhr -= dt) <= 0 || g.leben <= 0) { this.lahm.delete(g); g.tempoF = l.alt; }
    for (let i = this.helfer.length - 1; i >= 0; i--) {
      const h = this.helfer[i]; if ((h.uhr -= dt) <= 0) { this.helfer.splice(i, 1); continue; }
      if (h.art !== 'turmfest') { const l = Math.hypot(p.x - h.x, p.z - h.z); if (l > 4) { h.x += (p.x - h.x) / l * 6 * dt; h.z += (p.z - h.z) / l * 6 * dt; } }
      if ((h.takt -= dt) <= 0) { h.takt = 0.4; this.streu(h.x, h.y, h.z, 1, (h.art === 'turm' ? 22 : 16) * this.faktor(), 24, null, h.art); }
    }
  }
}
