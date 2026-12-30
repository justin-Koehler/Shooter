// Infinity, wired to the fight: the rules of a run (infinity.js) on top of the plaza run (platzlauf.js: ships, beacon,
// combo, HUD). d has what PlatzLauf needs, and:
//   anwenden(boni | null)            writes the run's card values into the hero (null: back to the values before the run)
//   mitAxt() → bool, zeit(name), wahlMenue(titel, text, liste), seed() → number, brenner, blaster,
//   zone(x, z, r, farbe, dauer?)     a ring on the ground
//   knall(x, y, z, K)                a tank blast, imSlide() → bool, gewehrSchaden() → number
//   schade(w, x, z)                  hurts the player, knallBild(x, z, r), strahl(x, y, z, g, art)  pictures only
//   bild                             infinitybild.js: portale, station, weg; figur(name) → the look of the echo and the false boss
//   kulisse                          infinity_kulisse.js: boxes, the train, the space between the worlds; raum: the collision world; versetze(x, y, z, gier?)
//   fusionZeigen(f, neu), blitz(x, y, z, art), bossMusik(an), sag(text), grund() → the hero's numbers without cards (infinitybau.js), bau(html | null) the build overview
// Two players (online): infinitykoop.js. this.kp is null in a solo run.
import { PlatzLauf } from './platzlauf.js';
import { PlatzSpiel } from './platzspiel.js';
import { InfinityRegeln, PORTALE, LEBEN_MAX, SCHATZ_KRISTALLE, vorschau, ausstiegBonus, liesRekord, neuerRekord, liesEcho, merkEcho, liesFunde } from './infinity.js';
import { karte, opfer, rechne, RAENGE } from './infinity_karten.js';
import { Wunder, MARKEN } from './infinity_wunder.js';
import { Effekte, DECKEL } from './infinity_effekte.js';
import { menue, tu, oeffne } from './infinity_sammler.js';
import { form } from './comicblatt.js';
import { Chronik, ausgabe } from './infinityende.js';
import { GEGNER_NAMEN } from './gegnerliste.js';
import { RAUM, erreichbar } from './infinity_raeume.js';
import { Kampf } from './infinity_bosse.js';
import { InfinityKoop, KOOP } from './infinitykoop.js';
import { verstaerke } from './platzwellen.js';
import { kunst } from './infinitykunst.js';
import { aenderung, partner, fusionMit, zahlen, sternbild, buende, domaene, realitaet } from './infinitybau.js';
import { zeichen } from './infinityzeichen.js';
import { symbolReihe } from './menue.js';

export const SPEICHER = 'infinityRekord', ECHO_SPEICHER = 'infinityEcho', FUNDE_SPEICHER = 'infinityFunde';
const P_fus = (P) => P.regeln.fusionen('ich');
const ICH = 'ich', ZONE = 9, GRUEN = [0.3, 1, 0.55], GELB = [1, 0.75, 0.2], BLAU = [0.3, 0.9, 1.2];
const en = (n) => n.toLocaleString('en-US'), S_ = '◆';

// the plaza's score rules with the cards' values instead of the plaza's own upgrades
export class InfinityPunkte extends PlatzSpiel {
  // mass: health and healing of the cards are the numbers the player sees; the fight counts for a hero with 100 health
  constructor(mass = 1, max = 100) { super(); this.b = rechne({}); this.mass = mass; this.max0 = max; this.extra = 1; }   // one spare life from the start: a single slip does not end a run
  get fenster() { return super.fenster + this.b.kette; }
  get schutz() { return 1 + this.b.schutz; }
  get heilung() { return 0; }   // blood: ereignis() below
  get mehrLeben() { return (this.b.leben + this.max0 * this.b.lebenF) / this.mass; }
  hat(id) { return id === 'beute' ? this.b.beute : super.hat(id); }
}

export class InfinityLauf extends PlatzLauf {
  constructor(d) { super(d); this.wort = 'Level'; this.titel = 'Infinity'; this.kp = null; this.fern0 = this.fern; }

  // koop: { gast, sende(m), partner(), seed?, stand? } – online, see infinitykoop.js
  beginne(ab = 0, koop = null) {
    this.kp = koop ? new InfinityKoop(this, koop) : null;
    const P = super.beginne(0), d = this.d, R = liesRekord(d.merk.hol(SPEICHER));
    P.s = new InfinityPunkte(d.held.mass, d.held.max); P.alt = R; P.rekord = R.ebene; P.best = R.punkte;
    P.regeln = new InfinityRegeln(koop && koop.gast ? koop.seed : d.seed(), [ICH]); if (koop && koop.gast) this.ich.nr = 1;
    P.regeln.held = d.held1 ? d.held1() : 'funke';   // whose cards
    P.regeln.ebene = P.welle = Math.max(0, ab - 1);
    P.raum = null; P.spaeter = []; P.markeUhr = 0; P.dunkel = false; P.t = 0; P.rest = 0; P.tore = null;
    P.schwung = 0; P.sturmUhr = 0; P.glutPlus = 0; P.turmBis = 0; P.alarm = false; P.funde = liesFunde(d.merk.hol(FUNDE_SPEICHER)); P.fus = new Set();
    P.stat = { kette: 0, serie: 0, serieUhr: 0, geheim: 0, neu: [] }; P.echo = liesEcho(d.merk.hol(ECHO_SPEICHER));
    P.chronik = new Chronik(() => this._lage()); P.zeit30 = 0;
    P.wunder = new Wunder({ gefecht: d.gefecht, spieler: d.spieler, held: d.held, mitAxt: d.mitAxt, schade: d.schade, strahl: d.strahl, knallBild: d.knallBild, zone: (...a) => d.zone(...a), hinweis: (t) => this.A.hinweis(t, 3), bombe: (x, z, u) => { if (this.kp && !this.kp.gast) this.kp.sende('bo', { x, z, u }); } });
    P.effekte = P.wunder.effekte = new Effekte({ gefecht: d.gefecht, spieler: d.spieler, wunder: P.wunder, blitz: (x, y, z, art) => d.blitz(x, y, z, art) });
    P.wunder.faktor = () => this.faktor; P.regeln.was.grab = !!P.echo; P.regeln.was.ohne = koop ? [...KOOP.ohne] : d.bahn ? [] : ['zug', 'parkour']; P.grab = P.echo;
    if (koop) { P.regeln.was.grab = false; const s = koop.stand; if (s) { Object.assign(P.regeln, { ebene: s.ebene, bosse: s.bosse, weg: s.weg }); Object.assign(P.regeln.was, s.was); P.welle = s.ebene; } }
    P.grund = d.grund(); P.reihe = '';
    P.wunder.hat = (id) => P.regeln.hat(ICH, id);
    this._boni();
    return P;
  }
  weg() {
    if (!this.P) return;
    this._raumWeg(); if (this.kp) { this.kp.weg(); this.kp = null; } this._hell(); this.P.wunder.weg(); this.P.effekte.leeren(); this.d.bild.weg(); Object.assign(this.d.held, { nurBlut: false, heilBis: 1 }); this.d.bossMusik(false); this.d.anzeige.lauf(null); this.d.bau(null);
    super.weg(); this.d.anwenden(null);
  }
  get ich() { return this.P.regeln.spieler.get(ICH); }
  // the damage factor of the curses right now
  get faktor() { const B = this.P.s.b, h = this.d.held; return Math.min(DECKEL.faktor, (1 + B.wucht) * (B.atem && h.leben < h.max * 0.3 ? 1 + B.atem : 1)); }
  _boni() {
    const P = this.P, d = this.d;
    P.s.b = P.regeln.boni(ICH); d.anwenden(P.s.b, this.ich); P.takt0 = d.blaster.takt; Object.assign(P.wunder, { raub: P.s.b.raub, befehl: P.s.b.befehl, knallF: 1 + P.s.b.knall }); Object.assign(d.held, { nurBlut: !!P.s.b.nurBlut, heilBis: 1 + P.s.b.heilBis });
    P.reihe = symbolReihe(this._habe());
    d.held.max = P.max0 + P.s.mehrLeben * P.s.mass; d.held.leben = Math.min(d.held.leben, d.held.max);
    const F = P.regeln.fusionen(ICH);
    for (const f of F) if (!P.fus.has(f.id)) this._fusion(f);
    P.fus = new Set(F.map((f) => f.id)); d.bild.zier([...P.fus]);
  }
  // two cards became something new
  _fusion(f) {
    const P = this.P, d = this.d, neu = !P.funde.includes(f.id);
    if (neu) { P.funde.push(f.id); P.stat.neu.push(f.name); P.stat.geheim++; P.chronik.merk('fusion', f.name, 'New discovery', P.welle); d.merk.setz(FUNDE_SPEICHER, JSON.stringify(P.funde)); }
    this.K.fanfare(); this.K.superkraft(); d.fusionZeigen(f, neu); this.A.hinweis(`${f.name} – ${f.text}`, 5);
  }
  // the build so far, dearest first
  _habe() {
    const p = this.ich;
    return [...P_fus(this.P).map((f) => ({ bild: zeichen(f.id), farbe: '#ffe08a', n: 1, name: f.name })), ...Object.keys(p.stufen).map(karte).sort((a, b) => b.rang - a.rang).map((k) => ({ bild: zeichen(k.id), farbe: RAENGE[k.rang].farbe, n: p.stufen[k.id], name: k.name })), ...p.opfer.map((id) => ({ bild: zeichen(id), farbe: '#b8a6d9', n: 1, name: opfer(id).name }))];
  }
  // what a card shows on the choice menu
  _kartenBild(k) {
    const p = this.ich, n = p.stufen[k.id] || 0;
    return { bild: zeichen(k.id), kunst: kunst(k.id), rang: k.vorrat ? null : RAENGE[k.rang], bruch: k.rang >= 4 ? k.rang : 0, seltenheit: k.vorrat ? '' : RAENGE[k.rang].name.toLowerCase(), preis: k.preis, werte: aenderung(k, p.stufen, p.opfer, this.P.grund, p.plus), fusion: k.vorrat ? null : fusionMit(k.id, p.stufen, this.P.funde)[0], bund: k.vorrat ? [] : partner(k.id, p.stufen), stand: k.vorrat ? 'one time' : `${n} / ${k.max}` };
  }
  _besser(k) { const p = this.ich; return aenderung(k, p.stufen, p.opfer, this.P.grund, p.plus, true); }
  // Tab: the build as a constellation, with the real numbers. The game waits.
  bauText() {
    const P = this.P, p = this.ich, pl = P.plan, B = buende(p.stufen), li = (L) => L.map((x) => `<li>${x}</li>`).join('');
    const jetzt = [...(P.laeuft && pl && pl.farbe && !pl.ruhig && pl.farbe !== 'blau' ? [`${PORTALE[pl.farbe].name}: ${PORTALE[pl.farbe].lohn}`] : []), ...(P.dunkel ? ['Blackout'] : []), ...(P.laeuft && pl && pl.verdreht ? ['Twisted room: every robot carries a mark'] : []),
      ...[...P.wunder.kennt].map((m) => `${MARKEN[m].name}: ${MARKEN[m].text}`), ...p.opfer.map((id) => `Sacrifice – ${opfer(id).name}: ${opfer(id).text}`), ...P.regeln.flueche(ICH).map((f) => `Curse – ${f.name}: ${f.preis}`), ...(p.leihe ? [`Lent by the Law of Chaos: ${karte(p.leihe).name}`] : []), ...(P.turmBis >= P.welle ? [`The turret stays until level ${P.turmBis}`] : []), ...(P.s.extra ? [`Extra lives: ${P.s.extra}`] : [])];
    return `<header><h2>Your build</h2><p>Level ${P.welle} · ${realitaet(P.regeln.seed, P.welle)} · Domain: <b>${domaene(p.stufen, P.regeln.held)}</b></p></header><div class="stern">${sternbild(p.stufen, P.funde, P.regeln.held)}<p id="inf-tipp">Point at a star to see what it does.${P.regeln.held === 'funke' ? ' “?” is a fusion nobody has found yet.' : ''}</p></div>
      <section><h3>Real numbers</h3><dl>${zahlen(p.stufen, p.opfer, P.grund, p.plus, P.regeln.held).map((x) => `<dt>${x.name}</dt><dd${x.neu ? ' class="neu"' : ''}>${x.wert}</dd>`).join('')}</dl>
      ${P.regeln.held === 'funke' || B.length ? `<h3>Synergies</h3><ul class="bund">${B.length ? li(B.map((x) => `<b>${x.a} + ${x.b}</b> ${x.text}`)) : li(['Cards that fit together are joined by a line.'])}</ul>` : ''}
      <h3>Modifiers</h3><ul>${jetzt.length ? li(jetzt) : li(['None'])}</ul></section><footer><kbd>Tab</kbd> back to the fight</footer>`;
  }
  _hell() { if (this.P.dunkel) { this.P.dunkel = false; this.d.zeit('abend'); } }
  _scherben(n) { const P = this.P; P.rest += n * ((P.plan && P.plan.stuecke) || 1) * (1 + P.s.b.gier); const g = Math.floor(P.rest); P.rest -= g; this.ich.scherben += g; }
  _ort(a, b) { const d = this.d; return d.gefecht.plaetze(1, d.mitte, a, b)[0] || { x: d.mitte[0] + (a + b) / 2, z: d.mitte[1] }; }

  _plan() {
    const R = this.P.regeln, kp = this.kp; if (kp) kp.merke(); const pl = R.naechste(); if (!kp) return pl;
    if (kp.gast) return { ...pl, drops: [], bake: false };   // the robots and the beacon come from the host
    kp.sende('ls', { e: this.P.welle }); return { ...pl, leben: pl.leben * KOOP.leben };
  }
  // boxes of a room, for both players
  kasten(...a) { const b = this.d.kulisse.kasten(...a); if (this.kp) this.kp.sende('ka', { a }); return b; }
  _start() {
    super._start();
    const P = this.P, pl = P.plan, d = this.d, G = d.gefecht;
    this._raumWeg(); P.t = 0; P.markenRest = pl.marken; P.lohn = {}; P.alarm = false;
    if (P.s.b.gier && P.drops.length && !pl.boss) { P.markenRest += 3; P.drops.push([P.welle > 9 ? 'warden' : 'breacher']); }
    if (pl.farbe && pl.farbe !== 'blau' && !pl.ruhig) this.A.hinweis(`${PORTALE[pl.farbe].name.toUpperCase()}: ${PORTALE[pl.farbe].lohn}`, 3);
    else if (pl.neuText) this.A.hinweis(pl.neuText, 3);
    if (pl.blackout) { P.dunkel = true; d.zeit('stromlos'); this.A.hinweis('BLACKOUT – the power is out', 3.5); this.K.warnung(0); }
    if (!pl.bake) this.A.ziel(pl.boss ? '' : pl.text); if (this.kp) this.kp.zielText = pl.boss ? '' : pl.text;
    const M = P.raum = { art: pl.aufgabe, offen: false, vorrat: pl.drops.filter((f) => !f.includes('brecher')).map((f) => f.slice()), nr: 0 };
    if (!M.vorrat.length) M.vorrat.push(['laeufer', 'laeufer']);
    if (this.kp) { this.kp.teile(() => this._raum(M, pl)); return; }
    this._raum(M, pl);
  }
  // what this level puts into the world
  _raum(M, pl) {
    const P = this.P, d = this.d, G = d.gefecht;
    if (this.kp && this.kp.gast) { if (pl.aufgabe === 'schatz') this._schatz(M); else if (pl.aufgabe === 'falsch') d.bossMusik(true); return; }   // the station: 'st' from the host
    M.regelwerk = RAUM[pl.aufgabe] || null; pl.wache = Math.min(5, Math.floor(P.welle / 4));
    if (pl.wer) { M.kampf = new Kampf(this, pl.wer, P.welle); P.bossDa = M.kampf; return; }
    if (M.regelwerk) { M.offen = true; M.regelwerk.start(this, M, pl); return; }
    if (pl.halten) { M.offen = true; M.teil = 0; M.t = 0; this._zone(); }
    else if (pl.aufgabe === 'ueberleben') M.offen = true;
    else if (pl.aufgabe === 'verteidigen') {
      const q = this._ort(5, 13);
      M.offen = true; M.x = q.x; M.z = q.z; M.max = M.leben = 500; M.id = G.objekt('generator', q.x, q.z, 500);
      const o = G.dinge.alle.get(M.id); if (o) o.eigen = true;
      G.schlacht.schuetzlinge = [{ wer: 'generator', x: q.x, y: 0, z: q.z, r: 1.3, h: 2.4, schutz: true, vx: 0, vz: 0 }]; d.marke([q.x, q.z]);
    } else if (pl.aufgabe === 'bergung') {
      M.offen = true; M.da = 0; M.alle = pl.scherben;
      M.stuecke = Array.from({ length: pl.scherben }, () => { const q = this._ort(6, 24); return { id: G.sammler('aether', q.x, q.z, 0), x: q.x, z: q.z }; });
    } else if (pl.aufgabe === 'schatz') {
      this._schatz(M);
    } else if (pl.aufgabe === 'falsch') { d.bossMusik(true); this.K.warnung(0); }
    else if (pl.ruhig && pl.aufgabe !== 'schatz') { const q = this._ort(4, 12); M.x = q.x; M.z = q.z; d.bild.station(pl.aufgabe, q.x, q.z); d.marke([q.x, q.z]); if (this.kp) this.kp.sende('st', { x: q.x, z: q.z }); }
  }
  _schatz(M) { const G = this.d.gefecht; M.kristalle = G.plaetze(SCHATZ_KRISTALLE, this.d.mitte, 2, 26).map((q) => ({ id: G.objekt('kristall', q.x, q.z, 20), x: q.x, z: q.z })); M.da = 0; }
  _zone() {
    const P = this.P, M = P.raum; let q = null;
    for (let i = 0; i < 6; i++) { q = this._ort(5, 18); if (M.x === undefined || Math.hypot(q.x - M.x, q.z - M.z) > 9) break; }
    M.x = q.x; M.z = q.z; P.markeUhr = 0; this.d.marke([q.x, q.z]);
  }
  // takes away whatever the last room put on the plaza
  _raumWeg() {
    const P = this.P, d = this.d, G = d.gefecht, M = P.raum;
    if (!M) return;
    P.raum = null; if (M.kampf) M.kampf.weg(); if (M.regelwerk && M.regelwerk.weg) M.regelwerk.weg(this, M); d.kulisse.leeren();
    G.schlacht.schuetzlinge = []; d.bild.station(null); d.bild.portale([]); d.marke(null); d.bossMusik(false);
    for (const id of [M.id, ...(M.kristalle || []).map((k) => k.id), ...(M.stuecke || []).map((k) => k.id)]) this._dingWeg(id);
  }
  _dingWeg(id) { const G = this.d.gefecht, o = id !== undefined && G.dinge.alle && G.dinge.alle.get(id); if (o && !o.weg) { G.dinge._weg(o); G.bild.entferne(o); } }

  schritt(dt) {
    const P = this.P, d = this.d, R = P.regeln, B = P.s.b, W = P.wunder, br = d.brenner;
    for (let i = P.spaeter.length - 1; i >= 0; i--) { const s = P.spaeter[i]; if ((s.uhr -= dt) <= 0) { P.spaeter.splice(i, 1); this.d.knall(s.x, s.y, s.z, s.K); } }
    // cards and sacrifices that act all the time
    { const da = P.effekte.schritt(dt, br.weiss && B.aexte, this.faktor); if (da) this.d.klang.blech(0.1, false); }
    if (P.laeuft && P.t > 1.5 && !P.chronik.m.has('start')) P.chronik.merk('start', 'GO!', 'INTO THE FRACTURE', P.welle);
    P.chronik.leben(d.held.leben / d.held.max);
    if (P.stat.serieUhr > 0 && (P.stat.serieUhr -= dt) <= 0) P.stat.serie = 0;
    if (P.turmBis) { const t = W.helfer.find((h) => h.art === 'turm'); if (P.turmBis < P.welle || (P.turmBis === P.welle && !P.laeuft && P.tore)) { P.turmBis = 0; if (t) t.uhr = 0; } else if (!t) W.helfe('turm', d.spieler.k.x + 2, d.spieler.k.z, 1e9); }
    if (B.schwungTakt) { P.schwung = d.imSlide() ? 3 : Math.max(0, P.schwung - dt); d.blaster.takt = P.takt0 / (P.schwung > 0 ? 1 + B.schwungTakt : 1); }
    P.sturmUhr = Math.max(0, P.sturmUhr - dt);
    if (!br.weiss) { P.glutPlus = 0; if (B.glutMin) br.stufen = Math.max(br.stufen, B.glutMin); if (B.ohneUlti) { br.zellen = 0; br.rest = 0; } }
    W.schritt(dt);
    if (this.kp) { this.kp.schritt(dt); if (!P.stand && this.kp.wartet()) { this.kp.zeige(this.kp.wartetext()); P.s.schritt(dt); this._hud(d.gefecht.lebend()); return; } }
    // a choice is still open (its menu was closed some other way): ask again, never go on without it
    if (P.stand) { this._stand(); return; }
    if (!P.laeuft && P.wahl <= 0 && (R.phase === 'auswahl' || R.phase === 'ausstieg' || (R.phase === 'weg' && !P.tore))) { this._waehlen(); if (!P.tore) return; }
    if (P.tore) this._tore();
    super.schritt(dt);
  }

  // --- the rooms
  _kampf(dt, lebend, schwarm) {
    const P = this.P, d = this.d, pl = P.plan, M = P.raum;
    if (this.kp && !this.kp.gast && !this.kp.teilen && !pl.ruhig && !M.zu) { this.kp.teile(() => this._kampf(dt, lebend, schwarm)); return; }   // everything the room shows goes to both
    P.t += dt;
    if (this.kp) {
      if (M.zu) { this.kp.zeige(this.kp.wartetext()); if (this.kp.darf()) this._geschafft(); return; }
      if (this.kp.gast && !pl.ruhig) return;   // the host decides
    }
    if ((pl.ruhig && !P.alarm) || pl.aufgabe === 'falsch') { this._ereignis(dt, lebend); return; }
    if (M.kampf || M.regelwerk) {
      for (const g of d.gefecht.schlacht.gegner) if (!g.welleN) { g.welleN = P.welle; verstaerke(g, pl); }
      this._zeichne();
      if (M.kampf) { M.kampf.schritt(dt); if (M.kampf.g.leben <= 0) { if (!M.aus) { M.aus = true; P.chronik.boss(M.kampf.B.name, P.welle, M.kampf.wer); if (P.welle === 30) P.zeit30 = Math.round(P.s.zeit); this._abschalten(); this.Z(1.4); this.K.fanfare(); d.bossMusik(false); d.knallBild(M.kampf.g.k.x, M.kampf.g.k.z, 9); } if (!lebend) this._geschafft(); } }
      else { M.regelwerk.schritt(this, M, pl, dt, lebend); if (P.raum === M && !M.fern && !M.g) this._nachzuegler(dt, lebend); }
      return;
    }
    if (M.offen) this._aufgabe(dt, M);
    if (M.offen && !P.drops.length && lebend < 7) P.drops.push(M.vorrat[M.nr++ % M.vorrat.length].slice());   // robots keep coming until it is done
    this._nachzuegler(dt, lebend);
    super._kampf(dt, lebend, schwarm);
    if (P.laeuft) this._zeichne();
  }
  // a robot of this level, straight on the field
  neu(art, x, z, opt) { const g = this.d.gefecht.setze(art, x, z, opt); g.welleN = this.P.welle; return verstaerke(g, this.P.plan); }
  // the ships of the plaza run, for rooms that end by rules of their own
  _landen(dt) { const P = this.P, d = this.d; P.dropUhr -= dt; if (!P.drops.length || P.dropUhr > 0) return; if (d.gefecht.lebend() - d.gefecht.schwarmLebend() > 10) { P.dropUhr = 0.5; return; } const f = P.drops.shift(), q = this._ort(6, 18); d.gefecht.landen(q.x, q.z, f); P.dropUhr = P.plan.abstand; }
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
  _aufgabe(dt, M) {
    const P = this.P, d = this.d, pl = P.plan, k = d.spieler.k, G = d.gefecht;
    if (M.art === 'halten') {
      M.drin = Math.hypot(k.x - M.x, k.z - M.z) <= ZONE || !!(this.kp && this.kp.nah(M.x, M.z, ZONE));
      if ((P.markeUhr -= dt) <= 0) { P.markeUhr = 0.9; d.zone(M.x, M.z, ZONE, M.drin ? GRUEN : GELB, 1.1); }   // a ring on the ground shows how far it reaches
      if (M.drin) M.t += dt;
      if (M.t >= pl.halten) this._fertig('Signal through', 'Clear the rest');
      else if (M.t >= pl.halten / 3 * (M.teil + 1)) { M.teil++; this._zone(); this.K.marker(true); this.A.hinweis('The zone moves!', 1.6); }
    } else if (M.art === 'ueberleben') {
      if (P.t >= pl.dauer) { this._fertig('Rift closed', 'They fall with it'); this._abschalten(); }
    } else if (M.art === 'verteidigen') {
      let w = 0;
      for (const g of G.schlacht.gegner) { const l = Math.hypot(g.k.x - M.x, g.k.z - M.z); if (g.a.schwarm ? l < 3 : l < (g.auftrag ? 9 : 4.5)) w += g.a.schwarm ? 0.6 : 5; }
      M.leben -= w * pl.schaden * dt; M.wund = w > 0;
      const o = G.dinge.alle && G.dinge.alle.get(M.id); if (o) { o.leben = Math.max(1, M.leben); if (w > 0) o.getroffen = 0.05; }
      if ((P.markeUhr -= dt) <= 0) { P.markeUhr = 0.9; d.zone(M.x, M.z, 4.5, M.wund ? [1.4, 0.3, 0.15] : BLAU, 1.1); }
      if (M.leben <= 0) {
        P.lohn.misslungen = true; d.knallBild(M.x, M.z, 5); this._dingWeg(M.id); G.schlacht.schuetzlinge = []; M.offen = false; d.marke(null);
        this.A.banner('The core is lost', 'Clear the rest – only a plain card this time', 2.6, 'rot'); this.A.ziel('Clear the rest');
      } else if (P.t >= pl.dauer) { this._fertig('The core is stable', 'Its pulse sweeps the field'); d.zone(M.x, M.z, 26, BLAU, 1.2); G.schlacht.schuetzlinge = []; this._abschalten(); }
    } else if (M.art === 'bergung') {
      if (M.da >= M.alle && !M.tor) {
        M.tor = this._ort(12, 24); d.bild.portale([{ ...M.tor, farbe: PORTALE.blau.farbe, zeilen: ['Extraction', 'EXIT', 'Get out!'] }]); d.marke([M.tor.x, M.tor.z]); this.K.fanfare();
        this.A.banner('The exit is open', 'Run', 2, 'blau'); this.A.ziel('Reach the exit');
      }
      if (M.tor) { if (Math.hypot(k.x - M.tor.x, k.z - M.tor.z) < 1.9 || (this.kp && this.kp.nah(M.tor.x, M.tor.z, 1.9))) { d.bild.portale([]); this._fertig('You are out', ''); this._abschalten(); } }
      else if ((P.markeUhr -= dt) <= 0) {   // the marker shows the nearest shard
        P.markeUhr = 0.5; let b = null, bw = 1e9;
        for (const q of M.stuecke) { const w = Math.hypot(q.x - k.x, q.z - k.z); if (!q.weg && w < bw) { bw = w; b = q; } }
        if (b) d.marke([b.x, b.z]);
      }
    }
  }
  _fertig(titel, text) {
    const P = this.P, M = P.raum;
    M.offen = false; P.drops = []; P.s.dazu(300 * Math.max(1, P.welle / 4)); this.d.marke(null);
    this.K.marker(true); this.A.banner(titel, text, 2, 'blau'); this.A.ziel('');
  }
  // everybody on the field shuts down: no points, no combo, a few of them with a bang
  _abschalten() {
    const P = this.P, G = this.d.gefecht; let n = 0;
    P.drops = []; P.dropUhr = 0; if (G.landungen) { G.landungen.leeren(); G.lbild.leeren(); }
    for (const g of G.schlacht.gegner) { g.stumm = true; g.leben = 0; g.zustand = n++ < 6 ? 'tot' : 'weg'; }
  }

  // --- quiet rooms and anomalies
  _ereignis(dt, lebend) {
    const P = this.P, d = this.d, G = d.gefecht, M = P.raum, k = d.spieler.k, pl = P.plan, nah = (x, z, r) => Math.hypot(k.x - x, k.z - z) < r;
    if (M.art === 'schatz') {
      for (const q of M.kristalle) if (!q.weg && nah(q.x, q.z, 1.5)) G.dinge.treffe(q.id, 999);   // run or slide right through them
      if (P.t >= pl.dauer || M.da >= M.kristalle.length) { this.A.banner('Jackpot', `${S_} ${M.gewinn || 0}`, 2.4, 'blau'); this._geschafft(); }
    } else if (M.art === 'falsch') {
      if (!M.g && P.t > 4.2) {
        const q = this._ort(6, 14), g = M.g = G.setze('laeufer', q.x, q.z, { figur: d.figur('putz'), h: 0.8 });
        Object.assign(g, { gesteuert: true, zustand: 'jagt', teile: null, leben: 60, max: 60, ruestung: 0, welleN: P.welle, geprueft: true }); M.x = q.x; M.z = q.z;
        this.A.banner('SWEEPER-3', 'Dimension boss · very proud of its broom', 4, 'rot'); d.marke([q.x, q.z]);
      } else if (M.g && M.g.leben > 0) {   // it sweeps in circles and does not notice you
        const g = M.g, w = P.t * 0.9, x = M.x + Math.cos(w) * 2.5, z = M.z + Math.sin(w) * 2.5;
        g.gier = Math.atan2(-(x - g.k.x), -(z - g.k.z)) + Math.sin(P.t * 9) * 0.3; g.k.x = x; g.k.z = z; g.k.y = 0.02 + Math.abs(Math.sin(P.t * 9)) * 0.05;
      } else if (M.g && !lebend) { d.bossMusik(false); d.sag('That was it? … Now I feel bad.'); this._scherben(30); this._geschafft(); }
    } else if (nah(M.x, M.z, 2.4) && k.y < 3) {
      if (M.art === 'rast') { this.H(999); P.s.extra = Math.max(1, P.s.extra); this.K.superBereit(); d.zone(M.x, M.z, 3, GRUEN); if (!P.regeln.verbesserbar(ICH).length) { this._geschafft(); return; } }
      oeffne(this, M.art); this._stand();
    }
  }
  // the menu of the Collector, the workshop, the altar, an event
  _stand() {
    const P = this.P, [titel, text, L, breit] = menue(this);
    this.d.wahlMenue(titel, text, L.map((x) => ({ ...x, w: `${P.welle}:${x.id}` })), this._habe(), breit); this.d.haltMit('gabe');
  }
  _handel(was) {
    const P = this.P;
    if (tu(this, was) !== 'fort') { this._stand(); return true; }
    P.stand = null;
    if (P.alarm && this.kp) { P.alarm = false; if (this.kp.gast) this.kp.sende('al'); else this.kp.alarm(); this._geschafft(); return false; }
    if (P.alarm) { this.A.banner('ALARM', 'The machine called for help', 2.6, 'rot'); this.K.warnung(0); this._raumWeg(); P.raum = { art: 'alarm', offen: false, vorrat: [], nr: 0 }; P.drops = [['trooper', 'trooper'], ['hound', 'hound', 'trooper']]; return false; }
    this._geschafft(); return false;
  }

  _geschafft() {
    if (this.kp) { if (!this.kp.darf()) return; if (this.kp.teilen) { this.kp.ohne(() => this._geschafft()); return; } if (this.kp.liegt) this.kp.hoch = true; this.kp.zeigt = ''; }
    const P = this.P, d = this.d, pl = P.plan, M = P.raum;
    if (!P.regeln.geschafft(P.lohn)) return;
    if (this.kp && !this.kp.gast) this.kp.sende('lg', { e: P.welle, lohn: P.lohn });
    P.laeuft = false; P.pause = 4; P.gejagt = false; P.rekord = Math.max(P.rekord, P.welle);
    this._raumWeg(); this._hell(); this.A.ziel('');
    if (pl.ruhig) { P.wahl = 0.8; this._boni(); return; }
    if (pl.hauptboss) P.chronik.merk('ende', 'OUT ALIVE', 'THROUGH THE EXIT', P.welle, { raus: true });
    P.wahl = 2.2; if (pl.boss) this._scherben(25);
    if (this.ich.leihe) this.A.hinweis(`Law of Chaos: ${karte(this.ich.leihe).name}`, 3); this._boni();
    this._scherben(5 + Math.floor(P.welle / 2));
    const r = P.s.geschafft(P.welle);
    this.H(60); this.Z(1.2); this.K.geschafft(); this._fx('geschafft', { welle: P.welle });
    if (M.art !== 'falsch') this.A.banner(`Level ${P.welle} cleared`, `+${en(r.bonus)}${r.unberuehrt ? '  ·  untouched ×1.5' : ''}`, 2.4, 'blau');
    this.d.platzAn(true);
  }

  // between levels: the card, after a dimension boss the way out, then the portals (the game waits, without a time limit)
  _waehlen() {
    const P = this.P, d = this.d, R = P.regeln;
    if (R.phase === 'ausstieg') {
      const plus = ausstiegBonus(P.s.punkte, R.bosse);
      d.wahlMenue('Extract or go deeper?', `Level ${P.welle} · ${en(P.s.punkte)} points · bosses: ${R.bosse}`, [
        { w: 'weiter', name: 'Go deeper', text: 'A new reality, harder robots. If you fall, there is no extraction bonus.', haupt: true, bild: zeichen('tiefer') },
        { w: 'raus', name: 'Extract', text: `End the run now: +${en(plus)} points`, bild: zeichen('raus') },
      ].map((x) => ({ ...x, w: `${P.welle}:${x.w}` })));
    } else if (R.phase === 'auswahl') {
      const titel = P.plan.hauptboss ? 'Choose a law of this world' : P.plan.flueche ? 'Something looks back at you' : `Level ${P.welle} cleared – choose a card`;
      d.wahlMenue(titel, 'Cards last for this run only.', R.angebot(ICH).map((k) => ({
        w: `${P.welle}:${k.id}`, name: k.name, text: k.text, art: k.vorrat ? 'Supply' : `${RAENGE[k.rang].name} · ${k.gruppe}`, ...this._kartenBild(k) })), this._habe());
    } else { if (R.phase === 'weg') this._toreAuf(); return; }
    d.haltMit('gabe');
  }
  _toreAuf() {
    const P = this.P, d = this.d, L = P.regeln.wahlWege, k = d.spieler.k, orte = [];
    // free places you can walk to, those in sight and ahead of you first; shut in somewhere: out into the street
    const gier = d.spieler.gier || 0, vorn = (q) => Math.abs(Math.atan2(Math.sin(Math.atan2(k.x - q.x, k.z - q.z) - gier), Math.cos(Math.atan2(k.x - q.x, k.z - q.z) - gier)));
    let W = erreichbar(d.raum, k, d.gefecht.extra);
    if (W.length < 12) { const q = d.gefecht.plaetze(1, d.mitte, 2, 14)[0]; if (q && d.versetze) { d.versetze(q.x, 0.1, q.z); W = erreichbar(d.raum, k, d.gefecht.extra); } }
    const sieht = (q) => [0.35, 1.3].every((h) => d.raum.sicht(k.x, k.y + h, k.z, q.x, q.y + h, q.z, d.gefecht.extra)), wert = (q) => (sieht(q) ? 0 : 40) + (vorn(q) > 1 ? 12 : 0) + Math.abs(Math.hypot(q.x - k.x, q.z - k.z) - 9);
    const F = W.filter((q) => q.y < 2 && Math.hypot(q.x - k.x, q.z - k.z) > 5).map((q) => [wert(q), q]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
    if (F.length < L.length) F.push(...d.gefecht.plaetze(24, d.mitte, 4, 17));
    for (const abstand of [6, 4, 0]) for (const q of F) if (orte.length < L.length && !orte.includes(q) && orte.every((o) => Math.hypot(o.x - q.x, o.z - q.z) >= abstand)) orte.push(q);
    while (orte.length < L.length) orte.push({ x: d.mitte[0] + 9, z: d.mitte[1] + 5 * orte.length });
    P.tore = L.map((w, i) => { const v = vorschau(w); return { x: orte[i].x, z: orte[i].z, farbe: PORTALE[w.farbe].farbe, gefahr: v.gefahr, raum: v.name === '???' ? null : w.raum, zeilen: [v.art, v.name, v.lohn] }; });
    P.pause = 1e9; if (this.kp) this.kp.sende('to', { e: P.welle, L: P.tore }); d.bild.portale(P.tore); this.K.superkraft(); this.A.ziel('Choose a portal and step through');
  }
  _tore() {
    const P = this.P, d = this.d, k = d.spieler.k, i = P.tore.findIndex((t) => Math.hypot(t.x - k.x, t.z - k.z) < 1.7 && k.y < 4);
    if (i < 0) {   // the portal you look at tells what it is
      const g = d.spieler.gier || 0, b = P.tore.map((t) => [Math.abs(Math.atan2(Math.sin(Math.atan2(k.x - t.x, k.z - t.z) - g), Math.cos(Math.atan2(k.x - t.x, k.z - t.z) - g))), t]).sort((a, c) => a[0] - c[0])[0];
      this.A.ziel(b[0] < 0.22 ? b[1].zeilen.join(' · ') : 'Choose a portal and step through'); return;
    }
    if (this.kp && d.held.tot) return;
    if (this.kp && this.kp.gast) { if (this.kp.gefragt !== P.welle) { this.kp.gefragt = P.welle; this.kp.sende('tw', { i, e: P.welle }); } return; }   // the host opens the way for both
    this._durch(i);
  }
  // through portal i, both of them
  _durch(i) {
    const P = this.P, d = this.d;
    if (!P.regeln.nimmWeg(i)) return;
    if (this.kp && !this.kp.gast) this.kp.sende('tg', { i, e: P.welle });
    const t = P.tore[i] || d.spieler.k; P.tore = null; P.pause = 2.2; d.bild.portale([]); d.zone(t.x, t.z, 4, [0.8, 0.6, 1.4]); this.K.superBereit(); this.Z(0.3); this.A.ziel('');
  }
  // a button of the choice menu ('level:answer'). True while the game has to stay halted.
  antwort(w) {
    const P = this.P;
    if (!P) return false;
    const [e, was] = String(w).split(':'), R = P.regeln;
    if (P.stand) return +e === P.welle ? this._handel(was) : true;
    if (R.phase === 'ausstieg') {
      if (+e !== P.welle) return true;
      return this.ausstieg(was === 'raus');
    }
    const phase = R.phase, k = R.waehle(ICH, was, +e);
    if (!k) return phase === 'auswahl' || phase === 'ende';
    if (k.id === 'v_ration') this.H(999);
    else if (k.id === 'v_punkte') P.s.dazu(200 * P.welle);
    else if (k.id === 'v_leben') P.s.extra = Math.min(LEBEN_MAX, P.s.extra + 1);
    else this._genommen(k);
    this.K.superBereit(); this.A.hinweis(`${k.name} – ${k.text}`, 2.5);
    this._waehlen();
    return R.phase === 'ausstieg';
  }
  // extract or go deeper; online the answer waits for the other one (raus undefined: theirs has come in). True: stay halted
  ausstieg(raus) {
    const P = this.P, R = P.regeln; if (R.phase !== 'ausstieg') return false;
    if (this.kp) { raus = this.kp.entscheide(raus); if (raus === null) return false; }
    if (!R.entscheide(ICH, raus, P.welle)) return true;
    if (R.phase === 'ende') { if (R.belohne(ICH)) P.s.dazu(P.bonus = ausstiegBonus(P.s.punkte, R.bosse)); this._schluss(true); return true; }
    if (!this.kp) this._waehlen(); return false;
  }
  _genommen(k) { this._boni(); this.d.bild.karte && this.d.bild.karte(k); if (k.b.leben) this.H(k.b.leben / this.P.s.mass); if (k.b.magazin) this.d.vollesMagazin(); if (k.gesetz) this.A.banner(k.name, k.text, 3.5, 'rot'); else if (k.fluch) this.A.banner(k.name, k.preis, 3, 'rot'); }
  nimm() {}        // the plaza's own upgrades do not exist here
  vomGast() {}
  nachricht(m) { if (this.kp) this.kp.nachricht(m); }

  // --- what the cards do in the fight
  // a rifle round hit robot g. praezise: head or core, prall: it had bounced before
  gewehrTreffer(praezise, g = null, prall = false) {
    const P = this.P, d = this.d, B = P.s.b, W = P.wunder;
    if (d.imSlide() && d.brenner.rutschTreffer === 1) {   // the first hit of this slide
      if (B.moment) d.brenner.rutschUhr = Math.max(0, d.brenner.rutschUhr - B.moment);
    }
    if (!g) return;
    if (praezise) { if (B.rueck && d.blaster.magazin < d.blaster.groesse) d.blaster.magazin = Math.min(d.blaster.groesse, d.blaster.magazin + B.rueck); this._ewig(0.15); }
    if (prall && B.trick) d.brenner.schaden(B.trick);
    if (praezise && B.gewitter && P.sturmUhr <= 0) { P.sturmUhr = 0.12; W.streu(g.k.x, g.k.y + g.a.h * 0.8, g.k.z, B.gewitter, d.gewehrSchaden() * this.faktor * 0.6, 18, g); }
  }
  // Law of Eternity: up to 12 s more White Heat
  _ewig(t) { const P = this.P, br = this.d.brenner; if (br.weiss && P.regeln.hat(ICH, 'g_ewig') && P.glutPlus < 12) { P.glutPlus += t; br.weissUhr += t; } }
  // a rifle round has ended: did it hit a robot on its way, how often did it bounce, where did it stop
  schussEnde(traf, nr, p) { const P = this.P; if (nr > P.stat.kette) P.stat.kette = nr; if (!traf) P.wunder.daneben(p.x, p.y, p.z, this.d.gewehrSchaden() * this.faktor); }
  // Valkyrie
  wirfAxt(h, o, d) { const B = this.P.s.b; this.P.effekte.wirf(o, d, { schaden: h.schaden, brand: Math.max(2, h.brand), bumerang: !!B.bumerang, je: 1 + B.flipper }); }
  axtRuf() { const E = this.P.effekte; if (!E.wurf) return false; E.ruf(); return true; }
  // a round bounced off a wall at (x, y, z)
  abprall(x, y, z) { const P = this.P, n = P.s.b.scherben; if (n) P.wunder.streu(x, y, z, n, this.d.gewehrSchaden() * this.faktor * 0.35, 12); }
  // a tank went off: three smaller tanks fly out of it and blow up a moment later (they do not split again)
  tankKnall(x, y, z, K) {
    const P = this.P, B = P && P.s.b, n = P ? B.splitter : 0, q = this.d.spieler.k;
    if (B && B.knall) { const w = Math.hypot(q.x - x, q.z - z); if (w < K.radius) this.d.schade((K.klein ? 9 : 22) * (1 - 0.6 * w / K.radius), x, z); }
    if (P && !K.klein && B.sonne) P.effekte.sonne(x, z);
    if (!n || K.klein) return;
    for (let i = 0; i < n; i++) {
      const w = i * 2 * Math.PI / n + 0.5, r = K.radius * 0.8;
      P.spaeter.push({ uhr: 0.35 + i * 0.13, von: [x, y + 0.6, z], ganz: 0.35 + i * 0.13, x: x + Math.cos(w) * r, y, z: z + Math.sin(w) * r, K: { radius: K.radius * 0.5, schaden: Math.round(K.schaden * 0.25), stoss: K.stoss * 0.5, f: K.f * 0.4, klein: true } });
    }
  }
  ereignis(e) {
    const P = this.P, M = P.raum, d = this.d;
    if (this.kp && this.kp.teilen) { this.kp.ohne(() => this.ereignis(e)); return; }
    if (e.partner && e.ding && e.ding.art !== 'aether') return;
    if (e.typ === 'gesammelt' && e.ding.art === 'aether' && this.kp && this.kp.gast) { this._scherben(1); return; }
    if (e.typ === 'gesammelt' && e.ding.art === 'aether' && M && M.stuecke) {
      const q = M.stuecke.find((x) => x.id === e.ding.id);
      if (q && !q.weg) { q.weg = true; M.da++; this._scherben(1); P.markeUhr = 0; this.K.marker(true); this.A.hinweis(`Core ${M.da} / ${M.alle}`, 1.2); }
      return;
    }
    if (e.typ === 'zerstoert' && e.ding.art === 'kristall') {
      const q = M && M.kristalle && M.kristalle.find((x) => x.id === e.ding.id);
      if (q && !q.weg) { q.weg = true; M.da++; const n = M.da % 5 ? 2 : 6; M.gewinn = (M.gewinn || 0) + n; this._scherben(n); this.K.marker(n > 2); }
      return;
    }
    if (e.typ === 'treffer') P.chronik.aua(e, d.gefecht.schlacht.gegner, M && M.kampf ? M.kampf.B.name : '', P.plan && P.plan.aufgabe, M && M.kampf && M.kampf.g, M && M.kampf && M.kampf.wer);
    if (e.typ !== 'tot') { super.ereignis(e); return; }
    if (e.g.stumm) return;
    if (e.g.fernTot) { P.wunder.tot(e.g, P.welle, 'marken'); return; }   // the partner's kill: their points
    super.ereignis(e);
    this._scherben(e.g.a.schwarm ? 0.15 : e.g.elite ? 6 : e.g.marken && e.g.marken.length ? 1.2 : 0.6);
    const S = P.stat; S.serie++; S.serieUhr = 1.5; if (S.serie > (S.besteSerie || 0)) { S.besteSerie = S.serie; P.chronik.serie(S.serie, P.welle); }
    const blut = P.s.b.heilung + (d.mitAxt() ? P.s.b.ernte : 0); if (blut) d.held.heile(blut / P.s.mass, true);
    if (P.s.b.hund && e.g.brand > 0 && P.wunder.knall(e.g.k.x, e.g.k.y, e.g.k.z, 3.6, 90 * this.faktor)) for (const o of d.gefecht.schlacht.gegner) if (o.leben > 0 && Math.hypot(o.k.x - e.g.k.x, o.k.z - e.g.k.z) < 4.5) d.gefecht.schlacht.zuende(o, 3);
    this._ewig(0.3);
    if (P.s.b.glutherz && d.brenner.weiss && P.glutPlus < 6) { P.glutPlus += P.s.b.glutherz; d.brenner.weissUhr += P.s.b.glutherz; }
    P.wunder.tot(e.g, P.welle, this.kp && this.kp.gast ? 'gesetze' : '');
  }

  bossBild() { if (this.kp && this.kp.gast) return this.P && this.P.laeuft ? this.kp.hd.b || null : null; const M = this.P && this.P.raum; return M && M.kampf ? M.kampf.anzeige() : null; }
  // every hit the hero landed this frame (gegner.js, zahlen)
  hiebe(L) { const P = this.P; if (P && P.chronik) for (const t of L) if (t.w > P.chronik.hieb) P.chronik.schlag(t.w, P.raum && P.raum.kampf && P.raum.kampf.g === t.g ? P.raum.kampf.B.name : GEGNER_NAMEN[t.g.typ] || GEGNER_NAMEN[t.g.art] || 'robot', P.welle, P.raum && P.raum.kampf && P.raum.kampf.g === t.g ? { boss: P.raum.kampf.wer } : t.g.typ || t.g.art); }
  // the hero goes down: the last picture
gefallen() {
    const P = this.P; if (!P) return; const C = P.chronik; C.merk('ende', 'FALLEN', (C.von || 'THE FRACTURE').toUpperCase(), P.welle, { gegner: C.vonWem ? [C.vonWem] : [] });
    if (P.s.extra <= 0 && this.d.studio && !this.kp) this._fotos();   // no life left: the camera team has the slow motion to work in
  }
  // where the hero stands and who is near him, for the staged pictures; rooms on the railway are told on the street below
  _lage() {
    const d = this.d, k = d.spieler.k, M = this.P.raum, o = M && M.fern && M.zurueck ? { x: M.zurueck.x, y: 0, z: M.zurueck.z } : k;
    const L = d.gefecht.schlacht.gegner.filter((g) => g.leben > 0 && !g.a.schwarm && !g.a.flug).map((g) => [Math.hypot(g.k.x - k.x, g.k.z - k.z), g.typ || g.art]).sort((a, b) => a[0] - b[0]).slice(0, 5).map((q) => q[1]);
    return { x: o.x, y: Math.max(0, o.y || 0), z: o.z, w: -(d.spieler.gier || 0) - Math.PI / 2, gegner: L, fern: !!(M && M.fern) };
  }
  _panels() { const P = this.P; return P.chronik.panels(this.ich.stufen, [...P.fus]); }
  _fotos() { const P = this.P; P.panels = this._panels(); P.panels.forEach((p, i) => { p.form = form(P.panels.length, i); }); const St = this.d.studio(); if (St) St.plane(P.panels.filter((p) => p.art !== 'fund')); }
  ende() {
    const P = this.P;
    const liegt = this.kp && this.kp.liegt;
    if (!liegt && P.s.aufstehen()) return false;
    if (!liegt && P.regeln.zurueck(ICH)) { P.panels = null; P.chronik.m.delete('ende'); this.A.banner('Law of Rebirth', 'Not in this dimension', 3, 'blau'); return false; }
    if (this.kp) { const r = this.kp.gefallen(); if (r !== null) return r; }   // online: lies there until the partner helps or the level is won
    P.regeln.verloren();
    this._schluss(false);
    return true;
  }
  _schluss(raus) {
    const P = this.P, s = P.s, d = this.d, R = P.regeln, t = Math.round(s.zeit), rekord = s.punkte > P.best, ich = this.ich;
    if (P.gespeichert) return;
    P.gespeichert = true;
    const C = P.chronik, werte = { schaden: Math.round(C.hieb), serie: P.stat.besteSerie || 0, combo: s.besteCombo, zeit30: P.zeit30 }, A = P.alt;
    const neu = new Set(Object.entries({ ebene: P.welle, punkte: s.punkte, ...werte }).filter(([k, v]) => A.laeufe > 0 && (k === 'zeit30' ? v > 0 && (!A.zeit30 || v < A.zeit30) : v > (A[k] || 0))).map(([k]) => k));
    const heil = P.welle >= 30 && P.zeit30 > 0;
    d.merk.setz(SPEICHER, JSON.stringify(neuerRekord(P.alt, { ebene: P.welle, punkte: s.punkte, bosse: R.bosse, raus, ...werte })));
    const E = raus ? null : merkEcho(P.welle, ich.genommen);
    if (E) d.merk.setz(ECHO_SPEICHER, JSON.stringify(E));   // the next run may meet it
    if (!P.panels) { if (d.studio) this._fotos(); else P.panels = this._panels(); }
    const F = new Set(ich.opfer), A2 = ausgabe({ held: R.held, ebene: P.welle, punkte: s.punkte, kills: s.roboter, zeit: t, hieb: C.hieb, serie: werte.serie, combo: s.besteCombo, geheim: P.stat.geheim, von: C.von || 'The fracture', chef: !!(C.vonWem && C.vonWem.boss), seed: R.seed, raus, heil, bosse: Array.isArray(R.bosse) ? R.bosse.length : R.bosse, tiefst: C.tiefst, erste: !A.laeufe,
      fluch: Object.keys(ich.stufen).filter((id) => ich.stufen[id] > 0 && karte(id) && karte(id).fluch).length + F.size, funde: P.stat.neu.length, neu, stufen: ich.stufen, fusionen: [...P.fus], paare: buende(ich.stufen), panels: P.panels, datum: Date.now() });
    d.menue.ende({
      ausgabe: A2,
      titel: raus ? 'Extracted' : 'Fallen', wort: 'Level', welle: P.welle, punkte: s.punkte, roboter: s.roboter, rekord, bestWelle: Math.max(P.rekord, P.welle), bestPunkte: Math.max(P.best, s.punkte), nochmal: this.kp && this.kp.gast ? '' : 'infinity',
      mehr: [...(raus ? [['Extraction', `+${en(P.bonus)}`]] : []), ['Bosses', R.bosse], ['Best combo', s.besteCombo], ['Time', `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`], ['Seed', R.seed]],
      werte: { combo: s.besteCombo, kopf: s.kopf || 0, bosse: Array.isArray(R.bosse) ? R.bosse.length : R.bosse, sekunden: t, raus },
      gaben: [...Object.keys(ich.stufen).map((id) => karte(id).name + (ich.stufen[id] > 1 ? ` ×${ich.stufen[id]}` : '')), ...ich.opfer.map((id) => `Sacrifice: ${opfer(id).name}`)],
    });
    d.haltMit('ende');
  }

  _hud(lebend) {
    const P = this.P, M = P.raum, pl = P.plan;
    super._hud(lebend);
    const bald = P.welle + 5 - P.welle % 5, W = P.laeuft && pl && pl.verdreht ? 'Twisted' : P.dunkel ? 'Blackout' : '';
    this.d.anzeige.lauf({ boss: P.laeuft && P.welle % 5 === 0 ? '' : bald, aether: this.ich.scherben, anomalie: W, uhr: P.laeuft && M ? this._uhr(M, pl) : null }, P.reihe);
    if (this.kp && !P.laeuft && !P.tore && (this.kp.gast || this.kp.zeigt)) { this.A.welle(P.welle ? `Level ${P.welle}` : 'Fracture', 'Waiting for your partner'); return; }
    if (P.tore || (!P.laeuft && P.pause > 100)) { this.A.welle(`Level ${P.welle} · cleared`, 'Step through a portal'); return; }
    if (!P.laeuft || !M) { this.A.welle(P.welle ? `Level ${P.welle}` : 'Fracture', `Level ${P.welle + 1} in ${Math.max(1, Math.ceil(P.pause))} s${P.rekord ? ` · best: level ${P.rekord}` : ''}`); return; }
    let rest = null; const s = (x) => Math.max(0, Math.ceil(x));
    if (this.kp && M.zu) rest = 'Waiting for your partner';
    else if (this.kp && this.kp.gast && !pl.ruhig) rest = this.kp.hd.r || pl.text;
    else if (M.kampf) rest = M.kampf.B.tipp;
    else if (M.regelwerk) rest = M.regelwerk.text(M, pl, lebend);
    else if (M.art === 'halten' && M.offen) rest = M.drin ? `Signal ${Math.floor(M.t)} / ${pl.halten} s` : 'Get into the marked zone!';
    else if (M.art === 'ueberleben' && M.offen) rest = 'Survive';
    else if (M.art === 'verteidigen' && M.offen) rest = `Core ${s(M.leben / M.max * 100)}%`;
    else if (M.art === 'bergung' && M.offen) rest = M.tor ? 'Reach the exit!' : `Cores ${M.da} / ${M.alle}`;
    else if (M.art === 'schatz') rest = `${M.da} / ${M.kristalle.length} crystals`;
    else if (M.art === 'falsch' && !M.g) rest = 'It is coming…';
    else if (pl.ruhig) rest = 'No robots here';
    else if (P.bake) rest = 'Destroy the beacon!';
    else rest = lebend === 1 && !P.drops.length ? '1 robot left' : `${P.drops.reduce((a, x) => a + x.length, 0) + lebend} robots left`;
    this.rest = rest; this.A.welle(`Level ${P.welle} · ${pl.name}`, rest);
  }
  // seconds left, only where the clock decides
  _uhr(M, pl) { if (this.kp && this.kp.gast && !pl.ruhig) return this.kp.hd.u ?? null; if (M.frist > 0) return M.frist; return ['ueberleben', 'verteidigen', 'schatz'].includes(M.art) && (M.offen || M.art === 'schatz') && pl.dauer ? Math.max(0, pl.dauer - this.P.t) : null; }
}
