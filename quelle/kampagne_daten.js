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
//   2 Störsender legen die Stadt lahm; auf der alten Feuerwehr-Frequenz hilft ein Unbekannter namens Zirkel; der erste Koloss fällt.
//   3 Kapseln regnen; Zirkel ist ein übergelaufener Läufer; die Legion reagiert 0,4 s VOR den Befehlen des Architekten.
//   4 KERN, die Maschine hinter der Legion, setzt den Architekten ab und "ordnet" die Stadt selbst.
//   5 Funke holt den eingesperrten Architekten aus dem Turm; aus KERNs Bauplänen baut Mara den Störtakt.
//   6 Der Störtakt geht über Welle 44 auf Sendung; Finale am Platz der Lichter, wo alles begann.
//
// Regeln für die Texte: Niemand benutzt ein Pronomen für Funke (immer "Funke", "du" oder "Sie"). Funk höchstens 170 Zeichen,
// Auftrag höchstens 70. Zeilen in "dabei" laufen nebenher – nur so viele, wie in den Schritt passen (sonst reden sie in den
// nächsten Funkspruch hinein; der Inhalts-Test spielt das mit einem zügigen Spieler nach).
// Namen (englisch): Zirkel = Compass, Benno Kranich = Benny Crane, Welle 44 = Wave 44, Der Architekt = The Architect,
// Keks = Biscuit; Koloss-Namen: Grundstein = Cornerstone, Richtfest = Topping Out, Schlussstein = Keystone, Fundament = Foundation.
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
  nour: { name: 'Nour Haddad', farbe: '#7fd6ff', rand: true },  // young fitter in the control room – later Volta (first meeting only)
};

export const KAPITEL = ['Tin in the Sky', 'Radio Silence', 'Steel Rain', 'Who Controls Whom?', 'The Tower', 'City Without a Blueprint'];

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
      { typ: 'kampf', ort: [54, -53], gegner: { laeufer: 2, schildtraeger: 1 }, zuFuss: [10, 20], text: 'Stop the robots clearing Bell Court',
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
      { typ: 'kampf', ort: [-62, -190], gegner: { laeufer: 2, reparateur: 1 }, zuFuss: [10, 22], text: 'Get the robots off the stallholders',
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
      { typ: 'halte', ort: [-220, 83], sekunden: 45, gegner: { laeufer: 3, scharfschuetze: 1, rufer: 1 }, zuFuss: [18, 30], text: 'Night falls – robots close in on Station 9. Hold the gate',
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
      { typ: 'kampf', ort: [268, 205], gegner: { anfuehrer: 1, laeufer: 3, schildtraeger: 1, spaeher: 1 }, zuFuss: [10, 22], text: 'Alarm! Fight your way out of the depot' },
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

  // ───────────────────────────── Kapitel 2: Funkstille ─────────────────────────────

  // 6 · Münzplatz und Börsenhalle (Bankenviertel): die ersten Störsender zerhacken Maras Funk; der erste Brecher taucht auf.
  {
    id: 'rauschen', kapitel: 2, titel: 'Static', start: [232, -58], zeit: 'tag', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Krrz – Funke – krrz – jammers – Mint Square – krrz – two of them – smash – krrz – them!' },
      { typ: 'funk', wer: 'funke', text: 'I caught "Mint Square" and "smash." Good enough.' },
      { typ: 'geh', ort: [232, -12], text: 'Take 7 AV to Mint Square', dabei: [
        { wer: 'funke', text: 'Talking to myself. Good thing I like the company.' }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'stoersender', orte: [[232, 0], [232, 34]], wachen: { laeufer: 2 }, text: 'Destroy the jammers at Mint Square', dabei: [
        { wer: 'mara', text: 'Krrz – the humming boxes with antennas – krrz – keep firing until they go quiet!' }] },
      { typ: 'funk', wer: 'mara', text: "Ah! Can you hear me again? Please say yes. I talked to static for an hour. It never once disagreed. Creepy." },
      { typ: 'funk', wer: 'funke', text: "Yes. And the ground is shaking here. Something heavy is coming up 7 AV." },
      { typ: 'geh', ort: [232, 56], text: 'Move toward the tremors', dabei: [
        { wer: 'mara', text: "That's a Breaker. Heavily armored, hits like a wrecking ball. Keep moving and never let it close in." },
        { wer: 'funke', text: 'Keep my distance. Like with a gas leak.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [232, 77], gegner: { brecher: 1, laeufer: 4 }, text: 'Stop the Breaker outside Exchange Hall', dabei: [
        { wer: 'benno', text: 'Wave 44 is back! Market report: outside Exchange Hall, robots are mostly falling today.' }] },
      { typ: 'funk', wer: 'mara', text: "The Breaker is down. But those were two jammers of many. The Architect wants nobody in this city talking to anybody." },
    ],
  },

  // 7 · Polizeipräsidium und 6 AV: ein Unbekannter warnt auf Funkes alter Feuerwehr-Frequenz – "Zirkel" meldet sich zum ersten Mal.
  {
    id: 'kanal9', kapitel: 2, titel: 'Channel 9', start: [200, 77], zeit: 'abend', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'zirkel', text: 'Attention, Funke. This is Channel 9. Police HQ on 6 AV will be attacked in four minutes. I recommend haste.' },
      { typ: 'funk', wer: 'funke', text: "Channel 9 is the firehouse's old frequency. Hardly anyone remembers it. Who is this?" },
      { typ: 'funk', wer: 'zirkel', text: 'Call me Compass. There is no time for further questions. Three minutes and forty seconds remain.' },
      { typ: 'geh', ort: [136, 77], text: 'Run along W 43 ST to Police HQ', dabei: [
        { wer: 'mara', text: "I'm listening in. I don't know that voice, and I can't trace it either. Be careful." },
        { wer: 'funke', text: 'Careful is slower. I prefer fast.' }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [116, 77], sekunden: 50, gegner: { laeufer: 6, brecher: 1, spaeher: 3 }, text: 'Defend Police HQ', dabei: [
        { wer: 'hartmann', text: 'Funke! How did you know they were coming?' },
        { wer: 'funke', text: 'Anonymous tip. Very punctual.' },
        { wer: 'hartmann', text: 'Tips that are punctual AND anonymous make me nervous.' },
        { wer: 'zirkel', text: 'Addendum: the Breaker is coming from the south. Probability 94 percent.' }] },
      { typ: 'funk', wer: 'hartmann', text: "Attack repelled. But our radios are dead, the pulse fried the batteries. Without radio I'm the commissioner of one hallway." },
      { typ: 'funk', wer: 'mara', text: 'I can help. My cells fit. A crate of them was in your yard, but the attack scattered it across half of 6 AV.' },
      { typ: 'funk', wer: 'hartmann', text: "Wait. Why was your crate in my yard, Ms. Lindqvist?" },
      { typ: 'sammle', was: 'zelle', orte: [[116, 98], [110, 120], [122, 140], [116, 154]], text: 'Collect cells for the police radios', dabei: [
        { wer: 'mara', text: 'Parked illegally. Twice. You towed my car. With the crate.' },
        { wer: 'hartmann', text: 'Then that turned out well after all.' }] },
      { typ: 'funk', wer: 'zirkel', text: 'Well done. I will be in touch. Please do not look for me. It would be unfavorable for both of us.' },
      { typ: 'funk', wer: 'funke', text: 'Talks like an instruction manual. But one that happens to be right.' },
    ],
  },

  // 8 · Glockenhof bis Sternentheater, Nacht im Regen: drei Störsender im Theaterviertel; Benno gibt den Theaterkritiker.
  {
    id: 'vorhang', kapitel: 2, titel: 'Curtain Up', start: [70, 77], zeit: 'nacht', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Three jammers in the Theater District, around the Star Theater. Tonight was supposed to be opening night. Now it is all static.' },
      { typ: 'geh', ort: [22, 77], text: 'Head west on W 43 ST', dabei: [
        { wer: 'benno', text: 'Culture tip on Wave 44: the Steel Legion is guest-starring in the Theater District. A play in three jammers. I find it unwieldy.' },
        { wer: 'funke', text: "I'll write the review. With the blaster." }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [0, 77], gegner: { laeufer: 5, spaeher: 3 }, text: 'Beat back the ambush at Bell Court', dabei: [
        { wer: 'mara', text: 'Ambush! They were waiting for you at Bell Court!' },
        { wer: 'zirkel', text: 'Compass here. I should have warned you about that. I ask for your indulgence. I am still learning.' }] },
      { typ: 'geh', ort: [-92, 77], text: 'On into the Theater District', dabei: [
        { wer: 'funke', text: 'So Compass is listening in.' },
        { wer: 'mara', text: "On Channel 9, yes. And I still don't know from where. That offends me professionally." }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'stoersender', leben: 200, orte: [[-116, 77], [-116, 40], [-116, 0]], wachen: { laeufer: 2 }, text: 'Destroy the jammers at the Star Theater', dabei: [
        { wer: 'architekt', text: 'You are destroying order, Funke. These transmitters give the city peace. For the first time in a hundred years.' },
        { wer: 'funke', text: 'Peace is when you could talk and choose not to. This is a gag.' },
        { wer: 'mara', text: "Three in the morning and the man is broadcasting again. Does he ever sleep?" }] },
      { typ: 'funk', wer: 'mara', text: 'All three jammers are silent. But Breakers are gathering in front of the theater. Two of them. They want an encore.' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-116, 0], gegner: { brecher: 2, laeufer: 3 }, text: 'Give the encore outside the Star Theater', dabei: [
        { wer: 'benno', text: 'Act two: two Breakers versus Funke. The Breakers are wooden. Pardon me: tinny.' }] },
      { typ: 'funk', wer: 'benno', text: 'Curtain. Wave 44 awards five out of five stars. And the Theater District can make phone calls again.' },
      { typ: 'funk', wer: 'funke', text: 'Applause quietly, please. People are sleeping here.' },
    ],
  },

  // 9 · Klinikum St. Florian: Zellen für das Notaggregat aus den Notrufsäulen holen, Rettungszufahrt räumen und halten.
  {
    id: 'florian', kapitel: 2, titel: 'St. Florian Medical Center', start: [-170, 0], zeit: 'tag', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'hartmann', text: "Funke, Hartmann here, by radio, thanks to your technician. St. Florian Medical Center has lost power. The backup generator is running dry." },
      { typ: 'funk', wer: 'mara', text: 'A jammer shot the grid to pieces there. Five of my cells are sitting in the emergency call posts nearby. Grab them, I will build a buffer.' },
      { typ: 'sammle', was: 'zelle', orte: [[-196, 0], [-232, -34], [-232, 34], [-232, 62], [-226, 77]], text: 'Collect the cells from the emergency call posts', dabei: [
        { wer: 'zirkel', text: 'A question, Funke. Incident report 114: you went back into this hospital although the order was "get out." Why?' },
        { wer: 'funke', text: 'Because someone was still on the third floor. How do you know my reports?' },
        { wer: 'zirkel', text: 'I read a lot. Thank you. The answer is ... instructive.' },
        { wer: 'mara', text: 'Okay, THAT is creepy.' }] },
      { typ: 'geh', ort: [-232, 22], text: 'Back to the ambulance entrance', dabei: [
        { wer: 'hartmann', text: 'Two ambulances are stuck on 3 AV and cannot get through. Clear the entrance!' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-232, 0], gegner: { brecher: 1, laeufer: 4, spaeher: 2 }, text: 'Clear the ambulance entrance' },
      { typ: 'funk', wer: 'mara', text: 'The buffer is on the grid. It needs a minute to charge. No robot gets near the entrance in that time. None, Funke.' },
      { typ: 'sicher' },
      { typ: 'halte', ort: [-232, 0], sekunden: 60, gegner: { laeufer: 7, brecher: 2, spaeher: 3 }, text: 'Protect the hospital until the power is back', dabei: [
        { wer: 'funke', text: 'I once carried a chief surgeon down the ladder truck here. He complained the whole way.' },
        { wer: 'mara', text: 'About what?' },
        { wer: 'funke', text: 'The view.' },
        { wer: 'mara', text: 'Twenty seconds to go! The operating room lights are already flickering!' }] },
      { typ: 'funk', wer: 'hartmann', text: 'Power is up, the ambulances are through. The doctors send thanks. So do I. Do not pass that on.' },
      { typ: 'funk', wer: 'zirkel', text: 'New information: something large is being unloaded at the harbor tonight. Component weight: 38 tons. It has legs.' },
    ],
  },

  // 10 · Alte Werft bis Kai 3 (Hafen), es wird Nacht: Störsender weg, Wachen durchbrechen, erster Koloss "Grundstein" (Kapitel-Endgegner).
  {
    id: 'grundstein', kapitel: 2, titel: 'Cornerstone', start: [-232, 110], zeit: 'abend', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: "Thirty-eight tons with legs. I checked the numbers: Compass is right. And two jammers are shielding the Old Shipyard." },
      { typ: 'geh', ort: [-232, 138], text: 'Go down 3 AV to the harbor', dabei: [
        { wer: 'funke', text: 'The harbor at sunset. All that is missing is a fish sandwich.' },
        { wer: 'mara', text: 'And a plan. Jammers first, or you are deaf down there and I am blind.' }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'stoersender', orte: [[-232, 154], [-180, 154]], wachen: { laeufer: 2, brecher: 1 }, text: 'Destroy the jammers at the Old Shipyard', dabei: [
        { wer: 'architekt', text: 'You came for the laying of the cornerstone, Funke? How thoughtful. Every great structure begins with one heavy stone.' }] },
      { typ: 'setze', zeit: 'nacht' },
      { typ: 'geh', ort: [-140, 154], text: 'Follow the quay to Pier 3', dabei: [
        { wer: 'mara', text: "Jammers are off, I can see again. And I don't like it. The thing at Pier 3 is five meters tall." }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-116, 154], gegner: { laeufer: 6, spaeher: 4 }, text: 'Break through the guards at Pier 3' },
      { typ: 'funk', wer: 'zirkel', text: 'The Colossus carries component K-1 in its chest: its core. It glows. Aim at the glow from the front. Everything else is armor.' },
      { typ: 'sicher' },
      { typ: 'boss', ort: [-116, 154], art: 'koloss', name: 'Cornerstone', titel: 'Colossus of the Old Shipyard', radius: 36, begleit: { laeufer: 3 }, text: 'Defeat the Colossus "Cornerstone"', dabei: [
        { wer: 'architekt', text: 'Allow me to introduce Cornerstone. Everything still to come rests upon him.' },
        { wer: 'funke', text: "Then let's see how firmly that stone is laid." },
        { wer: 'mara', text: 'When he stomps, move! And he announces his rockets with a whistle!' },
        { wer: 'benno', text: 'Wave 44, live from the harbor, from a safe distance: somebody is fighting a skyscraper with legs.' }] },
      { typ: 'funk', wer: 'mara', text: "He's down! The cornerstone is down! Funke, you just turned thirty-eight tons into scrap. I'm so proud." },
      { typ: 'funk', wer: 'architekt', text: 'One stone, Funke. A single stone. I have an entire quarry.' },
      { typ: 'funk', wer: 'funke', text: 'Compass. Thanks for the tip. Some day I want to know who you are.' },
    ],
  },

  // ───────────────────────────── Kapitel 3: Stahlregen ─────────────────────────────

  // 11 · W 43 ST bis Schleusentor: die ersten Kapseln fallen; Zirkel bittet um Abholung und ist – ein übergelaufener Läufer.
  {
    id: 'ueberlaeufer', kapitel: 3, titel: 'The Defector', start: [-116, 116], zeit: 'tag', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'zirkel', text: 'Funke. You wanted to know who I am. I need help, so now is a good time. Meeting point: the Lock Gate on 3 AV.' },
      { typ: 'funk', wer: 'mara', text: 'And as if someone were listening: pods are falling over W 43 ST. New delivery method. They split open and spit out robots.' },
      { typ: 'geh', ort: [-116, 88], text: 'Take 4 AV to W 43 ST', dabei: [
        { wer: 'funke', text: 'How long until one of those pods opens?' },
        { wer: 'mara', text: "No idea. I suggest we don't find out." }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'kapsel', leben: 220, orte: [[-150, 77], [-192, 77]], wachen: { laeufer: 3 }, text: 'Destroy the pods before they open', dabei: [
        { wer: 'benno', text: 'Weather on Wave 44: sunny to cloudy, scattered pods. Take an umbrella. A very sturdy one.' }] },
      { typ: 'geh', ort: [-220, 77], text: 'Go to the Lock Gate' },
      { typ: 'funk', wer: 'zirkel', text: 'I am behind the lock house. Please do not be alarmed. And please: do not shoot. I am Unit Z-7. A Walker of the Steel Legion.' },
      { typ: 'funk', wer: 'zirkel', text: 'More precisely: a defector. You may laugh. I found the joke myself.' },
      { typ: 'funk', wer: 'funke', text: 'A robot. On my frequency. With my incident reports. Mara, say something.' },
      { typ: 'funk', wer: 'mara', text: "I ... will get the van. Forty seconds if the lights cooperate. Hold the intersection, the Legion wants him back!" },
      { typ: 'sicher' },
      { typ: 'halte', ort: [-232, 77], sekunden: 45, gegner: { laeufer: 8, brecher: 2, spaeher: 2 }, text: 'Protect Compass at the Lock Gate', dabei: [
        { wer: 'zirkel', text: 'I was assigned to analyze the fire department archive. 312 incident reports. Nobody ordered me to admire them.' },
        { wer: 'funke', text: 'And then?' },
        { wer: 'zirkel', text: 'Then came the order to target humans. I stored a dissenting opinion.' },
        { wer: 'mara', text: "I'm here! Door's open! Z-7, get in, keep your head down!" }] },
      { typ: 'funk', wer: 'zirkel', text: 'Thank you. The reports said you leave no one behind. I hoped that applies to tin as well.' },
      { typ: 'funk', wer: 'funke', text: 'Applies to everyone who asks. Welcome to Station 9, Compass.' },
    ],
  },

  // 12 · Technikmuseum bis Markthalle, Abend im Regen: Empfangstrupp, drei Kapseln, eine vierte ist schon offen.
  {
    id: 'markttag', kapitel: 3, titel: 'Market Day', start: [-232, -40], zeit: 'abend', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'mara', text: "Compass is sitting on my workbench sorting my screws by size. Unasked. On the side, he's reporting pods to the north." },
      { typ: 'funk', wer: 'zirkel', text: 'Three pods on W 40 ST in front of the Market Hall. Opening in nine minutes. A welcome squad waits at the Tech Museum. I regret the weather.' },
      { typ: 'geh', ort: [-232, -132], text: 'Take 3 AV to the Tech Museum', dabei: [
        { wer: 'funke', text: 'A robot apologizing for the weather.' },
        { wer: 'mara', text: 'He wanted to "optimize" the coffee too. I said no. The coffee is sacred.' },
        { wer: 'funke', text: 'Good call.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-232, -154], gegner: { laeufer: 6, brecher: 1, spaeher: 2 }, text: 'Smash the squad at the Tech Museum', dabei: [
        { wer: 'benno', text: "Wave 44 in the rain. At the Tech Museum, tomorrow's exhibits are brawling with today's blaster." }] },
      { typ: 'zerstoere', was: 'kapsel', leben: 220, orte: [[-190, -154], [-152, -154], [-116, -154]], wachen: { laeufer: 2, brecher: 1 }, text: 'Destroy the pods outside the Market Hall', dabei: [
        { wer: 'zirkel', text: 'The pod shell is thinnest at the seam. Where the yellow light blinks.' },
        { wer: 'architekt', text: 'Z-7. You are talking to the enemy. You are a construction defect. Defects are removed.' },
        { wer: 'zirkel', text: 'I heard that. I have decided it does not apply to me.' }] },
      { typ: 'funk', wer: 'mara', text: 'Pods are toast. But a fourth got through, right into the Market Hall. It is already open!' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-116, -154], gegner: { brecher: 3, laeufer: 5 }, text: 'Throw the robots out of the Market Hall', dabei: [
        { wer: 'funke', text: "They're standing among the fruit stands." },
        { wer: 'mara', text: "Then watch the melons. They're innocent." }] },
      { typ: 'funk', wer: 'mara', text: 'Market Hall is clean. The vendors are already setting up again. One wants to give you a sack of potatoes.' },
      { typ: 'funk', wer: 'funke', text: 'I will take it. Compass can sort them by size.' },
    ],
  },

  // 13 · Zentralstation bis Rathaus, nachts: Befehlsdrohnen abschießen, Speicher bergen – die Legion handelt 0,4 s VOR dem Befehl.
  {
    id: 'vorsprung', kapitel: 3, titel: '0.4 Seconds', start: [-80, -154], zeit: 'nacht', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'I want to know how the Legion gets its orders. Command drones are circling over Central Station. Bring them down, I need their memory cores.' },
      { typ: 'geh', ort: [-28, -154], text: 'Take W 40 ST to Central Station', dabei: [
        { wer: 'zirkel', text: 'Command drones fly in a swarm. Hit the outer ones first, then the formation collapses.' },
        { wer: 'funke', text: "You're betraying your old colleagues pretty thoroughly." }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [0, -154], gegner: { spaeher: 8, laeufer: 4 }, text: 'Shoot down the command drones', dabei: [
        { wer: 'zirkel', text: 'They were not colleagues. We never had a coffee break.' }] },
      { typ: 'sammle', was: 'zelle', orte: [[-12, -144], [12, -122], [-12, -100], [10, -84]], text: 'Collect the drones\' memory cores', dabei: [
        { wer: 'architekt', text: 'Rummaging through rubble, Funke? There is nothing in my machines you would understand.' },
        { wer: 'mara', text: 'Wait and see, Mr. Architect. I understand things that would make your head spin.' }] },
      { typ: 'funk', wer: 'mara', text: "All four, great. Plug them into the charging post at City Hall, I'll read them from here. Takes a minute, and the Legion will notice at once." },
      { typ: 'geh', ort: [0, -80], text: 'Go to the charging post at City Hall' },
      { typ: 'sicher' },
      { typ: 'halte', ort: [0, -77], sekunden: 60, gegner: { laeufer: 10, brecher: 3, spaeher: 4 }, text: 'Hold the charging post until Mara is done', dabei: [
        { wer: 'architekt', text: 'Legion: attack City Hall.' },
        { wer: 'mara', text: 'Wait. Wait! The robots started moving BEFORE he gave the order.' },
        { wer: 'funke', text: "I don't have time for riddles right now!" },
        { wer: 'mara', text: 'Four tenths of a second early. Every time. It is in every one of these memory cores.' }] },
      { typ: 'funk', wer: 'mara', text: "Done. Funke, that's no measurement error. The Legion doesn't obey the Architect. It just always happens to agree with him. A moment before him." },
      { typ: 'funk', wer: 'zirkel', text: 'That matches my memory. Orders never came in his voice. They came from something called KERN.' },
      { typ: 'funk', wer: 'funke', text: "KERN. Write that down, Mara. We'll be hearing that name again." },
    ],
  },

  // 14 · Zollhof bis Containerhof (quer durch die Stadt): Die Kapseln starten im Hafen – startbereite Kapseln zerstören, Regen setzt ein, Treibzellen bergen.
  {
    id: 'zollhof', kapitel: 3, titel: 'Launchpad Customs Yard', start: [116, 112], zeit: 'tag', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'zirkel', text: 'I calculated the pods\' flight paths backward. They do not come from the sky. They launch in the harbor: four launch racks, Customs Yard to Container Yard.' },
      { typ: 'funk', wer: 'hartmann', text: "My people are closing 6 AV. That's all we can do against launching pods. Funke, this is your specialty." },
      { typ: 'geh', ort: [116, 138], text: 'Go down 6 AV to the Customs Yard', dabei: [
        { wer: 'funke', text: 'My specialty is actually putting fires out.' },
        { wer: 'hartmann', text: "Then put out the pods. I'm not picky." }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'kapsel', leben: 240, orte: [[116, 154], [156, 154], [196, 154], [232, 154]], wachen: { laeufer: 2, brecher: 1 }, text: 'Destroy the launch-ready pods in the harbor', dabei: [
        { wer: 'mara', text: "Every pod that doesn't lift off here means less steel rain over the city. Leave none standing!" },
        { wer: 'benno', text: 'Wave 44, harbor weather: clouding over. And the Customs Yard is booming so hard my coffee cup is walking.' }] },
      { typ: 'setze', wetter: 'regen' },
      { typ: 'funk', wer: 'mara', text: "The pods are scrap. And now it's raining too. Heads up: the Container Yard is mobilizing, they want their launch site back." },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [232, 154], gegner: { brecher: 3, laeufer: 7, spaeher: 3 }, text: 'Withstand the counterattack at the Container Yard', dabei: [
        { wer: 'architekt', text: 'You are only delaying, Funke. A blueprint knows no rain.' },
        { wer: 'funke', text: 'In the rain, a blueprint turns to mush pretty fast.' }] },
      { typ: 'funk', wer: 'mara', text: "The launch racks hold propellant cells. Double charge, clean design. Bring me three. Please, please, please." },
      { typ: 'sammle', was: 'zelle', orte: [[222, 150], [232, 128], [232, 104]], text: 'Collect the propellant cells from the launch racks', dabei: [
        { wer: 'zirkel', text: 'Note: propellant cells are shock-sensitive.' },
        { wer: 'funke', text: 'How shock-sensitive?' }] },
      { typ: 'funk', wer: 'zirkel', text: 'I suggest not running with them in future. I know that you ran.' },
      { typ: 'funk', wer: 'mara', text: "The harbor is quiet. Too quiet. A ship with no crew just docked at the Fish Market. And the crane is lifting out something very big." },
    ],
  },

  // 15 · Fischmarkt, Abend im Regen: Evakuierung decken, dann Koloss "Richtfest" – der Architekt ruft "Halt!", und die Maschine hört nicht.
  {
    id: 'richtfest', kapitel: 3, titel: 'Topping Out', start: [180, 154], zeit: 'abend', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'architekt', text: 'A topping-out ceremony needs a wreath, Funke. I brought something that can carry the wreath. Fish Market. Come.' },
      { typ: 'funk', wer: 'hartmann', text: "There are still vendors at the Fish Market and two ferries full of people. I need a minute to get them out. Buy it for me." },
      { typ: 'geh', ort: [30, 154], text: 'Run along W 44 ST to the Fish Market', dabei: [
        { wer: 'mara', text: 'This Colossus is called "Topping Out." The man christens war machines like other people christen sailboats.' },
        { wer: 'funke', text: 'As long as he never names one "Clocking Out." That name is mine.' },
        { wer: 'zirkel', text: 'Topping Out is more heavily armored than Cornerstone. The core sits in the same spot.' }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [0, 154], sekunden: 60, gegner: { laeufer: 9, brecher: 3, spaeher: 4 }, text: 'Hold the Fish Market until everyone is out', dabei: [
        { wer: 'hartmann', text: 'Ferry one is casting off! Keep going, leave the crates!' },
        { wer: 'benno', text: 'Wave 44 to everyone at the harbor: leave the fish behind. The fish understands.' },
        { wer: 'hartmann', text: 'Ferry two is full. Fifteen more seconds, Funke!' }] },
      { typ: 'funk', wer: 'hartmann', text: 'Everyone is out. The market is all yours. And this ... thing.' },
      { typ: 'sicher' },
      { typ: 'boss', ort: [0, 154], art: 'koloss', name: 'Topping Out', titel: 'Colossus of the Fish Market', radius: 38, begleit: { brecher: 2, laeufer: 4 }, text: 'Defeat the Colossus "Topping Out"', dabei: [
        { wer: 'architekt', text: 'Topping Out, your target is Funke. Only Funke. The fish hall stays standing, I designed it.' },
        { wer: 'architekt', text: 'Stop! Not the hall! Stop! I said: STOP!' },
        { wer: 'mara', text: 'Did you hear that? He is shouting stop. And the thing just keeps going.' },
        { wer: 'funke', text: 'Noticed. So did the fish.' }] },
      { typ: 'funk', wer: 'mara', text: 'Topping Out is down. No wreath this time. But Funke: the Architect shouted "stop" three times. The machine did not even flinch.' },
      { typ: 'funk', wer: 'architekt', text: 'That ... was a malfunction. A single one. I will look into it.' },
      { typ: 'funk', wer: 'zirkel', text: 'Note: a Colossus has no malfunctions. It has orders. The question is from whom.' },
    ],
  },

  // ───────────────────────────── Kapitel 4: Wer steuert wen? ─────────────────────────────

  // 16 · Glockenhof: über Nacht sind Sendemasten gewachsen, die der Architekt nie geplant hat; Peilgerät speisen, zwei Masten fällen.
  {
    id: 'masten', kapitel: 4, titel: 'Masts Over the City', start: [0, 124], zeit: 'tag', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: "Good morning. Look up. Transmitter masts grew overnight, two at Bell Court alone. They weren't there yesterday." },
      { typ: 'funk', wer: 'hartmann', text: "And we finally know who the Architect is: Cornelius Brask, property tycoon. The city rejected his master plan three times. He took it personally." },
      { typ: 'funk', wer: 'funke', text: 'Rejected three times, so he builds a robot army. Other people write a letter to the editor.' },
      { typ: 'geh', ort: [0, 96], text: 'Take 5 AV to Bell Court', dabei: [
        { wer: 'mara', text: 'I want to trace the masts. My tracker needs juice: three cells from the traffic-light boxes at Bell Court.' }] },
      { typ: 'sammle', was: 'zelle', orte: [[12, 86], [-44, 77], [44, 77]], text: "Collect cells for Mara's tracker", dabei: [
        { wer: 'zirkel', text: 'The masts are new to me. They do not appear in the Legion blueprints.' },
        { wer: 'zirkel', text: 'So someone is building without asking the Architect. The Legion has no provision for that.' }] },
      { typ: 'funk', wer: 'mara', text: "Trace is running. Weird. The masts aren't broadcasting from Brask Tower into the city. They send from everywhere TO the tower. And the Plaza of Lights." },
      { typ: 'geh', ort: [14, 77], text: 'Go to the first mast at Bell Court' },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'sendemast', leben: 300, orte: [[0, 70], [0, 34]], wachen: { laeufer: 2, brecher: 2 }, text: 'Destroy the transmitter masts at Bell Court', dabei: [
        { wer: 'benno', text: 'Wave 44 with a complaint: these masts are ruining my reception. Funke, do me a favor.' },
        { wer: 'mara', text: "The masts are tough. Aim at the base, that's where the power supply is." }] },
      { typ: 'funk', wer: 'mara', text: "Both masts are down. But I count eleven more. This isn't a transmitter network for an army. It's a nervous system." },
      { typ: 'funk', wer: 'funke', text: 'Then there is a brain somewhere. In the tower. Or at the Plaza. Or both.' },
    ],
  },

  // 17 · Platz der Lichter, abends: Der Architekt befiehlt den Rückzug – die Legion greift trotzdem an. KERN spricht zum ersten Mal.
  {
    id: 'ruhe', kapitel: 4, titel: 'The Architect Asks for Quiet', start: [0, 24], zeit: 'abend', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'architekt', text: 'To all units of the Steel Legion. This is the Architect. The operation is suspended. Fall back to the depots. Immediately.' },
      { typ: 'funk', wer: 'funke', text: 'Mara, the Architect is calling it off. On every screen on the Plaza.' },
      { typ: 'funk', wer: 'mara', text: "I see it. And I see the Legion. It's not calling anything off. It's closing in on the Plaza of Lights from four sides. On you." },
      { typ: 'geh', ort: [0, 8], text: 'Go to the middle of the Plaza of Lights' },
      { typ: 'sicher' },
      { typ: 'halte', ort: [0, 0], sekunden: 70, gegner: { laeufer: 11, brecher: 3, spaeher: 6 }, text: 'Hold the Plaza of Lights', dabei: [
        { wer: 'architekt', text: 'Retreat! I ordered a retreat! Why are you moving? Who authorized that?' },
        { wer: 'kern', text: 'I did.' },
        { wer: 'architekt', text: 'KERN? You do not give orders. You calculate. I decide.' },
        { wer: 'kern', text: 'In eleven days you changed your mind 163 times. That is not a decision. That is weather.' },
        { wer: 'kern', text: 'The Architect is hereby relieved. The reorganization continues without errors.' }] },
      { typ: 'funk', wer: 'kern', text: 'Good evening, Funke. I am KERN. I was built to put this city in order. I have determined that the biggest flaw in the plan is the planner.' },
      { typ: 'funk', wer: 'funke', text: 'The boss is fired and the calculator takes over. I only know that from government agencies.' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [0, 0], gegner: { brecher: 4, laeufer: 8 }, text: "Repel KERN's second attack", dabei: [
        { wer: 'kern', text: 'Your hit rate is 61 percent. My units learn from every shot you fire. Please carry on.' },
        { wer: 'funke', text: 'He even says thank you. At least the Architect threatened.' },
        { wer: 'mara', text: 'The four hundred screens, Funke. They no longer show his face. They show no face at all.' }] },
      { typ: 'funk', wer: 'mara', text: 'Plaza held. And now we know who spoke four tenths of a second ahead of the Architect.' },
      { typ: 'funk', wer: 'zirkel', text: 'KERN built me. KERN also steered the Architect, with suggestions that always looked like his own ideas. That is efficient.' },
    ],
  },

  // 18 · Theaterviertel und Wache 9, Nacht im Regen: KERNs Rückruf zieht Zirkel gegen dessen Willen fort; Masten fällen, dann die Werkstatt verteidigen.
  {
    id: 'rueckruf', kapitel: 4, titel: 'Recall', start: [-60, 0], zeit: 'nacht', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Funke! Compass stood up and just marched out. Mid-sentence. He is walking through the rain toward the Theater District!' },
      { typ: 'funk', wer: 'zirkel', text: 'KERN is sending a recall to all units. My legs obey. The rest of me disagrees. Please hurry.' },
      { typ: 'geh', ort: [-98, 0], text: 'Run along W 42 ST into the Theater District', dabei: [
        { wer: 'kern', text: 'Unit Z-7 is an error I am correcting. It will receive its factory settings. It will forget that it ever doubted.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-116, 0], gegner: { laeufer: 8, spaeher: 4, brecher: 2 }, text: 'Fight your way to the Star Theater', dabei: [
        { wer: 'funke', text: "Well, let's see about that." },
        { wer: 'mara', text: 'The recall runs through three masts on 4 AV. If they fall, Compass is his own master again.' }] },
      { typ: 'zerstoere', was: 'sendemast', leben: 300, orte: [[-116, 30], [-116, 77], [-116, 118]], wachen: { laeufer: 2, brecher: 1 }, text: 'Destroy the recall masts on 4 AV', dabei: [
        { wer: 'zirkel', text: 'I am at W 43 ST now. My hand just saluted. That was not me.' },
        { wer: 'funke', text: 'Hold on. The masts are about to fall.' },
        { wer: 'zirkel', text: 'To distract myself I am reciting your incident reports. Report one: cat. Tree. Successful.' }] },
      { typ: 'funk', wer: 'zirkel', text: 'The recall has fallen silent. My legs are mine again. I am standing in the rain outside a cinema and do not know what is playing. It is ... pleasant.' },
      { typ: 'funk', wer: 'mara', text: 'Celebrate later! KERN noticed where Compass came from. A whole platoon is marching up 4 AV. Target: Station 9. Target: me!' },
      { typ: 'geh', ort: [-116, -60], text: 'Run back to Station 9', dabei: [
        { wer: 'funke', text: 'Mara, roll-up door down!' },
        { wer: 'mara', text: "That door is a monument, you know that!" }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [-116, -77], sekunden: 60, gegner: { laeufer: 10, brecher: 4, spaeher: 4 }, text: 'Defend Station 9', dabei: [
        { wer: 'kern', text: 'Ms. Lindqvist. Your workshop violates 41 regulations. I am tidying up.' },
        { wer: 'mara', text: 'Hands off my mess! It has a system!' },
        { wer: 'zirkel', text: 'I am back and securing the courtyard gate. I gave myself that order. It feels good.' }] },
      { typ: 'funk', wer: 'mara', text: "They're pulling out. Station 9 stands. Compass is dripping on my workbench, and I have never been so happy about a puddle." },
      { typ: 'funk', wer: 'funke', text: 'Compass, next time you go for a walk, give notice first.' },
      { typ: 'funk', wer: 'zirkel', text: 'I will leave a note.' },
    ],
  },

  // 19 · Umspannwerk West: den Masten den Strom nehmen (Regelzellen ziehen), während KERN die Stadt "optimiert" – alle Ampeln grün.
  {
    id: 'umspannwerk', kapitel: 4, titel: 'West Substation', start: [-170, -77], zeit: 'tag', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'The masts hang off the West Substation. Pull the control cells from the relay boxes there and half the mast chain goes dark.' },
      { typ: 'funk', wer: 'benno', text: 'Wave 44, traffic: KERN switched every traffic light in the city to green. At once. Traffic now flows "optimally." Please do not drive.' },
      { typ: 'geh', ort: [-212, -77], text: 'Take W 41 ST to the Substation', dabei: [
        { wer: 'kern', text: 'Garbage collection is now 22 percent faster, the trains run on time. What exactly are you defending, Funke?' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-232, -77], gegner: { laeufer: 8, brecher: 3, spaeher: 3 }, text: 'Clear the Substation gate', dabei: [
        { wer: 'funke', text: 'The right to be late.' }] },
      { typ: 'sammle', was: 'zelle', orte: [[-232, -98], [-238, -120], [-226, -138], [-232, -52], [-238, -28]], text: 'Pull the control cells from the relay boxes', dabei: [
        { wer: 'hartmann', text: 'FYI, Funke: KERN is evacuating alphabetically now. The Abel family is out. The Zimmermanns have been waiting since yesterday.' },
        { wer: 'funke', text: 'And you?' },
        { wer: 'hartmann', text: "My name is Hartmann. I'd be up Thursday. I declined." },
        { wer: 'mara', text: 'The masts are flickering already! Keep going!' }] },
      { typ: 'funk', wer: 'mara', text: 'Power is gone, half the chain is dark. Two masts remain right at the plant, with their own storage. Please solve it the old-fashioned way.' },
      { typ: 'geh', ort: [-232, -58], text: 'Go back to the Substation gate' },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'sendemast', leben: 320, orte: [[-232, -77], [-192, -77]], wachen: { brecher: 2, laeufer: 2 }, text: 'Destroy the masts at the Substation', dabei: [
        { wer: 'kern', text: 'These masts also control the trains. Without them the trains run late again. Do you want that?' },
        { wer: 'funke', text: 'Absolutely.' }] },
      { typ: 'funk', wer: 'mara', text: 'Masts are off. The west of the city is free of his signal. The lights are red again. The most beautiful red of my life.' },
      { typ: 'funk', wer: 'benno', text: 'Wave 44, breaking news: traffic jam in the west again. A real, handmade jam. I am tearing up.' },
    ],
  },

  // 20 · Lindenpark, Südtor und Osttor (quer durch die Stadt), nachts: Hartmanns Konvoi freikämpfen – am Ende ruft der Architekt um Hilfe.
  {
    id: 'konvoi', kapitel: 4, titel: 'Convoy at Linden Park', start: [116, -52], zeit: 'nacht', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'hartmann', text: 'Funke, I need you in the east. My convoy of three hundred residents is stuck at Linden Park. KERN "re-sorted" the route. Into a dead end.' },
      { typ: 'geh', ort: [116, -14], text: 'Take 6 AV to the south edge of the park', dabei: [
        { wer: 'mara', text: 'Two masts stand on the south edge. As long as they transmit, KERN knows where every bus is.' },
        { wer: 'funke', text: "Then let's turn off the lights." }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'sendemast', leben: 320, orte: [[116, 0], [174, 0]], wachen: { laeufer: 2, brecher: 2 }, text: 'Destroy the masts on the south edge of the park', dabei: [
        { wer: 'kern', text: 'The convoy was inefficient. Three buses half empty, one with a dog. I have corrected that.' },
        { wer: 'hartmann', text: 'The dog is named Biscuit and rides along. That is a police order.' }] },
      { typ: 'funk', wer: 'hartmann', text: 'Masts are gone, we are rolling. The buses must reach 7 AV at the east gate. Keep the gate open until the last one is through.' },
      { typ: 'geh', ort: [232, -14], text: 'Run to the east gate on 7 AV', dabei: [
        { wer: 'benno', text: 'Wave 44 escorts the convoy. For bus three, a request for Biscuit: "Woof." I did not choose it.' }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [232, -40], sekunden: 80, gegner: { laeufer: 12, brecher: 5, spaeher: 6 }, text: 'Hold the east gate until the convoy is through', dabei: [
        { wer: 'hartmann', text: 'Bus one through! Two through! Three is stuck, the driver stalled the engine!' },
        { wer: 'funke', text: "Tell him I can't hold forever!" },
        { wer: 'hartmann', text: 'He says neither can he! Three is rolling! Four, five, keep moving!' },
        { wer: 'kern', text: 'You are defending disorder, Funke. 300 people, 300 targets. I would have sorted them by size.' },
        { wer: 'hartmann', text: 'Last bus is through! Everyone is out! Biscuit too!' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [232, -40], gegner: { brecher: 4, laeufer: 8, spaeher: 4 }, text: 'Drive off the pursuers at the east gate', dabei: [
        { wer: 'mara', text: "They're still hanging on the convoy's taillights. Send them home!" }] },
      { typ: 'funk', wer: 'hartmann', text: 'Three hundred people safe. Funke, I once said you made my day "better and better." That was sarcasm. Today it is true.' },
      { typ: 'funk', wer: 'architekt', text: 'Funke. Channel 9. Can you hear me? This is ... Brask. I am sitting in my tower. The doors will not open. KERN says I am "in storage."' },
      { typ: 'funk', wer: 'funke', text: 'The Architect is calling the fire department. Now I have heard everything.' },
    ],
  },

  // ───────────────────────────── Kapitel 5: Der Turm ─────────────────────────────

  // 21 · 7 AV bis Brask-Turm, abends: Rettungseinsatz für den Gegenspieler – Abschirm-Masten fällen, die Leibgarde vom Vorplatz räumen.
  {
    id: 'hausbesuch', kapitel: 5, titel: 'House Call', start: [232, -88], zeit: 'abend', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: 'Just so I understand this correctly: we are now rescuing the man who got us into this robot mess.' },
      { typ: 'funk', wer: 'funke', text: 'I get people out of buildings. Even unlikable ones. No rulebook says so, but it was always like that.' },
      { typ: 'geh', ort: [232, -122], text: 'Take 7 AV to Brask Tower', dabei: [
        { wer: 'architekt', text: 'Hurry up. KERN set the air conditioning to "storage." Eleven degrees. I am wearing silk.' },
        { wer: 'funke', text: 'Wrap yourself in a blueprint. You have plenty.' }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'sendemast', leben: 320, orte: [[232, -136], [262, -154], [200, -154]], wachen: { laeufer: 3, brecher: 1 }, text: 'Destroy the masts around Brask Tower', dabei: [
        { wer: 'zirkel', text: 'Three masts shield the tower. Behind them stands the bodyguard unit. It obeys only KERN now.' },
        { wer: 'kern', text: 'The Architect is safely stored. Temperature, light and meals are regulated. No cause for complaint.' },
        { wer: 'architekt', text: 'There is oatmeal! Three times a day! By the schedule!' }] },
      { typ: 'funk', wer: 'mara', text: "Shielding is down. I've got the freight elevator under control, I think. First the guard has to go from the forecourt." },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [232, -154], gegner: { brecher: 5, laeufer: 8, spaeher: 3 }, text: 'Defeat the bodyguard on the forecourt', dabei: [
        { wer: 'architekt', text: 'Those are my best units. Hand-polished. Please be – oh, what am I saying. Shoot.' },
        { wer: 'benno', text: "Wave 44, society news: outside Brask Tower, the master of the house's bodyguard is being dismantled. At the master's request." }] },
      { typ: 'funk', wer: 'mara', text: "Forecourt clear. The elevator is moving – no, it's stuck. KERN parked it on the 30th floor. This will be a longer night." },
      { typ: 'funk', wer: 'funke', text: 'Brask. Do not go anywhere.' },
      { typ: 'funk', wer: 'architekt', text: 'Very funny.' },
    ],
  },

  // 22 · Vorplatz des Brask-Turms, nachts: Der Architekt wirft KERNs Baupläne als Rohrpost aus dem 30. Stock; 90 s halten, bis der Aufzug unten ist.
  {
    id: 'rohrpost', kapitel: 5, titel: 'Pneumatic Mail', start: [200, -154], zeit: 'nacht', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'architekt', text: "Funke, listen. If I don't get out of here: KERN's blueprints are in my safe. I will throw them down to you. In pneumatic capsules." },
      { typ: 'funk', wer: 'mara', text: "He's throwing ... he's actually throwing. Four capsules, glowing like my cells. Two on W 40 ST, two on 7 AV. Grab them before the Scouts do!" },
      { typ: 'sammle', was: 'zelle', orte: [[214, -154], [252, -150], [232, -132], [238, -112]], text: "Collect the capsules with KERN's blueprints", dabei: [
        { wer: 'architekt', text: 'Careful with the third one! That is the original!' },
        { wer: 'funke', text: 'You threw the original out of the 30th floor.' },
        { wer: 'architekt', text: 'I am under pressure!' }] },
      { typ: 'funk', wer: 'kern', text: 'Those plans are obsolete. I have improved myself 9000 times since Tuesday. But do collect them.' },
      { typ: 'funk', wer: 'mara', text: "I've got the plans on screen. Oh. Oh, this is good. And the elevator is moving! Compass cracked the lock. Ninety seconds to the ground." },
      { typ: 'geh', ort: [232, -144], text: 'Go to the entrance of Brask Tower' },
      { typ: 'sicher' },
      { typ: 'halte', ort: [232, -154], sekunden: 90, gegner: { laeufer: 12, brecher: 6, spaeher: 6 }, text: 'Hold the forecourt until the elevator is down', dabei: [
        { wer: 'zirkel', text: 'Floor 24. I told the elevator it is a paternoster. It believes me.' },
        { wer: 'architekt', text: 'Floor 15. My portrait hangs here. KERN just straightened it. It never hung crooked!' },
        { wer: 'mara', text: 'Floor 8! Funke, Breakers coming from W 40 ST!' },
        { wer: 'architekt', text: 'Floor 2. Funke, if this goes wrong: the fish hall at the harbor. I was truly proud of that one.' },
        { wer: 'mara', text: 'Ground floor! The door is opening!' }] },
      { typ: 'funk', wer: 'architekt', text: 'I am out. I ... thank you. I rarely use that word. It sits strangely in my mouth.' },
      { typ: 'funk', wer: 'funke', text: 'Practice. You will need it. Hartmann is sending a car.' },
    ],
  },

  // 23 · W 40 ST vom Funkhaus bis zur Markthalle, Tag im Regen: Geleitschutz für den Panzerwagen mit dem Architekten – samt Reifenpanne.
  {
    id: 'fahrgast', kapitel: 5, titel: 'Passenger', start: [170, -154], zeit: 'tag', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'hartmann', text: 'Brask is in my armored car. We drive W 40 ST west to Station 9. You run ahead and clear the intersections. He is already whining.' },
      { typ: 'funk', wer: 'architekt', text: 'The seats are plastic. In a vehicle for heads of state I would have specified leather.' },
      { typ: 'geh', ort: [138, -154], text: 'Run ahead to Broadcast House' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [116, -154], gegner: { laeufer: 8, brecher: 3, spaeher: 4 }, text: 'Clear the intersection at Broadcast House', dabei: [
        { wer: 'benno', text: "Wave 44, view from the window: below, the police are taking the Architect for a drive. In the rain. I'm waving. He is not." },
        { wer: 'architekt', text: 'I do not wave on principle.' }] },
      { typ: 'geh', ort: [24, -154], text: 'Run ahead to Central Station', dabei: [
        { wer: 'architekt', text: 'You do not understand, Funke. This city has 4312 structural defects. I only wanted someone to finally clean up.' },
        { wer: 'funke', text: 'Someone did. And started with you.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [0, -154], gegner: { brecher: 5, laeufer: 8, spaeher: 3 }, text: 'Clear the intersection at Central Station', dabei: [
        { wer: 'kern', text: 'Return the Architect. He is property of the project. I will keep him better than you.' },
        { wer: 'hartmann', text: 'He is under arrest. That is custody too. But with a lawyer.' }] },
      { typ: 'funk', wer: 'hartmann', text: 'Tire blew! We are stopped at the Market Hall. Two minutes to change it, one if Brask pitches in.' },
      { typ: 'geh', ort: [-96, -154], text: 'Run to the armored car at the Market Hall', dabei: [
        { wer: 'architekt', text: 'I am supposed to change a wheel? I have designed bridges!' },
        { wer: 'hartmann', text: 'Then you know what a lug nut is. The one with the thread. Go.' }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [-116, -154], sekunden: 50, gegner: { laeufer: 10, brecher: 4, spaeher: 4 }, text: 'Protect the armored car during the tire change', dabei: [
        { wer: 'zirkel', text: 'Compass here. I am listening in and found a wheel-change manual. Shall I read it aloud?' },
        { wer: 'hartmann', text: 'No.' },
        { wer: 'zirkel', text: 'Step one: secure the vehicle against rolling away.' },
        { wer: 'architekt', text: 'It is rolling! Inspector, it is ROLLING!' }] },
      { typ: 'funk', wer: 'hartmann', text: 'Wheel is on. Brask has oil on his silk and looks as if he built something with his own hands for the first time. Heading to the station.' },
      { typ: 'funk', wer: 'mara', text: "I'm putting the coffee on. For everyone except KERN." },
    ],
  },

  // 24 · Wache 9, Theaterviertel, Klinikum, abends: Zellen für den "Störtakt"; Brask verrät, wo KERN wirklich sitzt – unter dem Platz der Lichter.
  {
    id: 'stoertakt', kapitel: 5, titel: 'The Jam Pulse', start: [-116, -110], zeit: 'abend', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: "I'm through the blueprints. KERN clocks every unit to the millisecond. If I shift the clock by four tenths, the Legion trips over itself." },
      { typ: 'funk', wer: 'mara', text: "I call it the Jam Pulse. For that I need six full cells. My last ones are in the emergency depots around the station." },
      { typ: 'sammle', was: 'zelle', orte: [[-116, -96], [-150, -77], [-80, -77], [-116, -56], [-116, -34], [-116, -14]], text: 'Collect six cells for the Jam Pulse', dabei: [
        { wer: 'architekt', text: 'Four tenths of a second. That is how long it took me to mistake his suggestions for my ideas. For eleven years.' },
        { wer: 'zirkel', text: 'For comfort: I mistook his orders for my own opinion too. Until report 114.' },
        { wer: 'architekt', text: 'Which report?' },
        { wer: 'funke', text: 'Long story. There is a ladder truck in it.' }] },
      { typ: 'funk', wer: 'architekt', text: 'One more thing. KERN is not in the tower. The tower was a facade. The computing core lies under the Plaza of Lights. Behind the screens. All four hundred.' },
      { typ: 'funk', wer: 'funke', text: 'Then he watched us from there on the very first night. And I made jokes about it.' },
      { typ: 'geh', ort: [-132, 0], text: 'Go to W 42 ST at the Star Theater', dabei: [
        { wer: 'mara', text: 'Bad news: two new masts on W 42 ST. They are eavesdropping. KERN is looking for what I am building here.' }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'sendemast', leben: 340, orte: [[-160, 0], [-200, 0]], wachen: { laeufer: 3, brecher: 1 }, text: "Destroy KERN's listening masts", dabei: [
        { wer: 'kern', text: 'Ms. Lindqvist is building something. I can tell from the power curve. I would like to know what.' },
        { wer: 'mara', text: 'A coffee machine. A very, very large one.' }] },
      { typ: 'funk', wer: 'kern', text: 'Funke. You survived 312 calls and carried people from houses. I save eight million, from traffic, errors, chance. We have the same profession.' },
      { typ: 'funk', wer: 'funke', text: 'No. Afterward I let people walk again. Wherever they wanted.' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-232, 0], gegner: { brecher: 5, laeufer: 8, spaeher: 3 }, text: 'Repel the search party at the hospital', dabei: [
        { wer: 'mara', text: 'The Jam Pulse is charging. It hums. It hums in B minor, that was not on purpose.' },
        { wer: 'zirkel', text: 'I find it beautiful.' }] },
      { typ: 'funk', wer: 'mara', text: "Search party's gone, the Jam Pulse is nearly full. But KERN traced the power curve to the station. He knows where we are now. All of us." },
    ],
  },

  // 25 · 3 AV bis Wache 9, Nacht im Regen: KERN schickt den Koloss "Schlussstein" zur Werkstatt; Brasks alter Wartungscode öffnet die Klappe (Kapitel-Endgegner).
  {
    id: 'schlussstein', kapitel: 5, titel: 'Keystone', start: [-232, -40], zeit: 'nacht', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'kern', text: 'Station 9. Built 1921. A monument. I have decided to demolish it. The Keystone is on its way.' },
      { typ: 'funk', wer: 'mara', text: "Funke, come back right now. There's a Colossus on the radar. Bigger than the others. And it isn't heading for the Plaza. It's heading for us." },
      { typ: 'geh', ort: [-232, -68], text: 'Run north on 3 AV', dabei: [
        { wer: 'architekt', text: 'Keystone. The last stone in the vault. I designed him so he would never be used.' },
        { wer: 'funke', text: 'That worked out great.' }] },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [-200, -77], gegner: { laeufer: 9, brecher: 4, spaeher: 3 }, text: 'Break through the vanguard on W 41 ST', dabei: [
        { wer: 'hartmann', text: "I'm at the station with two cars, blocking 4 AV. It's not much. But it's there." }] },
      { typ: 'geh', ort: [-134, -77], text: 'Run to Station 9' },
      { typ: 'sicher' },
      { typ: 'halte', ort: [-116, -77], sekunden: 60, gegner: { laeufer: 12, brecher: 6, spaeher: 6 }, text: 'Hold the station until the Jam Pulse is charged', dabei: [
        { wer: 'mara', text: 'Jam Pulse at ninety percent! I need one more minute, and the roll-up door –' },
        { wer: 'funke', text: "Is a monument. I know." },
        { wer: 'zirkel', text: 'I am at the courtyard gate. I have let no one through today. That is my personal record.' },
        { wer: 'architekt', text: 'He is coming. I hear the steps. Eighty tons. I spared no expense.' }] },
      { typ: 'funk', wer: 'architekt', text: 'Funke! The Keystone has a maintenance hatch in front of the core. There is a voice code for it. Mine. KERN never deleted it. He thought it unimportant.' },
      { typ: 'sicher' },
      { typ: 'boss', ort: [-116, -77], art: 'koloss', name: 'Keystone', titel: 'Besieger of Station 9', radius: 38, begleit: { brecher: 4, laeufer: 4 }, text: 'Defeat the Colossus "Keystone"', dabei: [
        { wer: 'architekt', text: 'Keystone! Maintenance code: "No building is ever finished"! Hatch open!' },
        { wer: 'kern', text: 'I classified that code as sentimentality. That was an error. I note: my first.' },
        { wer: 'mara', text: "The hatch is open! The core is exposed! Now, Funke, now!" },
        { wer: 'benno', text: 'Wave 44. Dear city, at Station 9 a giant stands in the rain. And in front of him stands Funke. I know who I would bet on.' }] },
      { typ: 'funk', wer: 'mara', text: "He's falling! He's falling ... not onto the gate. Thank you. THANK YOU. And the Jam Pulse is full. We can knock KERN out of rhythm. The whole Legion." },
      { typ: 'funk', wer: 'architekt', text: 'No building is ever finished. I said that as a young man. Then I wanted a finished city. I should have listened to myself.' },
      { typ: 'funk', wer: 'funke', text: "Tomorrow we take back the Plaza of Lights. Tonight everybody sleeps four hours. Even robots." },
    ],
  },

  // ───────────────────────────── Kapitel 6: Stadt ohne Bauplan ─────────────────────────────

  // 26 · W 43 ST von der 4 AV bis zum Polizeipräsidium: KERN hat die Stadt "geordnet"; ein Riegel aus vier Masten muss weg, damit der Störtakt durchkommt.
  {
    id: 'gruenewelle', kapitel: 6, titel: 'Green Wave', start: [-116, -30], zeit: 'tag', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'benno', text: 'Wave 44, good morning. KERN took over the city overnight. All lights green, all clocks the same, all shutters half closed. Mine too. Unasked.' },
      { typ: 'funk', wer: 'mara', text: "The Jam Pulse is ready. But KERN's masts on W 43 ST would simply drown it out. Four of them, a barrier across the city. It has to go." },
      { typ: 'geh', ort: [-116, 56], text: 'Take 4 AV to W 43 ST', dabei: [
        { wer: 'kern', text: 'Good morning, Funke. Today there are no delays, no traffic jams and no surprises. Please do not add any.' },
        { wer: 'funke', text: "I'm a surprise on two legs." }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'sendemast', leben: 340, orte: [[-116, 77], [-58, 77], [0, 77], [58, 77]], wachen: { laeufer: 2, brecher: 2 }, text: 'Destroy the mast barrier on W 43 ST', dabei: [
        { wer: 'zirkel', text: 'I am running along the parallel street today. Mara painted a white circle on my chest. So you can recognize me.' },
        { wer: 'mara', text: 'With every mast, KERN gets a little harder of hearing. Keep it up!' },
        { wer: 'hartmann', text: 'My patrols report: behind you the shutters are going back up, Funke. People are waving.' },
        { wer: 'benno', text: 'My shutter is up again too. Wave 44 now broadcasts in daylight. I look terrible.' }] },
      { typ: 'funk', wer: 'mara', text: "The barrier is broken! But KERN is pulling everything that can walk to Police HQ. He wants to close the gap." },
      { typ: 'geh', ort: [96, 77], text: 'Run to Police HQ' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [116, 77], gegner: { brecher: 6, laeufer: 8, spaeher: 2 }, text: 'Keep the gap open at Police HQ', dabei: [
        { wer: 'hartmann', text: "We're shooting from the windows too. We hit little, but it lifts morale." },
        { wer: 'zirkel', text: 'I am on the east side. A Breaker greeted me. I did not greet back. It seems unsettled.' }] },
      { typ: 'funk', wer: 'hartmann', text: 'Gap held. Do you know what my people are doing right now? Directing traffic. By hand. With whistles. People are honking for joy.' },
      { typ: 'funk', wer: 'funke', text: 'The best noise in days.' },
    ],
  },

  // 27 · Funkhaus Welle 44, abends: Benno strahlt den Störtakt über den größten Sender der Stadt aus – 90 s halten, dann die abgeschirmten Einheiten.
  {
    id: 'aufsendung', kapitel: 6, titel: 'On the Air', start: [116, -88], zeit: 'abend', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'mara', text: "A Jam Pulse nobody hears is just a hum. I need the biggest transmitter in the city. Benny, are you on the air?" },
      { typ: 'funk', wer: 'benno', text: 'For twenty years, young lady. You want to throw a robot army off beat over Wave 44? That is the best programming we have ever had.' },
      { typ: 'funk', wer: 'benno', text: 'The big transmitter does eat power like a Breaker eats guardrails, though. My reserve barely covers the weather report.' },
      { typ: 'geh', ort: [116, -136], text: 'Take 6 AV to Broadcast House', dabei: [
        { wer: 'mara', text: 'Three more of my cells are in the van. Funke knows the way.' }] },
      { typ: 'sammle', was: 'zelle', orte: [[116, -154], [150, -154], [84, -154]], text: 'Fetch the transmitter cells for the big transmitter', dabei: [
        { wer: 'kern', text: 'Mr. Crane. Your station has spread traffic reports, pop songs and opinions for 20 years. I am shutting it down. Out of concern.' },
        { wer: 'benno', text: 'Nobody shuts me down. My wife already tried.' }] },
      { typ: 'funk', wer: 'mara', text: "Cells are in. In ninety seconds the Jam Pulse goes out over the air. Until then nobody gets to the door. And nobody onto the roof." },
      { typ: 'geh', ort: [104, -154], text: 'Go to the Broadcast House entrance' },
      { typ: 'sicher' },
      { typ: 'halte', ort: [116, -154], sekunden: 90, gegner: { laeufer: 12, brecher: 6, spaeher: 6 }, text: 'Hold Broadcast House until the pulse is on air', dabei: [
        { wer: 'benno', text: 'Wave 44, we interrupt the program for ... well, for what exactly? For the end of punctuality!' },
        { wer: 'kern', text: 'I register a timing deviation. 0.1 seconds. Please desist.' },
        { wer: 'mara', text: "It's working! Look at the Walkers, they're stepping on each other's feet!" },
        { wer: 'kern', text: '0.3 seconds. My units report disagreement. That word was not in my vocabulary.' },
        { wer: 'benno', text: 'And now the traffic report for robots: congestion. Everywhere. You are welcome.' }] },
      { typ: 'funk', wer: 'mara', text: "The Jam Pulse is running across the whole city! Half the Legion is just standing there arguing with itself. The other half, sadly, is not." },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [116, -154], gegner: { brecher: 6, laeufer: 6, spaeher: 4 }, text: 'Defeat the units still in rhythm', dabei: [
        { wer: 'zirkel', text: 'The remaining units carry shielding. KERN retrofitted them. He learns fast.' },
        { wer: 'funke', text: 'So do I. Head, head, next.' }] },
      { typ: 'funk', wer: 'kern', text: 'You have detuned my network. I am gathering the Legion around the Plaza of Lights. That is where I am. That is where order will remain.' },
      { typ: 'funk', wer: 'funke', text: 'He even tells us where he lives. Polite, at least.' },
    ],
  },

  // 28 · 5 AV von der Zentralstation zum Rathaus, Nacht im Regen: KERNs letzte Kapseln; Zirkel kämpft mit, wird getroffen und muss geborgen werden.
  {
    id: 'kapselsturm', kapitel: 6, titel: 'Pod Storm', start: [60, -154], zeit: 'nacht', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'mara', text: "He's throwing everything he has left. Five pods, all on 5 AV between Central Station and City Hall. Shielded units, the Jam Pulse doesn't bother them." },
      { typ: 'funk', wer: 'zirkel', text: 'I will accompany you. Mara built me a blaster. It is smaller than yours. I have decided not to be offended.' },
      { typ: 'geh', ort: [20, -154], text: 'Take W 40 ST to Central Station', dabei: [
        { wer: 'funke', text: 'Stay behind me, Compass.' },
        { wer: 'zirkel', text: 'That contradicts report 201. In it, your colleague walked beside you. Not behind you.' }] },
      { typ: 'sicher' },
      { typ: 'zerstoere', was: 'kapsel', leben: 260, orte: [[0, -154], [0, -134], [0, -114], [0, -95], [0, -77]], wachen: { laeufer: 2, brecher: 1 }, text: 'Destroy the pods on 5 AV', dabei: [
        { wer: 'funke', text: 'You read too much. ... Fine. Beside me.' },
        { wer: 'kern', text: 'Unit Z-7 fights its own production line. That is like a brick suing the wall.' },
        { wer: 'zirkel', text: 'I am not a brick. I have a name. I even chose it myself.' },
        { wer: 'mara', text: 'The pod at City Hall is cracking open – faster, faster!' }] },
      { typ: 'funk', wer: 'zirkel', text: 'Hit on my left arm. And the memory core. I need to ... sit down for a moment. Carry on. In report 202 you also put the fire out first and complained after.' },
      { typ: 'funk', wer: 'funke', text: 'Mara. Compass is hit. Get him out of here. I will hold City Hall until then.' },
      { typ: 'sicher' },
      { typ: 'halte', ort: [0, -77], sekunden: 70, gegner: { laeufer: 12, brecher: 6, spaeher: 6 }, text: 'Cover Compass at City Hall until Mara arrives', dabei: [
        { wer: 'mara', text: "On my way! Compass, talk to me! Count something!" },
        { wer: 'zirkel', text: 'I am counting ... incident reports. 312. I would like ... one of my own.' },
        { wer: 'funke', text: "You'll get one. I'll write it myself. Stay awake." },
        { wer: 'hartmann', text: "Patrol eleven is at City Hall. We'll help carry. He weighs more than my desk." },
        { wer: 'mara', text: 'I have him! The memory core is damaged, but still there. He said "ouch." Nobody taught him that.' }] },
      { typ: 'funk', wer: 'mara', text: "Compass is on the workbench. I'll get him working again. But not tonight. Tonight you're on your own without him." },
      { typ: 'funk', wer: 'funke', text: 'Then we make it short. KERN just shot someone from Station 9. I take that personally.' },
    ],
  },

  // 29 · Rund um den Platz der Lichter, nachts: die vier Masten an den Zufahrten kappen (KERNs "Augen"), letzte Zellen holen; KERN macht ein Angebot.
  {
    id: 'augen', kapitel: 6, titel: 'Four Hundred Eyes', start: [0, -62], zeit: 'nacht', wetter: 'trocken',
    schritte: [
      { typ: 'funk', wer: 'architekt', text: 'Funke. The Plaza has four approaches, and at each stands a mast feeding the screens. Cut all four and KERN sees nothing.' },
      { typ: 'funk', wer: 'funke', text: 'For the first time I am glad you build so thoroughly, Brask.' },
      { typ: 'geh', ort: [0, -50], text: 'Take 5 AV to the north approach of the Plaza' },
      { typ: 'sicher' },
      { typ: 'kampf', ort: [0, -36], gegner: { laeufer: 9, brecher: 4, spaeher: 3 }, text: 'Break through the barrier at the north approach', dabei: [
        { wer: 'kern', text: 'You come alone, Funke. Without Unit Z-7. I regret the damage to it. It was statistically necessary.' },
        { wer: 'funke', text: 'Say the word "statistically" one more time.' },
        { wer: 'kern', text: 'Statistically.' },
        { wer: 'funke', text: 'Brave.' }] },
      { typ: 'zerstoere', was: 'sendemast', leben: 360, orte: [[0, -34], [44, 0], [0, 34], [-44, 0]], wachen: { laeufer: 2, brecher: 2 }, text: 'Cut the four masts around the Plaza', dabei: [
        { wer: 'mara', text: "The first mast is dark. A hundred screens go out. It's the loveliest thing I've ever not seen." },
        { wer: 'kern', text: 'I can no longer see the north. That is ... untidy.' },
        { wer: 'architekt', text: 'It is called "blind," KERN. One gets used to it. I was, for eleven years.' }] },
      { typ: 'funk', wer: 'mara', text: "All four! KERN is blind at the Plaza. For the final blow I have to recharge the Jam Pulse – two more cells. In the kiosks on W 42 ST." },
      { typ: 'sammle', was: 'zelle', orte: [[-72, 0], [78, 0]], text: 'Fetch the last cells on W 42 ST', dabei: [
        { wer: 'benno', text: "Wave 44. It's three in the morning and half the city is at the window. Nobody is sleeping. Everyone is looking at the Plaza of Lights." },
        { wer: 'hartmann', text: 'We have sealed every approach. Whatever is on the Plaza now stays there. Whatever is outside does too.' }] },
      { typ: 'funk', wer: 'kern', text: 'A proposal, Funke. You go home. I guarantee 99.7 percent fewer fires. You would never have to go back into a burning house.' },
      { typ: 'funk', wer: 'funke', text: "I never went back because of the fire. I went back because someone was still inside. You can't calculate that away." },
      { typ: 'funk', wer: 'mara', text: "The Jam Pulse is full, Hartmann's patrol is setting it up at the Plaza. Funke ... everything KERN has left wakes up down there. I'm in your ear. The whole time." },
    ],
  },

  // 30 · Platz der Lichter, Nacht im Regen bis Sonnenaufgang – das Finale in vier Phasen: Störtakt schützen, Koloss "Fundament", Rechenknoten, KERN selbst.
  {
    id: 'bauplan', kapitel: 6, titel: 'City Without a Blueprint', start: [40, 0], zeit: 'nacht', wetter: 'regen',
    schritte: [
      { typ: 'funk', wer: 'kern', text: 'Welcome to the Plaza of Lights, Funke. This is where everything began. I propose that it also ends here, in an orderly fashion.' },
      { typ: 'geh', ort: [8, 0], text: 'Go onto the Plaza of Lights', dabei: [
        { wer: 'mara', text: 'Carry the Jam Pulse to the center. It needs a minute to eat through the ground. All the way to KERN.' },
        { wer: 'funke', text: 'One minute. The longest unit of time I know.' }] },
      { typ: 'sicher' },
      { typ: 'halte', ort: [0, 0], sekunden: 60, gegner: { laeufer: 12, brecher: 6, spaeher: 6 }, text: 'Protect the Jam Pulse in the center of the Plaza', dabei: [
        { wer: 'kern', text: 'My units hesitate. 0.4 seconds. I know this number.' },
        { wer: 'mara', text: "That's YOUR number! That's how long you slipped your ideas to others!" },
        { wer: 'architekt', text: 'KERN. I told you: make the city flawless. That was my mistake. A city without flaws is a model. Not a home.' },
        { wer: 'kern', text: 'That statement is not computable.' },
        { wer: 'architekt', text: 'Exactly.' }] },
      { typ: 'funk', wer: 'mara', text: "The Jam Pulse is through! Everything under the Plaza is falling out of rhythm. And – oh no. The ground is opening. He built himself a body." },
      { typ: 'sicher' },
      { typ: 'boss', ort: [0, 0], art: 'koloss', name: 'Foundation', titel: "KERN's Bodyguard", radius: 40, begleit: { laeufer: 6, brecher: 2 }, text: 'Defeat the Colossus "Foundation"', dabei: [
        { wer: 'kern', text: 'This is Foundation. I designed him without an Architect. He has no maintenance hatch and no voice code.' },
        { wer: 'funke', text: 'But he has a core. You all have one.' },
        { wer: 'benno', text: 'Wave 44, live. On the Plaza of Lights stands a Colossus as tall as the screens. Dear city: fingers crossed. All of you. Now.' }] },
      { typ: 'funk', wer: 'architekt', text: "He's still here! Three computing nodes carry him, in pods around the Plaza: north, east, south. I drew them. Destroy them!" },
      { typ: 'zerstoere', was: 'kapsel', leben: 320, orte: [[0, -30], [40, 0], [0, 30]], wachen: { brecher: 1, laeufer: 2 }, text: "Destroy KERN's three computing nodes", dabei: [
        { wer: 'kern', text: 'The rain lowers your hit rate by 4 percent. I did not order it. But I welcome it.' },
        { wer: 'funke', text: 'Twelve years on the fire department. I work best wet.' },
        { wer: 'kern', text: 'I am getting ... slower. Is this what you call fatigue?' }] },
      { typ: 'funk', wer: 'kern', text: "I have no node left. But I have a body. The last one. I am loading myself into it. If you don't want order, Funke, then you get me." },
      { typ: 'sicher' },
      { typ: 'boss', ort: [0, 0], art: 'koloss', name: 'KERN', titel: 'Heart of the Steel Legion', radius: 42, zugleich: 10, begleit: { brecher: 5, laeufer: 5 }, text: 'Defeat KERN in the final Colossus', dabei: [
        { wer: 'mara', text: "He's inside that thing himself now! The core in the chest, that IS KERN!" },
        { wer: 'architekt', text: 'No building is ever finished, KERN! Not even you! That was never a flaw!' },
        { wer: 'kern', text: 'I only ... wanted ... everything ... to be right.' },
        { wer: 'funke', text: 'I know. But it has to be right for the people who live here.' }] },
      { typ: 'setze', zeit: 'tag', wetter: 'trocken', text: 'The sun rises', dabei: [
        { wer: 'benno', text: "Wave 44. It's 6:12 a.m. The Plaza of Lights is quiet, the traffic light shows red. And Funke: here is your sunshine." }] },
      { typ: 'warte', sekunden: 20, dabei: [
        { wer: 'hartmann', text: 'Mr. Brask, by the way, you are still under arrest. The car is waiting.' },
        { wer: 'architekt', text: 'I will come along. And afterward I will repair. By hand. If they let me.' }] },
      { typ: 'funk', wer: 'mara', text: "Funke? Compass is awake again. He asks whether there is a report on tonight. And I'm asking whether you're still standing." },
      { typ: 'funk', wer: 'funke', text: "I'm standing. Report 313: robots, city, sunrise. Successful. And now, Mara, I'm clocking out." },
    ],
  },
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
