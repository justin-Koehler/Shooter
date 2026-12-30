// Gemeinsame Heldenkonfiguration des Trios (Report.md, Abschnitt 3 und 9). Nur Daten, keine Importe, keine Grafik.
//
// IDs sind stabil: sie stehen in Spielständen, im Netz und in Missionsdaten. Nie umbenennen.
// Jeder Held hat hier genau einen Block. Wer einen Helden baut, ändert nur seinen Block und setzt am Ende spielbar: true.
// Nicht spielbare Helden lassen sich mit ?held=<id> trotzdem ausprobieren.
//
// Felder
//   id, name, titel, farbe, rolle     rolle: Damage | Tank | Support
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
//   chips                             2–3 Fähigkeiten: { taste, name, touch, symbol, knopf (eigener Handyknopf) } – symbol aus hudzeichen.js oder eigenes <svg>
//   super                             { name, dauer, ansage, text }; ladung: 'eigen' = Anzeige am Modell, keine Prozentzahl
//   wappen, waffenbild                optional eigenes <svg> für Menü (120 × 120) und Anzeige (120 × 40)
export const MASS = 2.25;
export const KOERPER = { h: 1.8, r: 0.36, auge: 1.66 };
export const KONFIG_VERSION = 2;   // gespeicherte Heldenwahl: 1 = funke|volta, 2 = Trio

export const TRIO = {
  funke: {
    id: 'funke', name: 'Funke', titel: 'The Voice of the City', farbe: '#ff7a1f', rolle: 'Damage', spielbar: true,
    leben: 225, panzer: 50, mass: MASS, ruestung: 1, lauf: 6.5, renn: 9, sprungKraft: 7.6, luftZug: 4.5, koerper: { ...KOERPER, auge: 1.72 }, antritt: 0.09, rollt: true, ausdauer: false, autoRennen: true,
    waffe: 'EMBER RIFLE', kraft: 'POWER SLIDE',
    text: 'A firefighter who was ordered to leave people behind, and went back in. His rifle gets hotter with every round: drive the heat into his axe, or let it all out at once.',
    werte: { leben: 3, tempo: 4, reichweite: 4, wucht: 4 },
    tasten: ['Left click: Ember Rifle – every round heats it; rounds bounce once: hard off steel, softer off stone; glass and thin wood they punch through', 'Right click: Aim – shows where the round will bounce', 'R: Vent Heat – reloading a hot rifle throws all its heat at them as a blast of fire', 'V: Fire Axe – quick strike, rips off armour; the hotter the rifle, the harder it hits, from 75 % heat with a wave of fire', 'V (hold): Melt Strike – burns up all the heat in one blow', 'Shift: Power Slide – two charges; shoot while sliding, jump to keep the speed, a hot rifle leaves a trail of fire', 'E: Pressure Tank – throw it, shoot it; a blast at your own feet throws you up', '2: Axe Stance – three strike directions for duels with the big ones', 'Q: White Heat – when all six ember cells glow: no ammo, three bounces, right click for the flamethrower, every axe strike a wave of fire'],
    chips: [{ taste: 'R', name: 'Vent Heat', touch: 'RELOAD', uhr: 'ablassen', symbol: 'druck' }, { taste: 'E', name: 'Pressure Tank', touch: 'TANK', knopf: 't-kraft', uhr: 'flasche', symbol: 'flasche' }, { taste: 'Shift', name: 'Power Slide', touch: 'SLIDE', uhr: 'rutschen', symbol: 'slide' }],
    super: { name: 'White Heat', dauer: 8, ladung: 'eigen', ansage: "Now it gets hot!", text: 'Six ember cells on the rifle. Damage fills them, and so does style: a bounced hit, three hits in a slide, a blast into a group, a melt strike, a finisher, precise shots. All six lit: eight seconds of endless rounds, three bounces each, and a flamethrower on the right button.' },
  },

  // Regeln in ballast.js, Verbindung zum Spiel in ballastspiel.js, Bild in ballastbild.js und ballastfigur.js
  ballast: {
    id: 'ballast', name: 'Ballast', titel: 'The Last Train', farbe: '#ffb21f', rolle: 'Tank', spielbar: true,
    leben: 450, panzer: 200, mass: MASS, ruestung: 1, lauf: 5.5, renn: 5.5, sprungKraft: 6.93, luftZug: 2.5, koerper: { h: 2.2, r: 0.45, auge: 2.1 }, ausdauer: false, autoRennen: true,
    portraet: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M4 64V50q2-9 14-10h28q12 1 14 10v14z" fill="#2b3f66"/><path d="M2 60q0-16 14-17l4 12-3 9H2zM62 60q0-16-14-17l-4 12 3 9h15z" fill="#f7b51d"/><path d="M19 44q13 8 26 0l2 5q-15 9-30 0z" fill="#8d97a3"/><path d="M19 18q0-9 13-9t13 9v16q0 11-13 13-13-2-13-13z" fill="#b97a55"/><path d="M17 24q-2-17 15-18 17 1 15 18l-3-1q0-7-4-9-8 3-16 0-4 2-4 9z" fill="#1c1715"/><path d="M17 23h3v8h-3zM44 23h3v8h-3z" fill="#6d6864"/><path d="M19 30l4 5q9-4 18 0l4-5q2 19-13 20-15-1-13-20z" fill="#1c1715"/><path d="M27 39q5-2 10 0-1 3-5 3t-5-3z" fill="#e9b89c"/><path d="M22 23l8 1.5M42 23l-8 1.5" stroke="#1c1715" stroke-width="2.6" stroke-linecap="round"/><g class="augen" fill="#fff"><path class="a-ruhig" d="M23 27h6v3h-6zM35 27h6v3h-6z"/><path class="a-zu" d="M22 28l7 1.4v1.4l-7-1zM42 28l-7 1.4v1.4l7-1z"/><path class="a-froh" d="M23 30q3-5 6 0l-1 .6q-2-2.600-4 0zM35 30q3-5 6 0l-1 .6q-2-2.600-4 0z"/><path class="a-wut" d="M22 26l7 2.500v2.500h-6zM42 26l-7 2.500v2.500h6z"/><path class="a-sorge" d="M23 28.500l6-2v4h-6zM41 28.500l-6-2v4h6z"/></g></svg>',
    waffe: 'PISTON FISTS', kraft: 'STEEL CABLE',
    text: 'Gabe Moreno drove the train that vanished with his daughter on board. The salvage suit holds the momentum that was left in him. Once he is moving, nothing stops him.',
    werte: { leben: 5, tempo: 5, reichweite: 1, wucht: 5 },
    tasten: ['Left click: Piston Fists – left, right, then both with a shock wave; from 10 m/s it becomes a shoulder ram', 'Right click: Rail Breaker – hold to charge, let go to launch them down the street', 'Shift: Steel Cable – hold to swing around pillars, walls and lamps, let go to keep the speed; aimed at a robot it pulls it in', 'Space: Hydraulic Jump – the faster you are, the farther it goes', 'E: Emergency Brake – turns your speed into a shock wave and a shield; from the air it slams down', 'Q: Derailment – when all three flywheels have locked in'],
    chips: [{ taste: 'RMB', name: 'Rail Breaker', touch: 'CHARGE', symbol: 'ansturm' }, { taste: 'Shift', name: 'Steel Cable', touch: 'CABLE', symbol: 'greif' }, { taste: 'E', name: 'Emergency Brake', touch: 'BRAKE', knopf: 't-kraft', symbol: 'schild' }],
    super: { name: 'Derailment', dauer: 8, ladung: 'eigen', ansage: 'Last stop!', text: 'Three flywheels on his back. Drive: a long stretch at high speed. Impact: a hit at full tilt. Inertia: a braking shield that really stops damage. All three locked in: eight seconds as a battering ram that bounces off walls.' },
  },

  // Regeln in patch.js und patchhaft.js, Verbindung zum Spiel in patchspiel.js, Bild in patchbild.js und patchgesicht.js, Modelle: modelle/patch.glb
  patch: {
    id: 'patch', name: 'Patch', titel: 'The Last Job', farbe: '#4fe0b0', rolle: 'Support', spielbar: true,
    leben: 225, panzer: 0, mass: MASS, ruestung: 1, lauf: 6, renn: 8.5, sprungKraft: 8, luftZug: 3.5, antritt: 0.07, koerper: { h: 1.2, r: 0.32, auge: 1.05 }, ausdauer: false, autoRennen: true,
    waffe: 'FIX-IT 9000', kraft: 'WORKSHOP',
    waffenbild: '<svg viewBox="0 0 120 40" aria-hidden="true"><path d="M22 9h62l5 4v9H44l-4 4H22z" fill="#efe6d2"/><path d="M89 14h20v5H89z" fill="#9aa3ad"/><path d="M26 26h14l-4 13H24z" fill="#2a2d33"/><path d="M52 22h13l3 15H55z" fill="#ff7a1f"/><path d="M30 13h40v3H30z" fill="#42f5be"/></svg>',
    wappen: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 8v14" stroke="#ff7a1f" stroke-width="6"/><circle cx="60" cy="9" r="6" fill="#ff7a1f"/><path d="M26 24h68q12 0 12 12v44q0 12-12 12H26q-12 0-12-12V36q0-12 12-12z" fill="#e9dfc9"/><path d="M30 34h60q6 0 6 6v34q0 6-6 6H30q-6 0-6-6V40q0-6 6-6z" fill="#0b1420"/><path d="M36 62q8-14 16 0M68 62q8-14 16 0" fill="none" stroke="#42f5be" stroke-width="6" stroke-linecap="round"/><path d="M36 100h48l6 12H30z" fill="#ff7a1f"/></svg>',
    text: 'Unit PT-CH-0009, built to fix subway elevators. He has decided the city counts as one. Repairs everything, people included.',
    werte: { leben: 2, tempo: 4, reichweite: 3, wucht: 2 },
    tasten: ['Left click: FIX-IT 9000 – hurts robots, repairs friends and your own devices', 'Right click: magnet – pulls a device back into the backpack', 'Shift: magnet boots – walk on steel walls and ceilings, Space pushes off', 'E: build – tap to place, hold to choose Medi, Buddy, Bumper or Dome (or press 1 to 4)', 'V: wrench', 'R: reload', 'Q: Some Assembly Required – hold E and press 5, 6, 7 to change the mech'],
    chips: [{ taste: 'RMB', name: 'Magnet', touch: 'MAGNET', symbol: 'zug' }, { taste: 'Shift', name: 'Magnet Boots', touch: 'BOOTS', symbol: 'stab' }, { taste: 'E', name: 'Build', touch: 'BUILD', knopf: 't-kraft', symbol: 'geschuetz' }],
    super: { name: 'Some Assembly Required', dauer: 12, ladung: 'eigen', ansage: 'Repair mode disabled.', text: 'Three parts on his back. Drive: run on walls, use springs. Weapon: damage, Buddy counts too. Module: real repairs and blocked shots. All three built: twelve seconds in a four metre mech, with legs or jets, minigun or rockets, healing or a shield.' },
  },

  // Prototyp mit vier von acht Zeichnungen (Justin, 30.12.: erst prüfen, ob das Zeichnen im Gefecht Spaß macht).
  // Regeln in chalk.js und chalkzeichen.js, Verbindung zum Spiel in chalkspiel.js, Bild in chalkbild.js und chalkfigur.js
  chalk: {
    id: 'chalk', name: 'Chalk', titel: 'Out of Line', farbe: '#2fd6c8', rolle: 'Controller', spielbar: true,
    leben: 250, panzer: 0, mass: MASS, ruestung: 1, lauf: 6.2, renn: 8.6, sprungKraft: 7.6, luftZug: 3.8, antritt: 0.08, koerper: { ...KOERPER, h: 1.78, auge: 1.64 }, ausdauer: false, autoRennen: true,
    portraet: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 64q1-15 14-17h20q13 2 14 17z" fill="#1f8f8c"/><path d="M24 48h16l-8 11z" fill="#23202c"/><path d="M26 40h12v11l-6 4-6-4z" fill="#9c5f3c"/><path d="M19 22q0-10 13-10t13 10v10q-1 11-13 14-12-3-13-14z" fill="#b8764c"/><path d="M17 27q-2-17 15-19 17 2 15 19l-3-6q-12-5-24 0z" fill="#1d1a24"/><g fill="#1d1a24"><circle cx="20" cy="15" r="5"/><circle cx="27" cy="10" r="5.500"/><circle cx="35" cy="9" r="5.500"/><circle cx="42" cy="12" r="5"/></g><circle cx="45" cy="17" r="4.500" fill="#2fd6c8"/><path d="M21 25l8 2M43 24l-8 3" stroke="#1d1a24" stroke-width="3" stroke-linecap="round"/><g fill="#fff"><path d="M23 29h6v3h-6zM35 29h6v3h-6z"/></g><path d="M20 35l6-2M20 38l5-1.500" stroke="#2fd6c8" stroke-width="2"/><path d="M27 39q6 4 11-1" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/><path d="M18 50h9M37 50h9" stroke="#ffc931" stroke-width="7" stroke-linecap="round"/></svg>',
    waffenbild: '<svg viewBox="0 0 120 40" aria-hidden="true"><path d="M28 10h48v13H28z" fill="#3a3745"/><path d="M76 12h16v9H76z" fill="#8d97a3"/><path d="M92 11l14 3v5l-14 3z" fill="#ffc931"/><path d="M52 23h20v13H52z" fill="#ff5fa8"/><path d="M30 22h12l-4 16H27z" fill="#2a2833"/><path d="M44 9h6v15h-6z" fill="#e9dfc9"/></svg>',
    waffe: 'SCRIBBLER', kraft: 'DRAW',
    text: 'Mateo Rivera drew cities on the sidewalks of Brooklyn. The day the sky cracked he drew a door on a wall, and opened it. Prototype: four of his eight drawings.',
    werte: { leben: 3, tempo: 4, reichweite: 3, wucht: 3 },
    tasten: ['Right click (hold): Draw – the mouse draws, let go and it becomes real: line = Wall, circle = Bubble, triangle = Bounce, star = Pop', '1 to 4: the same four without drawing', 'Left click: Scribbler – four hits soak a target in paint: you see it through cover and your drawings hurt it more', 'Shift: Sketch Slide – two charges, leaves a trail that slows', 'E: Eraser – wipes shots out of the air; aimed at a drawing of yours it gives half the paint back', 'V: Tag – soaks at once', 'R: reload', 'Q: Masterpiece – Doodle fights beside you for 14 s; press Q again to pick his target. He eats your walls, leaps off your jump pads and bats your stars'],
    chips: [{ taste: 'RMB', name: 'Draw', touch: 'DRAW', symbol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l2-6L17 3l4 4L10 18z"/><path d="M3 22q5-2 9 0t9-1"/></svg>' }, { taste: 'Shift', name: 'Sketch Slide', touch: 'SLIDE', symbol: 'slide' }, { taste: 'E', name: 'Eraser', touch: 'ERASE', knopf: 't-kraft', symbol: '<svg viewBox="0 0 24 24"><path d="M3 15L13 4l8 6-9 11H7z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M3 15l9 6 4-5-9-6z" fill="currentColor"/></svg>' }],
    super: { name: 'Masterpiece', dauer: 14, ladung: 'eigen', ansage: 'Hey, big guy.', text: 'Doodle, the five-metre monster he drew as a kid, climbs off the street and fights for 14 seconds.' },
  },
};
export const TRIO_IDS = Object.keys(TRIO);
export const spielbare = () => TRIO_IDS.filter((id) => TRIO[id].spielbar);

// Gespeicherte oder verlangte Wahl → gültige ID. wert: alter Speicherwert oder ?held=; erlaubt: weitere IDs (Koop-Gast: volta)
export function gueltigerHeld(wert, erlaubt = spielbare()) { return erlaubt.includes(wert) ? wert : 'funke'; }
