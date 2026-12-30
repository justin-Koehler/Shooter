// Infinity, wired to the fight: the rules of a run (infinity.js) on top of the plaza run (platzlauf.js: ships, beacon,
// combo, HUD). d has what PlatzLauf needs, and:
//   anwenden(boni | null)            writes the run's card values into the hero (null: back to the values before the run)
//   mitAxt() → bool, zeit(name), wahlMenue(titel, text, liste), seed() → number, brenner, blaster,
//   zone(x, z, r, farbe, dauer?)     a ring on the ground
//   knall(x, y, z, K)                a tank blast, imSlide() → bool, gewehrSchaden() → number
//   schade(w, x, z)                  hurts the player, knallBild(x, z, r), strahl(x, y, z, g, art)  pictures only
//   bild                             infinitybild.js: portale, station, weg; figur(name) → the look of the echo and the false boss
//   bossMusik(an), sag(text), grund() → the hero's numbers without cards (infinitybau.js), bau(html | null) the build overview
// One player for now: co-op comes with step 7; the rules already know several players.
import { PlatzLauf } from './platzlauf.js';
import { PlatzSpiel } from './platzspiel.js';
import { InfinityRegeln, PORTALE, LEBEN_MAX, SCHATZ_KRISTALLE, vorschau, ausstiegBonus, liesRekord, neuerRekord, liesEcho, merkEcho, fremdesEcho } from './infinity.js';
import { karte, opfer, rechne, RAENGE } from './infinity_karten.js';
import { Wunder, MARKEN } from './infinity_wunder.js';
import { aenderung, partner, zahlen, sternbild, buende, domaene, realitaet } from './infinitybau.js';
import { zeichen } from './infinityzeichen.js';
import { symbolReihe } from './menue.js';

export const SPEICHER = 'infinityRekord', ECHO_SPEICHER = 'infinityEcho';
const ICH = 'ich', ZONE = 9, GRUEN = [0.3, 1, 0.55], GELB = [1, 0.75, 0.2], BLAU = [0.3, 0.9, 1.2];
const en = (n) => n.toLocaleString('en-US'), S_ = '◆';

// the plaza's score rules with the cards' values instead of the plaza's own upgrades
export class InfinityPunkte extends PlatzSpiel {
  // mass: health and healing of the cards are the numbers the player sees; the fight counts for a hero with 100 health
  constructor(mass = 1, max = 100) { super(); this.b = rechne({}); this.mass = mass; this.max0 = max; this.extra = 1; }   // one spare life from the start: a single slip does not end a run
  get fenster() { return super.fenster + this.b.kette; }
  get schutz() { return 1 + this.b.schutz; }
  get heilung() { return this.b.heilung / this.mass; }
  get mehrLeben() { return (this.b.leben + this.max0 * this.b.lebenF) / this.mass; }
  hat(id) { return id === 'beute' ? this.b.beute : super.hat(id); }
}

export class InfinityLauf extends PlatzLauf {
  constructor(d) { super(d); this.wort = 'Level'; this.titel = 'Infinity'; }

  beginne(ab = 0) {
    const P = super.beginne(0), d = this.d, R = liesRekord(d.merk.hol(SPEICHER));
    P.s = new InfinityPunkte(d.held.mass, d.held.max); P.alt = R; P.rekord = R.ebene; P.best = R.punkte;
    P.regeln = new InfinityRegeln(d.seed(), [ICH]);
    P.regeln.ebene = P.welle = Math.max(0, ab - 1);
    P.raum = null; P.spaeter = []; P.markeUhr = 0; P.dunkel = false; P.t = 0; P.frist = 0; P.rest = 0; P.tore = null;
    P.schwung = 0; P.sturmUhr = 0; P.glutPlus = 0; P.echo = liesEcho(d.merk.hol(ECHO_SPEICHER));
    P.wunder = new Wunder({ gefecht: d.gefecht, spieler: d.spieler, held: d.held, mitAxt: d.mitAxt, schade: d.schade, strahl: d.strahl, knallBild: d.knallBild, zone: (...a) => d.zone(...a), hinweis: (t) => this.A.hinweis(t, 3) });
    P.grund = d.grund(); P.reihe = '';
    P.wunder.hat = (id) => P.regeln.hat(ICH, id);
    this._boni();
    return P;
  }
  weg() {
    if (!this.P) return;
    this._raumWeg(); this._hell(); this.P.wunder.weg(); this.d.bild.weg(); this.d.bossMusik(false); this.d.anzeige.lauf(null); this.d.bau(null);
    super.weg(); this.d.anwenden(null);
  }
  get ich() { return this.P.regeln.spieler.get(ICH); }
  _boni() {
    const P = this.P, d = this.d;
    P.s.b = P.regeln.boni(ICH); d.anwenden(P.s.b); P.takt0 = d.blaster.takt; P.wunder.raub = P.s.b.raub;
    P.reihe = symbolReihe(this._habe());
    d.held.max = P.max0 + P.s.mehrLeben * P.s.mass; d.held.leben = Math.min(d.held.leben, d.held.max);
  }
  // the build so far, dearest first
  _habe() {
    const p = this.ich;
    return [...Object.keys(p.stufen).map(karte).sort((a, b) => b.rang - a.rang).map((k) => ({ bild: zeichen(k.id), farbe: RAENGE[k.rang].farbe, n: p.stufen[k.id], name: k.name })), ...p.opfer.map((id) => ({ bild: zeichen(id), farbe: '#b8a6d9', n: 1, name: opfer(id).name }))];
  }
  // what a card shows on the choice menu
  _kartenBild(k) {
    const p = this.ich, n = p.stufen[k.id] || 0;
    return { bild: zeichen(k.id), rang: k.vorrat ? null : RAENGE[k.rang], bruch: k.rang >= 4 ? k.rang : 0, werte: aenderung(k, p.stufen, p.opfer, this.P.grund), bund: k.vorrat ? [] : partner(k.id, p.stufen), stand: k.vorrat ? 'one time' : `${n} / ${k.max}` };
  }
  // Tab: the build as a constellation, with the real numbers. The game waits.
  bauText() {
    const P = this.P, p = this.ich, pl = P.plan, B = buende(p.stufen), li = (L) => L.map((x) => `<li>${x}</li>`).join('');
    const jetzt = [...(P.laeuft && pl && pl.farbe && !pl.ruhig && pl.farbe !== 'blau' ? [`${PORTALE[pl.farbe].name}: ${PORTALE[pl.farbe].lohn}`] : []), ...(P.dunkel ? ['Blackout'] : []), ...(P.laeuft && pl && pl.verdreht ? ['Twisted room: every robot carries a mark'] : []),
      ...[...P.wunder.kennt].map((m) => `${MARKEN[m].name}: ${MARKEN[m].text}`), ...p.opfer.map((id) => `Sacrifice – ${opfer(id).name}: ${opfer(id).text}`), ...(P.s.extra ? [`Extra lives: ${P.s.extra}`] : [])];
    return `<header><h2>Your build</h2><p>Level ${P.welle} · ${realitaet(P.regeln.seed, P.welle)} · Domain: <b>${domaene(p.stufen)}</b></p></header><div class="stern">${sternbild(p.stufen)}</div>
      <section><h3>Real numbers</h3><dl>${zahlen(p.stufen, p.opfer, P.grund).map((x) => `<dt>${x.name}</dt><dd${x.neu ? ' class="neu"' : ''}>${x.wert}</dd>`).join('')}</dl>
      <h3>Synergies</h3><ul class="bund">${B.length ? li(B.map((x) => `<b>${x.a} + ${x.b}</b> ${x.text}`)) : li(['Cards that fit together are joined by a line.'])}</ul>
      <h3>Modifiers</h3><ul>${jetzt.length ? li(jetzt) : li(['None'])}</ul></section><footer><kbd>Tab</kbd> back to the fight</footer>`;
  }
  _hell() { if (this.P.dunkel) { this.P.dunkel = false; this.d.zeit('abend'); } }
  _scherben(n) { const P = this.P; P.rest += n * ((P.plan && P.plan.stuecke) || 1); const g = Math.floor(P.rest); P.rest -= g; this.ich.scherben += g; }
  _ort(a, b) { const d = this.d; return d.gefecht.plaetze(1, d.mitte, a, b)[0] || { x: d.mitte[0] + (a + b) / 2, z: d.mitte[1] }; }

  _plan() { return this.P.regeln.naechste(); }
  _start() {
    super._start();
    const P = this.P, pl = P.plan, d = this.d, G = d.gefecht;
    this._raumWeg(); P.t = 0; P.frist = pl.frist; P.markenRest = pl.marken; P.lohn = {};
    if (pl.farbe && pl.farbe !== 'blau' && !pl.ruhig) this.A.hinweis(`${PORTALE[pl.farbe].name.toUpperCase()}: ${PORTALE[pl.farbe].lohn}`, 3);
    else if (pl.neuText) this.A.hinweis(pl.neuText, 3);
    if (pl.blackout) { P.dunkel = true; d.zeit('stromlos'); this.A.hinweis('BLACKOUT – the power is out', 3.5); this.K.warnung(0); }
    if (!pl.bake) this.A.ziel(pl.boss ? '' : pl.text);
    const M = P.raum = { art: pl.aufgabe, offen: false, vorrat: pl.drops.filter((f) => !f.includes('brecher')).map((f) => f.slice()), nr: 0 };
    if (!M.vorrat.length) M.vorrat.push(['laeufer', 'laeufer']);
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
      M.kristalle = G.plaetze(SCHATZ_KRISTALLE, d.mitte, 2, 26).map((q) => ({ id: G.objekt('kristall', q.x, q.z, 20), x: q.x, z: q.z })); M.da = 0;
    } else if (pl.aufgabe === 'falsch') { d.bossMusik(true); this.K.warnung(0); }
    else if (pl.ruhig) { const q = this._ort(4, 12); M.x = q.x; M.z = q.z; d.bild.station(pl.aufgabe, q.x, q.z); d.marke([q.x, q.z]); }
  }
  _zone() {
    const P = this.P, M = P.raum; let q = null;
    for (let i = 0; i < 6; i++) { q = this._ort(5, 18); if (M.x === undefined || Math.hypot(q.x - M.x, q.z - M.z) > 9) break; }
    M.x = q.x; M.z = q.z; P.markeUhr = 0; this.d.marke([q.x, q.z]);
  }
  // takes away whatever the last room put on the plaza
  _raumWeg() {
    const P = this.P, d = this.d, G = d.gefecht, M = P.raum;
    if (!M) return;
    P.raum = null; G.schlacht.schuetzlinge = []; d.bild.station(null); d.bild.portale([]); d.marke(null); d.bossMusik(false);
    for (const id of [M.id, ...(M.kristalle || []).map((k) => k.id), ...(M.stuecke || []).map((k) => k.id)]) this._dingWeg(id);
  }
  _dingWeg(id) { const G = this.d.gefecht, o = id !== undefined && G.dinge.alle && G.dinge.alle.get(id); if (o && !o.weg) { G.dinge._weg(o); G.bild.entferne(o); } }

  schritt(dt) {
    const P = this.P, d = this.d, R = P.regeln, B = P.s.b, W = P.wunder, br = d.brenner;
    for (let i = P.spaeter.length - 1; i >= 0; i--) { const s = P.spaeter[i]; if ((s.uhr -= dt) <= 0) { P.spaeter.splice(i, 1); this.d.knall(s.x, s.y, s.z, s.K); } }
    // cards and sacrifices that act all the time
    if (B.schwungTakt) { P.schwung = d.imSlide() ? 3 : Math.max(0, P.schwung - dt); d.blaster.takt = P.takt0 / (P.schwung > 0 ? 1 + B.schwungTakt : 1); }
    P.sturmUhr = Math.max(0, P.sturmUhr - dt);
    if (!br.weiss) { P.glutPlus = 0; if (B.glutMin) br.stufen = Math.max(br.stufen, B.glutMin); if (B.ohneUlti) { br.zellen = 0; br.rest = 0; } }
    W.schritt(dt);
    // a choice is still open (its menu was closed some other way): ask again, never go on without it
    if (P.stand) { this._stand(); return; }
    if (!P.laeuft && P.wahl <= 0 && (R.phase === 'auswahl' || R.phase === 'ausstieg' || (R.phase === 'weg' && !P.tore))) { this._waehlen(); if (!P.tore) return; }
    if (P.tore) this._tore();
    super.schritt(dt);
  }

  // --- the rooms
  _kampf(dt, lebend, schwarm) {
    const P = this.P, d = this.d, pl = P.plan, M = P.raum;
    P.t += dt;
    if (P.frist && P.t > P.frist) { P.frist = 0; this.A.hinweis('Too late – the usual reward', 2.2); }
    if (pl.ruhig || pl.aufgabe === 'falsch' || pl.aufgabe === 'echo') { this._ereignis(dt, lebend); return; }
    if (M.offen) this._aufgabe(dt, M);
    if (M.offen && !P.drops.length && lebend < 7) P.drops.push(M.vorrat[M.nr++ % M.vorrat.length].slice());   // robots keep coming until it is done
    if (pl.aufgabe === 'kopfgeld' && (P.markeUhr -= dt) <= 0) {   // the marker follows the bounty
      P.markeUhr = 0.4;
      const g = d.gefecht.schlacht.gegner.find((x) => x.elite && x.leben > 0);
      if (g) { P.gejagt = true; d.marke([g.k.x, g.k.z]); } else if (P.gejagt) { P.gejagt = false; d.marke(null); }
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
  _aufgabe(dt, M) {
    const P = this.P, d = this.d, pl = P.plan, k = d.spieler.k, G = d.gefecht;
    if (M.art === 'halten') {
      M.drin = Math.hypot(k.x - M.x, k.z - M.z) <= ZONE;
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
        this.A.banner('Generator lost', 'Clear the rest – only a plain card this time', 2.6, 'rot'); this.A.ziel('Clear the rest');
      } else if (P.t >= pl.dauer) { this._fertig('Generator charged', 'Its pulse sweeps the plaza'); d.zone(M.x, M.z, 26, BLAU, 1.2); G.schlacht.schuetzlinge = []; this._abschalten(); }
    } else if (M.art === 'bergung') {
      if (M.da >= M.alle && !M.tor) {
        M.tor = this._ort(12, 24); d.bild.portale([{ ...M.tor, farbe: PORTALE.blau.farbe, zeilen: ['Extraction', 'EXIT', 'Get out!'] }]); d.marke([M.tor.x, M.tor.z]); this.K.fanfare();
        this.A.banner('The exit is open', 'Run', 2, 'blau'); this.A.ziel('Reach the exit');
      }
      if (M.tor) { if (Math.hypot(k.x - M.tor.x, k.z - M.tor.z) < 1.9) { d.bild.portale([]); this._fertig('You are out', ''); this._abschalten(); } }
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
    } else if (M.art === 'echo') {
      if (!M.g && P.t > 2.5) {
        const E = M.echo = P.echo || fremdesEcho(P.regeln.seed, P.welle), L = E.karten.map(karte), q = this._ort(8, 16), viele = (gr) => L.filter((c) => gr.includes(c.gruppe)).length;
        const g = M.g = G.setze('trooper', q.x, q.z, { figur: d.figur('echo'), h: 1.85 });
        // its cards work for it: rifle and heat hit harder, slide is quicker, hero and axe last longer
        g.a = { ...g.a, salve: 6, tempo: g.a.tempo * (1.25 + 0.12 * viele(['Slide', 'Hero'])), schaden: g.a.schaden * (1.2 + 0.12 * viele(['Rifle', 'Heat'])), zielen: 0.6 };
        Object.assign(g, { welleN: P.welle, geprueft: true, elite: 'Echo', zurueckGewesen: true }); g.leben = g.max = Math.round((700 + 120 * viele(['Hero', 'Axe', 'Tank'])) * pl.leben); g.ruestung = 120;
        if (L.some((c) => c.gruppe === 'Heat') && P.welle >= 6) g.marken = ['brennend'];
        this.A.banner('ECHO', E.fremd ? 'A Funke from another New York' : `You – fallen on level ${E.ebene}`, 3.4, 'rot'); this.A.ziel(`It carries: ${L.map((c) => c.name).join(', ')}`);
      } else if (M.g && !lebend) { P.lohn.echo = M.echo.karten; this._geschafft(); }
    } else if (nah(M.x, M.z, 2.4) && k.y < 3) {
      if (M.art === 'heilung') { this.H(999); P.s.extra = Math.max(1, P.s.extra); this.K.superBereit(); d.zone(M.x, M.z, 3, GRUEN); this.A.hinweis('Full health · one extra life ready', 2.4); this._geschafft(); }
      else { P.stand = M.art; this._stand(); }
    }
  }
  // the menu of the trader or the altar
  _stand() {
    const P = this.P, d = this.d, R = P.regeln, w = (x) => `${P.welle}:${x}`;
    if (P.stand === 'haendler') {
      const hab = this.ich.scherben;
      d.wahlMenue('The trader', `“Everything has a price between the worlds.” You have ${S_} ${hab}`, [...R.ware(ICH).map((x) => ({
        w: w(x.id), name: (x.karte || x).name, text: (x.karte || x).text, art: `${S_} ${x.preis}${x.preis > hab ? ' · too dear' : ''}`, ...(x.karte ? this._kartenBild(x.karte) : { bild: zeichen(x.id) }) })),
      { w: w('fort'), name: 'Leave', text: 'Back to the portals', haupt: true }], this._habe());
    } else d.wahlMenue('The altar waits', 'What you give is gone until the run ends.', [...R.opferWahl(ICH).map((o) => ({ w: w(o.id), name: o.name, text: o.text, art: 'Sacrifice', rang: RAENGE[5], bild: zeichen(o.id) })), { w: w('fort'), name: 'Keep everything', text: 'Back to the portals', haupt: true }]);
    d.haltMit('gabe');
  }
  _handel(was) {
    const P = this.P, R = P.regeln, handel = P.stand === 'haendler';
    if (was === 'fort') { P.stand = null; this._geschafft(); return false; }
    if (handel) {
      const x = R.kaufe(ICH, was);
      if (x) { this.K.superBereit(); if (x.karte) this._genommen(x.karte); else if (x.id === 'h_heil') this.H(999); else if (x.id === 'h_leben') P.s.extra = Math.min(LEBEN_MAX, P.s.extra + 1); }
      this._stand(); return true;
    }
    const o = R.opfere(ICH, was); if (!o) return true;
    this._boni(); this.K.superkraft(); this.A.hinweis(`${o.name} – ${o.text}`, 3.5); P.stand = null; this._geschafft();
    return false;
  }

  _geschafft() {
    const P = this.P, d = this.d, pl = P.plan, M = P.raum;
    if (P.frist && P.t <= P.frist) { P.lohn.puenktlich = true; this._scherben(30); }
    if (!P.regeln.geschafft(P.lohn)) return;
    P.laeuft = false; P.pause = 4; P.gejagt = false; P.rekord = Math.max(P.rekord, P.welle);
    this._raumWeg(); this._hell(); this.A.ziel('');
    if (pl.ruhig) { P.wahl = 0.8; return; }
    P.wahl = 2.2; if (pl.boss) this._scherben(25);
    this._scherben(5 + Math.floor(P.welle / 2));
    const r = P.s.geschafft(P.welle);
    this.H(60); this.Z(1.2); this.K.geschafft(); this._fx('geschafft', { welle: P.welle });
    if (M.art !== 'falsch') this.A.banner(`Level ${P.welle} cleared`, `+${en(r.bonus)}${r.unberuehrt ? '  ·  untouched ×1.5' : ''}${P.lohn.puenktlich ? '  ·  in time' : ''}`, 2.4, 'blau');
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
      const titel = P.plan.hauptboss ? 'Legendary reward' : P.lohn.echo ? 'Take a card from the echo' : `Level ${P.welle} cleared – choose a card`;
      d.wahlMenue(titel, 'Cards last for this run only.', R.angebot(ICH).map((k) => ({
        w: `${P.welle}:${k.id}`, name: k.name, text: k.text, art: k.vorrat ? 'Supply' : `${RAENGE[k.rang].name} · ${k.gruppe}`, ...this._kartenBild(k) })), this._habe());
    } else { if (R.phase === 'weg') this._toreAuf(); return; }
    d.haltMit('gabe');
  }
  _toreAuf() {
    const P = this.P, d = this.d, L = P.regeln.wahlWege, k = d.spieler.k, orte = [];
    // free places near the monument, not too close to each other
    const F = d.gefecht.plaetze(24, d.mitte, 4, 17).filter((q) => Math.hypot(q.x - k.x, q.z - k.z) > 4);
    for (const abstand of [8, 5, 0]) for (const q of F) if (orte.length < L.length && !orte.includes(q) && orte.every((o) => Math.hypot(o.x - q.x, o.z - q.z) >= abstand)) orte.push(q);
    while (orte.length < L.length) orte.push({ x: d.mitte[0] + 9, z: d.mitte[1] + 5 * orte.length });
    P.tore = L.map((w, i) => { const v = vorschau(w); return { x: orte[i].x, z: orte[i].z, farbe: PORTALE[w.farbe].farbe, zeilen: [v.art, v.name, v.lohn] }; });
    P.pause = 1e9; d.bild.portale(P.tore); this.K.superkraft(); this.A.ziel('Choose a portal and step through');
  }
  _tore() {
    const P = this.P, d = this.d, k = d.spieler.k, i = P.tore.findIndex((t) => Math.hypot(t.x - k.x, t.z - k.z) < 1.7 && k.y < 4);
    if (i < 0) {   // the portal you look at tells what it is
      const g = d.spieler.gier || 0, b = P.tore.map((t) => [Math.abs(Math.atan2(Math.sin(Math.atan2(k.x - t.x, k.z - t.z) - g), Math.cos(Math.atan2(k.x - t.x, k.z - t.z) - g))), t]).sort((a, c) => a[0] - c[0])[0];
      this.A.ziel(b[0] < 0.22 ? b[1].zeilen.join(' · ') : 'Choose a portal and step through'); return;
    }
    if (!P.regeln.nimmWeg(i)) return;
    const t = P.tore[i]; P.tore = null; P.pause = 2.2; d.bild.portale([]); d.zone(t.x, t.z, 4, [0.8, 0.6, 1.4]); this.K.superBereit(); this.Z(0.3); this.A.ziel('');
  }
  // a button of the choice menu ('level:answer'). True while the game has to stay halted.
  antwort(w) {
    const P = this.P;
    if (!P) return false;
    const [e, was] = String(w).split(':'), R = P.regeln;
    if (P.stand) return +e === P.welle ? this._handel(was) : true;
    if (R.phase === 'ausstieg') {
      if (!R.entscheide(ICH, was === 'raus', +e)) return true;
      if (R.phase === 'ende') { if (R.belohne(ICH)) P.s.dazu(P.bonus = ausstiegBonus(P.s.punkte, R.bosse)); this._schluss(true); return true; }
      this._waehlen(); return false;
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
  _genommen(k) { this._boni(); if (k.b.leben) this.H(k.b.leben / this.P.s.mass); if (k.b.magazin) this.d.vollesMagazin(); if (k.gesetz) this.A.banner(k.name, k.text, 3.5, 'rot'); }
  nimm() {}        // the plaza's own upgrades do not exist here
  vomGast() {}

  // --- what the cards do in the fight
  // a rifle round hit robot g. praezise: head or core, prall: it had bounced before
  gewehrTreffer(praezise, g = null, prall = false) {
    const P = this.P, d = this.d, B = P.s.b, W = P.wunder;
    if (d.imSlide() && d.brenner.rutschTreffer === 1) {   // the first hit of this slide
      if (B.moment) d.brenner.rutschUhr = Math.max(0, d.brenner.rutschUhr - B.moment);
      W.imSlide();
    }
    if (!g) return;
    if (prall && B.trick) d.brenner.schaden(B.trick);
    if (praezise && B.gewitter && P.sturmUhr <= 0) { P.sturmUhr = 0.12; W.streu(g.k.x, g.k.y + g.a.h * 0.8, g.k.z, B.gewitter, d.gewehrSchaden() * 0.6, 18, g); }
    W.gewehrTreffer(g, d.gewehrSchaden());
  }
  // a round bounced off a wall at (x, y, z)
  abprall(x, y, z) { const P = this.P, n = P.s.b.scherben; if (n) P.wunder.streu(x, y, z, n, this.d.gewehrSchaden() * 0.35, 12); }
  // a tank went off: the three smaller blasts follow a moment later (they do not split again)
  tankKnall(x, y, z, K) {
    const P = this.P, n = P ? P.s.b.splitter : 0;
    if (!n || K.klein) return;
    for (let i = 0; i < n; i++) {
      const w = i * 2 * Math.PI / n + 0.5, r = K.radius * 0.8;
      P.spaeter.push({ uhr: 0.22 + i * 0.13, x: x + Math.cos(w) * r, y, z: z + Math.sin(w) * r, K: { radius: K.radius * 0.5, schaden: Math.round(K.schaden * 0.25), stoss: K.stoss * 0.5, f: K.f * 0.4, klein: true } });
    }
  }
  ereignis(e) {
    const P = this.P, M = P.raum, d = this.d;
    if (e.typ === 'gesammelt' && e.ding.art === 'aether' && M && M.stuecke) {
      const q = M.stuecke.find((x) => x.id === e.ding.id);
      if (q && !q.weg) { q.weg = true; M.da++; this._scherben(1); P.markeUhr = 0; this.K.marker(true); this.A.hinweis(`Shard ${M.da} / ${M.alle}`, 1.2); }
      return;
    }
    if (e.typ === 'zerstoert' && e.ding.art === 'kristall') {
      const q = M && M.kristalle && M.kristalle.find((x) => x.id === e.ding.id);
      if (q && !q.weg) { q.weg = true; M.da++; const n = M.da % 5 ? 2 : 6; M.gewinn = (M.gewinn || 0) + n; this._scherben(n); this.K.marker(n > 2); }
      return;
    }
    if (e.typ !== 'tot') { super.ereignis(e); return; }
    if (e.g.stumm) return;
    super.ereignis(e);
    this._scherben(e.g.a.schwarm ? 0.15 : e.g.elite ? 6 : e.g.marken && e.g.marken.length ? 1.2 : 0.6);
    if (P.s.b.ernte && d.mitAxt()) this.H(P.s.b.ernte / P.s.mass);
    if (P.s.b.glutherz && d.brenner.weiss && P.glutPlus < 6) { P.glutPlus += P.s.b.glutherz; d.brenner.weissUhr += P.s.b.glutherz; }
    P.wunder.tot(e.g, P.welle);
    if (e.g.elite && P.plan && P.plan.aufgabe === 'kopfgeld') { P.drops = []; d.marke(null); this.A.ziel('Clear the rest'); }
  }

  ende() {
    const P = this.P;
    if (P.s.aufstehen()) return false;
    P.regeln.verloren();
    this._schluss(false);
    return true;
  }
  _schluss(raus) {
    const P = this.P, s = P.s, d = this.d, R = P.regeln, t = Math.round(s.zeit), rekord = s.punkte > P.best, ich = this.ich;
    if (P.gespeichert) return;
    P.gespeichert = true;
    d.merk.setz(SPEICHER, JSON.stringify(neuerRekord(P.alt, { ebene: P.welle, punkte: s.punkte, bosse: R.bosse, raus })));
    const E = raus ? null : merkEcho(P.welle, ich.genommen);
    if (E) d.merk.setz(ECHO_SPEICHER, JSON.stringify(E));   // the next run may meet it
    d.menue.ende({
      titel: raus ? 'Extracted' : 'Fallen', wort: 'Level', welle: P.welle, punkte: s.punkte, roboter: s.roboter, rekord, bestWelle: Math.max(P.rekord, P.welle), bestPunkte: Math.max(P.best, s.punkte), nochmal: 'infinity',
      mehr: [...(raus ? [['Extraction', `+${en(P.bonus)}`]] : []), ['Bosses', R.bosse], ['Best combo', s.besteCombo], ['Time', `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`], ['Seed', R.seed]],
      werte: { combo: s.besteCombo, kopf: s.kopf || 0, bosse: Array.isArray(R.bosse) ? R.bosse.length : R.bosse, sekunden: t, raus },
      gaben: [...Object.keys(ich.stufen).map((id) => karte(id).name + (ich.stufen[id] > 1 ? ` ×${ich.stufen[id]}` : '')), ...ich.opfer.map((id) => `Sacrifice: ${opfer(id).name}`)],
    });
    d.haltMit('ende');
  }

  _hud(lebend) {
    const P = this.P, M = P.raum, pl = P.plan, geld = `${S_} ${this.ich.scherben}`;
    super._hud(lebend);
    const t = Math.floor(P.s.zeit), bald = 5 - P.welle % 5, W = P.laeuft && pl && pl.verdreht ? 'Twisted' : P.dunkel ? 'Blackout' : P.laeuft && pl && pl.aufgabe === 'echo' ? 'Echo' : '';
    this.d.anzeige.lauf([['Reality', realitaet(P.regeln.seed, P.welle)], ['Time', `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`], ['Aether', geld], ['Next boss', `Level ${P.welle + bald}`], ...(W ? [['Anomaly', W]] : [])], P.reihe);
    if (P.tore || (!P.laeuft && P.pause > 100)) { this.A.welle(`Level ${P.welle} cleared · ${geld}`, 'Step through a portal'); return; }
    if (!P.laeuft || !M) { this.A.welle(P.welle ? `Level ${P.welle} · ${geld}` : 'Infinity', `Level ${P.welle + 1} in ${Math.max(1, Math.ceil(P.pause))} s${P.rekord ? ` · best: level ${P.rekord}` : ''}`); return; }
    let rest = null; const s = (x) => Math.max(0, Math.ceil(x));
    if (M.art === 'halten' && M.offen) rest = M.drin ? `Signal ${Math.floor(M.t)} / ${pl.halten} s` : 'Get into the marked zone!';
    else if (M.art === 'ueberleben' && M.offen) rest = `Survive ${s(pl.dauer - P.t)} s`;
    else if (M.art === 'verteidigen' && M.offen) rest = `Generator ${s(M.leben / M.max * 100)}% · ${s(pl.dauer - P.t)} s`;
    else if (M.art === 'bergung' && M.offen) rest = M.tor ? 'Reach the exit!' : `Shards ${M.da} / ${M.alle}`;
    else if (M.art === 'schatz') rest = `${s(pl.dauer - P.t)} s · ${M.da} / ${M.kristalle.length} crystals`;
    else if (M.art === 'falsch' && !M.g) rest = 'It is coming…';
    else if (pl.ruhig) rest = 'No robots here';
    else if (P.bake) rest = 'Destroy the beacon!';
    else rest = lebend === 1 && !P.drops.length ? '1 robot left' : `${P.drops.reduce((a, x) => a + x.length, 0) + lebend} robots left`;
    if (P.frist) rest += `  ·  ${s(P.frist - P.t)} s`;
    this.A.welle(`Level ${P.welle} · ${pl.name} · ${geld}`, rest);
  }
}
