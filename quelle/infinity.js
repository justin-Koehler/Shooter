// Infinity, the rules of a run (Report.md, chapter 7; Justin's gameplay design of 30 Dec, chapters 9 to 17). Pure rules, no picture;
// infinityspiel.js wires it to the fight.
//   One level = one room. After a fight every player picks one of three cards, then the portals open: 2 or 3 ways to the next
//   level, each with a colour and a short preview. Every 5th level is a mini boss, every 10th a dimension boss: legendary
//   cards, then the decision to extract (points bonus, run over) or to go deeper.
//   Quiet rooms (healing, trader, sacrifice, treasure) count as a level but give no card: that is their price.
//   Same seed and same decisions → same ways, rooms and offers. Every choice and every reward counts exactly once.
import { zufall } from './zufall.js';
import { platzWelle, NEU } from './platzwellen.js';
import { angebot, karte, opfer, rechne, KARTEN, OPFER } from './infinity_karten.js';

export const SEED_MAX = 1000000;
// one number out of several (seed, level, player …): neighbours give unrelated random numbers
export function mische(...z) {
  let h = 2166136261;
  for (const x of z) { h = Math.imul(h ^ (x >>> 0), 16777619); h = Math.imul(h ^ (h >>> 13), 1540483477); h ^= h >>> 15; }
  return h >>> 0;
}
// a seed from the address bar or a fresh one; always 0 … SEED_MAX - 1
export const leseSeed = (text, sonst) => (/^\d{1,9}$/.test(text || '') ? parseInt(text, 10) % SEED_MAX : sonst % SEED_MAX);

// The fights: six room types (extermination, survival, defense, bounty, king of the hill, extraction) and the two bosses.
export const AUFGABEN = {
  sturm: { name: 'Extermination', text: 'Take down every robot' },
  ueberleben: { name: 'Survival', text: 'Stay alive until the rift closes' },
  verteidigen: { name: 'Defense', text: 'Protect the generator until it is charged' },
  kopfgeld: { basis: 'elite', name: 'Bounty', text: 'Hunt down the marked Breaker' },
  halten: { name: 'King of the hill', text: 'Hold the zone – it moves twice' },
  bergung: { name: 'Extraction', text: 'Collect the Aether shards, then reach the exit' },
  miniboss: { basis: 'elite', name: 'Mini boss', text: 'The Iron Warden' },
  boss: { basis: 'koloss', name: 'Dimension boss', text: 'Beat it and you may leave with your points' },
  // anomalies
  falsch: { name: 'Dimension boss', text: 'The gates are opening' },
  echo: { name: 'Echo', text: 'Somebody was here before you. Take one of their cards' },
  // quiet rooms: no robots, no card
  heilung: { ruhig: true, name: 'Healing station', text: 'Step into the light' },
  haendler: { ruhig: true, name: 'The trader', text: 'He sells for Aether shards' },
  opfer: { ruhig: true, name: 'Sacrifice', text: 'Give something, get something' },
  schatz: { ruhig: true, name: 'Jackpot', text: '30 seconds – smash the crystals' },
};
export const RAEUME = ['sturm', 'ueberleben', 'verteidigen', 'kopfgeld', 'halten', 'bergung'];
// Extermination comes in four kinds (platzwellen.js themes)
const STURM = [{ ab: 1, basis: 'sturm' }, { ab: 2, basis: 'bake', name: 'Beacon', text: 'Destroy the beacon – it keeps calling ships' },
  { ab: 4, basis: 'landung', name: 'Drop-ship assault', text: 'Ships land all around you at once' }, { ab: 6, basis: 'schwarm', name: 'Swarm', text: 'Crawlers everywhere – keep moving' }];

// The portals (chapter 10). mindest: rarity the first card has at least, stuecke: factor for Aether shards
export const PORTALE = {
  blau: { farbe: 0x3f9bff, name: 'Fight', lohn: 'a card' },
  rot: { farbe: 0xff3b30, name: 'Elite', lohn: 'an epic card, double shards', mindest: 3, stuecke: 2 },
  orange: { farbe: 0xff9a2e, name: 'Against the clock', lohn: 'in time: a rare card and 30 shards' },
  violett: { farbe: 0xa45cff, name: 'Anomaly', lohn: 'nobody knows what waits', mindest: 2 },
  gruen: { farbe: 0x3ddc84, name: 'Healing', lohn: 'full health, no card' },
  gold: { farbe: 0xffc53d, name: 'Treasure', lohn: 'shards, no card' },
  weiss: { farbe: 0xf2f5ff, name: 'Trader', lohn: 'cards and repairs for shards' },
  schwarz: { farbe: 0x3a3350, name: 'Sacrifice', lohn: 'lose something, gain something' },
};
const RUHIG = { gruen: 'heilung', gold: 'schatz', weiss: 'haendler', schwarz: 'opfer' };
export const bossArt = (n) => (n % 10 === 0 ? 'boss' : n % 5 === 0 ? 'miniboss' : null);
const aus = (r, L) => L[Math.floor(r() * L.length)];

// the ways to level n. was: { letzte: last room, laut: fights in a row, falsch, echo: already met in this run }
export function wege(seed, n, was = {}) {
  if (bossArt(n) || n <= 1) return [];
  const r = zufall(mische(seed, 5, n)), da = new Set([was.letzte]);
  // never the same kind of room twice in a row, never two equal ones side by side
  const raum = (L = RAEUME) => { const F = L.filter((x) => !da.has(x) && (n > 2 || x !== 'kopfgeld')), a = aus(r, F.length ? F : L.filter((x) => !da.has(x))); da.add(a); return a; };
  const L = [{ farbe: 'blau', raum: raum() }];
  const schwer = [...(n >= 3 ? ['rot'] : []), 'orange', ...(n >= 3 ? ['violett'] : [])], zweit = aus(r, schwer);
  if (zweit === 'violett') {
    const frei = [...(was.falsch ? [] : ['falsch']), ...(was.echo ? [] : ['echo']), 'verdreht'], a = aus(r, frei);
    L.push(a === 'verdreht' ? { farbe: 'violett', raum: raum(['sturm', 'ueberleben', 'halten']), verdreht: true } : { farbe: 'violett', raum: a });
  } else L.push({ farbe: zweit, raum: zweit === 'orange' ? raum(['sturm', 'kopfgeld', 'bergung']) : raum() });
  // a quiet room: after two loud fights always, otherwise now and then, never two in a row
  const still = AUFGABEN[was.letzte] && AUFGABEN[was.letzte].ruhig;
  if (!still && (was.laut >= 2 || r() < 0.4)) {
    const f = r() < 0.18 ? 'gold' : aus(r, n >= 3 ? ['gruen', 'weiss', 'schwarz'] : ['gruen', 'weiss']);
    L.push({ farbe: f, raum: RUHIG[f] });
  }
  return L;
}
export const vorschau = (w) => ({ name: w.farbe === 'violett' ? '???' : AUFGABEN[w.raum].name, art: PORTALE[w.farbe].name, lohn: PORTALE[w.farbe].lohn });

// AEGIS squads instead of a ship full of Walkers and Scouts (aegis.js)
const TRUPPS = [{ ab: 2, wer: ['trooper', 'trooper'] }, { ab: 3, wer: ['hound', 'hound'] }, { ab: 4, wer: ['trooper', 'trooper', 'hound'] }, { ab: 6, wer: ['bulwark', 'trooper', 'trooper'] },
  { ab: 7, wer: ['drifter', 'drifter'] }, { ab: 8, wer: ['engineer', 'trooper', 'trooper'] }, { ab: 12, wer: ['bulwark', 'engineer', 'hound'] }];

// the bounty's target: tougher than a Breaker, weaker than the mini boss
export const KOPFGELD = { name: 'Marked Breaker', leben: 1.8, ruestung: 1.3, tempo: 1.15 };
export const SCHATZ_ZEIT = 30, SCHATZ_KRISTALLE = 26;
// weg: the portal taken (null: a plain fight)
export function ebene(seed, n, weg = null) {
  const r = zufall(mische(seed, 7, n)), art = bossArt(n) || (weg ? weg.raum : 'sturm'), A = AUFGABEN[art], farbe = bossArt(n) || !weg ? null : weg.farbe, Po = PORTALE[farbe] || {};
  const S = art === 'sturm' && n > 1 ? aus(r, STURM.filter((x) => n >= x.ab && !(farbe === 'orange' && x.basis === 'bake'))) : null;
  const w = platzWelle(n, (S && S.basis) || A.basis || 'sturm'), neu = NEU.find((v) => v.ab === n && !v.text.includes('Colossus')), rot = farbe === 'rot';
  let drops = w.drops;
  if (A.ruhig || art === 'falsch' || art === 'echo') drops = [];
  // every other ten: Goliath instead of the Colossus
  else if (art === 'boss' && n % 20 === 10) drops = [['goliath'], ...drops.filter((d) => d[0] !== 'koloss')];
  if (art !== 'boss' && art !== 'miniboss') drops = drops.map((d) => {
    const F = TRUPPS.filter((t) => n >= t.ab);
    return F.length && d[0] !== 'krabbler' && !d.includes('brecher') && r() < 0.5 ? aus(r, F).wer.slice() : d.slice();
  });
  const anzahl = drops.reduce((s, d) => s + d.length, 0), kampf = !A.ruhig;
  const verdreht = !!(weg && weg.verdreht && !bossArt(n));
  return {
    ...w, drops, anzahl, aufgabe: art, farbe, name: (S && S.name) || A.name, text: (S && S.text) || A.text, neuText: neu && kampf && drops.length ? 'NEW: ' + neu.text : '',
    // deeper means new combinations, only a little more life (chapter 17): capped at 2.4 times
    mods: [], punkte: 1, alle: { tempo: 1, ruestung: 1 }, leben: Math.min(2.4, 1 + 0.045 * (n - 1)) * (rot ? 1.15 : 1), schaden: Math.min(1.7, 0.55 + 0.035 * (n - 1)) * (rot ? 1.1 : 1),
    boss: !!bossArt(n), hauptboss: art === 'boss', ruhig: !!A.ruhig, verdreht, eliteWerte: art === 'kopfgeld' ? KOPFGELD : null,
    // robots with a mark (infinity_wunder.js): from level 6 on, more behind a red portal, all of them in a twisted room
    marken: !kampf || art === 'boss' ? 0 : verdreht ? 99 : Math.min(8, Math.max(0, Math.floor((n - 3) / 3))) + (rot ? 2 + Math.floor(n / 4) : 0), doppelt: n >= 16,
    halten: art === 'halten' ? 24 + Math.min(16, n) : 0,
    dauer: art === 'ueberleben' ? 40 + Math.min(30, 2 * n) : art === 'verteidigen' ? 38 + Math.min(27, 2 * n) : art === 'schatz' ? SCHATZ_ZEIT : 0,
    scherben: art === 'bergung' ? 5 + Math.min(5, Math.floor(n / 3)) : 0,
    frist: farbe === 'orange' ? 30 + Math.round(anzahl * 1.8) + (art === 'bergung' ? 25 : 0) : 0,
    mindest: art === 'boss' ? 4 : art === 'miniboss' ? 3 : art === 'falsch' ? 3 : Po.mindest || 0, stuecke: Po.stuecke || 1,
    // event: the power fails (from level 6, about every fourth fight, never with a boss)
    blackout: kampf && drops.length > 0 && n >= 6 && !bossArt(n) && zufall(mische(seed, 11, n))() < 0.25,
  };
}

// points for leaving alive: +10 % per beaten boss (mini bosses count), at most double
export const ausstiegBonus = (punkte, bosse) => Math.round(punkte * Math.min(1, 0.1 * bosse));

// --- the trader: what he has on level n. Prices in Aether shards
export const PREIS = [15, 25, 45, 70, 110, 150], LEBEN_MAX = 2;
export function haendler(seed, n, stufen) {
  const r = zufall(mische(seed, 13, n)), L = angebot(r, stufen, { n: 2, ebene: n + 4, mindest: 1, gesetz: n >= 8 ? 0.35 : 0 }).filter((k) => !k.vorrat).map((k) => ({ id: k.id, karte: k, preis: PREIS[k.rang] }));
  L.push({ id: 'h_heil', name: 'Repair', text: 'Full health now', preis: 20 });
  L.push(r() < 0.5 ? { id: 'h_leben', name: 'Second Wind', text: `One extra life, up to ${LEBEN_MAX}`, preis: 60 } : { id: 'h_wahl', name: 'Wider choice', text: 'Your next offer has four cards', preis: 30 });
  return L;
}
export const opferWahl = (seed, n, hat) => { const r = zufall(mische(seed, 17, n)), F = OPFER.filter((o) => !hat.includes(o.id)), L = []; while (L.length < 2 && F.length) L.push(F.splice(Math.floor(r() * F.length), 1)[0]); return L; };

// --- the echo: a run that failed before comes back with some of its cards
export const liesEcho = (text) => { try { const o = JSON.parse(text || 'null'); if (o && o.v === 1 && Array.isArray(o.karten)) { const k = [...new Set(o.karten)].filter((id) => KARTEN.some((x) => x.id === id)).slice(0, 5); if (k.length) return { ebene: Math.max(1, o.ebene | 0), karten: k }; } } catch (e) { /* broken: a stranger */ } return null; };
export const merkEcho = (ebene, genommen) => { const L = [...new Set(genommen)].filter((id) => KARTEN.some((x) => x.id === id)).sort((a, b) => karte(b).rang - karte(a).rang).slice(0, 5); return L.length ? { v: 1, ebene, karten: L } : null; };
// nobody fell here yet: a stranger with three cards
export const fremdesEcho = (seed, n) => ({ ebene: n, fremd: true, karten: angebot(zufall(mische(seed, 19, n)), {}, { n: 3, ebene: 8, mindest: 2 }).map((k) => k.id) });

export class InfinityRegeln {
  // spieler: ids of everybody in the run
  constructor(seed, spieler = ['ich']) {
    this.seed = seed; this.ebene = 0; this.phase = 'ruhe'; this.bosse = 0; this.grund = null; this.plan = null; this.weg = null;
    this.was = { letzte: null, laut: 0, falsch: false, echo: false }; this.wahlWege = [];
    this.spieler = new Map(spieler.map((id, nr) => [id, { id, nr, stufen: {}, genommen: [], opfer: [], scherben: 0, mehrWahl: 0, gewaehlt: 0, entschieden: 0, raus: false, belohnt: false }]));
  }
  aktive() { return [...this.spieler.values()].filter((p) => !p.raus); }
  // ruhe → aufgabe
  naechste() {
    if (this.phase !== 'ruhe') return null;
    this.phase = 'aufgabe';
    const p = this.plan = ebene(this.seed, ++this.ebene, this.weg), W = this.was;
    this.weg = null; W.letzte = p.aufgabe; W.laut = p.ruhig || p.aufgabe === 'falsch' ? 0 : W.laut + 1;
    if (p.aufgabe === 'falsch' || p.aufgabe === 'echo') W[p.aufgabe] = true;
    return p;
  }
  // aufgabe → auswahl, or straight to the portals after a quiet room. False when this level was already counted.
  //   o: { puenktlich: beat the clock, misslungen: the generator was lost, echo: [card ids] of the beaten echo }
  geschafft(o = {}) {
    if (this.phase !== 'aufgabe') return false;
    const p = this.plan; this.lohn = o;
    if (p.boss) this.bosse++;
    if (p.ruhig) this._wege(); else this.phase = 'auswahl';
    return true;
  }
  // → weg (portals open) or ruhe (a boss is next: there is only one way)
  _wege() { this.wahlWege = wege(this.seed, this.ebene + 1, this.was); this.phase = this.wahlWege.length ? 'weg' : 'ruhe'; }
  // a portal was taken. ebene: the level the answer belongs to
  nimmWeg(i, ebene = this.ebene) {
    if (this.phase !== 'weg' || ebene !== this.ebene || !this.wahlWege[i]) return null;
    this.phase = 'ruhe'; return this.weg = this.wahlWege[i];
  }
  // after a dimension boss: raus = extract. ebene: the level the answer belongs to (a late or repeated answer does nothing)
  entscheide(id, raus, ebene = this.ebene) {
    const p = this.spieler.get(id);
    if (this.phase !== 'ausstieg' || !p || p.raus || ebene !== this.ebene || p.entschieden === ebene) return false;
    p.entschieden = ebene; p.raus = !!raus;
    const da = this.aktive();
    if (!da.length) { this.phase = 'ende'; this.grund = 'ausstieg'; }
    else if (da.every((q) => q.entschieden === ebene)) this._wege();
    return true;
  }
  // true exactly once for a player who extracted
  belohne(id) { const p = this.spieler.get(id); if (!p || !p.raus || p.belohnt) return false; return p.belohnt = true; }
  angebot(id) {
    const p = this.spieler.get(id), pl = this.plan, o = this.lohn || {};
    if (this.phase !== 'auswahl' || !p || p.raus || p.gewaehlt === this.ebene) return [];
    const r = zufall(mische(this.seed, 3, this.ebene, p.nr)), n = 3 + (p.mehrWahl ? 1 : 0), E = { n, ebene: this.ebene };
    if (o.misslungen) return angebot(r, p.stufen, { n, ebene: 1 });
    if (o.echo) {   // their cards first, the usual ones fill up
      const L = o.echo.map(karte).filter((k) => k && (p.stufen[k.id] || 0) < k.max).slice(0, n);
      for (const k of angebot(r, p.stufen, { ...E, n: 3 * n })) if (L.length < n && !L.includes(k)) L.push(k);
      return L;
    }
    if (pl.hauptboss) return angebot(r, p.stufen, { ...E, mindest: 4, alle: true });
    return angebot(r, p.stufen, { ...E, mindest: Math.max(pl.mindest, o.puenktlich ? 2 : 0), gesetz: pl.verdreht ? 0.6 : 0 });
  }
  // takes a card out of the present offer, once per level; returns it or null. When everybody has chosen: → ausstieg or the portals
  waehle(id, kid, ebene = this.ebene) {
    if (ebene !== this.ebene || !this.angebot(id).some((k) => k.id === kid)) return null;
    const p = this.spieler.get(id), k = karte(kid);
    p.gewaehlt = this.ebene; p.mehrWahl = 0;
    this._gib(p, k);
    if (this.aktive().every((q) => q.gewaehlt === this.ebene)) { if (this.plan.hauptboss) this.phase = 'ausstieg'; else this._wege(); }
    return k;
  }
  _gib(p, k) { if (!k.vorrat) { p.stufen[k.id] = (p.stufen[k.id] || 0) + 1; p.genommen.push(k.id); } }
  // --- trader: the goods still there; kaufe returns the thing or null (gone, too dear, no trader here)
  ware(id) {
    const p = this.spieler.get(id);
    if (this.phase !== 'aufgabe' || this.plan.aufgabe !== 'haendler' || !p || p.raus) return [];
    if (p.standEbene !== this.ebene) { p.standEbene = this.ebene; p.stand = haendler(this.seed, this.ebene, p.stufen); }
    return p.stand;
  }
  kaufe(id, was) {
    const p = this.spieler.get(id), w = this.ware(id).find((x) => x.id === was);
    if (!w || p.scherben < w.preis) return null;
    p.scherben -= w.preis; p.stand = p.stand.filter((x) => x !== w);
    if (w.karte) this._gib(p, w.karte); else if (w.id === 'h_wahl') p.mehrWahl = 1;
    return w;
  }
  // --- sacrifice: two different ones, one may be taken
  opferWahl(id) { const p = this.spieler.get(id); return this.phase === 'aufgabe' && this.plan.aufgabe === 'opfer' && p && p.geopfert !== this.ebene ? opferWahl(this.seed, this.ebene, p.opfer) : []; }
  opfere(id, was) {
    if (!this.opferWahl(id).some((o) => o.id === was)) return null;
    const p = this.spieler.get(id); p.geopfert = this.ebene; p.opfer.push(was);
    return opfer(was);
  }
  hat(id, kid) { const p = this.spieler.get(id); return !!(p && p.stufen[kid]); }
  boni(id) { const p = this.spieler.get(id); return p ? rechne(p.stufen, p.opfer.map(opfer)) : rechne({}); }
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
