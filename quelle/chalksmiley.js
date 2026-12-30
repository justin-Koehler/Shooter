// Chalks kleine Smileys (Justin, 30. Dezember, 19:57 bis 19:59): Fällt ein Gegner auf der Farbe, hüpft aus dem Klecks ein Smiley los,
// springt den nächsten Gegner an und platzt dort als frische Farbe. Regeln ohne Grafik; Bild: chalksmileybild.js, Verbindung: chalkspiel.js. Zahlen eigen
export const SMILEY = { max: 3, dauer: 8, schluepft: 0.45, lauf: 6.5, hopp: 3.4, sucht: 22, sprung: { ab: 3.4, hoch: 5.2, tempo: 8.5 }, schaden: 30, radius: 1.5, folgt: 2.4 };

export class Smileys {
  constructor() { this.L = []; this.nr = 0; }
  neu() { this.L.length = 0; }
  // Liefert den neuen Smiley oder null, wenn schon genug unterwegs sind
  dazu(x, y, z, gier = 0) {
    if (this.L.length >= SMILEY.max) return null;
    const s = { nr: this.nr++, k: { x, y: y + 0.05, z, vy: 2.5, r: 0.24, h: 0.5, boden: false }, t: 0, rest: SMILEY.dauer, gier, vx: 0, vz: 0, ziel: null, springt: false };
    this.L.push(s); return s;
  }
  // z: { gegner, chef: { x, z, ziel } oder null (Doodle), bewege(k, dx, dz, dt) } → Ereignisse { typ: 'hopp' | 'sprung' | 'platzt', s, g }
  schritt(dt, z) {
    const aus = [], S = SMILEY;
    for (const s of [...this.L]) {
      const k = s.k; s.t += dt; if (!z.chef) s.rest -= dt;   // solange Doodle da ist, bleiben sie bei ihm
      if (s.rest <= 0 || k.y < -20) { this._weg(s, null, aus); continue; }
      if (s.t < S.schluepft) { z.bewege(k, 0, 0, dt); continue; }
      const gilt = (g) => g && g.leben > 0 && !g.friedlich && !g.inHand && !(g.a.flug > 1);
      if (!gilt(s.ziel) || (s.neuUhr = (s.neuUhr || 0) - dt) <= 0) {
        s.neuUhr = 0.5; let best = z.chef && gilt(z.chef.ziel) ? z.chef.ziel : null, weit = S.sucht;
        if (!best) for (const g of z.gegner) { if (!gilt(g)) continue; const d = Math.hypot(g.k.x - k.x, g.k.z - k.z) + (this.L.some((q) => q !== s && q.ziel === g) ? 4 : 0); if (d < weit) { weit = d; best = g; } }
        s.ziel = best;
      }
      const g = s.ziel, p = g ? g.k : z.chef; let dx = 0, dz = 0, d = 0;
      if (p) { dx = p.x - k.x; dz = p.z - k.z; d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d; s.gier = Math.atan2(dx, dz); }
      if (g && d < k.r + g.a.r + 0.25 && k.y < g.k.y + g.a.h && k.y + k.h > g.k.y) { this._weg(s, g, aus); continue; }
      if (k.boden) {
        const nah = g && d < S.sprung.ab, geht = p && (g || d > S.folgt); s.springt = !!nah; k.vy = nah ? S.sprung.hoch : S.hopp; k.boden = false;
        const v = nah ? S.sprung.tempo : geht ? S.lauf : 0; s.vx = dx * v; s.vz = dz * v; aus.push({ typ: nah ? 'sprung' : 'hopp', s });
      }
      z.bewege(k, s.vx * dt, s.vz * dt, dt);
    }
    return aus;
  }
  _weg(s, g, aus) { this.L.splice(this.L.indexOf(s), 1); aus.push({ typ: 'platzt', s, g }); }
}
