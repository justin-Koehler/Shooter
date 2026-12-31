// Mission 01 · The Refused Order (doku/story/missionen-01-03.md). The evening of the Fracture: roll out of Station 9, open the street,
// refuse the order, drink the fire, break the steel door, fight your own unit, get the families over the courtyard and the plaza.
// Pure data for the machine in kampagne.js, in Brooklyn metres. Its idea: fire is not a danger, it is ammunition (saugt).
export const MISSION01_SPRECHER = {
  voss: { name: 'Commander Voss', farbe: '#ff5a4a' },
  funke: { name: 'Funke', farbe: '#ffb02e' },
  ruiz: { name: 'Captain Ruiz', farbe: '#f4e3c1' },
  frau: { name: 'Voice behind the door', farbe: '#e8dcc0' },
  gast: { name: 'Voice in the coffee house', farbe: '#e8dcc0' },
  trooper: { name: 'AEGIS Trooper', farbe: '#ff8a6a' },
};
const OST = -Math.PI / 2, TUER = [-11, 54.9], HINTERTUER = [-23.8, 51.6];
const FAMILIEN = { was: 'leute', ort: [-18, 54.6], n: 6, r: 1.7 }, GAESTE = { was: 'leute', ort: [-13.6, 22.2], n: 3, r: 1 };

const PLATZFEUER = [[26.2, 29.6, 1.8, 400], [30.8, 34.2, 1.7, 400], [31.2, 29.6, 1.3, 400]];   // the water of the hydrant puts them out
export const MISSION01 = {
  id: 'mission01', titel: 'The Refused Order', unter: 'Brooklyn · the evening of the Fracture', kapitel: 1, stadt: 'brooklyn',
  start: [43, 58.6], blick: [48, 44], zeit: 'gold', schluss: 'Mission 01 complete.', tipper: 'ruiz', saugt: true,
  sieg: { titel: 'Mission 01 complete', text: 'Everyone got out. Jonas Keller did not go home that night.' },
  schritte: [
    // 1 · Roll out
    { typ: 'setze', zeit: 'gold', brand: PLATZFEUER, bauen: [['tuer', 'stahltuer', ...TUER, 3], ['hinten', 'stahltuer', ...HINTERTUER, 3]] },
    { typ: 'sicher' },
    { typ: 'geh', ort: [49.2, 40.5], radius: 4, brand: PLATZFEUER, text: 'Leave the fire station through the open gate', taste: { k: ['W', 'A', 'S', 'D'], t: 'Move' },
      dabei: [{ wer: 'ruiz', text: 'Engine Nine, roll out. Something tore the sky open over Fulton. Nobody knows what.' }, { wer: 'funke', text: 'Great. A first for everybody.' }, { wer: 'ruiz', text: 'The engine is boxed in. You go ahead on foot, Keller. Eyes open, axe ready.' }] },
    // 2 · The street after the rift
    { typ: 'bruch', art: 'hydrant', ort: [28.8, 31.4], text: 'The plaza is burning. Break the hydrant open with your axe', taste: { k: ['V'], t: 'Axe' }, brand: PLATZFEUER,
      tipp: 'Stand right at the hydrant and swing the axe with V until the water shoots out.', dabei: [{ wer: 'funke', text: 'No engine, no hose. All right. We still have water.' }] },
    { typ: 'geh', ort: [10.8, 27], radius: 5, text: 'Get over to the coffee house', taste: { k: ['Shift'], t: 'Powerslide' }, dabei: [{ wer: 'gast', text: 'Hello? The door is jammed! We are stuck in the coffee house!' }] },
    { typ: 'bruch', art: 'holztuer', ort: [-10.2, 22.9], text: 'Break the door of the coffee house', taste: { k: ['V'], t: 'Axe' }, ereignis: [GAESTE], tipp: 'One good swing right in front of the door is enough. The windows break, too.' },
    { typ: 'funk', wer: 'gast', text: 'Thank you! There is something on the avenue. It was my neighbour an hour ago.', ziel: 'Listen', ereignis: [{ was: 'evakuieren', nach: [22, 34] }] },
    { typ: 'sicher' },
    // 3 · The first Hollow
    { typ: 'kampf', ort: [1.5, 34], text: 'Hollow on the avenue – use the cars as cover', taste: { k: ['R'], t: 'Reload, or vent the heat' }, zugleich: 3,
      aufstellung: [['crawler', 3, 36], ['crawler', -0.5, 39]], gegner: { crawler: 3 }, zuFuss: [14, 26], tipp: 'Every shot heats the rifle. Vent it with R before it opens by itself.',
      dabei: [{ wer: 'funke', text: 'Stay back! Please, just stay back! They do not hear me. They were people an hour ago.' }] },
    { typ: 'geh', ort: [-5.4, 55], radius: 3.6, text: 'Someone is calling from the house above the bodega', dabei: [{ wer: 'ruiz', text: 'Nine, the block at Fulton and Water is on fire. AEGIS says it is empty. It is not empty.' }] },
    // 4 · The refused order
    { typ: 'setze', ereignis: [FAMILIEN], stehen: [['trooper', -7.4, 59.4, OST], ['trooper', -7.4, 50.6, OST], ['trooper', -2.6, 57.6, OST]] },
    { typ: 'sicher' },
    // 5 · Into the fire
    { typ: 'hitze', ort: [-6.8, 57], ab: 7, text: 'Step into the flames – the axe wants the fire', ereignis: [FAMILIEN], brand: [[-7.2, 57, 2.1, 600], [-8.6, 52.6, 1.3, 600]],
      tipp: 'Fire does not hurt you any more. Stand in the flames in front of the house until the axe glows.', dabei: [{ wer: 'voss', text: 'Unit Nine. Fall back. The sector is being sealed.' }, { wer: 'funke', text: 'There are still people in there.' },
        { wer: 'voss', text: 'Those losses have been calculated. Confirm your retreat, Nine.' }, { wer: 'funke', text: 'No.' }, { wer: 'funke', text: 'Funke, raus da, huh? Not today.' }] },
    // 6 · The steel door
    { typ: 'zerstoere', was: 'stahltuer', name: 'tuer', orte: [TUER], text: 'Hold V: one melt strike through the steel door', taste: { k: ['V'], t: 'Hold it, then let go: melt strike' },
      tipp: 'Stand right in front of the door. Hold V until the axe is drawn back, or strike three times. Bullets do nothing to it.', dabei: [{ wer: 'frau', text: 'Hello? Is that the fire service? We have children in here!' }],
      danach: { oeffnet: ['hinten'], feindlich: true, erwacht: true } },
    // 7 · Your own unit
    { typ: 'kampf', ort: [-4, 55], text: 'AEGIS wants the families – hold the door', vorhanden: true, gegner: { trooper: 2 }, zugleich: 4, zuFuss: [16, 28], taste: { k: ['LMB'], t: 'White heat: no reloading' },
      ereignis: [{ was: 'evakuieren', nach: [-29, 50] }], tipp: 'White heat needs no ammunition. Slide out of their aiming lines, then strike.',
      dabei: [{ wer: 'trooper', text: 'Scanner says they are contaminated. Nobody leaves!' }, { wer: 'funke', text: 'They are leaving. With me.' }, { wer: 'funke', text: 'The axe. It drank the fire. What is happening to me?' }] },
    { typ: 'funk', wer: 'frau', text: 'The back door is open! Everybody out, through the courtyard!', ziel: 'Follow the families' },
    { typ: 'sicher' },
    // 8 · Two ways out
    { typ: 'geh', ort: [-32, 44], radius: 6, text: 'Go through the bodega into the courtyard', dabei: [{ wer: 'funke', text: 'Front door, back door, courtyard. Always know two ways out.' }] },
    { typ: 'kampf', ort: [-33, 16], text: 'Hounds – never stand still', zugleich: 3, aufstellung: [['hound', -33, 12], ['hound', -29, 8]], gegner: { hound: 1 }, zuFuss: [14, 28], tipp: 'A Hound crouches before it leaps. Slide out of the ring, then hit it while it lands.' },
    { typ: 'geh', ort: [12.6, 27], radius: 6, text: 'Take the short cut through the coffee house to the plaza', tipp: 'Doors and shop windows break: axe, bullets or a slide through the glass.' },
    { typ: 'sicher' },
    // 9 · The plaza
    { typ: 'kampf', ort: [34.5, 25], text: 'A Bulwark holds the plaza – go around its shield', zugleich: 5, aufstellung: [['bulwark', 35, 26.5], ['trooper', 44.5, 16], ['trooper', 46, 34]], gegner: { trooper: 2, hound: 1 }, zuFuss: [16, 30],
      tipp: 'Bullets stop at the shield. Bounce them off a steel column, slide past it, or roll a pressure bottle behind it.', dabei: [{ wer: 'funke', text: 'Big shield, one front. Steel columns left, open flank right. Pick one, Jonas.' }] },
    // 10 · The house falls
    { typ: 'geh', ort: [-1, 39], radius: 5, text: 'Look back: is everyone out of the house?', dabei: [{ wer: 'ruiz', text: 'All families are at the station. Keller, get away from that house. It is coming down.' }] },
    { typ: 'funk', wer: 'trooper', text: 'Jonas Keller! Drop the axe!', ziel: 'Disappear' },
    { typ: 'funk', wer: 'ruiz', text: 'He is off duty, Commander. I did not see him. Nobody saw him.', ziel: 'Disappear' },
    { typ: 'funk', wer: 'voss', text: 'Jonas Keller is contaminated. All units: he is no longer one of ours.', ziel: 'Disappear' },
    { typ: 'funk', wer: 'funke', text: 'Fine. I never liked the uniform.', ziel: 'Disappear' },
  ],
};
