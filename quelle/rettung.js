// The rescue at the car in First Response, as mission steps (kampagne.js). P2.2 of doku/technical/ERSTE_20_BESTAND.md builds on this.
export const SPRECHER = { fahrer: { name: 'Driver', farbe: '#e8dcc0' } };
const HEIM = [36, 42];   // where the rescued walk to: the forecourt of the station

export const RETTUNG = [
  { typ: 'tue', orte: [['feuer', 4.6, 12.6], ['feuer', 0.4, 12.4]], text: 'Put out the flames around the car', tipp: 'Go close to the flames and hold the key until they are out.' },
  { typ: 'tue', orte: [['tuer', 4.4, 9.4, 'Force the door with the axe']], text: 'The door is jammed: use the axe', ereignis: [{ was: 'autoaus' }] },
  { typ: 'tue', orte: [['mensch', 4.8, 8.4, 'Pull the driver out']], nach: HEIM, text: 'Get the driver out', dabei: [{ wer: 'fahrer', text: 'My hands. I could not open it. Thank you. Thank you.' }] },
];
