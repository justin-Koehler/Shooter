// Riding along: things that move (cars, train cars) as solid boxes in Raum.mobil, and a body that stands in or on one and goes with it,
// turns included. The body keeps its own rules (walking, jumping); before its step it is carried by exactly what its ground moved.
import { schraegerKasten, setzeKasten } from './kollision.js';

// teile: [x0, x1, y0, y1, z0, z1] in the thing's own space, x forward, y up from its ground. Pose: middle (x, z), y, direction (c, s) of x.
export class Traeger {
  constructor(teile, extra = {}) {
    this.roh = teile; this.teile = teile.map(([x0, x1, , , z0, z1, art]) => schraegerKasten(0, 0, x1 - x0, z1 - z0, 0, 0, 1, { art: 'stahl', stahl: true, mobil: true, teil: art })); this.hl = Math.max(...teile.map((t) => Math.max(-t[0], t[1]))); this.hb = Math.max(...teile.map((t) => Math.max(-t[4], t[5]))); this.hoch = Math.max(...teile.map((t) => t[3]));
    this.x = this.y = this.z = this.a = this.px = this.py = this.pz = this.pa = this.vx = this.vz = 0; this.da = false; Object.assign(this, extra);
  }
  // new pose; dt = 0: put there, nobody comes along. boxes: also move the solid parts (only needed near bodies)
  stelle(x, y, z, a, dt, kaesten = true) {
    if (dt > 0 && this.da) { this.px = this.x; this.py = this.y; this.pz = this.z; this.pa = this.a; this.vx = (x - this.x) / dt; this.vz = (z - this.z) / dt; } else { this.px = x; this.py = y; this.pz = z; this.pa = a; this.vx = this.vz = 0; }
    this.x = x; this.y = y; this.z = z; this.a = a; this.da = true; if (!kaesten) return; const c = Math.cos(a), s = Math.sin(a), r = this.roh; this.x0 = this.z0 = Infinity; this.x1 = this.z1 = -Infinity; this.y0 = y - 0.3; this.y1 = y + this.hoch;
    for (let i = 0; i < r.length; i++) { const t = r[i], u = (t[0] + t[1]) / 2, v = (t[4] + t[5]) / 2, b = setzeKasten(this.teile[i], x + u * c - v * s, z + u * s + v * c, c, s, a, y + t[2], y + t[3]); if (b.x0 < this.x0) this.x0 = b.x0; if (b.x1 > this.x1) this.x1 = b.x1; if (b.z0 < this.z0) this.z0 = b.z0; if (b.z1 > this.z1) this.z1 = b.z1; }
  }
  u(k) { return (k.x - this.x) * Math.cos(this.a) + (k.z - this.z) * Math.sin(this.a); }
  v(k) { return -(k.x - this.x) * Math.sin(this.a) + (k.z - this.z) * Math.cos(this.a); }
}

// one body (the player: Spieler with k, gier, vx, vz, augeY). vor(dt) after everything has moved, nach() after the body's own step.
export class Mitfahrt {
  constructor(raum, spieler) { this.raum = raum; this.s = spieler; this.auf = null; this.luft = 0; }
  _los(schwung) { const g = this.auf, s = this.s; this.auf = null; if (g && schwung) { s.vx += g.vx; s.vz += g.vz; if (Math.hypot(g.vx, g.vz) > 4) s.schwungUhr = 0.9; } }
  vor() {
    const g = this.auf, s = this.s, k = s.k; this.raum.nurMobil = false; k.faehrt = false; if (!g) return; if (!g.da || s.flug) { this._los(false); return; }
    const w = g.a - g.pa, c = Math.cos(w), d = Math.sin(w), x = k.x - g.px, z = k.z - g.pz, y = g.y - g.py; if (Math.hypot(x, z) > g.hl + 6) { this._los(false); return; }   // was put somewhere else
    k.faehrt = true; k.x = g.x + x * c - z * d; k.z = g.z + x * d + z * c; k.y += y; if (s.augeY !== undefined) s.augeY += y;
    if (w) { s.gier -= Math.atan2(d, c); const vx = s.vx, vz = s.vz; s.vx = vx * c - vz * d; s.vz = vx * d + vz * c; }
    // well inside a closed car the city outside is not touched, whatever the curve does
    this.raum.nurMobil = !!(g.raum && g.zu && Math.abs(g.v(k)) < g.hb && k.y > g.y + g.raum[0] - 0.3 && k.y < g.y + g.raum[1] - 0.5);
  }
  nach() {
    this.raum.nurMobil = false; const s = this.s, k = s.k, g = this.auf; if (s.flug) { this.auf = null; return; }
    if (k.boden) { const n = k.traeger && k.traeger.da ? k.traeger : null; if (n !== g) { if (n && !g && this.luft > 0.05) { s.vx -= n.vx; s.vz -= n.vz; } this.auf = n; } this.luft = 0; return; }
    this.luft += 1 / 60; if (g && (Math.abs(g.u(k)) > g.hl + 0.6 || Math.abs(g.v(k)) > g.hb + 0.35 || k.y > g.y + g.hoch + 5 || k.y < g.y - 0.6)) this._los(true);
  }
}
