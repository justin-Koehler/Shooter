// Infinity, the rules of a run (Report.md, chapter 7). Pure rules, no picture; infinityspiel.js wires it to the fight.
//   One level = one task on the plaza. After it every player picks one of three cards. Every 5th level is a mini boss, every
//   10th a big one; after a boss everybody decides first: extract (points bonus, run over for them) or go deeper.
//   Same seed and same decisions → same tasks and same offers. Every choice and every reward counts exactly once.
import { zufall } from './zufall.js';
import { platzWelle, NEU } from './platzwellen.js';
import { angebot, karte, rechne } from './infinity_karten.js';

export const SEED_MAX = 1000000;
// one number out of several (seed, level, player …): neighbours give unrelated random numbers
export function mische(...z) {
  let h = 2166136261;
  for (const x of z) { h = Math.imul(h ^ (x >>> 0), 16777619); h = Math.imul(h ^ (h >>> 13), 1540483477); h ^= h >>> 15; }
  return h >>> 0;
}
// a seed from the address bar or a fresh one; always 0 … SEED_MAX - 1
export const leseSeed = (text, sonst) => (/^\d{1,9}$/.test(text || '') ? parseInt(text, 10) % SEED_MAX : sonst % SEED_MAX);

// tasks: base = the plaza theme (platzwellen.js) that brings the robots
export const AUFGABEN = {
  sturm: { basis: 'sturm', name: 'Clear out', text: 'Take down every robot' },
  bake: { basis: 'bake', name: 'Beacon', text: 'Destroy the beacon – it keeps calling ships' },
  halten: { basis: 'sturm', name: 'Hold the zone', text: 'Stay in the marked zone until the signal is through' },
  kopfgeld: { basis: 'elite', name: 'Bounty', text: 'Hunt down the marked Breaker' },
  landung: { basis: 'landung', name: 'Drop-ship assault', text: 'Ships land all around you at once' },
  schwarm: { basis: 'schwarm', name: 'Swarm', text: 'Crawlers everywhere – keep moving' },
  miniboss: { basis: 'elite', name: 'Mini boss', text: 'The Iron Warden. After it you may extract' },
  boss: { basis: 'koloss', name: 'Boss', text: 'A Colossus comes down. After it you may extract' },
};
export function aufgabe(seed, n) {
  if (n % 10 === 0) return 'boss';
  if (n % 5 === 0) return 'miniboss';
  // four levels between two bosses: four different tasks
  const block = Math.floor(n / 5), r = zufall(mische(seed, 7, block));
  const topf = block === 0 ? ['sturm', 'bake', 'halten', 'kopfgeld'] : ['sturm', 'bake', 'halten', 'kopfgeld', 'landung', 'schwarm'];
  for (let i = topf.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [topf[i], topf[j]] = [topf[j], topf[i]]; }
  // easy start: clear out first, the bounty not before level 3
  if (block === 0) { const rest = topf.filter((t) => t !== 'sturm' && t !== 'kopfgeld'); return ['sturm', rest[0], ...(topf.indexOf('kopfgeld') % 2 ? ['kopfgeld', rest[1]] : [rest[1], 'kopfgeld'])][n - 1]; }
  return topf[n % 5 - 1];
}
// the bounty's target: tougher than a Breaker, weaker than the mini boss
export const KOPFGELD = { name: 'Marked Breaker', leben: 1.8, ruestung: 1.3, tempo: 1.15 };
export function ebene(seed, n) {
  const art = aufgabe(seed, n), A = AUFGABEN[art], w = platzWelle(n, A.basis), neu = NEU.find((v) => v.ab === n);
  return {
    ...w, aufgabe: art, name: A.name, text: A.text, neuText: neu ? 'NEW: ' + neu.text : '', boss: art === 'boss' || art === 'miniboss',
    eliteWerte: art === 'kopfgeld' ? KOPFGELD : null,
    halten: art === 'halten' ? 25 + Math.min(20, n) : 0,
    // event: the power fails (from level 6, about every fourth level, never with a boss)
    blackout: n >= 6 && n % 5 !== 0 && zufall(mische(seed, 11, n))() < 0.25,
  };
}

// points for leaving alive: +10 % per beaten boss, at most double
export const ausstiegBonus = (punkte, bosse) => Math.round(punkte * Math.min(1, 0.1 * bosse));

export class InfinityRegeln {
  // spieler: ids of everybody in the run
  constructor(seed, spieler = ['ich']) {
    this.seed = seed; this.ebene = 0; this.phase = 'ruhe'; this.bosse = 0; this.grund = null; this.plan = null;
    this.spieler = new Map(spieler.map((id, nr) => [id, { id, nr, stufen: {}, genommen: [], gewaehlt: 0, entschieden: 0, raus: false, belohnt: false }]));
  }
  aktive() { return [...this.spieler.values()].filter((p) => !p.raus); }
  // ruhe → aufgabe
  naechste() {
    if (this.phase !== 'ruhe') return null;
    this.phase = 'aufgabe';
    return this.plan = ebene(this.seed, ++this.ebene);
  }
  // aufgabe → ausstieg (after a boss) or auswahl. False when this level was already counted.
  geschafft() {
    if (this.phase !== 'aufgabe') return false;
    if (this.plan.boss) this.bosse++;
    this.phase = this.plan.boss ? 'ausstieg' : 'auswahl';
    return true;
  }
  // after a boss: raus = extract. ebene: the level the answer belongs to (a late or repeated answer does nothing)
  entscheide(id, raus, ebene = this.ebene) {
    const p = this.spieler.get(id);
    if (this.phase !== 'ausstieg' || !p || p.raus || ebene !== this.ebene || p.entschieden === ebene) return false;
    p.entschieden = ebene; p.raus = !!raus;
    const da = this.aktive();
    if (!da.length) { this.phase = 'ende'; this.grund = 'ausstieg'; }
    else if (da.every((q) => q.entschieden === ebene)) this.phase = 'auswahl';
    return true;
  }
  // true exactly once for a player who extracted
  belohne(id) { const p = this.spieler.get(id); if (!p || !p.raus || p.belohnt) return false; return p.belohnt = true; }
  angebot(id) {
    const p = this.spieler.get(id);
    return this.phase === 'auswahl' && p && !p.raus && p.gewaehlt !== this.ebene ? angebot(zufall(mische(this.seed, 3, this.ebene, p.nr)), p.stufen) : [];
  }
  // takes a card out of the present offer, once per level; returns it or null. When everybody has chosen: → ruhe
  waehle(id, kid, ebene = this.ebene) {
    if (ebene !== this.ebene || !this.angebot(id).some((k) => k.id === kid)) return null;
    const p = this.spieler.get(id), k = karte(kid);
    p.gewaehlt = this.ebene;
    if (!k.vorrat) { p.stufen[kid] = (p.stufen[kid] || 0) + 1; p.genommen.push(kid); }
    if (this.aktive().every((q) => q.gewaehlt === this.ebene)) this.phase = 'ruhe';
    return k;
  }
  boni(id) { const p = this.spieler.get(id); return rechne(p ? p.stufen : {}); }
  // the whole team is down
  verloren() { if (this.phase === 'ende') return false; this.phase = 'ende'; this.grund = 'gefallen'; return true; }
}

// records that outlive a run (own save entry, version 1); anything unreadable counts as empty
export const leer = () => ({ v: 1, ebene: 0, punkte: 0, bosse: 0, laeufe: 0, ausstiege: 0 });
export function liesRekord(text) {
  const L = leer();
  try { const o = JSON.parse(text || 'null'); if (o && o.v === 1) for (const k of Object.keys(L)) if (Number.isFinite(o[k]) && o[k] >= 0) L[k] = o[k]; } catch (e) { /* broken entry: start fresh */ }
  return L;
}
export const neuerRekord = (R, { ebene, punkte, bosse, raus }) => ({
  v: 1, ebene: Math.max(R.ebene, ebene), punkte: Math.max(R.punkte, punkte), bosse: Math.max(R.bosse, bosse), laeufe: R.laeufe + 1, ausstiege: R.ausstiege + (raus ? 1 : 0),
});
