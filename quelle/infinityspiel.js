// Infinity, wired to the fight: the rules of a run (infinity.js) on top of the plaza run (platzlauf.js: ships, beacon,
// combo, HUD). d has what PlatzLauf needs, and:
//   anwenden(boni | null)            writes the run's card values into the hero (null: back to the values before the run)
//   mitAxt() → bool, zeit(name), wahlMenue(titel, text, liste), seed() → number, brenner,
//   zone(x, z, r, inside)            a ring on the ground
//   knall(x, y, z, K)                a tank blast, frei(a, b) → nothing solid between two points, spur(a, b)  a tracer
// One player for now: co-op comes with step 7; the rules already know several players.
import { PlatzLauf } from './platzlauf.js';
import { PlatzSpiel } from './platzspiel.js';
import { InfinityRegeln, ausstiegBonus, liesRekord, neuerRekord } from './infinity.js';
import { karte, rechne } from './infinity_karten.js';

export const SPEICHER = 'infinityRekord';
const ICH = 'ich', ZONE = 11, SPRUNG = 7, SPRUNG_TEIL = 0.35, LETZTE = 6, LEBEN_MAX = 2;
const en = (n) => n.toLocaleString('en-US');

// the plaza's score rules with the cards' values instead of the plaza's own upgrades
export class InfinityPunkte extends PlatzSpiel {
  constructor() { super(); this.b = rechne({}); this.extra = 1; }   // one spare life from the start: a single slip does not end a run
  get fenster() { return super.fenster + this.b.kette; }
  get schutz() { return 1 + this.b.schutz; }
  get heilung() { return this.b.heilung; }
  get mehrLeben() { return this.b.leben; }
  hat(id) { return id === 'beute' ? this.b.beute : super.hat(id); }
}

export class InfinityLauf extends PlatzLauf {
  constructor(d) { super(d); this.wort = 'Level'; this.titel = 'Infinity'; }

  beginne(ab = 0) {
    const P = super.beginne(0), R = liesRekord(this.d.merk.hol(SPEICHER));
    P.s = new InfinityPunkte(); P.alt = R; P.rekord = R.ebene; P.best = R.punkte;
    P.regeln = new InfinityRegeln(this.d.seed(), [ICH]);
    P.regeln.ebene = P.welle = Math.max(0, ab - 1);
    P.halt = null; P.zellen = 0; P.zelleDa = false; P.magazin = 0; P.spaeter = []; P.markeUhr = 0; P.dunkel = false;
    this._boni();
    return P;
  }
  weg() {
    if (!this.P) return;
    this._hell(); super.weg(); this.d.anwenden(null);
  }
  _boni() { const P = this.P; P.s.b = P.regeln.boni(ICH); this.d.anwenden(P.s.b); this.d.held.max = P.max0 + P.s.mehrLeben; }
  _hell() { if (this.P.dunkel) { this.P.dunkel = false; this.d.zeit('abend'); } }

  _plan() { return this.P.regeln.naechste(); }
  _start() {
    super._start();
    const P = this.P, pl = P.plan, d = this.d;
    P.halt = null;
    if (pl.neuText) this.A.hinweis(pl.neuText, 3);
    if (pl.blackout) { P.dunkel = true; d.zeit('stromlos'); this.A.hinweis('BLACKOUT – the power is out', 3.5); this.K.warnung(0); }
    if (pl.halten) {
      const q = d.gefecht.plaetze(1, d.mitte, 6, 14)[0] || { x: d.mitte[0] + 8, z: d.mitte[1] };
      P.halt = { x: q.x, z: q.z, t: 0, ziel: pl.halten, vorrat: pl.drops.map((f) => f.slice()), nr: 0 }; d.marke([q.x, q.z]);
      this.A.ziel(pl.text);
    } else if (pl.aufgabe === 'kopfgeld') this.A.ziel(pl.text);
  }

  schritt(dt) {
    const P = this.P;
    for (let i = P.spaeter.length - 1; i >= 0; i--) { const s = P.spaeter[i]; if ((s.uhr -= dt) <= 0) { P.spaeter.splice(i, 1); this.d.knall(s.x, s.y, s.z, s.K); } }
    // the choice is still open (the menu was closed some other way): ask again, never start a level without it
    if (!P.laeuft && P.wahl <= 0 && (P.regeln.phase === 'auswahl' || P.regeln.phase === 'ausstieg')) { this._waehlen(); return; }
    super.schritt(dt);
  }

  _kampf(dt, lebend, schwarm) {
    const P = this.P, d = this.d, H = P.halt;
    if (H) {
      const k = d.spieler.k, drin = Math.hypot(k.x - H.x, k.z - H.z) <= ZONE;
      H.drin = drin;
      if ((P.markeUhr -= dt) <= 0) { P.markeUhr = 0.9; d.zone(H.x, H.z, ZONE, drin); }   // a ring on the ground shows how far it reaches
      if (drin) H.t += dt;
      if (H.t >= H.ziel) {   // done: nobody else comes, the ones on the field remain
        P.halt = null; P.drops = []; P.s.dazu(300 * Math.max(1, P.welle / 4)); d.marke(null);
        this.K.marker(true); this.A.banner('Signal through', 'Clear the rest', 2, 'blau'); this.A.ziel('');
      } else if (!P.drops.length) P.drops.push(H.vorrat[H.nr++ % H.vorrat.length].slice());   // robots keep coming until then
    }
    if (P.plan.aufgabe === 'kopfgeld' && (P.markeUhr -= dt) <= 0) {   // the marker follows the bounty
      P.markeUhr = 0.4;
      const g = d.gefecht.schlacht.gegner.find((x) => x.elite && x.leben > 0);
      if (g) { P.gejagt = true; d.marke([g.k.x, g.k.z]); } else if (P.gejagt) { P.gejagt = false; d.marke(null); }
    }
    super._kampf(dt, lebend, schwarm);
  }

  _geschafft() {
    const P = this.P, r = P.s.geschafft(P.welle);
    if (!P.regeln.geschafft()) return;
    P.laeuft = false; P.wahl = 2.2; P.pause = 4; P.gejagt = false; this.d.marke(null);
    P.rekord = Math.max(P.rekord, P.welle);
    this._hell();
    this.H(30); this.Z(1.2); this.K.geschafft(); this._fx('geschafft', { welle: P.welle });
    this.A.ziel(''); this.A.banner(`Level ${P.welle} cleared`, `+${en(r.bonus)}${r.unberuehrt ? '  ·  untouched ×1.5' : ''}`, 2.4, 'blau');
    this.d.platzAn(true);
  }

  // between levels: after a boss the way out first, then the cards (the game waits, without a time limit)
  _waehlen() {
    const P = this.P, d = this.d, R = P.regeln;
    if (R.phase === 'ausstieg') {
      const plus = ausstiegBonus(P.s.punkte, R.bosse);
      d.wahlMenue('Extract or go deeper?', `Level ${P.welle} · ${en(P.s.punkte)} points · bosses: ${R.bosse}`, [
        { w: 'weiter', name: 'Go deeper', text: 'Pick a card and keep going. If you fall, there is no extraction bonus.', haupt: true },
        { w: 'raus', name: 'Extract', text: `End the run now: +${en(plus)} points` },
      ].map((x) => ({ ...x, w: `${P.welle}:${x.w}` })));
    } else if (R.phase === 'auswahl') {
      const st = R.spieler.get(ICH).stufen;
      d.wahlMenue(`Choose a card for level ${P.welle + 1}`, 'Cards last for this run only.', R.angebot(ICH).map((k) => ({
        w: `${P.welle}:${k.id}`, name: k.name, text: k.text, art: k.vorrat ? 'Supply' : k.gruppe,
        stand: k.vorrat ? 'one time' : k.max === 1 ? 'one level' : st[k.id] ? `level ${st[k.id]} → ${st[k.id] + 1} of ${k.max}` : `level 1 of ${k.max}`,
      })));
    } else return;
    d.haltMit('gabe');
  }
  // a button of the choice menu ('level:answer'). True while the game has to stay halted.
  antwort(w) {
    const P = this.P;
    if (!P) return false;
    const [e, was] = String(w).split(':'), R = P.regeln;
    if (R.phase === 'ausstieg') {
      if (!R.entscheide(ICH, was === 'raus', +e)) return true;
      if (R.phase === 'ende') { if (R.belohne(ICH)) P.s.dazu(P.bonus = ausstiegBonus(P.s.punkte, R.bosse)); this._schluss(true); }
      else this._waehlen();
      return true;
    }
    const phase = R.phase, k = R.waehle(ICH, was, +e);
    if (!k) return phase === 'auswahl' || phase === 'ende';
    if (k.id === 'v_ration') this.H(999);
    else if (k.id === 'v_punkte') P.s.dazu(200 * P.welle);
    else if (k.id === 'v_leben') P.s.extra = Math.min(LEBEN_MAX, P.s.extra + 1);
    else { this._boni(); if (k.b.leben) this.H(k.b.leben); if (k.b.magazin) this.d.vollesMagazin(); }
    this.K.superBereit(); this.A.hinweis(`${k.name} – ${k.text}`, 2.5);
    return false;
  }
  nimm() {}        // the plaza's own upgrades do not exist here
  vomGast() {}

  // --- what the cards do in the fight
  // damage factor of a round (rounds left before the shot)
  schussF(vorher) { return this.P && vorher <= LETZTE ? 1 + this.P.s.b.letzte : 1; }
  // a rifle round hit robot g at point p. magazin: rounds left now
  gewehrTreffer(g, p, praezise, schaden, magazin) {
    const P = this.P, d = this.d, B = P.s.b;
    if (magazin > P.magazin) { P.zellen = 0; P.zelleDa = false; }   // reloaded
    P.magazin = magazin;
    if (B.zelle && praezise && !P.zelleDa && ++P.zellen >= 3) { P.zelleDa = true; d.brenner.waerme(B.zelle); this.A.hinweis('Precision cell', 0.8); }
    if (!B.abpraller) return;
    const nah = d.gefecht.schlacht.gegner.filter((o) => o !== g && o.leben > 0).map((o) => ({ o, q: { x: o.k.x, y: o.k.y + o.a.h * 0.6, z: o.k.z } }))
      .map((x) => ({ ...x, w: Math.hypot(x.q.x - p.x, x.q.y - p.y, x.q.z - p.z) })).filter((x) => x.w <= SPRUNG).sort((a, b) => a.w - b.w);
    let n = 0;
    for (const { o, q } of nah) {
      if (n >= B.abpraller) break;
      if (!d.frei(p, q)) continue;
      n++; d.gefecht.schlacht.treffe(o, schaden * SPRUNG_TEIL, false, false); d.spur(p, q);
    }
  }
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
    const P = this.P;
    super.ereignis(e);
    if (e.typ !== 'tot') return;
    if (P.s.b.ernte && this.d.mitAxt()) this.H(P.s.b.ernte);
    if (e.g.elite && P.plan && P.plan.aufgabe === 'kopfgeld') { P.drops = []; this.d.marke(null); this.A.ziel('Clear the rest'); }
  }

  ende() {
    const P = this.P;
    if (P.s.aufstehen()) return false;
    P.regeln.verloren();
    this._schluss(false);
    return true;
  }
  _schluss(raus) {
    const P = this.P, s = P.s, d = this.d, R = P.regeln, t = Math.round(s.zeit), rekord = s.punkte > P.best;
    if (P.gespeichert) return;
    P.gespeichert = true;
    d.merk.setz(SPEICHER, JSON.stringify(neuerRekord(P.alt, { ebene: P.welle, punkte: s.punkte, bosse: R.bosse, raus })));
    const st = R.spieler.get(ICH).stufen;
    d.menue.ende({
      titel: raus ? 'Extracted' : 'Fallen', wort: 'Level', welle: P.welle, punkte: s.punkte, roboter: s.roboter, rekord, bestWelle: Math.max(P.rekord, P.welle), bestPunkte: Math.max(P.best, s.punkte), nochmal: 'infinity',
      mehr: [...(raus ? [['Extraction', `+${en(P.bonus)}`]] : []), ['Bosses', R.bosse], ['Best combo', s.besteCombo], ['Time', `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`], ['Seed', R.seed]],
      gaben: Object.keys(st).map((id) => karte(id).name + (st[id] > 1 ? ` ×${st[id]}` : '')),
    });
    d.haltMit('ende');
  }

  _hud(lebend) {
    const P = this.P, H = P.halt;
    super._hud(lebend);
    if (P.laeuft && H) this.A.welle(`Level ${P.welle} · ${P.plan.name}`, H.drin ? `Signal ${Math.floor(H.t)} / ${H.ziel} s` : 'Get into the marked zone!');
  }
}
