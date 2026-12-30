// The missions of the first stage of the open world: First Response, Seven Seconds, Lockdown from the plaza on, and two side missions.
// Pure data for the machine in kampagne.js. Lines after doku/story/drehbuch-erste-zehn-minuten.md and Justin's concept of 30 Dec;
// the wording is a proposal. Step 'tue': things to do with [F] held (offenwelt.js, Handgriffe): [what, x, z, prompt?].
import { LOCKDOWN, LOCKDOWN_SPRECHER } from './lockdown.js';

export const OFFEN_SPRECHER = {
  ...LOCKDOWN_SPRECHER,
  ruiz: { name: 'Captain Ruiz', farbe: '#ff9a5a' }, fahrer: { name: 'Driver', farbe: '#e8dcc0' }, aegis: { name: 'AEGIS broadcast', farbe: '#ff5a4a' },
  zentrale: { name: 'Dispatch', farbe: '#8fd8ff' }, okafor: { name: 'Ms. Okafor', farbe: '#ffd27a' }, junge: { name: 'Leo', farbe: '#9fe8b0' }, sal: { name: 'Old Sal', farbe: '#d8c0a0' },
  reyes: { name: 'METRO 9', farbe: '#9fc8ff' },
};
const HEIM = [36, 42];   // where the rescued walk to: the forecourt of the station

export const FIRST = {
  id: 'first', nummer: 1, titel: 'First Response', unter: 'Brooklyn · 17 October 2034 · 08:42', kapitel: 1, stadt: 'brooklyn', start: [40.5, 34], zeit: 'gold', himmel: 'prolog', tipper: 'ruiz', szenen: [],
  schluss: 'First Response complete', folgt: 'sekunden',
  schritte: [
    { typ: 'film', waffen: 'keine', ereignis: [{ was: 'autobrand', ort: [2.4, 10], dreh: 0.4 }], schnitte: [
      { von: [43.6, 1.75, 35.4], nach: [42.6, 1.7, 36.4], blick: [40, 1.55, 40.6], blick2: [40, 1.55, 40.6], dauer: 4.2, funk: { wer: 'ruiz', text: 'Engine Nine, car fire on Fulton Avenue. Driver is still inside. Keller, with me.' } },
      { von: [6, 9, 30], nach: [5, 6, 24], blick: [2.4, 0.6, 10], blick2: [2.4, 0.6, 10], dauer: 4, titel: ['01 · FIRST RESPONSE', 'Brooklyn · 08:31 in the morning'] },
    ] },
    { typ: 'sicher' },
    { typ: 'geh', ort: [7, 18], radius: 7, text: 'Run to Fulton Avenue and follow the smoke', taste: { k: ['Shift'], t: 'Slide' }, waffen: 'axt', dabei: [{ wer: 'funke', text: 'Coffee was just getting cold enough to drink.' }] },
    { typ: 'tue', orte: [['feuer', 4.6, 12.6], ['feuer', 0.4, 12.4]], text: 'Put out the flames around the car', tipp: 'Go close to the flames and hold the key until they are out.' },
    { typ: 'tue', orte: [['tuer', 4.4, 9.4, 'Force the door with the axe']], text: 'The door is jammed: use the axe', ereignis: [{ was: 'autoaus' }] },
    { typ: 'tue', orte: [['mensch', 4.8, 8.4, 'Pull the driver out']], nach: HEIM, text: 'Get the driver out', dabei: [{ wer: 'fahrer', text: 'My hands. I could not open it. Thank you. Thank you.' }] },
    { typ: 'sicher' },
    { typ: 'geh', waffen: 'axt', ort: [23, 30], radius: 6, text: 'Bring the driver back to the station', dabei: [
      { wer: 'reyes', text: 'This morning HELIOS presents what it calls the greatest breakthrough in human history. Live, in a few seconds.' },
      { wer: 'ruiz', text: 'Unlimited energy. My electric bill will still go up.' }] },
    { typ: 'film', ereignis: [{ was: 'sekunden' }], schnitte: [
      { von: [1.5, 1.8, 30], nach: [1.5, 1.9, 28], blick: [4, 14, -40], blick2: [5, 30, -40], dauer: 4.4, funk: { wer: 'funke', text: 'Captain? Do you hear that? I do not hear anything.' } },
      { von: [1.5, 1.9, 28], nach: [1.5, 2.6, 25], blick: [5, 30, -40], blick2: [6, 40, -40], dauer: 3.6, titel: ['08:42', ''] },
      { von: [20, 40, 60], nach: [20, 46, 66], blick: [20, 40, -60], blick2: [22, 48, -60], dauer: 4.6 },
    ] },
    { typ: 'funk', wer: 'ruiz', text: 'Keller! Get down!' },
  ],
};

export const SEKUNDEN = {
  id: 'sekunden', nummer: 2, titel: 'Seven Seconds', unter: 'Brooklyn · 08:42', kapitel: 1, stadt: 'brooklyn', start: [20, 29], blick: [38, 34], zeit: 'gold', himmel: 'eskalation', tipper: 'ruiz', szenen: [],
  schluss: 'BROOKLYN', stadtfrei: true,
  schritte: [
    { typ: 'film', waffen: 'keine', ereignis: [{ was: 'truemmerfeld' }], schnitte: [
      { von: [19, 0.5, 29], nach: [19, 0.7, 29], blick: [30, 3.4, 32], blick2: [32, 5, 33], dauer: 4.6, titel: ['02 · SEVEN SECONDS', 'That is how long it took.'] },
      { von: [19, 0.7, 29], nach: [19, 1.7, 29], blick: [32, 5, 33], blick2: [34, 1.6, 26], dauer: 3.4, funk: { wer: 'ruiz', text: 'Keller! Talk to me! Everybody who can walk, to the station. Everybody else, we carry.' } },
    ] },
    { typ: 'sicher' },
    { typ: 'tue', waffen: 'axt', orte: [['truemmer', 26, 35.5], ['mensch', 25, 36.6], ['mensch', 34.5, 27.6], ['mensch', 14, 20.4]], nach: HEIM, text: 'Help the people on the plaza',
      dabei: [{ wer: 'funke', text: 'You are all right. Look at me. The station is right there, red doors, go.' }] },
    { typ: 'sicher' },
    { typ: 'tue', waffen: 'axt', orte: [['feuer', 7.6, 27.6], ['hitze', 5.2, 25]], text: 'The bus shelter is burning, someone is behind it', ereignis: [{ was: 'erwacht' }],
      dabei: [{ wer: 'funke', text: 'No water. No hose. Fine. Then with my hands.' }], tipp: 'Stand in front of the big flame and hold the key. It will not hurt you.' },
    { typ: 'funk', wer: 'funke', text: 'That should have hurt. It went into me. The axe is glowing.', ziel: 'Look at the axe' },
    { typ: 'tue', orte: [['mensch', 4.4, 22.4]], nach: HEIM, text: 'Get the last one out' },
    { typ: 'sicher' },
    { typ: 'geh', waffen: 'axt', ort: [26, 27], radius: 6, text: 'Back to the station', dabei: [{ wer: 'ruiz', text: 'Something is coming up the subway stairs. Those are not people, Jonas.' }] },
    { typ: 'kampf', ort: [29, 25], text: 'Keep them away from the station', zugleich: 3, aufstellung: [['crawler', 29, 27], ['crawler', 33, 22]], gegner: { crawler: 2 }, zuFuss: [12, 24], taste: { k: ['V'], t: 'Axe – hold it for a melt strike' },
      tipp: 'They come low and fast. Step aside, then strike.', dabei: [{ wer: 'funke', text: 'What are you? What were you?' }] },
    { typ: 'funk', wer: 'ruiz', text: 'Keller! Catch. We got rifles after the last anomaly. I never wanted you to need this.', ziel: 'Take the rifle' },
    { typ: 'sicher' },
    { typ: 'kampf', waffen: 'alle', ort: [30, 30], text: 'Hold the forecourt', zugleich: 4, aufstellung: [['drifter', 18, 22]], gegner: { crawler: 4 }, zuFuss: [14, 28], taste: { k: ['LMB'], t: 'Rifle – R lets the heat out' },
      tipp: 'The Drifter steps through its own rift. Watch the far end, not the near one.' },
    { typ: 'funk', wer: 'aegis', text: 'Attention. Brooklyn has been declared a contamination zone. Leaving the perimeter is prohibited.', ziel: 'Listen' },
    { typ: 'funk', wer: 'ruiz', text: 'Big white trucks on the bridge. They are not here to save us. They are here to keep us in.', ziel: 'Listen' },
    { typ: 'funk', wer: 'funke', text: 'Then we get people out ourselves.' },
  ],
};

// Lockdown as it was, from the plaza: the avenue fight, the bodega, the refusal, Goliath. The first walk down the avenue falls away.
const LS = LOCKDOWN.schritte, ab = LS.findIndex((d) => d.typ === 'kampf' && d.aufstellung && d.aufstellung.some((a) => a[0] === 'drifter'));
export const AUSNAHME = {
  ...LOCKDOWN, id: 'ausnahme', nummer: 3, unter: 'Brooklyn · sealed off', start: [22, 33], blick: [6, 34], himmel: 'invasion', schluss: 'Lockdown complete',
  schritte: [LS[0], { typ: 'funk', wer: 'voss', text: 'Your squad holds a bodega on Fulton Avenue, Keller. Clear the avenue first. Hollow only.', ziel: 'Report to Fulton Avenue' }, { typ: 'sicher' }, ...LS.slice(ab)],
};

export const SCHULE = {
  id: 'schule', nummer: '', titel: 'Class Dismissed', unter: 'The Heights · Public School 9', kapitel: 1, stadt: 'brooklyn', start: [-210, 30], zeit: null, himmel: 'invasion', tipper: 'zentrale', szenen: [], schluss: 'Class Dismissed complete',
  schritte: [
    { typ: 'funk', wer: 'okafor', text: 'Four of my kids are still in the yard. There are dogs in there. Metal ones.', ziel: 'Go into the school yard' },
    { typ: 'geh', ort: [-210, 20], radius: 5, text: 'Go into the school yard' },
    { typ: 'kampf', ort: [-206, 8], text: 'Clear the school yard', zugleich: 3, aufstellung: [['hound', -204, 4], ['trooper', -199, 8]], gegner: { hound: 1, trooper: 1 }, zuFuss: [10, 26], tipp: 'A Hound crouches before it leaps. Slide out of the ring.' },
    { typ: 'sicher' },
    { typ: 'tue', orte: [['kind', -196, 19], ['kind', -194.5, 1], ['kind', -212, 2], ['kind', -199, -7]], nach: [-210, 32], text: 'Find the four children', dabei: [{ wer: 'junge', text: 'We were not scared. Tomasz was a bit scared.' }] },
    { typ: 'kampf', ort: [-208, 24], text: 'A patrol at the gate: keep them away from the children', zugleich: 4, gegner: { trooper: 2, bulwark: 1 }, zuFuss: [16, 30] },
    { typ: 'funk', wer: 'okafor', text: 'All four. You counted right, that is more than most grown-ups manage. Come by when school is open again.' },
  ],
};
export const LICHTER = {
  id: 'lichter', nummer: '', titel: 'Lights in the Park', unter: 'Riverside · Bandstand', kapitel: 1, stadt: 'brooklyn', start: [98, -122], zeit: null, himmel: 'invasion', tipper: 'zentrale', szenen: [], schluss: 'Lights in the Park complete',
  schritte: [
    { typ: 'funk', wer: 'sal', text: 'Forty years I play here on a Sunday. No lights, no people. Three boxes, son. My knees will not do it.', ziel: 'Switch on the park lights' },
    { typ: 'tue', orte: [['kasten', 86, -118], ['kasten', 118, -109], ['kasten', 104, -146]], text: 'Switch on the three light boxes', dabei: [{ wer: 'funke', text: 'I put out fires for a living. Now I turn lights on. Career change.' }] },
    { typ: 'sicher' },
    { typ: 'kampf', ort: [106, -138], text: 'The light draws them in: hold the bandstand', zugleich: 5, aufstellung: [['crawler', 118, -128], ['crawler', 92, -134]], gegner: { crawler: 4, drifter: 1 }, zuFuss: [14, 28] },
    { typ: 'geh', ort: [107, -146], radius: 6, text: 'Go to the bandstand' },
    { typ: 'funk', wer: 'sal', text: 'There. Now it is Sunday. Any requests?' },
  ],
};
export const OFFEN_MISSIONEN = { first: FIRST, sekunden: SEKUNDEN, ausnahme: AUSNAHME, schule: SCHULE, lichter: LICHTER };
