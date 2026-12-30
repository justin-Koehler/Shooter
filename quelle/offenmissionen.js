// The missions of the first stage of the open world: First Response, Seven Seconds, Lockdown from the plaza on, and two side missions.
// Pure data for the machine in kampagne.js. Lines after doku/story/drehbuch-erste-zehn-minuten.md and Justin's concept of 30 Dec;
// the wording is a proposal. Step 'tue': things to do with [F] held (offenwelt.js, Handgriffe): [what, x, z, prompt?].
import { LOCKDOWN, LOCKDOWN_SPRECHER } from './lockdown.js';

export const OFFEN_SPRECHER = {
  ...LOCKDOWN_SPRECHER,
  ruiz: { name: 'Captain Ruiz', farbe: '#ff9a5a' }, fahrer: { name: 'Driver', farbe: '#e8dcc0' }, aegis: { name: 'AEGIS · HELIOS security', farbe: '#ff5a4a' }, relief: { name: 'HELIOS Relief', farbe: '#8fd8ff' }, frau: { name: 'Woman', farbe: '#e8dcc0' },
  zentrale: { name: 'Dispatch', farbe: '#8fd8ff' }, okafor: { name: 'Ms. Okafor', farbe: '#ffd27a' }, junge: { name: 'Leo', farbe: '#9fe8b0' }, sal: { name: 'Old Sal', farbe: '#d8c0a0' }, lindgren: { name: 'Dr. Lindgren', farbe: '#c9a8ff' },
  reyes: { name: 'METRO 9', farbe: '#9fc8ff' }, ori: { name: 'Ori', farbe: '#e8483a' }, chalk: { name: 'Chalk', farbe: '#2fd6c8' },
};
const HEIM = [36, 42];   // where the rescued walk to: the forecourt of the station

export const FIRST = {
  id: 'first', nummer: 1, titel: 'First Response', unter: 'Brooklyn · 17 October 2034 · 08:42', kapitel: 1, stadt: 'brooklyn', start: [40.5, 34], zeit: 'gold', himmel: 'prolog', tipper: 'ruiz', szenen: ['einsatz', 'sekunden', 'druckwelle'],
  schluss: 'First Response complete', folgt: 'sekunden',
  schritte: [
    { typ: 'film', szene: 'einsatz', waffen: 'keine', ereignis: [{ was: 'autobrand', ort: [2.4, 10], dreh: 0.4 }], schnitte: [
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
    { typ: 'film', szene: 'sekunden', ereignis: [{ was: 'sekunden' }], schnitte: [
      { von: [1.5, 1.8, 30], nach: [1.5, 1.9, 28], blick: [4, 14, -40], blick2: [5, 30, -40], dauer: 4.4, funk: { wer: 'funke', text: 'Captain? Do you hear that? I do not hear anything.' } },
      { von: [1.5, 1.9, 28], nach: [1.5, 2.6, 25], blick: [5, 30, -40], blick2: [6, 40, -40], dauer: 3.6, titel: ['08:42', ''] },
      { von: [20, 40, 60], nach: [20, 46, 66], blick: [20, 40, -60], blick2: [22, 48, -60], dauer: 4.6, funk: { wer: 'ruiz', text: 'Keller! Get down!' } },
    ] },
  ],
};

export const SEKUNDEN = {
  id: 'sekunden', nummer: 2, titel: 'Seven Seconds', unter: 'Brooklyn · 08:42', kapitel: 1, stadt: 'brooklyn', start: [20, 29], blick: [38, 34], zeit: 'gold', himmel: 'eskalation', tipper: 'ruiz', szenen: ['druckwelle', 'erwachen'],
  schluss: 'BROOKLYN', stadtfrei: true,
  schritte: [
    { typ: 'film', szene: 'druckwelle', waffen: 'keine', ereignis: [{ was: 'truemmerfeld' }], schnitte: [
      { von: [19, 0.5, 29], nach: [19, 0.7, 29], blick: [30, 3.4, 32], blick2: [32, 5, 33], dauer: 4.6, titel: ['02 · SEVEN SECONDS', 'That is how long it took.'] },
      { von: [19, 0.7, 29], nach: [19, 1.7, 29], blick: [32, 5, 33], blick2: [34, 1.6, 26], dauer: 3.4, funk: { wer: 'ruiz', text: 'Keller! Talk to me! Everybody who can walk, to the station. Everybody else, we carry.' } },
    ] },
    { typ: 'sicher' },
    { typ: 'tue', waffen: 'axt', orte: [['truemmer', 26, 35.5], ['mensch', 25, 36.6], ['mensch', 34.5, 27.6], ['mensch', 14, 20.4]], nach: 'wache', text: 'Help the people on the plaza',
      dabei: [{ wer: 'funke', text: 'You are all right. Look at me. The station is right there, red doors, go.' }] },
    { typ: 'sicher' },
    { typ: 'tue', waffen: 'axt', orte: [['feuer', 7.6, 27.6], ['hitze', 5.2, 25]], text: 'The bus shelter is burning, someone is behind it', ereignis: [{ was: 'erwacht' }],
      dabei: [{ wer: 'funke', text: 'No water. No hose. Fine. Then with my hands.' }], tipp: 'Stand in front of the big flame and hold the key. It will not hurt you.' },
    { typ: 'film', szene: 'erwachen', schnitte: [{ von: [7.4, 1.5, 27.6], nach: [6.9, 1.6, 27.0], blick: [5.2, 1.2, 25], blick2: [5.2, 1.4, 25], dauer: 1.6 }] },
    { typ: 'funk', wer: 'funke', text: 'That should have hurt. It went into me. The axe is glowing.', ziel: 'Look at the axe' },
    { typ: 'tue', orte: [['mensch', 4.4, 22.4]], nach: 'wache', text: 'Get the last one out' },
    { typ: 'sicher' },
    { typ: 'geh', waffen: 'axt', ort: [26, 27], radius: 6, text: 'Back to the station', dabei: [{ wer: 'ruiz', text: 'Something is coming up the subway stairs. Those are not people, Jonas.' }] },
    { typ: 'kampf', ort: [29, 25], text: 'Keep them away from the station', zugleich: 3, aufstellung: [['crawler', 29, 27], ['crawler', 33, 22]], gegner: { crawler: 2 }, zuFuss: [12, 24], taste: { k: ['V'], t: 'Axe – hold it for a melt strike' },
      tipp: 'They come low and fast. Step aside, then strike.', dabei: [{ wer: 'funke', text: 'What are you? What were you?' }] },
    { typ: 'funk', wer: 'ruiz', text: 'Keller! Catch. We got rifles after the last anomaly. I never wanted you to need this.', ziel: 'Take the rifle' },
    { typ: 'sicher' },
    { typ: 'kampf', waffen: 'alle', ort: [30, 30], text: 'Hold the forecourt', zugleich: 4, aufstellung: [['drifter', 18, 22]], gegner: { crawler: 4 }, zuFuss: [14, 28], taste: { k: ['LMB'], t: 'Rifle – R lets the heat out' },
      tipp: 'The Drifter steps through its own rift. Watch the far end, not the near one.' },
    { typ: 'funk', wer: 'ruiz', text: 'The white robots are HELIOS relief units. Give them a hand, Keller.', ziel: 'Meet the relief team', ort: [29, 41], ereignis: [{ was: 'hilfe' }] },
    { typ: 'funk', wer: 'relief', text: 'We are here to help. Please let us carry your injured.', ziel: 'Meet the relief team' },
    { typ: 'tue', orte: [['mensch', 34, 33.5]], nach: [28.4, 40.6], text: 'Work with them: get the injured man to the tent', dabei: [{ wer: 'relief', text: 'Thank you, firefighter. We will take good care of him.' }] },
    { typ: 'sicher' },
    { typ: 'funk', wer: 'relief', text: 'Hostiles on the avenue. We will cover you, firefighter.', ziel: 'Fight beside them', ereignis: [{ was: 'beistand' }] },
    { typ: 'kampf', waffen: 'alle', ort: [29, 33], text: 'Fight beside the HELIOS robots', zugleich: 3, aufstellung: [['crawler', 24, 24], ['crawler', 34, 25]], gegner: { crawler: 3 }, zuFuss: [10, 24],
      dabei: [{ wer: 'funke', text: 'Nice shooting. Glad you are on our side.' }] },
    { typ: 'sicher' },
    { typ: 'funk', wer: 'relief', text: 'Please remain inside the perimeter. For your own safety.', ziel: 'Look at the avenue', ort: [13, 35], ereignis: [{ was: 'zaun' }] },
    { typ: 'geh', ort: [13, 35], radius: 4, text: 'Somebody is arguing at the new fence', dabei: [{ wer: 'frau', text: 'My daughter is two streets down. Let me through.' }, { wer: 'relief', text: 'Movement is not authorized.' }] },
    { typ: 'funk', wer: 'funke', text: 'She is going to get her kid. Step aside.', ziel: 'Stand by her' },
    { typ: 'funk', wer: 'relief', text: 'Thank you for your help, firefighter. Step back.', ziel: 'Stand by her', ereignis: [{ was: 'helfer' }] },
    { typ: 'funk', wer: 'aegis', text: 'By order of HELIOS, Brooklyn is sealed. Changed persons will be collected.', ziel: 'Stand by her', ereignis: [{ was: 'umschwung' }] },
    { typ: 'funk', wer: 'funke', text: 'You came here to help. Put the gun down.', ziel: 'Stand by her' },
    { typ: 'kampf', waffen: 'alle', ort: [14, 35], text: 'HELIOS robots opened fire: protect the people', zugleich: 3, aufstellung: [['trooper', 13, 32.5], ['trooper', 13, 37.5], ['trooper', 15.4, 36.4]], gegner: { trooper: 1 }, zuFuss: [10, 22], ereignis: [{ was: 'angriff' }, { was: 'schuss' }],
      tipp: 'A red line shows where a trooper aims. Step out of it.', dabei: [{ wer: 'ruiz', text: 'HELIOS wants the changed ones, and no witnesses. Take them down!' }] },
    { typ: 'sicher' },
    { typ: 'sicher' },
    { typ: 'funk', wer: 'ruiz', text: 'Keller, they are loading people onto the Nine train. Her daughter is on it.', ziel: 'Get on the train' },
    { typ: 'zug', waffen: 'alle', text: 'Fight your way along the train', tipp: 'Slide under the low bridges. Stay on the roofs.', dabei: [{ wer: 'funke', text: 'Stay down, kid. I am coming.' }] },
    { typ: 'funk', wer: 'frau', text: 'She is here. You brought her back. Thank you. Thank you.', ziel: 'Listen' },
    { typ: 'funk', wer: 'funke', text: 'At 08:42 I had another girl by the wrist. Mia. By the carousel.', ziel: 'Remember' },   // the flashback (Justin, 30 Dec: the seven seconds stay at 08:42)
    { typ: 'funk', wer: 'funke', text: 'Then white. When I could see again I was holding half a bracelet.', ziel: 'Remember' },
    { typ: 'funk', wer: 'ruiz', text: 'Big white trucks on the bridge. They are not here to save us. They are here to keep us in.', ziel: 'Listen' },
    { typ: 'funk', wer: 'funke', text: 'Then we get people out ourselves.', ziel: 'Listen' },
    { typ: 'funk', wer: 'ruiz', text: 'Your hand is still smoking. What the hell are you now?', ziel: 'Listen' },
    { typ: 'film', waffen: 'keine', schnitte: [{ von: [22, 4, 40], nach: [24, 38, 62], blick: [20, 6, 0], blick2: [10, 30, -120], dauer: 7, titel: ['PANTHEON', 'Brooklyn is yours'], funk: { wer: 'funke', text: 'Still a firefighter.' } }] },
    { typ: 'funk', wer: 'ruiz', text: 'Good. Then the station door is open. Go where you are needed.' },
  ],
};

// Lockdown as it was, from the plaza: the avenue fight, the bodega, the refusal, Goliath. The first walk down the avenue falls away.
const LS = LOCKDOWN.schritte, ab = LS.findIndex((d) => d.typ === 'kampf' && d.aufstellung && d.aufstellung.some((a) => a[0] === 'drifter'));
export const AUSNAHME = {
  ...LOCKDOWN, id: 'ausnahme', nummer: 3, unter: 'Brooklyn · sealed off', start: [22, 33], blick: [6, 34], himmel: 'invasion', schluss: 'Lockdown complete',
  schritte: [LS[0], { typ: 'funk', wer: 'voss', text: 'Keller. Voss. Those units at your station broke protocol. I pulled them back.', ziel: 'Answer the radio' },
    { typ: 'funk', wer: 'funke', text: 'They were herding people onto a train, Chief.', ziel: 'Answer the radio' },
    { typ: 'funk', wer: 'voss', text: 'You still call me Chief. Your squad holds a bodega on Fulton. Hollow only. Do that and your people stay safe.', ziel: 'Report to Fulton Avenue' }, { typ: 'sicher' }, ...LS.slice(ab)],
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
// Up into the anomaly: light steps, floating people, the climb over the pieces to the hanging street (stadt_zero.js), and what one sees from there.
export const SCHWERELOS = {
  id: 'schwerelos', nummer: '', titel: 'Weightless', unter: 'Ground Zero · Field laboratory', kapitel: 1, stadt: 'brooklyn', start: [283, -243.5], zeit: null, himmel: 'invasion', tipper: 'zentrale', szenen: [], schluss: 'Weightless complete',
  schritte: [
    { typ: 'funk', wer: 'lindgren', text: 'AEGIS left when their third truck went up. I stayed. Somebody has to write this down.', ziel: 'Listen to Dr. Lindgren' },
    { typ: 'tue', orte: [['kasten', 262, -258, 'Switch on the mast'], ['kasten', 240, -262, 'Switch on the mast'], ['kasten', 303, -262, 'Switch on the mast']], text: 'Switch on the measuring masts', dabei: [{ wer: 'lindgren', text: 'Past the golden line you weigh less than half. Jump carefully. Or do not, it is wonderful.' }] },
    { typ: 'sicher' },
    { typ: 'tue', orte: [['schweber', 254, -276], ['schweber', 246, -286], ['schweber', 266, -270]], nach: [283, -243.5], text: 'Pull down her three assistants', dabei: [{ wer: 'funke', text: 'Arms in, eyes on me. You are only falling the wrong way.' }] },
    { typ: 'kampf', ort: [250, -278], text: 'Something heard the masts: hold the line', zugleich: 5, aufstellung: [['crawler', 238, -290], ['crawler', 262, -266], ['drifter', 236, -276]], gegner: { crawler: 4, drifter: 1 }, zuFuss: [14, 30], tipp: 'They are light here too. One hard hit and they fly.' },
    { typ: 'sicher' },
    { typ: 'geh', ort: [309, -297], hoch: 11, radius: 6, text: 'Climb the floating pieces to the hanging street' },
    { typ: 'funk', wer: 'lindgren', text: 'You are the first one up there. Tell me what the big ones are doing.', ziel: 'Look up' },
    { typ: 'film', waffen: 'keine', ereignis: [{ was: 'ordnung' }], schnitte: [
      { von: [262, 3, -232], nach: [258, 6, -228], blick: [281, 110, -295], blick2: [281, 128, -295], dauer: 5, funk: { wer: 'funke', text: 'They stopped tumbling. They are lining up.' } },
      { von: [150, 96, -190], nach: [170, 112, -176], blick: [281, 128, -295], blick2: [281, 138, -295], dauer: 6.5, funk: { wer: 'lindgren', text: 'Then nobody is breaking this city, Mr. Keller. Somebody is building with it.' } } ] },
    { typ: 'funk', wer: 'funke', text: 'Write that down, Doctor. And then come home with me. All four of you.' },
  ],
};
export const OFFEN_MISSIONEN = { schwerelos: SCHWERELOS, first: FIRST, sekunden: SEKUNDEN, ausnahme: AUSNAHME, schule: SCHULE, lichter: LICHTER };
