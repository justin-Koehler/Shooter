// Difficulty in the running game: which level is chosen, what it changes outside the enemies (healing, aim, parkour, cooldowns, count),
// the DIRECTOR, limited revivals, rewards. The numbers themselves are in schwierigkeit.js; the screen is schwierigbild.js.
import { STUFEN, REIHE, TEXTE, LOHN, MERKMALE, NORMAL, bestimme, gueltig, liesEigen, liesLohn, belohne, mehr, Schwierigkeitsdirektor } from './schwierigkeit.js';
import { KANTE } from './kante.js';

const GREIF = KANTE.greif;
// records that a CUSTOM game keeps apart from the others
const REKORDE = new Set(['bestwelle', 'bestpunkte', 'platzRekord', 'platzPunkte', 'sterne']);
export const eigenerRekord = (k, id, dazu = []) => (id === 'custom' && (REKORDE.has(k) || dazu.includes(k)) ? k + '.custom' : k);

// scales every field called `feld` in a tree of tables and remembers what it wrote: whoever resets the tables in between stays right
export class Skala {
  constructor() { this.L = []; }
  zurueck() { for (const q of this.L) if (q.o[q.k] === q.neu) q.o[q.k] = q.alt; this.L.length = 0; }
  setze(o, k, f) { if (typeof o[k] !== 'number' || f === 1) return; const q = { o, k, alt: o[k], neu: o[k] * f }; o[k] = q.neu; this.L.push(q); }
  alle(o, felder, f) { if (f === 1) return; for (const k in o) if (felder.includes(k)) this.setze(o, k, f); else if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) this.alle(o[k], felder, f); }
}

export class SchwierigSpiel {
  // d: { fest: a level given by the address (tests), merk, gefecht, held, spieler, blaster, lauf, hinweis(text, s), T: { FUNKE, ORI, CHALK, DOODLE, PATCH, BALLAST, BUTTON, VOLTA } }
  constructor(d) {
    this.d = d; this.id = gueltig(d.fest || d.merk.hol('schwer')); this.eigen = liesEigen(d.merk.hol('schwerEigen'));
    this.direktor = new Schwierigkeitsdirektor(parseFloat(d.merk.hol('schwerDirektor') || 'NaN')); this.lohn = liesLohn(d.merk.hol('lohn'));
    this.hilfeAn = d.merk.hol('zielhilfe') !== 'aus'; this.skala = new Skala(); this.genannt = new Set(); this.wende();
  }
  get name() { return this.id === 'custom' ? 'CUSTOM' : this.id === 'director' ? 'DIRECTOR' : TEXTE[this.id].name; }
  waehle(id) { this.id = gueltig(id); this.d.merk.setz('schwer', this.id); this.wende(); this._merke(); }
  setzeEigen(k, w) { this.eigen = liesEigen(JSON.stringify({ ...this.eigen, [k]: w })); this.d.merk.setz('schwerEigen', JSON.stringify(this.eigen)); if (this.id === 'custom') this.wende(); }
  setzeHilfe(an) { this.hilfeAn = an; this.d.merk.setz('zielhilfe', an ? 'an' : 'aus'); }
  wende(satz = bestimme(this.id, this.eigen, this.direktor)) {
    const { gefecht, held, spieler } = this.d; this.satz = satz;
    gefecht.schlacht.schwer = held.schwer = satz; KANTE.greif = GREIF * (satz.parkour > 1 ? 1 + (satz.parkour - 1) * 0.6 : 1);   // hard: less time at the edge, never a jump that cannot be made
    spieler.kanteZeit = 0.12 * satz.parkour ** 3;
    if (this.tabellen) this.tabellen();
  }
  // cooldowns and ultimate charge (CUSTOM): called after every reset of the tables
  skaliere() {
    const T = this.d.T, a = this.satz ? this.satz.abkling : 1, u = this.satz ? this.satz.ulti : 1; this.skala.zurueck();
    for (const t of Object.values(T)) this.skala.alle(t, ['abklingen'], a);
    this.skala.setze(T.FUNKE.rutschen, 'laden', a); this.skala.setze(T.FUNKE.ueberhitzen, 'jeSchuss', u); this.skala.setze(T.ORI, 'ladung', 1 / u); this.skala.setze(T.DOODLE, 'ladung', 1 / u); this.skala.setze(T.DOODLE, 'stetig', u); this.skala.setze(T.BUTTON.ulti, 'ladung', 1 / u); this.skala.setze(T.BALLAST.rad, 'strecke', 1 / u); this.skala.setze(T.BALLAST.rad, 'abgefangen', 1 / u);
  }
  get hilfe() { return this.hilfeAn ? this.satz.hilfe : 0; }
  // --- a run
  beginne(stand) { const L = this.d.lauf; this.genannt = new Set(); this.wende(); L.stufe = this.id; L.verbraucht = stand && Number.isFinite(stand.tode) ? stand.tode : 0; const alt = stand && stand.stufe && gueltig(stand.stufe); if (alt && this._rang(alt) < this._rang(this.id)) L.stufe = alt; }
  _rang(id) { const i = REIHE.indexOf(id); return i < 0 ? 0 : i; }
  // changed in the middle of a mission: the easiest level played is the one that counts
  _merke() { const L = this.d.lauf; if (L.art !== 'menue' && L.stufe && this._rang(this.id) < this._rang(L.stufe)) L.stufe = this.id; }
  // fallen: 'weiter' (back at the checkpoint), 'vorn' (no revivals left: the mission from the start), 'aus' (Permadeath)
  gefallen() { const L = this.d.lauf, n = this.satz.leben; L.verbraucht = (L.verbraucht || 0) + 1; if (L.verbraucht <= n) return 'weiter'; if (this.satz.permadeath) return 'aus'; L.verbraucht = 0; return 'vorn'; }
  get rest() { return this.satz.leben === Infinity ? null : Math.max(0, this.satz.leben - (this.d.lauf.verbraucht || 0)); }
  fuerListe(f) { return f * this.satz.anzahl; }
  fracht(L) {   // ships outside the campaign: more or fewer of the same
    const f = this.satz.anzahl; if (f === 1 || !L.length || this.d.lauf.kampagne || ['koloss', 'goliath'].includes(L[0])) return L;
    const n = mehr(L.length, f); return Array.from({ length: n }, (_, i) => L[i % L.length]);
  }
  // GODSLAYER sends mixed squads, STORY spares you the snipers. Same number of enemies, other kinds
  besetze(L) {
    const S = this.satz; if (S.geist === 0) return L.map((a) => (a === 'marksman' ? 'trooper' : a)); if (S.geist < 4) return L;
    const T = L.filter((a) => a === 'trooper').length, neu = T >= 8 ? ['engineer', 'hound', 'marksman'] : T >= 6 ? ['engineer', 'hound'] : T >= 4 ? ['hound'] : [], q = L.slice();
    for (const a of neu) if (!L.includes(a)) q[q.lastIndexOf('trooper')] = a;
    return q;
  }
  // an elite with a trait: the first of each kind is named once per run
  nenne(gegner) { for (const g of gegner) if (g.merkmal && g.sieht && g.leben > 0 && !this.genannt.has(g.merkmal)) { this.genannt.add(g.merkmal); return MERKMALE[g.merkmal]; } return null; }
  schritt(dt, feinde) {
    const { held, blaster, lauf, merk } = this.d;
    if (this.satz.munition) { blaster.magazin = blaster.groesse; if (this.voll) this.voll(); }
    if (this.id !== 'director' || lauf.pause) return;
    const s = this.direktor.schritt(dt, { leben: held.leben / held.max, feinde, tot: held.tot }); if (!s) return;
    this.wende(s); merk.setz('schwerDirektor', String(this.direktor.t));
  }
  // --- rewards. Returns the names of what is new
  geschafft(was) { const r = belohne(this.lohn, this.d.lauf.stufe || this.id, was); this.lohn = r.stand; this.d.merk.setz('lohn', JSON.stringify(this.lohn)); return r.neu.map((id) => LOHN[id]); }
  // the look that is worn: 'lack', 'narben', 'gold', 'kollaps' or null
  get look() { const id = this.d.merk.hol('look'), s = Object.keys(LOHN).find((k) => LOHN[k].id === id); return s && s !== 'story' && s !== 'recruit' && this.hat(s) ? id : null; }
  setzeLook(id) { this.d.merk.setz('look', this.look === id ? '' : id); return this.look; }
  // one cover per finished story, with the art of the hardest level it was finished on
  covers() { return (this.lohn.story || []).map((was) => ({ was, stufe: REIHE.slice().reverse().find((s) => (this.lohn[s] || []).includes(was)) || ((this.lohn.legend || []).includes(was) ? 'hero' : 'story') })); }
  hat(stufe) { return !!(this.lohn[stufe] && this.lohn[stufe].length); }
}
export { STUFEN, NORMAL };
