// AEGIS Patrol: three rounds on the street led by the director (direktor.js) – quiet, warning, attack, escalation, peak, recovery.
// Same frame as aegislauf.js; d also needs: marke(p | null), glut() → bool (white heat), lebenVoll() → max life.
import { Direktor, ortVorn } from './direktor.js';

export const RUNDEN = [
  { name: 'Street patrol', plan: { angriff: [['trooper', 'trooper', 'trooper'], ['hound', 'hound', 'hound']], eskalation: [['bulwark', 'trooper', 'trooper', 'trooper']], hoehepunkt: [['commander', 'trooper', 'trooper', 'trooper', 'hound', 'hound']] },
    funk: 'AEGIS radio: “Patrol four does not answer. Send the engineers.”' },
  { name: 'Second line', plan: { angriff: [['trooper', 'trooper', 'trooper', 'engineer'], ['hound', 'hound', 'hound', 'hound']], eskalation: [['marksman', 'trooper', 'trooper', 'trooper'], ['breacher', 'hound', 'hound']], hoehepunkt: [['warden', 'bulwark', 'trooper', 'trooper', 'marksman'], ['commander', 'breacher', 'trooper', 'trooper', 'engineer']] }, heer: [...Array(30).fill('trooper'), ...Array(2).fill('bulwark')],
    funk: 'AEGIS radio: “Something is coming out of the rift. All units, pull back.”' },
  { name: 'The rift', plan: { angriff: [Array(5).fill('crawler'), ['drifter', 'drifter', 'crawler', 'crawler', 'crawler']], eskalation: [['screamer', 'crawler', 'crawler', 'crawler', 'crawler'], ['drifter', 'drifter', 'drifter']], hoehepunkt: [['splinter', 'drifter', 'drifter', 'crawler', 'crawler'], ['splinter', 'screamer', 'crawler', 'crawler', 'crawler']] }, heer: Array(32).fill('crawler'),
    funk: 'The street is yours. Quiet – for now.' },
];
const TEXT = {
  erkundung: ['Quiet', 'Look around, find your cover'], vorbereitung: ['Movement ahead', 'They are coming from the front – get ready'],
  angriff: ['Attack', ''], eskalation: ['They step it up', 'Specialists on the way'], hoehepunkt: ['Everything they have', 'Last push'], erholung: ['Clear', 'Catch your breath'],
};
const HOLLOW = new Set(['crawler', 'drifter', 'splinter', 'screamer']);

export class Patrouille {
  constructor(d) { this.d = d; this.P = null; }
  beginne(ab = 0) { this.P = { nr: Math.min(RUNDEN.length, Math.max(1, ab)) - 1 }; this._runde('erkundung'); return this.P; }
  weg() { this.P = null; }
  nochmal() { this.d.gefecht.raeume(); this._runde('vorbereitung'); }
  _runde(phase) { const P = this.P, k = this.d.spieler.k; P.dir = new Direktor(RUNDEN[P.nr].plan, this.d.gefecht.r, { phase }); P.x = k.x; P.z = k.z; P.leben = this.d.held.leben; P.neu = true; this._phase(phase); }
  _phase(ph) {
    const d = this.d, T = TEXT[ph], R = RUNDEN[this.P.nr];
    if (this.P.neu) { this.P.neu = false; d.anzeige.banner(R.name, T[1], 3.5); } else d.anzeige.banner(T[0], T[1], 2.4, ph === 'hoehepunkt' ? 'rot' : ph === 'erholung' ? 'blau' : '');
    d.anzeige.ziel(T[1] || 'Clear the street');
    if (ph === 'vorbereitung' || ph === 'hoehepunkt') d.klang.fanfare();
    if (ph === 'hoehepunkt' && R.heer) d.gefecht.heer(R.heer);   // a whole column far behind them (armee.js)
    if (ph === 'erholung') { d.gefecht.armee.abziehen(); d.klang.geschafft(); d.marke(null); this._herz(2); d.anzeige.hinweis(R.funk, 4.5); }
  }
  // hearts lie in front of you, a few steps away
  _herz(n) { const d = this.d, k = d.spieler.k, L = d.gefecht.plaetze(20, [k.x, k.z], 5, 16), D = { minWeit: 3, maxWeit: 30, winkel: 1.6 }; for (let i = 0; i < n; i++) { const p = ortVorn(L, { x: k.x, z: k.z, gier: d.spieler.gier }, null, D) || L[0]; if (!p) return; const j = L.findIndex((q) => q.x === p.x && q.z === p.z); if (j >= 0) L.splice(j, 1); d.gefecht.sammler('herz', p.x, p.z, 40); } }
  // the last one is lost somewhere far off (it finds no way): it comes round a corner ahead of you instead, so the round can end
  _hol(g) { const G = this.d.gefecht, o = G.ortFuerGruppe(); if (!o || !o.verdeckt) return; g.k.x = o.x; g.k.z = o.z; g.k.y = 0.3; g.wand = null; g.wegUhr = 0; this.d.marke([o.x, o.z]); }
  _gruppe(arten) {
    const d = this.d, o = d.gefecht.ortFuerGruppe(null, this.P.ohneOrt || 0); if (!o) { this.P.ohneOrt = (this.P.ohneOrt || 0) + 1; return false; } this.P.ohneOrt = 0; arten = d.gefecht.ausHeer(arten); if (!arten.length) return true;
    d.gefecht.bringe(arten, o, HOLLOW.has(arten[0])); d.marke([o.x, o.z]); return true;
  }
  schritt(dt) {
    const P = this.P, d = this.d, G = d.gefecht, k = d.spieler.k, R = RUNDEN[P.nr], w = G.landungen.schiffe.flatMap((s) => s.fracht);
    const aktiv = [...G.schlacht.gegner.filter((g) => g.art !== 'turm').map((g) => g.art), ...w], voll = d.lebenVoll();
    P.platzUhr = (P.platzUhr || 0) - dt; if (P.platzUhr <= 0) { P.platzUhr = 1; P.platz = G.plaetze(40, [k.x, k.z], 0, 30).filter((p) => Math.hypot(p.x - k.x, p.z - k.z) < 30).length; }
    const L = { leben: Math.max(0, d.held.leben) / voll, schaden: Math.max(0, P.leben - d.held.leben) / voll, aktiv, platz: P.platz, ulti: d.glut(), weg: Math.min(1, Math.hypot(k.x - P.x, k.z - P.z)) };
    P.x = k.x; P.z = k.z; P.leben = d.held.leben;
    // the last ones hide somewhere: after a while the marker shows where
    if (aktiv.length !== P.anzahl) { P.anzahl = aktiv.length; P.suche = 0; } else if (aktiv.length && (P.suche += dt) > 14) { P.suche = 12; const g = G.schlacht.gegner.find((o) => o.art !== 'turm' && !o.sieht); if (g) { d.marke([g.k.x, g.k.z]); if (Math.hypot(g.k.x - k.x, g.k.z - k.z) > 25) this._hol(g); } }
    for (const e of P.dir.schritt(dt, L)) {
      if (e.typ === 'phase') this._phase(e.phase);
      else if (e.typ === 'gruppe') { if (!this._gruppe(e.arten)) P.dir.zurueck(e.arten); }
      else if (e.typ === 'hilfe') { this._herz(1); d.anzeige.hinweis('A heart, ahead of you', 1.6); }
      else if (e.typ === 'fertig') { if (++P.nr >= RUNDEN.length) { d.anzeige.banner('Patrol complete', '', 4, 'blau'); d.fertig(); return; } this._runde('erkundung'); return; }
    }
    d.anzeige.welle(`${P.nr + 1} / ${RUNDEN.length} · ${R.name}`, aktiv.length ? (aktiv.length === 1 ? '1 enemy left' : `${aktiv.length} enemies left`) : TEXT[P.dir.phase][0]);
  }
}
