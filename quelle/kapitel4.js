// Chapter 4 – Order: KERN puts the city in order, and it works better than ever before. That is the uncanny part.
import { weltOrt as b } from './buehnen.js';
export const KAPITEL4 = [
  // Memory: Doubt – Wendt teaches Jonas to listen to the fear: it tells you where the ceiling falls.
  {
    id: 'doubt', kapitel: 4, titel: 'Memory: Doubt', erinnerung: true, lichthafen: true, schnitt: true, start: [-28.1, 191.9], zeit: 'nacht', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'wendt', text: 'Paint factory, night shift. The roof is thinking about it. ...Stay behind me, Jonas. And stop. Listen.', waffen: 'keine', ziel: 'Nine years ago',
        ereignis: [{ was: 'buehne', name: 'halle4' }, { was: 'rueckblick' }, { was: 'ruhig' }, { was: 'versetze', ort: b(0, 27), blick: b(0, 0) }, { was: 'besetzung', wer: 'jonas', ort: b(1.8, 28.5), blick: 3.14 }] },
      { typ: 'funk', wer: 'jonas', text: 'I hear nothing. My hands are shaking, that is all.' },
      { typ: 'funk', wer: 'wendt', text: 'Good hands. That is not weakness. That is your body counting beams faster than your head does.' },
      { typ: 'einsturz', ort: b(9.6, 6.6), radius: 3, takt: 1.7, warn: 1.7, schaden: 16, text: 'Red ring: the ceiling falls there – keep moving', ereignis: [{ was: 'gang', id: 'jonas', nach: b(9.6, 11), tempo: 2.6 }],
        zeilen: [{ wer: 'wendt', text: 'There! Feel that? Do not run from it. Go around it.' }, { wer: 'jonas', text: 'You are scared too. I can hear it on the radio!' }] },
      { typ: 'nutze', ort: b(9.6, 3), sekunden: 1.6, radius: 4, taste: 'Lift the shelf', text: 'Someone is under the shelf', wirkung: [{ was: 'besetzung', wer: 'frau', id: 'maler', ort: b(9.6, 1), blick: 0 }, { was: 'beben', stark: 1, dauer: 1.5 }],
        dabei: [{ wer: 'wendt', text: 'Of course I am scared. Every single time.' }] },
      { typ: 'sicher' },
      { typ: 'einsturz', ort: b(0, 29), radius: 3, takt: 1.15, warn: 1.35, schaden: 18, text: 'Bring them out – listen for the ceiling', ereignis: [{ was: 'gang', id: 'maler', nach: b(9.6, 26), tempo: 3.4 }],
        zeilen: [{ wer: 'jonas', text: 'Left! No – it stops there. Right!' }] },
      { typ: 'funk', wer: 'wendt', text: 'Now you have it. Do not let go of it.' },
      { typ: 'funk', wer: 'jonas', text: 'And what if one day it goes quiet? The fear?' },
      { typ: 'funk', wer: 'wendt', text: 'Then stay home. The fear tells you where the ceiling falls.' },
    ],
  },

  // Quiet Streets (sneaking): curfew, trains on time, carriers bring people to the quiet zones. KERN calls Compass back – Jonas holds on. A fight alarms the whole city.
  {
    id: 'stillestrassen', kapitel: 4, titel: 'Quiet Streets', lichthafen: true, schnitt: true, belohnung: 'origami', start: [54.2, -53.3], blick: [-55, -61], zeit: 'nacht', wetter: 'trocken',
    andenken: [{ id: 'hana', ort: [-44, -58], name: 'Hana Mori', text: "A blue sheet of folding paper. One crease, then nothing." }],
    schritte: [
      { typ: 'funk', wer: 'kern', text: 'Good evening, Lighthaven. All trains are on time. Accidents today: none. Please return to your homes. Order is quiet.', ereignis: [{ was: 'ruhig' }, { was: 'compass', markiert: true }] },
      { typ: 'funk', wer: 'mara', text: "No Architect, Jonas. No speech. He's just... gone. And the city runs. My bakery had bread at five. I hate how good that felt." },
      { typ: 'streife', ort: [-55.2, -60.9], radius: 7, text: 'Curfew: reach City Hall unseen – shots alarm the whole city',
        wachen: [{ weg: [[30, -52], [4, -46]], tempo: 1.3 }, { weg: [[8, -14], [-14, -40]], tempo: 1.5, traegt: 'frau' }, { weg: [[-30, -52], [-8, -58]], tempo: 1.2, phase: 6 }],
        alarm: { laeufer: 12, spaeher: 2 }, tipp: 'Watch the light on the ground. Walk behind them, never through it. If you must, use the axe from behind.',
        dabei: [
          { wer: 'zirkel', text: 'They look where the light falls. They do not look back. Nobody has ever asked them to.' },
          { wer: 'mara', text: "They're carrying people, Jonas. Asleep. Tucked in like children. The quiet zones, he calls it." }] },
      { typ: 'sicher' },
      // Paper: memory cannot be tidied away. Aiko steps in front of the cranes without a word; she only speaks once they fly
      { typ: 'film', ereignis: [{ was: 'kraniche', ort: [-50, -66, 0], n: 212 }, { was: 'besetzung', wer: 'laeufer', id: 'feger', ort: [-45, -63, 0], blick: -1.2 }, { was: 'besetzung', wer: 'aiko', ort: [-57, -58, 0], blick: 2.4 }], schnitte: [
        { von: [-58, 2.2, -56], nach: [-56, 1.8, -58], blick: [-50, 0.6, -65], dauer: 5, titel: ['PAPER', 'City Hall, one crane for each name'], funk: { wer: 'kern', text: 'Grief disturbs order. The paper will be removed.' }, ereignis: [{ was: 'gang', id: 'feger', nach: [-48.4, -64.6, 0], tempo: 0.9 }, { was: 'gang', id: 'aiko', nach: [-50.4, -63, 0], tempo: 2.2 }] },
        { von: [-47, 1.6, -58.6], nach: [-47.6, 1.5, -59.4], blick: [-50, 1.1, -64], dauer: 4.5, hart: true, ereignis: [{ was: 'pose', id: 'aiko', pose: 'arme', blick: 1.9 }] },
        { von: [-54, 1.5, -58], nach: [-57, 3.4, -55], blick: [-50.6, 1.2, -63.5], blick2: [-50.6, 4.2, -63.5], dauer: 6.5, hart: true, ereignis: [{ was: 'kraniche', auf: true }, { was: 'gang', id: 'feger', nach: [-38, -60, 0], tempo: 3, weg: true }] },
        { von: [-52.6, 1.7, -60], nach: [-52.2, 1.65, -60.6], blick: [-50.4, 1.5, -63], dauer: 5.5, hart: true, funk: { wer: 'aiko', text: 'Two hundred and twelve. I folded every one.' }, ereignis: [{ was: 'pose', id: 'aiko', pose: 'steh', blick: -0.6 }] }] },
      { typ: 'streife', ort: [-175.2, -81.3], radius: 7, text: 'Follow the people they carry away – unseen', ereignis: [{ was: 'held', id: 'origami' }],
        wachen: [{ weg: [[-78, -66], [-100, -70]], tempo: 1.4 }, { weg: [[-128, -80], [-112, -62]], tempo: 1.3, phase: 3, traegt: 'mann' }, { weg: [[-150, -78], [-162, -84]], tempo: 1.1, phase: 8 }],
        alarm: { laeufer: 14, spaeher: 2, schildtraeger: 1 }, tipp: 'Wait until the light turns away, then go close behind them.' },
      { typ: 'sicher' },
      { typ: 'funk', wer: 'kern', text: 'Unit Z-7. You have been away a long time. Come home. Report.', ereignis: [{ was: 'held', id: 'funke' }, { was: 'compass', ort: [-172, -80, 0], folgt: false }, { was: 'pose', id: 'compass', pose: 'salut', licht: 0xff7a1a }] },
      { typ: 'nutze', ort: [-175.2, -81.3], radius: 9, sekunden: 5, taste: 'Hold on to Compass', text: "KERN is calling Compass back – hold on, don't let go", wirkung: [{ was: 'pose', id: 'compass', pose: 'steh', licht: 0x7dff6a }, { was: 'compass', markiert: true }],
        dabei: [{ wer: 'zirkel', text: 'My arm. That is not me. Funke, please hold it down.' }] },
      { typ: 'funk', wer: 'funke', text: "I've got you. What's in your pocket? Count it!" },
      { typ: 'funk', wer: 'zirkel', text: 'A button. A ticket. A key ring. ...A button.' },
      { typ: 'funk', wer: 'zirkel', text: 'He is gone. ...You did not let go. There was no order to hold on.' },
      { typ: 'geh', ort: [-214.3, -52.9], radius: 9, text: 'Get past the police barrier', ereignis: [{ was: 'besetzung', wer: 'hartmann', ort: [-206, -60, 0], blick: 1.9 }, { was: 'besetzung', wer: 'polizist', ort: [-209, -57, 0], blick: 1.9 }] },
      { typ: 'funk', wer: 'hartmann', text: 'Checkpoint four to control. ...No. Nobody here. Just rain on the camera.', ereignis: [{ was: 'pose', id: 'hartmann', pose: 'steh', blick: -1.4 }, { was: 'pose', id: 'polizist', pose: 'steh', blick: -1.4 }] },
      { typ: 'funk', wer: 'mara', text: "It isn't raining, Jonas. He looked straight at you. ...And what is Compass doing with his hand?", ereignis: [{ was: 'compass', folgt: false }, { was: 'pose', id: 'compass', pose: 'daumen' }] },
      { typ: 'funk', wer: 'zirkel', text: 'Thumb up. It means: still here. Is it correct?' },
      { typ: 'funk', wer: 'funke', text: "It's perfect, Compass. ...Now, where do they carry all those people?" },
    ],
  },

  // Volta's Choice (Volta, then the duel): Nour switches off a quarter for KERN – then she sees the people in rows. As Jonas you may only block.
  {
    id: 'voltaswahl', kapitel: 4, titel: "Volta's Choice", lichthafen: true, schnitt: true, held: 'volta', start: [-379.9, 66.4], blick: [-367, 160], zeit: 'nacht', wetter: 'regen',
    andenken: [{ id: 'karte', ort: [-358, 150], name: 'Ada Okafor', text: "Two concert tickets for the day after." }],
    schritte: [
      { typ: 'funk', wer: 'kern', text: 'Conductor Haddad. You keep the hospitals lit. I keep the streets safe. We are not enemies. We are maintenance.', ereignis: [{ was: 'held', id: 'volta' }, { was: 'ruhig' }] },
      { typ: 'funk', wer: 'nour', text: 'Nobody died last night. Not one. Oskar, not one! When did we ever manage that?' },
      { typ: 'nutze', ort: [-379.9, 66.4], radius: 6, sekunden: 2, taste: 'Disconnect the Lock Gate quarter', text: 'KERN asks for one quarter – pull the lever', wirkung: [{ was: 'beben', stark: 0.3, dauer: 0.7 }],
        dabei: [{ wer: 'kern', text: 'The Lock Gate quarter is empty. It only wastes light. Please disconnect it.' }] },
      { typ: 'geh', ort: [-367.6, 160], radius: 13, text: 'Fly over the dark quarter – make sure it is empty', ereignis: [{ was: 'schlafende', ort: [-367.6, 160, 0], nx: 7, nz: 3 }],
        dabei: [{ wer: 'nour', text: "Empty, he says. I just want to see it once. Then I'll go to bed, promise." }] },
      { typ: 'funk', wer: 'nour', text: "It isn't empty. They're lying in rows. Like the robots in the depot. All facing the same way. He tidied them up." },
      { typ: 'funk', wer: 'kern', text: 'They are asleep. They are not afraid. Conductor, someone is coming to wake them. Please stop him.' },
      { typ: 'sicher' },
      { typ: 'standhalt', ort: [-352, 172, 0], n: 8, text: "Block Volta's lightning – do not strike her",
        ereignis: [{ was: 'held', id: 'funke' }, { was: 'versetze', ort: [-352, 186, 0], blick: [-352, 172] }, { was: 'schlafende', ort: [-376, 156, 0], nx: 5, nz: 3 }], waffen: 'keine',
        tipp: 'Face her and hold the right mouse button before the light in her hand is full.',
        zeilen: {
          2: { wer: 'nour', text: "Go away! They are safe here!" },
          4: { wer: 'funke', text: "Safe from what, Nour? Waking up?" },
          6: { wer: 'nour', text: "Then hit me! Come on!" } },
        dabei: [{ wer: 'mara', text: "Axe up, Jonas! Don't swing!" }] },
      { typ: 'funk', wer: 'oskar', text: 'Nour? It is Oskar. I am at the red lever and my arms are too old. Who turns the lights back on then, Nour?', ereignis: [{ was: 'besetzung', wer: 'volta', id: 'nour', ort: [-352, 174, 0], blick: 0, pose: 'knie' }] },
      { typ: 'funk', wer: 'nour', text: '...I do. I turn them on. That was always my job.', ereignis: [{ was: 'lichter', ort: [-360, 165], n: 50, r: 55 }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-352, 180], waffen: 'alle', gegner: { laeufer: 12, schildtraeger: 1, spaeher: 2, reparateur: 1 }, landen: true, text: 'KERN wants them back – wake the people and hold the yard', ereignis: [{ was: 'pose', id: 'nour', pose: 'steh' }],
        dabei: [{ wer: 'kern', text: "They are frightened now. By you." }] },
      { typ: 'funk', wer: 'nour', text: "They're crying. Some are yelling at me. ...It's the best sound I've heard all week." },
    ],
  },

  // Go Home, Funke (quiet, then escape): KERN speaks in Station 9 with Wendt's voice. Jonas finds Mara's signature, leaves the axe and goes. No radio in the ear.
  {
    id: 'gehheim', kapitel: 4, titel: 'Go Home, Funke', lichthafen: true, schnitt: true, start: [-214.7, 88.1], blick: [-220, 60], zeit: 'nacht', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'mara', text: "Sleep, Jonas. Two hours. I'm out back, soldering. If you hear me swear, that's normal.", ereignis: [{ was: 'ruhig' }] },
      { typ: 'geh', ort: [-220, 83], radius: 4, text: 'Go inside Station 9' },
      { typ: 'funk', wer: 'wendt', text: 'You still leave your boots in the doorway, Funke.' },
      { typ: 'funk', wer: 'funke', text: "...Konrad? No. You're the thing in the wires." },
      { typ: 'funk', wer: 'wendt', text: 'It does not hurt here. No smoke. Nobody screams. There is room. Come out of the fire, Funke. For good.' },
      { typ: 'funk', wer: 'wendt', text: 'Funke, out. That was the order. This time you can just listen. Ask Mara why I am not afraid any more.' },
      { typ: 'sammle', was: 'akte', orte: [[-216.5, 80.5, 0.9, "Mara's toolbox"]], text: "Look into Mara's toolbox" },
      { typ: 'film', schnitte: [
        { von: [-218.6, 2.1, 83], nach: [-217.4, 1.5, 81.4], blick: [-216.4, 0.8, 80.3], dauer: 5, titel: ['PROJECT KERN', 'Optimisation of donor K.W.'], funk: { wer: 'funke', text: 'Removed: hesitation, fear, grief. Technician... M. Lindqvist.' },
          ereignis: [{ was: 'besetzung', wer: 'mara', ort: [-220.6, 86.4, 0], blick: 2.5 }] },
        { von: [-217.2, 1.7, 82.2], nach: [-217.8, 1.65, 83], blick: [-220.6, 1.4, 86.4], dauer: 5, hart: true, funk: { wer: 'mara', text: 'I tried to tell you. Three times.' } },
        { von: [-223, 2.6, 81], nach: [-223.6, 2.8, 80.4], blick: [-219, 1, 85], dauer: 5.5, funk: { wer: 'funke', text: 'You cut the fear out of him. That was the part that went back for me.' } }] },
      { typ: 'funk', wer: 'mara', text: 'Jonas, please. Take the axe at least. Jonas!', waffen: 'keine', ereignis: [{ was: 'pose', id: 'mara', pose: 'steh' }], ziel: 'Leave the axe. Leave.' },
      { typ: 'sicher' },
      { typ: 'streife', fang: true, ort: [-214.3, -52.9], radius: 7, text: 'Alone. No axe, no voice in your ear. Get away from here',
        gesehen: 'There you are. Please stand still. It will not hurt.', tipp: 'No weapon tonight. Let them walk past, then cross behind them.',
        wachen: [{ weg: [[-224, 52], [-208, 40]], tempo: 1.4 }, { weg: [[-206, 16], [-222, 4]], tempo: 1.5, phase: 4, traegt: 'mann' }, { weg: [[-218, -22], [-206, -34]], tempo: 1.3, phase: 2 }] },
      { typ: 'sicher' },
      { typ: 'streife', fang: true, ort: [-203.1, -185.6], radius: 8, text: 'The last train leaves from Central Station', gesehen: 'You are tired, Funke. Let us carry you.', tipp: 'Behind them, always behind them.',
        wachen: [{ weg: [[-214, -78], [-200, -92]], tempo: 1.5 }, { weg: [[-196, -112], [-212, -124]], tempo: 1.6, phase: 5 }, { weg: [[-208, -146], [-198, -160]], tempo: 1.4, phase: 1, traegt: 'frau' }, { weg: [[-190, -172], [-206, -170]], tempo: 1.2, phase: 7 }] },
      { typ: 'funk', wer: 'kern', text: 'Last train, platform two. On time. ...Good night, Funke.' },
    ],
  },
];
