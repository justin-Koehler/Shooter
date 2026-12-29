// Chapter 3 – Steel Rain: Compass becomes a partner, and at the end stands the truth about KERN.
import { weltOrt as b } from './buehnen.js';
export const KAPITEL3 = [
  // Memory: Orders – you are Konrad Wendt on an ordinary call, young Jonas at your side; every order has a reason.
  {
    id: 'orders', kapitel: 3, titel: 'Memory: Orders', erinnerung: true, lichthafen: true, schnitt: true, start: [-233.9, 176.2], zeit: 'nacht', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'wendt', text: 'Station 9, on scene. Warehouse, two floors, smoke in the back. Jonas, you are with me. Eyes open, mouth shut.', waffen: 'axt',
        ereignis: [{ was: 'buehne', name: 'lager' }, { was: 'rueckblick' }, { was: 'ruhig' }, { was: 'versetze', ort: b(0, 20), blick: b(0, 0) }, { was: 'besetzung', wer: 'jonas', ort: b(1.8, 17.5), blick: 3.14 }], ziel: 'Eleven years ago' },
      { typ: 'nutze', ort: b(-6, 2), sekunden: 3, taste: 'Knock, wait three seconds', text: 'First door – knock and wait', ereignis: [{ was: 'gang', id: 'jonas', nach: b(-3.4, 4.6), tempo: 3 }],
        dabei: [{ wer: 'jonas', text: 'Why do we wait? If somebody is in there, every second counts.' }, { wer: 'wendt', text: 'Three seconds. So they can answer. A door you kick in hits the one who crawled to it.' }] },
      { typ: 'nutze', ort: b(6.4, -2.6), sekunden: 3, taste: 'Knock, wait three seconds', text: 'Second door', ereignis: [{ was: 'gang', id: 'jonas', nach: b(3.6, 0.8), tempo: 3 }],
        dabei: [{ wer: 'wendt', text: 'Two by two. One goes in, one holds the corner. You always know where the other one is.' }] },
      { typ: 'geh', ort: b(5.6, -14), radius: 3, text: 'The noise comes from the back', ereignis: [{ was: 'gang', id: 'jonas', nach: b(3, -11), tempo: 3.2 }, { was: 'besetzung', wer: 'mann', id: 'waechter', ort: b(-11, -20), pose: 'hock' }],
        dabei: [{ wer: 'jonas', text: 'There! Behind the shelves – somebody is moving!' }] },
      { typ: 'sicher' },
      { typ: 'nutze', ort: b(-11, -20), sekunden: 1.6, taste: 'Take his arm', text: 'Get the night watchman', wirkung: [{ was: 'abgang', id: 'waechter' }, { was: 'beben', stark: 0.9, dauer: 1.4 }] },
      { typ: 'funk', wer: 'jonas', text: 'His keys are still back there. I can get them. Ten seconds, Konrad!' },
      { typ: 'einsturz', ort: b(0, 21), radius: 2.6, takt: 1.7, warn: 1.5, schaden: 18, text: 'Everybody out – now', ereignis: [{ was: 'gang', id: 'jonas', nach: b(0, 19), tempo: 3.4 }],
        zeilen: [{ wer: 'wendt', text: 'Funke, out! That is an order!' }, { wer: 'jonas', text: 'You never say why!' }] },
      { typ: 'funk', wer: 'jonas', text: 'It was ten seconds. Why do you always give orders like that?' },
      { typ: 'funk', wer: 'wendt', text: 'Because I want to bring you all back out.' },
    ],
  },

  // The Defector (meeting, defence): the voice of channel 9 is a Walker that has stored a dissenting opinion. From now on Compass marks cores through walls.
  {
    id: 'ueberlaeufer', kapitel: 3, titel: 'The Defector', lichthafen: true, schnitt: true, start: [-150, 184], blick: [-112, 186], zeit: 'tag', wetter: 'trocken',
    andenken: [{ id: 'brille', ort: [-128, 186], name: 'Jan Fischer', text: "Reading glasses. One lens is fine." }],
    schritte: [
      { typ: 'funk', wer: 'kanal9', text: 'Funke. I am on Pier 3. I will hold my arms up. I have read that this helps.' },
      { typ: 'geh', ort: [-112.8, 186.6], radius: 7, text: 'Meet the voice of channel 9 on Pier 3', ereignis: [{ was: 'compass', ort: [-108, 188, 0], folgt: false }, { was: 'pose', id: 'compass', pose: 'arme', blick: -1.6 }, { was: 'besetzung', wer: 'hartmann', ort: [-118, 190, 0], blick: 1.6 }],
        dabei: [{ wer: 'mara', text: "Pier 3, okay. What does he look like, your stranger?" }] },
      { typ: 'funk', wer: 'hartmann', text: "Step away from it, Funke. That's a Walker. That's one of THEM." },
      { typ: 'funk', wer: 'zirkel', text: 'Unit Z-7. I was given four thousand mission reports by K. Wendt to learn from. I have stored a dissenting opinion.' },
      { typ: 'funk', wer: 'funke', text: 'An opinion about what?' },
      { typ: 'funk', wer: 'zirkel', text: 'About whether people want to be carried.', ereignis: [{ was: 'pose', id: 'compass', pose: 'steh' }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [-112.8, 186.6], sekunden: 60, zugleich: 10, takt: 6, gegner: { laeufer: 16, spaeher: 3, schildtraeger: 1 }, landen: true, text: 'The Legion wants its unit back – hold Pier 3',
        tipp: 'They go for the green one. Stay close and keep the quay clear.',
        dabei: [
          { wer: 'mara', text: "They want the green one!" },
          { wer: 'zirkel', text: "Thank you for being loud.", bei: 38 },
          { wer: 'hartmann', text: "I'm covering a robot?! Left, Funke!", bei: 18 }] },
      { typ: 'funk', wer: 'zirkel', text: 'I have a question. I found this in the rubble of Hall 4. It is a button from a fire jacket. It has no function. Why did I keep it?', ereignis: [{ was: 'pose', id: 'compass', pose: 'gib' }] },
      { typ: 'warte', sekunden: 3 },
      { typ: 'funk', wer: 'funke', text: "...What do we call you? Z-7 is a parking space." },
      { typ: 'funk', wer: 'zirkel', text: 'Compass. I can feel their cores. All of them. Look through the wall. I will show you.', ereignis: [{ was: 'compass', markiert: true }] },
      { typ: 'kampf', ort: [-60, 190], gegner: { laeufer: 8, spaeher: 2, scharfschuetze: 1 }, landen: true, text: 'Compass marks their cores – even through walls',
        tipp: 'The orange diamonds are cores. You see them coming before they see you.',
        dabei: [{ wer: 'zirkel', text: "Long rifle. Leave its line." }] },
      // the leap of faith (it comes back in Keystone, the other way round)
      { typ: 'nutze', ort: [-60, 190], radius: 12, sekunden: 1, taste: 'Climb the fire ladder', text: 'Compass knows a way over the roofs', wirkung: [{ was: 'buehne', name: 'dach' }, { was: 'versetze', ort: b(0, 19, 14), blick: b(0, 0) }, { was: 'compass', ort: b(0, -4.6, 14), folgt: false }, { was: 'pose', id: 'compass', pose: 'gib', blick: 0 }] },
      { typ: 'sprung', kante: b(0, 4, 14), ort: b(0, -4, 14), text: 'Jump', dabei: [{ wer: 'zirkel', text: 'The gap is four metres eighty. You can do four. Jump. I will catch you.' }] },
      { typ: 'funk', wer: 'funke', text: 'You said four metres eighty!' },
      { typ: 'funk', wer: 'zirkel', text: 'It is five fifty. The truth would not have helped.' },
      { typ: 'funk', wer: 'hartmann', text: "It stays where I can see it. And if it so much as salutes, I shoot." },
    ],
  },

  // St. Florian (rescue): the marker says "out", but patients are still in the cellar. Whoever turns back saves them and gets more stars.
  {
    id: 'florian', kapitel: 3, titel: 'St. Florian', lichthafen: true, schnitt: true, start: [-370, 72], blick: [-371, 49], zeit: 'abend', wetter: 'regen',
    andenken: [{ id: 'mailbox', ort: [-380, 70], name: 'Rosa Castillo', text: "An old phone: 'I'm fine, Mama. I'll call you after the shift.'" }],
    schritte: [
      { typ: 'funk', wer: 'mara', text: "St. Florian, Jonas. Two pods went through the roof. The doctors got most of them out. The east wing is coming down.", ereignis: [{ was: 'compass', markiert: true }, { was: 'brand', orte: [[-361, 56, 1.3, 4]], rauch: 4 }] },
      { typ: 'kampf', ort: [-373.3, 63], gegner: { laeufer: 8, schildtraeger: 1, reparateur: 1 }, zuFuss: [14, 28], text: 'Clear the ambulance bay',
        dabei: [{ wer: 'zirkel', text: "They carry them out of beds!" }] },
      { typ: 'sicher' },
      { typ: 'nutze', ort: [-373.3, 63], radius: 6, sekunden: 1.4, taste: 'Force the cellar door', text: 'Take the stairs to the cellar', wirkung: [{ was: 'buehne', name: 'keller' }, { was: 'versetze', ort: b(10, -11), blick: b(0, 0) }] },
      { typ: 'raumkampf', ort: b(4, -4), tore: [b(0, 12), b(-9, -8)], gegner: { laeufer: 7 }, zugleich: 4, text: 'Walkers between the beds' },
      { typ: 'befehl', ort: b(0, 14.2), radius: 2.4, text: 'Order: evacuate the building',
        retten: [[...b(-11, 9.2, 0), 'an old man with a drip', 'I told them I can walk. Slowly. But I can walk.'], [...b(10, 7.6, 0), 'a young mother', 'My baby is upstairs with the nurse. Is she out? Is she out?'], [...b(-12, -3.2, 0), 'a boy with a cast', 'The robot said nobody was left down here. It counted wrong.'], [...b(12, -9.6, 0), 'a night nurse', 'I was not going to leave them. You neither, huh?']],
        frage: { wer: 'zirkel', text: "The order was 'out'. The marker is at the door. ...I hear breathing. Behind the beds." },
        je: [{ wer: 'zirkel', text: 'One. There are more.' }],
        alle: [{ wer: 'mara', text: 'All four. The list upstairs is complete. Jonas, you were told to leave – thank you for being bad at it.' }],
        nicht: [{ wer: 'mara', text: "You're out. ...The nurse upstairs is counting again. She keeps counting." }],
        dabei: [{ wer: 'mara', text: 'The ceiling is going, Jonas. Order from everybody up here: get out. I put the marker on the exit.' }] },
      { typ: 'geh', ort: [-373.3, 63], radius: 30, text: 'Up the stairs, into the rain', ereignis: [{ was: 'buehne', aus: true }, { was: 'versetze', ort: [-373.3, 63], blick: [-367, 90] }, { was: 'beben', stark: 1.3, dauer: 2 }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [-373.3, 63], sekunden: 55, zugleich: 11, takt: 6, gegner: { laeufer: 17, spaeher: 3, rufer: 1 }, landen: true, text: 'Cover the ambulances',
        dabei: [{ wer: 'hartmann', text: "Give us a minute, Funke!" }, { wer: 'zirkel', text: 'Two more behind the ambulance.', bei: 20 }] },
      { typ: 'funk', wer: 'zirkel', text: "The order was 'out'. Why did you go back?" },
      { typ: 'funk', wer: 'funke', text: 'Because someone knocked.' },
      { typ: 'warte', sekunden: 3 },
      { typ: 'funk', wer: 'mara', text: "That was the last one. ...Jonas. There's something about those cores. About where they come from. I have to tell you—" },
      { typ: 'funk', wer: 'funke', text: "Later, Mara. Let me just stand in the rain for a minute." },
    ],
  },

  // Topping Out (boss: Colossus): it tears down the Fish Hall although Brask screams "Stop!". People out first – and then it speaks with Wendt's voice.
  {
    id: 'richtfest', kapitel: 3, titel: 'Topping Out', lichthafen: true, schnitt: true, start: [-60, 190], blick: [-31, 150], zeit: 'nacht', wetter: 'trocken',
    andenken: [{ id: 'tasse', ort: [-70, 192], name: 'Greta Lenz', text: "A chipped mug: 'World's okayest electrician'." }],
    schritte: [
      { typ: 'funk', wer: 'architekt', text: "People of the Fish Market. This is only a demonstration. The Colossus will— what is it doing? I gave no order. Stop. STOP!", ereignis: [{ was: 'compass', markiert: true }, { was: 'beben', stark: 1.2, dauer: 2 }] },
      { typ: 'funk', wer: 'mara', text: "He's lost it, Jonas. The Architect isn't steering that thing any more. Somebody else is." },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-45, 191], gegner: { laeufer: 9, schildtraeger: 1, spaeher: 2 }, zuFuss: [14, 30], text: 'Break through to the Fish Market',
        dabei: [{ wer: 'zirkel', text: "People inside. I count five." }] },
      { typ: 'sicher' },
      { typ: 'film', schnitte: [
        { von: [-58, 9, 200], nach: [-50, 6, 196], blick: [-28, 7, 188], dauer: 4.5, titel: ['TOPPING OUT', 'Colossus of the Steel Legion'], funk: { wer: 'mara', text: "It's tearing the hall down with everybody inside!" } }] },
      { typ: 'endkampf', art: 'richtfest', name: 'Topping Out', titel: 'Colossus of the Steel Legion', ort: [-28.1, 191.9], radius: 40, begleit: { laeufer: 8 }, zugleich: 4, takt: 11, text: 'Get the people out – and bring it down',
        ereignis: [{ was: 'brand', orte: [[-40, 184, 1.4, 4], [-14, 186, 1.4, 4]], rauch: 6 }],
        retten: [[-52, 186, 0, 'a fishmonger', 'My knives, my stall, thirty years – never mind. Go!'], [-40, 196, 0, 'a girl in rubber boots', 'Grandpa says fish hall walls never fall down. Grandpa is wrong.'], [-30, 184, 0, 'an ice hauler', 'I can carry one more. Who is next?'], [-14, 194, 0, 'a retired captain', 'Women and children first! ...Fine, then me.'], [-4, 188, 0, 'a kitchen boy', 'It looked at me. It really looked at me.']],
        zeilen: { 60: { wer: 'zirkel', text: "It thinks it is helping!" }, 25: { wer: 'mara', text: "Core's open! One more push, Jonas!" } },
        tipp: 'Keep moving. When it stamps, jump. When it staggers, hit the core in the back. The people run on their own once you reach them.' },
      { typ: 'film', schnitte: [
        { von: [-40, 1.2, 200], nach: [-37, 1.6, 197], blick: [-28.1, 3.4, 191.9], dauer: 5, funk: { wer: 'wendt', text: 'Funke. Out.' }, hart: true },
        { von: [-301, 1.2, 330], nach: [-300, 1.5, 322], blick: [-300, 2.2, 285], dauer: 2.2, hart: true, titel: ['HALL 4', 'Six years ago'], ereignis: [{ was: 'buehne', name: 'halle4' }, { was: 'rueckblick' }] },
        { von: [-42, 2.2, 196], nach: [-41, 1.8, 195], blick: [-28.1, 1.6, 191.9], dauer: 4.5, hart: true, funk: { wer: 'zirkel', text: 'Funke? Your pulse is 160.' }, ereignis: [{ was: 'rueckblick', an: false }, { was: 'buehne', aus: true }] }] },
      { typ: 'warte', sekunden: 4 },
      { typ: 'funk', wer: 'funke', text: 'That was Wendt.' },
    ],
  },
];
