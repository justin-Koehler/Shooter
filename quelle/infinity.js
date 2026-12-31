// PANTHEON – FRACTURE (Infinity), the rules of a run (doku/infinity-fracture.md). Pure rules, no picture; infinityspiel.js wires it to the fight.
//   One level = one fight on the plaza, then the next one comes by itself. 5 mini boss, 10 dimension boss, 15 elite fight,
//   20 second boss, 30 the great final boss; after a dimension boss: extract (points bonus, run over) or go deeper.
//   No upgrade cards and no special rooms (Justin, 2026-12-30): what grows is the mix of robots, their marks and the bosses.
//   Same seed → same run.
import { zufall } from './zufall.js';
import { platzWelle } from './platzwellen.js';

export const SEED_MAX = 1000000;
// one number out of several (seed, level, player …): neighbours give unrelated random numbers
export function mische(...z) {
  let h = 2166136261;
  for (const x of z) { h = Math.imul(h ^ (x >>> 0), 16777619); h = Math.imul(h ^ (h >>> 13), 1540483477); h ^= h >>> 15; }
  return h >>> 0;
}
// a seed from the address bar or a fresh one; always 0 … SEED_MAX - 1
export const leseSeed = (text, sonst) => (/^\d{1,9}$/.test(text || '') ? parseInt(text, 10) % SEED_MAX : sonst % SEED_MAX);

// What a level asks for. basis: the theme of platzwellen.js
export const AUFGABEN = {
  sturm: { name: 'Extermination', text: 'Take down every robot' },
  ueberleben: { name: 'Survival', text: 'Stay alive until the rift closes' },
  verteidigen: { name: 'Defense', text: 'Protect the fracture core until it is stable' },
  halten: { name: 'King of the hill', text: 'Hold the zone – it moves twice' },
  bergung: { name: 'Salvage', text: 'Collect the unstable cores, then reach the exit' },
  miniboss: { basis: 'elite', name: 'Mini boss', text: 'The Scrap King' },
  elite: { name: 'Elite fight', text: 'The best AEGIS has' },
  boss: { basis: 'koloss', name: 'Dimension boss', text: 'Beat it, then leave or go deeper' },
};
export const AUFTRAEGE = ['sturm', 'ueberleben', 'verteidigen', 'halten', 'bergung'];
// Extermination comes in four kinds (platzwellen.js themes)
const STURM = [{ ab: 1, basis: 'sturm' }, { ab: 2, basis: 'bake', name: 'Beacon', text: 'Destroy the beacon – it keeps calling ships' },
  { ab: 4, basis: 'landung', name: 'Drop-ship assault', text: 'Ships land all around you at once' }, { ab: 6, basis: 'schwarm', name: 'Swarm', text: 'Crawlers everywhere – keep moving' }];

// what stands at the end of every fifth level
export const bossArt = (n) => (n % 10 === 0 ? 'boss' : n % 10 === 5 ? (n % 20 === 15 ? 'elite' : 'miniboss') : null);
export const BOSSE = ['schaffner', 'architekt', 'echo'];
export const bossName = (n) => (n % 10 ? 'schrott' : BOSSE[(n / 10 - 1) % 3]);
const aus = (r, L) => L[Math.floor(r() * L.length)];

// the task of level n: drawn from the seed, never the same twice in a row
export function naechsteAufgabe(seed, n, letzte = null) {
  if (bossArt(n)) return bossArt(n);
  if (n <= 1) return 'sturm';
  return aus(zufall(mische(seed, 13, n)), AUFTRAEGE.filter((a) => a !== letzte));
}

// AEGIS squads instead of a ship full of Walkers and Scouts (aegis.js)
const TRUPPS = [{ ab: 2, wer: ['trooper', 'trooper'] }, { ab: 3, wer: ['hound', 'hound'] }, { ab: 4, wer: ['trooper', 'trooper', 'hound'] }, { ab: 6, wer: ['bulwark', 'trooper', 'trooper'] },
  { ab: 7, wer: ['drifter', 'drifter'] }, { ab: 8, wer: ['engineer', 'trooper', 'trooper'] }, { ab: 12, wer: ['bulwark', 'engineer', 'hound'] }];

// Only the new enemies in here (Justin, 30 Dec, 15:43): the plaza's Walkers, Scouts, Breakers and Crawlers become AEGIS and Hollow. n: level
const NEUES = [{ ab: 2, text: 'Hounds hunt with the Troopers' }, { ab: 4, text: 'Bulwarks carry a shield – get behind them' }, { ab: 5, text: 'Drifters step out of rifts' }, { ab: 6, text: 'Crawlers – they climb walls' }, { ab: 8, text: 'Breachers charge in a straight line' }, { ab: 12, text: 'Screamers call for more' }];
function neueGegner(frachten, n, r) {
  let schreier = 0; const statt = {
    laeufer: () => { const x = r(); return n >= 9 && x < 0.08 ? 'marksman' : n >= 5 && x < 0.24 ? 'drifter' : n >= 2 && x < 0.42 ? 'hound' : 'trooper'; },
    spaeher: () => (n >= 12 && schreier < 2 && r() < 0.35 && ++schreier ? 'screamer' : n >= 5 && r() < 0.4 ? 'drifter' : 'hound'),
    brecher: () => (n < 8 ? 'bulwark' : n < 14 ? 'breacher' : aus(r, ['breacher', 'warden', 'splinter'])),
  };
  return frachten.flatMap((f) => {
    if (f[0] === 'krabbler') { const m = Math.max(2, Math.ceil(f.length / 3)), L = Array.from({ length: m }, (_, i) => (i % 3 ? 'splitter' : 'crawler')); return m > 4 ? [L.slice(0, Math.ceil(m / 2)), L.slice(Math.ceil(m / 2))] : [L]; }
    return [(n > 3 && f.length > 3 && f.every((a) => a === 'laeufer' || a === 'spaeher') ? f.slice(0, 3) : f).map((a) => (statt[a] ? statt[a]() : a))];
  });
}

// the elite of AEGIS: one more of them on a violet level, a whole squad on level 15
const ELITE_WER = ['bulwark', 'marksman', 'breacher', 'warden', 'commander'];
const ELITEN = [[['warden'], ['marksman', 'marksman'], ['breacher', 'trooper', 'trooper']], [['commander', 'bulwark', 'trooper', 'trooper'], ['warden'], ['marksman', 'breacher']], [['warden'], ['warden'], ['commander', 'breacher', 'marksman']]];
export function ebene(seed, n, art = naechsteAufgabe(seed, n)) {
  const r = zufall(mische(seed, 7, n)), A = AUFGABEN[art];
  const wer = art === 'boss' || art === 'miniboss' ? bossName(n) : null, zehner = Math.floor(n / 10);
  const S = art === 'sturm' && n > 1 ? aus(r, STURM.filter((x) => n >= x.ab)) : null;
  const w = platzWelle(n, (S && S.basis) || A.basis || 'sturm'), neu = NEUES.find((v) => v.ab === n);
  // now and then: one elite robot more, or a twisted level where every robot carries a mark
  const elite = !bossArt(n) && n >= 3 && r() < 0.25, verdreht = !bossArt(n) && n >= 7 && r() < 0.15;
  let drops = w.drops;
  if (wer) drops = [];   // a boss brings its own robots
  else if (art === 'elite') drops = ELITEN[zehner % ELITEN.length].map((d) => d.slice());
  else drops = drops.map((d) => {
    const F = TRUPPS.filter((t) => n >= t.ab);
    return F.length && d[0] !== 'krabbler' && !d.includes('brecher') && r() < 0.5 ? aus(r, F).wer.slice() : d.slice();
  });
  if (n > 10 && drops.length && AUFTRAEGE.includes(art)) for (let i = 0; i < Math.min(3, Math.floor(n / 9)); i++) drops.push(aus(r, TRUPPS.filter((t) => t.ab > 5)).wer.slice());   // deeper: longer fights, not tougher robots
  if (elite) drops.push([ELITE_WER[Math.min(ELITE_WER.length - 1, Math.floor(n / 4))]]);
  drops = neueGegner(drops, n, r);
  const anzahl = drops.reduce((s, d) => s + d.length, 0);
  return {
    ...w, drops, anzahl, aufgabe: art, name: (S && S.name) || A.name, text: (S && S.text) || A.text, wer, neuText: neu && drops.length ? 'NEW: ' + neu.text : '',
    // the hero does not grow during a run, so the robots only grow gently
    mods: [], je: {}, punkte: 1, alle: { tempo: 1, ruestung: 1 }, leben: Math.min(1.6, 1 + 0.022 * (n - 1)), schaden: Math.min(1.3, 0.55 + 0.027 * (n - 1)),
    boss: !!wer, hauptboss: art === 'boss', verdreht, finale: n === 30,
    // robots with a mark (infinity_wunder.js): from level 6 on, all of them on a twisted level
    marken: wer ? 0 : verdreht ? 99 : Math.min(8, Math.max(0, Math.floor((n - 3) / 3))), doppelt: n >= 16,
    halten: art === 'halten' ? 24 + Math.min(16, n) : 0,
    dauer: art === 'ueberleben' ? (n < 4 ? 60 : 90) : art === 'verteidigen' ? 38 + Math.min(27, 2 * n) : 0,
    scherben: art === 'bergung' ? 5 + Math.min(5, Math.floor(n / 3)) : 0,
    // event: the power fails (from level 6, about every sixth level, never with a boss)
    blackout: drops.length > 0 && n >= 6 && !bossArt(n) && zufall(mische(seed, 11, n))() < 0.18,
  };
}

// points for leaving alive: +10 % per beaten boss (mini bosses count), at most double
export const ausstiegBonus = (punkte, bosse) => Math.round(punkte * Math.min(1, 0.1 * bosse));

export class InfinityRegeln {
  // spieler: ids of everybody in the run
  constructor(seed, spieler = ['ich']) {
    this.seed = seed; this.ebene = 0; this.phase = 'ruhe'; this.bosse = 0; this.grund = null; this.plan = null; this.letzte = null;
    this.spieler = new Map(spieler.map((id, nr) => [id, { id, nr, entschieden: 0, raus: false, belohnt: false }]));
  }
  aktive() { return [...this.spieler.values()].filter((p) => !p.raus); }
  // ruhe → aufgabe
  naechste() {
    if (this.phase !== 'ruhe') return null;
    this.phase = 'aufgabe'; this.ebene++;
    const p = this.plan = ebene(this.seed, this.ebene, naechsteAufgabe(this.seed, this.ebene, this.letzte));
    this.letzte = p.aufgabe;
    return p;
  }
  // aufgabe → ausstieg (after a dimension boss) or ruhe. False when this level was already counted
  geschafft() {
    if (this.phase !== 'aufgabe') return false;
    if (this.plan.boss) this.bosse++;
    this.phase = this.plan.hauptboss ? 'ausstieg' : 'ruhe';
    return true;
  }
  // after a dimension boss: raus = extract. ebene: the level the answer belongs to (a late or repeated answer does nothing)
  entscheide(id, raus, ebene = this.ebene) {
    const p = this.spieler.get(id);
    if (this.phase !== 'ausstieg' || !p || p.raus || ebene !== this.ebene || p.entschieden === ebene) return false;
    p.entschieden = ebene; p.raus = !!raus;
    const da = this.aktive();
    if (!da.length) { this.phase = 'ende'; this.grund = 'ausstieg'; }
    else if (da.every((q) => q.entschieden === ebene)) this.phase = 'ruhe';
    return true;
  }
  // true exactly once for a player who extracted
  belohne(id) { const p = this.spieler.get(id); if (!p || !p.raus || p.belohnt) return false; return p.belohnt = true; }
  // the whole team is down
  verloren() { if (this.phase === 'ende') return false; this.phase = 'ende'; this.grund = 'gefallen'; return true; }
}

// records that outlive a run (own save entry, version 1); anything unreadable counts as empty
export const leer = () => ({ v: 1, ebene: 0, punkte: 0, bosse: 0, laeufe: 0, ausstiege: 0, schaden: 0, serie: 0, combo: 0, zeit30: 0 });
export function liesRekord(text) {
  const L = leer();
  try { const o = JSON.parse(text || 'null'); if (o && o.v === 1) for (const k of Object.keys(L)) if (Number.isFinite(o[k]) && o[k] >= 0) L[k] = o[k]; } catch (e) { /* broken entry: start fresh */ }
  return L;
}
export const neuerRekord = (R, { ebene, punkte, bosse, raus, schaden = 0, serie = 0, combo = 0, zeit30 = 0 }) => ({
  v: 1, ebene: Math.max(R.ebene, ebene), punkte: Math.max(R.punkte, punkte), bosse: Math.max(R.bosse, bosse), laeufe: R.laeufe + 1, ausstiege: R.ausstiege + (raus ? 1 : 0),
  schaden: Math.max(R.schaden, schaden), serie: Math.max(R.serie, serie), combo: Math.max(R.combo, combo), zeit30: Math.min(R.zeit30 || 1e9, zeit30 || 1e9) % 1e9,
});
