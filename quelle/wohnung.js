// Flats one can buy, live in and build up (Justin, 31.12.): data, rules and what one bumps into. Owned flats lie in the money
// save: besitz[id] = level (1 bought, 2 furnished). Picture: wohnung_bild.js; doors and pages: wohnungspiel.js.
// Justin's figures of 31.12.: room 1,500 ₵, loft 5,000 ₵, penthouse 15,000 ₵; what the later steps cost is a proposal.
// Small rooms sit inside a closed house with a painted window; the big ones stand on a roof (dach: true) with real windows onto
// the city. One gets in and out at the street (short fade, as in GTA).
// Places and boxes are in the frame of the house's first side: x along the front, z < 0 inwards.
import { zahle } from './geld.js';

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

export const WOHNUNGEN = {
  zimmer: wohnung({
    name: 'Room over the Barber', haus: 'friseur', hoch: 4.5, raum: [0.35, 5.65, -7.5, -0.35], decke: 3.0, tuer: [4.55, 0.7],
    stufen: stufen(1500, 'A mattress, a table, a roof that holds. Sleep and save here.', 600, 'A real bed, sofa, kitchen, rug, plants and warm light.'),
  }),
  // the plan's Iron District and Downtown lie beyond this map (Justin, 31.12.: do not widen it): the loft stands on a warehouse
  // roof, the penthouse on the highest roof the fights do not use. kern: a house of the block round Station 9 (brooklynplan.js)
  loft: wohnung({
    name: 'Loft on the Warehouse', schild: 'LOFT', haus: 'h3', kern: true, dach: true, raum: [5.2, 16.0, -11.4, -1.4], decke: 3.6, tuer: [13.0, 0.8],
    mehr: { esstisch: [9.6, 11.8, -6.8, -5.6, 0.75], regal: [5.2, 5.7, -8.8, -6.2, 2.2] },
    stufen: stufen(5000, 'A bare hall on the roof with windows onto the city.', 2000, 'Bed, sofa, kitchen, a long table, bookshelves, iron lamps.'),
  }),
  penthouse: wohnung({
    name: 'The Penthouse', schild: 'PENTHOUSE', haus: 'k3', kern: true, dach: true, raum: [3.0, 13.0, -12.8, -5.6], decke: 3.4, tuer: [12.0, 0.8],
    terrasse: true, mehr: { esstisch: [7.6, 9.8, -10.0, -8.8, 0.75], fluegel: [10.6, 12.0, -11.0, -9.4, 1.0] },
    stufen: stufen(15000, 'The highest roof with a door: windows all round and a terrace.', 5000, 'Bed, sofa, kitchen, a grand piano, loungers and lights on the terrace.'),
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
export const amHaus = (haus) => Object.values(WOHNUNGEN).find((w) => w.haus === haus && !w.kern) || null;
export const amKern = (haus) => Object.values(WOHNUNGEN).find((w) => w.haus === haus && w.kern) || null;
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
  const [x0, x1, z0, z1] = w.raum, b = x1 - x0, t = z1 - z0, reihe = (von, bis, u, o) => { const n = Math.max(1, Math.round((bis - von) / 2.1)), l = (bis - von) / n; return Array.from({ length: n }, (_, i) => [von + i * l + 0.22, von + (i + 1) * l - 0.22, u, o]); };
  return { hinten: reihe(1.8, b - 2.5, 1.0, 2.7), vorn: w.terrasse ? [...reihe(2.7, b / 2 - 0.7, 1.0, 2.7), ...reihe(b / 2 + 0.7, b - 2.0, 1.0, 2.7)] : reihe(2.7, b - 2.0, 1.0, 2.7), rechts: reihe(0.3, t - 4.3, 1.0, 2.7), links: [] };
}
