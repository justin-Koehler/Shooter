// Meridian Bank (Justin, 31 Dec): an old bank at the Water Street / Fulton Avenue corner, diagonally across from the 9th
// Precinct, that HELIOS has fitted out. A banking hall with a gallery, the manager's glass office, the deposit boxes, the vault
// and a back door into the lot behind. Data and collision, world coordinates; the picture is stadt_bank_bild.js.
// Every solid is said once: a box [x0, x1, y0, y1, z0, z1, colour, surface, extra]; colour null: only collision.
// For the hold-ups (later): the three stages are hall → deposit boxes → vault (BANK.stufen), setzeTresor() shuts the round
// door, BANK.hinten is the way out at the back.
import { S } from './brooklynform.js';

export const FL = 0.74, OG = 4.7, DACH = 9.2;   // floor of the hall (three steps up), gallery, roof
export const BANK = {
  x0: -26.8, x1: -11, z0: -81, z1: -57,
  tuer: [-20.4, -17.4],                          // the front doors, in the south wall
  hinten: { x: -26.8, z: -71.4 },                // the back door, west into the lot
  schalter: [-21.5, -17.8, -14.1],               // x of the three counter windows
  stufen: { schalter: [-18.9, -64], faecher: [-22.6, -77], tresor: [-15, -77] },
  tresorTuer: { x: -18.6, z0: -78.4, z1: -76.2, h: 2.7 },
  automaten: [-23.3, -14.4],                     // the two cash machines on the front
  brunnen: [-23.9, -53.4],
  tresorZu: false,
  alarm: false,                                   // a fight or AEGIS after the hero (handel.js): the counters shut, people duck
};

// who stands in the bank [x, z, which way they look (rotation.y, 0 = +z), floor]: tellers, a queue, customers, the manager, advisers
export const PERSONEN = [
  [-21.5, -68.35, 0, FL], [-17.8, -68.35, 0, FL], [-14.1, -68.35, 0, FL],
  [-17.8, -64.9, Math.PI, FL], [-17.8, -63.8, Math.PI + 0.3, FL], [-21.5, -66.1, Math.PI, FL],
  [-23.6, -63.2, 2.2, FL], [-20.9, -57.9, -0.4, FL],   // two customers, the guard by the door
  [-23.2, -64.6, -0.5, FL],
  [-13.5, -72.15, 0, FL], [-22.8, -71.95, 0, OG], [-17.7, -69.4, Math.PI, OG],
];
// what one hears on the way through: [x, z, reach, floor, who, what], in turn; the first two differ while there is trouble
export const REDEN = [
  [-18.9, -58.6, 2.2, FL, 'Guard', 'Welcome to Meridian. No weapons on the counter, please.'],
  [-17.8, -66.4, 2.6, FL, 'Teller', 'Ticket A-42? Window two is yours.'],
  [-22.4, -65, 2, FL, 'Customer', 'Twenty minutes in this queue. For my own money.'],
  [-23.2, -63.6, 2, FL, 'Customer', 'HELIOS put a screen on the clock tower. Nobody asked us.'],
  [-14, -70, 2.4, FL, 'Manager', 'This wing is staff only. You did not see the vault from me.'],
  [-17.7, -70.4, 2.6, OG, 'Adviser', 'A flat in the Heights? Come back with a deposit.'],
];
export const UNRUHE = [['Guard', 'Down! Everybody stay down!'], ['Teller', 'The counter is closed. AEGIS has been told.']];
// the guard robot's round through the hall [x, z]
export const RUNDE = [[-24.4, -59.8], [-24.4, -65.8], [-21, -65.8], [-20.9, -60.4], [-14.6, -60.4], [-14.6, -59.4]];

const Z = (x0, x1, y0, y1, z0, z1, c, st, extra = null) => [x0, x1, y0, y1, z0, z1, c, st, extra];
const STEIN = { art: 'beton' }, MAUER = { art: 'ziegel' }, TRITT = { art: 'beton', tritt: true }, HOLZ = { art: 'holz' }, DECKUNG = { art: 'holz', deckung: true }, STAHL = { art: 'stahl', stahl: true };
const GLAS = { art: 'glas', gitter: true }, GITTER = { art: 'stahl', stahl: true, gitter: true };
export const CREME = '#e8dcc0', MARMOR = '#1f4a3a', GOLD = '#d9a93e', INNEN = '#efe6d2', HOLZF = '#6a3f28';

// a wall along x (a = 'x') or z between v0 and v1; holes [[from, to, top above y0]] stay open
function wand(L, a, u0, u1, v0, v1, y0, y1, c, st, e, holes = []) {
  const q = (p, r, ya, yb) => { if (r - p > 0.01) L.push(a === 'x' ? Z(p, r, ya, yb, v0, v1, c, st, e) : Z(v0, v1, ya, yb, p, r, c, st, e)); };
  let u = u0;
  for (const [p, r, top] of holes) { q(u, p, y0, y1); q(p, r, y0 + top, y1); u = r; }
  q(u, u1, y0, y1);
}

function bau() {
  const L = [], { x0, x1, z0, z1, tuer: [a, b] } = BANK, T = 0.4, i = { x0: x0 + T, x1: x1 - T, z0: z0 + T, z1: z1 - T };
  L.push(Z(x0, x1, -0.5, FL, z0, z1, '#5a5660', S.stein, TRITT));
  // outer walls, the roof slab and the parapet
  wand(L, 'x', x0, x1, z1 - T, z1, FL, DACH, CREME, S.stein, MAUER, [[a, b, 3.4]]);
  wand(L, 'x', x0, x1, z0, z0 + T, FL, DACH, CREME, S.stein, MAUER);
  wand(L, 'z', i.z0, i.z1, x0, x0 + T, FL, DACH, CREME, S.stein, MAUER, [[-72.2, -70.6, 2.6]]);
  wand(L, 'z', i.z0, i.z1, x1 - T, x1, FL, DACH, CREME, S.stein, MAUER);
  L.push(Z(i.x0, i.x1, DACH - 0.3, DACH, i.z0, i.z1, '#5e5a66', S.dach, TRITT));
  for (const [p, q, r, s] of [[x0, x1, z1 - 0.3, z1], [x0, x1, z0, z0 + 0.3], [x0, x0 + 0.3, z0 + 0.3, z1 - 0.3], [x1 - 0.3, x1, z0 + 0.3, z1 - 0.3]]) L.push(Z(p, q, DACH, DACH + 1, r, s, CREME, S.stein, STEIN), Z(p - 0.1, q + 0.1, DACH + 1, DACH + 1.18, r - 0.1, s + 0.1, MARMOR, S.stein, STEIN));
  // the front steps and the ones behind the back door
  for (let k = 1; k <= 2; k++) {
    L.push(Z(-21.4, -16.4, -0.3, FL - 0.2 * k, z1 + 0.4 * (k - 1), z1 + 0.4 * k, '#b9ae9c', S.stein, TRITT));
    L.push(Z(x0 - 0.4 * k, x0 - 0.4 * (k - 1), -0.3, FL - 0.2 * k, -72.2, -70.6, '#8d8a94', S.beton, TRITT));
  }
  for (const x of [-21.5, -16.4]) L.push(Z(x, x + 0.1, 0.14, FL + 0.95, z1, z1 + 0.85, null, 0, GITTER));   // the golden rails: picture
  // the fountain and the cash machines before the house
  const [bx, bz] = BANK.brunnen; L.push(Z(bx - 1.15, bx + 1.15, 0, 0.7, bz - 1.15, bz + 1.15, null, 0, { art: 'beton', deckung: true }), Z(bx - 0.25, bx + 0.25, 0.7, 2.1, bz - 0.25, bz + 0.25, null, 0, STEIN));
  for (const x of BANK.automaten) L.push(Z(x - 0.55, x + 0.55, 0.14, 2.15, z1, z1 + 0.4, '#24323a', S.metall, STAHL));

  // the counters with their glass, open at the west end for the staff
  L.push(Z(-23.8, i.x1, FL, FL + 1.12, -67.9, -67.1, HOLZF, S.holz, DECKUNG), Z(-23.9, i.x1, FL + 1.12, FL + 1.2, -68, -66.95, MARMOR, S.stein, STEIN));
  L.push(Z(-23.8, i.x1, FL + 1.2, FL + 2.4, -67.55, -67.47, null, 0, GLAS));
  // the gallery: along the west wall, and the whole upper floor behind the counters; a stair along the east wall leads up
  L.push(Z(i.x0, -23.8, OG - 0.25, OG, -66.6, i.z1, '#8a7a6a', S.holz, TRITT), Z(i.x0, i.x1, OG - 0.25, OG, -73.2, -66.6, '#8a7a6a', S.holz, TRITT));
  const rail = (p, q, r, s) => L.push(Z(p, q, OG, OG + 1, r, s, null, 0, GITTER));   // the balusters are the picture's
  rail(-23.85, -23.75, -66.6, i.z1); rail(-23.8, -13.3, -66.65, -66.55);
  const n = 16, unten = -59, oben = -66.6;
  for (let k = 0; k < n; k++) { const l = (unten - oben) / n, s = unten - k * l; L.push(Z(-13.3, i.x1, FL, FL + (k + 1) * (OG - FL) / n, s - l, s, '#b9ae9c', S.stein, TRITT)); }
  for (const x of [-26.0, -23.95]) L.push(Z(x, x + 0.3, FL, OG - 0.25, -62.2, -61.9, CREME, S.stein, STEIN));   // columns under the west gallery
  L.push(Z(i.x0, i.x1, OG, DACH - 0.3, -73.6, -73.2, INNEN, S.putz, MAUER));   // the back of the upper floor

  // the manager's glass office, behind the counters to the east
  const scheibe = (p, q, r, s) => L.push(Z(p, q, FL, FL + 2.9, r, s, null, 0, GLAS));
  scheibe(-16.45, -16.35, -73.2, -71); scheibe(-16.45, -16.35, -69.5, -67.9);
  L.push(Z(-14.6, -12.4, FL + 0.74, FL + 0.82, -71.6, -70.5, HOLZF, S.holz, DECKUNG), Z(-14.4, -12.6, FL, FL + 0.74, -71.4, -70.7, '#4a2c1c', S.holz, DECKUNG));
  // the wall to the back: one door to the deposit boxes
  wand(L, 'x', i.x0, i.x1, -73.6, -73.2, FL, OG - 0.25, INNEN, S.putz, MAUER, [[-24.6, -23, 2.7]]);
  L.push(Z(i.x0, i.x1, OG - 0.25, OG, i.z0, -73.2, '#3a3f4a', S.metall, MAUER));
  // the thick wall of the vault with its round door
  const V = BANK.tresorTuer; wand(L, 'z', i.z0, -73.6, V.x - 0.3, V.x + 0.3, FL, OG - 0.25, '#4a5262', S.metall, STAHL, [[V.z0, V.z1, V.h]]);
  L.push(Z(V.x + 0.3, V.x + 2.5, FL, FL + 2.7, V.z1 + 0.02, V.z1 + 0.4, null, 0, STAHL));   // the open leaf
  // the founder's safe, the old clock, the coat stand and the card drawers upstairs (picture: stadt_bank_innen.js)
  L.push(Z(i.x0, i.x0 + 0.6, FL, FL + 1.1, -58.55, -57.65, null, 0, STAHL), Z(i.x0, i.x0 + 0.36, FL, FL + 2.4, -63.42, -62.78, null, 0, HOLZ));
  L.push(Z(-12.15, -11.75, FL, FL + 1.9, -68.7, -68.3, null, 0, HOLZ), Z(i.x0, i.x0 + 0.55, OG, OG + 1.25, -68.0, -65.5, null, 0, DECKUNG));
  // shelves and the table with the gold
  L.push(Z(-16.2, -13.8, FL, FL + 0.9, -78, -76.6, '#4a5262', S.metall, { art: 'stahl', deckung: true }));
  L.push(Z(-17.6, -11.9, FL, FL + 2.2, i.z0, i.z0 + 0.55, null, 0, STAHL), Z(-12, i.x1, FL, FL + 2.2, -80, -74, null, 0, STAHL));
  L.push(Z(i.x0, i.x0 + 0.5, FL, FL + 2.4, i.z0 + 0.3, -74, '#8d929c', S.metall, STAHL), Z(-25.6, -20, FL, FL + 2.4, i.z0, i.z0 + 0.5, '#8d929c', S.metall, STAHL));   // deposit boxes
  // benches, planters and the ticket machine in the hall
  for (const [p, q] of [[-25.9, -23.9], [-16.2, -14.4]]) L.push(Z(p, q, FL, FL + 0.5, -58.2, -57.6, '#9a2f34', S.stoff, DECKUNG));
  L.push(Z(-19.8, -18, FL, FL + 0.5, -63.2, -62.6, '#9a2f34', S.stoff, DECKUNG), Z(-17, -16.5, FL, FL + 1.3, -59.2, -58.8, '#1f2f3a', S.metall, STAHL));
  return L;
}
export const BAU = bau();

// the round door in the hole of the vault wall: a box sunk below the ground while it stands open
let zu = null;
export function setzeTresor(an) {
  BANK.tresorZu = !!an; const V = BANK.tresorTuer;
  if (zu) { zu.y0 = an ? FL : FL - 60; zu.y1 = an ? FL + V.h : FL + V.h - 60; }
}
export function planBank(k, haken) {
  for (const [x0, x1, y0, y1, z0, z1, , , e] of BAU) if (e) k(x0, x1, z0, z1, y0, y1, { ...e });
  const V = BANK.tresorTuer; zu = k(V.x - 0.1, V.x + 0.1, V.z0, V.z1, FL, FL + V.h, { art: 'stahl', stahl: true }); setzeTresor(BANK.tresorZu);
  for (const [x, z, , y] of PERSONEN) k(x - 0.28, x + 0.28, z - 0.28, z + 0.28, y, y + 1.75, { ding: true });
  haken?.push({ x: -18.9, y: DACH + 1.4, z: -56.6, r: 9 }, { x: -10.6, y: DACH + 1.4, z: -69, r: 9 });
}
