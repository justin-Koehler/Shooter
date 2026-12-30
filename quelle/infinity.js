// PANTHEON – FRACTURE (Infinity), the rules of a run (doku/infinity-fracture.md). Pure rules, no picture; infinityspiel.js wires it to the fight.
//   One level = one room. After a fight every player picks one of three cards, then the next level comes by itself: the seed
//   draws the room and its colour (no portals and no choice of the way: Justin, 2026-12-30). Level 4 trader or event, 5 mini boss, 10 dimension boss and a divine law, 15 elite
//   fight, 20 second boss, 30 the great final boss; after a dimension boss: extract (points bonus, run over) or go deeper.
//   Quiet rooms (rest, trader, events, treasure) count as a level but give no card offer: that is their price.
//   Same seed and same decisions → same ways, rooms and offers. Every choice and every reward counts exactly once.
import { zufall } from './zufall.js';
import { platzWelle } from './platzwellen.js';
import { angebot, gesetzWahl, karte, opfer, rechne, fusionen, kartenFuer, passt, KARTEN, OPFER, FUSIONEN, FLUECHE } from './infinity_karten.js';

export const SEED_MAX = 1000000;
// one number out of several (seed, level, player …): neighbours give unrelated random numbers
export function mische(...z) {
  let h = 2166136261;
  for (const x of z) { h = Math.imul(h ^ (x >>> 0), 16777619); h = Math.imul(h ^ (h >>> 13), 1540483477); h ^= h >>> 15; }
  return h >>> 0;
}
// a seed from the address bar or a fresh one; always 0 … SEED_MAX - 1
export const leseSeed = (text, sonst) => (/^\d{1,9}$/.test(text || '') ? parseInt(text, 10) % SEED_MAX : sonst % SEED_MAX);

// The rooms. ab: first level. ohneSchiff: the room brings its own robots
export const AUFGABEN = {
  sturm: { name: 'Extermination', text: 'Take down every robot' },
  ueberleben: { name: 'Survival', text: 'Stay alive until the rift closes' },
  jagd: { ab: 2, ohneSchiff: true, name: 'Hunt', text: 'Bring the runner down before it gets away' },
  verteidigen: { name: 'Defense', text: 'Protect the fracture core until it is stable' },
  flucht: { ab: 2, ohneSchiff: true, name: 'Escape', text: 'The dimension collapses – run from one safe spot to the next' },
  kopfgeld: { ab: 3, name: 'Bounty', text: 'Take out the three marked robots' },
  zug: { ab: 3, ohneSchiff: true, name: 'Train raid', text: 'Clear the elevated train while it moves' },
  bergung: { name: 'Salvage', text: 'Collect the unstable cores, then reach the exit' },
  duell: { ab: 4, ohneSchiff: true, name: 'Duel', text: 'One opponent. No help for either of you' },
  belagerung: { ab: 5, ohneSchiff: true, name: 'Siege', text: 'Break into the fort and destroy its generator' },
  parkour: { ab: 2, ohneSchiff: true, name: 'Parkour', text: 'Slide, jump and blast your way through the rings' },
  halten: { name: 'King of the hill', text: 'Hold the zone – it moves twice' },
  anomalie: { ab: 3, name: 'Anomaly', text: 'Something is wrong with this place' },
  miniboss: { basis: 'elite', name: 'Mini boss', text: 'The Scrap King' },
  elite: { name: 'Elite fight', text: 'The best AEGIS has – and the best card so far' },
  boss: { basis: 'koloss', name: 'Dimension boss', text: 'Beat it and a law of this world is yours' },
  // quiet rooms: no robots, no card offer
  rast: { ruhig: true, name: 'Rest stop', text: 'Breathe. The workshop has power' },
  haendler: { ruhig: true, name: 'The Collector', text: 'He exists in every dimension at once' },
  schatz: { ruhig: true, name: 'Jackpot', text: '30 seconds – smash the crystals' },
  // events
  opfer: { ruhig: true, event: true, name: 'The altar', text: 'Give something, get something' },
  falsch: { event: true, name: 'Dimension boss', text: 'The gates are opening' },
  funke2: { ruhig: true, event: true, name: 'The other Funke', text: 'He followed the order' },
  automat: { ruhig: true, event: true, name: 'The vending machine', text: 'It hums. It wants shards' },
  geschuetz: { ruhig: true, event: true, name: 'The lost turret', text: 'Broken, but still blinking' },
  grabstein: { ruhig: true, event: true, name: 'Your own grave', text: 'Somebody carved your name into it' },
  falschhaendler: { ruhig: true, event: true, name: 'The Collector', text: 'Everything must go' },
  ultimativ: { ruhig: true, event: true, name: 'The ultimate sacrifice', text: 'A legend for a memory' },
};
export const RAEUME = ['sturm', 'ueberleben', 'jagd', 'verteidigen', 'flucht', 'kopfgeld', 'zug', 'bergung', 'duell', 'belagerung', 'parkour', 'halten', 'anomalie'];
export const EREIGNISSE = Object.keys(AUFGABEN).filter((a) => AUFGABEN[a].event);
// Extermination comes in four kinds (platzwellen.js themes)
const STURM = [{ ab: 1, basis: 'sturm' }, { ab: 2, basis: 'bake', name: 'Beacon', text: 'Destroy the beacon – it keeps calling ships' },
  { ab: 4, basis: 'landung', name: 'Drop-ship assault', text: 'Ships land all around you at once' }, { ab: 6, basis: 'schwarm', name: 'Swarm', text: 'Crawlers everywhere – keep moving' }];

// The colours of a level. mindest: rarity the first card has at least, stuecke: factor for Aether shards
export const FARBEN = {
  blau: { farbe: 0x3f9bff, name: 'Fight', lohn: 'a card' },
  violett: { farbe: 0xa45cff, name: 'Elite', lohn: 'a rare card', mindest: 2 },
  rot: { farbe: 0xff3b30, name: 'Danger', lohn: 'an epic card, double shards', mindest: 3, stuecke: 2 },
  gold: { farbe: 0xffc53d, name: 'Treasure', lohn: 'shards, no card' },
  gruen: { farbe: 0x3ddc84, name: 'Rest', lohn: 'full health and a workshop' },
  weiss: { farbe: 0xf2f5ff, name: 'Unknown', lohn: 'nobody knows what waits' },
  orange: { farbe: 0xff9a2e, name: 'Trader', lohn: 'the Collector trades for shards' },
  schwarz: { farbe: 0x3a3350, name: 'Cursed', lohn: 'cursed cards, double shards', stuecke: 2 },
  prisma: { farbe: 0xff7ae0, name: 'Secret', lohn: 'a legendary card', mindest: 4 },
};
const RUHIG = { gruen: 'rast', gold: 'schatz', orange: 'haendler' };
// what stands at the end of every fifth level
export const bossArt = (n) => (n % 10 === 0 ? 'boss' : n % 10 === 5 ? (n % 20 === 15 ? 'elite' : 'miniboss') : null);
export const BOSSE = ['schaffner', 'architekt', 'echo'];
export const bossName = (n) => (n % 10 ? 'schrott' : BOSSE[(n / 10 - 1) % 3]);
const aus = (r, L) => L[Math.floor(r() * L.length)];

// what level n can be, one of them is drawn (naechsterRaum). was: { letzte: last room, vor: the one before, laut: fights in a row, ereignis: level of the last event, da: events of this run, grab: is there a grave, ohne: rooms this map can not hold }
export function wege(seed, n, was = {}) {
  if (bossArt(n) || n <= 1) return [];
  const r = zufall(mische(seed, 5, n)), da = new Set([was.letzte]), D = was.da || [];
  // never the same kind of room twice in a row, never two equal ones side by side
  const raum = () => { const F = RAEUME.filter((x) => !da.has(x) && n >= (AUFGABEN[x].ab || 1) && !(was.ohne && was.ohne.includes(x))), a = aus(r, F); da.add(a); return a; };
  const E = EREIGNISSE.filter((e) => !D.includes(e) && !(e === 'grabstein' && !was.grab) && !(n < 6 && (e === 'opfer' || e === 'ultimativ' || e === 'falsch')));
  const event = () => ({ farbe: 'weiss', raum: E.length ? aus(r, E) : 'opfer' });
  const L = [{ farbe: 'blau', raum: raum() }];
  if (n === 4) return [{ farbe: 'orange', raum: 'haendler' }, event()];
  if (n >= 6 && r() < 0.06) L.push({ farbe: 'prisma', raum: raum(), verdreht: true });
  else { const f = aus(r, n < 3 ? ['violett'] : n < 6 ? ['violett', 'rot'] : ['violett', 'violett', 'rot', 'rot', 'schwarz']); L.push({ farbe: f, raum: raum(), verdreht: f === 'schwarz' }); }
  // a quiet room: after two loud fights always, otherwise now and then, never two in a row. An event comes about every fifth level
  const still = AUFGABEN[was.letzte] && AUFGABEN[was.letzte].ruhig;
  if (!still && (was.laut >= 2 || r() < 0.4)) {
    if (n - (was.ereignis || 0) >= 4 && r() < 0.6) L.push(event());
    else { const f = r() < 0.2 ? 'gold' : aus(r, ['gruen', 'orange']); L.push({ farbe: f, raum: RUHIG[f] }); }
  }
  return L;
}
export const naechsterRaum = (seed, n, was) => { const L = wege(seed, n, was); return L.length ? aus(zufall(mische(seed, 13, n)), L) : null; };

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
export const KARTEN_AUS_GRAB = 1;   // a random card of the last build
export const SCHATZ_ZEIT = 30, SCHATZ_KRISTALLE = 26;
// weg: the way drawn (null: a plain fight)
export function ebene(seed, n, weg = null) {
  const r = zufall(mische(seed, 7, n)), art = bossArt(n) || (weg ? weg.raum : 'sturm'), A = AUFGABEN[art], farbe = bossArt(n) || !weg ? null : weg.farbe, Po = FARBEN[farbe] || {};
  const wer = art === 'boss' || art === 'miniboss' ? bossName(n) : null, zehner = Math.floor(n / 10);
  const S = art === 'sturm' && n > 1 ? aus(r, STURM.filter((x) => n >= x.ab)) : null;
  const w = platzWelle(n, (S && S.basis) || A.basis || 'sturm'), neu = NEUES.find((v) => v.ab === n), hart = { rot: 1.18, schwarz: 1.12, violett: 1.06, prisma: 1.15 }[farbe] || 1;
  let drops = w.drops;
  if (A.ruhig || A.ohneSchiff || art === 'falsch' || wer) drops = [];   // bosses, events and special rooms bring their own robots
  else if (art === 'elite') drops = ELITEN[zehner % ELITEN.length].map((d) => d.slice());
  else drops = drops.map((d) => {
    const F = TRUPPS.filter((t) => n >= t.ab);
    return F.length && d[0] !== 'krabbler' && !d.includes('brecher') && r() < 0.5 ? aus(r, F).wer.slice() : d.slice();
  });
  if (n > 10 && drops.length && RAEUME.includes(art)) for (let i = 0; i < Math.min(3, Math.floor(n / 9)); i++) drops.push(aus(r, TRUPPS.filter((t) => t.ab > 5)).wer.slice());   // deeper: longer fights, not tougher robots
  if (farbe === 'violett') drops.push([ELITE_WER[Math.min(ELITE_WER.length - 1, Math.floor(n / 4))]]);
  drops = neueGegner(drops, n, r);
  const anzahl = drops.reduce((s, d) => s + d.length, 0), kampf = !A.ruhig;
  const verdreht = !!(weg && weg.verdreht && !bossArt(n));
  return {
    ...w, drops, anzahl, aufgabe: art, farbe, name: (S && S.name) || A.name, text: (S && S.text) || A.text, wer, neuText: neu && kampf && drops.length ? 'NEW: ' + neu.text : '',
    // deeper means new combinations, only a little more life (chapter 17): capped at 2.4 times
    mods: [], je: {}, punkte: 1, alle: { tempo: 1, ruestung: 1 }, leben: Math.min(2.4, 1 + 0.045 * (n - 1)) * hart, schaden: Math.min(1.7, 0.55 + 0.042 * (n - 1)) * Math.sqrt(hart),
    boss: !!wer, hauptboss: art === 'boss', ruhig: !!A.ruhig, event: !!A.event, verdreht, finale: n === 30,
    // robots with a mark (infinity_wunder.js): from level 6 on, more on a red level, all of them in a twisted room
    marken: !kampf || wer ? 0 : verdreht ? 99 : Math.min(8, Math.max(0, Math.floor((n - 3) / 3))) + (farbe === 'rot' ? 2 + Math.floor(n / 4) : farbe === 'violett' ? 1 : 0), doppelt: n >= 16,
    halten: art === 'halten' ? 24 + Math.min(16, n) : 0,
    dauer: art === 'ueberleben' ? (n < 4 ? 60 : 90) : art === 'verteidigen' ? 38 + Math.min(27, 2 * n) : art === 'schatz' ? SCHATZ_ZEIT : 0,
    scherben: art === 'bergung' ? 5 + Math.min(5, Math.floor(n / 3)) : 0,
    mindest: art === 'elite' ? 4 : art === 'miniboss' || art === 'falsch' ? 3 : Po.mindest || 0, flueche: farbe === 'schwarz' ? 2 : 0, stuecke: Po.stuecke || 1,
    // event: the power fails (from level 6, about every fourth fight, never with a boss)
    blackout: kampf && drops.length > 0 && n >= 6 && !bossArt(n) && (farbe === 'schwarz' || zufall(mische(seed, 11, n))() < 0.18),
  };
}

// points for leaving alive: +10 % per beaten boss (mini bosses count), at most double
export const ausstiegBonus = (punkte, bosse) => Math.round(punkte * Math.min(1, 0.1 * bosse));

// --- the Collector: what he has on level n. Prices in Aether shards, by rarity; curses are lifted for a high price
export const PREIS = [15, 25, 45, 70, 110, 150, 0], LEBEN_MAX = 2, REINIGEN = 80, VERBESSERN = 40, WINK = 15, ARTEFAKT = 30, VERSCHMELZEN = 25;
export const wuerfelPreis = (n) => 10 + 10 * n;   // n: rerolls so far on this visit
export function haendler(seed, n, stufen, wurf = 0, held = 'funke') {
  const r = zufall(mische(seed, 13, n, wurf)), L = angebot(r, stufen, { held, n: 3, ebene: n + 4, mindest: 1 }).filter((k) => !k.vorrat).map((k) => ({ id: k.id, karte: k, preis: PREIS[k.rang] }));
  L.push({ id: 'h_heil', name: 'Repair', text: 'Full health now', preis: 20 });
  L.push(r() < 0.5 ? { id: 'h_leben', name: 'Second Wind', text: `One extra life, up to ${LEBEN_MAX}`, preis: 60 } : { id: 'h_wahl', name: 'Wider choice', text: 'Your next offer has four cards', preis: 30 });
  return L;
}
// suspiciously cheap … (event). The cards are real enough – every one of them brings a curse along
export function falscheWare(seed, n, stufen, held) { const r = zufall(mische(seed, 23, n)); return angebot(r, stufen, { held, n: 3, ebene: 30, mindest: 3, alle: true }).filter((k) => !k.vorrat).map((k) => ({ id: k.id, karte: k, preis: 5 })); }
// his words: he remembers the last run ({ ebene, karten })
export function sammlerSpruch(seed, n, letzter) {
  const r = zufall(mische(seed, 29, n));
  if (letzter && letzter.karten.length && r() < 0.75) { const k = karte(letzter.karten[0]); return aus(r, [`Ah, ${k.name} again? Worked beautifully last time. Until level ${letzter.ebene}.`, `Last time you carried ${k.name}. I kept what was left of it.`, `Level ${letzter.ebene}. I had bet on ${letzter.ebene + 2}. No hard feelings.`]); }
  return aus(r, ['Everything has a price between the worlds.', 'I sold this to you already. Or I will. Time is so untidy here.', 'Touch nothing with more than two arms, please.', 'You are my favourite customer. In this dimension.']);
}
export const opferWahl = (seed, n, hat, held) => { const r = zufall(mische(seed, 17, n)), F = OPFER.filter((o) => !hat.includes(o.id) && passt(o, held)), L = []; while (L.length < 2 && F.length) L.push(F.splice(Math.floor(r() * F.length), 1)[0]); return L; };

// --- the echo: a run that failed before comes back with some of its cards
export const liesEcho = (text) => { try { const o = JSON.parse(text || 'null'); if (o && o.v === 1 && Array.isArray(o.karten)) { const k = [...new Set(o.karten)].filter((id) => (karte(id) || {}).max && !karte(id).fluch && !karte(id).gesetz).slice(0, 5); if (k.length) return { ebene: Math.max(1, o.ebene | 0), karten: k }; } } catch (e) { /* broken: a stranger */ } return null; };
export const merkEcho = (ebene, genommen) => { const L = [...new Set(genommen)].filter((id) => (karte(id) || {}).max && !karte(id).fluch && !karte(id).gesetz).sort((a, b) => karte(b).rang - karte(a).rang).slice(0, 5); return L.length ? { v: 1, ebene, karten: L } : null; };
// discovered fusions, kept for good (the catalogue)
export const liesFunde = (text) => { try { const o = JSON.parse(text || '[]'); return Array.isArray(o) ? o.filter((id) => FUSIONEN.some((f) => f.id === id)) : []; } catch (e) { return []; } };

export class InfinityRegeln {
  // spieler: ids of everybody in the run
  constructor(seed, spieler = ['ich']) {
    this.held = 'funke'; this.seed = seed; this.ebene = 0; this.phase = 'ruhe'; this.bosse = 0; this.grund = null; this.plan = null; this.weg = null;
    this.was = { letzte: null, laut: 0, ereignis: 0, da: [], grab: false };
    this.spieler = new Map(spieler.map((id, nr) => [id, { id, nr, stufen: {}, genommen: [], opfer: [], plus: {}, gaben: [], leihe: null, zurueckIn: -1, reserviert: null, scherben: 0, mehrWahl: 0, gewaehlt: 0, entschieden: 0, raus: false, belohnt: false }]));
  }
  aktive() { return [...this.spieler.values()].filter((p) => !p.raus); }
  // ruhe → aufgabe
  naechste() {
    if (this.phase !== 'ruhe') return null;
    this.phase = 'aufgabe';
    const p = this.plan = ebene(this.seed, ++this.ebene, this.weg), W = this.was;
    this.weg = null; W.letzte = p.aufgabe; W.laut = p.ruhig || p.event ? 0 : W.laut + 1;
    if (p.event) { W.ereignis = this.ebene; W.da.push(p.aufgabe); }
    return p;
  }
  // aufgabe → auswahl, or straight on (ruhe) after a quiet room. False when this level was already counted.
  //   o: { misslungen: the task was lost – only a plain card }
  geschafft(o = {}) {
    if (this.phase !== 'aufgabe') return false;
    const p = this.plan; this.lohn = o;
    if (p.boss) { this.bosse++; for (const q of this.aktive()) this._tausche(q); }
    for (const q of this.aktive()) this._chaos(q);
    if (p.ruhig) this._weiter(); else this.phase = 'auswahl';
    return true;
  }
  // → ruhe: the next level is drawn
  _weiter() { this.weg = naechsterRaum(this.seed, this.ebene + 1, this.was); this.phase = 'ruhe'; }
  // after a dimension boss: raus = extract. ebene: the level the answer belongs to (a late or repeated answer does nothing)
  entscheide(id, raus, ebene = this.ebene) {
    const p = this.spieler.get(id);
    if (this.phase !== 'ausstieg' || !p || p.raus || ebene !== this.ebene || p.entschieden === ebene) return false;
    p.entschieden = ebene; p.raus = !!raus;
    const da = this.aktive();
    if (!da.length) { this.phase = 'ende'; this.grund = 'ausstieg'; }
    else if (da.every((q) => q.entschieden === ebene)) this._weiter();
    return true;
  }
  // true exactly once for a player who extracted
  belohne(id) { const p = this.spieler.get(id); if (!p || !p.raus || p.belohnt) return false; return p.belohnt = true; }
  angebot(id) {
    const p = this.spieler.get(id), pl = this.plan, o = this.lohn || {};
    if (this.phase !== 'auswahl' || !p || p.raus || p.gewaehlt === this.ebene) return [];
    const r = zufall(mische(this.seed, 3, this.ebene, p.nr)), n = 3 + (p.mehrWahl ? 1 : 0), E = { n, ebene: this.ebene }, st = this._eigene(p);
    if (o.misslungen) return angebot(r, st, { held: this.held, n, ebene: 1 });
    if (pl.hauptboss) return gesetzWahl(r, st, n, this.held);
    // a curse creeps into about every fifth offer from level 3 on
    return angebot(r, st, { held: this.held, ...E, mindest: pl.mindest, fluch: pl.flueche || (this.ebene >= 3 && !pl.boss && r() < 0.2 ? 1 : 0) });
  }
  // the levels without the card the Law of Chaos has lent
  _eigene(p) { if (!p.leihe) return p.stufen; const s = { ...p.stufen }; delete s[p.leihe]; return s; }
  // takes a card out of the present offer, once per level; returns it or null. When everybody has chosen: → ausstieg or on
  waehle(id, kid, ebene = this.ebene) {
    if (ebene !== this.ebene || !this.angebot(id).some((k) => k.id === kid)) return null;
    const p = this.spieler.get(id), k = karte(kid);
    p.gewaehlt = this.ebene; p.mehrWahl = 0;
    this._gib(p, k);
    if (this.aktive().every((q) => q.gewaehlt === this.ebene)) { if (this.plan.hauptboss) this.phase = 'ausstieg'; else this._weiter(); }
    return k;
  }
  _gib(p, k) {
    if (k.vorrat) return;
    if (p.leihe === k.id) p.leihe = null; else p.stufen[k.id] = (p.stufen[k.id] || 0) + 1;
    p.genommen.push(k.id);
    if (k.b.zufall) for (let i = 0; i < 2; i++) this._legende(p, i);
  }
  _nimmWeg(p, id) { if (!p.stufen[id]) return false; if (--p.stufen[id] <= 0) { delete p.stufen[id]; delete p.plus[id]; } p.gaben = p.gaben.filter((x) => x !== id || p.stufen[id]); return true; }
  // curse Unpredictable: legendary cards out of nowhere, one is swapped after every boss
  _legende(p, i = 0) {
    const L = kartenFuer(this.held).filter((k) => !k.einzig && k.rang === 4 && !p.stufen[k.id]); if (!L.length) return null;
    const k = L[Math.floor(zufall(mische(this.seed, 31, this.ebene, i))() * L.length)]; p.stufen[k.id] = 1; p.gaben.push(k.id); return k;
  }
  _tausche(p) { if (!p.stufen.f_zufall || !p.gaben.length) return; const alt = p.gaben[Math.floor(zufall(mische(this.seed, 37, this.ebene))() * p.gaben.length)], neu = this._legende(p, 9); if (neu) this._nimmWeg(p, alt); }
  // Law of Chaos: another card is lent after every level
  _chaos(p) {
    if (!p.stufen.g_chaos) return;
    if (p.leihe) { delete p.stufen[p.leihe]; p.leihe = null; }
    const L = kartenFuer(this.held).filter((k) => !k.einzig && !p.stufen[k.id] && k.rang >= 1 && k.rang <= 4), k = L[Math.floor(zufall(mische(this.seed, 41, this.ebene))() * L.length)];
    if (k) { p.stufen[k.id] = 1; p.leihe = k.id; }
  }
  fusionen(id) { const p = this.spieler.get(id); return p ? fusionen(p.stufen) : []; }
  // Law of Rebirth: once in every ten levels
  zurueck(id) { const p = this.spieler.get(id), z = Math.floor((this.ebene - 1) / 10); if (!p || !p.stufen.g_leben || p.zurueckIn === z) return false; p.zurueckIn = z; return true; }
  // --- the Collector: the goods still there; kaufe returns the thing or null (gone, too dear, no trader here)
  _amStand(p, raum = 'haendler') { return this.phase === 'aufgabe' && this.plan.aufgabe === raum && p && !p.raus; }
  ware(id) {
    const p = this.spieler.get(id), falsch = this._amStand(p, 'falschhaendler');
    if (!falsch && !this._amStand(p)) return [];
    if (p.standEbene !== this.ebene) {
      p.standEbene = this.ebene; p.wurf = 0; p.stand = falsch ? falscheWare(this.seed, this.ebene, p.stufen, this.held) : haendler(this.seed, this.ebene, p.stufen, 0, this.held);
      if (!falsch && p.reserviert && (p.stufen[p.reserviert] || 0) < karte(p.reserviert).max) { const k = karte(p.reserviert); p.stand = [{ id: k.id, karte: k, preis: PREIS[k.rang], fest: true }, ...p.stand.filter((x) => x.id !== k.id)]; p.reserviert = null; }
    }
    return p.stand;
  }
  _zahle(p, preis) { if (p.scherben < preis) return false; p.scherben -= preis; return true; }
  kaufe(id, was) {
    const p = this.spieler.get(id), w = this.ware(id).find((x) => x.id === was);
    if (!w || !this._zahle(p, w.preis)) return null;
    p.stand = p.stand.filter((x) => x !== w);
    if (w.karte) this._gib(p, w.karte); else if (w.id === 'h_wahl') p.mehrWahl = 1;
    if (this.plan.aufgabe === 'falschhaendler') { const F = FLUECHE.filter((f) => passt(f, this.held) && !p.stufen[f.id] && !f.b.zufall), f = F[Math.floor(zufall(mische(this.seed, 43, this.ebene, p.stand.length))() * F.length)]; if (f) { this._gib(p, f); return { ...w, fluch: f }; } }
    return w;
  }
  wuerfle(id) { const p = this.spieler.get(id); if (!this._amStand(p) || !this.ware(id) || !this._zahle(p, wuerfelPreis(p.wurf))) return false; p.stand = haendler(this.seed, this.ebene, p.stufen, ++p.wurf, this.held); return true; }
  // one card waits for the next visit, at the price of today
  reserviere(id, was) { const p = this.spieler.get(id), w = this.ware(id).find((x) => x.id === was && x.karte); if (!this._amStand(p) || !w) return false; p.reserviert = was; return true; }
  // what an owned card brings: half its price
  verkaeuflich(id) { const p = this.spieler.get(id); return p ? Object.keys(p.stufen).map(karte).filter((k) => !k.fluch && !k.gesetz && k.id !== p.leihe).map((k) => ({ karte: k, preis: Math.round(PREIS[k.rang] / 2) })) : []; }
  verkaufe(id, was) { const p = this.spieler.get(id), v = this._amStand(p) && this.verkaeuflich(id).find((x) => x.karte.id === was); if (!v) return null; this._nimmWeg(p, was); p.scherben += v.preis; return v; }
  // upgrade: a card becomes half as strong again, once. Only where that changes something
  verbesserbar(id) { const p = this.spieler.get(id); if (!p) return []; const a = JSON.stringify(this.boni(id)); return Object.keys(p.stufen).map(karte).filter((k) => !k.fluch && !k.gesetz && !p.plus[k.id] && k.id !== p.leihe && JSON.stringify(rechne(p.stufen, p.opfer.map(opfer), { ...p.plus, [k.id]: 1 })) !== a); }
  verbessere(id, was, umsonst = false) { const p = this.spieler.get(id); if (!(this._amStand(p) || (umsonst && this._amStand(p, 'rast'))) || !this.verbesserbar(id).some((k) => k.id === was) || !this._zahle(p, umsonst ? 0 : VERBESSERN)) return null; p.plus[was] = 1; return karte(was); }
  // two cards of one rarity become one of the next
  verschmelzbar(id) { const L = this.verkaeuflich(id).map((v) => v.karte).filter((k) => k.rang < 4), n = {}; for (const k of L) (n[k.rang] || (n[k.rang] = [])).push(k); return Object.values(n).filter((x) => x.length >= 2).map((x) => { x.sort((a, b) => a.name < b.name ? -1 : 1); return [x[0], x[1]]; }); }
  verschmelze(id, a, b) {
    const p = this.spieler.get(id), A = karte(a), B = karte(b);
    if (!this._amStand(p) || !A || !B || a === b || A.rang !== B.rang || !this.verkaeuflich(id).some((v) => v.karte === A) || !this.verkaeuflich(id).some((v) => v.karte === B)) return null;
    const L = kartenFuer(this.held).filter((k) => !k.einzig && k.rang === A.rang + 1 && (p.stufen[k.id] || 0) < k.max); if (!L.length || !this._zahle(p, VERSCHMELZEN)) return null;
    this._nimmWeg(p, a); this._nimmWeg(p, b); const k = L[Math.floor(zufall(mische(this.seed, 47, this.ebene, p.genommen.length))() * L.length)]; this._gib(p, k); return k;
  }
  flueche(id) { const p = this.spieler.get(id); return p ? FLUECHE.filter((f) => p.stufen[f.id]) : []; }
  reinige(id, was) { const p = this.spieler.get(id); if (!this._amStand(p) || !this.flueche(id).some((f) => f.id === was) || !this._zahle(p, REINIGEN)) return null; this._nimmWeg(p, was); return karte(was); }
  // an unknown artefact: shards, a life, a card – or a curse
  artefakt(id) {
    const p = this.spieler.get(id); if (!this._amStand(p) || p.artefakt === this.ebene || !this._zahle(p, ARTEFAKT)) return null;
    p.artefakt = this.ebene; const r = zufall(mische(this.seed, 53, this.ebene)), w = r();
    if (w < 0.3) { p.scherben += 75; return { art: 'scherben', n: 75 }; }
    if (w < 0.45) return { art: 'leben' };
    const F = FLUECHE.filter((f) => passt(f, this.held) && !p.stufen[f.id]), k = w < 0.85 || !F.length ? angebot(r, p.stufen, { held: this.held, n: 1, ebene: 30, mindest: 3 })[0] : F[Math.floor(r() * F.length)];
    this._gib(p, k); return { art: k.fluch ? 'fluch' : 'karte', karte: k };
  }
  // events: a card for free, or one card for another
  schenke(id, kid) { const p = this.spieler.get(id), k = karte(kid); if (this.phase !== 'aufgabe' || !this.plan.event || !p || !k || p.geschenk === this.ebene) return null; p.geschenk = this.ebene; this._gib(p, k); return k; }
  opfereKarte(id, kid) { const p = this.spieler.get(id); return this.phase === 'aufgabe' && this.plan.event && p ? this._nimmWeg(p, kid) : false; }
  // --- sacrifice: two different ones, one may be taken
  opferWahl(id) { const p = this.spieler.get(id); return this.phase === 'aufgabe' && this.plan.aufgabe === 'opfer' && p && p.geopfert !== this.ebene ? opferWahl(this.seed, this.ebene, p.opfer, this.held) : []; }
  opfere(id, was) {
    if (!this.opferWahl(id).some((o) => o.id === was)) return null;
    const p = this.spieler.get(id); p.geopfert = this.ebene; p.opfer.push(was);
    return opfer(was);
  }
  hat(id, kid) { const p = this.spieler.get(id); return !!(p && p.stufen[kid]); }
  boni(id) { const p = this.spieler.get(id); return p ? rechne(p.stufen, p.opfer.map(opfer), p.plus) : rechne({}); }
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
