// Die Kampagne: Sprecher, Kapitel und Missionen. Orte sind [x, z] in Metern; Avenues liegen bei x = −232, −116, 0, 116, 232
// (3 AV … 7 AV), Straßen bei z = −154, −77, 0, 77, 154 (W 40 ST … W 44 ST, Norden ist −z). Geprüft wird alles von pruefe()
// in kampagne.js (tests/kampagne.test.mjs); Umfang und Aufbau zählt tests/kampagne_inhalt.test.mjs nach.
// Die Texte (Funk, Aufträge, Titel) sind englisch; Schlüssel, Kennungen und Roboter-Arten bleiben unverändert.
//
// Die Stadt (Kreuzung -> Name), so wie die Funksprüche sie nennen (englisch: Tech Museum, Market Hall, Central Station,
// Wave 44 Broadcast House, Brask Tower, West Substation, Station 9, City Hall, Linden Park, St. Florian Medical Center,
// Star Theater, Plaza of Lights, Mint Square, Lock Gate, Theater District, Bell Court, Police HQ, Exchange Hall,
// Old Shipyard, Pier 3, Fish Market, Customs Yard, Container Yard):
//            3 AV (−232)        4 AV (−116)       5 AV (0)            6 AV (116)           7 AV (232)
//   W 40 ST  Technikmuseum      Markthalle        Zentralstation      Funkhaus Welle 44    Brask-Turm
//   W 41 ST  Umspannwerk West   Wache 9           Rathaus             Park, Nordwest-Ecke  Park, Nordost-Ecke
//   W 42 ST  Klinikum           Sternentheater    Platz der Lichter   Park, Südrand        Münzplatz
//   W 43 ST  Schleusentor       Theaterviertel    Glockenhof          Polizeipräsidium     Börsenhalle
//   W 44 ST  Alte Werft         Kai 3             Fischmarkt          Zollhof              Containerhof
// Lindenpark: Block zwischen 6 AV / 7 AV und W 41 ST / W 42 ST (Nordtor [174, −77], Osttor [232, −40], Südtor [174, 0]).
// Hafen: die ganze W 44 ST. Bankenviertel: 7 AV von W 42 ST bis W 43 ST. Theaterviertel: 4 AV von W 42 ST bis W 43 ST.
//
// Die Handlung in einem Satz je Kapitel:
//   1 Die Stahllegion landet, der Architekt meldet sich auf allen 400 Bildschirmen; Funke, Mara, Hartmann und Benno finden zusammen.
//   2 Störsender nehmen der Stadt Strom und Stimme; auf Wendts alter Frequenz lotst ein Fremder, der zu viel weiß.
//   3 Der Fremde ist Compass, ein übergelaufener Läufer; aus dem Koloss spricht KERN mit Wendts Stimme.
//   4 KERN ordnet die Stadt, und sie funktioniert besser als je zuvor; Jonas findet Maras Unterschrift und geht.
//   5 Brask gesteht, Jonas kehrt zurück, Compass trägt den Störtakt ins Netz und wird gelöscht.
//   6 Die Stadt zündet Laternen an; Jonas geht gegen den Zielmarker zurück ins Feuer und holt Wendt heraus.
//
// Regeln für die Texte: Niemand benutzt ein Pronomen für Funke (immer "Funke", "du" oder "Sie"). Funk höchstens 170 Zeichen,
// Auftrag höchstens 70. Zeilen in "dabei" laufen nebenher – nur so viele, wie in den Schritt passen (sonst reden sie in den
// nächsten Funkspruch hinein; der Inhalts-Test spielt das mit einem zügigen Spieler nach).
// Namen (englisch): Zirkel = Compass, Benno Kranich = Benny Crane, Welle 44 = Wave 44, Der Architekt = The Architect,
// Keks = Biscuit; Koloss-Namen: Grundstein = Cornerstone, Richtfest = Topping Out, Schlussstein = Keystone, Fundament = Foundation.
import { KAPITEL2 } from './kapitel2.js';
import { KAPITEL3 } from './kapitel3.js';
import { KAPITEL4 } from './kapitel4.js';
import { KAPITEL5 } from './kapitel5.js';
import { KAPITEL6 } from './kapitel6.js';
export const SPRECHER = {
  mara: { name: 'Mara', farbe: '#3fd0ff' },                 // Mara Lindqvist, Technikerin, Stimme im Ohr
  funke: { name: 'Funke', farbe: '#ffc531' },               // der Held; früher bei der Feuerwehr (Wache 9)
  hartmann: { name: 'Hartmann', farbe: '#8fb0ff' },         // Hauptkommissar der Polizei
  benno: { name: 'Wave 44', farbe: '#ff9248' },             // Benno Kranich, Radiomoderator
  zirkel: { name: 'Compass', farbe: '#9be37a' },            // Einheit Z-7, ein übergelaufener Läufer
  architekt: { name: 'The Architect', farbe: '#ff5468' },   // Cornelius Brask, Erbauer der Stahllegion
  kern: { name: 'KERN', farbe: '#e4e4f0' },                 // die Maschinen-Intelligenz hinter der Legion
  // chapter 1 bystanders (bible): the 44 driver is Willi, the inspector is Hartmann – both not named yet
  fahrer: { name: 'Bus driver', farbe: '#ffd166', rand: true },
  kommissar: { name: 'Inspector', farbe: '#8fb0ff', rand: true },
  schirm: { name: 'Plaza screen', farbe: '#f0f0f0', rand: true },
  oskar: { name: 'Oskar Lenz', farbe: '#ffd27a' },
  brask: { name: 'Cornelius Brask', farbe: '#f2b82a', rand: true },   // Brask Bau's founder on the site screens (prologue)
  ruiz: { name: 'Ruiz', farbe: '#f2b84b', rand: true },     // (only in the prologue so far)                  // site foreman, Brask Bau building site (prologue): rough but warm
  teo: { name: 'Teo', farbe: '#9fd3a0', rand: true },       // young worker on the site (prologue)        // grid technician, Lighthaven Power (chapter 1, mission 2)
  bauro: { name: 'Brask Bau unit', farbe: '#f2b82a', rand: true },   // the site's worker robots (prologue): helpful, polite – before they turn
  laeufer: { name: 'Walker', farbe: '#ff9a4a', rand: true },   // the Legion's clearance crews: polite
  kanal9: { name: 'Channel 9', farbe: '#9be37a', rand: true },   // the stranger on Wendt's old frequency (Compass, before anyone knows it)
  wendt: { name: 'Konrad Wendt', farbe: '#ffb46a' },        // shift leader of Station 9; his copy without fear became KERN
  jonas: { name: 'Jonas', farbe: '#ffc531', rand: true },   // young Funke in Wendt's memories
  aiko: { name: 'Aiko', farbe: '#ff8fa8', rand: true },     // paper artist, later Origami: a crane for each of the 212 (from Quiet Streets on)
  emil: { name: 'Emil', farbe: '#f5c542', rand: true },     // beekeeper, the very first upload, Schwarm: many heads in one body (from Keystone on)
  velden: { name: 'Dr. Velden', farbe: '#c08aff', rand: true },   // the investor in the dark car
  polier: { name: 'The Polier', farbe: '#ff5a3a', rand: true },   // foreman of the Legion (Mast Fall)
  nour: { name: 'Nour Haddad', farbe: '#7fd6ff', rand: true },  // young fitter in the control room – later Volta (first meeting only)
};

export const KAPITEL = ['Tin in the Sky', 'Radio Silence', 'Steel Rain', 'Order', 'The Tower', 'City Without a Blueprint'];

export const MISSIONEN = [
  // ───────────────────────────── Kapitel 1: Blech am Himmel ─────────────────────────────

  // 0 · Day Shift (Prolog, Justin 10 Dec): Jonas has quit the fire brigade and works the early shift on a Brask Bau site on Plaza
  //     Street – they are building the festival stage. Starts without a weapon; the robots carry, weld and mix. One stares at him,
  //     then they malfunction one by one. The fire axe from the cabinet, Teo freed, the demolition unit in a duel. Mara takes the core.
  //     Ends in the afternoon with the screen: "Malfunction. Please stay calm." (more story missions follow later)
  {
    id: 'tagschicht', kapitel: 1, prolog: true, titel: 'Day Shift', lichthafen: true, start: [0, 70], blick: [0, 130], zeit: 'tag', wetter: 'trocken',
    // tutorial, second version (Justin, 29 Dec: the first one was "absolutely awful" – look at other games):
    // like Doom and Titanfall 2 it moves from the first second, like Half-Life every key is needed for something that is
    // happening right now, one key at a time, shown as a key cap (taste) – never a chore, never a wall of text.
    // The radio talks while you move (dabei), not while you stand. The first duel strikes come in slow motion.
    schritte: [
      // opening shot (29 Dec, "a great intro and cutscenes"): from the sea over the harbour, down Plaza Street, onto the site
      { typ: 'film', waffen: 'keine', ereignis: [{ was: 'baustelle', ort: [0, 105] }, { was: 'mischer', an: false }],
        schnitte: [
          { von: [60, 34, 360], nach: [30, 26, 280], blick: [0, 12, 120], blick2: [0, 8, 100], dauer: 6, titel: ['LIGHTHAVEN', 'Six years after the harbour fire'],
            funk: { wer: 'benno', text: 'Wave 44, good morning Lighthaven! Festival of Lights tonight – Brask Bau is building the stage on Plaza Street as we speak.' } },
          { von: [-26, 16, 30], nach: [-12, 11, 62], blick: [0, 5, 105], dauer: 4.5 },
          { von: [9, 5, 84], nach: [0, 1.75, 70.5], blick: [0, 3, 110], blick2: [0, 1.7, 130], dauer: 3.5, titel: ['DAY SHIFT', 'Jonas Funke · excavator driver'] }] },
      { typ: 'geh', ort: [3.5, 106.6], radius: 3, text: 'The mixer is jamming – get over there',
        taste: [{ k: ['W', 'A', 'S', 'D'], t: 'Move' }, { k: ['Shift'], t: 'Sprint' }],
        ereignis: [{ was: 'gruss', nr: 0 }, { was: 'starren', nr: 3 }],
        dabei: [
          { wer: 'ruiz', text: 'Mixer is yours today. Big green button. Try not to pour it on my boots.' },
          { wer: 'bauro', text: 'Good morning, Jonas! Unit C-4, carrying. Please mind the girder.' },
          { wer: 'ruiz', text: "See that one? Stopped dead yesterday and stared at me for a full minute. They've been weird all week." }] },
      { typ: 'lerne', was: 'kraft', ort: [3.5, 107.4], nah: 3.5, wirkung: [{ was: 'mischer', an: true }], text: 'Kick the mixer back on – the green button', sekunden: 25,
        taste: { k: ['E'], t: 'Use' } },
      { typ: 'funk', wer: 'teo', text: "Ruiz! It won't let go – it's got my arm! Ruiz!", ereignis: [{ was: 'sirene', an: true }] },
      { typ: 'funk', wer: 'ruiz', text: "That's not in its program! Jonas – the fire cabinet by the trailer, the red one!" },
      { typ: 'sammle', was: 'axt', orte: [[-2.6, 87, 1.2]], text: 'Fire cabinet by the trailer – grab the axe', dabei: [
        { wer: 'funke', text: 'Station 9. They still engrave them.' }] },
      { typ: 'kampf', ort: [0, 95], gegner: { laeufer: 1 }, vorhanden: true, text: 'Get it off Teo',
        taste: { k: ['LMB'], t: 'Strike' }, ereignis: [{ was: 'fehlfunktion', nr: 0 }] },
      { typ: 'sammle', was: 'bewohner', orte: [[2.5, 96, 0, 'Teo', 'Thanks, man. I thought it was going to fold me in half.']], text: 'Help Teo up' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [0, 112], gegner: { laeufer: 2 }, vorhanden: true, text: 'Two more turn – let them close in, then sweep',
        taste: { k: ['RMB'], t: 'Heavy sweep – hits everything around you' },
        ereignis: [{ was: 'fehlfunktion', nr: 1 }, { was: 'fehlfunktion', nr: 2 }] },
      { typ: 'kampf', ort: [2, 117], gegner: { laeufer: 1 }, vorhanden: true, lehre: 'duell', text: 'The demolition unit – block its strikes',
        ereignis: [{ was: 'fehlfunktion', nr: 4, ruestung: 160 }],
        tipp: 'Watch the arrow when it winds up and turn your guard that way. Then hit where its red guard is not.' },
      { typ: 'funk', wer: 'mara', text: "Don't touch that core – let me. Mara. I fix things in the old Station 9. ...Same core as the others. All of them." },
      { typ: 'funk', wer: 'ruiz', text: 'You moved like a firefighter out there.' },
      { typ: 'funk', wer: 'funke', text: 'Used to be.' },
      { typ: 'funk', wer: 'mara', text: "Keep the axe, Jonas. I'll keep the core. Something tells me we'll both need them.", waffen: 'alle',
        ereignis: [{ was: 'bauschirm', zeilen: ['MALFUNCTION', 'PLEASE STAY CALM'] }, { was: 'sirene', an: false }] },
    ],
  },

  // ── Kapitel 1 after the big story draft (Justin, 10 Dec: KERN = Konrad Wendt; only hinted at in chapter 1) ──

  // 1 · Malfunctions: three incidents – robots "bringing people to safety" who do not want to go. They knock, wait three
  //     seconds, clear two by two, one covering the corner – the way the fire brigade did it. The first axe duel.
  {
    id: 'malfunctions', kapitel: 1, titel: 'Malfunctions', lichthafen: true, start: [0, 60], zeit: 'tag', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: "Three more calls since noon, Jonas. Robots 'escorting' people out of their homes. Nobody asked them to. Bell Court first.", waffen: 'axt' },
      { typ: 'geh', ort: [54, -53], text: 'Run to Bell Court – a robot is clearing a house', dabei: [
        { wer: 'benno', text: 'Wave 44: little malfunctions all over town today. Brask Bau says: stay calm, stay inside, the units are being updated.' },
        { wer: 'mara', text: "Bell Court, number six. An old lady called it in – a robot knocking on her door. Knocking, Jonas. Politely." }] },
      { typ: 'kampf', ort: [54, -53], gegner: { laeufer: 3 }, zuFuss: [10, 20], text: 'Stop the robots clearing Bell Court',
        ereignis: [{ was: 'klopfen', ort: [60.5, -47.5, 0], blick: 3.14 }] },
      // the burning car on the way to the Market Hall: placed before the safe point, so a retry never doubles it
      { typ: 'funk', wer: 'funke', text: "Knock, wait three seconds, clear two by two – one covers the corner. Mara, that's how we cleared buildings.",
        ereignis: [{ was: 'rettung', ort: [-13.1, -187.3] }] },
      { typ: 'sicher' },
      { typ: 'funk', wer: 'mara', text: "Market Hall next – they're rounding up the stallholders. And Jonas... a car just hit a lamppost on your way. It's burning." },
      { typ: 'geh', ort: [-13.1, -187.3], radius: 2.5, text: 'A car is burning on the way – pull the driver out', dabei: [
        { wer: 'funke', text: 'Engine fire. Door is jammed. Somebody is still next to it.' },
        { wer: 'mara', text: 'Stay right beside them, Jonas – pull!' }] },
      { typ: 'geh', ort: [-62, -190], text: 'Run on to the Market Hall – the stallholders', dabei: [
        { wer: 'brask', text: 'Six years ago this harbour burned. Lighthaven will never build on luck again. Never again two hundred and twelve.' }] },
      { typ: 'kampf', ort: [-62, -190], gegner: { laeufer: 3 }, zuFuss: [10, 22], text: 'Get the robots off the stallholders',
        ereignis: [{ was: 'leute', ort: [-61.9, -190.7], n: 5, r: 3.5 }] },
      { typ: 'funk', wer: 'mara', text: "Last one is at the Star Theater. One of them is a demolition unit – armour plates, a shield arm. Careful, Jonas.",
        ereignis: [{ was: 'evakuieren', nach: [-37.7, -189.4] }] },
      { typ: 'geh', ort: [-214, -53], text: 'To the Star Theater', dabei: [
        { wer: 'benno', text: "Wave 44 again. Callers say someone with an axe is fighting the robots. If that's you – thank you. And please be careful." }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-214, -53], gegner: { laeufer: 3 }, zuFuss: [8, 14], ruestung: 170, text: 'The armoured one – read its strikes, block, parry',
        tipp: 'Its guard glows red – strike where it is not. When it winds up, turn your guard into its strike. Turn late for a parry.' },
      { typ: 'funk', wer: 'funke', text: 'They all do it the same way, Mara. Like somebody taught them.' },
      { typ: 'funk', wer: 'mara', text: "...Bring the axe to Station 9. I'll put the kettle on." },
    ],
  },

  // 2 · Back to Station 9: Jonas has not been inside since the fire. Mara's workshop. The board with the 212 names and Wendt's
  //     helmet (Mara goes quiet). The first rifle from the core, the yard to try it. Hartmann. At nightfall the robots come.
  {
    id: 'station9', kapitel: 1, titel: 'Back to Station 9', lichthafen: true, start: [-220, 100], zeit: 'abend', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: "Station 9. My workshop now. Come in, Jonas. It's been a while, hasn't it?", waffen: 'axt' },
      { typ: 'geh', ort: [-220, 83], radius: 4, text: 'Walk into Station 9' },
      { typ: 'funk', wer: 'mara', text: "Give me a few minutes with that core. Look around – just don't watch me, it makes me nervous." },
      { typ: 'warte', sekunden: 20, ziel: 'Look around Station 9 while Mara works on the core', dabei: [
        { wer: 'funke', text: 'Six years. It still smells like smoke and coffee. ...The board. Two hundred and twelve names.' },
        { wer: 'funke', text: "And Wendt's helmet. He gave me the name, you know. 'Funke – you always catch first.'" },
        { wer: 'mara', text: '...I know who he was, Jonas.' }] },
      { typ: 'setze', waffen: 'alle', frei: ['wendt', 'zweit'] },
      { typ: 'funk', wer: 'mara', text: "Done. A fire-hose body with their heart inside. Try it on the old training dummies out front – keep hitting till it sparks." },
      // [x, z, 0]: kept as placed (two of the three used to snap onto the same street point)
      { typ: 'zerstoere', was: 'puppe', orte: [[-232, 82, 0], [-226, 86, 0], [-209, 86, 0]], leben: 160, text: 'Shoot the old training dummies out front',
        taste: [{ k: ['1'], t: 'Rifle' }, { k: ['LMB'], t: 'Fire' }] },
      { typ: 'lerne', was: 'zweit', text: 'Keep firing until the barrel glows and sparks', sekunden: 25, taste: { k: ['RMB'], t: 'Vent the heat – a blast' } },
      { typ: 'funk', wer: 'hartmann', text: 'Chief Inspector Hartmann. So you are the excavator driver who takes robots apart with an axe.' },
      { typ: 'funk', wer: 'funke', text: 'They were dragging people out of their homes.' },
      { typ: 'funk', wer: 'hartmann', text: "That is my job, Mr Funke. Not yours. Next time I find you on a scene, I'll arrest you." },
      { typ: 'sicher' },
      { typ: 'setze', zeit: 'nacht' },
      { typ: 'halte', ort: [-220, 83], sekunden: 45, gegner: { laeufer: 5 }, zuFuss: [18, 30], text: 'Night falls – robots close in on Station 9. Hold the gate',
        dabei: [
          { wer: 'mara', text: 'They tracked the core! They want it back!' },
          { wer: 'funke', text: 'Then they can come and get it.' }] },
      { typ: 'funk', wer: 'mara', text: "They came for the core, Jonas. Whatever is inside it – it's calling them home. To the depot." },
    ],
  },

  // 3 · The Depot: sneaking into Brask Bau's harbour depot with Mara. Rows of robots, all with the same core.
  //     A file: "Project KERN – Donor: K.W." Jonas reads it and does not understand yet. Mara does. Alarm, escape.
  {
    id: 'depot', kapitel: 1, titel: 'The Depot', lichthafen: true, schnitt: true, start: [240, 196], blick: [276, 222], zeit: 'nacht', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: "Brask Bau's depot. Every unit comes here for its 'update'. Stay out of their lights, Jonas.", waffen: 'alle',
        ereignis: [{ was: 'reihen', ort: [276, 222], nx: 8, nz: 5, abstand: 2.4, blick: 3.14 }] },
      { typ: 'schleiche', ort: [279, 214], radius: 3.5, text: 'Sneak into the depot – stay out of the red light',
        wachen: [[262, 204, 0.4, 0.8, 0], [272, 196, -1.2, 0.7, 2], [286, 205, 3.6, 0.9, 1]],
        tipp: 'Wait for the light to pass. Then move. Slowly. Buildings and containers block their view.' },
      { typ: 'funk', wer: 'funke', text: 'Mara... there are hundreds of them. All switched off. All the same core.' },
      { typ: 'sammle', was: 'akte', orte: [[282, 226, 0, 'Brask Bau file', 'PROJECT KERN – Donor: K.W. – Integration 98 % – Units: 400']], text: 'Find out what they are building – the file by the robot rows' },
      { typ: 'funk', wer: 'funke', text: "Project KERN. Donor: K.W. What kind of donor does a machine need?" },
      { typ: 'funk', wer: 'mara', text: '...Jonas. We need to go. Now.' },
      { typ: 'funk', wer: 'laeufer', text: 'Intruder. Please remain where you are. You will not be harmed.' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [268, 205], gegner: { laeufer: 4, spaeher: 1 }, zuFuss: [10, 22], text: 'Alarm! Fight your way out of the depot' },
      { typ: 'geh', ort: [200, 190], text: 'Escape along the quay', dabei: [{ wer: 'mara', text: "Left, along the water! Don't look back!" }] },
      { typ: 'funk', wer: 'mara', text: "We're out. ...The dark minute starts in an hour. Meet me on the pier, Jonas. I don't want to watch it alone tonight." },
    ],
  },

  // 1 · Blech am Platz (Justin, 9 December): the night of the invasion. Funke stands on the Harbor Front; something huge wades
  //     toward the harbour, transport drones full of robots fly in, the sirens wail, the harbour guns fire and bring two down.
  //     Then the power fails, the drones drop their robots on the Plaza of Lights, and Funke holds the crowd until the police come.
  //     Bauform: einführen (Hafen, Anflug), vertiefen (Stromausfall, Lauf zum Platz), drehen (Abwurf mitten in die Menge), abschließen (Polizei).
  {
    id: 'blech', kapitel: 1, titel: 'Lights Out', lichthafen: true, schnitt: true, start: [32, 224, 0.4], blick: [20, 420],   // on the pier: nothing between you and the water (Justin, 10 Dec)
    zeit: 'nacht', licht: 'fest', wetter: 'trocken',   // licht fest: the Lights Festival, the whole city lit
    schritte: [
      // tutorial inside the story (Justin, 10 Dec): looking comes with Mara's first line, sprinting with the run to the guns,
      // the rifle's heat with the first Walkers, the pressure tank (E) before the plaza. A key shows only when it is needed.
      { typ: 'funk', wer: 'benno', text: 'Three. Two. One. Lights out, Lighthaven. The dark minute. For the two hundred and twelve.', ziel: 'The dark minute – look at the water',
        ereignis: [{ was: 'invasion', riese: [-140, 1750], von: [30, 1250], halt: [0, 300], n: 36, begleit: 18, tempo: 22 }] },
      { typ: 'funk', wer: 'funke', text: "That's not a ship, Mara. That thing is walking. And the lights in front of it – drones, carrying something.",
        ereignis: [{ was: 'sirene', an: true }, { was: 'flak', orte: [[-150, 196, 14], [-60, 200, 3], [45, 212, 3], [140, 246, 18], [240, 290, 3]], zeiten: [3.5, 6.5, 13, 18], drohnen: 14, erst: 2, dAbstand: 1.3, knalle: 0.6 }] },
      { typ: 'geh', ort: [-56, 196], radius: 10, text: 'Sprint to the flak battery on the quay', dabei: [
        { wer: 'mara', text: "Don't stand there, Jonas. The flak battery on the quay – get to it. Run!" },
        { wer: 'benno', text: 'Wave 44. Folks, something is coming toward the harbour. Something very big.' },
        { wer: 'mara', text: "Sirens. All of them at once. I haven't heard that since the fire." }] },
      { typ: 'warte', sekunden: 40, bis: 'nah', aufPause: true, ziel: 'Watch the guns – count the drones that fall', dabei: [
        { wer: 'funke', text: 'Two down. Two. Out of all of those.' }] },
      { typ: 'setze', zeit: 'stromlos', ereignis: [{ was: 'strom' }] },
      { typ: 'funk', wer: 'mara', text: "The grid's gone – the whole city. They're splitting up, Jonas. Five are turning toward the plaza – the festival crowd is still there.",
        ereignis: [{ was: 'zumPlatz', ort: [0, 0], n: 5, verteilt: [[-300, -150], [250, -120], [-380, 60], [320, 80], [60, -280], [-160, -290]] }] },
      { typ: 'kampf', ort: [-2, 110], gegner: { laeufer: 3 }, landen: true, text: 'Walkers on Plaza Street – keep hitting, the rifle heats up',
        tipp: "Their cores are the only light out there, Jonas. Shoot the orange, then move.",
        dabei: [
          { wer: 'funke', text: "One of them is coming down right in front of me." }] },   // the ring line went with the ring (the rifle glows now)
      { typ: 'geh', ort: [0, 45], radius: 12, text: 'Run up Plaza Street to the Plaza of Lights – people are still there',
        dabei: [
          { wer: 'funke', text: "I'm on my way. How many people?" },
          { wer: 'mara', text: "A few hundred got out. The rest are pressed against the monument. They can't see where to run." }] },
      // Justin, 10 Dec: the goal is the crowd, not the robots – the lost children first
      { typ: 'sammle', was: 'bewohner', orte: [[-12, 12, 0, 'a lost girl', 'I lost my dad when the lights went out.'], [14, -9, 0, 'a boy with a paper lantern', 'Mister, is the dark minute supposed to last this long?']],
        text: 'Find the lost children in the crowd', dabei: [{ wer: 'mara', text: 'Two kids got separated in the dark. Find them before the robots do.' }] },
      { typ: 'sicher' },
      { typ: 'halte', ueberleben: true, ort: [0, 0, 0], radius: 20, sekunden: 60, zugleich: 12, takt: 6, endlos: true, landen: true, schutz: { n: 8, r: 4.6, takt: 4 },
        ereignis: [{ was: 'oskar', ort: [5.2, -1.5], blick: 1.4, duckt: true }],   // Oskar is one of the people at the monument (Justin, 10 Dec)
        gegner: { laeufer: 15 }, text: 'Defend the people at the monument until the police arrive',
        tipp: "They don't shoot the people, Jonas – they take them. A pair at the monument leads someone off. Stop the pair within ten seconds and they come back.",
        dabei: [
          { wer: 'mara', text: "Police are on their way. Two minutes, Jonas. Keep them off those people." },
          { wer: 'hartmann', text: 'Stay down! Behind the monument, all of you!', bei: 50 },
          { wer: 'funke', text: 'They drop five at a time. Shoot the drone and the robots fall with it.', bei: 35 },
          { wer: 'benno', text: "Wave 44, on battery. The plaza is dark. Someone down there is shooting back – and it glows orange.", bei: 15 }] },
      { typ: 'sicher' },
      // the end of the plaza (Justin, 10 Dec): far too many – it should feel lost. Drones from every side, no let-up. At the
      // worst moment (phasen, 30 s left) the police come in with their weapons drawn and fight with you to the end.
      { typ: 'halte', ueberleben: true, ort: [0, 0, 0], radius: 22, sekunden: 65, zugleich: 18, takt: 3, endlos: true, landen: true,
        gegner: { laeufer: 26 }, text: "They're coming from every side – hold on!",
        tipp: 'Stay at the monument and keep moving around it. Throw a tank into the biggest group. The police are coming.',
        phasen: [{ bei: 30, zugleich: 12, takt: 4, text: 'Hold the line together with the police', ereignis: [{ was: 'polizei', ziel: [0, 0], von: [[-3, 44], [5, 50], [-10, 54], [40, 8], [-40, -6]] }] }],
        dabei: [
          { wer: 'mara', text: "Jonas... there are too many. I count forty. Fifty. I can't—" },
          { wer: 'funke', text: 'Then stop counting, Mara.' },
          { wer: 'hartmann', text: 'Lighthaven Police! Weapons free – fire at those machines!', bei: 30 },
          { wer: 'hartmann', text: 'Hold the line! Nobody else goes into a drone tonight!', bei: 12 },
          { wer: 'oskar', text: "Not me, officer. I'm staying. Somebody has to turn the lights back on.", bei: 4 }] },
      // the police lead the people away from the monument (Justin, 10 Dec)
      { typ: 'warte', sekunden: 20, ziel: 'The police lead the people to safety', ereignis: [{ was: 'abzug' }, { was: 'rueckzug' }, { was: 'evakuieren', nach: [2, 150] }, { was: 'oskar', ort: [4, 9], blick: 3.4 }], dabei: [
        { wer: 'mara', text: "The drones are turning back to the sea. Whatever that was – it was a test." },
        // once, so it is clear that Jonas and Funke are the same person (Justin, 10 Dec)
        { wer: 'mara', text: "Jonas Funke. Twelve years at Station 9 and you still run toward the fire. They'll call you Funke again after tonight." },
        { wer: 'hartmann', text: "Mr Funke. ...I'll arrest you tomorrow. Tonight – thank you." }] },
      // the emergency power comes on (zeit) and the Architect shows himself on every screen of the plaza (Justin, 10 Dec)
      { typ: 'funk', zeit: 'nacht', wer: 'architekt', text: 'Lighthaven. Tonight you saw what I can switch off. Tomorrow I will show you what I can switch on.' },
      { typ: 'funk', wer: 'mara', text: "Emergency power's on. And every screen in the city is his now, Jonas. Every robot too." },
    ],
  },

  // 2 · Der lange Weg nach Westen (Justin, 9 December): the power is still out. Grid technician Oskar Lenz (new figure) can restart
  //     the West Substation by hand – Funke walks him there from the Plaza of Lights through the dark city. The drones follow
  //     the dark: the further west, the more robots they drop. At the Substation Funke holds the gate while Oskar works.
  //     Bauform: einführen (Oskar), vertiefen (der Weg, immer mehr Roboter), drehen (er duckt sich, man muss ihn schützen), abschließen (Licht).
  {
    id: 'techniker', kapitel: 1, geparkt: true, titel: 'The Long Way West', lichthafen: true, start: [0, 16], startNah: 40, zeit: 'nacht', wetter: 'trocken',   // startNah: begins on the plaza where mission 1 ended (Justin, 10 Dec)
    schritte: [
      { typ: 'funk', wer: 'mara', text: "Emergency power won't last the night. The West Substation has to be restarted by hand – and the man who can do it is on your plaza." },
      // power cut again: only the screens glow; the transport ships hang over the whole city (Justin, 10 Dec)
      { typ: 'setze', zeit: 'stromlos', ereignis: [{ was: 'kreisen', n: 16, orte: [[-380, 60], [-300, -150], [-200, 40], [-120, -260], [-60, 120], [0, -200], [60, -280], [150, -100], [250, -120], [320, 80], [-250, 160], [120, 140]] }] },
      { typ: 'funk', wer: 'oskar', text: "You're the one with the glowing gun? Oskar Lenz, thirty-one years with Lighthaven Power. I walk, you shoot." },
      { typ: 'funk', wer: 'oskar', text: 'You a firefighter?', dabei: [{ wer: 'funke', text: 'Used to be.' }] },
      // bible: Oskar is no burden – no life bar, he cannot die, the Legion never shoots at him. A Walker pair takes him
      // along politely; Funke has fifteen seconds to get him back. He calls out robots.
      // Simpler (Justin, 10 Dec): no switch boxes, fewer and smaller drops, more time, he keeps up from further away.
      { typ: 'begleite', wer: 'oskar', von: [3, 12], ort: [-381, 66], tempo: 3.4, frist: 15, nah: 24, kaesten: false,
        unterwegs: { alle: 80, start: 2, mehr: 0.25, gegner: ['laeufer', 'laeufer'] },
        text: 'Escort Oskar to the West Substation',
        tipp: 'Stay close to Oskar. If a Walker pair leads him away, shoot one of them – you have fifteen seconds.',
        frei: ['Thank you. My knees thank you too.', "That's twice. I'm buying you a beer when this is over.", 'Right. Where were we? West.'],
        dabei: [
          { wer: 'oskar', text: "West along the old tram line. Don't worry about me, I've walked this street in worse." },
          { wer: 'mara', text: "The drones are following the dark, Jonas. Every block you go west, more of them come down." },
          { wer: 'oskar', text: 'Left at the Star Theater. My first date was in there. She fell asleep in the second act.' },
          { wer: 'oskar', text: "Mrs Albers, third floor. I read her meter for twenty years. She's waving." }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [-381, 66], radius: 22, sekunden: 45, zugleich: 7, takt: 7, endlos: true, landen: true,
        gegner: { laeufer: 4 }, text: 'Hold the Substation gate while Oskar restarts the grid',
        tipp: 'Stay at the gate. Oskar needs forty-five seconds – the drones will keep coming until the lights are on.',
        dabei: [
          { wer: 'oskar', text: 'Breaker one... breaker two... come on, old girl.' },
          { wer: 'mara', text: 'Forty-five seconds, Jonas. Then the whole west side has light again.' },
          { wer: 'oskar', text: "Whoever wired this in 1987 owes me a beer. And an apology.", bei: 27 },
          { wer: 'oskar', text: 'Last one. Cover your eyes, Funke – when she comes back, she comes back bright.', bei: 9 }] },
      { typ: 'setze', zeit: 'nacht', schirme: 'an', ereignis: [{ was: 'rueckzug' }, { was: 'abzug' }, { was: 'film', ziel: [60, 140], hoch: 30, dauer: 4.2, dunkel: 1.2 }] },
      { typ: 'funk', wer: 'mara', text: 'There it is. Lighthaven is back on the grid – street by street, all the way to the harbour.' },
      // bible: who sits in the control room – Nour Haddad, later Volta (first meeting, not playable yet)
      // Nour stands at the switchgear (a real figure now); blue sparks jump to her hands – the first hint of Volta
      { typ: 'funk', wer: 'oskar', text: 'Haddad. Who told you to hand over the grid?',
        ereignis: [{ was: 'figur', ort: [-385, 71], blick: 2.6, farbe: 0x2f6fb0 }, { was: 'funken', ort: [-386.5, 69.5, 1.3], dauer: 14, farbe: [0.6, 0.8, 1.0] }] },
      { typ: 'funk', wer: 'nour', text: "The order had the right form. It said 'for the festival blackout'. I signed in two seconds." },
      { typ: 'funk', wer: 'oskar', text: 'Then help me take it back.' },
      { typ: 'funk', wer: 'nour', text: "Ignore the sparks. They've jumped to my hands since I was a kid. Static, the doctors said." },
      { typ: 'funk', wer: 'oskar', text: "Thirty-one years and nobody ever said thank you for a fuse. Don't start now, I'd cry." },
      { typ: 'funk', wer: 'funke', text: 'Then I owe you one. Get home, Oskar. Stay off the main streets.' },
    ],
  },

  // 2 · 4 AV bis Wache 9: Maras abgestürzte Energiezellen einsammeln, dann das Tor der alten Feuerwache halten.
  {
    id: 'wache9', kapitel: 1, geparkt: true, lichthafen: true, titel: 'The Gate of Station 9', start: [-112.6, -28.4], zeit: 'abend', wetter: 'trocken',
    schritte: [
      // Justin, 10 Dec: no cells – Funke brings Mara the robot core she asked for, and she builds the pressure valve from it
      { typ: 'funk', wer: 'mara', text: "The core I asked for – there's a dead Walker on 4 AV by the Star Theater. Still glowing. Bring it to Station 9." },
      { typ: 'geh', ort: [-202.1, -51], text: 'Go to the intersection at the Star Theater', dabei: [
        { wer: 'funke', text: 'So you live in the old firehouse now.' },
        { wer: 'mara', text: 'I work here. I sleep on the hose rack. Smells like rubber and heroism.' }] },
      { typ: 'sammle', was: 'kern', orte: [[-215.7, -13.8]], text: 'Take the core out of the wrecked Walker on 4 AV', dabei: [
        { wer: 'mara', text: "Careful, it's still hot. It burns hotter than anything I've got – that's the point." }] },
      { typ: 'geh', ort: [-220.1, 83.2], text: 'Bring the core to the gate of Station 9' },
      { typ: 'funk', wer: 'mara', text: 'Damn. They want their core back. A squad is coming up 4 AV, straight for my gate.' },
      { typ: 'funk', wer: 'mara', text: 'Rifle. Ten seconds. A valve, a coil, their core – done. Right click vents all the heat at once. The hotter, the harder.' },
      { typ: 'setze', frei: 'zweit' },
      { typ: 'lerne', was: 'zweit', text: "Try Mara's pressure valve – right click", sekunden: 12 },
      { typ: 'sicher' },
      { typ: 'halte', ort: [-220.1, 83.2], sekunden: 30, gegner: { laeufer: 4, spaeher: 2 }, text: 'Hold the gate of Station 9 – heat the rifle, then vent it',
        tipp: 'Keep hitting until the rifle glows, then right click into the pack. A cold rifle vents nothing.', dabei: [
        { wer: 'mara', text: 'Hold them off for thirty seconds and the roll-up door is down!' },
        { wer: 'funke', text: 'That door was slow twelve years ago.' },
        { wer: 'mara', text: "It's a monument. Monuments take their time." },
        { wer: 'mara', text: 'Let it get hot first, Jonas. Then give them all of it.', bei: 12 }] },
      { typ: 'funk', wer: 'mara', text: "Gate's shut. Come in, there's coffee. And now that I've seen my valve work, I want three more cores." },
      { typ: 'funk', wer: 'funke', text: "I'll take the coffee. We'll discuss the rest." },
    ],
  },

  // 3 · Rathaus: Polizeisperre mit festsitzendem Linienbus; Hauptkommissar Hartmann tritt auf (und ist nicht begeistert).
  {
    id: 'rathaus', kapitel: 1, geparkt: true, lichthafen: true, titel: 'Gridlock at City Hall', start: [-173, 36.1], zeit: 'tag', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Morning, Funke. Police radio is going nuts: a full city bus is stuck at City Hall, and Scouts are circling above it.' },
      { typ: 'geh', ort: [-80.9, -27.9], text: 'Take W 41 ST to City Hall', dabei: [
        { wer: 'benno', text: 'Traffic on Wave 44: W 41 ST is jammed. Cause: robots. Detour: none. Stay home.' },
        { wer: 'mara', text: "Benny Crane. On air for twenty years. He'd announce the apocalypse like a Friday traffic jam." }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-55.2, -60.9], gegner: { spaeher: 5 }, text: 'Shoot down the Scouts over City Hall' },
      { typ: 'funk', wer: 'hartmann', text: 'Chief Inspector Hartmann here. Who is shooting at my roadblock? Identify yourself!' },
      { typ: 'funk', wer: 'funke', text: 'Funke. Used to be fire department, now scrap metal disposal.' },
      { typ: 'funk', wer: 'hartmann', text: "Wait. The plaza, the night of the blackout. That orange glow at the monument – that was you." },
      { typ: 'funk', wer: 'hartmann', text: 'Another one with a ray gun. My day keeps getting better. Fine: the bus has to be emptied. Keep the intersection clear for me.' },
      { typ: 'sicher' },
      // the passengers climb out and run; Walker pairs try to lead them off, as on the plaza (Justin, 10 Dec)
      { typ: 'halte', ort: [-55.2, -60.9], sekunden: 40, gegner: { laeufer: 5, spaeher: 1 }, schutz: { n: 5, r: 4.2, takt: 5 }, text: 'Cover the bus at City Hall',
        ereignis: [{ was: 'bus', ort: [-43.1, -60.1], dreh: 1.5708 }, { was: 'aussteigen', von: [-43.1, -60.1], nach: [-85.7, -5.2], n: 12 }],
        tipp: 'The pairs go for the passengers. Stop each pair before they reach the corner – you have ten seconds.', dabei: [
        { wer: 'hartmann', text: "Everybody out, start at the back! Don't film, run!" },
        { wer: 'funke', text: 'Inspector, company coming from the left.' },
        { wer: 'hartmann', text: "I see it. I just don't have a gun that glows." }] },
      { typ: 'funk', wer: 'hartmann', text: "Bus is empty. Forty people, not a scratch. I'm still writing a report about you, Funke." },
      { typ: 'funk', wer: 'funke', text: 'Put "on time" in it. That never used to be in there.' },
    ],
  },

  // 4 · Zentralstation bis Funkhaus: Benno Kranich sendet weiter, während Roboter im Foyer stehen; Notstrom holen, Eingang halten.
  {
    id: 'sendepause', kapitel: 1, geparkt: true, lichthafen: true, titel: 'Off the Air', start: [-110.9, -110.7], zeit: 'nacht', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'benno', text: "Wave 44, Benny Crane. Weather: rain. Traffic: robots. And if Funke is listening: the things are standing in my lobby. Taking requests." },
      { typ: 'funk', wer: 'mara', text: 'You heard him. Broadcast House is on 6 AV, way up north. Central Station is the fastest way there.' },
      { typ: 'geh', ort: [-203.1, -185.6], text: 'Go to Central Station' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-203.1, -185.6], gegner: { laeufer: 4, spaeher: 2 }, text: 'Clear the Central Station forecourt', dabei: [
        { wer: 'mara', text: 'Walkers fire in three-round bursts. After the third there is a pause. That is your moment.' },
        { wer: 'funke', text: 'In the rain. At night. Of course.' }] },
      { typ: 'geh', ort: [-37.7, -189.4], text: 'Follow W 40 ST to Broadcast House', dabei: [
        { wer: 'benno', text: "The lights are flickering. Dear listeners, if I'm gone in a moment: blame the power. I never quit." }] },
      // Justin, 10 Dec: no cells – into the studio house and clear it floor by floor while Benny stays on air
      { typ: 'funk', wer: 'mara', text: "They're inside, Jonas. The lobby first, then the stairs. Benny is in the studio upstairs and he won't stop talking." },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [47, -142.6, 0], gegner: { laeufer: 3 }, text: 'Clear the Wave 44 lobby', dabei: [
        { wer: 'benno', text: "Dear listeners, a man with a glowing rifle just walked into my lobby. I'm calling it: this is the good part of the show." }] },
      { typ: 'kampf', ort: [52.1, -140.8, 3.6], gegner: { laeufer: 3 }, text: 'Up the stairs – clear the studio floor', dabei: [
        { wer: 'benno', text: 'Three of them by the coffee machine. Mind the machine, Funke. It is older than the station.' }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [40.1, -144], sekunden: 45, gegner: { laeufer: 4, spaeher: 2 }, text: 'Hold the Broadcast House entrance', dabei: [
        { wer: 'benno', text: 'The transmitter is back! Next track, for the tin gentlemen in my lobby: "Rust in the Rain".' },
        { wer: 'funke', text: 'Crane, get away from the window!' },
        { wer: 'benno', text: "The microphone is at the window. And where the microphone is, I am." },
        { wer: 'mara', text: 'I like him.' }] },
      { typ: 'funk', wer: 'benno', text: "The lobby is clear again. Funke, you've got a request coming. For life. But please, no pop ballads." },
      { typ: 'funk', wer: 'funke', text: 'Then the weather report. But some day, with sunshine.' },
    ],
  },

  // 5 · Nordrand des Lindenparks: Großlandung in drei Wellen, der Architekt spricht Funke direkt an – am Ende fällt der Funk aus.
  {
    id: 'lindenpark', kapitel: 1, geparkt: true, lichthafen: true, titel: 'Landing at Linden Park', start: [88, -78.6], zeit: 'nacht', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: "Funke, something big is coming down over Linden Park. Police are sealing the northwest corner. Hartmann sounds like he needs you. He'd never say it." },
      { typ: 'geh', ort: [162.1, -45], text: "Meet Chief Inspector Hartmann at the park's northwest corner", dabei: [
        { wer: 'hartmann', text: 'Funke. Good. My people are getting residents out. You hold the corner.' },
        { wer: 'funke', text: 'You could have said "please."' },
        { wer: 'hartmann', text: 'I could have.' }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [186.7, -42.9], sekunden: 40, gegner: { laeufer: 4, spaeher: 2 }, text: 'Hold the northwest corner of the park', dabei: [
        { wer: 'architekt', text: 'So you are the glitch in my plan. A spark. How fitting. Sparks get stamped out.' },
        { wer: 'funke', text: 'Twelve years on the fire department. I know what happens to sparks you underestimate.' }] },
      { typ: 'funk', wer: 'mara', text: 'The landing is shifting to the north gate of the park. Run east along W 41 ST!' },
      { typ: 'geh', ort: [223.7, -39.9], text: 'Run along the north edge of the park' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [236, -38.9], gegner: { laeufer: 4, spaeher: 2 }, landen: true, text: 'Shoot the dropships down before they unload at the north gate', dabei: [
        { wer: 'architekt', text: 'I have measured this city. Every street, every traffic light, every delay. It cannot be saved. Only reordered.' },
        { wer: 'mara', text: "Don't listen. He's giving a lecture, you have work to do." }] },
      { typ: 'sicher' },
      // a hunt instead of a second hold (Justin, 10 Dec): the dropships come in one after another – down with them before they land
      { typ: 'kampf', ort: [291.7, -30.6], landen: true, zugleich: 3, gegner: { laeufer: 4, spaeher: 2 }, text: 'Hunt the dropships at the northeast corner before they land', dabei: [
        { wer: 'benno', text: 'Wave 44 with an announcement: Linden Park stays closed today. The ducks have been informed.' }] },
      // the fight holds its breath: the Architect, big on the screens
      { typ: 'funk', wer: 'architekt', text: 'Enough. Spark, look at the screens. I am not your enemy. I am the man who will finish what this city started.' },
      { typ: 'funk', wer: 'hartmann', text: 'All units to the northeast corner! Weapons free – open fire on those machines!',
        ereignis: [{ was: 'polizei', ziel: [291.7, -30.6], von: [[286.1, -35.6], [266.8, -34.8], [311, -31.4], [261.3, -39.8]] }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [291.7, -30.6], radius: 24, sekunden: 60, zugleich: 10, takt: 4, endlos: true, landen: true, gegner: { laeufer: 4, spaeher: 2 }, text: 'Final wave: hold the corner together with the police', dabei: [
        { wer: 'mara', text: "Jonas, look up. The sky over the park is full. Everything they have left is coming down at once." },
        { wer: 'hartmann', text: 'Lighthaven Police! Hold the line!' },
        { wer: 'funke', text: 'Now would be a good time for "please".' },
        { wer: 'hartmann', text: 'Now is a good time for "fire".' }] },
      { typ: 'funk', wer: 'mara', text: "That was the landing. But there's still – krrz – do you hear that? Funke? Something is blanketing every fre– krrz –" },
      { typ: 'funk', wer: 'funke', text: 'Mara? ... Mara. Great. Radio silence.' },
    ],
  },

  // chapters 2 to 6 (story, second version): one file each
  ...KAPITEL2, ...KAPITEL3, ...KAPITEL4, ...KAPITEL5, ...KAPITEL6,
];

// The old mission 1 (tenement on W 44 ST: Mrs. Brandt, Mikesch, the twins, the knocking Walker, the 44 bus) – kept for a
// later mission (Justin, 9 December: "out, use later"). Not part of MISSIONEN.
export const MIETSHAUS_ENTWURF = [
  // 1 · Blech am Platz (Bibel, Missionen 1). Kniff: die dunkle Minute des Lichterfests – der erste Kampf ohne Licht,
  //     nur Mündungsblitze und orange Kerne. Wendung: die Lichter gehen an, und man sieht, wie viele es sind.
  //     Bauform: einführen (W 44 ST), vertiefen (Kampf im Dunkeln), drehen (Licht an, die ganze Rotte), abschließen (Platz).
  //     Orte in Metern von Lichthafen (lichthafen: true): W 44 ST südlich des Platzes, die Platzstraße hinauf zum Platz der Lichter.
  {
    id: 'mietshaus', kapitel: 1, titel: 'Fourth Floor', lichthafen: true, innen: 'mietshaus', start: [-103.9, 152.7], zeit: 'abend', wetter: 'trocken',
    // bible, chapter 1, mission 1 (tab "Kapitel 1"): Funke's flat over the fish shop on W 44 ST, the stairwell, the street, the plaza.
    // Origin of the Legion (tab Story): Brask Bau built it in the harbour; cargo drones drop the pods on the Festival of Lights.
    // Bystanders (bible): Mrs. Brandt and her tomcat Mikesch, the twins Emre and Elif, the fish-shop owner; the 44 driver (Willi,
    // not named yet) and the inspector (Hartmann, not named yet). Events: the pod slams into the crossing, the first Walker knocks
    // and waits three seconds, orange strokes on the marked doors (Funke's own house has one), paper lanterns on the plaza.
    // Only Walkers in mission 1 (bible).
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Jonas. I know you quit. Look up – over the harbour.', ereignis: [{ was: 'einschlag', ort: [-82.7, 162.6] }],
        dabei: [{ wer: 'benno', text: "Wave 44. Fireworks over the harbour, folks – early. Nobody told me." }] },
      { typ: 'sammle', was: 'bewohner', orte: [[-108.2, 145.9, 7.2, 'Mrs. Brandt', "Not without Mikesch. He's under the stairs. He always hides there."]],
        text: 'Knock on every door – Mrs. Brandt first, top floor', dabei: [
        { wer: 'funke', text: 'How many are still in there?' },
        { wer: 'mara', text: 'Your building? Four doors with lights on.' },
        { wer: 'funke', text: 'Only until the street is clear.' }] },
      { typ: 'sammle', was: 'kater', orte: [[-103.0, 145.7, 0, 'Mikesch', '…mrrp.']], text: 'Find Mikesch under the stairs',
        ereignis: [{ was: 'klopfen', ort: [-101.6, 146.6, 3.6], blick: -1.62 }],
        dabei: [
        { wer: 'mara', text: "Something knocks in your stairwell. Up close: Halligan, V." }] },
      { typ: 'sammle', was: 'bewohner', orte: [[-96.3, 142.6, 3.6, 'Emre and Elif', "Twenty. We counted twenty. That's not fireworks."], [-106.9, 140.5, 0, 'the fish-shop owner', 'You still owe me two fish rolls, Jonas.']],
        text: 'Get the twins and the fish-shop owner out' },
      { typ: 'funk', wer: 'benno', text: 'Three. Two. One. Lights out, Lighthaven. The dark minute. For the two hundred and twelve.' },
      { typ: 'kampf', ort: [-102.7, 146.5, 0], gegner: { laeufer: 2 }, text: 'Survive the dark minute in the stairwell',
        dunkel: { sekunden: 60, nach: 2, danach: 'nacht', zeigt: { laeufer: 6 }, funk: [
          { wer: 'mara', text: 'The lights are coming back. From the plaza outwards, street by street.' },
          { wer: 'funke', text: 'How many are still in there?' },
          { wer: 'mara', text: 'In your house? None. On the street? Stop asking me to count.' }] },
        tipp: "Their cores are the only light in there, Jonas. Shoot the orange, then move – they shoot where you were.",
        dabei: [
          { wer: 'mara', text: 'Two of them just came through your front door. Their cores glow – aim for that.' },
          { wer: 'funke', text: 'Two at a time. One covers the corner.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-2, 110], gegner: { laeufer: 4 }, text: 'Out onto W 44 ST and up Plaza Street – clear the Walkers',
        ereignis: [{ was: 'striche', strasse: 'W 44 ST', anteil: 0.6 }, { was: 'bus', ort: [-113.1, 157.0], dreh: -1.754 }, { was: 'figur', ort: [-110.6, 157.4, 0], blick: 1.3, farbe: 0x2c4a7a, art: 'fahrer' }],
        dabei: [
          { wer: 'fahrer', text: "Get on, move down, there's room for everyone!" },
          { wer: 'funke', text: "There's an orange line on every door they want cleared. Mine's got one too." },
          { wer: 'mara', text: "That thing in your hands cuts steel girders. I never tried it on anything that shoots back." }] },
      { typ: 'geh', ort: [0, 55], radius: 10, text: 'Reach the Plaza of Lights – the crowd is still out there',
        ereignis: [{ was: 'laternen', ort: [0, 30], r: 26, n: 140 }, { was: 'figur', ort: [6, 46, 0], blick: 3.0, farbe: 0x2a2e3a, art: 'kommissar' }, { was: 'kapseln', orte: [[-14, 18], [12, 8], [19, 34]] }],
        dabei: [
          { wer: 'kommissar', text: "Don't run. Walk. Children in the middle." },
          { wer: 'funke', text: 'Look at the pods. Grey, a bracket and a B. Brask Bau. Civil protection.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [0, 25], gegner: { laeufer: 5 }, text: 'Hold the Plaza of Lights – keep the robots off the crowd',
        tipp: "Don't fight them in the open, Jonas. The monument is cover – let them walk into your line." },
      { typ: 'setze', schirme: 'weiss' },
      { typ: 'funk', wer: 'schirm', text: 'This is a safety measure by Brask Bau. Please leave the marked buildings.' },
      { typ: 'sicher' },
      { typ: 'halte', ueberleben: true, ort: [0, 25], radius: 20, sekunden: 60, zugleich: 6, gegner: { laeufer: 16 }, text: 'The screens call them in – hold the plaza until the crowd is out',
        tipp: "Keep moving, Jonas. Let them bunch up, then a grenade where they stand.",
        dabei: [
          { wer: 'mara', text: 'Every screen in the city is white. And every robot just turned toward the plaza.' },
          { wer: 'kommissar', text: "Last bus is out! Whoever you are – thank you." },
          { wer: 'funke', text: 'They clear houses the way we did. Two by two. Who taught them that?' },
          { wer: 'benno', text: "Wave 44. I don't know what that is. But someone's standing on the plaza and shooting back." }] },
      { typ: 'funk', wer: 'mara', text: "Give me that core. It burns hotter than anything I've got. From now on your rifle glows." },
    ],
  }
];
