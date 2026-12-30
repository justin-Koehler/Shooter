// Goliath, the first boss (Report.md, chapter 6), without graphics. Three phases, every attack announced:
//   1 Blockade    – guards its post. A lane on the ground announces the ram, a red line the cannon, a ring the stomp. After each attack its shield is down for a moment.
//   2 Overheating – every attack heats it up. When the heat is full it kneels and the cooling opens for five seconds: everyone can hit it. Missed? It heats up again.
//   3 Retreat     – it limps to an exit and blocks it; a side route opens. Slow barrages, each followed by an open cooling: finish it or slip past.
// Parts: shield (soaks from the front until it breaks), drive (broken: slower, shorter ram), cooling (closed / open / damaged).
// Same outside as Boss in boss.js, so gefecht.js and the boss bar need no special case.
import { frei, blickZu } from './aegis.js';
import { GRENZE } from './plan.js';
import { klug } from './schwierigkeit.js';

export const GOLIATH = {
  phase2: 0.65, phase3: 0.3, fenster: 5, schild: 600, antrieb: 420, kuehlung: 1500,
  hitze: { 1: 22, 2: 36, 3: 100 },          // per attack; at 100 the cooling opens
  schaden: { zu: 0.3, offen: 2.2, schild: 0.15, rumpf: 0.65, antrieb: 0.65 },
  hocke: 4.6,                               // height while kneeling
  koop: 0.6,                                // more life per extra player
  umgangen: 2.5,                            // that close to the side exit counts as slipped past
};
export const GOLIATH_ANGRIFFE = {
  ramme: { warn: 1.2, fest: 0.35, breit: 4.2, lang: 20, tempo: 17, schaden: 28, erholung: 1.3, verkeilt: 2.2 },
  kanone: { warn: 1.2, fest: 0.35, schuss: 6, takt: 0.1, schaden: 8, erholung: 1.2 },
  stampf: { warn: 0.95, r: 7, schaden: 24, erholung: 1.2 },
  nachbeben: { warn: 0.01, von: 5, bis: 15, dauer: 0.9, band: 1.1, schaden: 18, erholung: 1.2 },   // GODSLAYER only: the stomp's ring rolls outward, jump over it
  sperrfeuer: { warn: 2.0, fest: 0.6, breit: 5, lang: 26, dauer: 1.4, schaden: 26, erholung: 0.3 },
};
const norm = (w) => { while (w > Math.PI) w -= 2 * Math.PI; while (w < -Math.PI) w += 2 * Math.PI; return w; };

export class Goliath {
  // o: { name, titel, arena, wartet, r, spieler (1–3), rueckzug: [x, z], ausgang: [x, z] }
  constructor(g, schlacht, o = {}) {
    this.g = g; this.s = schlacht; this.r = o.r || Math.random; this.o = o;
    this.name = o.name || 'Goliath'; this.titel = o.titel || 'AEGIS Siege Platform 01';
    this.arena = o.arena || null; this.post = { x: g.k.x, z: g.k.z };
    this.phase = 1; this.haltung = 0; this.haltungMax = 100; this.zuletzt = 0; this.seitTreffer = 9;   // haltung = heat (the bar under the boss's life)
    this.wellen = []; this.angriff = null; this.naechster = 1.5; this.letzte = null; this.gang = 0;
    this.grenzen = [GOLIATH.phase2, GOLIATH.phase3];   // where the phases end (boss display)
    this.teile = { schild: GOLIATH.schild, antrieb: GOLIATH.antrieb, kuehlung: GOLIATH.kuehlung };
    this.ausgang = o.ausgang ? { x: o.ausgang[0], z: o.ausgang[1] } : null;
    this.sprueche = { phase: { 2: 'Goliath runs hot – every attack heats it up', 3: 'Goliath falls back and blocks the exit' }, taumelt: 'COOLING OPEN – hit the glowing vents!' };
    if (o.spieler > 1) g.leben = g.max = Math.round(g.max * (1 + GOLIATH.koop * (o.spieler - 1)));
    g.boss = this; g.gesteuert = true; g.zustand = 'jagt'; g.sieht = true;
    this.zustand = o.wartet ? 'wartet' : 'auftritt'; this.t = 2.4;
    if (this.arena) this.arena.zu = !o.wartet;
  }

  get verwundbar() { return this.zustand === 'kampf' || this.zustand === 'taumelt'; }
  get offen() { return this.zustand === 'taumelt'; }
  get schildOben() { return this.teile.schild > 0 && !this.offen && !(this.angriff && this.angriff.schritt === 'erholung'); }

  // which part a ray meets (rel = height on the body 0…1), and what a hit there means
  zone(rel, vorn) {
    if (this.offen) return rel > 0.45 ? 'kuehlung' : 'antrieb';
    return rel > 0.76 ? 'kuehlung' : rel < 0.36 ? 'antrieb' : vorn && this.schildOben ? 'schild' : 'rumpf';
  }
  trifft(teil) { return teil === 'kuehlung' ? (this.offen ? 'offen' : 'zu') : teil === 'schild' ? 'zu' : this.teile[teil] <= 0 ? 'beschaedigt' : 'rumpf'; }

  // from Schlacht.treffe: the damage that counts. Blows and blasts name no part: in the open window they reach the cooling.
  treffer(w, kern, wucht = 1, teil = null) {
    if (!this.verwundbar) { this.meldung = 'zu'; return 0; }
    this.seitTreffer = 0;
    const S = GOLIATH.schaden, T = this.teile;
    teil = teil || (this.offen ? 'kuehlung' : 'rumpf');
    this.meldung = this.trifft(teil);
    if (teil === 'kuehlung') { if (this.offen) { this._teil('kuehlung', w); w *= S.offen; } else { w *= S.zu; if (!(this.zuUhr > this.zeit)) { this.zuUhr = (this.zeit || 0) + 5; this.vorab.push({ typ: 'kuehlungZu', g: this.g }); } } }
    else if (teil === 'schild') { this._teil('schild', w * wucht); w *= S.schild; }
    else if (teil === 'antrieb') { this._teil('antrieb', w); w *= S.antrieb; }
    else w *= S.rumpf;
    this.zuletzt += w;
    return w;
  }
  _teil(name, w) {
    const T = this.teile; if (T[name] <= 0) return;
    T[name] = Math.max(0, T[name] - w);
    if (T[name] === 0) this.vorab.push({ typ: 'teilAb', teil: name, g: this.g });
  }
  vorab = [];

  // under current (bruch.js: standing in electrified water): the systems overload, it drops to its knees and the cooling opens. At most every `pause` s
  ueberlade(pause = 25) {
    if (this.zustand !== 'kampf' || (this.zeit || 0) < (this.stromUhr || 0)) return false;
    this.stromUhr = (this.zeit || 0) + pause; this.angriff = null; this.g.warn = this.g.linie = null; this.haltung = 100; return true;
  }
  // start an attack (also for tests)
  angreife(art) {
    const A = GOLIATH_ANGRIFFE[art], g = this.g, sp = this.sp, lahm = this.teile.antrieb <= 0 && art === 'ramme' ? 1.25 : 1, F = this.s.schwer ? this.s.schwer.warn : 1;
    this.angriff = { art, A, schritt: 'warn', t: A.warn * lahm * F, voll: A.warn * lahm * F, winkel: sp ? blickZu(g.k.x, g.k.z, sp.x, sp.z) : g.gier, lang: A.lang || 0 };
    this.vorab.push({ typ: 'ton', art: 'boss_' + art, g });
  }
  // GODSLAYER chains its attacks: two in phase 1, three in phase 2, each still announced in full. The long break at the end is your window, and the heat of every link counts
  _folge(art, weit) { return art === 'stampf' ? 'nachbeben' : art === 'ramme' ? (weit < 9 ? 'stampf' : 'kanone') : art === 'kanone' ? 'ramme' : art === 'nachbeben' ? 'kanone' : null; }
  _erhole(t) {
    const a = this.angriff, sp = this.sp, k = this.g.k; t *= this.s.schwer ? this.s.schwer.boss : 1;
    if (klug(this.s, 4) && this.phase < 3 && a.schritt !== 'erholung' && this.haltung + GOLIATH.hitze[this.phase] < 100) {
      const n = (this.kette || 0) + 1, w = n < (this.phase === 2 ? 3 : 2) && sp && this._folge(a.art, Math.hypot(sp.x - k.x, sp.z - k.z));
      if (w) { this.kette = n; this.haltung = Math.min(100, this.haltung + GOLIATH.hitze[this.phase]); this.angreife(w); return; }
    }
    if (this.kette) { t = Math.max(t, 1.2); this.kette = 0; }
    this.angriff = { art: a.art, A: a.A, schritt: 'erholung', t }; this.haltung = Math.min(100, this.haltung + GOLIATH.hitze[this.phase]); }
  _trifftSpieler(schaden, art) { this.e.push({ typ: 'spielerTreffer', schaden: schaden * this.s.staerke * (this.s.mass || 1), art, x: this.g.k.x, z: this.g.k.z }); }
  // free metres straight ahead (a wall or a pillar ends the ram)
  _bahn(w, lang) {
    const k = this.g.k, t = this.s.raum.strahl(k.x, k.y + 1.2, k.z, -Math.sin(w), 0, -Math.cos(w), lang, this.s._extra);
    return t ? Math.max(1, t.t - this.g.a.r) : lang;
  }

  _waehle(sp, weit) {
    if (this.phase === 3) return 'sperrfeuer';
    const L = [];
    if (weit < 7.5) L.push('stampf', 'stampf');
    if (weit > 5) L.push('ramme');
    if (weit > 7 && this.sicht) L.push('kanone', 'kanone');
    if (!L.length) L.push('stampf');
    let w = L[Math.floor(this.r() * L.length)];
    if (w === this.letzte) w = L.find((x) => x !== w) || w;
    return w;
  }

  schritt(dt, sp) {
    const e = this.e = this.vorab, g = this.g, k = g.k;
    this.vorab = []; this.sp = sp;
    if (g.leben <= 0 || g.zustand === 'tot' || this.zustand === 'umgangen') { g.warn = g.linie = null; return e; }
    this.seitTreffer += dt; this.zeit = (this.zeit || 0) + dt;
    this.zuletzt = Math.max(0, this.zuletzt - (this.seitTreffer > 1.2 ? g.max * 0.12 * dt : 0));
    const weit = Math.hypot(sp.x - k.x, sp.z - k.z), extra = this.s._extra;
    this.sichtUhr = (this.sichtUhr || 0) - dt;
    if (this.sichtUhr <= 0) { this.sichtUhr = 0.25; this.sicht = this.s.raum.sicht(k.x, k.y + 3, k.z, sp.x, sp.y + 1.2, sp.z, extra); }
    let vx = 0, vz = 0, schaut = null, tempo = g.a.tempo * (this.teile.antrieb <= 0 ? 0.6 : 1);
    g.warn = g.linie = null; g.hoch = this.offen ? GOLIATH.hocke : 0;
    const zumSpieler = blickZu(k.x, k.z, sp.x, sp.z);

    if (this.zustand === 'wartet') {
      if (!this.halt && (!this.arena || this.arena.drin(sp, -3))) { this.zustand = 'auftritt'; this.t = this.vorgestellt ? 0.6 : 2.4;   // halt: its cutscene is still running
        if (this.arena) this.arena.zu = true; e.push({ typ: 'erwacht', g }); }
    } else if (this.zustand === 'auftritt' || this.zustand === 'phasenwechsel') {
      this.t -= dt; schaut = zumSpieler;
      if (this.t <= 0) { this.zustand = 'kampf'; this.naechster = 1.2; }
    } else if (this.zustand === 'rueckzug') {
      // walks to the exit; nobody can hurt it meanwhile, and it does not attack
      const dx = this.rueck.x - k.x, dz = this.rueck.z - k.z, l = Math.hypot(dx, dz); this.t -= dt;
      // something low in its way (a planter, a bench): it leaps over it and lands where it wanted to go
      if (this.sprung) { this._springe(dt, e); return e; }
      this.steckt = l > 0.6 && this.weg < 5 * dt * 0.3 ? (this.steckt || 0) + dt : 0;
      if (this.steckt > 0.5) this.sprung = { x: k.x, z: k.z, y: k.y, t: 0 };
      else if (l > 0.6 && this.t > 0) { vx = dx / l * 5; vz = dz / l * 5; schaut = blickZu(k.x, k.z, this.rueck.x, this.rueck.z); }
      else { this.zustand = 'kampf'; this.naechster = 1.6; this.haltung = 0; this.post = { x: k.x, z: k.z }; if (this.ausgang) e.push({ typ: 'seitenroute', g, x: this.ausgang.x, z: this.ausgang.z }); }
    } else if (this.zustand === 'taumelt') {
      this.t -= dt; this.haltung = Math.max(0, this.t / GOLIATH.fenster * 100);
      if (this.t <= 0) { this.zustand = 'kampf'; this.haltung = 0; this.naechster = 1; this.vorab.push({ typ: 'ton', art: 'boss_zu', g }); }
      this._phasen(e, sp);
    } else if (!this._phasen(e, sp)) {
      const a = this.angriff;
      if (a) [vx, vz, schaut] = this._angriff(a, dt, sp, weit, zumSpieler, extra, e);
      else if (this.haltung >= 100) { this.zustand = 'taumelt'; this.t = GOLIATH.fenster; e.push({ typ: 'taumelt', g }); }
      else {
        // between attacks: back toward its post when far away, else slowly toward you
        schaut = zumSpieler; this.naechster -= dt;
        const hx = this.post.x - k.x, hz = this.post.z - k.z, hl = Math.hypot(hx, hz);
        if (this.phase === 3) { if (hl > 0.6) { vx = hx / hl * tempo; vz = hz / hl * tempo; } }
        else if (hl > 11) { vx = hx / hl * tempo; vz = hz / hl * tempo; }
        else if (weit > 9) { vx = (sp.x - k.x) / weit * tempo * 0.7; vz = (sp.z - k.z) / weit * tempo * 0.7; }
        if (this.naechster <= 0 && Math.abs(norm(zumSpieler - g.gier)) < 0.5) { this.letzte = this._waehle(sp, weit); this.angreife(this.letzte); this.kette = 0; this.naechster = (this.phase === 2 ? 0.5 : 1.1) * (this.s.schwer ? this.s.schwer.boss : 1); }
      }
    }
    if (this.phase === 3 && this.zustand === 'kampf' || this.phase === 3 && this.zustand === 'taumelt') {
      const A = this.ausgang;
      if (A && Math.hypot(sp.x - A.x, sp.z - A.z) < GOLIATH.umgangen && !sp.tot) { this.zustand = 'umgangen'; g.warn = g.linie = null; g.zustand = 'weg'; e.push({ typ: 'umgangen', g }); return e; }
    }
    if (schaut !== null) { const d = norm(schaut - g.gier), m = (this.teile.antrieb <= 0 ? 1.3 : 2) * dt; g.gier += Math.max(-m, Math.min(m, d)); }
    const x0 = k.x, z0 = k.z;
    this.s.raum.bewege(k, vx * dt, vz * dt, dt, extra, GRENZE);
    if (this.arena && this.phase < 3) this.arena.halte(k);
    this.weg = Math.hypot(k.x - x0, k.z - z0); g.tempo = this.weg / Math.max(dt, 1e-4); g.gang += this.weg;
    return e;
  }

  _springe(dt, e) {
    const g = this.g, k = g.k, p = this.sprung, f = Math.min(1, (p.t += dt) / 1.1);
    k.x = p.x + (this.rueck.x - p.x) * f; k.z = p.z + (this.rueck.z - p.z) * f; k.y = p.y + 4 * 4.5 * f * (1 - f); k.vy = 0;
    if (f < 1) return;
    k.y = p.y; this.sprung = null; this.steckt = 0; this.weg = 1;
    e.push({ typ: 'stampf', g, x: k.x, z: k.z }, { typ: 'beben', stark: 1 });
  }

  // phase changes happen between attacks and also inside an open window
  _phasen(e, sp) {
    const g = this.g, f = g.leben / g.max;
    if (this.angriff && this.angriff.schritt === 'lauf') return false;
    if (this.phase === 1 && f <= GOLIATH.phase2) {
      this.phase = 2; this.zustand = 'phasenwechsel'; this.t = 2.2; this.angriff = null; this.haltung = 0; e.push({ typ: 'phase', g }); return true;
    }
    if (this.phase === 2 && f <= GOLIATH.phase3) {
      this.phase = 3; this.zustand = 'rueckzug'; this.t = 8; this.angriff = null; this.haltung = 0; this._orte(sp);
      if (this.arena) this.arena.zu = false;
      e.push({ typ: 'phase', g }); return true;
    }
    return false;
  }
  // where it retreats to, and the side exit it leaves open. The mission names both; without them it looks for free ground.
  _orte(sp) {
    const k = this.g.k, raum = this.s.raum, ex = this.s._extra, klein = { r: 0.6, h: 1.9 }, W = Math.atan2(this.post.x - sp.x, this.post.z - sp.z);
    if (this.o.rueckzug) this.rueck = { x: this.o.rueckzug[0], z: this.o.rueckzug[1] };
    else {
      this.rueck = { x: k.x, z: k.z };
      suche: for (const d of [14, 10, 6]) for (const w of [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3]) {
        const x = this.post.x + Math.sin(W + w) * d, z = this.post.z + Math.cos(W + w) * d;
        if (raum.sicht(k.x, k.y + 0.8, k.z, x, k.y + 0.8, z, ex) && frei(raum, x, z, this.g.a, ex, k.y + 0.05)) { this.rueck = { x, z }; break suche; }
      }
    }
    if (!this.ausgang) for (const [w, d] of [[1.6, 13], [-1.6, 13], [1.2, 10], [-1.2, 10], [2, 10], [-2, 10]]) {
      const x = this.rueck.x + Math.sin(W + w) * d, z = this.rueck.z + Math.cos(W + w) * d;
      if (Math.hypot(x - sp.x, z - sp.z) > 9 && frei(raum, x, z, klein, ex, k.y + 0.05) && raum.sicht(this.post.x, k.y + 0.9, this.post.z, x, k.y + 0.9, z, ex)) { this.ausgang = { x, z }; break; }
    }
  }

  _angriff(a, dt, sp, weit, zumSpieler, extra, e) {
    const A = a.A, g = this.g, k = g.k, boden = sp.boden !== false;
    a.t -= dt;
    let vx = 0, vz = 0, schaut = null;
    if (a.schritt === 'warn') {
      const f = 1 - Math.max(0, a.t) / a.voll, fest = a.t <= (A.fest || 0);
      if (!fest || a.fix === undefined) { a.winkel = zumSpieler; if (A.lang) a.lang = this._bahn(a.winkel, A.lang * (this.teile.antrieb <= 0 && a.art === 'ramme' ? 0.65 : 1)); a.fix = { x: sp.x, y: sp.y + sp.h * 0.6, z: sp.z }; }
      schaut = a.winkel;
      if (a.art === 'nachbeben') g.warn = { art: 'kreis', x: k.x, z: k.z, r: A.von, f: 1, still: true };
      else if (a.art === 'stampf') g.warn = { art: 'kreis', x: k.x, z: k.z, r: A.r, f };
      else if (a.art === 'kanone') g.linie = { ...a.fix, f, fest };
      else g.warn = { art: 'bahn', x: k.x, z: k.z, winkel: a.winkel, lang: a.lang + g.a.r, breit: A.breit, f, fest };
      if (a.t <= 0) {
        if (a.art === 'stampf') {
          e.push({ typ: 'stampf', g, x: k.x, z: k.z }, { typ: 'beben', stark: Math.max(0.3, 1.4 - weit / 14) });
          if (weit < A.r && boden && sp.y - k.y < 0.8) this._trifftSpieler(A.schaden, 'stampf');
          this._erhole(A.erholung);
        } else if (a.art === 'ramme') { g.gier = a.winkel; Object.assign(a, { schritt: 'lauf', t: a.lang / A.tempo + 0.1, weg: 0, traf: false }); }
        else if (a.art === 'kanone') { a.schritt = 'schuss'; a.n = A.schuss; a.t = 0; }
        else if (a.art === 'nachbeben') { a.schritt = 'rollt'; a.t = A.dauer; a.traf = false; a.x = k.x; a.z = k.z; }
        else { a.schritt = 'aus'; a.t = A.dauer; a.traf = false; }
      }
    } else if (a.schritt === 'lauf') {
      // the ram: straight down the marked lane; running into something wedges it
      g.warn = { art: 'bahn', x: k.x, z: k.z, winkel: a.winkel, lang: Math.max(0.5, a.lang - a.weg + g.a.r), breit: A.breit, f: 1, fest: true };
      if (a.weg > 0 && this.weg < A.tempo * dt * 0.4) a.klemmt = (a.klemmt || 0) + dt;
      a.weg += this.weg || 0;
      if (!a.traf && weit < g.a.r + (sp.r || 0.36) + 0.35 && sp.y - k.y < 3) { a.traf = true; this._trifftSpieler(A.schaden, 'schlag'); }
      if (a.klemmt > 0.06 || (a.t <= 0 && a.lang < A.lang * 0.6)) { e.push({ typ: 'beben', stark: 0.9 }, { typ: 'ton', art: 'boss_verkeilt', g }); this._erhole(A.verkeilt); }
      else if (a.t <= 0) this._erhole(A.erholung);
      else { vx = -Math.sin(a.winkel) * A.tempo; vz = -Math.cos(a.winkel) * A.tempo; }
    } else if (a.schritt === 'rollt') {
      const r = A.von + (A.bis - A.von) * (1 - Math.max(0, a.t) / A.dauer), d = Math.hypot(sp.x - a.x, sp.z - a.z);
      g.warn = { art: 'kreis', x: a.x, z: a.z, r, f: 1, still: true };
      if (!a.traf && Math.abs(d - r) < A.band / 2 && boden && sp.y - k.y < 0.8) { a.traf = true; this._trifftSpieler(A.schaden, 'stampf'); }
      if (a.t <= 0) this._erhole(A.erholung);
    } else if (a.schritt === 'schuss') {
      if (a.t <= 0) {
        if (a.n-- > 0) { a.t = A.takt; this.s._feuer(g, { x: a.fix.x, y: a.fix.y - 1, z: a.fix.z, h: 1.67 }, g.a.bolzen, A.schaden, 'bolzen', 0.62); }
        else this._erhole(A.erholung);
      }
    } else if (a.schritt === 'aus') {
      // barrage down the lane: stay out of it until it stops
      g.warn = { art: 'bahn', x: k.x, z: k.z, winkel: a.winkel, lang: a.lang + g.a.r, breit: A.breit, f: 1, fest: true, feuer: true };
      const dx = sp.x - k.x, dz = sp.z - k.z, vor = dx * -Math.sin(a.winkel) + dz * -Math.cos(a.winkel), quer = Math.abs(dx * Math.cos(a.winkel) - dz * Math.sin(a.winkel));
      if (!a.traf && vor > 0 && vor < a.lang + g.a.r && quer < A.breit / 2 + 0.1 && sp.y - k.y < 2.2) { a.traf = true; this._trifftSpieler(A.schaden, 'strahl'); }
      a.salve = (a.salve || 0) - dt;
      if (a.salve <= 0) { a.salve = 0.12; const d = 3 + this.r() * Math.max(0, a.lang - 2), q = (this.r() - 0.5) * (A.breit - 1); e.push({ typ: 'einschuss', g, x: k.x - Math.sin(a.winkel) * d + Math.cos(a.winkel) * q, z: k.z - Math.cos(a.winkel) * d - Math.sin(a.winkel) * q }); }
      if (a.t <= 0) this._erhole(A.erholung);
    } else if (a.schritt === 'erholung' && a.t <= 0) this.angriff = null;
    return [vx, vz, schaut];
  }
}
