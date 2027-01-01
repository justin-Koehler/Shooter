// Lockdown (Report.md, section 4; doku/story/genesis-missionen.md 03; doku/story/genesis-kampagne-funke.md 02–03): the first
// story mission of the new version, played by Funke alone in Brooklyn. Pure data for the machine in kampagne.js, in Brooklyn metres.
// Seven scenes: end of shift, safe passage, refusal, three ways, under the city, Goliath, the message. The last one ends with
// the knocking under the station that opens mission 4. Events 'elias', 'gitter', 'klopfen' are played by ereignisse.js.
// Story canon (doku/story/CAMPAIGN.md 03): the same day as Seven Seconds. Ballast is Elias Bennett, met at the station gate (never in the hero's armour: he is hidden); Patch is not found before
// mission 4, Captain Ruiz has his former lines on the radio. Lines marked (C) in the story documents are proposals.
export const LOCKDOWN_SPRECHER = {
  voss: { name: 'Commander Voss', farbe: '#ff5a4a' },
  funke: { name: 'Funke', farbe: '#ffb02e' },
  frau: { name: 'Voice behind the door', farbe: '#e8dcc0' },
  ballast: { name: 'Voice below the station', farbe: '#ffd23a' },
  ruiz: { name: 'Captain Ruiz', farbe: '#ff9a5a' },
  bennett: { name: 'Elias Bennett', farbe: '#ffd23a' },   // 'ballast' with a face: same voice
  mia: { name: 'Unknown signal', farbe: '#c9a0ff' },
};
const OST = -Math.PI / 2;   // looking east, toward the street
export const TUER = [-11, 54.9], HINTERTUER = [-23.8, 51.6];

const ELIAS = { was: 'elias' }, KLOPFEN = { was: 'klopfen', zahl: 2 }, ROHR = { was: 'klopfen', zahl: 1, rohr: true };
const LEUTE = { was: 'leute', ort: [-18, 54.6], n: 6, r: 1.7 };   // the families in the bodega; set again after a safe point

export const LOCKDOWN = {
  id: 'lockdown', titel: 'Lockdown', unter: 'Brooklyn · the day of the Fracture', kapitel: 2, stadt: 'brooklyn',
  start: [0, -38], blick: [2, 0], zeit: 'gold', schluss: 'Lockdown complete – to be continued.', tipper: 'funke',
  sieg: { titel: 'Lockdown complete', text: 'The families are safe. Under the station, somebody is still knocking.' },
  schritte: [
    // 1 · End of shift
    { typ: 'setze', zeit: 'gold', bauen: [['tuer', 'stahltuer', ...TUER, 3], ['hinten', 'stahltuer', ...HINTERTUER, 3]],
      stehen: [['trooper', -7.4, 59.4, OST], ['trooper', -7.4, 50.6, OST], ['trooper', -2.6, 57.6, OST]] },
    { typ: 'sicher' },
    { typ: 'geh', ort: [3.4, -22], radius: 6, text: 'Walk south along the avenue', taste: { k: ['Shift'], t: 'Breach' },
      dabei: [{ wer: 'voss', text: 'Last street of the shift, Keller. Funke, raus da: out of the truck, and stay out of trouble.' }, { wer: 'funke', text: 'You taught me that line, Chief. It was about fires.' },
        { wer: 'voss', text: 'Your squad holds a bodega at the south end. Clear the avenue on your way there. Hollow only.' }] },
    // 2 · Safe passage: two small fights, cover and reload
    { typ: 'kampf', ort: [6.5, 4], text: 'Hollow on the avenue – use the cars as cover', taste: { k: ['R'], t: 'Reload, or vent the heat' }, zugleich: 4,
      aufstellung: [['crawler', 4.5, 2], ['crawler', 9, 4]], gegner: { crawler: 1 }, zuFuss: [14, 26],
      dabei: [{ wer: 'funke', text: 'I keep saying sorry before I shoot. I have no idea why.' }] },
    { typ: 'geh', ort: [7, 20], radius: 7, text: 'On to the bodega' },
    { typ: 'kampf', ort: [5, 32], text: 'A Drifter – watch the far end of its rift', zugleich: 4, aufstellung: [['drifter', 4, 36], ['crawler', 1.5, 33]], gegner: { crawler: 1 }, zuFuss: [14, 26] },
    { typ: 'geh', ort: [-5.4, 55], radius: 3.6, text: 'Report to your squad at the bodega', dabei: [{ wer: 'voss', text: 'Good. Now the bodega. The scanner has a reading behind the steel door.' }] },
    // 3 · Refusal: first the two knocks, so there is somebody behind the door before the order comes
    { typ: 'setze', ereignis: [LEUTE] },
    { typ: 'sicher' },
    { typ: 'geh', ort: [-9.6, 54.9], radius: 2.2, text: 'Knock on the steel door', ereignis: [LEUTE] },
    { typ: 'funk', wer: 'funke', text: 'Fire department. Two knocks means somebody is here.', ziel: 'Listen at the door', ereignis: [KLOPFEN] },
    { typ: 'funk', wer: 'frau', text: 'We hear you! The door is stuck, please!', ziel: 'Listen at the door' },
    { typ: 'sicher' },
    { typ: 'zerstoere', was: 'stahltuer', name: 'tuer', orte: [TUER], text: 'Refuse the order: break the steel door with your axe', taste: { k: ['V'], t: 'Axe – three strikes' },
      ereignis: [LEUTE], brand: [[-9.8, 60.2, 1.3], [-9.8, 49.6, 1.3], [-9.6, 47.6, 1]], tipp: 'Stand right in front of the door and swing the axe three times. Bullets do nothing to it.',
      dabei: [{ wer: 'voss', text: 'Unit Nine. Fall back. The sector is being sealed.' }, { wer: 'funke', text: 'There are still people in there.' },
        { wer: 'voss', text: 'Those losses have been calculated. Confirm your retreat, Nine.' }, { wer: 'funke', text: 'No.' }, { wer: 'voss', text: 'Then the others light it. Step away from that door, Keller.' }, { wer: 'funke', text: 'Funke, raus da, huh? Not today.' }],
      danach: { oeffnet: ['hinten'], feindlich: true, erwacht: true } },
    { typ: 'kampf', ort: [-4, 55], text: 'Your own squad turns on you – hold the door', vorhanden: true, gegner: { trooper: 1 }, zugleich: 4, zuFuss: [16, 28], taste: { k: ['LMB'], t: 'White heat: no reloading' },
      ereignis: [{ was: 'evakuieren', nach: [-29, 50] }], tipp: 'White heat needs no ammunition. Slide out of their aiming lines, then strike.',
      dabei: [{ wer: 'funke', text: 'The axe. It drank the fire. What is happening to me?' }, { wer: 'voss', text: 'Keller has turned. All units: take him down.' }] },
    { typ: 'funk', wer: 'frau', text: 'The back door is open! Everybody out, through the courtyard!', ziel: 'Follow the families' },
    { typ: 'sicher' },
    // 4 · Three ways
    { typ: 'geh', ort: [-32, 44], radius: 6, text: 'Go through the bodega into the courtyard', dabei: [{ wer: 'funke', text: 'Front door, back door, courtyard. Always know two ways out.' }] },
    { typ: 'kampf', ort: [-33, 16], text: 'Hounds – never stand still', zugleich: 3, aufstellung: [['hound', -33, 12], ['hound', -29, 8]], gegner: { hound: 1 }, zuFuss: [14, 28], tipp: 'A Hound crouches before it leaps. Slide out of the ring, then hit it while it lands.' },
    { typ: 'geh', ort: [12.6, 27], radius: 6, text: 'Cut through the coffee house to the plaza', tipp: 'Doors and shop windows break: axe, bullets or a slide through the glass.' },
    { typ: 'sicher' },
    { typ: 'kampf', ort: [34.5, 25], ereignis: [ELIAS], text: 'A Bulwark holds the plaza – go around its shield', zugleich: 5, aufstellung: [['bulwark', 35, 26.5], ['trooper', 44.5, 16], ['trooper', 46, 34]], gegner: { trooper: 1, hound: 1 }, zuFuss: [16, 30],
      tipp: 'Bullets stop at the shield. Bounce them off a steel column, slide past it, or roll a pressure bottle behind it.',
      dabei: [{ wer: 'funke', text: 'Big shield, one front. Steel columns left, open flank right. Pick one, Jonas.' }] },
    // 5 · Under the city
    { typ: 'geh', ort: [32.6, 19.5], radius: 4.5, text: 'Get to the station entrance', dabei: [{ wer: 'ballast', text: 'Hey! Red helmet! Your families are down here with me. Who are you with?' }] },
    { typ: 'funk', wer: 'funke', text: 'Nobody, since ten minutes ago. How many people?', ziel: 'Hold the station entrance' },
    { typ: 'funk', wer: 'ballast', text: 'Too many for one tunnel. Buy me one minute and I get this gate shut.', ziel: 'Hold the station entrance' },
    { typ: 'sicher' },
    { typ: 'halte', ort: [36, 21], ereignis: [ELIAS, { was: 'gitter', dauer: 58 }], radius: 16, sekunden: 60, takt: 14, zugleich: 6, gruppe: 3, text: 'Hold the station entrance', gegner: { trooper: 6, hound: 3, engineer: 1, marksman: 1 }, zuFuss: [18, 32],
      tipp: 'The Engineer repairs the others. Take it out first, and stay behind the planters when the red line finds you.',
      dabei: [{ wer: 'ruiz', bei: 42, text: 'Ruiz here. You sound like a man who is bleeding. Sit down later, hold that entrance now.' }, { wer: 'ballast', bei: 20, text: 'Almost! This gate weighs more than my car did!' }] },
    { typ: 'kampf', ort: [36, 21], text: 'Clear the last of them', vorhanden: true, gegner: { trooper: 1 }, zuFuss: [14, 26] },
    // face to face, through the bars
    { typ: 'geh', ort: [29.2, 26.4], radius: 2.4, text: 'Go to the gate on the station stairs', ereignis: [ELIAS, { was: 'gitter', dauer: 0 }] },
    { typ: 'funk', wer: 'bennett', text: 'Elias Bennett. I drive Line Nine. Or I did, this morning.', ziel: 'Talk through the gate' },
    { typ: 'funk', wer: 'funke', text: 'Jonas Keller. Station Nine. Or I was, until ten minutes ago.', ziel: 'Talk through the gate' },
    { typ: 'funk', wer: 'bennett', text: 'You held that plaza for people you do not know, Jonas.', ziel: 'Talk through the gate' },
    { typ: 'funk', wer: 'funke', text: 'You shut a gate for them. Get them downstairs, Elias.', ziel: 'Talk through the gate' },
    { typ: 'funk', wer: 'bennett', text: 'There is a way down for you too: the bus depot. South side of the plaza.', ziel: 'Get ready' },
    { typ: 'sicher' },
    // 6 · Goliath: saved right before the boss
    { typ: 'boss', art: 'goliath', ort: [36.5, 34.4], post: [41, 38.5], radius: 21, name: 'Goliath', titel: 'AEGIS Siege Platform 01', rueckzug: [37, 40.4], ausgang: [50, 47.6], gegner: {}, text: 'Goliath blocks the depot',
      tipp: 'Every attack heats it up. When it is hot, its vents open for five seconds: that is your moment.',
      dabei: [{ wer: 'voss', text: 'Last chance, Keller. Goliath has the depot. It does not refuse orders.' }] },
    { typ: 'geh', ort: [43, 58], radius: 5, text: 'Get into the depot', dabei: [{ wer: 'funke', text: 'Chief? Your robot needs a mechanic.' }] },
    { typ: 'sicher' },
    // 7 · The message
    { typ: 'warte', sekunden: 2.5, ziel: 'Listen to the radio', ereignis: [{ was: 'stille', dauer: 5 }] },
    { typ: 'funk', wer: 'mia', text: 'Papa? Are we there yet?', ziel: 'Listen to the radio' },
    { typ: 'warte', sekunden: 2 },
    { typ: 'funk', wer: 'bennett', text: 'That is my daughter. She was on my train when the city vanished.', ziel: 'Listen to the radio' },
    { typ: 'funk', wer: 'ruiz', text: 'I have the transit maps open, Jonas. The track that signal comes from is not on any of them.', ziel: 'Listen to the radio' },
    { typ: 'funk', wer: 'ruiz', text: 'Dispatch puts the odds of finding her at seven percent. I would not tell him that.', ziel: 'Listen to the radio' },
    { typ: 'funk', wer: 'funke', text: 'Seven percent is enough for me. Open the gate.' },
    // the way into mission 4: one knock on a pipe under the station, always one; Jonas knocks twice, one comes back
    { typ: 'warte', sekunden: 3, ziel: 'Listen', ereignis: [ROHR] },
    { typ: 'funk', wer: 'funke', text: 'Hear that? Something is knocking on a pipe, under the station.', ziel: 'Listen' },
    { typ: 'warte', sekunden: 2.5, ereignis: [ROHR] },
    { typ: 'funk', wer: 'funke', text: 'Two knocks back. Somebody is here.', ereignis: [KLOPFEN] },
    { typ: 'warte', sekunden: 3, ereignis: [ROHR] },
    { typ: 'funk', wer: 'funke', text: 'One. Always one, never two.' },
    { typ: 'funk', wer: 'ruiz', text: 'Nobody is listed down there, Jonas. Nobody.' },
  ],
};
