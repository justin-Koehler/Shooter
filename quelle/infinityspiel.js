// Infinity, wired to the fight: the rules of a run (infinity.js) on top of the plaza run (platzlauf.js: ships, beacon,
// combo, HUD). d has what PlatzLauf needs, and:
//   seed() → number, zeit(name), zone(x, z, r, farbe, dauer?) a ring on the ground
//   schade(w, x, z)                  hurts the player, knallBild(x, z, r), strahl(x, y, z, g)  pictures only
//   bild                             infinitybild.js; figur(name) → the look of a boss and of the echo
//   kulisse                          infinity_kulisse.js: boxes and the train of a boss; raum: the collision world
//   bossMusik(an)
// Two players (online): infinitykoop.js. this.kp is null in a solo run.
import { PlatzLauf } from './platzlauf.js';
import { PlatzSpiel } from './platzspiel.js';
import { InfinityRegeln, ausstiegBonus, liesRekord, neuerRekord } from './infinity.js';
import { Wunder } from './infinity_wunder.js';
import { Kampf } from './infinity_bosse.js';
import { InfinityKoop, KOOP } from './infinitykoop.js';
import { verstaerke } from './platzwellen.js';

export const SPEICHER = 'infinityRekord';
const ICH = 'ich';
const en = (n) => n.toLocaleString('en-US');
// the signs on the two answers after a dimension boss
const bild = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, ring = (r) => `<circle cx="12" cy="12" r="${r}" fill="none" stroke="currentColor" stroke-width="2"/>`;
const TIEFER = bild(ring(9.5) + ring(5.5) + ring(2)), RAUS = bild('<path d="M13 3h8v18h-8v-3h5V6h-5z" fill="currentColor"/><path d="M16 12H4M9 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>');

export class InfinityLauf extends PlatzLauf {
  constructor(d) { super(d); this.wort = 'Level'; this.titel = 'Infinity'; this.kp = null; this.fern0 = this.fern; }

  // koop: { gast, sende(m), partner(), seed?, stand? } – online, see infinitykoop.js
  beginne(ab = 0, koop = null) {
    this.kp = koop ? new InfinityKoop(this, koop) : null;
    const P = super.beginne(0), d = this.d, R = liesRekord(d.merk.hol(SPEICHER));
    P.s = new PlatzSpiel(); P.s.extra = 1;   // one spare life: a single slip does not end a run
    P.alt = R; P.rekord = R.ebene; P.best = R.punkte;
    P.regeln = new InfinityRegeln(koop && koop.gast ? koop.seed : d.seed(), [ICH]); if (koop && koop.gast) this.ich.nr = 1;
    P.regeln.ebene = P.welle = Math.max(0, ab - 1);
    P.raum = null; P.dunkel = false;
    P.stat = { serie: 0, serieUhr: 0 }; P.zeit30 = 0;
    P.wunder = new Wunder({ gefecht: d.gefecht, spieler: d.spieler, held: d.held, schade: d.schade, knallBild: d.knallBild, zone: (...a) => d.zone(...a), hinweis: (t) => this.A.hinweis(t, 3), bombe: (x, z, u) => { if (this.kp && !this.kp.gast) this.kp.sende('bo', { x, z, u }); } });
    if (koop && koop.stand) { const k = koop.stand; Object.assign(P.regeln, { ebene: k.ebene, bosse: k.bosse }); P.welle = k.ebene; }
    return P;
  }
  weg() {
    if (!this.P) return;
    this._raumWeg(); if (this.kp) { this.kp.weg(); this.kp = null; } this._hell(); this.P.wunder.weg(); this.d.bild.weg(); this.d.bossMusik(false); this.d.anzeige.lauf(null);
    super.weg();
  }
  get ich() { return this.P.regeln.spieler.get(ICH); }
  _hell() { if (this.P.dunkel) { this.P.dunkel = false; this.d.zeit('abend'); } }
  _ort(a, b) { const d = this.d; return d.gefecht.plaetze(1, d.mitte, a, b)[0] || { x: d.mitte[0] + (a + b) / 2, z: d.mitte[1] }; }

  _plan() {
    const R = this.P.regeln, kp = this.kp; if (kp) kp.merke(); const pl = R.naechste(); if (!kp) return pl;
    if (kp.gast) return { ...pl, drops: [] };   // the robots come from the host
    kp.sende('ls', { e: this.P.welle }); return { ...pl, leben: pl.leben * KOOP.leben };
  }
  _start() {
    super._start();
    const P = this.P, pl = P.plan, d = this.d;
    this._raumWeg(); P.markenRest = pl.marken;
    if (pl.verdreht) this.A.hinweis('TWISTED – every robot carries a mark', 3);
    else if (pl.neuText) this.A.hinweis(pl.neuText, 3);
    if (pl.blackout) { P.dunkel = true; d.zeit('stromlos'); this.A.hinweis('BLACKOUT – the power is out', 3.5); this.K.warnung(0); }
    this.A.ziel(pl.boss ? '' : pl.text); if (this.kp) this.kp.zielText = pl.boss ? '' : pl.text;
    const M = P.raum = {};
    if (this.kp) { this.kp.teile(() => this._raum(M, pl)); return; }
    this._raum(M, pl);
  }
  get ruftTrupp() { return this.P.welle < 6 ? ['trooper', 'trooper'] : ['trooper', 'hound', 'trooper']; }
  // what this level puts into the world
  _raum(M, pl) {
    if (this.kp && this.kp.gast) return;
    if (pl.wer) M.kampf = new Kampf(this, pl.wer, this.P.welle);
  }
  // takes away whatever the last level put on the plaza
  _raumWeg() {
    const P = this.P, d = this.d, G = d.gefecht, M = P.raum;
    if (!M) return;
    P.raum = null; if (M.kampf) M.kampf.weg(); d.kulisse.leeren();
    G.schlacht.schuetzlinge = []; d.marke(null); d.bossMusik(false);
  }
  _dingWeg(id) { const G = this.d.gefecht, o = id !== undefined && G.dinge.alle && G.dinge.alle.get(id); if (o && !o.weg) { G.dinge._weg(o); G.bild.entferne(o); } }

  schritt(dt) {
    const P = this.P, d = this.d, R = P.regeln;
    if (P.stat.serieUhr > 0 && (P.stat.serieUhr -= dt) <= 0) P.stat.serie = 0;
    P.wunder.schritt(dt);
    if (this.kp) { this.kp.schritt(dt); if (this.kp.wartet()) { this.kp.zeige(this.kp.wartetext()); P.s.schritt(dt); this._hud(d.gefecht.lebend()); return; } }
    // the choice is still open (its menu was closed some other way): ask again, never go on without it
    if (!P.laeuft && P.wahl <= 0 && R.phase === 'ausstieg') { this._waehlen(); return; }
    super.schritt(dt);
  }

  // --- the levels
  _kampf(dt, lebend, schwarm) {
    const P = this.P, d = this.d, pl = P.plan, M = P.raum;
    if (this.kp && !this.kp.gast && !this.kp.teilen) { this.kp.teile(() => this._kampf(dt, lebend, schwarm)); return; }   // everything the level shows goes to both
    if (this.kp && this.kp.gast) return;   // the host decides
    if (M.kampf) {
      for (const g of d.gefecht.schlacht.gegner) if (!g.welleN) { g.welleN = P.welle; verstaerke(g, pl); }
      this._zeichne();
      M.kampf.schritt(dt); if (M.kampf.g.leben <= 0) { if (!M.aus) { M.aus = true; if (P.welle === 30) P.zeit30 = Math.round(P.s.zeit); this._abschalten(); this.Z(1.4); this.K.fanfare(); d.bossMusik(false); d.knallBild(M.kampf.g.k.x, M.kampf.g.k.z, 9); } if (!lebend) this._geschafft(); }
      return;
    }
    this._nachzuegler(dt, lebend);
    super._kampf(dt, lebend, schwarm);
    if (P.laeuft) this._zeichne();
  }
  // the last few robots far away or behind a wall for a long time: they come back to the player, nobody has to search
  _nachzuegler(dt, lebend) {
    const P = this.P, d = this.d, k = d.spieler.k;
    if (P.drops.length || !lebend || lebend > 3) { P.suchUhr = 0; return; }
    const G = d.gefecht.schlacht.gegner.filter((g) => g.leben > 0 && !g.boss), summe = G.reduce((s, g) => s + g.leben, 0);
    if (summe !== P.suchLeben) { P.suchLeben = summe; P.suchUhr = 0; }
    if ((P.suchUhr += dt) < 20) return;
    P.suchUhr = 0;
    for (const g of G) if (Math.hypot(g.k.x - k.x, g.k.z - k.z) > 12) { const q = d.gefecht.plaetze(1, [k.x, k.z], 9, 16)[0]; if (q) { g.k.x = q.x; g.k.z = q.z; g.k.y = 0.05; d.zone(q.x, q.z, 3, [0.8, 0.5, 1.5]); } }
  }
  // which of the new robots carry a mark
  _zeichne() {
    const P = this.P, G = this.d.gefecht.schlacht.gegner, pl = P.plan;
    for (const g of G) {
      if (g.geprueft) continue;
      g.geprueft = true;
      if (P.markenRest <= 0 || g.a.schwarm || g.boss || g.elite || g.art === 'koloss' || g.art === 'turm' || !(pl.verdreht || Math.random() < 0.45)) continue;
      P.markenRest--;
      P.wunder.zeichne(g, P.welle, pl.doppelt && Math.random() < 0.4 ? 2 : 1, G.find((o) => o !== g && o.leben > 0 && !o.band && !o.boss && !o.a.schwarm && o.art !== 'turm' && Math.hypot(o.k.x - g.k.x, o.k.z - g.k.z) < 16) || null);
    }
  }
  // everybody on the field shuts down: no points, no combo, a few of them with a bang
  _abschalten() {
    const P = this.P, G = this.d.gefecht; let n = 0;
    P.drops = []; P.dropUhr = 0; if (G.landungen) { G.landungen.leeren(); G.lbild.leeren(); }
    for (const g of G.schlacht.gegner) { g.stumm = true; g.leben = 0; g.zustand = n++ < 6 ? 'tot' : 'weg'; }
  }

  _geschafft() {
    if (this.kp) { if (!this.kp.darf()) return; if (this.kp.teilen) { this.kp.ohne(() => this._geschafft()); return; } if (this.kp.liegt) this.kp.hoch = true; this.kp.zeigt = ''; }
    const P = this.P, pl = P.plan;
    if (!P.regeln.geschafft()) return;
    if (this.kp && !this.kp.gast) this.kp.sende('lg', { e: P.welle });
    P.laeuft = false; P.rekord = Math.max(P.rekord, P.welle);
    P.pause = 6; P.wahl = P.regeln.phase === 'ausstieg' ? 2.2 : 0;
    this._raumWeg(); this._hell(); this.A.ziel('');
    const r = P.s.geschafft(P.welle);
    // a boss gives everything back: full health and the spare life
    if (pl.boss) { P.s.extra = Math.max(1, P.s.extra); this.H(999); } else this.H(60);
    this.Z(1.2); this.K.geschafft(); this._fx('geschafft', { welle: P.welle });
    this.A.banner(`Level ${P.welle} cleared`, `+${en(r.bonus)}${r.unberuehrt ? '  ·  untouched ×1.5' : ''}`, 2.4, 'blau');
  }

  // after a dimension boss: the way out (the game waits, without a time limit)
  _waehlen() {
    const P = this.P, d = this.d, R = P.regeln;
    if (R.phase !== 'ausstieg') return;
    const plus = ausstiegBonus(P.s.punkte, R.bosse);
    d.wahlMenue('Extract or go deeper?', `Level ${P.welle} · ${en(P.s.punkte)} points · bosses: ${R.bosse}`, [
      { w: 'weiter', name: 'Go deeper', text: 'A new reality, harder robots. If you fall, there is no extraction bonus.', haupt: true, bild: TIEFER },
      { w: 'raus', name: 'Extract', text: `End the run now: +${en(plus)} points`, bild: RAUS },
    ].map((x) => ({ ...x, w: `${P.welle}:${x.w}` })));
    d.haltMit('gabe');
  }
  // a button of the choice menu ('level:answer'). True while the game has to stay halted.
  antwort(w) {
    const P = this.P;
    if (!P) return false;
    const [e, was] = String(w).split(':');
    if (P.regeln.phase !== 'ausstieg') return P.regeln.phase === 'ende';
    if (+e !== P.welle) return true;
    return this.ausstieg(was === 'raus');
  }
  // extract or go deeper; online the answer waits for the other one (raus undefined: theirs has come in). True: stay halted
  ausstieg(raus) {
    const P = this.P, R = P.regeln; if (R.phase !== 'ausstieg') return false;
    if (this.kp) { raus = this.kp.entscheide(raus); if (raus === null) return false; }
    if (!R.entscheide(ICH, raus, P.welle)) return true;
    if (R.phase === 'ende') { if (R.belohne(ICH)) P.s.dazu(P.bonus = ausstiegBonus(P.s.punkte, R.bosse)); this._schluss(true); return true; }
    return false;
  }
  nimm() {}        // the plaza's own upgrades do not exist here
  vomGast() {}
  nachricht(m) { if (this.kp) this.kp.nachricht(m); }

  ereignis(e) {
    const P = this.P, M = P.raum;
    if (this.kp && this.kp.teilen) { this.kp.ohne(() => this.ereignis(e)); return; }
    if (e.partner && e.ding) return;
    if (e.typ !== 'tot') { super.ereignis(e); return; }
    if (e.g.stumm) return;
    if (e.g.fernTot) { P.wunder.tot(e.g, P.welle); return; }   // the partner's kill: their points
    super.ereignis(e);
    const S = P.stat; S.serie++; S.serieUhr = 1.5; if (S.serie > (S.besteSerie || 0)) S.besteSerie = S.serie;
    P.wunder.tot(e.g, P.welle, this.kp && this.kp.gast ? 'fremd' : '');
  }
  bossBild() { if (this.kp && this.kp.gast) return this.P && this.P.laeuft ? this.kp.hd.b || null : null; const M = this.P && this.P.raum; return M && M.kampf ? M.kampf.anzeige() : null; }
  // every hit the hero landed this frame (gegner.js, zahlen): the record keeps the hardest one
  hiebe(L) { const P = this.P; if (P && P.stat) for (const t of L) if (t.w > (P.stat.hieb || 0)) P.stat.hieb = t.w; }
  ende() {
    const P = this.P;
    const liegt = this.kp && this.kp.liegt;
    if (!liegt && P.s.aufstehen()) return false;
    if (this.kp) { const r = this.kp.gefallen(); if (r !== null) return r; }   // online: lies there until the partner helps or the level is won
    P.regeln.verloren();
    this._schluss(false);
    return true;
  }
  _schluss(raus) {
    const P = this.P, s = P.s, d = this.d, R = P.regeln, t = Math.round(s.zeit), rekord = s.punkte > P.best;
    if (P.gespeichert) return;
    P.gespeichert = true;
    const werte = { schaden: Math.round(P.stat.hieb || 0), serie: P.stat.besteSerie || 0, combo: s.besteCombo, zeit30: P.zeit30 };
    d.merk.setz(SPEICHER, JSON.stringify(neuerRekord(P.alt, { ebene: P.welle, punkte: s.punkte, bosse: R.bosse, raus, ...werte })));
    d.menue.ende({
      titel: raus ? 'Extracted' : 'Fallen', wort: 'Level', welle: P.welle, punkte: s.punkte, roboter: s.roboter, rekord, bestWelle: Math.max(P.rekord, P.welle), bestPunkte: Math.max(P.best, s.punkte), nochmal: this.kp && this.kp.gast ? '' : 'infinity',
      mehr: [...(raus ? [['Extraction', `+${en(P.bonus)}`]] : []), ['Bosses', R.bosse], ['Best combo', s.besteCombo], ['Time', `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`], ['Seed', R.seed]],
      werte: { combo: s.besteCombo, kopf: s.kopf || 0, bosse: R.bosse, sekunden: t, raus },
      gaben: [],
    });
    d.haltMit('ende');
  }

  _hud(lebend) {
    const P = this.P, M = P.raum, pl = P.plan;
    super._hud(lebend);
    const bald = P.welle + 5 - P.welle % 5, W = P.laeuft && pl && pl.verdreht ? 'Twisted' : P.dunkel ? 'Blackout' : '';
    this.d.anzeige.lauf({ boss: P.laeuft && P.welle % 5 === 0 ? '' : bald, anomalie: W, uhr: null });
    if (this.kp && !P.laeuft && (this.kp.gast || this.kp.zeigt)) { this.A.welle(P.welle ? `Level ${P.welle}` : 'Fracture', 'Waiting for your partner'); return; }
    if (!P.laeuft || !M) { this.A.welle(P.welle ? `Level ${P.welle}` : 'Fracture', `Level ${P.welle + 1} in ${Math.max(1, Math.ceil(P.pause))} s${P.rekord ? ` · best: level ${P.rekord}` : ''}`); return; }
    let rest;
    if (this.kp && this.kp.gast) rest = this.kp.hd.r || pl.text;
    else if (M.kampf) rest = M.kampf.B.tipp;
    else rest = lebend === 1 && !P.drops.length ? '1 robot left' : `${P.drops.reduce((a, x) => a + x.length, 0) + lebend} robots left`;
    this.rest = rest; this.A.welle(`Level ${P.welle} · ${pl.name}`, rest);
  }
}
