// LIVING RESONANCE (Regeln, ohne Grafik; Justin, 30. Dezember, 21:13, und Chalks Text von 22:00, Abschnitt 9): Die Stadt merkt, wer vorbeigeht.
// Nichts davon braucht eine Taste, bewegt die Kamera, hilft im Kampf oder meldet sich. resonanzbild.js malt es, resonanzplan.js sagt, wo was steht.
// NEUER HELD: eine Zeile in TATEN, dazu je Tat eine Funktion in resonanzbild.js. NEUER ORT: Eintrag in resonanzplan.js.
export const RESONANZ = {
  pause: [9, 16], zuerst: 3,      // Sekunden zwischen zwei Reaktionen (Justins Richtwert: 10 bis 20 beim Erkunden), die erste früher
  chalk: [30, 50],                // Chalks lebende Graffitis seltener (Justin, 31. Dezember)
  weit: 13, blick: 0.45,          // so nah, und so weit in Blickrichtung (Kosinus)
  ruht: 80,                       // derselbe Ort ruht danach so lange
  kampf: 6,                       // nach einem Kampf bleibt es so lange still
};
// braucht: Art des Ortes; dauer: Sekunden; weit: eigene Reichweite; ueberall: braucht keinen festen Ort (resonanzspiel sucht Wand oder freien Boden); ruht: so viele Sekunden frühestens wieder
export const TATEN = {
  chalk: {
    zebra: { braucht: 'zebra', dauer: 4.5 }, hydrant: { braucht: 'hydrant', dauer: 4 }, muell: { braucht: 'muell', dauer: 4 }, bart: { braucht: 'plakat', dauer: 6 }, still: { braucht: 'vermisst', dauer: 6, weit: 7 },
    briefkasten: { braucht: 'briefkasten', dauer: 4 }, deckel: { braucht: 'deckel', dauer: 4 }, scheibe: { braucht: 'schaufenster', dauer: 7 }, riss: { braucht: 'riss', dauer: 3.5 }, spiegel: { braucht: 'pfuetze', dauer: 4 },
    dino: { ueberall: 'boden', dauer: 6 }, katze: { ueberall: 'wand', dauer: 14 },
  },
  funke: {
    hydrant: { braucht: 'hydrant', dauer: 4 }, loeschzug: { braucht: 'loeschzug', dauer: 3, weit: 11 }, streife: { braucht: 'streife', dauer: 3, weit: 11 }, pfuetze: { braucht: 'pfuetze', dauer: 4.5, weit: 8 },
    scheibe: { braucht: 'schaufenster', dauer: 6, weit: 9 }, kerzen: { braucht: 'kerzen', dauer: 8, weit: 9 }, melder: { braucht: 'schaufenster', dauer: 3.5, weit: 10 }, sprinkler: { braucht: 'kuebel', dauer: 5 },
    spuren: { ueberall: 'boden', dauer: 7 }, funk: { ueberall: 'luft', dauer: 1.6 },
  },
  ori: {
    kraniche: { braucht: 'zeitung', dauer: 7 }, kroete: { braucht: 'karton', dauer: 8 }, schwaene: { braucht: 'cafe', dauer: 7 }, froesche: { braucht: 'cafe', dauer: 5 }, falter: { braucht: 'briefkasten', dauer: 7 },
    wurm: { braucht: 'muell', dauer: 7 }, blumen: { braucht: 'obst', dauer: 7 }, fuchs: { braucht: 'plakat', dauer: 7 }, boot: { braucht: 'pfuetze', dauer: 8 }, kueken: { braucht: 'tuete', dauer: 8 },
    schwarm: { ueberall: 'weg', dauer: 14, ruht: 40 },
  },
};

export class Resonanz {
  // orte: [{ art, x, z, … }]; r: Zufall 0 bis 1
  constructor(orte, r = Math.random) { this.orte = orte; this.r = r; this.neu(); }
  neu() { this.uhr = RESONANZ.zuerst; this.zeit = 0; this.held = null; this.zuletzt = {}; this.ruhe = new Map(); this.laeuft = 0; }
  // p: { x, z, dx, dz } Ort und Blick; kampf: Gegner da; ueberall(art): Ort oder null. Liefert { tat, ort, dauer } oder null
  schritt(dt, held, p, kampf = false, ueberall = () => null) {
    this.zeit += dt; const T = TATEN[held]; if (held !== this.held) { this.held = held; this.uhr = Math.min(this.uhr, RESONANZ.zuerst); }
    if (!T) return null; if (kampf) { this.uhr = Math.max(this.uhr, RESONANZ.kampf); return null; }
    if ((this.uhr -= dt) > 0) return null;
    // erst die Taten, die am längsten nicht zu sehen waren
    const L = Object.keys(T).sort((a, b) => (this.zuletzt[a] ?? -1) - (this.zuletzt[b] ?? -1) || (T[a].ueberall ? 1 : 0) - (T[b].ueberall ? 1 : 0));
    for (const tat of L) {
      const t = T[tat]; if (t.ruht && this.zeit - (this.zuletzt[tat] ?? -1e9) < t.ruht) continue; const ort = t.ueberall ? ueberall(t.ueberall, tat) : this._ort(t, p); if (!ort) continue;
      this.zuletzt[tat] = this.zeit; if (!t.ueberall) this.ruhe.set(ort, this.zeit + RESONANZ.ruht); const [a, b] = RESONANZ[held] || RESONANZ.pause; this.uhr = a + (b - a) * this.r(); return { tat, ort, dauer: t.dauer };
    }
    this.uhr = 0.4; return null;
  }
  _ort(t, p) {
    let best = null, w = t.weit || RESONANZ.weit;
    for (const o of this.orte) {
      if (o.art !== t.braucht || (this.ruhe.get(o) || 0) > this.zeit || (o.da && !o.da())) continue;
      const x = o.x - p.x, z = o.z - p.z, l = Math.hypot(x, z); if (l > w || l < 1 || (x * p.dx + z * p.dz) / l < RESONANZ.blick) continue;
      if (o.a !== undefined && o.wand && x * Math.sin(o.a) + z * Math.cos(o.a) > -0.5) continue;   // an einer Wand: nur von vorn zu sehen
      w = l; best = o;
    }
    return best;
  }
}
