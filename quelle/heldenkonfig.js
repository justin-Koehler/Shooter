// Gemeinsame Heldenkonfiguration des Trios (Report.md, Abschnitt 3 und 9). Nur Daten, keine Importe, keine Grafik.
//
// IDs sind stabil: sie stehen in Spielständen, im Netz und in Missionsdaten. Nie umbenennen.
// Jeder Held hat hier genau einen Block. Wer einen Helden baut, ändert nur seinen Block und setzt am Ende spielbar: true.
// Nicht spielbare Helden lassen sich mit ?held=<id> trotzdem ausprobieren.
//
// Felder
//   id, name, titel, mensch (the person behind it), farbe, rolle     rolle: Damage | Tank | Support
//   spielbar                          steht in der Heldenwahl
//   leben, panzer                     Vorrat und gelbe Rüstung (halbiert Schaden, solange sie hält)
//   mass                              Schaden der Gegner und Heilung × mass. Beim Trio immer MASS: die Gegnerwerte stammen aus
//                                     der Zeit mit 100 Leben. So bleibt 275 gegen 650 gegen 225 ein echter Unterschied.
//   ruestung                          Faktor auf eingehenden Schaden (1 = normal)
//   lauf, renn, sprungKraft, luftZug  m/s; luftZug: wie stark man in der Luft lenkt
//   koerper { h, r, auge }            Kollisionshöhe, Radius, Augenhöhe in m
//   autoRennen                        true: rennt von selbst los, Shift bleibt frei für eine Fähigkeit
//   ausdauer                          false: keine Ausdauer (das ganze Trio)
//   waffe, kraft, text, werte         Texte der Heldenwahl (englisch wie die Oberfläche)
//   tasten                            'Taste: Name – Wirkung' je Zeile (menue.js liest das Format)
//   schwierig, spruch                 difficulty and the hero's own line in the hero choice
//   chips                             2–3 Fähigkeiten: { taste, name, touch, symbol, knopf (eigener Handyknopf) } – symbol aus hudzeichen.js oder eigenes <svg>
//   neben                             kleine zweite Reihe: Schläge ohne Abklingzeit { taste, name, symbol }
//   super                             { name, dauer, ansage, text }; ladung: 'eigen' = Anzeige am Modell, keine Prozentzahl
//   wappen, waffenbild                optional eigenes <svg> für Menü (120 × 120) und Anzeige (120 × 40)
export const MASS = 2.25;
export const KOERPER = { h: 1.8, r: 0.36, auge: 1.66 };
export const KONFIG_VERSION = 2;   // gespeicherte Heldenwahl: 1 = funke|volta, 2 = Trio

export const TRIO = {
  funke: {
    id: 'funke', name: 'Funke', anFigur: true, titel: 'The Voice of the City', mensch: 'Jonas Keller', schwierig: 'Easy', spruch: 'They told me to leave people behind. I went back in.', farbe: '#ff7a1f', rolle: 'Damage', spielbar: true,
    leben: 225, panzer: 50, mass: MASS, ruestung: 1, lauf: 6.5, renn: 9, sprungKraft: 7.6, luftZug: 4.5, koerper: { ...KOERPER, auge: 1.72 }, antritt: 0.09, rollt: true, ausdauer: false, autoRennen: true,
    waffe: 'EMBER RIFLE', kraft: 'BREACH',
    text: 'A firefighter who was ordered to leave people behind, and went back in. His rifle gets hotter with every round, until it turns into a flamethrower all by itself.',
    werte: { leben: 3, tempo: 4, reichweite: 4, wucht: 4 },
    tasten: ['Left click: Ember Rifle – every round heats it; rounds bounce once, twice above 75% heat; glass and thin wood they punch through', 'Right click: Backblast – pressure blast that throws enemies and shots back; aim at the ground to fly, at a wall to push off', 'R: Vent Heat – reloading a hot rifle throws a blast of fire; press R again at the cyan mark to reload faster', 'V: Fire Axe – quick strike, rips off armour; the hotter the rifle, the harder it hits, from 75 % heat with a wave of fire', 'By itself: Spark – a burning enemy hit by the axe explodes and sets its neighbours on fire', 'Shift: Breach – a short straight ram, two charges, also in the air, jump cancels it; smashes doors, glass and house walls; above 75% heat a trail of fire and a shock wave', 'E: Pressure Tank – throw it, press E again or shoot it (stronger); it bounces and sticks to enemies; at your own feet it throws you up', 'Q: Flamethrower – needs no key, it starts by itself when the rifle is 100% hot; just look at them'],
    chips: [{ taste: 'R', name: 'Vent Heat', touch: 'RELOAD', uhr: 'ablassen', symbol: 'ventil' }, { taste: 'E', name: 'Pressure Tank', touch: 'TANK', knopf: 't-kraft', uhr: 'flasche', symbol: 'gasflasche' }, { taste: 'Shift', name: 'Breach', touch: 'BREACH', uhr: 'rutschen', symbol: 'powerslide' }],
    neben: [{ taste: 'V', name: 'Fire Axe – rips off armour', symbol: 'panzerbruch' }],
    super: { name: 'Flamethrower', dauer: 7, ladung: 'eigen', ansage: "Now it gets hot!", text: 'Every round heats the rifle, and style heats it faster: a bounced hit, three hits after a Breach, a blast into a group, a spark into a crowd, precise shots. At 100% it becomes a flamethrower by itself: seven seconds of fire wherever you look.' },
  },

  // Regeln in ballast.js, Verbindung zum Spiel in ballastspiel.js, Bild in ballastbild.js und ballastfigur.js
  ballast: {
    id: 'ballast', name: 'Ballast', anFigur: true, titel: 'The Last Train', mensch: 'Gabe Moreno', schwierig: 'Medium', spruch: 'My daughter was on the last train. I am still driving.', farbe: '#ffb21f', rolle: 'Tank', spielbar: true,
    leben: 450, panzer: 200, mass: MASS, ruestung: 0.7, lauf: 5.5, renn: 5.5, sprungKraft: 6.93, luftZug: 2.5, koerper: { h: 2.2, r: 0.45, auge: 2.1 }, ausdauer: false, autoRennen: true,
    waffe: 'PISTON FISTS', kraft: 'STEEL CABLE',
    text: 'Gabe Moreno drove the train that vanished with his daughter on board. The salvage suit holds the momentum that was left in him. Once he is moving, nothing stops him.',
    werte: { leben: 5, tempo: 5, reichweite: 1, wucht: 5 },
    tasten: ['Left click: Piston Fists – left, right, then both with a shock wave; from 10 m/s it becomes a shoulder ram', 'Right click: Rail Breaker – hold to charge, let go to launch them down the street', 'Shift: Steel Cable – hold to swing around pillars, walls and lamps, let go to keep the speed; aimed at a robot it pulls it in', 'Space: Hydraulic Jump – the faster you are, the farther it goes', 'E: Emergency Brake – turns your speed into a shock wave and a shield; from the air it slams down', 'Q: Derailment – when all three flywheels have locked in'],
    chips: [{ taste: 'RMB', name: 'Rail Breaker', touch: 'CHARGE', symbol: 'schienenbrecher' }, { taste: 'Shift', name: 'Steel Cable', touch: 'CABLE', symbol: 'stahlseil' }, { taste: 'E', name: 'Emergency Brake', touch: 'BRAKE', knopf: 't-kraft', symbol: 'notbremse' }],
    super: { name: 'Derailment', dauer: 8, ladung: 'eigen', ansage: 'Last stop!', text: 'Three flywheels on his back. Drive: a long stretch at high speed. Impact: a hit at full tilt. Inertia: a braking shield that really stops damage. All three locked in: eight seconds as a battering ram that bounces off walls.' },
  },

  // Regeln in patch.js und patchhaft.js, Verbindung zum Spiel in patchspiel.js, Bild in patchbild.js und patchgesicht.js, Modelle: modelle/patch.glb
  patch: {
    id: 'patch', name: 'Patch', anFigur: true, titel: 'The Last Job', mensch: 'Unit PT-CH-0009', schwierig: 'Hard', spruch: 'Nothing here is broken. It is only waiting for me.', farbe: '#4fe0b0', rolle: 'Support', spielbar: true,
    leben: 225, panzer: 0, mass: MASS, ruestung: 1, lauf: 6, renn: 8.5, sprungKraft: 8, luftZug: 3.5, antritt: 0.07, koerper: { h: 1.2, r: 0.32, auge: 1.05 }, ausdauer: false, autoRennen: true,
    waffe: 'FIX-IT 9000', kraft: 'WORKSHOP',
    wappen: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 8v14" stroke="#ff7a1f" stroke-width="6"/><circle cx="60" cy="9" r="6" fill="#ff7a1f"/><path d="M26 24h68q12 0 12 12v44q0 12-12 12H26q-12 0-12-12V36q0-12 12-12z" fill="#e9dfc9"/><path d="M30 34h60q6 0 6 6v34q0 6-6 6H30q-6 0-6-6V40q0-6 6-6z" fill="#0b1420"/><path d="M36 62q8-14 16 0M68 62q8-14 16 0" fill="none" stroke="#42f5be" stroke-width="6" stroke-linecap="round"/><path d="M36 100h48l6 12H30z" fill="#ff7a1f"/></svg>',
    text: 'Unit PT-CH-0009, built to fix subway elevators. He has decided the city counts as one. Repairs everything, people included.',
    werte: { leben: 2, tempo: 4, reichweite: 3, wucht: 2 },
    tasten: ['Left click: FIX-IT 9000 – hurts robots, repairs friends and your own devices', 'Right click: MEDI – a healing drone that follows you', 'E: BUDDY – a turret for any wall, floor or ceiling, up to three; hold to aim', 'Two BUDDYs that see each other: electric beam between them', 'Shift: magnet boots – run on every wall and ceiling, Space pushes off', 'R: reload', 'Q: Some Assembly Required – press 1, 2, 3 to change the mech'],
    chips: [{ taste: 'RMB', name: 'Medi', touch: 'MEDI', symbol: 'medi' }, { taste: 'Shift', name: 'Magnet Boots', touch: 'BOOTS', symbol: 'magnetstiefel' }, { taste: 'E', name: 'Buddy', touch: 'BUDDY', knopf: 't-kraft', symbol: 'buddy' }],
    super: { name: 'Some Assembly Required', dauer: 12, ladung: 'eigen', ansage: 'Repair mode disabled.', text: 'Three parts on his back. Drive: run on walls and ceilings. Weapon: damage, Buddy counts too. Module: real repairs and blocked shots. All three built: twelve seconds in a four metre mech, with legs or jets, minigun or rockets, healing or a shield.' },
  },

  // Prototyp mit vier von acht Zeichnungen (Justin, 30.12.: erst prüfen, ob das Zeichnen im Gefecht Spaß macht).
  // Regeln in chalk.js und chalkzeichen.js, Verbindung zum Spiel in chalkspiel.js, Bild in chalkbild.js und chalkfigur.js
  chalk: {
    id: 'chalk', name: 'Chalk', titel: 'Out of Line', mensch: 'Mateo Rivera', schwierig: 'Hard', spruch: 'I drew a door on a wall. Then I opened it.', farbe: '#2fd6c8', rolle: 'Controller', spielbar: true,
    leben: 250, panzer: 0, mass: MASS, ruestung: 1, lauf: 6.2, renn: 8.6, sprungKraft: 7.6, luftZug: 3.8, antritt: 0.08, koerper: { ...KOERPER, h: 1.78, auge: 1.64 }, ausdauer: false, autoRennen: true,
    portraet: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 64q1-15 14-17h20q13 2 14 17z" fill="#1f8f8c"/><path d="M24 48h16l-8 11z" fill="#23202c"/><path d="M26 40h12v11l-6 4-6-4z" fill="#9c5f3c"/><path d="M19 22q0-10 13-10t13 10v10q-1 11-13 14-12-3-13-14z" fill="#b8764c"/><path d="M17 27q-2-17 15-19 17 2 15 19l-3-6q-12-5-24 0z" fill="#1d1a24"/><g fill="#1d1a24"><circle cx="20" cy="15" r="5"/><circle cx="27" cy="10" r="5.500"/><circle cx="35" cy="9" r="5.500"/><circle cx="42" cy="12" r="5"/></g><circle cx="45" cy="17" r="4.500" fill="#2fd6c8"/><path d="M21 25l8 2M43 24l-8 3" stroke="#1d1a24" stroke-width="3" stroke-linecap="round"/><g fill="#fff"><path d="M23 29h6v3h-6zM35 29h6v3h-6z"/></g><path d="M20 35l6-2M20 38l5-1.500" stroke="#2fd6c8" stroke-width="2"/><path d="M27 39q6 4 11-1" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/><path d="M18 50h9M37 50h9" stroke="#ffc931" stroke-width="7" stroke-linecap="round"/></svg>',
    waffenbild: '<svg viewBox="0 0 120 40" aria-hidden="true"><path d="M14 6h66l9 6v16l-9 6H14z" fill="#45327a"/><path d="M26 11h15q2 10-3 18H28z" fill="#ffc931"/><path d="M41 11h17q-4 9 1 18H38q5-8 3-18z" fill="#2fd6c8"/><path d="M58 11h16l-3 18H59q-5-9-1-18z" fill="#ff5fa8"/><path d="M19 5h5v30h-5zM78 6h4v28h-4z" fill="#ffc931"/><path d="M33 25l5-9 5 9zM52 20a4 4 0 1 0 8 0 4 4 0 1 0-8 0M65 25l4-10" fill="none" stroke="#17132c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M89 14h11v12H89z" fill="#2fd6c8"/><path d="M100 16h5v8h-5z" fill="#ff5fa8"/></svg>',
    anFigur: true,   // Farbe, Formen, Ultimate und Radierer stehen auf der Dose (quelle/chalkdose.js)
    wappen: '<svg viewBox="0 0 120 120" aria-hidden="true"><g stroke="#1d0d44" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M22 104V42q0-34 38-34t38 34v62z" fill="#2fd6c8"/><path d="M36 104V46q0-23 24-23t24 23v58z" fill="#ffc931"/><circle cx="73" cy="68" r="4" fill="#1d0d44"/><path d="M8 88 40 56l12 12-32 32-16 4z" fill="#ff5fa8"/></g></svg>',
    waffe: 'SPRAY CAN', kraft: 'DRAW',
    text: 'Mateo Rivera drew cities on the sidewalks of Brooklyn. The day the sky cracked he drew a door on a wall, and opened it. Whatever he paints becomes real.',
    werte: { leben: 3, tempo: 4, reichweite: 3, wucht: 3 },
    tasten: ['Right click: Draw – hold and the mouse draws, the world slows down, let go and it becomes real. The bigger you draw, the stronger it is and the more paint it takes', 'Line = Wall, blocks shots. Circle = Ball, a rolling ball of paint that runs enemies over and bursts. Triangle = Bounce, a jump pad. Star = Pop, a paint bomb. Zigzag like an M = Hand, grabs enemies and crushes them', 'Draw a star at the hand and it throws the bomb. Draw a triangle at the hand and it flicks enemies away', 'Left click: Spray Can – little damage, soaks enemies and colours the ground for twenty seconds. Spray at your feet and run on it. On your paint you are faster, enemies are slower and soaked ones slip. An enemy that falls on it refills the can and leaves a little smiley that jumps the next one', 'The can is empty when it is empty: he throws it away and grabs a new one. R: new can early', 'E: Eraser – rubs a hole into a wall, a car or the ground: walk and shoot through, enemies fall in. Shots in front of you vanish', 'Q: Masterpiece – Doodle fights beside you for 18 s; press Q again to pick his target. He uses your walls as a shield, leaps off your jump pads and throws your stars'],
    chips: [{ taste: 'RMB', name: 'Draw', touch: 'DRAW', symbol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l2-6L17 3l4 4L10 18z"/><path d="M3 22q5-2 9 0t9-1"/></svg>' }, { taste: 'E', name: 'Eraser', touch: 'ERASE', knopf: 't-kraft', symbol: '<svg viewBox="0 0 24 24"><path d="M3 15L13 4l8 6-9 11H7z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M3 15l9 6 4-5-9-6z" fill="currentColor"/></svg>' }],
    super: { name: 'Masterpiece', dauer: 18, ladung: 'eigen', ansage: 'Hey, big guy.', text: 'Doodle, the five-metre monster he drew as a kid, climbs off the street and fights for 18 seconds.' },
  },

  // Regeln in ori.js, Verbindung zum Spiel in orispiel.js, Bild in oribild.js und oripapier.js, Modelle: modelle/ori.glb, ori_hand.glb
  ori: {
    id: 'ori', name: 'Ori', anFigur: true, titel: 'A Thousand Wishes', mensch: 'Ren Akiyama', schwierig: 'Hard', spruch: 'My sister sent me one sheet of paper. I am still unfolding it.', farbe: '#e8483a', rolle: 'Damage', spielbar: true,
    leben: 225, panzer: 0, mass: MASS, ruestung: 1, lauf: 6.6, renn: 9.2, sprungKraft: 7.8, luftZug: 5, antritt: 0.08, koerper: { ...KOERPER, auge: 1.72 }, ausdauer: false, autoRennen: true,
    waffe: 'PAPER CUT', kraft: 'FOLD',
    waffenbild: '<svg viewBox="0 0 120 40" aria-hidden="true"><path d="M8 30 66 10 40 32z" fill="#f4ecd8"/><path d="M66 10 40 32l-6-8z" fill="#d9c8a8"/><path d="M34 32 92 12 66 34z" fill="#f4ecd8"/><path d="M92 12 66 34l-6-8z" fill="#d9c8a8"/><path d="M60 34 118 14 92 36z" fill="#f4ecd8"/><path d="M118 14 92 36l-6-8z" fill="#e2b04a"/></svg>',
    wappen: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 66 8 24l34 52z" fill="#e8483a"/><path d="M60 66 42 76l8 20z" fill="#a8261f"/><path d="M60 66l46-44-26 56z" fill="#e8483a"/><path d="M60 66l20 12-30 18z" fill="#c23328"/><path d="M80 78l24-30 12 2-12 4z" fill="#f4ecd8"/><path d="M50 96 20 110l22-34z" fill="#f4ecd8"/></svg>',
    portraet: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M4 64V52q3-8 16-10l12 8 12-8q13 2 16 10v12z" fill="#efe3cd"/><path d="M22 42l10 22 10-22-4-3H26z" fill="#35313a"/><path d="M20 40l-8-6-2 12 14 8zM44 40l8-6 2 12-14 8z" fill="#dccdb4"/><path d="M27 34h10v8l-5 5-5-5z" fill="#c08663"/><path d="M20 18q0-8 12-8t12 8v12q0 9-12 13-12-4-12-13z" fill="#d9a07a"/><path d="M18 24Q16 7 32 6q16 1 14 18l-3-6q-5-1-7-5-6 5-14 5z" fill="#17151b"/><path d="M27 7l-4-6 6 3 3-4 3 4 6-3-4 6z" fill="#17151b"/><path d="M30 8q-9 3-10 18 1 4 3 6 0-14 9-22z" fill="#f2efe9"/><path d="M43 19l-5 2 3 3-2 3" stroke="#e8b64c" stroke-width="1.3" fill="none"/><path d="M22 23l7 1.500M42 23l-7 1.500" stroke="#17151b" stroke-width="2.200" stroke-linecap="round"/><path d="M29 37h6" stroke="#8a5442" stroke-width="1.500"/><g class="augen" fill="#fff"><path class="a-ruhig" d="M23 27h6v2.400h-6zM35 27h6v2.400h-6z"/><path class="a-zu" d="M22 28l7 1v1.200l-7-.8zM42 28l-7 1v1.200l7-.8z"/><path class="a-froh" d="M23 29.500q3-4 6 0l-1 .5q-2-2-4 0zM35 29.500q3-4 6 0l-1 .5q-2-2-4 0z"/><path class="a-wut" d="M22 26.500l7 2v2h-6zM42 26.500l-7 2v2h6z"/><path class="a-sorge" d="M23 28.500l6-1.500v3h-6zM41 28.500l-6-1.500v3h6z"/></g><path d="M49 40l12-9-6 11 4 3-9-1z" fill="#d8262c"/></svg>',
    text: 'Ren Akiyama mends old books in New York. Before the sky broke, his sister sent him a single sheet: fold it along the golden lines. He believes she is alive, somewhere beyond the rift.',
    werte: { leben: 2, tempo: 5, reichweite: 4, wucht: 4 },
    tasten: ['Left click: Paper Cut – folded blades that stay stuck in walls and robots; throw in mid-air and you sink slowly like paper', 'Right click: Unfold – every blade flies back to you and cuts whatever stands in the way', 'Shift: Paper Plane – fold yourself up and fly where you look, cutting everyone on the way; Shift again to land', 'E: Fold – turns enemies into paper cranes that dive at the others; big ones only when they are almost beaten. Paper Plane is ready again at once', 'The golden creases on an enemy show how close it is to the end', 'R: fold a new fan of blades', 'Q: Senbazuru – a dragon of a thousand cranes follows your eyes'],
    chips: [{ taste: 'RMB', name: 'Unfold', touch: 'UNFOLD', symbol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 4L9 9l5 3zM21 20L9 15l5-3z" fill="currentColor"/><path d="M9 12H2.5M6 8l-4 4 4 4" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4"/></svg>' }, { taste: 'Shift', name: 'Paper Plane', touch: 'PLANE', symbol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 11L22 3l-7 17-4-6z" fill="currentColor"/><path d="M22 3L11 14v7l3-4" fill="currentColor" opacity=".6"/></svg>' }, { taste: 'E', name: 'Fold', touch: 'FOLD', knopf: 't-kraft', symbol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 13L2 5l5 10zM12 13l9-9-5 11z" fill="currentColor"/><path d="M7 15l5-2 4 2-5 5z" fill="currentColor" opacity=".6"/><path d="M16 15l4-5 2.5.8" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>' }],
    super: { name: 'Senbazuru', dauer: 6, ansage: 'A thousand wishes. One hope.', text: 'The sheet his sister sent him. For six seconds a paper dragon eighteen metres long winds through the street, wherever he looks. Damage charges it.' },
  },

  // Regeln in button.js, Verbindung zum Spiel in buttonspiel.js, Bild in buttonbild.js, Figur in buttonfigur.js (modelle/button.fig)
  button: {
    id: 'button', anFigur: true, name: 'Button', titel: 'The Awakened', mensch: 'Mia’s teddy bear', schwierig: 'Easy', spruch: 'As long as I am here, you do not have to be afraid.', farbe: '#f2a53c', rolle: 'Tank', spielbar: false,
    leben: 1500, panzer: 0, mass: MASS, ruestung: 1, lauf: 5.6, renn: 5.6, sprungKraft: 6.2, luftZug: 3, koerper: { h: 2.2, r: 0.5, auge: 1.95 }, ausdauer: false, autoRennen: true,
    zeichen: { LMB: 'tatze', Passive: 'stopfwatte' },
    waffe: 'PAWS', kraft: 'STITCH UP',
    wappen: '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="24" cy="30" r="18" fill="#c9812c"/><circle cx="96" cy="30" r="18" fill="#c9812c"/><circle cx="60" cy="62" r="46" fill="#e09a3c"/><ellipse cx="60" cy="80" rx="22" ry="17" fill="#f3dfba"/><circle cx="42" cy="54" r="12" fill="#17131a"/><path d="M38 50l8 8M46 50l-8 8" stroke="#f3dfba" stroke-width="2.6"/><path d="M71 46l16 16M87 46l-16 16" stroke="#17131a" stroke-width="5" stroke-linecap="round"/><path d="M51 72h18l-9 9z" fill="#3a1f16"/><path d="M60 16v24" stroke="#6b3a12" stroke-width="3" stroke-dasharray="5 4"/><path d="M20 100Q60 122 100 100l-4-12Q60 108 24 88z" fill="#c3202c"/></svg>',
    text: 'Mia Moreno held him when the Fracture opened, and wished that he could protect her. He woke up over seven feet tall. Now he is looking for her, and still wears the bracelet with her name.',
    werte: { leben: 5, tempo: 2, reichweite: 1, wucht: 4 },
    tasten: ['Left click: Paws – wide swings, left and right, that are hard to miss', 'Right click: Protector – hold to spread your arms and catch every shot around you with your belly', 'E: Stitch Up – sew yourself together; next to an old sofa you fill up completely', 'V: Big Hug – grab a small enemy, squeeze, throw', 'Passive: Soft Stuffing – takes part of every hit and grows back in quiet moments; the emptier, the faster, and thin enough for narrow gaps', 'Q: NOBODY HURTS YOU – five metres of teddy bear'],
    chips: [{ taste: 'RMB', name: 'Protector', touch: 'PROTECT', symbol: 'beschuetzer' }, { taste: 'E', name: 'Stitch Up', touch: 'SEW', knopf: 't-kraft', symbol: 'nadel' }],
    neben: [{ taste: 'V', name: 'Big Hug', symbol: 'knuddler' }],
    super: { name: 'Nobody Hurts You', dauer: 10, ladung: 'eigen', ansage: 'NOBODY HURTS YOU!', text: 'Charged by the hits you deal and the hits you take for others. Ten seconds, five metres tall, stuffed to bursting: your paws shake the street, and no shot gets through near you.' },
  },
};
export const TRIO_IDS = Object.keys(TRIO);
// Justin, 31.12.: Patch, Ballast and Button are put away for now – shown nowhere, their code stays. Empty the list to bring them back.
export const ARCHIV = ['patch', 'ballast', 'button'];
export const spielbare = () => TRIO_IDS.filter((id) => TRIO[id].spielbar && !ARCHIV.includes(id));

// Gespeicherte oder verlangte Wahl → gültige ID. wert: alter Speicherwert oder ?held=; erlaubt: weitere IDs (Koop-Gast: volta)
export function gueltigerHeld(wert, erlaubt = spielbare()) { return erlaubt.includes(wert) && !ARCHIV.includes(wert) ? wert : 'funke'; }
