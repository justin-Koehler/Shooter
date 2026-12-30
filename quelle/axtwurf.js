// Funkes geworfene Axt, ohne Bild: fliegt gerade, trifft den ersten Roboter oder die Druckflasche, bleibt kurz stecken und kommt zurück.
// Solange sie unterwegs ist, gibt es keinen Axtschlag.
import { FUNKE } from './funke.js';

export class Axtwurf {
  constructor() { this.p = { x: 0, y: 0, z: 0 }; this.d = { x: 0, y: 0, z: -1 }; this.leeren(); }
  leeren() { this.zustand = null; this.t = 0; this.weg = 0; this.dreh = 0; }
  get unterwegs() { return this.zustand !== null; }
  // o: Hand, d: Blickrichtung (Länge 1), h: was der Schlag anrichtet (Brenner.hieb)
  wirf(o, d, h) { Object.assign(this.p, { x: o.x, y: o.y, z: o.z }); Object.assign(this.d, { x: d.x, y: d.y, z: d.z }); this.h = h; this.zustand = 'fliegt'; this.t = this.weg = 0; }
  // hand: { x, y, z } wohin sie zurückkommt. Liefert { typ: 'robot', g } | { typ: 'flasche', f } | { typ: 'wand' } | { typ: 'da' } | null
  schritt(dt, raum, gegner, flaschen, hand) {
    if (!this.zustand) return null;
    const W = FUNKE.hieb.wurf, p = this.p, d = this.d; this.t += dt;
    if (this.zustand === 'steckt') { if (this.t > W.steckt) { this.zustand = 'zurueck'; this.t = 0; } return null; }
    this.dreh += dt * W.dreh;
    if (this.zustand === 'zurueck') {   // Heimweg: immer schneller, durch alles hindurch, damit sie nie verloren geht
      const x = hand.x - p.x, y = hand.y - p.y, z = hand.z - p.z, l = Math.hypot(x, y, z), s = (W.tempo + this.t * 60) * dt;
      if (l <= s + 0.8) { this.leeren(); return { typ: 'da' }; }
      p.x += x / l * s; p.y += y / l * s; p.z += z / l * s; return null;
    }
    let s = Math.min(W.tempo * dt, W.weit - this.weg), was = null;
    const wand = raum.strahl(p.x, p.y, p.z, d.x, d.y, d.z, s); if (wand) { s = wand.t; was = { typ: 'wand' }; }
    const fl = flaschen && flaschen.strahl(p, d, s + 0.2); if (fl) { s = Math.min(s, fl.t); was = { typ: 'flasche', f: fl.f }; }
    for (const g of gegner) {   // breiter als ein Schuss: die Klinge streift
      if (g.leben <= 0 || g.friedlich) continue;
      const t = Math.max(0, Math.min(s, (g.k.x - p.x) * d.x + (g.k.z - p.z) * d.z)), y = p.y + d.y * t;
      if (y < g.k.y - 0.2 || y > g.k.y + g.a.h + 0.2 || Math.hypot(p.x + d.x * t - g.k.x, p.z + d.z * t - g.k.z) > g.a.r + W.breit) continue;
      s = t; was = { typ: 'robot', g };
    }
    p.x += d.x * s; p.y += d.y * s; p.z += d.z * s; this.weg += s;
    if (was) { this.zustand = 'steckt'; this.t = 0; } else if (this.weg >= W.weit - 1e-6) { this.zustand = 'zurueck'; this.t = 0; }
    return was;
  }
}
