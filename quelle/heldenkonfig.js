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
//   chips                             2–3 Fähigkeiten: { taste, name, touch, symbol, knopf (eigener Handyknopf) } – symbol aus hudzeichen.js oder eigenes <svg>
//   neben                             kleine zweite Reihe: Schläge ohne Abklingzeit { taste, name, symbol }
//   super                             { name, dauer, ansage, text }; ladung: 'eigen' = Anzeige am Modell, keine Prozentzahl
//   wappen, waffenbild                optional eigenes <svg> für Menü (120 × 120) und Anzeige (120 × 40)
export const MASS = 2.25;
export const KOERPER = { h: 1.8, r: 0.36, auge: 1.66 };
export const KONFIG_VERSION = 2;   // gespeicherte Heldenwahl: 1 = funke|volta, 2 = Trio

export const TRIO = {
  funke: {
    id: 'funke', name: 'Funke', titel: 'The Voice of the City', mensch: 'Jonas Keller', farbe: '#ff7a1f', rolle: 'Damage', spielbar: true,
    leben: 225, panzer: 50, mass: MASS, ruestung: 1, lauf: 6.5, renn: 9, sprungKraft: 7.6, luftZug: 4.5, koerper: { ...KOERPER, auge: 1.72 }, antritt: 0.09, rollt: true, ausdauer: false, autoRennen: true,
    waffe: 'EMBER RIFLE', kraft: 'POWER SLIDE',
    text: 'A firefighter who was ordered to leave people behind, and went back in. His rifle gets hotter with every round: drive the heat into his axe, or let it all out at once.',
    werte: { leben: 3, tempo: 4, reichweite: 4, wucht: 4 },
    tasten: ['Left click: Ember Rifle – every round heats it; rounds bounce once: hard off steel, softer off stone; glass and thin wood they punch through', 'Right click: Aim – shows where the round will bounce', 'R: Vent Heat – reloading a hot rifle throws all its heat at them as a blast of fire', 'V: Fire Axe – quick strike, rips off armour; the hotter the rifle, the harder it hits, from 75 % heat with a wave of fire', 'V (hold): Melt Strike – burns up all the heat in one blow', 'Shift: Power Slide – two charges; shoot while sliding, jump to keep the speed, a hot rifle leaves a trail of fire', 'E: Pressure Tank – throw it, shoot it; a blast at your own feet throws you up', '2: Axe Stance – three strike directions for duels with the big ones', 'Q: White Heat – when all six ember cells glow: no ammo, three bounces, right click for the flamethrower, every axe strike a wave of fire'],
    chips: [{ taste: 'R', name: 'Vent Heat', touch: 'RELOAD', uhr: 'ablassen', symbol: 'ventil' }, { taste: 'E', name: 'Pressure Tank', touch: 'TANK', knopf: 't-kraft', uhr: 'flasche', symbol: 'gasflasche' }, { taste: 'Shift', name: 'Power Slide', touch: 'SLIDE', uhr: 'rutschen', symbol: 'powerslide' }],
    neben: [{ taste: 'V', name: 'Fire Axe – rips off armour', symbol: 'panzerbruch' }, { taste: '2', name: 'Axe Stance', symbol: 'glutaxt' }],
    super: { name: 'White Heat', dauer: 8, ladung: 'eigen', ansage: "Now it gets hot!", text: 'Six ember cells on the rifle. Damage fills them, and so does style: a bounced hit, three hits in a slide, a blast into a group, a melt strike, a finisher, precise shots. All six lit: eight seconds of endless rounds, three bounces each, and a flamethrower on the right button.' },
  },

  // Schritt 3 (Thread Ballast): Regeln in ballast.js, Bild in ballastbild.js, Adapter in heldenspiel.js eintragen
  ballast: {
    id: 'ballast', name: 'Ballast', titel: 'The Last Train', farbe: '#ffb21f', rolle: 'Tank', spielbar: false,
    leben: 450, panzer: 200, mass: MASS, ruestung: 1, lauf: 5.4, renn: 5.4, sprungKraft: 6.6, luftZug: 2.5, koerper: { h: 1.9, r: 0.45, auge: 1.75 }, ausdauer: false,
    waffe: 'PISTON FISTS', kraft: 'STEEL CABLE',
    text: 'A subway driver in a salvaged suit. Once he is moving, nothing holds him.',
    werte: { leben: 5, tempo: 4, reichweite: 1, wucht: 5 },
    tasten: ['Left click: piston punches', 'Hold right click: rail breaker', 'Shift: steel cable', 'E: emergency brake', 'Q: Derailment'],
    chips: [{ taste: 'RMB', name: 'Rail Breaker', touch: 'PUNCH', symbol: 'ansturm' }, { taste: 'Shift', name: 'Steel Cable', touch: 'CABLE', symbol: 'greif' }, { taste: 'E', name: 'Emergency Brake', touch: 'BRAKE', symbol: 'schild' }],
    super: { name: 'Derailment', dauer: 8, ladung: 'eigen', ansage: 'End of the line.', text: 'Eight seconds without a speed limit.' },
  },

  // Schritt 4 (Thread Patch): Regeln in patch.js, Bild in patchbild.js, Adapter in heldenspiel.js eintragen
  patch: {
    id: 'patch', name: 'Patch', titel: 'The Last Job', farbe: '#4fe0b0', rolle: 'Support', spielbar: false,
    leben: 225, panzer: 0, mass: MASS, ruestung: 1, lauf: 6.2, renn: 6.2, sprungKraft: 6.6, luftZug: 3.5, koerper: { h: 1.2, r: 0.32, auge: 1.05 }, ausdauer: false,
    waffe: 'NAIL GUN', kraft: 'WORKSHOP',
    text: 'A small maintenance robot with a very large backpack. Repairs everything, people included.',
    werte: { leben: 2, tempo: 4, reichweite: 3, wucht: 2 },
    tasten: ['Hold left click: nail gun – hurts robots, heals friends', 'Right click: magnet – picks your own device up', 'Shift: magnet boots', 'E: build', 'Q: Homemade'],
    chips: [{ taste: 'RMB', name: 'Magnet', touch: 'MAGNET', symbol: 'zug' }, { taste: 'Shift', name: 'Magnet Boots', touch: 'BOOTS', symbol: 'stab' }, { taste: 'E', name: 'Build', touch: 'BUILD', symbol: 'geschuetz' }],
    super: { name: 'Homemade', dauer: 12, ladung: 'eigen', ansage: 'I had a spare part for this.', text: 'Patch climbs into a mech built from collected parts.' },
  },
};
export const TRIO_IDS = Object.keys(TRIO);
export const spielbare = () => TRIO_IDS.filter((id) => TRIO[id].spielbar);

// Gespeicherte oder verlangte Wahl → gültige ID. wert: alter Speicherwert oder ?held=; erlaubt: weitere IDs (Koop-Gast: volta)
export function gueltigerHeld(wert, erlaubt = spielbare()) { return erlaubt.includes(wert) ? wert : 'funke'; }
