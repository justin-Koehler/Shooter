// Bosskampf (ohne Grafik): Arena, zwei Phasen, Haltung, angekündigte Großangriffe.
// Der Boss ist ein Koloss aus gegner.js; dieser Regler übernimmt seine großen Angriffe und lässt der Schlacht Kanone und Raketen.

// Großangriffe: warn = Sekunden zwischen Ankündigung und Wirkung
export const ANGRIFFE = {
  stampf: { warn: 0.95, r: 8.5, schaden: 26, erholung: 0.9 },
  sprung: { warn: 1.0, flug: 1.15, hoehe: 7, r: 6.5, schaden: 32, erholung: 1.1 },
  welle: { warn: 1.1, tempo: 15, max: 34, breit: 1.25, schaden: 22, erholung: 0.6 },
  strahl: { warn: 1.25, dauer: 2.1, bogen: 2.0, weit: 44, breit: 0.85, schaden: 30, erholung: 0.9 },
};

// Kreisförmige Arena: ist sie zu, kommt niemand hinaus.
export class Arena {
  constructor(x, z, r) { this.x = x; this.z = z; this.r = r; this.zu = true; }
  drin(k, rand = 0) { return Math.hypot(k.x - this.x, k.z - this.z) < this.r + rand; }
  halte(k) {
    if (!this.zu) return;
    const dx = k.x - this.x, dz = k.z - this.z, d = Math.hypot(dx, dz), max = this.r - (k.r || 0);
    if (d > max && d > 1e-6) { k.x = this.x + dx / d * max; k.z = this.z + dz / d * max; }
  }
}

const winkel = (x, z, zx, zz) => Math.atan2(-(zx - x), -(zz - z));   // Blickwinkel wie gier: vorwärts = (−sin, −cos)
const norm = (w) => { while (w > Math.PI) w -= 2 * Math.PI; while (w < -Math.PI) w += 2 * Math.PI; return w; };

export class Boss {
  // g: der Koloss, schlacht: die Schlacht, o: { name, titel, arena, wartet, r }
  constructor(g, schlacht, o = {}) {
    this.g = g; this.s = schlacht; this.r = o.r || Math.random;
    this.name = o.name || 'Koloss'; this.titel = o.titel || '';
    this.arena = o.arena || null;
    this.phase = 1; this.haltung = 0; this.haltungMax = 100; this.seitTreffer = 9;
    this.angriff = null; this.wellen = []; this.naechster = 2.5; this.t = 0;
    this.zuletzt = 0;          // Schaden der letzten Augenblicke (für den nachlaufenden Balken)
    this.letzte = null;
    this.e = []; this.vorab = [];
    g.boss = this;
    if (o.wartet) { this.zustand = 'wartet'; g.fest = true; g.still = true; if (this.arena) this.arena.zu = false; }
    else { this.zustand = 'auftritt'; this.t = 2.6; g.still = true; g.fest = true; if (this.arena) this.arena.zu = true; }
  }

  get verwundbar() { return this.zustand === 'kampf' || this.zustand === 'taumelt'; }

  // Aus Schlacht.treffe: liefert den Schaden, der wirklich zählt.
  // wucht: wie sehr der Treffer die Haltung erschüttert (Blaster 1, Fäuste mehr, Blitz weniger)
  treffer(w, kern, wucht = 1) {
    if (!this.verwundbar) return 0;
    this.seitTreffer = 0;
    if (this.zustand === 'taumelt') { if (kern) w *= 2; }
    else this.haltung = Math.min(this.haltungMax, this.haltung + w * (kern ? 0.26 : 0.086) * wucht);
    this.zuletzt += w;
    return w;
  }

  // Einen Großangriff beginnen (auch für Tests).
  angreife(art) {
    const g = this.g, k = g.k, A = ANGRIFFE[art], sp = this.sp || { x: k.x, z: k.z - 10 };
    this.angriff = { art, schritt: 'warn', t: A.warn, A };
    g.still = true; g.fest = true;
    const e = { typ: 'warnung', art, dauer: A.warn, g };
    if (art === 'stampf') Object.assign(e, { x: k.x, z: k.z, r: A.r });
    else if (art === 'sprung') { this.angriff.von = { x: k.x, z: k.z }; this.angriff.ziel = { x: sp.x, z: sp.z }; Object.assign(e, { x: sp.x, z: sp.z, r: A.r, dauer: A.warn + A.flug }); }
    else if (art === 'welle') Object.assign(e, { x: k.x, z: k.z, r: A.max });
    else if (art === 'strahl') {
      const zu = winkel(k.x, k.z, sp.x, sp.z), dir = this.r() < 0.5 ? 1 : -1;
      Object.assign(this.angriff, { dir, w0: zu - dir * A.bogen / 2, w: zu - dir * A.bogen / 2 });
      g.gier = this.angriff.w0; g.drehFix = true;
      Object.assign(e, { x: k.x, z: k.z, r: A.weit, winkel: this.angriff.w0 });
    }
    (this.imSchritt ? this.e : this.vorab).push(e);
  }

  _ruhe() { return this.s && this.s.schwer ? this.s.schwer.boss : 1; }   // difficulty: longer or shorter breaks
  _ende(A) {
    this.angriff = { art: this.angriff.art, schritt: 'erholung', t: A.erholung * this._ruhe(), A };
  }

  _waehle(sp) {
    const k = this.g.k, d = Math.hypot(sp.x - k.x, sp.z - k.z), p2 = this.phase === 2 || (this.s && this.s.schwer && this.s.schwer.geist >= 4), L = [];   // GODSLAYER: the attacks of phase 2 from the start
    
    if (d < 9.5) L.push('stampf', 'stampf');
    if (d > 9 && d < 46) L.push('sprung');
    if (p2 && d < 30) L.push('welle');
    if (p2 && d > 6 && d < 40) L.push('strahl', 'strahl');
    if (!L.length) return null;
    let w = L[Math.floor(this.r() * L.length)];
    if (w === this.letzte && L.length > 1 && this.r() < 0.6) w = L.find((x) => x !== w);
    return w;
  }

  // Liefert Ereignisse: erwacht, phase, taumelt, warnung, stampf, landung, welleStart, spielerTreffer, beben.
  schritt(dt, sp) {
    const e = this.e = this.vorab, g = this.g, k = g.k;
    this.vorab = []; this.sp = sp; this.imSchritt = true;
    try { return this._schritt(dt, sp, e, g, k); } finally { this.imSchritt = false; }
  }

  _schritt(dt, sp, e, g, k) {
    if (g.leben <= 0 || g.zustand === 'tot') { g.still = false; return e; }
    this.seitTreffer += dt;
    this.zuletzt = Math.max(0, this.zuletzt - (this.seitTreffer > 1.2 ? g.max * 0.12 * dt : 0));
    const d = Math.hypot(sp.x - k.x, sp.z - k.z);
    const blick = () => { if (!g.drehFix) g.gier += norm(winkel(k.x, k.z, sp.x, sp.z) - g.gier) * Math.min(1, 3 * dt); };

    if (this.zustand === 'wartet') {
      g.fest = true; g.still = true;
      if (!this.arena || this.arena.drin(sp, -3)) {
        this.zustand = 'auftritt'; this.t = 2.6;
        if (this.arena) this.arena.zu = true;
        e.push({ typ: 'erwacht', g });
      }
      return e;
    }
    if (this.zustand === 'auftritt' || this.zustand === 'phasenwechsel') {
      this.t -= dt; g.still = true; g.fest = true; blick();
      if (this.t <= 0) {
        this.zustand = 'kampf'; g.still = false; g.fest = false;
        this.naechster = this.phase === 2 ? 1.2 : 2.5;
        if (this.phase === 2) { g.tempoF = 1.4; g.taktF = 0.7; }
      }
    } else if (this.zustand === 'taumelt') {
      this.t -= dt; g.still = true; g.fest = true;
      if (this.t <= 0) { this.zustand = 'kampf'; this.haltung = 0; g.still = false; g.fest = false; this.naechster = 1.5; }
    } else if (this.zustand === 'kampf') {
      if (this.phase === 1 && g.leben <= g.max * 0.5 && !(this.angriff && this.angriff.art === 'sprung' && this.angriff.schritt === 'flug')) {
        this.phase = 2; this.zustand = 'phasenwechsel'; this.t = 3.2; this.angriff = null; g.gesteuert = false; g.drehFix = false;
        e.push({ typ: 'phase', g });
        this.angreife('welle');                 // das Brüllen löst eine Druckwelle aus
        this.angriff.t = 1.5; e[e.length - 1].dauer = 1.5;
      } else if (this.haltung >= this.haltungMax && !(this.angriff && this.angriff.schritt === 'flug')) {
        this.zustand = 'taumelt'; this.t = 4.2; this.angriff = null; g.gesteuert = false; g.drehFix = false; g.still = true; g.fest = true;
        e.push({ typ: 'taumelt', g });
      } else {
        if (this.seitTreffer > 2.5) this.haltung = Math.max(0, this.haltung - 10 * dt);
        if (!this.angriff) {
          g.still = false; g.fest = false;
          this.naechster -= dt;
          if (this.naechster <= 0) {
            const w = this._waehle(sp);
            if (w) { this.letzte = w; this.angreife(w); this.naechster = (this.phase === 2 ? 2.8 + this.r() * 1.6 : 4.5 + this.r() * 2) * this._ruhe(); }
            else this.naechster = 0.8;
          }
        }
      }
    }

    // --- laufender Großangriff
    const a = this.angriff;
    if (a && this.zustand !== 'taumelt') {
      const A = a.A;
      a.t -= dt;
      const amBoden = sp.boden !== false;
      if (a.schritt === 'warn') {
        if (a.art !== 'strahl' && a.art !== 'sprung') blick();
        if (a.t <= 0) {
          if (a.art === 'stampf') {
            e.push({ typ: 'stampf', g, x: k.x, z: k.z }, { typ: 'beben', stark: Math.max(0.3, 1.6 - d / 15) });
            if (d < A.r && amBoden) e.push({ typ: 'spielerTreffer', schaden: A.schaden * this.s.staerke, art: 'stampf', x: k.x, z: k.z });
            this._ende(A);
          } else if (a.art === 'sprung') { a.schritt = 'flug'; a.t = A.flug; g.gesteuert = true; }
          else if (a.art === 'welle') {
            this.wellen.push({ x: k.x, z: k.z, r: 1.5, max: A.max, traf: false });
            e.push({ typ: 'welleStart', x: k.x, z: k.z }, { typ: 'beben', stark: 0.8 });
            this._ende(A);
          } else if (a.art === 'strahl') { a.schritt = 'aus'; a.t = A.dauer; }
        }
      } else if (a.schritt === 'flug') {
        const f = 1 - Math.max(0, a.t) / A.flug;
        k.x = a.von.x + (a.ziel.x - a.von.x) * f; k.z = a.von.z + (a.ziel.z - a.von.z) * f;
        k.y = 0.3 + 4 * A.hoehe * f * (1 - f);
        if (a.t <= 0) {
          k.y = 0.3; k.vy = 0; g.gesteuert = false;
          e.push({ typ: 'landung', g, x: k.x, z: k.z }, { typ: 'stampf', g, x: k.x, z: k.z }, { typ: 'beben', stark: Math.max(0.4, 2 - d / 12) });
          if (Math.hypot(sp.x - k.x, sp.z - k.z) < A.r && amBoden) e.push({ typ: 'spielerTreffer', schaden: A.schaden * this.s.staerke, art: 'sprung', x: k.x, z: k.z });
          if (this.phase === 2) this.wellen.push({ x: k.x, z: k.z, r: 1.5, max: 18, traf: false });
          if (this.arena) this.arena.halte(k);
          this._ende(A);
        }
      } else if (a.schritt === 'aus') {
        // Strahl: streicht in Bodenhöhe einen Bogen ab; trifft, wenn er über den Helden hinweggeht
        const vor = a.w;
        a.w = a.w0 + a.dir * A.bogen * (1 - Math.max(0, a.t) / A.dauer);
        g.gier = a.w;
        const ws = winkel(k.x, k.z, sp.x, sp.z);
        const ueber = a.dir > 0 ? norm(ws - vor) >= -0.02 && norm(ws - a.w) <= 0.02 : norm(ws - vor) <= 0.02 && norm(ws - a.w) >= -0.02;
        const quer = Math.abs(Math.sin(norm(ws - a.w))) * d;
        if (!a.traf && amBoden && d < A.weit && (ueber || quer < A.breit + (sp.r || 0.36))) {
          a.traf = true;
          e.push({ typ: 'spielerTreffer', schaden: A.schaden * this.s.staerke, art: 'strahl', x: k.x, z: k.z });
        }
        if (a.t <= 0) { g.drehFix = false; this._ende(A); }
      } else if (a.schritt === 'erholung' && a.t <= 0) { this.angriff = null; g.still = false; g.fest = false; g.drehFix = false; }
    }

    // --- Druckwellen breiten sich aus
    for (let i = this.wellen.length - 1; i >= 0; i--) {
      const w = this.wellen[i], A = ANGRIFFE.welle;
      const r0 = w.r; w.r += A.tempo * dt;
      const dw = Math.hypot(sp.x - w.x, sp.z - w.z);
      if (!w.traf && sp.boden !== false && dw > r0 - A.breit && dw < w.r + A.breit) {
        w.traf = true;
        e.push({ typ: 'spielerTreffer', schaden: A.schaden * this.s.staerke, art: 'welle', x: w.x, z: w.z });
      }
      if (w.r > w.max) this.wellen.splice(i, 1);
    }
    if (this.arena) this.arena.halte(k);
    return e;
  }
}
