// Infinity: the 30 run upgrades (Report.md, chapter 7). Pure rules, no picture.
// Justin, 30 Dec: Funke instead of Ricochet, Ballast and Patch wait – so all 30 cards are for Funke or for everybody.
//   rang: rarity 0 common, 1 uncommon, 2 rare, 3 epic, 4 legendary, 5 divine (Justin's gameplay design, chapter 13).
//   b: { value: amount per level }. Order of the maths, the same for every value: amounts of all levels are added up,
//   then the sum is limited to GRENZE. Values are read by the adapter (wendeKarten) or by infinityspiel.js; a card never
//   touches the permanent skill tree (fertigkeiten.js).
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
  // heat
  { id: 'glutherz', rang: 4, gruppe: 'Heat', name: 'Burning Heart', text: 'Kills in White Heat keep it burning 0.6 s longer, up to 6 s', max: 1, b: { glutherz: 0.6 } },
  { id: 'glutkern', rang: 1, gruppe: 'Heat', name: 'Ember Core', text: 'Shots heat the rifle 20% faster', max: 2, b: { hitze: 0.2 } },
  { id: 'stichflamme', rang: 1, gruppe: 'Heat', name: 'Long Flame', text: 'White-heat flame: +2 m reach, 12% more damage', max: 2, b: { flammeWeit: 2, flamme: 0.12 } },
  { id: 'restglut', rang: 3, gruppe: 'Heat', name: 'Backdraft', text: 'Venting leaves 2 heat levels in the rifle', max: 1, b: { restglut: 2 } },
  // pressure tank
  { id: 'reserve', rang: 1, gruppe: 'Tank', name: 'Spare Tank', text: 'Carry one more pressure tank', max: 1, b: { reserve: 1 } },
  { id: 'splitter', rang: 3, gruppe: 'Tank', name: 'Cluster Tank', text: 'A tank sets off 3 smaller blasts around it', max: 1, b: { splitter: 3 } },
  { id: 'rakete', rang: 3, gruppe: 'Tank', name: 'Rocket Valve', text: 'A tank sent off with V hits twice as hard on its way', max: 1, b: { rakete: 1 } },
  // axe
  { id: 'schneide', rang: 0, gruppe: 'Axe', name: 'Sharp Edge', text: 'Axe hits 15% harder', max: 3, b: { axt: 0.15 } },
  { id: 'schwung', rang: 1, gruppe: 'Axe', name: 'Quick Swing', text: 'Light axe strikes 12% faster', max: 2, b: { axtTempo: 0.12 } },
  { id: 'kreis', rang: 1, gruppe: 'Axe', name: 'Wide Arc', text: 'The heavy sweep reaches 0.8 m further', max: 2, b: { axtWeit: 0.8 } },
  { id: 'ernte', rang: 2, gruppe: 'Axe', name: 'Harvest', text: 'Axe kills heal 12', max: 2, b: { ernte: 12 } },
  // slide
  { id: 'spur', rang: 2, gruppe: 'Slide', name: 'Fire Trail', text: 'The trail of a hot slide burns 2 s longer and 50% hotter', max: 1, b: { spur: 1 } },
  { id: 'moment', rang: 2, gruppe: 'Slide', name: 'Momentum', text: 'A hit in a slide brings the next slide 1 s closer, once per slide', max: 1, b: { moment: 1 } },
  { id: 'bewegung', rang: 3, gruppe: 'Slide', name: 'Kinetic Energy', text: 'After a slide the rifle fires 35% faster for 3 s', max: 1, b: { schwungTakt: 0.35 } },
  // everybody
  { id: 'panzer', rang: 0, gruppe: 'Hero', name: 'Plating', text: 'Take 10% less damage', max: 3, b: { schutz: -0.1 } },
  { id: 'leben', rang: 0, gruppe: 'Hero', name: 'Thick Coat', text: '+45 max health', max: 3, b: { leben: 45 } },
  { id: 'schritt', rang: 0, gruppe: 'Hero', name: 'Light Boots', text: 'Move 7% faster', max: 2, b: { tempo: 0.07 } },
  { id: 'blut', rang: 2, gruppe: 'Hero', name: 'Leech', text: 'Every kill heals 4', max: 2, b: { heilung: 4 } },
  { id: 'kette', rang: 0, gruppe: 'Hero', name: 'Chain', text: 'Combo lasts 1 s longer', max: 2, b: { kette: 1 } },
  { id: 'beute', rang: 1, gruppe: 'Hero', name: 'Scavenger', text: 'Robots drop health and power-ups more often', max: 2, b: { beute: 1 } },
];
// Divine laws (chapter 14): every one bends a rule of the world. One level each, at most GESETZE_MAX in a run.
// What they do lives in infinity_wunder.js. Offered after a dimension boss and in twisted rooms.
export const GESETZE_MAX = 3;
export const GESETZE = [
  { id: 'g_zeit', name: 'Law of Time', text: 'Every hit strikes again 0.6 s later with 35% of its damage' },
  { id: 'g_raum', name: 'Law of Space', text: 'Every 6th rifle hit also strikes a second robot, wherever it hides' },
  { id: 'g_schwere', name: 'Law of Gravity', text: 'Fallen robots pull the others in' },
  { id: 'g_evolution', name: 'Law of Evolution', text: 'The weapon you use most grows: up to 40% more damage' },
  { id: 'g_bewegung', name: 'Law of Motion', text: 'The faster you move, the harder you hit: up to 40%' },
  { id: 'g_kontrolle', name: 'Law of Control', text: 'Every 8th robot you beat rises again and fights for you' },
  { id: 'g_bau', name: 'Law of Making', text: 'Marked robots leave a turret behind that fights for you' },
  { id: 'g_ich', name: 'Law of Identity', text: 'A hit in a slide leaves a double of you that shoots, too' },
  { id: 'g_resonanz', name: 'Law of Resonance', text: 'Every 10th hit on the same robot sets off a shockwave' },
  { id: 'g_halt', name: 'Law of Stability', text: 'Robots you beat up close refill your armour' },
].map((g) => ({ ...g, rang: 5, gruppe: 'Law', gesetz: true, max: 1, b: {} }));

// sacrifices (chapter 16): give something up for the rest of the run, get something else. b as with the cards
export const OPFER = [
  { id: 'o_leben', name: 'Blood', text: 'Lose 40% of your max health. Damage you deal heals you.', b: { lebenF: -0.4, raub: 0.03 } },
  { id: 'o_ulti', name: 'The great fire', text: 'White Heat is gone. The rifle never cools below 3 heat levels and hits 25% harder.', b: { ohneUlti: 1, glutMin: 3, gewehr: 0.25 } },
  { id: 'o_flasche', name: 'The tank', text: 'Pressure tanks take twice as long to refill. Rounds bounce one more time.', b: { flascheLang: 1, winkel: 1 } },
  { id: 'o_panzer', name: 'The coat', text: 'Take 25% more damage. Move 15% faster, one more slide.', b: { schutz: 0.25, tempo: 0.15, ladung: 1 } },
];
export const opfer = (id) => OPFER.find((o) => o.id === id) || null;

// one-time supplies: fill an offer when fewer than three cards are left. Not upgrades, no level.
export const VORRAT = [
  { id: 'v_ration', gruppe: 'Supply', name: 'Field Rations', text: 'Full health now', vorrat: true },
  { id: 'v_punkte', gruppe: 'Supply', name: 'Salvage', text: 'Points now – more on deeper levels', vorrat: true },
  { id: 'v_leben', gruppe: 'Supply', name: 'Second Wind', text: 'One extra life, up to 2', vorrat: true },
];
export const karte = (id) => KARTEN.find((k) => k.id === id) || GESETZE.find((k) => k.id === id) || VORRAT.find((k) => k.id === id) || null;

// lower and upper limit of every value, whatever the cards add up to
export const GRENZE = {
  laden: [-0.5, 0], magazin: [0, 24], gewehr: [0, 1], feuerrate: [0, 0.5], prall: [0, 0.3], winkel: [0, 5],
  trick: [0, 80], scherben: [0, 2], gewitter: [0, 2], schwungTakt: [0, 0.35],
  hitze: [0, 1], flammeWeit: [0, 6], flamme: [0, 0.6], restglut: [0, 2], glutherz: [0, 0.6], glutMin: [0, 5], ohneUlti: [0, 1],
  reserve: [0, 1], splitter: [0, 3], rakete: [0, 1], flascheLang: [0, 1],
  axt: [0, 1], axtTempo: [0, 0.4], axtWeit: [0, 2.5], ernte: [0, 30],
  spur: [0, 1], moment: [0, 1], ladung: [0, 1],
  schutz: [-0.5, 0.25], leben: [0, 200], lebenF: [-0.4, 0], raub: [0, 0.03], tempo: [0, 0.25], heilung: [0, 12], kette: [0, 3], beute: [0, 3],
};
// stufen: { card id: level }, dazu: sacrifices taken → { every value: sum within its limit }
export function rechne(stufen, dazu = []) {
  const B = {};
  for (const w of Object.keys(GRENZE)) B[w] = 0;
  for (const k of KARTEN) { const n = Math.min(k.max, stufen[k.id] || 0); if (n > 0) for (const [w, x] of Object.entries(k.b)) B[w] += x * n; }
  for (const o of dazu) for (const [w, x] of Object.entries(o.b)) B[w] += x;
  for (const [w, [a, b]] of Object.entries(GRENZE)) B[w] = Math.max(a, Math.min(b, Math.round(B[w] * 1e6) / 1e6));
  return B;
}

export const RAENGE = [
  { name: 'Common', farbe: '#cfd6de' }, { name: 'Uncommon', farbe: '#5fd36a' }, { name: 'Rare', farbe: '#4da3ff' },
  { name: 'Epic', farbe: '#b56bff' }, { name: 'Legendary', farbe: '#ffc53d' }, { name: 'Divine', farbe: '#ff5a4a' },
];
// how often a rarity comes: at the start and from level 20 on
const HAEUFIG = [[52, 30, 13, 4, 1, 0], [18, 27, 28, 17, 8, 2]];
export const haeufig = (rang, ebene) => { const f = Math.max(0, Math.min(1, (ebene - 1) / 19)), [a, b] = HAEUFIG; return a[rang] + (b[rang] - a[rang]) * f; };

// different choices for one player. r: seeded random numbers. The rarity is drawn first, then a card of it; first from
// different groups, then whatever is left, then supplies.
//   o: { n: how many, ebene, mindest: the first card has at least this rarity, alle: all of them, gesetz: chance of a law as the last one }
export function angebot(r, stufen, { n = 3, ebene = 1, mindest = 0, alle = false, gesetz = 0 } = {}) {
  const hat = (k) => stufen[k.id] || 0, frei = KARTEN.filter((k) => hat(k) < k.max), aus = [];
  const gesetze = GESETZE.filter((k) => hat(k) < k.max && !aus.includes(k)), offen = GESETZE.filter(hat).length < GESETZE_MAX;
  const zieh = (L) => {
    let s = 0; const g = L.map((k) => haeufig(k.rang, ebene) + 0.01), je = {};
    for (const k of L) je[k.rang] = (je[k.rang] || 0) + 1;
    L.forEach((k, i) => { g[i] /= je[k.rang]; s += g[i]; });   // the rarity counts, not how many cards it has
    let x = r() * s; for (let i = 0; i < L.length; i++) if ((x -= g[i]) <= 0) return L[i];
    return L[L.length - 1];
  };
  const mitGesetz = offen && gesetze.length > 0 && r() < gesetz;
  const topf = alle && offen ? [...frei, ...gesetze] : frei;
  while (aus.length < n - (mitGesetz ? 1 : 0)) {
    const L = topf.filter((k) => !aus.includes(k)), min = alle || !aus.length ? mindest : 0;
    if (!L.length) break;
    const hoch = Math.max(...L.map((k) => k.rang)), gut = L.filter((k) => k.rang >= Math.min(min, hoch)), neu = gut.filter((k) => !aus.some((a) => a.gruppe === k.gruppe && !k.gesetz));
    aus.push(zieh(neu.length ? neu : gut));
  }
  if (mitGesetz) aus.push(gesetze[Math.floor(r() * gesetze.length)]);
  for (const k of VORRAT) if (aus.length < n) aus.push(k);
  return aus;
}

// Funke's numbers for this run. T: { FUNKE, AXT } already at their permanent values (fertigkeiten.js wende() puts them
// back first), blaster and spieler with their values from before the run in basis.
export const merkeBasis = ({ blaster: b, spieler: s }) => ({ blaster: { groesse: b.groesse, takt: b.takt, ladezeit: b.ladezeit }, spieler: { laufTempo: s.laufTempo, rennTempo: s.rennTempo } });
export function wendeKarten(B, { FUNKE: F, AXT: A, blaster, spieler }, basis) {
  const b = basis.blaster, s = basis.spieler;
  Object.assign(blaster, { groesse: b.groesse + B.magazin, takt: b.takt / (1 + B.feuerrate), ladezeit: b.ladezeit * (1 + B.laden) });
  Object.assign(spieler, { laufTempo: s.laufTempo * (1 + B.tempo), rennTempo: s.rennTempo * (1 + B.tempo) });
  F.gewehr.schaden *= 1 + B.gewehr; F.gewehr.ladezeitHeiss *= 1 + B.laden; F.gewehr.prall.f *= 1 + B.prall; F.gewehr.prall.max += B.winkel;
  F.ueberhitzen.jeSchuss *= 1 + B.hitze;
  F.rutschen.spur.dauer += 2 * B.spur; F.rutschen.spur.dps *= 1 + 0.5 * B.spur;
  F.rutschen.ladungen += B.ladung;
  F.weissglut.reichweite += B.flammeWeit; F.weissglut.dps *= 1 + B.flamme;
  F.ablassen.rest += B.restglut;
  F.flasche.reserve += B.reserve; F.flasche.abklingen *= 1 + B.flascheLang; F.flasche.rakete.schaden *= 1 + B.rakete;
  A.leicht.schaden *= 1 + B.axt; A.schwer.schaden *= 1 + B.axt; A.schwer.radius += B.axtWeit;
  A.leicht.dauer /= 1 + B.axtTempo; A.leicht.treffer /= 1 + B.axtTempo;
}
