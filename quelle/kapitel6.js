// Chapter 6 – City Without a Blueprint: the city takes back its voice and its light. Jonas goes back into the fire.
import { weltOrt as b } from './buehnen.js';
export const KAPITEL6 = [
  // Lanterns (defence, then boss): Brask confesses on air, Velden flees, the Colossus "Foundation" comes to the Plaza. The more lanterns burn, the weaker it gets.
  {
    id: 'laternen', kapitel: 6, titel: 'Lanterns', lichthafen: true, schnitt: true, start: [0.8, 92.9], blick: [0, 0], zeit: 'nacht', wetter: 'trocken',
    andenken: [{ id: 'brief', ort: [8, 78], name: 'Luc Moreau', text: "A letter, stamped, never sent: 'Come home.'" }],
    schritte: [
      { typ: 'film', ereignis: [{ was: 'ruhig' }, { was: 'besetzung', wer: 'brask', ort: [52.1, -140.8, 3.6], blick: 0, pose: 'sitz' }, { was: 'besetzung', wer: 'hartmann', ort: [53.6, -141.4, 3.6], blick: -0.4 }, { was: 'besetzung', wer: 'benno', ort: [50.4, -141.2, 3.6], blick: 0.5 }],
        schnitte: [
          { von: [52.6, 5.3, -137.6], nach: [52.3, 5.1, -138.6], blick: [52.1, 4.8, -140.8], dauer: 7, titel: ['LANTERNS', 'Wave 44, eleven at night'], funk: { wer: 'brask', text: 'My name is Cornelius Brask. Hall 4 had no sprinklers. I took them out.' } },
          { von: [-60, 26, 60], nach: [-10, 18, 40], blick: [0, 3, 0], dauer: 6.5, funk: { wer: 'benno', text: "You heard him. All of you. This is Wave 44, and we're not going off the air again." } },
          { von: [-350, 5, 186], nach: [-346, 4, 184], blick: [-352, 1, 176], blick2: [-300, 1, 176], dauer: 5.5, ereignis: [{ was: 'auto', modell: 'limo', von: [-356, 177, 0], nach: [-250, 176, 0], tempo: 16 }], funk: { wer: 'velden', text: 'This market is finished. There are other cities, and other fires. Drive.' } }] },
      // the gap he leaves: nobody says it
      { typ: 'funk', wer: 'funke', text: 'Compass, where are they com— ...Right.', ziel: 'No marks on the walls any more' },
      { typ: 'warte', sekunden: 3 },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [0.8, 60], gegner: { laeufer: 13, schildtraeger: 1, spaeher: 2 }, landen: true, text: 'Fight up Plaza Street',
        dabei: [{ wer: 'mara', text: "People! They are coming back!" }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [-8.7, -4], sekunden: 60, zugleich: 13, takt: 5, gegner: { laeufer: 22, schildtraeger: 2, scharfschuetze: 1, spaeher: 4 }, landen: true, text: 'Keep the Plaza of Lights open for the people',
        ereignis: [{ was: 'kraniche', ort: [0, 0, 6], n: 212, auf: true }, { was: 'polizei', ziel: [0, 0], von: [[-3, 44], [5, 50], [40, 8], [-40, -6]] }],
        dabei: [{ wer: 'hartmann', text: "Let the lanterns through!" }, { wer: 'oskar', text: "They brought their own light!", bei: 30 }, { wer: 'kern', text: "Why do you endanger yourselves?", bei: 12 }] },
      { typ: 'sicher' },
      { typ: 'endkampf', art: 'foundation', name: 'Foundation', titel: 'It carries everything KERN has built', ort: [-8.7, -4], radius: 42, begleit: { laeufer: 10, spaeher: 2 }, zugleich: 5, takt: 10, text: 'Light the lanterns – every light makes it weaker',
        laternen: [[-20, 14, 0], [18, 14, 0], [24, -10, 0], [4, -24, 0], [-22, -18, 0], [0, 26, 0]],
        namen: ['Aalders, Marie. Aalders, Tom. Abendroth, Ines.', 'Bergmann, Felix. Castillo, Rosa. The whole Demir family.', 'Fischer, Jan. Haddad, Karim. Hartmann, Paul.', 'Ibsen, Liv. Kowalski, Ewa. Lenz, Greta.', 'Moreau, Luc. Okafor, Ada. Petersen, Nils.', 'Sato, Emi. Weber, Otto. Zimmer, Lena. Two hundred and twelve.'],
        gefunden: { hana: 'Hana Mori. Folding paper.', paul: 'Paul Hartmann. A blue scarf.', schuh: 'Mila Berg. A red shoe.', liste: 'Otto Weber. Milk, candles, bread.', mailbox: 'Rosa Castillo. One last message.', brille: 'Jan Fischer. Reading glasses.', karte: 'Ada Okafor. Two concert tickets.', kamm: 'Ewa Kowalski. A silver comb.', ball: 'Tom Aalders. A tennis ball.', brief: 'Luc Moreau. An unsent letter.', tasse: 'Greta Lenz. A chipped mug.', buch: 'Emi Sato. Page ninety-four.' },
        zeilen: { 70: { wer: 'kern', text: "These lights are not planned." }, 35: { wer: 'nour', text: "He can't switch off candles!" } },
        tipp: 'It shrugs off almost everything while the plaza is dark. Run from lantern to lantern, hold E, then strike.',
        dabei: [{ wer: 'benno', text: "One name for every light!" }] },
      { typ: 'funk', wer: 'benno', text: "It's down. Foundation is down! ...Do you hear that? That's a plaza full of people singing the wrong lyrics." },
      { typ: 'film', ereignis: [{ was: 'besetzung', wer: 'brask', id: 'b2', ort: [6, 18, 0], blick: -1.3 }, { was: 'bienen', ort: [2, 19.2, 0], wartet: true }], schnitte: [
        { von: [8, 2.4, 25], nach: [6.6, 1.9, 23.4], blick: [4, 1.3, 18.6], dauer: 5, titel: ['DONOR 1', 'Brask thought the experiment had failed'] },
        { von: [4.4, 1.7, 21.8], nach: [4, 1.65, 21.4], blick: [2.4, 1.3, 19], dauer: 5.5, hart: true, funk: { wer: 'emil', text: 'We did not fail, Cornelius.' } }] },
      { typ: 'funk', wer: 'mara', text: "His net is open, right under the monument. One way in. Jonas, I can put you in front of him. In front of Konrad." },
    ],
  },

  // Hall 4 (finale): the duel against Wendt's own moves in KERN's perfect Station 9, then the burning hall. The marker says RETREAT; only against it you reach him.
  {
    id: 'halle4', kapitel: 6, titel: 'Hall 4', lichthafen: true, schnitt: true, held: 'funke', start: [-214.7, 88.1], blick: [-220, 60], zeit: 'nacht', wetter: 'trocken',
    schritte: [
      // Wendt's helmet: it has hung there all game long. Jonas has never touched it
      { typ: 'nutze', ort: [-220, 83], radius: 5, sekunden: 2.5, taste: "Put on Wendt's helmet", text: 'One thing first. Station 9', dabei: [{ wer: 'mara', text: 'Take whatever you need, Jonas. We go when you are ready.' }], wirkung: [{ was: 'helm', an: true }] },
      { typ: 'warte', sekunden: 3 },
      { typ: 'funk', wer: 'mara', text: "Lie down here. When you close your eyes you're in his memory. If you die in there... just don't, okay? I'll hold your hand.", waffen: 'axt', ereignis: [{ was: 'ruhig' }] },
      { typ: 'funk', wer: 'wendt', text: 'You came anyway. Boots on, Funke. Drill starts at 23:47.', ereignis: [{ was: 'buehne', name: 'wache' }, { was: 'versetze', ort: b(0, 9), blick: b(0, 0) }, { was: 'besetzung', wer: 'wendt', ort: b(1, -4), blick: 0 }] },
      { typ: 'sicher' },
      { typ: 'endkampf', art: 'wendt', name: 'Konrad Wendt', titel: 'Shift leader, Station 9 – without fear', ort: b(1, -3), leben: 1500, ruestung: 220, tempo: 4.6, text: 'Your teacher. His moves. Hold your guard',
        ereignis: [{ was: 'abgang', id: 'wendt' }], tipp: 'He taught you all of this. Turn your guard to his arrow, then answer on the open side.',
        zeilen: { 75: { wer: 'wendt', text: "You always strike too early." }, 50: { wer: 'funke', text: "You are not breathing, Konrad!" }, 25: { wer: 'wendt', text: "I am not afraid anymore." } } },
      { typ: 'funk', wer: 'mara', text: "I'm playing the tape, Jonas. The fear, the doubt, all of it. It's taking him back to the last place he felt it. Hold on—" },
      { typ: 'funk', wer: 'wendt', text: 'Station 9, all units out. The roof is coming down.', waffen: 'keine', ereignis: [{ was: 'buehne', name: 'halle4' }, { was: 'rueckblick' }, { was: 'versetze', ort: b(0, 25), blick: b(0, -20) }], ziel: 'Hall 4. Six years ago' },
      { typ: 'sicher' },
      { typ: 'einsturz', wer: 'wendt', ort: b(0, -21.4), schein: b(0, 31), radius: 2.6, takt: 1.35, warn: 1.45, r: 2.5, schaden: 20, text: 'ORDER: RETREAT',
        gehorcht: 'Good. That was the order. ...Listen. Somebody is still knocking.', tipp: 'The marker is an order. You know what you did that night.',
        zeilen: [{ wer: 'wendt', text: "Funke, out! That's an order!" }, { wer: 'wendt', text: 'The exit is behind you! Turn around!' }, { wer: 'funke', text: 'There. Three knocks. I hear you.' }] },
      { typ: 'nutze', ort: b(0, -21.4), radius: 3, sekunden: 3, taste: 'Knock. Wait three seconds', text: 'The steel door', ereignis: [{ was: 'besetzung', wer: 'wendt', ort: b(-2.4, -28.5), pose: 'lieg' }] },
      { typ: 'nutze', ort: b(-2.4, -28.5), radius: 3, sekunden: 2.5, taste: 'Lift him up', text: 'Go to him', wirkung: [{ was: 'abgang', id: 'wendt' }, { was: 'beben', stark: 1.4, dauer: 2 }],
        dabei: [{ wer: 'wendt', text: 'Funke? You... I told you to get out.' }, { wer: 'funke', text: "You never told me why. I figured it out." }] },
      { typ: 'sicher' },
      { typ: 'einsturz', ort: b(0, 30), radius: 2.8, takt: 1.0, warn: 1.3, r: 2.4, schaden: 20, text: 'Out. Both of you',
        zeilen: [{ wer: 'wendt', text: 'Left. No – wait. Now. Go!' }, { wer: 'funke', text: 'There it is. There is the fear. Keep talking, Konrad!' }, { wer: 'wendt', text: 'Ten more steps. I can see the lights!' }] },
      { typ: 'film', ereignis: [{ was: 'besetzung', wer: 'wendt', ort: b(-0.6, 29), blick: 0.6, pose: 'sitz' }, { was: 'besetzung', wer: 'jonas', ort: b(1, 29.6), blick: -1.8, pose: 'knie' }], schnitte: [
        { von: [...hoch(3.4, 24.4, 1.9)], nach: [...hoch(2.4, 26.6, 1.5)], blick: [...hoch(-0.2, 29.2, 0.9)], dauer: 6.5, funk: { wer: 'wendt', text: 'I was afraid. Every single time.' } },
        { von: [...hoch(1.8, 27.4, 1.25)], nach: [...hoch(1.5, 27.7, 1.2)], blick: [...hoch(-0.6, 29, 0.9)], dauer: 6.5, hart: true, funk: { wer: 'wendt', text: "I'd have gone back too." } },
        { von: [-26, 7, 24], nach: [-14, 12, 34], blick: [-4, 1, -2], dauer: 7, zeit: 'nacht', titel: ['23:48', 'Plaza of Lights'], funk: { wer: 'mara', text: "They're stopping. All over the city. They're putting their arms down." },
          ereignis: [{ was: 'rueckblick', an: false }, { was: 'buehne', aus: true }, { was: 'versetze', ort: [-8.7, 12, 0], blick: [0, -10] }, { was: 'warten', ort: [-6, -6], n: 9, r: 11 }, { was: 'warten', ort: [-2, 4], n: 7, r: 19 }] }] },
      { typ: 'funk', wer: 'kern', text: 'Lighthaven. This is Konrad Wendt. Situation... not secured. That is all right. All units: let them go home.' },
      { typ: 'warte', sekunden: 4 },
      { typ: 'funk', wer: 'wendt', text: 'Funke. Out.' },
      { typ: 'funk', wer: 'funke', text: 'Good work, Station 9. All out.' },
    ],
  },

  // 213 (epilogue): a year later, the dark minute. One more name, one more lantern – and a sign on channel 9.
  {
    id: 'epilog', kapitel: 6, titel: '213', epilog: true, lichthafen: true, schnitt: true, start: [0.8, 40], blick: [0, 0], zeit: 'nacht', licht: 'fest', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'benno', text: 'Wave 44, one year later. No robots on the stage this time. We built it ourselves. It wobbles a little.', waffen: 'keine',
        ereignis: [{ was: 'ruhig' }, { was: 'besetzung', wer: 'mara', ort: [-7, 16, 0], blick: -2.8 }, { was: 'besetzung', wer: 'nour', ort: [6, 17, 0], blick: 2.9 }, { was: 'besetzung', wer: 'oskar', ort: [7.4, 16.4, 0], blick: 2.9 }, { was: 'besetzung', wer: 'ruiz', ort: [-12, 12, 0], blick: 2.4 }, { was: 'besetzung', wer: 'teo', ort: [-13.4, 11, 0], blick: 2.4 }, { was: 'besetzung', wer: 'hartmann', ort: [-3, 15.5, 0], blick: 3.0 }, { was: 'besetzung', wer: 'aiko', ort: [2, 14.8, 0], blick: 3.1 }, { was: 'kraniche', ort: [0, 9, 0], n: 213, auf: true }] },
      { typ: 'geh', ort: [-2, 19], radius: 7, text: 'Walk to the others at the monument', dabei: [{ wer: 'ruiz', text: "Look who's on time for once!" }] },
      { typ: 'funk', wer: 'hartmann', text: "Funke. ...I still have your arrest form somewhere. I use it as a bookmark." },
      { typ: 'nutze', ort: [-2, 17], radius: 9, sekunden: 1.6, taste: 'Light the last lantern', text: 'One lantern is still dark', wirkung: [{ was: 'lichter', ort: [0, 6], n: 60, r: 26 }] },
      { typ: 'film', schnitte: [
        { von: [-10, 1.8, 24], nach: [-7, 1.7, 21], blick: [-5, 1.6, 15.5], dauer: 6, zeit: 'dunkel', titel: ['213', 'One year later'], funk: { wer: 'benno', text: 'Two hundred and eleven. Two hundred and twelve. ...' } },
        { von: [10, 1.8, 23], nach: [6, 1.9, 24], blick: [-1, 1.5, 15.5], dauer: 6, funk: { wer: 'benno', text: 'Two hundred and thirteen. Konrad Wendt.' } },
        { von: [0, 5, 34], nach: [0, 34, 74], blick: [0, 4, 0], dauer: 7 }] },
      { typ: 'film', ereignis: [{ was: 'funkgeraet', ort: [-218.4, 81, 0] }], schnitte: [
        { von: [-216.6, 1.75, 83], nach: [-217.6, 1.4, 81.9], blick: [-218.4, 1.05, 81], dauer: 5.5, zeit: 'nacht', titel: ['STATION 9', "Mara's workbench"] },
        { von: [-217.8, 1.35, 81.8], nach: [-218, 1.28, 81.5], blick: [-218.4, 1.08, 81], dauer: 6, hart: true, ereignis: [{ was: 'funkgeraet', an: true }] }] },
      { typ: 'funk', wer: 'kanal9', text: 'Still here.' },
    ],
  },
];
function hoch(x, z, y) { const [a, c] = b(x, z); return [a, y, c]; }
