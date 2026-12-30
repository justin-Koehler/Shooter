// Doodle, Chalks MASTERPIECE: reine Regeln ohne Grafik. Bild: doodlebild.js, Verbindung zum Spiel: chalkspiel.js
// Größe und Auftritt (1,8 s) von Justin. Leben, Dauer und Schaden am 30. Dezember stark angehoben („der doodle muss viel stärker“, 18:13): die neuen Werte sind eigen.
export const DOODLE = {
  leben: 4500, dauer: 18, auftritt: 1.8, abgang: 1.1, hoehe: 5, radius: 1.15, tempo: 8.2,   // abgang, radius, tempo: eigen
  schlag: { schaden: 340, weit: 3, zeit: 0.95, treffer: 0.38, stoss: 18, breit: 2.4 }, stampf: { schaden: 260, radius: 7, dauer: 0.9, zeit: 1.35, pause: 3, ab: 2, stoss: 8 },   // außer schaden: eigen
  sicht: 32, folge: 8, ladung: 1800, stetig: 0.004,   // so viel Schaden füllt die Ladung; dazu 0,4 % je Sekunde (eigen)
  wand: { panzer: 1100, weit: 5 }, brett: { weit: 5, von: 5, bis: 24, ducken: 0.28, dauer: 1.15 }, stern: { weit: 5, bis: 26, tempo: 26, schaden: 380 },   // eigen
  helm: { weit: 6, dauer: 8, faktor: 0.5 }, sog: { von: 3.5, bis: 9, zeit: 1.3, pause: 7, ab: 2, tempo: 7, nah: 2.4 }, schritt: 1.75,   // eigen: Kuppel als Helm (halber Schaden), Sog der Bauchspirale, Schrittlänge
};
const A = DOODLE, hypot = Math.hypot, winkelZu = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

export class Doodle {
  // ort: { x, y, z, gier }
  constructor(ort) { Object.assign(this, { k: { x: ort.x, y: ort.y, z: ort.z, vx: 0, vy: 0, vz: 0, r: A.radius, h: 4, boden: true }, gier: ort.gier, phase: 'auf', t: 0, dauer: 1, rest: A.dauer, leben: A.leben, max: A.leben, panzer: 0, panzerVoll: A.wand.panzer, helm: 0, sogPause: 3, weite: 0, fuss: 1, siege: 0, heldWeit: 9, tempo: 0, ziel: null, befehl: null, seite: 1, pause: 1.5, treffer: 0, weg: false, e: [] }); }
  get x() { return this.k.x; } get y() { return this.k.y; } get z() { return this.k.z; }
  get da() { return this.phase !== 'auf' && this.phase !== 'ende'; }
  auftrag(g) { this.befehl = g; }
  nimmSchaden(w) { if (!this.da) return; if (w > 4) this.treffer = 1; if (this.helm > 0) w *= A.helm.faktor; const p = Math.min(this.panzer, w); this.panzer -= p; this.leben -= w - p; if (this.leben <= 0) { this.leben = 0; this.ende('kaputt'); } }
  ende(grund) { if (this.phase === 'ende') return; this.phase = 'ende'; this.t = 0; this.tempo = 0; this.e.push({ typ: 'ende', grund }); }
  // Trifft das Geschoss s in diesem Schritt den Körper?
  trifft(s) { return this.da && s.y > this.y - 0.2 && s.y < this.y + 4.4 && hypot(s.x - this.x, s.z - this.z) < (s.y > this.y + 1.5 ? 1.6 : 1.0); }
  _los(p, dauer) { this.phase = p; this.t = 0; this.dauer = dauer; this.tempo = 0; this.getan = false; }
  _abstand(g) { return hypot(g.k.x - this.x, g.k.z - this.z) - g.a.r; }
  _lebt(g) { return g && g.leben > 0 && !g.friedlich; }
  _waehle(gegner) {
    if (this._lebt(this.befehl)) return this.befehl; this.befehl = null; if (this._lebt(this.ziel) && this._abstand(this.ziel) < 6) return this.ziel;
    let best = null, w = A.sicht; for (const g of gegner) { if (!this._lebt(g) || (g.a.flug && g.k.y - this.y > 5)) continue; const l = this._abstand(g); if (l < w) { w = l; best = g; } } return best;
  }
  // w: { gegner, held {x,z}, bauten (Liste aus Leinwand), bewege(k, dx, dz, dt), fertig(b), frei(g) }. Ereignisse: siehe e
  schritt(dt, w) {
    this.t += dt; const e = this.e, k = this.k; if (this.pause > 0) this.pause -= dt; if (this.sogPause > 0) this.sogPause -= dt; if (this.helm > 0) this.helm -= dt; this.heldWeit = hypot(w.held.x - k.x, w.held.z - k.z); if (this.da && this.ziel && this.ziel.leben <= 0) { this.siege++; this.ziel = null; }
    if (this.phase === 'auf') { if (!this.getan && this.t >= 1.42) { this.getan = true; e.push({ typ: 'bruell' }); } if (this.t >= A.auftritt) { this._los('steht', 1); e.push({ typ: 'da' }, { typ: 'stampf', x: k.x, y: k.y, z: k.z, sprung: true }); } return this._aus(); }
    if (this.phase === 'ende') { if (this.t >= A.abgang) this.weg = true; return this._aus(); }
    if ((this.rest -= dt) <= 0 && this.phase !== 'sprung') { this.ende('zeit'); return this._aus(); }
    const z = this.ziel = this._waehle(w.gegner), p = this.phase;
    if (p === 'schlag') {
      const S = A.schlag; if (z && this.t < S.treffer) this._dreh(z.k.x, z.k.z, dt * 9); if (!this.getan && this.t >= S.treffer) { this.getan = true; const fx = -Math.sin(this.gier), fz = -Math.cos(this.gier); e.push({ typ: 'schlag', x: k.x + fx * 2.6, y: k.y + 1.2, z: k.z + fz * 2.6, fx, fz, getroffen: w.gegner.filter((g) => this._lebt(g) && Math.abs(g.k.y - k.y) < 5 && this._abstand(g) < S.weit + 1 && ((g.k.x - k.x) * fx + (g.k.z - k.z) * fz) > 0 && Math.abs((g.k.x - k.x) * fz - (g.k.z - k.z) * fx) < S.breit + g.a.r) }); }
      w.bewege(k, 0, 0, dt); if (this.t >= S.zeit) this._los('steht', 1);
    } else if (p === 'stampf') { w.bewege(k, 0, 0, dt); if (!this.getan && this.t >= A.stampf.dauer) { this.getan = true; e.push({ typ: 'stampf', x: k.x, y: k.y, z: k.z }); } if (this.t >= A.stampf.zeit) this._los('steht', 1);
    } else if (p === 'sprung') {
      const S = this.flug, D = A.brett.ducken, q = Math.max(0, Math.min(1, (this.t - D) / A.brett.dauer)); if (q > 0 && S.b) { e.push({ typ: 'brett', b: S.b }); S.b = null; } if (!this.getan) { k.x = S.x0 + (S.x1 - S.x0) * q; k.z = S.z0 + (S.z1 - S.z0) * q; k.y = S.y0 + (S.y1 - S.y0) * q + 4 * S.hoch * q * (1 - q); if (q >= 1) { this.getan = true; k.vy = 0; e.push({ typ: 'stampf', x: k.x, y: k.y, z: k.z, sprung: true }); } } else w.bewege(k, 0, 0, dt); if (this.t >= D + A.brett.dauer + 0.45) this._los('steht', 1);
    } else if (p === 'reisst') { w.bewege(k, 0, 0, dt); if (!this.getan && this.t >= 0.42) { this.getan = true; this.panzer = A.wand.panzer; e.push({ typ: 'schild', b: this.happen }); } if (this.t >= 1.1) this._los('steht', 1);
    } else if (p === 'helm') { w.bewege(k, 0, 0, dt); if (!this.getan && this.t >= 0.4) { this.getan = true; this.helm = A.helm.dauer; e.push({ typ: 'helm', b: this.happen }); } if (this.t >= 1) this._los('steht', 1);
    } else if (p === 'sog') { const S = A.sog; w.bewege(k, 0, 0, dt); if (this.t > 0.25 && this.t < S.zeit) e.push({ typ: 'sog', erst: !this.getan, liste: this._umSich(w, 0, S.bis) }); if (this.t > 0.25) this.getan = true; if (this.t >= S.zeit) this._los('stampf', A.stampf.dauer);
    } else if (p === 'schwung') { w.bewege(k, 0, 0, dt); if (z) this._dreh(z.k.x, z.k.z, dt * 9); if (this.happen && this.t >= 0.12) { e.push({ typ: 'greift', b: this.happen }); this.happen = null; } if (!this.getan && this.t >= 0.5) { this.getan = true; const s = 1.6, h = this.gier; e.push({ typ: 'schwung', x: k.x + Math.cos(h) * s, y: k.y + 3.2, z: k.z - Math.sin(h) * s, g: z || { k: { x: k.x - Math.sin(h) * 14, y: k.y, z: k.z - Math.cos(h) * 14 }, a: { h: 1 } } }); } if (this.t >= 1) this._los('steht', 1);
    } else this._gehe(dt, w, z);
    return this._aus();
  }
  _umSich(w, von, bis) { return w.gegner.filter((g) => this._lebt(g) && !g.a.flug && Math.abs(g.k.y - this.y) < 3 && this._abstand(g) > von && this._abstand(g) < bis); }
  _gehe(dt, w, z) {
    const k = this.k, nah = (art, weit) => w.bauten.find((b) => b.art === art && !b.weg && w.fertig(b) && hypot(b.x - k.x, b.z - k.z) < weit && Math.abs(b.y - k.y) < 2);
    // Chalks Zeichnungen: Mauer als Schild, Kuppel als Helm, Stern werfen, vom Trampolin springen
    let b = !this.panzer && nah('linie', A.wand.weit); if (b) { if (hypot(b.x - k.x, b.z - k.z) > 2.3) return this._lauf(b.x, b.z, dt, w); this._dreh(b.x, b.z, 9); this.happen = b; return this._los('reisst', 1.1); }
    b = this.helm <= 0 && this.heldWeit > 4.2 && nah('kreis', A.helm.weit); if (b) { if (hypot(b.x - k.x, b.z - k.z) > 2.6) return this._lauf(b.x, b.z, dt, w); this._dreh(b.x, b.z, 9); this.happen = b; return this._los('helm', 1); }   // nicht, solange Chalk selbst darin steht
    if (z) {
      const l = this._abstand(z); b = l > 4 && l < A.stern.bis && nah('stern', A.stern.weit); if (b) { if (hypot(b.x - k.x, b.z - k.z) > 2.2) return this._lauf(b.x, b.z, dt, w); this.happen = b; return this._los('schwung', 1); }
      b = l > A.brett.von && l < A.brett.bis && !z.a.flug && nah('dreieck', A.brett.weit); if (b) {
        if (hypot(b.x - k.x, b.z - k.z) > 0.7) return this._lauf(b.x, b.z, dt, w); const d = hypot(z.k.x - k.x, z.k.z - k.z), q = Math.max(0, d - 1.2 - z.a.r) / d, o = { x: k.x + (z.k.x - k.x) * q, z: k.z + (z.k.z - k.z) * q };
        this.flug = { x0: k.x, z0: k.z, y0: k.y, x1: o.x, z1: o.z, y1: w.boden(o.x, z.k.y + 1, o.z), hoch: 3 + d * 0.16, b }; this._dreh(z.k.x, z.k.z, 9); return this._los('sprung', A.brett.ducken + A.brett.dauer);
      }
      if (this.sogPause <= 0 && this.pause <= 0 && this._umSich(w, A.sog.von, A.sog.bis).length >= A.sog.ab) { this.sogPause = A.sog.pause; this.pause = A.stampf.pause; return this._los('sog', A.sog.zeit); }
      if (this.pause <= 0 && w.gegner.filter((g) => this._lebt(g) && !g.a.flug && this._abstand(g) < A.stampf.radius - 1).length >= A.stampf.ab) { this.pause = A.stampf.pause; return this._los('stampf', A.stampf.dauer); }
      this._dreh(z.k.x, z.k.z, dt * 7); if (l > A.schlag.weit - 0.3) return this._lauf(z.k.x, z.k.z, dt, w); this.seite = this.panzer > 0 ? -1 : -this.seite; return this._los('schlag', A.schlag.zeit);
    }
    const l = hypot(w.held.x - k.x, w.held.z - k.z); if (l > A.folge || (this.tempo > 0.5 && l > A.folge - 2)) return this._lauf(w.held.x, w.held.z, dt, w); this.tempo = 0; w.bewege(k, 0, 0, dt);
  }
  _lauf(x, z, dt, w) {
    const k = this.k; this._dreh(x, z, dt * 6); let g = Math.atan2(k.x - x, k.z - z); if (this.stau > 0.4) { g += this.umweg || (this.umweg = Math.random() < 0.5 ? 1.2 : -1.2); if ((this.stau += dt) > 1.3) { this.stau = 0; this.umweg = 0; } }
    const x0 = k.x, z0 = k.z; w.bewege(k, -Math.sin(g) * A.tempo * dt, -Math.cos(g) * A.tempo * dt, dt); const v = hypot(k.x - x0, k.z - z0) / dt; if (!this.umweg) this.stau = v < A.tempo * 0.3 ? (this.stau || 0) + dt : 0; this.tempo += (v - this.tempo) * Math.min(1, dt * 8);
    if ((this.weite += v * dt) > A.schritt) { this.weite = 0; this.fuss = -this.fuss; this.e.push({ typ: 'schritt', x: k.x + Math.cos(this.gier) * 0.55 * this.fuss, y: k.y, z: k.z - Math.sin(this.gier) * 0.55 * this.fuss, fuss: this.fuss }); }
  }
  _dreh(x, z, w) { const d = winkelZu(this.gier, Math.atan2(this.k.x - x, this.k.z - z)); this.gier += Math.max(-w, Math.min(w, d)); }
  _aus() { const e = this.e; this.e = []; return e; }
}
