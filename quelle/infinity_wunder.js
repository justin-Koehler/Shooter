// Infinity: marked robots (gameplay design, chapter 17) in the fight. No picture; infinitybild.js
// draws what stands here. d: what InfinityLauf has. Everything that can feed on itself has a fixed list length.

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
export const GRENZEN = { feuer: 14, bomben: 6, nachSchuesse: 24 };

export class Wunder {
  // d: { gefecht, spieler, held, schade(w, x, z), zone(x, z, r, farbe), hinweis(text), knallBild(x, z, r), bombe? }
  constructor(d, r = Math.random) {
    this.d = d; this.r = r; this.S = d.gefecht.schlacht;
    this.feuer = []; this.bomben = []; this.spaet = []; this.kennt = new Set(); this.feuerUhr = 0; this.tief = 0;
    this.S.wandle = (g, w) => this._wandle(g, w); this.S.nachSchuss = (g, ku) => this._nachSchuss(g, ku);
  }
  weg() { this.S.wandle = null; this.S.nachSchuss = null; this.raeume(); }
  raeume() { this.feuer.length = this.bomben.length = this.spaet.length = 0; }

  // --- marks
  // gives a robot n marks out of those known on this level
  zeichne(g, ebene, n = 1, partner = null) {
    const L = Object.keys(MARKEN).filter((m) => ebene >= MARKEN[m].ab && !(m === 'verbunden' && !partner) && !(m === 'chronal' && !g.a.salve));
    if (!L.length) L.push('brennend', 'gepanzert', 'fluechtig');   // a twisted level before level 6
    g.marken = [];
    while (g.marken.length < n && L.length) g.marken.push(L.splice(Math.floor(this.r() * L.length), 1)[0]);
    if (g.marken.includes('gepanzert')) g.ruestung = Math.round((g.ruestung || 0) + g.max * 0.7);
    if (g.marken.includes('verbunden')) { g.band = partner; partner.band = g; if (!partner.marken) partner.marken = []; if (!partner.marken.includes('verbunden')) partner.marken.push('verbunden'); }
    for (const m of g.marken) if (!this.kennt.has(m)) { this.kennt.add(m); this.d.hinweis(`${MARKEN[m].name} – ${MARKEN[m].text}`); }
    return g.marken;
  }

  // Schlacht.treffe asks here for every hit: g the robot, w the damage so far
  _wandle(g, w) {
    const k = this.d.spieler.k;
    if (this.tief) return w;   // a hit made by a mark: no second round of them
    if (g.regel) w *= g.regel();   // a boss with rules of its own (infinity_bosse.js)
    if (g.marken && g.marken.includes('magnetisch') && Math.hypot(g.k.x - k.x, g.k.z - k.z) > MAGNET.ab) w *= MAGNET.f;
    if (g.band && g.band.leben > 0) { w /= 2; const h = w / (this.S.mehr || 1); this._neben(() => this.S.treffe(g.band, h, false, false, 0.5)); }
    return w;
  }
  _neben(f) { this.tief++; try { f(); } finally { this.tief--; } }

  // online, host: a hit of the partner. Only what belongs to the robot counts here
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

  // fremd: laid by the partner's world (online) – here it only hurts this player
  bombe(x, z, uhr = KNALL.warn + 0.4, fremd = false) { if (this.bomben.length >= GRENZEN.bomben) return; this.bomben.push({ x, z, uhr, fremd }); if (!fremd && this.d.bombe) this.d.bombe(x, z, uhr); }

  // a robot fell (after its points): marks that wait for it. partner: the partner's kill (host)
  tot(g, ebene, nur = '') {
    const k = g.k, G = this.d.gefecht, m = nur === 'fremd' ? [] : g.marken || [];
    if (g.band && g.band.band === g) g.band.band = null;
    if (m.includes('fluechtig')) this.bombe(k.x, k.z, KNALL.warn);
    if (m.includes('gespalten')) for (const s of [-1, 1]) if (G.schlacht.gegner.length < 24) { const n = G.setze('splitter', k.x + s * 0.8, k.z); if (n) n.marken = null; }
  }

  schritt(dt) {
    const S = this.S, d = this.d, p = d.spieler.k;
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
      this.spaet.splice(i, 1); S.schiesse(s.ku);
    }
  }
}
