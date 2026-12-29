// Chapter 2 – Radio Silence (story, second version): the city loses its power and its voice; a stranger on Wendt's old
// frequency knows too much. Places in Lighthaven metres (north = −z). Rules for the texts: see kampagne_daten.js.
export const KAPITEL2 = [
  // Channel 9 (race): jammers swallow every radio. On Wendt's old frequency somebody guides Jonas to the Police HQ – and says "Funke" first.
  {
    id: 'kanal9', kapitel: 2, titel: 'Channel 9', lichthafen: true, start: [-8.7, -4], startNah: 40, zeit: 'tag', wetter: 'regen',
    andenken: [{ id: 'schuh', ort: [60, -50], name: 'Mila Berg', text: "A child's red shoe. Size 27." }, { id: 'liste', ort: [150, -60], name: 'Otto Weber', text: "A shopping list: milk, candles, bread." }],
    schritte: [
      { typ: 'funk', wer: 'benno', text: "Wave 44, the morning after. We're still here, Lighthaven, and as long as we're here you're not al—" },
      { typ: 'funk', wer: 'mara', text: "—nas? The whole band is going down. Every radio, every phone. It's coming from Bell Court. Find the thing that's scr—" },
      { typ: 'zerstoere', was: 'stoersender', orte: [[54.2, -53.3]], wachen: { laeufer: 2 }, leben: 260, text: 'Break the jammer at Bell Court', ereignis: [{ was: 'ruhig' }],
        dabei: [{ wer: 'funke', text: "Mara? Benny? ...Nothing." }] },
      { typ: 'funk', wer: 'kanal9', text: 'Channel nine. Station 9 frequency. Does anybody copy?' },
      { typ: 'funk', wer: 'funke', text: "Nobody has used this channel in six years. Who is this?" },
      { typ: 'sicher' },
      { typ: 'funkweg', wer: 'kanal9', sekunden: 95, radius: 13, text: 'No marker – listen to channel 9', punkte: [
        { ort: [48.8, -181.4], sag: 'Good. Broadcast House on your right. Now east. Two Walkers at the Exchange – go through, do not stop.' },
        { ort: [171.2, -122], gegner: { laeufer: 2 }, sag: 'Exchange Hall. You breathe too fast. Count your steps. Now south, to the police.' },
        { ort: [137.5, -47], gegner: { laeufer: 2 }, sag: 'You are there. Knock. Wait three seconds.' }],
        zuSpaet: 'Too late. Back to the last corner. We go again, calmly.',
        dabei: [{ wer: 'kanal9', text: 'Police HQ falls in four minutes. The straight road is closed. I will call out the way. Run.' }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [137.5, -47], sekunden: 50, zugleich: 9, gegner: { laeufer: 14, spaeher: 3 }, landen: true, text: 'Hold the steps of the Police HQ',
        ereignis: [{ was: 'polizei', ziel: [137.5, -47], von: [[140, -38], [130, -40]] }],
        tipp: 'Stay near the steps. The officers hold the door, you hold the street.',
        dabei: [
          { wer: 'hartmann', text: "Funke?! Every line is dead!" },
          { wer: 'kanal9', text: 'Left flank is thin. Close it.', bei: 30 },
          { wer: 'hartmann', text: "Keep them off the steps!", bei: 14 }] },
      { typ: 'funk', wer: 'kanal9', text: 'All out. Nobody missing. Good work, Funke.' },
      { typ: 'warte', sekunden: 3 },
      { typ: 'funk', wer: 'funke', text: 'I never told you my name.' },
      { typ: 'funk', wer: 'hartmann', text: "Who was that? ...I know that sentence. That's what they said at every fire. That's what they said before Hall 4." },
      { typ: 'funk', wer: 'mara', text: "You're back! ...Channel nine? That was Konrad's channel. Only ever Konrad's." },
    ],
  },

  // Live Wire (Volta's first mission): Nour alone in the West Substation; a mast charges her, KERN's perfect grid enchants her – and then a whole quarter goes dark.
  {
    id: 'livewire', kapitel: 2, titel: 'Live Wire', lichthafen: true, schnitt: true, held: 'volta', belohnung: 'volta', start: [-379.9, 66.4], blick: [-367.6, 160], zeit: 'nacht', licht: 'stromlos', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'oskar', text: "Nour, I'm stuck behind a barricade at City Hall. The west feed is yours tonight. You know every wire in there.", ereignis: [{ was: 'held', id: 'volta' }, { was: 'ruhig' }], waffen: 'keine' },
      { typ: 'nutze', ort: [-379.9, 66.4], radius: 6, sekunden: 1.2, taste: 'Close the main breaker', text: 'Close the main breaker by hand',
        dabei: [{ wer: 'nour', text: "Main breaker's hot. That's not us. Oskar, somebody else is on this line." }],
        wirkung: [{ was: 'beben', stark: 1.1, dauer: 1.6 }, { was: 'ladung' }] },
      { typ: 'film', waffen: 'alle', schnitte: [
        { von: [-372, 9, 78], nach: [-376, 4, 72], blick: [-379.9, 1.6, 66.4], dauer: 6.5, titel: ['LIVE WIRE', 'Nour Haddad · grid fitter'], funk: { wer: 'nour', text: "Oskar? I touched it. I touched forty thousand volts and I'm... I'm still standing." } },
        { von: [-392, 22, 84], nach: [-350, 34, 120], blick: [-300, 2, 140], dauer: 5, funk: { wer: 'kern', text: 'New conductor detected. Welcome to the grid.' } }] },
      { typ: 'kampf', ort: [-373.3, 63], gegner: { laeufer: 6 }, zuFuss: [14, 26], text: 'It crackles in your hands – let it out',
        tipp: 'Hold the lightning on one of them and it jumps to the rest. Do not stand still.',
        dabei: [{ wer: 'oskar', text: "Not at the transformer, kid!" }] },
      { typ: 'sicher' },
      { typ: 'nutze', ort: [-367.6, 160], radius: 5, sekunden: 1, taste: 'Switch on Customs Yard', text: 'Fly south – wake up the Customs Yard', wirkung: [{ was: 'lichter', ort: [-367.6, 160], n: 34 }],
        dabei: [
          { wer: 'nour', text: "I can see it, Oskar. The whole grid. He moves the load before it even peaks. It's... it's beautiful." },
          { wer: 'kern', text: 'Loss: zero point three percent. No one will ever freeze again.' }] },
      { typ: 'kampf', ort: [-300, 175], gegner: { laeufer: 6, spaeher: 2, reparateur: 1 }, landen: true, text: 'They come for the switch box – keep them off',
        dabei: [{ wer: 'oskar', text: "Green light repairs! Fry it first!" }] },
      { typ: 'funk', wer: 'kern', text: 'Old Shipyard: ninety-one residents. Consumption without benefit. Disconnected.', ziel: 'Something just went dark in the east', ereignis: [{ was: 'lichter', ort: [-233.9, 176.2], aus: true }] },
      { typ: 'funk', wer: 'nour', text: 'Ninety-one— there are people on those stairs! He just... crossed them out. To save a third of a percent.' },
      { typ: 'sicher' },
      { typ: 'nutze', ort: [-233.9, 176.2], radius: 5, sekunden: 3, taste: 'Push the lever up by hand', text: 'Turn the Old Shipyard back on – by hand', wirkung: [{ was: 'lichter', ort: [-233.9, 176.2], n: 60, r: 60 }, { was: 'beben', stark: 0.4, dauer: 0.8 }],
        dabei: [
          { wer: 'oskar', text: "There's a hand lever. Red. Nobody has touched it in thirty years. It'll fight you." },
          { wer: 'nour', text: 'Then it fights me.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-233.9, 176.2], gegner: { laeufer: 9, spaeher: 2, schildtraeger: 1 }, landen: true, text: 'Defend the lever and the lights' },
      { typ: 'funk', wer: 'oskar', text: 'Look up, kid. Windows. One after the other. You did that. Not him.' },
      { typ: 'warte', sekunden: 3 },
      { typ: 'funk', wer: 'nour', text: "So quiet. Everything runs exactly right out there. ...I know I shouldn't like it, Oskar." },
    ],
  },

  // Buried (rescue with the excavator): a landing pod buries Ruiz and Teo under the fish market wall; Jonas gets his machine.
  {
    id: 'verschuettet', kapitel: 2, titel: 'Buried', lichthafen: true, schnitt: true, start: [-60, 190], blick: [-28, 190], zeit: 'tag', wetter: 'trocken',
    andenken: [{ id: 'ball', ort: [-44, 186], name: 'Tom Aalders', text: "A tennis ball. Bitten by a dog." }],
    schritte: [
      { typ: 'funk', wer: 'mara', text: "Jonas, a pod just came down on the quay road. A works crew was sheltering behind the wall there. Yellow vests.", ereignis: [{ was: 'beben', stark: 1.4, dauer: 1.8 }, { was: 'brand', orte: [[-12, 199, 1.2, 3]], rauch: 5 }] },
      { typ: 'geh', ort: [-28.1, 191.9], radius: 9, text: 'Run to the collapsed wall', dabei: [{ wer: 'teo', text: "Is somebody there? We're under here! Ruiz isn't talking anymore!" }] },
      { typ: 'kampf', ort: [-28.1, 191.9], gegner: { laeufer: 7, spaeher: 1 }, zuFuss: [14, 28], text: 'Clear the street around the rubble' },
      { typ: 'funk', wer: 'funke', text: "That's my excavator. They parked it right next to the wall. ...Teo, cover your heads. I'm coming in with the big one." },
      { typ: 'sicher' },
      { typ: 'bagger', ort: [-28.1, 191.9], halden: [[-34, 193, 0], [-25, 188, 0], [-18, 194, 0]], gegner: { laeufer: 16 }, zugleich: 6, takt: 6, luft: 130, erstickt: { wer: 'mara', text: 'Their air is gone! Back to the machine, Jonas – again, faster!' }, text: 'Dig Teo and Ruiz out with the shovel',
        ereignis: [{ was: 'ruhig' }], taste: { k: ['LMB'], t: 'Swing the shovel – rubble and robots' },
        retten: [null, { wer: 'teo', ort: [-25, 188, 0], blick: -0.6 }, { wer: 'ruiz', ort: [-18, 194, 0], blick: -1.4 }],
        zeilen: [{ wer: 'funke', text: "Nobody here! Keep knocking, Teo!" }, { wer: 'teo', text: "Light! Ruiz is further in!" }, { wer: 'ruiz', text: "You are late, Jonas." }],
        dabei: [{ wer: 'mara', text: "Walkers! Use the shovel!" }] },
      { typ: 'funk', wer: 'ruiz', text: "Hall 4 had to be gone in two days back then. Brask paid double. I never asked why.", ereignis: [{ was: 'pose', id: 'teo', pose: 'steh' }, { was: 'pose', id: 'ruiz', pose: 'steh' }] },
      { typ: 'funk', wer: 'funke', text: 'Then start asking now, Ruiz. Out loud. To Hartmann.' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-28.1, 191.9], gegner: { laeufer: 9, schildtraeger: 2, spaeher: 2 }, landen: true, text: 'Cover the two until they are off the quay',
        ereignis: [{ was: 'gang', id: 'teo', nach: [-90, 190, 0], tempo: 2.6, weg: true }, { was: 'gang', id: 'ruiz', nach: [-90, 192, 0], tempo: 2.2, weg: true }],
        tipp: 'Shields face you. Get around them or break them open with the axe.',
        dabei: [{ wer: 'mara', text: "Big shields! Get around them!" }] },
      { typ: 'funk', wer: 'mara', text: "Both at the hospital, both cursing. Good sign with builders. ...What did Brask hide in Hall 4, Jonas?" },
    ],
  },

  // Mast Fall (boss: the Polier): three jamming masts at Customs Yard feed a foreman of the Legion; cut them, then the axe duel. It dies with Wendt's closing words.
  {
    id: 'mastfall', kapitel: 2, titel: 'Mast Fall', lichthafen: true, schnitt: true, start: [-300, 175], blick: [-367, 160], zeit: 'abend', wetter: 'trocken',
    andenken: [{ id: 'kamm', ort: [-330, 172], name: 'Ewa Kowalski', text: "A silver comb, still in its case." }],
    schritte: [
      { typ: 'funk', wer: 'kanal9', text: 'Funke. The swarms have a foreman. It stands at Customs Yard under three masts. Without it they are only tin.' },
      { typ: 'kampf', ort: [-320, 170], gegner: { laeufer: 8, rufer: 1 }, zuFuss: [14, 30], text: 'Fight your way to Customs Yard',
        tipp: 'The orange one calls for help. Shut it up first.',
        dabei: [
          { wer: 'mara', text: "The orange one calls friends!" },
          { wer: 'kanal9', text: 'Behind you, Funke.' }] },
      { typ: 'funk', wer: 'funke', text: 'And you, channel nine? Do you ever fight, or do you only talk?' },
      { typ: 'funk', wer: 'kanal9', text: 'I am working on it.' },
      { typ: 'sicher' },
      { typ: 'geh', ort: [-355, 163], radius: 9, text: 'Enter Customs Yard' },
      { typ: 'film', schnitte: [
        { von: [-346, 7, 176], nach: [-352, 3, 168], blick: [-367.6, 2, 160], dauer: 4.5, titel: ['THE POLIER', 'Foreman of the Steel Legion'], funk: { wer: 'polier', text: 'Work site closed. Unauthorised persons will be removed.' } }] },
      { typ: 'endkampf', art: 'polier', name: 'The Polier', titel: 'Foreman of the Steel Legion', ort: [-367.6, 160], leben: 1500, ruestung: 400, tempo: 3.4, masten: [[-380, 150], [-356, 150], [-368, 176]],
        begleit: { laeufer: 12 }, zugleich: 4, takt: 9, text: 'Bring down the Polier',
        zeilen: { 99: { wer: 'mara', text: "Shield's gone! Axe, Jonas!" }, 45: { wer: 'polier', text: "Delay will be corrected." } },
        tipp: 'It does not feel a thing while a mast still feeds it. Masts first, then the axe: turn your guard to its arrow.',
        dabei: [{ wer: 'mara', text: "The masts feed it! Cut them!" }] },
      { typ: 'funk', wer: 'polier', text: 'Situation secured. ...All hands... home.' },
      { typ: 'warte', sekunden: 4 },
      { typ: 'funk', wer: 'funke', text: "That's how Konrad ended every call. Word for word. Mara – why does a machine say that?", ereignis: [{ was: 'auto', modell: 'limo', von: [-352, 178, 0], nach: [-260, 176, 0], tempo: 12 }] },
      { typ: 'funk', wer: 'mara', text: "...I don't know, Jonas. Look, a car, no lights. Someone sat there and watched the whole fight." },
      { typ: 'funk', wer: 'velden', text: 'Impressive losses, Mr Brask. My buyers do not mind losses. They mind waiting. Drive on.' },
    ],
  },
];
