// Fire Station 9 after Seven Seconds (doku/vorgaben/erste-20-minuten.md, section 18): when it shows, what one can discover
// there and what the radio says. No three.js; wache_danachbild.js draws it and hands it to offenspiel.js (TEILE).
export const SPRECHER = { radio: { name: 'Radio', farbe: '#9fd0c0' } };

// from the end of Seven Seconds on, except while one of the first two missions is replayed (they show the station as it was)
export const danach = (s) => !!s.fertig?.sekunden && s.aktiv !== 'first' && s.aktiv !== 'sekunden';

// [prompt, x, z, lines]: all optional, each said once
export const ENTDECKEN = [
  ['Look at the couch', 53.1, 55.7, [['funke', 'Somebody from Water Street. Let them sleep.']]],
  ['Look at the bandages', 52.2, 46.4, [['funke', 'That was the whole cabinet.']]],
  ['Check the run map', 33.4, 69.8, [['funke', 'Fourteen missing. Ruiz ran out of red pins.']]],
  ['Look at the window', 53.9, 45.4, [['funke', 'That holds until somebody fixes it properly. So, forever.']]],
  ['Switch the coffee machine off', 54.2, 48.1, [['funke', 'Still running. My cup never made it under.']]],
  ['Look at the crew photo', 54.3, 52.9, [['funke', 'Engine Nine. Count them again. Still everybody.']]],
];
export const MASCHINE = 4;   // the entry that switches the coffee machine off

export const RADIO_ORT = [52.7, 47.6];
export const MELDUNGEN = [
  'This is Metro Nine. Fulton Avenue stays closed. Keep off the elevated line.',
  'HELIOS shelter is open on Station Plaza. Please bring identification.',
  'If someone is missing, report to the nearest checkpoint. Do not search alone.',
];
export const PAUSE = 24, HOERWEIT = 7;

// the radio: the next report, or null; it only counts down while somebody is there to hear it
export function meldung(r, dt, nah) {
  if (!nah || (r.t -= dt) > 0) return null;
  r.t = PAUSE; return MELDUNGEN[r.n++ % MELDUNGEN.length];
}
