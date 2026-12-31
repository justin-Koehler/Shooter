// All AEGIS and Hollow kinds for menus and tools (developer mode F10, tests). Putting them up: gefecht.stelleAuf(…).
export const GEGNER_LISTE = [
  ['trooper', 'Trooper', 'AEGIS'], ['bulwark', 'Bulwark', 'AEGIS'], ['hound', 'Hound', 'AEGIS'], ['engineer', 'Engineer', 'AEGIS'],
  ['marksman', 'Marksman', 'AEGIS elite'], ['breacher', 'Breacher', 'AEGIS elite'], ['commander', 'Commander', 'AEGIS elite'], ['warden', 'Warden', 'AEGIS elite'],
  ['drifter', 'Drifter', 'Hollow'], ['crawler', 'Crawler', 'Hollow'], ['splinter', 'Splinter', 'Hollow'], ['screamer', 'Screamer', 'Hollow'],
  ['goliath', 'Goliath', 'Boss'],
].map(([art, name, familie]) => ({ art, name, familie }));
// what the player calls them, for the end of a run
export const GEGNER_NAMEN = { ...Object.fromEntries(GEGNER_LISTE.map((g) => [g.art, g.name])), spaeher: 'Scout drone', jagddrohne: 'Pursuit drone', laeufer: 'Legionnaire', brecher: 'Breaker', krabbler: 'Skitter', koloss: 'Colossus', schildtraeger: 'Shield bearer', scharfschuetze: 'Sniper', reparateur: 'Mechanic', rufer: 'Caller', anfuehrer: 'Captain' };
export const GEGNER_GRUPPEN = {
  'Patrol': ['trooper', 'trooper', 'trooper'], 'Shield line': ['bulwark', 'bulwark', 'trooper', 'trooper', 'engineer'], 'Hunt': ['hound', 'hound', 'hound'],
  'Command squad': ['commander', 'trooper', 'trooper', 'bulwark', 'hound', 'marksman'], 'Breach': ['breacher', 'warden', 'trooper'],
  'Hollow swarm': ['crawler', 'crawler', 'crawler', 'crawler', 'screamer'], 'Hollow breach': ['drifter', 'drifter', 'splinter'],
};
