// FRACTURE (Infinity): the run upgrades, curses, fusions and laws (doku/infinity-fracture.md). Pure rules, no picture.
// Justin, 30 Dec: Funke instead of Ricochet, Ballast and Patch wait – so all cards are for Funke or for everybody.
//   rang: rarity 0 common, 1 uncommon, 2 rare, 3 epic, 4 legendary, 5 divine, 6 cursed.
//   b: { value: amount per level }. Order of the maths, the same for every value: amounts of all levels are added up,
//   then the sum is limited to GRENZE. Values are read by the adapter (wendeKarten) or by infinityspiel.js; a card never
//   touches the permanent skill tree (fertigkeiten.js).
import { HELDENKARTEN } from './infinity_helden.js';
export const KARTEN = [
  // rifle
  { id: 'verschluss', rang: 0, gruppe: 'Rifle', name: 'Oiled Bolt', text: 'Reload 12% faster', max: 2, b: { laden: -0.12 } },
  { id: 'magazin', rang: 0, gruppe: 'Rifle', name: 'Big Magazine', text: '+6 rounds in the magazine', max: 2, b: { magazin: 6 } },
  { id: 'patronen', rang: 0, gruppe: 'Rifle', name: 'Hot Rounds', text: 'Rifle hits 12% harder', max: 3, b: { gewehr: 0.12 } },
  { id: 'takt', rang: 1, gruppe: 'Rifle', name: 'Rapid Cycle', text: 'Rifle fires 10% faster', max: 2, b: { feuerrate: 0.1 } },
  { id: 'rueckprall', rang: 1, gruppe: 'Rifle', name: 'Rebound', text: 'Bounced rounds keep a quarter more of their damage', max: 1, b: { prall: 0.25 } },
  { id: 'winkel', rang: 2, gruppe: 'Rifle', name: 'Second Angle', text: 'Rounds bounce one more time', max: 1, b: { winkel: 1 } },
  { id: 'trick', rang: 2, gruppe: 'Rifle', name: 'Trick Shot', text: 'Bounced hits fill the ember cells much faster', max: 1, b: { trick: 80 } },
  { id: 'scherben', rang: 3, gruppe: 'Rifle', name: 'Shatter Rounds', text: 'A bouncing round throws 2 shards at robots near the wall', max: 1, b: { scherben: 2 } },
  { id: 'gewitter', rang: 4, gruppe: 'Rifle', name: 'Bullet Storm', text: 'Precision hits throw 2 extra rounds at other robots', max: 1, b: { gewitter: 2 } },
  { id: 'unendlich', rang: 5, gruppe: 'Rifle', name: 'Infinite Angle', text: 'Rounds bounce 3 more times and lose less each time', max: 1, b: { winkel: 3, prall: 0.1 } },
  { id: 'flipper', rang: 4, gruppe: 'Rifle', name: 'Pinball', text: 'Every bounce makes a round 30% stronger instead of weaker', max: 1, b: { flipper: 0.3 } },
  { id: 'physik', rang: 2, gruppe: 'Rifle', name: 'Physics Lesson', text: 'Bounced rounds bend towards the next robot in sight', max: 1, b: { lenkt: 22 } },
  { id: 'patrone', rang: 2, gruppe: 'Rifle', name: 'One More Round', text: 'Precision hits put 2 rounds back into the magazine', max: 1, b: { rueck: 2 } },
  // heat
  { id: 'glutherz', rang: 4, gruppe: 'Heat', name: 'Burning Heart', text: 'Kills in White Heat keep it burning 0.6 s longer, up to 6 s', max: 1, b: { glutherz: 0.6 } },
  { id: 'glutkern', rang: 1, gruppe: 'Heat', name: 'Ember Core', text: 'Shots heat the rifle 20% faster', max: 2, b: { hitze: 0.2 } },
  { id: 'stichflamme', rang: 1, gruppe: 'Heat', name: 'Long Flame', text: 'White-heat flame: +2 m reach, 12% more damage', max: 2, b: { flammeWeit: 2, flamme: 0.12 } },
  { id: 'restglut', rang: 3, gruppe: 'Heat', name: 'Backdraft', text: 'Venting leaves 2 heat levels in the rifle', max: 1, b: { restglut: 2 } },
  { id: 'schmelzpunkt', rang: 3, gruppe: 'Heat', name: 'Melting Point', text: 'The rifle keeps its heat when you reload. At 100% it becomes a flamethrower for 3 s', max: 1, b: { schmelz: 3 } },
  { id: 'hoellenhund', rang: 3, gruppe: 'Heat', name: 'Hellhound', text: 'Burning robots explode when they fall and set the others on fire', max: 1, b: { hund: 1 } },
  { id: 'feuersturm', rang: 4, gruppe: 'Heat', name: 'Firestorm', text: 'In White Heat three burning axes circle around you', max: 1, b: { aexte: 3 } },
  // pressure tank
  { id: 'reserve', rang: 1, gruppe: 'Tank', name: 'Spare Tank', text: 'Carry one more pressure tank', max: 1, b: { reserve: 1 } },
  { id: 'splitter', rang: 3, gruppe: 'Tank', name: 'Double Pressure', text: 'A tank bursts into 3 smaller tanks that blow up, too', max: 1, b: { splitter: 3 } },
  { id: 'rakete', rang: 3, gruppe: 'Tank', name: 'Rocket Valve', text: 'A tank sent off with V hits twice as hard on its way', max: 1, b: { rakete: 1 } },
  // axe
  { id: 'schneide', rang: 0, gruppe: 'Axe', name: 'Sharp Edge', text: 'Axe hits 15% harder', max: 3, b: { axt: 0.15 } },
  { id: 'schwung', rang: 1, gruppe: 'Axe', name: 'Quick Swing', text: 'Light axe strikes 12% faster', max: 2, b: { axtTempo: 0.12 } },
  { id: 'kreis', rang: 1, gruppe: 'Axe', name: 'Wide Arc', text: 'The heavy sweep reaches 0.8 m further', max: 2, b: { axtWeit: 0.8 } },
  { id: 'ernte', rang: 2, gruppe: 'Axe', name: 'Harvest', text: 'Axe kills heal 12', max: 2, b: { ernte: 12 } },
  { id: 'walkuere', rang: 4, gruppe: 'Axe', name: 'Valkyrie', text: 'Hold V and let go: the axe flies, cuts through everybody and comes back', max: 1, b: { wurf: 1 } },
  // slide
  { id: 'feuerwehr', rang: 2, gruppe: 'Slide', name: 'Firefighter of the Month', text: 'Every slide leaves a wide trail of fire, even with a cold rifle', max: 1, b: { spurImmer: 1 } },
  { id: 'spur', rang: 2, gruppe: 'Slide', name: 'Fire Trail', text: 'The trail of a hot slide burns 2 s longer and 50% hotter', max: 1, b: { spur: 1 } },
  { id: 'moment', rang: 2, gruppe: 'Slide', name: 'Momentum', text: 'A hit in a slide brings the next slide 1 s closer, once per slide', max: 1, b: { moment: 1 } },
  { id: 'bewegung', rang: 3, gruppe: 'Slide', name: 'Kinetic Energy', text: 'After a slide the rifle fires 35% faster for 3 s', max: 1, b: { schwungTakt: 0.35 } },
  // everybody
  { id: 'panzer', rang: 0, gruppe: 'Hero', name: 'Plating', text: 'Take 10% less damage', max: 3, b: { schutz: -0.1 } },
  { id: 'leben', rang: 0, gruppe: 'Hero', name: 'Thick Coat', text: '+45 max health', max: 3, b: { leben: 45 } },
  { id: 'schritt', rang: 0, gruppe: 'Hero', name: 'Light Boots', text: 'Move 7% faster', max: 2, b: { tempo: 0.07 } },
  { id: 'blut', rang: 2, gruppe: 'Hero', name: 'Leech', text: 'Every kill heals 4', max: 2, b: { heilung: 4 } },
  { id: 'kette', rang: 0, gruppe: 'Hero', name: 'Chain', text: 'Combo lasts 1 s longer', max: 2, b: { kette: 1 } },
  { id: 'befehl', rang: 4, einzig: true, gruppe: 'Hero', name: 'The Order', text: 'Every 8th robot you beat rises again and fights for you', max: 1, b: { befehl: 1 } },   // only from the other Funke
  { id: 'beute', rang: 1, gruppe: 'Hero', name: 'Scavenger', text: 'Robots drop health and power-ups more often', max: 2, b: { beute: 1 } },
];
// Curses: a great advantage and a real price. One level each. The trader can lift one for a lot of shards.
export const FLUECHE = [
  { id: 'f_glas', name: 'Glass Cannon', text: '+100% damage', preis: 'Half of your max health', b: { wucht: 1, lebenF: -0.5 } },
  { id: 'f_adrenalin', name: 'Adrenaline', text: 'Double rate of fire', preis: 'Half a magazine', b: { rasend: 1, magazinF: -0.5 } },
  { id: 'f_blut', name: 'Blood Contract', text: 'Every kill heals 10', preis: 'Hearts, repairs and stations heal nothing', b: { heilung: 10, nurBlut: 1 } },
  { id: 'f_atem', name: 'Last Breath', text: 'Triple damage below 30% health', preis: 'You cannot heal above 50%', b: { atem: 2, heilBis: -0.5 } },
  { id: 'f_kamikaze', name: 'Kamikaze', text: 'Explosions hit 120% harder and reach 30% further', preis: 'Your own explosions hurt you', b: { knall: 1.2, knallWeit: 0.3 } },
  { id: 'f_gier', name: 'Greed', text: 'Twice the Aether shards', preis: 'More marked and elite robots', b: { gier: 1 } },
  { id: 'f_zufall', name: 'Unpredictable', text: 'Two legendary cards at once', preis: 'After every boss one of them is swapped', b: { zufall: 1 } },
].map((k) => ({ ...k, rang: 6, gruppe: 'Curse', fluch: true, max: 1 }));

// Fusions: two cards that become something new as soon as both are there. The first time is a discovery (kept in the catalogue).
// b works like a card's; what they do beyond that lives in infinityspiel.js. Ceilings: DECKEL in infinity_effekte.js.
export const FUSIONEN = [
  { id: 'x_labyrinth', aus: ['flipper', 'physik'], name: 'Marble Maze', text: 'Rounds jump on from robot to robot, up to 4 times, stronger every time', wink: 'A pinball that has learned physics …', b: { sprung: 4, winkel: 1 } },
  { id: 'x_sonne', aus: ['splitter', 'feuersturm'], name: 'Solar Explosion', text: 'Every tank leaves a sun of fire that hunts the robots', wink: 'Pressure, twice, in the middle of a storm of fire …', b: { sonne: 1 } },
  { id: 'x_bumerang', aus: ['walkuere', 'flipper'], name: 'Boomerang Axe', text: 'The thrown axe jumps between up to 6 robots, stronger every time', wink: 'An axe that thinks it is a pinball …', b: { bumerang: 1 } },
].map((k) => ({ ...k, rang: 5, gruppe: 'Fusion', fusion: true, max: 1 }));
export const fusionen = (stufen) => FUSIONEN.filter((f) => f.aus.every((id) => stufen[id] > 0));

// Divine laws: every one bends a rule of the world. One of three after every dimension boss, one level each, at most GESETZE_MAX in a run.
// What they do lives in infinity_wunder.js and infinityspiel.js.
export const GESETZE_MAX = 6;
export const GESETZE = [
  { id: 'g_zeit', name: 'Law of Time', text: 'Precision hits slow down every robot around the target' },
  { id: 'g_raum', name: 'Law of Space', text: 'Rounds that miss come back in through a rift and hit from behind' },
  { id: 'g_masse', name: 'Law of Mass', text: 'The faster you move, the harder you hit: up to +60%' },
  { id: 'g_resonanz', name: 'Law of Resonance', text: 'Every 10th hit on the same robot sets off a shockwave' },
  { id: 'g_feuer', name: 'Law of Fire', text: 'Every 10th hit starts a firestorm' },
  { id: 'g_leben', name: 'Law of Rebirth', text: 'Once in every ten levels you come back from death' },
  { id: 'g_spiegel', name: 'Law of the Mirror', text: 'A reflection of you repeats 40% of every hit a moment later' },
  { id: 'g_chaos', name: 'Law of Chaos', text: 'After every level another card is lent to you, up to legendary' },
  { id: 'g_leere', name: 'Law of the Void', text: 'Beaten robots leave a pull behind that drags the others in' },
  { id: 'g_ewig', name: 'Law of Eternity', text: 'Kills and precision hits keep White Heat burning, up to 12 s longer' },
].map((g) => ({ ...g, rang: 5, gruppe: 'Law', gesetz: true, max: 1, b: {} }));

// sacrifices (chapter 16): give something up for the rest of the run, get something else. b as with the cards
export const OPFER = [
  { id: 'o_leben', name: 'Blood', text: 'Lose 40% of your max health. Damage you deal heals you.', b: { lebenF: -0.4, raub: 0.03 } },
  { id: 'o_ulti', name: 'The great fire', text: 'White Heat is gone. The rifle never cools below 3 heat levels and hits 25% harder.', b: { ohneUlti: 1, glutMin: 3, gewehr: 0.25 } },
  { id: 'o_flasche', name: 'The tank', text: 'Pressure tanks take twice as long to refill. Rounds bounce one more time.', b: { flascheLang: 1, winkel: 1 } },
  { id: 'o_haut', name: 'The skin', text: 'Take 25% more damage. Move 15% faster.', b: { schutz: 0.25, tempo: 0.15 } },
  { id: 'o_heil', name: 'The doctor', text: 'You cannot heal above 70%. Everything hits 25% harder.', b: { heilBis: -0.3, wucht: 0.25 } },
  { id: 'o_panzer', name: 'The coat', text: 'Take 25% more damage. Move 15% faster, one more slide.', b: { schutz: 0.25, tempo: 0.15, ladung: 1 } },
];
export const opfer = (id) => OPFER.find((o) => o.id === id) || null;

// one-time supplies: fill an offer when fewer than three cards are left. Not upgrades, no level.
export const VORRAT = [
  { id: 'v_ration', gruppe: 'Supply', name: 'Field Rations', text: 'Full health now', vorrat: true },
  { id: 'v_punkte', gruppe: 'Supply', name: 'Salvage', text: 'Points now – more on deeper levels', vorrat: true },
  { id: 'v_leben', gruppe: 'Supply', name: 'Second Wind', text: 'One extra life, up to 2', vorrat: true },
];
// which cards, curses, laws and sacrifices make sense for a hero. Funke: everything; the others: the general ones and their own list
export const kartenFuer = (held = 'funke') => (held === 'funke' ? KARTEN : [...KARTEN.filter((k) => k.gruppe === 'Hero'), ...HELDENKARTEN.filter((k) => k.held === held)]);
const NUR_FUNKE = ['f_adrenalin', 'f_kamikaze', 'g_raum', 'g_ewig', 'o_ulti', 'o_flasche', 'o_panzer'], OHNE_FUNKE = ['o_haut', 'o_heil'];
export const passt = (k, held = 'funke') => (held === 'funke' ? !k.held && !OHNE_FUNKE.includes(k.id) : k.held ? k.held === held : k.gruppe === 'Hero' || (!KARTEN.includes(k) && !NUR_FUNKE.includes(k.id) && !(k.id === 'g_zeit' && held === 'ballast')));
const ALLE = new Map([...HELDENKARTEN, ...KARTEN, ...FLUECHE, ...FUSIONEN, ...GESETZE, ...VORRAT].map((k) => [k.id, k]));
export const karte = (id) => ALLE.get(id) || null;

// lower and upper limit of every value, whatever the cards add up to
export const GRENZE = {
  laden: [-0.5, 0], magazin: [0, 24], gewehr: [0, 1], feuerrate: [0, 0.5], rasend: [0, 1], magazinF: [-0.5, 0], prall: [0, 0.3], winkel: [0, 5],
  trick: [0, 120], scherben: [0, 3], gewitter: [0, 3], schwungTakt: [0, 0.55], flipper: [0, 0.45], lenkt: [0, 33], rueck: [0, 3], sprung: [0, 4],
  wucht: [0, 1], atem: [0, 2], knall: [0, 1.2], knallWeit: [0, 0.3], gier: [0, 1], zufall: [0, 1], nurBlut: [0, 1], heilBis: [-0.5, 0],
  hitze: [0, 1], flammeWeit: [0, 6], flamme: [0, 0.6], restglut: [0, 3], glutherz: [0, 0.9], glutMin: [0, 5], ohneUlti: [0, 1], schmelz: [0, 4.5], hund: [0, 1], aexte: [0, 3], sonne: [0, 1],
  reserve: [0, 1], splitter: [0, 5], rakete: [0, 1.5], flascheLang: [0, 1],
  axt: [0, 1], axtTempo: [0, 0.4], axtWeit: [0, 2.5], ernte: [0, 30], wurf: [0, 1], bumerang: [0, 1],
  spur: [0, 1.5], spurImmer: [0, 1], moment: [0, 1.5], ladung: [0, 1],
  schutz: [-0.5, 0.25], leben: [0, 200], lebenF: [-0.7, 0], raub: [0, 0.03], tempo: [0, 0.25], heilung: [0, 18], kette: [0, 3], beute: [0, 3], befehl: [0, 1],
};
const GANZ = ['magazin', 'winkel', 'scherben', 'gewitter', 'reserve', 'splitter', 'rueck', 'aexte', 'ladung'];   // whole numbers only
// stufen: { card id: level }, dazu: sacrifices taken → { every value: sum within its limit }
// plus: { card id: 1 } – upgraded by the Collector, half as strong again
export function rechne(stufen, dazu = [], plus = {}) {
  const B = {};
  for (const w of Object.keys(GRENZE)) B[w] = 0;
  for (const k of [...KARTEN, ...FLUECHE, ...fusionen(stufen)]) { const n = k.fusion ? 1 : Math.min(k.max, stufen[k.id] || 0); if (n > 0) for (const [w, x] of Object.entries(k.b)) B[w] += x * n * (plus[k.id] ? 1.5 : 1); }
  for (const o of dazu) for (const [w, x] of Object.entries(o.b)) B[w] += x;
  for (const w of GANZ) B[w] = Math.ceil(B[w] - 1e-9);
  for (const [w, [a, b]] of Object.entries(GRENZE)) B[w] = Math.max(a, Math.min(b, Math.round(B[w] * 1e6) / 1e6));
  return B;
}

export const RAENGE = [
  { name: 'Common', farbe: '#cfd6de' }, { name: 'Uncommon', farbe: '#5fd36a' }, { name: 'Rare', farbe: '#4da3ff' },
  { name: 'Epic', farbe: '#b56bff' }, { name: 'Legendary', farbe: '#ffc53d' }, { name: 'Divine', farbe: '#fff1b8' }, { name: 'Cursed', farbe: '#c4122f' },
];
// how often a rarity comes: at the start and from level 20 on
const HAEUFIG = [[52, 30, 13, 4, 1, 0], [18, 27, 28, 17, 8, 2]];
export const haeufig = (rang, ebene) => { const f = Math.max(0, Math.min(1, (ebene - 1) / 19)), [a, b] = HAEUFIG; return a[rang] + (b[rang] - a[rang]) * f; };

// different choices for one player. r: seeded random numbers. The rarity is drawn first, then a card of it; first from
// different groups, then whatever is left, then supplies.
//   o: { n: how many, ebene, mindest: the first card has at least this rarity, alle: all of them, fluch: how many curses at the end }
export function angebot(r, stufen, { held = 'funke', n = 3, ebene = 1, mindest = 0, alle = false, fluch = 0 } = {}) {
  const hat = (k) => stufen[k.id] || 0, frei = kartenFuer(held).filter((k) => hat(k) < k.max && !k.einzig), aus = [];
  const zieh = (L) => {
    let s = 0; const g = L.map((k) => haeufig(k.rang, ebene) + 0.01), je = {};
    for (const k of L) je[k.rang] = (je[k.rang] || 0) + 1;
    L.forEach((k, i) => { g[i] /= je[k.rang]; s += g[i]; });   // the rarity counts, not how many cards it has
    let x = r() * s; for (let i = 0; i < L.length; i++) if ((x -= g[i]) <= 0) return L[i];
    return L[L.length - 1];
  };
  const F = FLUECHE.filter((k) => !hat(k) && passt(k, held)), flueche = [];
  while (flueche.length < Math.min(fluch, n) && F.length) flueche.push(F.splice(Math.floor(r() * F.length), 1)[0]);
  while (aus.length < n - flueche.length) {
    const L = frei.filter((k) => !aus.includes(k)), min = alle || !aus.length ? mindest : 0;
    if (!L.length) break;
    const hoch = Math.max(...L.map((k) => k.rang)), gut = L.filter((k) => k.rang >= Math.min(min, hoch)), neu = gut.filter((k) => !aus.some((a) => a.gruppe === k.gruppe));
    // half of the missing halves of a fusion are found on purpose: nobody should need twenty runs for the first one
    const halb = gut.filter((k) => FUSIONEN.some((f) => f.aus.includes(k.id) && !hat(k) && f.aus.some((id) => id !== k.id && stufen[id])));
    aus.push(halb.length && !aus.some((a) => halb.includes(a)) && r() < 0.22 ? halb[Math.floor(r() * halb.length)] : zieh(neu.length ? neu : gut));
  }
  aus.push(...flueche);
  for (const k of VORRAT) if (aus.length < n) aus.push(k);
  return aus;
}

// the reward of a dimension boss: three laws this run does not have yet, then divine and legendary cards
export function gesetzWahl(r, stufen, n = 3, held = 'funke') {
  const L = GESETZE.filter((g) => !stufen[g.id] && passt(g, held)), aus = [];
  if (GESETZE.filter((g) => stufen[g.id]).length < GESETZE_MAX) while (aus.length < n && L.length) aus.push(L.splice(Math.floor(r() * L.length), 1)[0]);
  if (aus.length < n) aus.push(...angebot(r, stufen, { n: n - aus.length, ebene: 30, mindest: 4, alle: true, held }));
  return aus;
}

// Funke's numbers for this run. T: { FUNKE, AXT } already at their permanent values (fertigkeiten.js wende() puts them
// back first), blaster and spieler with their values from before the run in basis.
// Die Grundwerte von Funke und Axt, einmal beim Start gemerkt: die Funktion stellt sie vor jedem neuen Kartenstand wieder her.
export function grundwerte(...tabellen) {
  const alt = structuredClone(tabellen);
  const zurueck = (T, B) => { for (const k of Object.keys(B)) { if (B[k] && typeof B[k] === 'object') zurueck(T[k], B[k]); else T[k] = B[k]; } };
  return () => tabellen.forEach((T, i) => zurueck(T, alt[i]));
}
export const merkeBasis = ({ blaster: b, spieler: s }) => ({ blaster: { groesse: b.groesse, takt: b.takt, ladezeit: b.ladezeit }, spieler: { laufTempo: s.laufTempo, rennTempo: s.rennTempo } });
export function wendeKarten(B, { FUNKE: F, AXT: A, blaster, spieler }, basis) {
  const b = basis.blaster, s = basis.spieler;
  Object.assign(blaster, { groesse: Math.round((b.groesse + B.magazin) * (1 + B.magazinF)), takt: b.takt / ((1 + B.feuerrate) * (1 + B.rasend)), ladezeit: b.ladezeit * (1 + B.laden) });
  Object.assign(spieler, { laufTempo: s.laufTempo * (1 + B.tempo), rennTempo: s.rennTempo * (1 + B.tempo) });
  F.gewehr.schaden *= 1 + B.gewehr; F.gewehr.ladezeitHeiss *= 1 + B.laden; F.gewehr.prall.f *= 1 + B.prall; F.gewehr.prall.max += B.winkel;
  F.gewehr.prall.je += B.flipper; F.gewehr.prall.lenkt = B.lenkt; F.gewehr.prall.sprung = B.sprung;
  F.ueberhitzen.jeSchuss *= 1 + B.hitze; if (B.schmelz) { F.ueberhitzen.schmelz = B.schmelz; F.ueberhitzen.geladen = 10; }
  if (B.spurImmer) { const S = F.rutschen.spur; S.immer = 1; S.r = 1.5; S.dauer += 2; S.dps = 60; }
  F.weissglut.aexte = B.aexte; F.hieb.valkyrie = B.wurf;
  const K = F.flasche.knall; for (const i of [0, 1]) { K.schaden[i] *= 1 + B.knall; K.radius[i] *= 1 + B.knallWeit; }
  F.rutschen.spur.dauer += 2 * B.spur; F.rutschen.spur.dps *= 1 + 0.5 * B.spur;
  F.rutschen.ladungen += B.ladung;
  F.weissglut.reichweite += B.flammeWeit; F.weissglut.dps *= 1 + B.flamme;
  F.ablassen.rest += B.restglut;
  F.flasche.reserve += B.reserve; F.flasche.abklingen *= 1 + B.flascheLang; F.flasche.rakete.schaden *= 1 + B.rakete;
  A.leicht.schaden *= 1 + B.axt; A.schwer.schaden *= 1 + B.axt; A.schwer.radius += B.axtWeit;
  A.leicht.dauer /= 1 + B.axtTempo; A.leicht.treffer /= 1 + B.axtTempo;
}
