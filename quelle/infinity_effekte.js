// FRACTURE: what the big cards and fusions set loose in the world – the thrown axe, the axes of the firestorm, wandering
// fire suns, gravity fields. No picture (infinitybild.js draws the lists). Everything has a ceiling: number, jumps, lifetime.
export const DECKEL = { sonnen: 3, felder: 4, spruenge: 6, aexte: 3, faktor: 8, kette: 8 };
const AXT_TEMPO = 28, AXT_WEIT = 24;

export class Effekte {
  // d: { gefecht, spieler, wunder, blitz(x, y, z, art) } – wunder: marks and laws (infinity_wunder.js), its _neben keeps hits from feeding on themselves
  constructor(d) { this.d = d; this.S = d.gefecht.schlacht; this.leeren(); }
  leeren() { this.sonnen = []; this.felder = []; this.wurf = null; this.kreis = 0; this.dreh = 0; this.kreisUhr = 0; }
  _treffe(g, w, k, stoss = null) { this.d.wunder._neben(() => this.S.treffe(g, w * k, false, false, 1, stoss)); }
  naechster(x, z, weit, ohne = null) {
    let b = null, bw = weit;
    for (const g of this.S.gegner) { if (g.leben <= 0 || g.friedlich || (ohne && ohne.has(g))) continue; const w = Math.hypot(g.k.x - x, g.k.z - z); if (w < bw) { bw = w; b = g; } }
    return b;
  }
  // --- Valkyrie: flies out, hits everybody on its way, comes back. bumerang: jumps from robot to robot first
  wirf(o, d, { schaden, brand = 3, bumerang = false, je = 1 }) {
    if (this.wurf) return false;
    const l = Math.hypot(d.x, d.y, d.z) || 1;
    this.wurf = { x: o.x, y: o.y, z: o.z, dx: d.x / l, dy: d.y / l, dz: d.z / l, weg: 0, schaden, brand, je, sprung: bumerang ? DECKEL.spruenge : 0, n: 0, da: new Set(), ziel: null, heim: false, t: 0 };
    return true;
  }
  ruf() { if (this.wurf && !this.wurf.heim) { this.wurf.heim = true; this.wurf.da.clear(); } }
  _axt(dt) {
    const w = this.wurf, p = this.d.spieler.k, G = this.d.gefecht; w.t += dt;
    if (w.t > 6) { this.wurf = null; return 'da'; }
    if (w.heim || w.ziel) {
      if (w.ziel && w.ziel.leben <= 0 && !w.heim) { w.ziel = this.naechster(w.x, w.z, 14, w.da); if (!w.ziel) this.ruf(); }
      const [x, y, z] = w.heim ? [p.x, p.y + 1.3, p.z] : [w.ziel.k.x, w.ziel.k.y + w.ziel.a.h * 0.6, w.ziel.k.z], l = Math.hypot(x - w.x, y - w.y, z - w.z);
      if (w.heim && l < 1.4) { this.wurf = null; return 'da'; }
      if (l > 0.01) { w.dx = (x - w.x) / l; w.dy = (y - w.y) / l; w.dz = (z - w.z) / l; }
    }
    const s = AXT_TEMPO * (w.heim ? 1.25 : 1) * dt;
    if (!w.heim && G.raum && G.raum.strahl) { const t = G.raum.strahl(w.x, w.y, w.z, w.dx, w.dy, w.dz, s + 0.3); if (t) { this.d.blitz(w.x, w.y, w.z, 'wand'); this.ruf(); } }
    w.x += w.dx * s; w.y = Math.max(0.3, w.y + w.dy * s); w.z += w.dz * s; w.weg += s;
    for (const g of this.S.gegner) {
      if (g.leben <= 0 || g.friedlich || w.da.has(g) || Math.hypot(g.k.x - w.x, g.k.z - w.z) > g.a.r + 1.1 || w.y < g.k.y - 0.6 || w.y > g.k.y + g.a.h + 0.8) continue;
      w.da.add(g); const f = Math.min(DECKEL.faktor, w.je ** w.n);
      this._treffe(g, w.schaden, f, { x: w.dx * 6, z: w.dz * 6, y: 2 }); this.S.zuende(g, w.brand); this.d.blitz(w.x, w.y, w.z, 'axt');
      if (w.n < w.sprung && !w.heim) { w.n++; w.ziel = this.naechster(w.x, w.z, 14, w.da); if (!w.ziel) this.ruf(); }
    }
    if (!w.heim && !w.ziel && w.weg > AXT_WEIT) this.ruf();
    return null;
  }
  // --- a sun of fire that wanders after the robots
  sonne(x, z, { dauer = 5, r = 3, dps = 150 } = {}) { if (this.sonnen.length >= DECKEL.sonnen) this.sonnen.shift(); this.sonnen.push({ x, z, uhr: dauer, r, dps, takt: 0 }); }
  // --- a short pull towards (x, z)
  feld(x, z, { dauer = 1.6, r = 7 } = {}) { if (this.felder.length >= DECKEL.felder) this.felder.shift(); this.felder.push({ x, z, uhr: dauer, r, takt: 0 }); }

  // kreisen: White Heat with the firestorm card. faktor: the run's damage factor. Returns 'da' when the axe is back
  schritt(dt, kreisen, faktor = 1) {
    const S = this.S, p = this.d.spieler.k; this.faktor = faktor;
    for (let i = this.sonnen.length - 1; i >= 0; i--) {
      const s = this.sonnen[i]; if ((s.uhr -= dt) <= 0) { this.sonnen.splice(i, 1); continue; }
      const g = this.naechster(s.x, s.z, 30); if (g) { const l = Math.hypot(g.k.x - s.x, g.k.z - s.z); if (l > 0.3) { const v = Math.min(l, 6 * dt); s.x += (g.k.x - s.x) / l * v; s.z += (g.k.z - s.z) / l * v; } }
      if ((s.takt -= dt) > 0) continue; s.takt = 0.25;
      for (const q of S.gegner) if (q.leben > 0 && !q.friedlich && Math.hypot(q.k.x - s.x, q.k.z - s.z) < s.r + q.a.r) { this._treffe(q, s.dps * 0.25, faktor); S.zuende(q, 2); }
    }
    for (let i = this.felder.length - 1; i >= 0; i--) {
      const f = this.felder[i]; if ((f.uhr -= dt) <= 0) { this.felder.splice(i, 1); continue; }
      if ((f.takt -= dt) > 0) continue; f.takt = 0.4; let n = 0;
      for (const o of S.gegner) if (n < 8 && o.leben > 0 && Math.hypot(o.k.x - f.x, o.k.z - f.z) < f.r && S.ziehe(o, f.x, f.z, 9, 1.2)) n++;
    }
    this.kreis = kreisen ? DECKEL.aexte : 0; this.dreh += dt * 5;
    if (kreisen && (this.kreisUhr -= dt) <= 0) {
      this.kreisUhr = 0.3;
      for (const g of S.gegner) if (g.leben > 0 && !g.friedlich && Math.abs(g.k.y - p.y) < 3) { const l = Math.hypot(g.k.x - p.x, g.k.z - p.z); if (l < 4 + g.a.r) { this._treffe(g, 60, faktor); S.zuende(g, 2); } }
    }
    return this.wurf ? this._axt(dt) : null;
  }
}
