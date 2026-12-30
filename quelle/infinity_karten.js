// Infinity: the 30 run upgrades (Report.md, chapter 7). Pure rules, no picture.
// Justin, 30 Dec: Funke instead of Ricochet, Ballast and Patch wait – so all 30 cards are for Funke or for everybody.
//   b: { value: amount per level }. Order of the maths, the same for every value: amounts of all levels are added up,
//   then the sum is limited to GRENZE. Values are read by the adapter (wendeKarten) or by infinityspiel.js; a card never
//   touches the permanent skill tree (fertigkeiten.js).
export const KARTEN = [
  // rifle
  { id: 'verschluss', gruppe: 'Rifle', name: 'Oiled Bolt', text: 'Reload 12% faster', max: 2, b: { laden: -0.12 } },
  { id: 'magazin', gruppe: 'Rifle', name: 'Big Magazine', text: '+6 rounds in the magazine', max: 2, b: { magazin: 6 } },
  { id: 'patronen', gruppe: 'Rifle', name: 'Hot Rounds', text: 'Rifle hits 12% harder', max: 3, b: { gewehr: 0.12 } },
  { id: 'takt', gruppe: 'Rifle', name: 'Rapid Cycle', text: 'Rifle fires 10% faster', max: 2, b: { feuerrate: 0.1 } },
  { id: 'ruhig', gruppe: 'Rifle', name: 'Steady Hands', text: 'Rifle spreads 25% less', max: 2, b: { streuung: -0.25 } },
  { id: 'letzte', gruppe: 'Rifle', name: 'Last Rounds', text: 'The last 6 rounds of a magazine hit 40% harder', max: 1, b: { letzte: 0.4 } },
  { id: 'zelle', gruppe: 'Rifle', name: 'Precision Cell', text: '3 precision hits heat the rifle by 1 level, once per magazine', max: 1, b: { zelle: 1 } },
  { id: 'abpraller', gruppe: 'Rifle', name: 'Ricochet', text: 'Hits jump to 1 more robot within 7 m for 35% damage', max: 2, b: { abpraller: 1 } },
  // heat
  { id: 'glutkern', gruppe: 'Heat', name: 'Ember Core', text: 'Hits heat the rifle 20% faster', max: 2, b: { hitze: 0.2 } },
  { id: 'speicher', gruppe: 'Heat', name: 'Heat Keeper', text: 'The rifle starts to cool 1.5 s later', max: 2, b: { kuehlNach: 1.5 } },
  { id: 'dauerfeuer', gruppe: 'Heat', name: 'Long Burn', text: 'White heat holds 0.5 s longer without a hit', max: 2, b: { weissHalt: 0.5 } },
  { id: 'stichflamme', gruppe: 'Heat', name: 'Long Flame', text: 'White-heat flame: +2 m reach, 12% more damage', max: 2, b: { flammeWeit: 2, flamme: 0.12 } },
  { id: 'ventil', gruppe: 'Heat', name: 'Pressure Valve', text: 'Venting hits 25% harder', max: 2, b: { ablassen: 0.25 } },
  { id: 'restglut', gruppe: 'Heat', name: 'Backdraft', text: 'Venting leaves 2 heat levels in the rifle', max: 1, b: { restglut: 2 } },
  // pressure tank
  { id: 'reserve', gruppe: 'Tank', name: 'Spare Tank', text: 'Carry one more pressure tank', max: 1, b: { reserve: 1 } },
  { id: 'splitter', gruppe: 'Tank', name: 'Cluster Tank', text: 'A tank sets off 3 smaller blasts around it', max: 1, b: { splitter: 3 } },
  { id: 'kompressor', gruppe: 'Tank', name: 'Compressor', text: 'Tanks are ready 15% sooner', max: 2, b: { flascheZeit: -0.15 } },
  { id: 'ueberdruck', gruppe: 'Tank', name: 'Overpressure', text: 'Tank blast 15% wider', max: 2, b: { knallWeit: 0.15 } },
  { id: 'rakete', gruppe: 'Tank', name: 'Rocket Valve', text: 'A tank sent off with V hits twice as hard on its way', max: 1, b: { rakete: 1 } },
  // axe
  { id: 'schneide', gruppe: 'Axe', name: 'Sharp Edge', text: 'Axe hits 15% harder', max: 3, b: { axt: 0.15 } },
  { id: 'glutklinge', gruppe: 'Axe', name: 'Glowing Edge', text: 'The axe glows 6 s longer', max: 2, b: { axtGlut: 6 } },
  { id: 'schwung', gruppe: 'Axe', name: 'Quick Swing', text: 'Light axe strikes 12% faster', max: 2, b: { axtTempo: 0.12 } },
  { id: 'kreis', gruppe: 'Axe', name: 'Wide Arc', text: 'The heavy sweep reaches 0.8 m further', max: 2, b: { axtWeit: 0.8 } },
  { id: 'ernte', gruppe: 'Axe', name: 'Harvest', text: 'Axe kills heal 6', max: 2, b: { ernte: 6 } },
  // everybody
  { id: 'panzer', gruppe: 'Hero', name: 'Plating', text: 'Take 10% less damage', max: 3, b: { schutz: -0.1 } },
  { id: 'leben', gruppe: 'Hero', name: 'Thick Coat', text: '+20 max health', max: 3, b: { leben: 20 } },
  { id: 'schritt', gruppe: 'Hero', name: 'Light Boots', text: 'Move 7% faster', max: 2, b: { tempo: 0.07 } },
  { id: 'blut', gruppe: 'Hero', name: 'Leech', text: 'Every kill heals 2', max: 2, b: { heilung: 2 } },
  { id: 'kette', gruppe: 'Hero', name: 'Chain', text: 'Combo lasts 1 s longer', max: 2, b: { kette: 1 } },
  { id: 'beute', gruppe: 'Hero', name: 'Scavenger', text: 'Robots drop health and power-ups more often', max: 2, b: { beute: 1 } },
];
// one-time supplies: fill an offer when fewer than three cards are left. Not upgrades, no level.
export const VORRAT = [
  { id: 'v_ration', gruppe: 'Supply', name: 'Field Rations', text: 'Full health now', vorrat: true },
  { id: 'v_punkte', gruppe: 'Supply', name: 'Salvage', text: 'Points now – more on deeper levels', vorrat: true },
  { id: 'v_leben', gruppe: 'Supply', name: 'Second Wind', text: 'One extra life, up to 2', vorrat: true },
];
export const karte = (id) => KARTEN.find((k) => k.id === id) || VORRAT.find((k) => k.id === id) || null;

// lower and upper limit of every value, whatever the cards add up to
export const GRENZE = {
  laden: [-0.5, 0], magazin: [0, 24], gewehr: [0, 1], feuerrate: [0, 0.5], streuung: [-0.75, 0], letzte: [0, 1], zelle: [0, 1], abpraller: [0, 3],
  hitze: [0, 1], kuehlNach: [0, 5], weissHalt: [0, 2], flammeWeit: [0, 6], flamme: [0, 0.6], ablassen: [0, 1], restglut: [0, 2],
  reserve: [0, 1], splitter: [0, 3], flascheZeit: [-0.5, 0], knallWeit: [0, 0.5], rakete: [0, 1],
  axt: [0, 1], axtGlut: [0, 15], axtTempo: [0, 0.4], axtWeit: [0, 2.5], ernte: [0, 15],
  schutz: [-0.5, 0], leben: [0, 100], tempo: [0, 0.2], heilung: [0, 6], kette: [0, 3], beute: [0, 3],
};
// stufen: { card id: level } → { every value: sum within its limit }
export function rechne(stufen) {
  const B = {};
  for (const w of Object.keys(GRENZE)) B[w] = 0;
  for (const k of KARTEN) { const n = Math.min(k.max, stufen[k.id] || 0); if (n > 0) for (const [w, x] of Object.entries(k.b)) B[w] += x * n; }
  for (const [w, [a, b]] of Object.entries(GRENZE)) B[w] = Math.max(a, Math.min(b, Math.round(B[w] * 1e6) / 1e6));
  return B;
}

// three different choices for one player. r: seeded random numbers; first from three different groups, then whatever is left
export function angebot(r, stufen, n = 3) {
  const frei = KARTEN.filter((k) => (stufen[k.id] || 0) < k.max), aus = [];
  for (let i = frei.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [frei[i], frei[j]] = [frei[j], frei[i]]; }
  for (const k of frei) if (aus.length < n && !aus.some((a) => a.gruppe === k.gruppe)) aus.push(k);
  for (const k of [...frei, ...VORRAT]) if (aus.length < n && !aus.includes(k)) aus.push(k);
  return aus;
}

// Funke's numbers for this run. T: { FUNKE, AXT } already at their permanent values (fertigkeiten.js wende() puts them
// back first), blaster and spieler with their values from before the run in basis.
export const merkeBasis = ({ blaster: b, spieler: s }) => ({ blaster: { groesse: b.groesse, takt: b.takt, ladezeit: b.ladezeit, streuF: b.streuF }, spieler: { laufTempo: s.laufTempo, rennTempo: s.rennTempo } });
export function wendeKarten(B, { FUNKE: F, AXT: A, blaster, spieler }, basis) {
  const b = basis.blaster, s = basis.spieler;
  Object.assign(blaster, { groesse: b.groesse + B.magazin, takt: b.takt / (1 + B.feuerrate), ladezeit: b.ladezeit * (1 + B.laden), streuF: b.streuF * (1 + B.streuung) });
  Object.assign(spieler, { laufTempo: s.laufTempo * (1 + B.tempo), rennTempo: s.rennTempo * (1 + B.tempo) });
  F.gewehr.schaden *= 1 + B.gewehr;
  F.ueberhitzen.jeTreffer *= 1 + B.hitze; F.ueberhitzen.kuehlNach += B.kuehlNach;
  F.weissglut.halt += B.weissHalt; F.weissglut.reichweite += B.flammeWeit; F.weissglut.dps *= 1 + B.flamme;
  F.ablassen.basis *= 1 + B.ablassen; F.ablassen.jeStufe *= 1 + B.ablassen; F.ablassen.max *= 1 + B.ablassen; F.ablassen.rest += B.restglut;
  F.flasche.reserve += B.reserve; F.flasche.abklingen *= 1 + B.flascheZeit; F.flasche.rakete.schaden *= 1 + B.rakete;
  for (const i of [0, 1]) F.flasche.knall.radius[i] *= 1 + B.knallWeit;
  A.leicht.schaden *= 1 + B.axt; A.schwer.schaden *= 1 + B.axt; A.schwer.radius += B.axtWeit;
  A.leicht.dauer /= 1 + B.axtTempo; A.leicht.treffer /= 1 + B.axtTempo; A.glut.dauer += B.axtGlut;
}
