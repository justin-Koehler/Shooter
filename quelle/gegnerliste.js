// All AEGIS and Hollow kinds for menus and tools (developer mode F10, tests). Putting them up: gefecht.stelleAuf(…).
export const GEGNER_LISTE = [
  ['trooper', 'Trooper', 'AEGIS'], ['bulwark', 'Bulwark', 'AEGIS'], ['hound', 'Hound', 'AEGIS'], ['engineer', 'Engineer', 'AEGIS'],
  ['marksman', 'Marksman', 'AEGIS elite'], ['breacher', 'Breacher', 'AEGIS elite'], ['commander', 'Commander', 'AEGIS elite'], ['warden', 'Warden', 'AEGIS elite'],
  ['drifter', 'Drifter', 'Hollow'], ['crawler', 'Crawler', 'Hollow'], ['splinter', 'Splinter', 'Hollow'], ['screamer', 'Screamer', 'Hollow'],
  ['goliath', 'Goliath', 'Boss'],
].map(([art, name, familie]) => ({ art, name, familie }));
export const GEGNER_GRUPPEN = {
  'Patrol': ['trooper', 'trooper', 'trooper'], 'Shield line': ['bulwark', 'bulwark', 'trooper', 'trooper', 'engineer'], 'Hunt': ['hound', 'hound', 'hound'],
  'Command squad': ['commander', 'trooper', 'trooper', 'bulwark', 'hound', 'marksman'], 'Breach': ['breacher', 'warden', 'trooper'],
  'Hollow swarm': ['crawler', 'crawler', 'crawler', 'crawler', 'screamer'], 'Hollow breach': ['drifter', 'drifter', 'splinter'],
};
