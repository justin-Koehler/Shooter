// Plaza waves, the run (11 Dec): wires platzwellen.js (what comes) and platzspiel.js (score, upgrades) to the fight.
// d (from main.js): gefecht, anzeige, klang, held, spieler, merk, menue, mitte [x, z], handy,
//   haltMit(seite), vollesMagazin(), platzAn(an), zeitlupe(s), skillPunkt(welle), marke([x, z] | null), gerettet(),
//   fern(m): to the co-op guest (only while hosting); gefuehl(art, info): optional game-feel hook (shake, bursts) – art: welle, geschafft, combo, kraft, bake
// Co-op (11 Dec): the host runs the waves; announcements, sounds, heals, pick-ups, the beacon, the upgrade offer and the end
// go to the guest as 'pl' messages {t, ...} and PlatzGast plays them there. Upgrades are team upgrades: both players pick one.
import { platzWelle, verstaerke } from './platzwellen.js';
import { PlatzSpiel, KRAFT_DAUER, GABEN } from './platzspiel.js';

export const ANZEIGE = ['banner', 'hinweis', 'ziel', 'welle', 'punkte', 'combo'];
export const KLAENGE = ['fanfare', 'geschafft', 'funk', 'warnung', 'superBereit', 'superkraft', 'marker'];
const STETIG = ['welle', 'punkte', 'combo'];   // sent only when they change

const GROSS = 12, GROSS_HANDY = 8, SCHWARM = 40;   // robots on the field at once: keeps 60 fps and the plaza readable
const en = (n) => n.toLocaleString('en-US');

export class PlatzLauf {
  constructor(d) {
    this.d = d; this.P = null; this._alt = {}; this.wort = 'Wave'; this.titel = 'Plaza Waves';
    this.fern = (t, m = {}) => { if (d.fern) d.fern({ t, ...m }); };
    this.A = {}; this.K = {};
    for (const f of ANZEIGE) this.A[f] = (...a) => {
      d.anzeige[f](...a);
      const j = JSON.stringify(a);
      if (!STETIG.includes(f) || this._alt[f] !== j) { this._alt[f] = j; this.fern('a', { f, a }); }
    };
    for (const f of KLAENGE) this.K[f] = (...a) => { d.klang[f](...a); this.fern('k', { f }); };
    this.Z = (s) => { d.zeitlupe(s); this.fern('z', { s }); };
    this.H = (n) => { d.held.heile(n); this.fern('h', { n }); };
  }
  _fx(art, info) { if (this.d.gefuehl) this.d.gefuehl(art, info); }
  _sammler(art, x, z, dauer) { this.d.gefecht.sammler(art, x, z, dauer); this.fern('d', { art, x, z, dauer }); }

  // start a run; returns the state main.js keeps as lauf.platz
  beginne(ab = 0) {
    const { merk, held } = this.d;
    this._alt = {};
    return this.P = {
      welle: Math.max(0, ab - 1), pause: 5, laeuft: false, drops: [], dropUhr: 0, plan: null, wahl: 0, bake: null, bakeUhr: 0,
      rekord: parseInt(merk.hol('platzRekord') || '0', 10) || 0, best: parseInt(merk.hol('platzPunkte') || '0', 10) || 0,
      s: new PlatzSpiel(), max0: held.max, gerettet: this.d.gerettet(),
    };
  }
  // leaving the mode: upgrades must not follow the hero into other modes
  weg() {
    if (!this.P) return;
    this.d.held.max = this.P.max0; this.d.gefecht.schlacht.mehr = 1; this.d.marke(null); this.P = null;
  }

  schritt(dt) {
    const P = this.P, d = this.d, s = P.s;
    s.schritt(dt);
    d.gefecht.schlacht.mehr = s.schaden;
    d.held.max = P.max0 + s.mehrLeben * (d.held.mass || 1);
    const g = d.gerettet();
    if (g > P.gerettet) { P.gerettet = g; s.dazu(300); this.A.hinweis('Saved!  +20 health  +300', 1.8); }
    const lebend = d.gefecht.lebend(), schwarm = d.gefecht.schwarmLebend();
    if (P.wahl > 0) { if ((P.wahl -= dt) <= 0) this._waehlen(); }
    else if (!P.laeuft) {
      const vor = Math.ceil(P.pause); P.pause -= dt;
      if (Math.ceil(P.pause) !== vor && vor <= 4 && vor >= 2) this.K.funk();   // 3, 2, 1
      if (P.pause <= 0) this._start();
    } else this._kampf(dt, lebend, schwarm);
    this._hud(lebend);
  }

  _plan(n) { return platzWelle(n); }   // Infinity (infinityspiel.js) brings its own
  _start() {
    const P = this.P, d = this.d, pl = P.plan = this._plan(++P.welle);
    P.drops = pl.drops.slice(); P.dropUhr = 0; P.laeuft = true; P.bake = null;
    this.A.banner(`${this.wort} ${P.welle}`, `${pl.name} – ${pl.text}`, pl.boss || pl.neu ? 3.6 : 2.8, pl.boss ? 'rot' : pl.neu ? 'blau' : '');
    if (pl.mods.length) this.A.hinweis(pl.mods.map((m) => `${m.name.toUpperCase()}: ${m.text}`).join('   ·   '), 4.5);
    this.K.fanfare(); if (pl.boss) this.K.warnung(0); this._fx('welle', { boss: pl.boss });
    this.A.ziel(pl.bake ? 'Destroy the beacon – it keeps calling ships' : '');
    if (pl.bake) {
      const M = d.mitte, q = d.gefecht.plaetze(1, M, 9, 17)[0] || { x: M[0] + 12, z: M[1] };
      P.bake = d.gefecht.objekt('sendemast', q.x, q.z, Math.round(700 * pl.leben)); P.bakeUhr = 6; d.marke([q.x, q.z]);
      this.fern('b', { x: q.x, z: q.z, leben: Math.round(700 * pl.leben) });
    }
  }

  get ruftTrupp() { return ['laeufer', 'laeufer']; }   // whom the beacon calls
  _kampf(dt, lebend, schwarm) {
    const P = this.P, d = this.d, pl = P.plan, G = d.gefecht, M = d.mitte, gross = lebend - schwarm, cap = d.handy ? GROSS_HANDY : GROSS;
    P.dropUhr -= dt;
    if (P.drops.length && P.dropUhr <= 0) {
      const fr = P.drops[0], klein = fr[0] === 'krabbler';
      if (klein ? schwarm + fr.length <= SCHWARM : gross < cap) {
        P.drops.shift();
        // always around the monument (Justin, 10 Dec); drop-ship assault: spread wide around the plaza
        const [a, b] = pl.thema === 'landung' ? [14, 28] : [6, 16], q = G.plaetze(1, M, a, b)[0] || { x: M[0] + 9, z: M[1] };
        if (fr[0] === 'koloss' || fr[0] === 'goliath') G.setze(fr[0], q.x, q.z); else G.landen(q.x, q.z, fr);
        P.dropUhr = pl.abstand;
      } else P.dropUhr = 0.5;
    }
    // the beacon calls two Walkers every 7 s while it stands
    if (P.bake && !G.dinge.lebt(P.bake)) this._bakeWeg();
    if (P.bake && (P.bakeUhr -= dt) <= 0) {
      P.bakeUhr = 7;
      const q = G.plaetze(1, M, 8, 18)[0];
      if (q && gross < cap) G.landen(q.x, q.z, this.ruftTrupp.slice());
    }
    for (const g of G.schlacht.gegner) if (!g.welleN) {
      g.welleN = P.welle; verstaerke(g, pl);   // this wave's life, armour, speed (and the elite)
      if (g.elite) this.A.banner(g.elite.toUpperCase(), 'Elite Breaker – strip the armour, then hit the core', 3.2, 'rot');
    }
    if (!P.drops.length && lebend === 0 && !P.bake && P.dropUhr < 0.6) this._geschafft();
  }

  _bakeWeg() {
    const P = this.P, d = this.d, p = Math.round(500 * Math.max(1, P.welle / 4));
    this._fx('bake', {}); P.bake = null; P.s.dazu(p); d.marke(null); this.fern('bw'); this.A.ziel('');
    this.A.banner('Beacon down', `+${en(p)} – no more ships`, 2, 'blau'); this.Z(0.6);
  }

  _geschafft() {
    const P = this.P, d = this.d, r = P.s.geschafft(P.welle);
    P.laeuft = false; P.wahl = 2.2; P.pause = 4;
    if (P.welle > P.rekord) { P.rekord = P.welle; d.merk.setz('platzRekord', String(P.welle)); }
    this.H(30); this.Z(1.2); this.K.geschafft(); this._fx('geschafft', { welle: P.welle });
    this.A.banner(`Wave ${P.welle} cleared`, `+${en(r.bonus)}${r.unberuehrt ? '  ·  untouched ×1.5' : ''}`, 2.4, 'blau');
    if (P.welle % 5 === 0) d.skillPunkt(P.welle);
    this.d.platzAn(true); this.fern('c');   // torn-down cover stands again
  }

  // breather: choose one of three upgrades (the game waits)
  _waehlen() {
    const P = this.P, d = this.d;
    this.fern('o', { liste: P.s.angebot(Math.random).map((g) => g.id), welle: P.welle + 1 });   // the guest chooses too
    d.menue.gaben(P.s.angebot(Math.random), P.welle + 1); d.haltMit('gabe');
  }
  nimm(id, gast = false) {
    const P = this.P, d = this.d, g = P && P.s.nimm(id);
    if (!g) return;
    if (id === 'flicken') { d.held.max = P.max0 + P.s.mehrLeben * (d.held.mass || 1); this.fern('m', { n: P.s.mehrLeben }); this.H(999); }
    this.K.superBereit(); this.A.hinweis(`${gast ? 'Partner: ' : ''}${g.name} – ${g.text}`, 2.5);
  }
  // co-op host: the guest's upgrade choice and its hits on the beacon
  vomGast(m) {
    if (!this.P || !m) return;
    if (m.t === 'gabe' && GABEN.some((g) => g.id === m.id)) this.nimm(m.id, true);
    else if (m.t === 'bt' && this.P.bake && m.s > 0) this.d.gefecht.dinge.treffe(this.P.bake, Math.min(+m.s || 0, 400));
  }

  // every fight event while the plaza runs
  ereignis(e) {
    const P = this.P, s = P.s, d = this.d;
    if (e.typ === 'tot') {
      const G = d.gefecht, g = e.g, m0 = s.mult, pk = s.abschuss(g.art, Math.max(1, P.welle), e.kopf, P.plan || {}, !!g.elite);
      this.A.hinweis(`+${en(pk)}${e.kopf ? '  Headshot' : ''}${s.mult > 1 ? `  ×${s.mult}` : ''}`, 0.9);
      if (s.mult > m0) { this._fx('combo', { mult: s.mult }); this.K.marker(true); this.A.banner(`×${s.mult}`, `${s.combo} combo – keep it going`, 0.9, ''); }   // a combo step
      if (s.heilung) this.H(s.heilung);
      if (g.elite || Math.random() < s.kraftChance(g.art)) this._sammler('kraft', g.k.x, g.k.z, 15);
      else if (Math.random() < 0.04 * s.hat('beute')) this._sammler('herz', g.k.x, g.k.z, 20);
      if (g.elite) { this.A.banner(`${g.elite} down`, 'It dropped an Overdrive core', 2.4, 'blau'); this.Z(1); }
    } else if (e.typ === 'treffer') s.getroffen();
    else if (e.typ === 'gesammelt' && e.ding.art === 'kraft') {
      s.kraftUhr = KRAFT_DAUER; this._fx('kraft', { x: e.ding.x, z: e.ding.z }); d.vollesMagazin(); this.K.superBereit();
      this.A.banner('Overdrive', `double damage for ${KRAFT_DAUER} s`, 1.6, 'rot');
    } else if (e.typ === 'zerstoert' && e.ding.id === P.bake) this._bakeWeg();
  }

  // the hero fell: an extra life lets them get up (true = keep going), otherwise the end screen
  ende() {
    const P = this.P, s = P.s, d = this.d;
    if (s.aufstehen()) return false;
    const rekord = s.punkte > P.best;
    if (rekord) d.merk.setz('platzPunkte', String(s.punkte));
    const t = Math.round(s.zeit);
    const e = {
      welle: P.welle, punkte: s.punkte, roboter: s.roboter, rekord, bestWelle: Math.max(P.rekord, P.welle), bestPunkte: Math.max(P.best, s.punkte), nochmal: 'platz',
      mehr: [['Best combo', s.besteCombo], ['Headshots', s.kopf], ['Time', `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`]],
      gaben: s.genommen, werte: { combo: s.besteCombo, kopf: s.kopf, sekunden: t },
    };
    d.menue.ende(e); this.fern('e', { e: { ...e, rekord: false } });
    d.haltMit('ende');
    return true;
  }
  // after main.js stood the hero up again: a blast throws the robots back
  aufgestanden() {
    const d = this.d, k = d.spieler.k;
    d.gefecht.wucht(k.x, k.y + 1, k.z, 9, 250, 14);
    this.K.superkraft(); this.Z(1);
    this.A.banner('Second wind', this.P.s.extra ? `${this.P.s.extra} extra life left` : 'last life – make it count', 2.4, 'blau');
  }

  _hud(lebend) {
    const P = this.P, s = P.s, A = this.A;
    if (P.laeuft) {
      const rest = P.drops.reduce((a, x) => a + x.length, 0) + lebend;
      A.welle(`${this.wort} ${P.welle} · ${P.plan.name}`, P.bake ? 'Destroy the beacon!' : rest === 1 ? '1 robot left' : `${rest} robots left`);
    } else A.welle(P.welle ? `${this.wort} ${P.welle} cleared` : this.titel, `${this.wort} ${P.welle + 1} in ${Math.max(1, Math.ceil(P.pause))} s${P.rekord ? ` · best: ${this.wort.toLowerCase()} ${P.rekord}` : ''}`);
    A.punkte(s.punkte);
    A.combo(s.combo, s.mult, s.combo ? Math.round(s.comboUhr / s.fenster * 20) / 20 : 0, Math.ceil(s.kraftUhr));
  }
}

// co-op guest: plays what the host's plaza run sends, picks its own upgrade, shoots the same beacon.
// d: anzeige, klang, held, gefecht, menue, haltMit(seite), zeitlupe(s), platzAn(an), sende(m)
export class PlatzGast {
  constructor(d) {
    this.d = d; this.max0 = null; this.bake = null;
    const D = d.gefecht.dinge, treffe = D.treffe.bind(D);
    D.treffe = (id, s, ...r) => { if (this.bake !== null && id === this.bake) d.sende({ t: 'bt', s }); return treffe(id, s, ...r); };
  }
  nachricht(m) {
    const d = this.d;
    if (!m || typeof m.t !== 'string') return;
    if (this.max0 === null) this.max0 = d.held.max;
    if (m.t === 'a' && ANZEIGE.includes(m.f) && Array.isArray(m.a)) d.anzeige[m.f](...m.a);
    else if (m.t === 'k' && KLAENGE.includes(m.f)) d.klang[m.f](0);
    else if (m.t === 'z') d.zeitlupe(Math.min(2, +m.s || 0));
    else if (m.t === 'h') d.held.heile(Math.min(999, +m.n || 0));
    else if (m.t === 'm') d.held.max = this.max0 + Math.min(200, +m.n || 0);
    else if (m.t === 'c') d.platzAn(true);
    else if (m.t === 'd' && (m.art === 'kraft' || m.art === 'herz')) d.gefecht.sammler(m.art, +m.x, +m.z, +m.dauer || 15);
    else if (m.t === 'b') { this.weg(true); this.bake = d.gefecht.objekt('sendemast', +m.x, +m.z, +m.leben || 700); }
    else if (m.t === 'bw') this.weg(true);
    else if (m.t === 'o' && Array.isArray(m.liste)) { d.menue.gaben(m.liste.map((id) => GABEN.find((g) => g.id === id)).filter(Boolean), +m.welle || 1); d.haltMit('gabe'); }
    else if (m.t === 'e' && m.e) { d.menue.ende({ ...m.e, nochmal: '' }); d.haltMit('ende'); }
  }
  nimm(id) { this.d.sende({ t: 'gabe', id }); }
  // nurBake: only take the local beacon away; otherwise also undo the team's max-health upgrade
  weg(nurBake = false) {
    const d = this.d, o = this.bake !== null && d.gefecht.dinge.alle.get(this.bake);
    if (o && !o.weg) { d.gefecht.dinge._weg(o); d.gefecht.bild.entferne(o); }
    this.bake = null;
    if (!nurBake && this.max0 !== null) { d.held.max = this.max0; this.max0 = null; }
  }
}
