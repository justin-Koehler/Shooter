// Flats one can buy, live in and build up (Justin, 31.12.): data, rules and what one bumps into. Owned flats lie in the money
// save: besitz[id] = level (1 bought, 2 furnished). Picture: wohnung_bild.js; doors and pages: wohnungspiel.js.
// Justin's figures of 31.12.: room 1,500 ₵, loft 5,000 ₵, penthouse 15,000 ₵; what the later steps cost is a proposal.
// Since 1.1. (Justin left the names to us) the loft is The Canvas and the penthouse Meridian Heights, at the prices of "Living
// Spaces": 9,500 and 85,000 ₵. Their ids stay, so what is owned stays owned.
// Small rooms sit inside a closed house with a painted window; the big ones stand on a roof (dach: true) with real windows onto
// the city. One gets in and out at the street (short fade, as in GTA).
// Places and boxes are in the frame of the house's first side: x along the front, z < 0 inwards.
import { zahle } from './geld.js';
import { ohne } from './kollision.js';

// one layout for every room, from its walls: bed back left, kitchen back right, sofa on the left wall, plan board on the right,
// the door front right. The same footprints in every level, only the looks change: [x0, x1, z0, z1, height]
function wohnung(q) {
  const [x0, x1, z0, z1] = q.raum;
  return {
    ...q,
    innen: [x1 - 1.1, z1 - 0.75], bett: [x0 + 0.8, z0 + 2.5, 1.4], plan: [x1 - 0.95, z1 - 3.25, 1.2],   // [x, z, reach]
    moebel: {
      bett: [x0, x0 + 1.6, z0, z0 + 2.1, 0.55], kueche: [x1 - 2.35, x1, z0, z0 + 0.65, 0.95], sofa: [x0, x0 + 0.95, z1 - 3.55, z1 - 1.35, 0.55],
      tisch: [x0 + 1.75, x0 + 2.75, z1 - 2.95, z1 - 1.95, 0.5],
      pokale: [x0 + 0.2, x0 + 2.4, z1 - 0.35, z1, 1.0], werkbank: [x0 + 2.55, x0 + 3.6, z1 - 0.6, z1, 0.95], brett: [x1 - 0.35, x1, z1 - 3.95, z1 - 2.55, 0.9], ...q.mehr,
    },
  };
}
// the last two steps are the same everywhere (prices are a proposal)
const stufen = (kauf, raum, einrichten, was) => [{ name: 'The place', preis: kauf, text: raum }, { name: 'Furnished', preis: einrichten, text: was },
  { name: 'Trophy shelf', preis: 400, text: 'Race medals, finished missions and collectables on show.' }, { name: 'Workbench', preis: 800, text: 'Take your loot apart at home, at RESTWERT prices.' }];

// The Basement (Justin, 31.12., "Living Spaces" 01): a former caretaker's flat half under the pavement, beneath the book shop
// under the El. A pit in the ground of the city (boden: world height of its floor), its two small windows at pavement height show
// the real street. s: the front of that house (brooklynplan.js 'q3') as a side, so rules and light need no map.
// Places: x along the front, z < 0 inwards; heights over the floor.
const KELLER = {
  name: 'The Basement', schild: 'BASEMENT', haus: 'q3', keller: true, daheim: true,
  hin: 'Go down to', raus: 'Up to the street', klopfen: 'Talk to the caretaker', blick: [10.5, -3.2], sitz: { p: [11.75, -4.5], g: Math.PI }, dumpf: [1800, 9000],
  angebot: ['28 m² under the El, Water Street. Half below the pavement: brick, bare pipes, two small windows at ankle height.', 'The building\'s caretaker lived here for years. The old supply tunnel behind the wall is still bricked up.'], boden: -1.9, s: { a: [-62, -29], dx: -1, dz: 0, nx: 0, nz: -1, w: Math.PI },
  qm: 28, raum: [8.7, 14.5, -4.95, -0.1], decke: 2.5, tuer: [14.35, 0.9], innen: [13.75, -1.0],
  fenster: [[9.2, 10.8, 2.1, 2.45], [11.4, 13.0, 2.1, 2.45]],
  bett: [10.55, -3.45, 0.7], plan: [12.3, -2.15, 0.9],   // plan: where the old caretaker waits during a viewing
  orte: { fernseher: [11.3, -1.1], sofa: [11.75, -3.6], kuehlschrank: [13.4, -3.95], schrank: [9.8, -2.55], werkbank: [9.8, -1.3], fenster: [12.55, -0.6] },
  moebel: {
    bett: [8.7, 10.1, -4.95, -2.95, 0.55], sofa: [10.9, 12.6, -4.95, -4.1, 0.55], kueche: [12.65, 14.5, -4.95, -4.35, 0.92], kuehlschrank: [13.85, 14.5, -4.3, -3.65, 1.55],
    tisch: [11.25, 12.15, -3.1, -2.55, 0.42], fernseher: [10.8, 11.8, -0.6, -0.1, 0.95], schrank: [8.7, 9.3, -2.9, -2.2, 1.95], werkbank: [8.7, 9.35, -2.1, -0.5, 0.95],
    badwand_hinten: [13.0, 14.5, -3.35, -3.27, 2.5], badwand_vorn: [13.0, 14.5, -1.93, -1.85, 2.5], badwand: [13.0, 13.08, -2.45, -1.93, 2.5], klo: [13.95, 14.5, -3.27, -2.75, 0.45],
  },
  stufen: [{ name: 'The keys', preis: 1200, text: '28 m² under the El, furnished the way the caretaker left it.' }],
};

// Myrtle Apartment (Justin, 31.12., "Living Spaces" 02): the top storey of the brick house on Myrtle Avenue, built on its roof
// (stadtdaten.js 'myrtle'), with real windows onto the street and a fire escape one can walk: down to the pavement, and from its
// top straight onto the roofs. boden: world height of its floor = the roof of that house.
const MYRTLE = {
  name: 'Myrtle Apartment', schild: 'MYRTLE', myrtle: true, daheim: true, dach: true, ohneTuer: true, boden: 14.95, s: { a: [38.1, -116], dx: -1, dz: 0, nx: 0, nz: -1, w: Math.PI },
  hin: 'Go up to', raus: 'Down to the street', klopfen: 'Talk to the owner', blick: [6, -3.5], sitz: { p: [5.35, -3.55], g: -Math.PI / 2 }, dumpf: [5000, 22000],
  angebot: ['52 m² on Myrtle Avenue, top floor. High ceilings, dark boards, old radiators, one wall of bare brick and a bedroom of its own.', 'The fire escape starts outside the big window: down to the street, or across the roofs.'],
  qm: 52, raum: [1.5, 10.5, -6.3, -0.5], decke: 3.4, tuer: [9.9, 0.9], innen: [9.7, -0.95],
  // wall openings, measured along the wall as in fensterDach; steig: the window to the fire escape, inside and outside
  luken: { hinten: [], rechts: [], links: [[2.1, 3.4, 0.8, 2.8]], vorn: [[0.5, 2.1, 0.8, 2.8], [3.5, 4.9, 0.8, 2.8], [5.2, 6.8, 0.15, 2.8], [7.2, 8.6, 0.8, 2.8]] },
  steig: { innen: [7.5, -1.1], aussen: [7.5, 0.35] },
  bett: [3.7, -5.0, 0.8], plan: [7.9, -2.3, 0.9],
  orte: { fernseher: [9.4, -3.6], sofa: [6.1, -3.55], kuehlschrank: [9.95, -5.2], schrank: [3.95, -5.2], werkbank: [9.45, -2.15], fenster: [5.6, -1.1] },
  moebel: {
    bett: [1.5, 3.2, -6.3, -4.1, 0.6], schrank: [3.5, 4.55, -6.3, -5.7, 2.1], trennwand: [4.6, 4.72, -6.3, -1.9, 3.4], sofa: [4.75, 5.7, -4.6, -2.5, 0.6],
    tisch: [6.8, 7.7, -4.1, -3.0, 0.42], regal: [4.8, 6.9, -6.3, -5.95, 2.3], kueche: [7.5, 9.75, -6.3, -5.65, 0.95], kuehlschrank: [9.8, 10.5, -6.3, -5.65, 1.7],
    fernseher: [9.95, 10.5, -4.1, -3.0, 0.95], werkbank: [9.85, 10.5, -2.75, -1.55, 0.95],
  },
  stufen: [{ name: 'The keys', preis: 3500, text: '52 m² on Myrtle Avenue, furnished, with the fire escape.' }],
};
// the fire escape of Myrtle Apartment as boxes [x0, x1, z0, z1, y0, y1] in the frame of the house, y from the pavement: five
// flights of eight steps in two lanes, a landing at each turn and the balcony under the windows
export function feuerleiter(w) {
  const L = [], n = 8, dh = w.boden / (5 * n), tritt = 0.42, a = 4.0, b = a + n * tritt, D = 0.12;
  for (let i = 0; i < 5; i++) {
    const [z0, z1] = i % 2 ? [0.1, 0.9] : [0.9, 1.7];
    for (let j = 0; j < n; j++) { const y = (i * n + j + 1) * dh, x = i % 2 ? b - (j + 1) * tritt : a + j * tritt; L.push([x, x + tritt, z0, z1, y - D, y]); }
    const y = (i + 1) * n * dh; L.push(i % 2 ? [a - 1.1, a, 0.1, 1.7, y - D, y] : [b, b + 1.1, i === 4 ? -0.3 : 0.1, 1.7, y - D, y]);
  }
  L.push([0.1, 12.0, -0.3, 0.9, w.boden - D, w.boden]);   // the balcony runs the whole front: from its ends onto the roof
  return L;
}
// its boxes in the world: the room on the roof and the fire escape; k(x0, x1, z0, z1, y0, y1, options)
export function planMyrtle(w, k) {
  const [ax, az] = w.s.a, welt = (x0, x1, z0, z1, y0, y1, e) => k(ax - x1, ax - x0, az - z1, az - z0, y0, y1, e);
  planRaum(w, (x0, x1, z0, z1, y0, y1, e) => welt(x0, x1, z0, z1, w.boden + y0, w.boden + y1, e));
  for (const q of feuerleiter(w)) welt(...q, { art: 'stahl', tritt: true });
}

// Engine House 09 (Justin, 31.12., "Living Spaces" 04): a small fire house nobody has used in years, on Station Street south of
// the garage yard. Hall with two bays on the ground floor, the bunk room above, a terrace on the roof; all of it is walked, the
// stairs and the hole of the fire pole too. Its picture: stadt_enginehouse.js. x along the front (north to south), z < 0 inwards
// (east), y over the hall floor. oben: floor of the bunk room, dach2: the roof; hoehen: what stands upstairs.
const ENGINE = {
  name: 'Engine House 09', schild: 'ENGINE HOUSE', engine: true, daheim: true, boden: 0.14, s: { a: [-80, 77], dx: 0, dz: 1, nx: -1, nz: 0, w: -Math.PI / 2 },
  hin: 'Go into', raus: 'Out to the street', klopfen: 'Talk to the caretaker', blick: [6, -5], sitz: { p: [6.3, -8.95], g: -Math.PI / 2 }, dumpf: [2600, 14000],
  angebot: ['Station Street. A small engine house, shut for years: two red bay doors, the old lockers, the pole, a bunk room upstairs and a terrace on the roof. 140 m².', 'Cold, the roof leaks, the dispatch maps are still on the wall. Room for two vehicles.'],
  qm: 140, raum: [0.3, 13.7, -9.7, -0.3], decke: 4.0, oben: 4.3, deckeOben: 3.1, dach2: 7.7, tuer: [11.0, 0.9], innen: [11.0, -1.1],
  // windows upstairs in the front wall [x0, x1, sill, head] over the bunk floor, and the one beside the door below
  luken: [[1.0, 2.6, 0.9, 2.5], [3.6, 5.2, 0.9, 2.5], [6.2, 7.8, 0.9, 2.5], [8.8, 10.4, 0.9, 2.5], [11.4, 13.0, 0.9, 2.5]], lukeUnten: [12.0, 13.3, 1.1, 2.6],
  pfahl: [8.0, -5.0], lochPfahl: [7.25, 8.75, -5.75, -4.25], lochUnten: [8.2, 12.76, -9.7, -8.6], lochDach: [8.8, 13.0, -8.6, -7.5],
  bett: [2.7, -8.4, 0.8], plan: [9.0, -2.6, 0.9],
  orte: { fernseher: [6.3, -2.0], sofa: [6.3, -8.1], kuehlschrank: [12.6, -2.75], schrank: [1.3, -1.7], werkbank: [6.0, -8.45], fenster: [9.6, -0.9] },
  hoehen: { bett: 4.3, fernseher: 4.3, sofa: 4.3, schrank: 4.3, fenster: 4.3 },
  moebel: {   // the hall
    spinde: [0.3, 4.3, -9.7, -9.1, 2.1], werkbank: [4.9, 7.3, -9.7, -9.0, 0.95], kueche: [13.05, 13.7, -6.6, -3.2, 0.95], kuehlschrank: [13.05, 13.7, -3.1, -2.4, 1.8],
    tisch: [10.5, 11.7, -6.2, -3.4, 0.8], regal: [13.3, 13.7, -2.2, -0.7, 1.5],
  },
  oben_moebel: {
    bett: [0.3, 2.2, -9.7, -7.5, 0.6], bett2: [0.3, 2.2, -5.9, -3.7, 0.6], trennwand: [3.6, 3.72, -9.7, -3.4, 3.1], spind: [0.3, 0.95, -2.7, -0.7, 2.0],
    sofa: [5.1, 7.5, -9.7, -8.9, 0.55], tisch: [5.8, 6.9, -7.6, -6.9, 0.42], fernseher: [5.7, 6.9, -0.85, -0.3, 0.95], bett3: [11.8, 13.7, -4.4, -2.2, 0.6],
  },
  stufen: [{ name: 'The keys', preis: 17500, text: '140 m² with two bays, the pole, bunks and the roof. As the last crew left it.' }],
};
// the two flights along the back wall as treads [x0, x1, z0, z1, y1]: hall to bunk room going south, bunk room to roof going back
export function treppen(w) {
  const L = [], T = 0.38, flug = (x, s, z0, z1, y0, y1, n) => { for (let i = 0; i < n; i++) { const a = x + s * i * T, b = a + s * T; L.push([Math.min(a, b), Math.max(a, b), z0, z1, y0 + (i + 1) * (y1 - y0) / n]); } };
  flug(8.2, 1, -9.7, -8.6, 0, w.oben, 12); flug(12.6, -1, -8.6, -7.5, w.oben, w.dach2, 10);
  return L;
}
// walls, floors, stairs, rails and furniture; k(x0, x1, z0, z1, y0, y1, options) in the frame of the house, y over the hall floor
export function planEngine(w, k) {
  const wand = { haus: true, art: 'ziegel' }, stahl = { art: 'stahl', deckung: true }, o = w.oben, D = w.dach2, [x0, x1, z0, z1] = w.raum;
  for (const q of [[0, x0, -10, 0], [x1, 14, -10, 0], [x0, x1, -10, z0], [x0, x1, z1, 0]]) k(...q, -w.boden, D - 0.3, wand);
  const [a0, a1, b0, b1] = w.lochPfahl;   // the floor ends a little behind the rails, or one would rest on the edge and not drop
  for (const q of ohne(w.raum, [[a0, a1 + 0.1, b0 - 0.1, b1 + 0.1], w.lochUnten])) k(...q, o - 0.3, o, { ...wand, tritt: true });
  for (const q of ohne([0, 14, -10, 0], [w.lochDach])) k(...q, D - 0.3, D, { ...wand, tritt: true });
  for (const [a, b, c, d, y] of treppen(w)) k(a, b, c, d, y - 0.12, y, { art: 'stahl', tritt: true });
  const [p0, p1, q0, q1] = w.lochPfahl, [u0, u1, v0, v1] = w.lochUnten, [r0, r1, s0, s1] = w.lochDach;
  // the pole is entered from the west, the stairs from their ends
  for (const q of [[p0, p1, q0 - 0.06, q0], [p0, p1, q1, q1 + 0.06], [p1, p1 + 0.06, q0, q1], [u0, u1 - 0.3, v1, v1 + 0.05], [u0 - 0.06, u0, v0, v1]]) k(...q, o, o + 1.0, stahl);
  for (const q of [[r0, r1, s0 - 0.05, s0], [r0, r1, s1, s1 + 0.05], [r1, r1 + 0.06, s0, s1]]) k(...q, D, D + 1.0, stahl);
  for (const q of [[0, 14, -0.15, 0], [0, 14, -10, -9.85], [0, 0.15, -9.85, -0.15], [13.85, 14, -9.85, -0.15]]) k(...q, D, D + 1.05, stahl);
  for (const [M, y] of [[w.moebel, 0], [w.oben_moebel, o]]) for (const [a, b, c, d, h] of Object.values(M)) k(a, b, c, d, y, y + h, { art: 'holz', deckung: true });
}

export const WOHNUNGEN = {
  keller: KELLER,
  myrtle: MYRTLE,
  engine: ENGINE,
  zimmer: wohnung({
    name: 'Room over VOLT', info: 'One room above the electronics shop on Grand Avenue.', haus: 'volt', hoch: 4.5, raum: [0.35, 5.65, -7.5, -0.35], decke: 3.0, tuer: [4.55, 0.7],
    stufen: stufen(1500, 'A mattress, a table, a roof that holds. Sleep and save here.', 600, 'A real bed, sofa, kitchen, rug, plants and warm light.'),
  }),
  // the plan's Iron District and Downtown lie beyond this map (Justin, 31.12.: do not widen it): the loft stands on a warehouse
  // roof, the penthouse on the highest roof the fights do not use. kern: a house of the block round Station 9 (brooklynplan.js)
  loft: wohnung({
    name: 'The Canvas', schild: 'CANVAS', qm: 85, info: 'A painter’s hall on a warehouse roof, windows onto the city.', haus: 'h3', kern: true, dach: true, raum: [5.2, 16.0, -11.4, -1.4], decke: 3.6, tuer: [13.0, 0.8],
    mehr: { esstisch: [9.6, 11.8, -6.8, -5.6, 0.75], regal: [5.2, 5.7, -8.8, -6.2, 2.2] },
    stufen: stufen(9500, 'A bare hall on the roof with windows onto the city.', 2000, 'Bed, sofa, kitchen, a long table, bookshelves, iron lamps.'),
  }),
  penthouse: wohnung({
    name: 'Meridian Heights', schild: 'MERIDIAN', qm: 240, info: 'The highest roof with a door: windows all round and a terrace.', haus: 'k3', kern: true, dach: true, raum: [3.0, 13.0, -12.8, -5.6], decke: 3.4, tuer: [12.0, 0.8],
    terrasse: true, mehr: { esstisch: [7.6, 9.8, -10.0, -8.8, 0.75], fluegel: [10.6, 12.0, -11.0, -9.4, 1.0] },
    stufen: stufen(85000, 'The highest roof with a door: windows all round and a terrace.', 5000, 'Bed, sofa, kitchen, a grand piano, loungers and lights on the terrace.'),
  }),
};
export const stufe = (s, id) => Math.min(s.besitz[id] || 0, WOHNUNGEN[id].stufen.length);
// the next step: buying is step one → 'ok' | 'teuer' | 'fertig'
export function baueAus(s, id) {
  const n = stufe(s, id), q = WOHNUNGEN[id].stufen[n];
  if (!q) return 'fertig'; if (!zahle(s, q.preis)) return 'teuer';
  s.besitz[id] = n + 1; return 'ok';
}
// a house of Grand Avenue with a room in it; a house of the inner block with one on its roof
export const amHaus = (haus) => Object.values(WOHNUNGEN).find((w) => w.haus === haus && !w.kern && !w.keller) || null;
export const amKern = (haus) => Object.values(WOHNUNGEN).find((w) => w.haus === haus && w.kern) || null;
export const amKeller = (haus) => Object.values(WOHNUNGEN).find((w) => w.haus === haus && w.keller) || null;
// the room of a basement flat in the world: [x0, x1, z0, z1] of its pit (front of the house looking north)
export const grube = (w) => { const [x0, x1, z0] = w.raum, [a, c] = w.s.a; return [a - x1 - 0.25, a - x0 + 0.25, c, c - z0 + 0.25]; };
// its boxes: walls down in the pit and the furniture; k(x0, x1, z0, z1, y0, y1, options) in the frame of the house, y in the world
export function planKeller(w, k) {
  const [x0, x1, z0] = w.raum, u = w.boden, o = u + w.decke, wand = { haus: true, art: 'ziegel', unter: true };   // unter: below the street, no painted shadows on the ground
  k(x0 - 0.25, x0, z0 - 0.25, 0, u, o, wand); k(x1, x1 + 0.25, z0 - 0.25, 0, u, o, wand); k(x0, x1, z0 - 0.25, z0, u, o, wand); k(x0, x1, w.raum[3], 0, u, o, wand);
  for (const [a, b, c, d, h] of Object.values(w.moebel)) k(a, b, c, d, u, u + h, { art: 'holz', deckung: true, unter: true });
}
export const WAND_DACH = 0.2;   // thickness of the walls of a room on a roof, outside its floor
// boxes of one room; k(x0, x1, z0, z1, y0, y1, options), heights over the foot of the house's side (inside) or the roof (dach);
// breit: width of the house
export function planRaum(w, k, breit) {
  const [x0, x1, z0, z1] = w.raum, y = w.dach ? 0 : w.hoch, D = WAND_DACH, wand = { haus: true, art: 'ziegel' };
  if (w.dach) {   // four walls (the windows too: nobody climbs in) and a roof one can stand on
    k(x0 - D, x0, z0 - D, z1 + D, y, y + w.decke, wand); k(x1, x1 + D, z0 - D, z1 + D, y, y + w.decke, wand); k(x0, x1, z0 - D, z0, y, y + w.decke, wand); k(x0, x1, z1, z1 + D, y, y + w.decke, wand);
    k(x0 - D, x1 + D, z0 - D, z1 + D, y + w.decke, y + w.decke + 0.25, { ...wand, tritt: true });
  } else { k(0, x0, z0, z1, y, y + w.decke, { haus: true }); k(x1, breit, z0, z1, y, y + w.decke, { haus: true }); }
  if (w.terrasse) { const [, , , vorne] = terrasse(w); for (const [a, b, c, d] of [[x0 - D, x1 + D, vorne - 0.08, vorne], [x0 - D, x0 - D + 0.08, z1 + D, vorne], [x1 + D - 0.08, x1 + D, z1 + D, vorne]]) k(a, b, c, d, y, y + 1.05, { art: 'stahl', deckung: true }); }
  for (const [a, b, c, d, h] of Object.values(w.moebel)) k(a, b, c, d, y, y + h, { art: 'holz', deckung: true });
}
// the terrace in front of a room on a roof: [x0, x1, z0, z1]; door: the places inside and outside of it
export const terrasse = (w) => [w.raum[0] - WAND_DACH, w.raum[1] + WAND_DACH, w.raum[3] + WAND_DACH, -0.45];
export const terrassenTuer = (w) => { const m = (w.raum[0] + w.raum[1]) / 2; return { innen: [m, w.raum[3] - 0.7], aussen: [m, w.raum[3] + WAND_DACH + 0.9] }; };
// the window openings of a room on a roof, per wall as [from, to, sill, head] along that wall seen from inside (from its left)
export function fensterDach(w) {
  if (w.luken) return w.luken;
  const [x0, x1, z0, z1] = w.raum, b = x1 - x0, t = z1 - z0, reihe = (von, bis, u, o) => { const n = Math.max(1, Math.round((bis - von) / 2.1)), l = (bis - von) / n; return Array.from({ length: n }, (_, i) => [von + i * l + 0.22, von + (i + 1) * l - 0.22, u, o]); };
  return { hinten: reihe(1.8, b - 2.5, 1.0, 2.7), vorn: w.terrasse ? [...reihe(2.7, b / 2 - 0.7, 1.0, 2.7), ...reihe(b / 2 + 0.7, b - 2.0, 1.0, 2.7)] : reihe(2.7, b - 2.0, 1.0, 2.7), rechts: reihe(0.3, t - 4.3, 1.0, 2.7), links: [] };
}
