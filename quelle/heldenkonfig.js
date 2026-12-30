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
    id: 'funke', name: 'Funke', titel: 'The Voice of the City', mensch: 'Jonas Keller', schwierig: 'Easy', spruch: 'They told me to leave people behind. I went back in.', farbe: '#ff7a1f', rolle: 'Damage', spielbar: true,
    leben: 225, panzer: 50, mass: MASS, ruestung: 1, lauf: 6.5, renn: 9, sprungKraft: 7.6, luftZug: 4.5, koerper: { ...KOERPER, auge: 1.72 }, antritt: 0.09, rollt: true, ausdauer: false, autoRennen: true,
    waffe: 'EMBER RIFLE', kraft: 'POWER SLIDE',
    text: 'A firefighter who was ordered to leave people behind, and went back in. His rifle gets hotter with every round: drive the heat into his axe, or let it all out at once.',
    werte: { leben: 3, tempo: 4, reichweite: 4, wucht: 4 },
    tasten: ['Left click: Ember Rifle – every round heats it; rounds bounce once: hard off steel, softer off stone; glass and thin wood they punch through', 'Right click: Aim – shows where the round will bounce', 'R: Vent Heat – reloading a hot rifle throws all its heat at them as a blast of fire', 'V: Fire Axe – quick strike, rips off armour; the hotter the rifle, the harder it hits, from 75 % heat with a wave of fire', 'V (hold): Melt Strike – burns up all the heat in one blow', 'Aim + V: throw the axe – it sets off your tank and comes back', 'Shift: Power Slide – two charges; shoot while sliding, jump to keep the speed, a hot rifle leaves a trail of fire', 'E: Pressure Tank – throw it, shoot it; a blast at your own feet throws you up', '2: Axe Stance – three strike directions for duels with the big ones', 'Q: White Heat – when all six ember cells glow: no ammo, three bounces, right click for the flamethrower, every axe strike a wave of fire'],
    chips: [{ taste: 'R', name: 'Vent Heat', touch: 'RELOAD', uhr: 'ablassen', symbol: 'ventil' }, { taste: 'E', name: 'Pressure Tank', touch: 'TANK', knopf: 't-kraft', uhr: 'flasche', symbol: 'gasflasche' }, { taste: 'Shift', name: 'Power Slide', touch: 'SLIDE', uhr: 'rutschen', symbol: 'powerslide' }],
    neben: [{ taste: 'V', name: 'Fire Axe – rips off armour', symbol: 'panzerbruch' }, { taste: '2', name: 'Axe Stance', symbol: 'glutaxt' }],
    super: { name: 'White Heat', dauer: 8, ladung: 'eigen', ansage: "Now it gets hot!", text: 'Six ember cells on the rifle. Damage fills them, and so does style: a bounced hit, three hits in a slide, a blast into a group, a melt strike, a finisher, precise shots. All six lit: eight seconds of endless rounds, three bounces each, and a flamethrower on the right button.' },
  },

  // Regeln in ballast.js, Verbindung zum Spiel in ballastspiel.js, Bild in ballastbild.js und ballastfigur.js
  ballast: {
    id: 'ballast', name: 'Ballast', titel: 'The Last Train', mensch: 'Gabe Moreno', schwierig: 'Medium', spruch: 'My daughter was on the last train. I am still driving.', farbe: '#ffb21f', rolle: 'Tank', spielbar: true,
    leben: 450, panzer: 200, mass: MASS, ruestung: 1, lauf: 5.5, renn: 5.5, sprungKraft: 6.93, luftZug: 2.5, koerper: { h: 2.2, r: 0.45, auge: 2.1 }, ausdauer: false, autoRennen: true,
    waffe: 'PISTON FISTS', kraft: 'STEEL CABLE',
    text: 'Gabe Moreno drove the train that vanished with his daughter on board. The salvage suit holds the momentum that was left in him. Once he is moving, nothing stops him.',
    werte: { leben: 5, tempo: 5, reichweite: 1, wucht: 5 },
    tasten: ['Left click: Piston Fists – left, right, then both with a shock wave; from 10 m/s it becomes a shoulder ram', 'Right click: Rail Breaker – hold to charge, let go to launch them down the street', 'Shift: Steel Cable – hold to swing around pillars, walls and lamps, let go to keep the speed; aimed at a robot it pulls it in', 'Space: Hydraulic Jump – the faster you are, the farther it goes', 'E: Emergency Brake – turns your speed into a shock wave and a shield; from the air it slams down', 'Q: Derailment – when all three flywheels have locked in'],
    chips: [{ taste: 'RMB', name: 'Rail Breaker', touch: 'CHARGE', symbol: 'schienenbrecher' }, { taste: 'Shift', name: 'Steel Cable', touch: 'CABLE', symbol: 'stahlseil' }, { taste: 'E', name: 'Emergency Brake', touch: 'BRAKE', knopf: 't-kraft', symbol: 'notbremse' }],
    super: { name: 'Derailment', dauer: 8, ladung: 'eigen', ansage: 'Last stop!', text: 'Three flywheels on his back. Drive: a long stretch at high speed. Impact: a hit at full tilt. Inertia: a braking shield that really stops damage. All three locked in: eight seconds as a battering ram that bounces off walls.' },
  },

  // Regeln in patch.js und patchhaft.js, Verbindung zum Spiel in patchspiel.js, Bild in patchbild.js und patchgesicht.js, Modelle: modelle/patch.glb
  patch: {
    id: 'patch', name: 'Patch', titel: 'The Last Job', mensch: 'Unit PT-CH-0009', schwierig: 'Hard', spruch: 'Nothing here is broken. It is only waiting for me.', farbe: '#4fe0b0', rolle: 'Support', spielbar: true,
    leben: 225, panzer: 0, mass: MASS, ruestung: 1, lauf: 6, renn: 8.5, sprungKraft: 8, luftZug: 3.5, antritt: 0.07, koerper: { h: 1.2, r: 0.32, auge: 1.05 }, ausdauer: false, autoRennen: true,
    waffe: 'FIX-IT 9000', kraft: 'WORKSHOP',
    wappen: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 8v14" stroke="#ff7a1f" stroke-width="6"/><circle cx="60" cy="9" r="6" fill="#ff7a1f"/><path d="M26 24h68q12 0 12 12v44q0 12-12 12H26q-12 0-12-12V36q0-12 12-12z" fill="#e9dfc9"/><path d="M30 34h60q6 0 6 6v34q0 6-6 6H30q-6 0-6-6V40q0-6 6-6z" fill="#0b1420"/><path d="M36 62q8-14 16 0M68 62q8-14 16 0" fill="none" stroke="#42f5be" stroke-width="6" stroke-linecap="round"/><path d="M36 100h48l6 12H30z" fill="#ff7a1f"/></svg>',
    text: 'Unit PT-CH-0009, built to fix subway elevators. He has decided the city counts as one. Repairs everything, people included.',
    werte: { leben: 2, tempo: 4, reichweite: 3, wucht: 2 },
    tasten: ['Left click: FIX-IT 9000 – hurts robots, repairs friends and your own devices', 'Right click: magnet – pulls a device back into the backpack', 'Shift: magnet boots – walk on steel walls and ceilings, Space pushes off', 'E: build – tap to place, hold to choose Medi, Buddy, Bumper or Dome (or press 1 to 4)', 'V: wrench', 'R: reload', 'Q: Some Assembly Required – hold E and press 5, 6, 7 to change the mech'],
    chips: [{ taste: 'RMB', name: 'Magnet', touch: 'MAGNET', symbol: 'magnet' }, { taste: 'Shift', name: 'Magnet Boots', touch: 'BOOTS', symbol: 'magnetstiefel' }, { taste: 'E', name: 'Build', touch: 'BUILD', knopf: 't-kraft', symbol: 'buddy' }],
    super: { name: 'Some Assembly Required', dauer: 12, ladung: 'eigen', ansage: 'Repair mode disabled.', text: 'Three parts on his back. Drive: run on walls, use springs. Weapon: damage, Buddy counts too. Module: real repairs and blocked shots. All three built: twelve seconds in a four metre mech, with legs or jets, minigun or rockets, healing or a shield.' },
  },
  button: {
    id: 'button', name: 'Button', titel: 'The Awakened', mensch: 'Mia’s teddy bear', schwierig: 'Easy', spruch: 'As long as I am here, you do not have to be afraid.', farbe: '#f2a53c', rolle: 'Tank', spielbar: true,
    leben: 750, panzer: 0, mass: MASS, ruestung: 1, lauf: 5.6, renn: 5.6, sprungKraft: 6.2, luftZug: 3, koerper: { h: 2.2, r: 0.5, auge: 1.95 }, ausdauer: false, autoRennen: true,
    zeichen: { LMB: 'tatze', Passive: 'stopfwatte' },
    waffe: 'PAWS', kraft: 'STITCH UP',
    wappen: '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="24" cy="30" r="18" fill="#c9812c"/><circle cx="96" cy="30" r="18" fill="#c9812c"/><circle cx="60" cy="62" r="46" fill="#e09a3c"/><ellipse cx="60" cy="80" rx="22" ry="17" fill="#f3dfba"/><circle cx="42" cy="54" r="12" fill="#17131a"/><path d="M38 50l8 8M46 50l-8 8" stroke="#f3dfba" stroke-width="2.6"/><path d="M71 46l16 16M87 46l-16 16" stroke="#17131a" stroke-width="5" stroke-linecap="round"/><path d="M51 72h18l-9 9z" fill="#3a1f16"/><path d="M60 16v24" stroke="#6b3a12" stroke-width="3" stroke-dasharray="5 4"/><path d="M20 100Q60 122 100 100l-4-12Q60 108 24 88z" fill="#c3202c"/></svg>',
    text: 'Mia Moreno held him when the Fracture opened, and wished that he could protect her. He woke up over seven feet tall. Now he is looking for her, and still wears the bracelet with her name.',
    werte: { leben: 5, tempo: 2, reichweite: 1, wucht: 4 },
    tasten: ['Left click: Paws – wide swings, left and right, that are hard to miss', 'Right click: Protector – hold to spread your arms and catch every shot around you with your belly', 'Shift: Roll-Up – curl into a ball and bowl robots over, faster down stairs; press again to stop', 'E: Stitch Up – sew yourself together; next to an old sofa you fill up completely', 'V: Big Hug – grab a small enemy, squeeze, throw', 'Passive: Soft Stuffing – takes part of every hit and grows back in quiet moments; the emptier, the faster, and thin enough for narrow gaps', 'Q: NOBODY HURTS YOU – five metres of teddy bear'],
    chips: [{ taste: 'RMB', name: 'Protector', touch: 'PROTECT', symbol: 'beschuetzer' }, { taste: 'Shift', name: 'Roll-Up', touch: 'ROLL', symbol: 'kugelrund' }, { taste: 'E', name: 'Stitch Up', touch: 'SEW', knopf: 't-kraft', symbol: 'nadel' }],
    neben: [{ taste: 'V', name: 'Big Hug', symbol: 'knuddler' }],
    super: { name: 'Nobody Hurts You', dauer: 10, ladung: 'eigen', ansage: 'NOBODY HURTS YOU!', text: 'Charged by the hits you deal and the hits you take for others. Ten seconds, five metres tall, stuffed to bursting: your paws shake the street, and no shot gets through near you.' },
  },
};
export const TRIO_IDS = Object.keys(TRIO);
export const spielbare = () => TRIO_IDS.filter((id) => TRIO[id].spielbar);

// Gespeicherte oder verlangte Wahl → gültige ID. wert: alter Speicherwert oder ?held=; erlaubt: weitere IDs (Koop-Gast: volta)
export function gueltigerHeld(wert, erlaubt = spielbare()) { return erlaubt.includes(wert) ? wert : 'funke'; }
