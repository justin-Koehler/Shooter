// The open world as data (Justin's concept of 30 Dec, doku/open-world-konzept.md): what stands where, what follows what. No code of
// the game in here. First stage: Station 9, The Heights, Riverside. ort: [x, z]; the height always comes from the ground (offenspiel.js).
import { ARCHIV } from './heldenkonfig.js';

// Signs on the map, on the compass and, near by, in the world.
export const SYMBOLE = {
  haupt: { zeichen: '◆', farbe: '#ffc857', name: 'Main mission' },
  neben: { zeichen: '!', farbe: '#68ccff', name: 'Side mission' },
  unbekannt: { zeichen: '?', farbe: '#f5e9d3', name: 'Unknown encounter' },
  anomalie: { zeichen: '⚡', farbe: '#bb78ff', name: 'Dimensional anomaly' },
  rettung: { zeichen: '✚', farbe: '#4ee07a', name: 'Rescue' },
  elite: { zeichen: '☠', farbe: '#ff565f', name: 'Elite enemy' },
  held: { zeichen: '★', farbe: '#f06b38', name: 'Hero story' },
  sport: { zeichen: '◉', farbe: '#43d6d0', name: 'Challenge' },
  fund: { zeichen: '◇', farbe: '#cfd6e4', name: 'Collectible' },
  sicher: { zeichen: '⌂', farbe: '#8fd8ff', name: 'Safe place' },
};
// Personal signs: who waits there. Drawn as small pictures in offenzeichen.js.
export const PERSONEN = {
  ruiz: 'Captain Ruiz', funke: 'Funke', ballast: 'Ballast', patch: 'Patch', chalk: 'Chalk', ori: 'Ori', button: 'Button', wick: 'Wick', glitch: 'GL!TCH',
};
export const VIERTEL_OFFEN = ['station', 'heights', 'riverside'];
export const VIERTELNAME = { station: 'Station 9', heights: 'The Heights', riverside: 'Riverside', iron: 'Iron District', downtown: 'Downtown', zero: 'Ground Zero', kraft: 'Power Plant', depot: 'Train Depot', hafen: 'Harbor' };

// The twenty main missions. nach: all of these have to be done first (Justin's section 6: after Goliath three ways are open).
// gebaut: playable in this stage; the others are shown on the map as "coming", never as something that can be started.
const M = (nr, akt, id, titel, stelle, ort, v, wer, minuten, nach, gebaut = false) => ({ nr, akt, id, titel, stelle, ort, v, wer: ARCHIV.includes(wer) ? 'funke' : wer, minuten, nach, gebaut, art: 'haupt' });
export const HAUPT = [
  M(1, 1, 'first', 'First Response', 'Fire Station 9', [40.5, 38], 'station', 'ruiz', '10–15', [], true),
  M(2, 1, 'sekunden', 'Seven Seconds', 'Fulton Avenue', [16, 30], 'station', 'ruiz', '10–15', ['first'], true),
  M(3, 1, 'ausnahme', 'Lockdown', 'Station 9 Plaza', [22, 36], 'station', 'ruiz', '15–20', ['sekunden'], true),
  M(4, 1, 'job', 'The Last Job', 'Subway Station', [30, 28], 'station', 'patch', '15', ['ausnahme']),
  M(5, 1, 'metall', 'Heavy Metal', 'Transit Depot', [-58, 236], 'depot', 'ruiz', '15', ['job']),
  M(6, 2, 'zug', 'The Last Train', 'Train Depot', [-150, 263], 'depot', 'ballast', '20', ['metall']),
  M(7, 2, 'linie', 'Out of Line', 'Basketball Court, The Heights', [-160, 52], 'heights', 'chalk', '15', ['metall']),
  M(8, 2, 'mia', 'Missing', "Ballast's Apartment", [-268, 60], 'heights', 'ballast', '15', ['zug']),
  M(9, 2, 'spielzeug', 'The Lost Toy', 'Old Toy Store', [-176, -36], 'heights', 'button', '15', ['mia']),
  M(10, 2, 'strom', 'Power Failure', 'Brooklyn Power Plant', [-300, 203], 'kraft', 'patch', '20', ['metall']),
  M(11, 2, 'arche', 'The Ark', 'Freighter HOPE', [136, 262], 'hafen', 'ruiz', '20', ['spielzeug', 'linie', 'strom']),
  M(12, 2, 'bruecke', 'Beyond Brooklyn', 'HELIOS Tower', [60, -297], 'downtown', 'ruiz', '20', ['arche']),
  M(13, 3, 'wuensche', 'A Thousand Wishes', 'Chinatown', null, null, 'ori', '20', ['bruecke']),
  M(14, 3, 'vorhang', 'Curtain Call', 'Broadway Theater', null, null, 'wick', '20', ['wuensche']),
  M(15, 3, 'park', 'The Silent Park', 'Central Park', null, null, 'button', '20', ['vorhang']),
  M(16, 3, 'gefunden', 'Lost and Found', 'Grand Central', null, null, 'ballast', '20', ['park']),
  M(17, 4, 'kairos', 'Kairos', 'HELIOS Underground', null, null, 'patch', '20', ['gefunden']),
  M(18, 4, 'fehler', 'Fatal Error', 'Times Square', null, null, 'glitch', '20', ['kairos']),
  M(19, 4, 'krone', 'The Crown', 'HELIOS Headquarters', null, null, 'funke', '25', ['fehler']),
  M(20, 4, 'null', 'Ground Zero', 'Dimensional Rift', null, null, 'funke', '30', ['krone']),
];
export const NEBEN = [
  { id: 'schule', art: 'neben', titel: 'Class Dismissed', stelle: 'Public School 9, The Heights', ort: [-210, 30], v: 'heights', wer: 'mensch', geber: 'Ms. Okafor', minuten: '5–8', nach: ['sekunden'], gebaut: true },
  { id: 'lichter', art: 'neben', titel: 'Lights in the Park', stelle: 'Bandstand, Riverside Park', ort: [98, -122], v: 'riverside', wer: 'mensch', geber: 'Old Sal', minuten: '5–8', nach: ['sekunden'], gebaut: true },
  { id: 'schwerelos', art: 'neben', titel: 'Weightless', stelle: 'Field laboratory, Ground Zero', ort: [283, -243.5], v: 'zero', wer: 'mensch', geber: 'Dr. Lindgren', minuten: '8–10', nach: ['ausnahme'], gebaut: true },
];

// What happens on its own. aufgaben: things to do with [F] held; gegner: who has to go first; eilig: seconds once you are there.
// nach: from which main mission on. lohn: trust in the quarter.
const E = (id, art, titel, v, ort, text, mehr) => ({ id, art, titel, v, ort, text, lohn: 8, nach: 'sekunden', ...mehr });
export const EINSAETZE = [
  E('wohnung', 'rettung', 'Apartment Fire', 'heights', [-268, -34], 'Smoke on Heights Avenue. Two people on the pavement, more flames behind them.', { eilig: 90, aufgaben: [['feuer', -270, -38], ['feuer', -266.5, -31], ['mensch', -272, -33], ['mensch', -268, -28]] }),
  E('unfall', 'rettung', 'Traffic Accident', 'station', [-6, -84], 'Two cars on Station Street, one driver is trapped.', { eilig: 100, aufgaben: [['truemmer', -4, -86], ['mensch', -2.6, -83], ['mensch', -7, -87]], autos: [[-3, -88, 0.5], [1, -82, 2.2]] }),
  E('kind', 'rettung', 'Missing Child', 'riverside', [84, -138], 'A boy did not come home from the playground. He may be hiding.', { aufgaben: [['kind', 79, -141]] }),
  E('stromweg', 'rettung', 'Blackout', 'heights', [-182, 78], 'Willow Street is dark. The switch boxes need a hand.', { aufgaben: [['kasten', -185.6, 70], ['kasten', -185.6, 88]] }),
  E('schweben', 'rettung', 'People in the Air', 'station', [-4, -20], 'Gravity let go of Fulton Avenue. Pull them down before it comes back.', { eilig: 60, aufgaben: [['schweber', -3, -18], ['schweber', 2.5, -21], ['schweber', -1, -25]] }),
  E('einsturz', 'rettung', 'Collapsed Building', 'riverside', [140, -88], 'Part of the promenade came down. Somebody is knocking under the stones.', { eilig: 110, aufgaben: [['truemmer', 138, -87], ['truemmer', 142, -86.5], ['mensch', 140, -84.8]] }),
  E('wurst', 'rettung', 'The Great Sausage Fire', 'station', [66, -18], 'Somebody lit a grill in the shore park. Now the grill is winning.', { eilig: 80, lohn: 6, aufgaben: [['feuer', 67, -19], ['feuer', 64.6, -21], ['mensch', 63.4, -17]] }),
  E('picknick', 'rettung', 'Floating Picnic', 'station', [67, 38], 'A picnic by the water has lost touch with the ground. They say the view is great. They would still like to come down.', { lohn: 6, aufgaben: [['schweber', 66.4, 37], ['schweber', 69, 39.4], ['schweber', 66, 41]] }),
  E('arzt', 'rettung', 'Medical Emergency', 'heights', [-180, 80], 'A man collapsed on Willow Street. The ambulance is stuck at a checkpoint.', { groesse: 1, eilig: 80, lohn: 6, aufgaben: [['mensch', -181, 82]] }),
  E('geruest', 'rettung', 'Falling Scaffold', 'station', [-44, -40], 'A scaffold came down on Water Street in the middle of the day.', { groesse: 2, eilig: 110, zeiten: ['gold', 'tag'], aufgaben: [['truemmer', -46, -39], ['truemmer', -42, -41], ['mensch', -44, -42.6], ['mensch', -48, -41]] }),
  E('evakuierung', 'rettung', 'Evacuate the Block', 'heights', [-100, 115], 'Hollow on Depot Road. Hold them off and get the neighbors out.', { groesse: 3, nach: 'ausnahme', lohn: 16, wacht: [['crawler', -96, 112], ['crawler', -104, 118], ['crawler', -90, 116], ['drifter', -100, 122]], aufgaben: [['mensch', -108, 113], ['mensch', -110, 116], ['kind', -112, 114], ['mensch', -88, 113]] }),
  E('sturm', 'anomalie', 'Rift Storm', 'riverside', [126, -112], 'Three rifts at once in Riverside Park. All of them are growing.', { groesse: 3, nach: 'ausnahme', zeiten: ['abend', 'nacht'], lohn: 18, wacht: [['crawler', 122, -112], ['crawler', 130, -112], ['drifter', 126, -118], ['crawler', 134, -108], ['drifter', 118, -108]], aufgaben: [['riss', 120, -112], ['riss', 132, -112], ['riss', 126, -106]] }),
  // the carousel (Justin, first-person review, section 10): only after somebody has repaired it. danach: closed for a while, then it opens again
  E('karussell_aus', 'rettung', 'The Carousel Stopped', 'station', [74, 76], 'The power failed in the shore park. The carousel stopped with a jolt, and two riders hang in the air like the ring over Ground Zero.', { groesse: 2, wenn: 'karussell', lohn: 12, aufgaben: [['kasten', 75.4, 75, 'Cut the power'], ['schweber', 74.4, 80], ['schweber', 76, 70], ['kind', 74, 84]], danach: 'karussell' }),
  E('posten_f', 'elite', 'AEGIS Checkpoint', 'station', [0, 70], 'A checkpoint blocks Fulton Avenue. People are held behind it.', { nach: 'sekunden', wacht: [['trooper', 0, 72], ['trooper', -3.6, 74], ['bulwark', 2.4, 76]], aufgaben: [['mensch', -7.6, 78], ['mensch', -8.4, 80]], lohn: 12 }),
  E('posten_h', 'elite', 'AEGIS Checkpoint', 'heights', [-182, 8], 'AEGIS checks everyone on Willow Street.', { wacht: [['trooper', -180, 10], ['trooper', -183, 4], ['hound', -178, 2]], aufgaben: [['mensch', -186, 0], ['mensch', -186.4, 3]], lohn: 12 }),
  E('posten_r', 'elite', 'AEGIS Commander', 'riverside', [205, -108], 'An AEGIS squad searches the ferry pier. Their Marksman never misses twice.', { wacht: [['bulwark', 205, -104], ['marksman', 212, -90], ['engineer', 208, -98]], aufgaben: [['mensch', 214, -100]], lohn: 15 }),
  E('nest', 'anomalie', 'Hollow Nest', 'heights', [-150, -30], 'Something came through and stayed.', { wacht: [['crawler', -150, -36], ['crawler', -146, -34], ['crawler', -154, -34], ['drifter', -150, -40]], aufgaben: [['riss', -150, -38]], lohn: 10 }),
  E('riss_park', 'anomalie', 'The Other Park', 'riverside', [156, -128], 'For a second there was another park here, with a red sky.', { wacht: [['crawler', 158, -132], ['crawler', 152, -130], ['drifter', 156, -134]], aufgaben: [['riss', 156, -131]], lohn: 10 }),
];
// Wanted: ordered from Captain Ruiz, never by chance. Three AEGIS officers with their guard.
export const FAHNDUNG = [
  E('gesucht_1', 'elite', 'Warden Kessler', 'heights', [-182, 8], 'He seals houses with people still inside.', { nach: 'ausnahme', gesucht: true, lohn: 14, wacht: [['warden', -180, 10], ['trooper', -183, 4], ['trooper', -178, 2]], aufgaben: [['nimm', -182, 6, 'Take his key card']] }),
  E('gesucht_2', 'elite', 'Commander Rourke', 'riverside', [205, -108], 'She runs the lists at the ferry. Nobody on a list came back.', { nach: 'ausnahme', gesucht: true, lohn: 16, wacht: [['commander', 205, -104], ['trooper', 212, -90], ['trooper', 208, -98], ['marksman', 214, -100]], aufgaben: [['nimm', 206, -102, 'Take the lists']] }),
  E('gesucht_3', 'elite', 'Breacher Unit Nine', 'station', [0, 70], 'They kick in doors for a living. Tonight somebody should kick back.', { nach: 'ausnahme', gesucht: true, lohn: 16, wacht: [['breacher', 0, 72], ['breacher', -3.6, 76], ['hound', 2.4, 76]], aufgaben: [['nimm', -1, 71, 'Take the door plans']] }),
];
// What Captain Ruiz knows, by the last thing that happened (first match counts) and as an extra question. Not a mission, just him.
export const RUIZ_WISSEN = [
  { nach: 'schwerelos', frage: 'The ring over Ground Zero', antwort: 'I have seen houses fall. I have never seen houses wait.' },
  { nach: 'ausnahme', frage: 'Goliath', antwort: 'That machine had a serial number. Number four. I keep thinking about one to three.' },
  { nach: 'sekunden', frage: 'The seven seconds', antwort: 'My watch lost them. Every clock in this house did. The coffee was cold afterwards.' },
  { nach: null, frage: 'Your first fire', antwort: 'A bakery on Orange Street. We saved the oven. The old man baked for us every Sunday until he died.' },
];
export const RUIZTISCH = { tisch: [43.6, 63.2], ort: [43.6, 64.5], gier: Math.PI };
// Races: through the rings in time.
export const LAEUFE = [
  { id: 'lauf_f', art: 'sport', titel: 'Hydrant Run', v: 'station', ort: [8.6, 52], text: 'Four hundred metres of Fulton Avenue', zeit: 52, punkte: [[4, 34], [-3, 14], [4, -8], [0, -30], [-14, -40], [-44, -40], [-66, -40]] },
  { id: 'lauf_h', art: 'sport', titel: 'Heights Lap', v: 'heights', ort: [-172, 38], text: 'Once round the basketball block', zeit: 62, punkte: [[-180, 48], [-180, 80], [-176, 113], [-140, 115], [-104, 115], [-91, 92], [-91, 60], [-100, 37], [-130, 36], [-160, 36]] },
  { id: 'lauf_r', art: 'sport', titel: 'Promenade Dash', v: 'riverside', ort: [64, -86], text: 'Along the water to the ferry', zeit: 44, punkte: [[82, -86], [104, -86], [126, -86], [150, -86], [176, -86], [200, -87]] },
];
// Places to rest: autosave, change of hero, change of time, travel, the alert is over there.
export const SICHER = [
  { id: 'wache', name: 'Fire Station 9', v: 'station', ort: [43, 41], text: 'Home', von: null },
  { id: 'kirche', name: "Saint Anne's Church", v: 'heights', ort: [-250, 26], text: 'The doors are never locked', von: 'sekunden' },
  { id: 'fluss', name: 'Bandstand Café', v: 'riverside', ort: [104, -138], text: 'Soup, light, no questions', von: 'sekunden' },
];
// Fire Station 9 from the inside: what can be done with [F]
export const WACHE = [
  { id: 'kaffee', name: 'Coffee', knopf: 'Drink', ort: [33, 57] }, { id: 'karte', name: 'Operations map', knopf: 'Open the city map', ort: [46, 66] },
  { id: 'spind', name: 'Lockers', knopf: 'Change hero', ort: [35, 68.6] }, { id: 'wand', name: 'Investigation wall', knopf: 'Look at the wall', ort: [53, 68] },
  { id: 'dach', name: 'Bunk room', knopf: 'Rest until another time of day', ort: [53.6, 63] }, { id: 'labor', name: "Patch's lab", knopf: 'Enter FRACTURE', ort: [50.6, 58] },
];
// Comic pages: ORION HOPE, the comic Mia reads.
export const SEITEN = [
  { id: 's1', v: 'station', ort: [27.5, 38] }, { id: 's2', v: 'station', ort: [-20, -36] }, { id: 's3', v: 'station', ort: [9, -14] },
  { id: 'h1', v: 'heights', ort: [-228, 30] }, { id: 'h2', v: 'heights', ort: [-160, 74] }, { id: 'h3', v: 'heights', ort: [-272, 88] },
  { id: 'r1', v: 'riverside', ort: [110, -166] }, { id: 'r2', v: 'riverside', ort: [166, -104] }, { id: 'r3', v: 'riverside', ort: [240, -150] },
];
// Where a hero is when you take over: a small scene of his own. nach: only after that mission.
const H = (held, ort, szene, satz, mehr) => ({ held, ort, szene, satz, ...mehr });
export const HELDENORTE = [
  H('funke', [34, 36], 'feuer', 'Small one. Go back to sleep.'), H('funke', [-173.5, 61], 'feuer', 'Who barbecues during an invasion?'),
  H('ballast', [196, -112], 'zug', 'Hold still, old lady. Nearly there.'), H('ballast', [58, -92], 'zug', 'They built these to last. Somebody should.'),
  H('patch', [21, 26], 'automat', 'I am not stuck. I am conducting research.'), H('patch', [120, -104], 'automat', 'It owes me one dollar. This is about principle.'),
  H('chalk', [-164, 46], 'wand', 'Needs more yellow. Everything needs more yellow.'), H('chalk', [-20, -36], 'wand', 'Do not lean on the sun. It is wet.'),
  H('ori', [96, -110], 'kraniche', 'Nine hundred and twelve. Nine hundred and thirteen.'), H('ori', [-246, 28], 'kraniche', 'One for everyone who was here.'),
];
// AEGIS alert (section 9). ab: heat from which the level holds; trupp: who comes; takt: seconds between two squads.
export const ALARM = [
  { name: 'Undetected', ab: 0 },
  { name: 'Suspicion', ab: 12, trupp: ['trooper'], takt: 34 },
  { name: 'Identified', ab: 28, trupp: ['trooper', 'trooper', 'hound'], takt: 30 },
  { name: 'Contained', ab: 48, trupp: ['trooper', 'trooper', 'bulwark', 'marksman'], takt: 28 },
  { name: 'High risk', ab: 70, trupp: ['trooper', 'bulwark', 'hound', 'hound', 'engineer'], takt: 26 },
  { name: 'Extermination protocol', ab: 90, trupp: ['bulwark', 'bulwark', 'trooper', 'trooper', 'marksman', 'engineer'], takt: 26 },
];
// Trust per quarter (section 10)
export const VERTRAUEN = [
  { ab: 0, text: 'People hide when they see you.' }, { ab: 20, text: 'Some of them point out hidden places.' }, { ab: 40, text: 'Shops open again.' },
  { ab: 60, text: 'Citizens leave you supplies.' }, { ab: 80, text: 'They warn you of patrols.' }, { ab: 100, text: 'A permanent safe haven.' },
];
// What the investigation wall says once a mission is done.
export const WAND = [
  ['first', '08:42. HELIOS switched something on beneath Manhattan.'], ['sekunden', 'Seven seconds. After that, the things we call Hollow.'],
  ['ausnahme', 'The trucks that sealed Brooklyn carry the HELIOS logo.'], ['posten_f', 'AEGIS keeps lists. The people on them are not criminals.'],
  ['nest', 'The Hollow stand where something used to be. As if they were waiting.'], ['schule', 'The children all draw the same tower.'], ['schwerelos', 'The pieces over Ground Zero are not falling. They are being put in order.'],
];
// What people call after a hero they know (Map Redesign 2.0, section 9.2): [name, line]. gut: once the quarter trusts you.
export const GRUSS = {
  funke: [['Mr. Alvarez', 'Hey, Keller! Thanks again for last week!'], ['Neighbor', 'That is Jonas from Station 9. Told you.'], ['Kid', 'Is the axe hot right now?']],
  ballast: [['Passer-by', 'Make room, make room. He needs the whole sidewalk.'], ['Metro worker', 'Gabe! The Seven still squeaks!'], ['Kid', 'He looks like the comic!']],
  patch: [['Kid', 'It is Patch! Patch, wait for us!'], ['Shop owner', 'Could you look at my toaster? No pressure.'], ['Neighbor', 'That robot fixed my heating. For a joke, he said.']],
  chalk: [['Kid', 'I drew you! Look, I drew you!'], ['Neighbor', 'You can have my wall. The whole wall.'], ['Teacher', 'They only want to paint now. Thank you, I think.']],
  ori: [['Mrs. Tanaka', 'Would you fold one for my window?'], ['Neighbor', 'There was a paper crane on my doorstep this morning.'], ['Kid', 'Do the bird again!']],
};
export const SCHEU = [['Neighbor', 'Go away. They follow you people.'], ['Voice behind a door', 'We are closed.'], ['Passer-by', 'I did not see anything. I did not see you.']];
export const RUIZ = {   // Captain Ruiz in front of the station, between the missions
  ruhe: ['Coffee is inside. It is bad. Drink it anyway.', 'Quiet morning. Do not say it out loud.'],
  besatzung: ['The board is full again. Pick one, the city will not.', 'Eat something, Keller. That is an order I still give.', 'Twelve people sleep in our truck bay. Best use it ever had.'],
};
// who hangs around in the hall when somebody else is out: [hero, x, z, looks toward (radians), line]
export const HALLE = [
  ['patch', 51.4, 59.4, -1.6, 'I sorted the bolts by personality.'], ['ballast', 33.4, 50, 1.3, 'Mia asked if you wear the helmet in bed.'],
  ['chalk', 52.6, 50.4, -1.8, 'That wall is so grey it hurts.'], ['ori', 44.6, 66.6, 3.1, 'Please do not sit on the paper.'], ['funke', 36.4, 57, 1.5, 'Coffee. Then the rest.'],
].filter((q) => !ARCHIV.includes(q[0]));
// METRO 9 reports what the player really did: by mission or event id, spoken a while later on the radio (more screens: later stage).
export const METRO = {
  first: 'A firefighter from Station 9 pulled a driver out of a burning car on Fulton Avenue this morning.', sekunden: 'We have no pictures of the seven seconds. We have pictures of a man with a glowing axe.',
  ausnahme: 'AEGIS calls the fight at Station 9 an accident. We counted eleven accidents.', schule: 'All four children from Public School 9 are home. AEGIS has no comment on the dogs.', lichter: 'The lights in Riverside Park are on again. Nobody gave permission. Good.',
  schwerelos: 'People all over the city look up tonight. The houses above Ground Zero have formed a circle.',
  wohnung: 'An apartment fire on Heights Avenue is out. No engine was sent. Somebody came anyway.', unfall: 'Both drivers from the Station Street accident are alive.', kind: 'The missing boy from Riverside is home. He says he was winning at hide and seek.', stromweg: 'Willow Street has power again. AEGIS says it never lost it.',
  arzt: 'A man on Willow Street is alive because somebody ran faster than an ambulance.', geruest: 'The scaffold on Water Street is down. Everybody who stood under it is not.', evakuierung: 'Depot Road was empty when the Hollow came. That was not luck.', sturm: 'Three rifts opened over Riverside Park tonight. Three rifts closed.',
  karussell_aus: 'Everybody is off the carousel in the shore park. One boy asked to go again. It is closed for repairs.', karussell_auf: 'The carousel in the shore park turns again. The first ride today was free.',
  gesucht_1: 'Warden Kessler lost his keys today. Eleven doors are open again.', gesucht_2: 'The lists from the ferry pier are on our desk. We will read every name.', gesucht_3: 'Breacher Unit Nine will not be needing doors for a while.',
  wurst: 'A grill in the shore park set itself, a hedge and one hat on fire. The sausages did not make it.', picknick: 'A family finished their picnic four metres above the shore park. They gave the view nine out of ten.',
  schweben: 'Three people fell up on Fulton Avenue today. All three came down slowly.', einsturz: 'A survivor was pulled from the promenade in Riverside.', posten_f: 'The checkpoint on Fulton Avenue is gone. So are the people it was holding. Home, that is.', posten_h: 'Willow Street is open again.', posten_r: 'An AEGIS commander left the ferry pier. Not on foot.',
  nest: 'The thing on Pine Street is closed.', riss_park: 'If you saw a second park today: it is gone now. You were not imagining it.',
};
// ---------- "Brooklyn Alive" (Justin, 30 Dec): everyday life between the station, the plaza and the shore park ----------
export const LEBEN = {
  kaffee: { ort: [66.5, 17], gier: -1.2, name: 'Rosa' }, saeulen: [[60.2, 8, 1.2], [27.2, 41.6, 0.4]],
  karussell: { ort: [85.6, 78.4], kasten: [77, 75], karte: [77.6, 82.5] },
  halte: [{ id: 'station', name: 'Station 9', ort: [13, 32], nach: 'Riverside' }, { id: 'riverside', name: 'Riverside', ort: [190, -128], nach: 'Station 9' }],
};
// Where the heroes are when nobody plays them: by time of day outside, otherwise in the hall. szene: what they are doing (offenbild.js)
export const ALLTAG = [
  { held: 'patch', zeiten: ['gold', 'tag'], ort: [68.8, 19.6], szene: null, gier: -2.2, satz: ['I asked for a coffee with oil. She laughed. I was serious.', 'I do not drink. I enjoy the queue.'] },
  { held: 'ori', zeiten: ['gold', 'abend'], ort: [81.4, 51], szene: 'kraniche', satz: ['The wind takes one every day. I let it.', 'Sit down, if you can do it quietly.'] },
  { held: 'chalk', zeiten: ['tag', 'abend'], ort: [61.6, 30], szene: 'wand', satz: ['Do not lean on it. It is wet and it is brilliant.', 'They painted this wall grey. On purpose!'] },
  { held: 'ballast', zeiten: ['abend', 'nacht'], ort: [76.4, 79.4], szene: null, gier: 1.6, satz: ['Mia rode the white one. Always the white one.', 'It still turns. Look at that.'] },
  { held: 'funke', zeiten: ['tag', 'nacht'], ort: [31, 44], szene: null, gier: 3, satz: ['Go on. I will keep an eye on the street.', 'Smells like rain. Better than smoke.'] },
].filter((q) => !ARCHIV.includes(q.held));
export const KAFFEE = {
  funke: 'Black, two sugars. Put your money away, Keller.', ballast: 'The big cup. No, the really big cup.', patch: 'I warmed up a drop of oil for you. Do not tell the inspector.',
  chalk: 'You drew on my cups again. I sold every one of them.', ori: 'Green tea. And I kept the paper from the sugar for you.',
  button: 'No coffee for bears. Warm milk with honey, then.',
};
// On the bench: somebody sits down next to you. Three sentences, then the one you answer with.
export const BANK = {
  funke: [['My father brought me here after his shifts.', 'He never talked about the fires. He counted boats.', 'I got to eleven once.']],
  ballast: [['I will stand. I owe the city enough benches.', 'Mia wants to know if fish sleep.', 'I told her I would ask somebody clever.']],
  patch: [['I have been looking at this water for four minutes.', 'It has not done anything useful.', 'I would like to stay.']],
  chalk: [['Everybody paints the skyline. Nobody paints the gap.', 'I tried. It keeps coming out the wrong purple.', 'Maybe it is the right purple.']],
  ori: [['A thousand cranes and you get one wish.', 'I am at nine hundred and something. I slow down on purpose.', 'What would I do afterwards?']],
};
export const BANK_ANTWORT = { funke: 'Stay as long as you like.', ballast: 'Good question. Really good question.', patch: 'I have saved this conversation twice.', chalk: 'I am so going to draw this.', ori: '...Thank you for not filling the silence.', button: 'I am a good listener. It is most of what I did.' };
export const KARUSSELL = {
  ballast: 'Admit one child. The fourteenth of September. ...She kept hers. This one is mine.', funke: 'Fuse was gone. Not the first thing I bring back today.', patch: 'Twelve horses. No engine in any of them. Outrageous.', chalk: 'Who painted these? I want to shake that hand.', ori: 'Round and round, and nobody is in a hurry.', button: 'Mia would want the one at the front.',
};
// The city map (Justin, city review V3, section 13): colours, what is written where, and from which zoom on. stufe 0: whole city, 1: quarter, 2: street
export const KARTENFARBE = { grund: '#111a29', haus: '#29384a', hoch: '#40536a', neben: '#596b7d', haupt: '#a4b5c4', wasser: '#163b50', gruen: '#315c50', bahn: '#43d6d0', gefahr: '#ff565f', anomalie: '#bb78ff' };
export const KARTENSTUFE = { haupt: 0, sicher: 0, neben: 1, rettung: 1, anomalie: 1, elite: 1, held: 1, sport: 1, unbekannt: 1, fund: 2 };
export const ORTSNAMEN = [
  ['Fire Station 9', 43, 58, 1], ['HELIOS Tower', 60, -330, 1], ['Subway', 30, 28, 2], ['Bandstand', 107, -146, 2], ['Carousel', 84, 78, 2], ['Shore park', 70, 30, 1], ['Public School 9', -204, 4, 1], ["Saint Anne's Church", -250, 14, 1],
  ['Ferry pier', 210, -100, 1], ['Basketball court', -136, 74, 2], ['Field laboratory', 283, -249, 2], ['Zone Zero', 281, -295, 1], ['Power plant', -330, 215, 1], ['Train yard', -150, 250, 1], ['Freighter HOPE', 136, 262, 1], ['BRICK & BEAN', 66.5, 17, 2], ['Old toy store', -176, -36, 2],
];
export const NACHRICHT0 = 'Good morning, Brooklyn. Sunny, a light wind from the bay, trains nearly on time.';
