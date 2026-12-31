// Flats one can buy, live in and build up (Justin, 31.12.): data, rules and what one bumps into. Owned flats lie in the money
// save: besitz[id] = level (1 bought, 2 furnished). Picture: wohnung_bild.js; doors and pages: wohnungspiel.js.
// Justin's figure of 31.12. for this room: 1,500 ₵ in The Heights (loft 5,000 and penthouse 15,000 come later).
// A room sits inside a closed house, one gets in and out at the street door (short fade, as in GTA).
// Places and boxes are in the frame of the house's first side: x along the front, z < 0 inwards. The 600 for furnishing is a proposal.
import { zahle } from './geld.js';

export const WOHNUNGEN = {
  zimmer: {
    name: 'Room over the Barber', haus: 'friseur', hoch: 4.5, raum: [0.35, 5.65, -7.5, -0.35], decke: 3.0,
    stufen: [{ name: 'The room', preis: 1500, text: 'A mattress, a table, a roof that holds. Sleep and save here.' }, { name: 'Furnished', preis: 600, text: 'A real bed, sofa, kitchen, rug, plants and warm light.' }],
    tuer: [4.55, 0.7], innen: [4.55, -1.1],   // before the street door, inside the room
    bett: [1.15, -5.0, 1.4], plan: [4.7, -3.6, 1.2],   // [x, z, reach]
    // the same footprints in both levels, only the looks change: [x0, x1, z0, z1, height]
    moebel: { bett: [0.35, 1.95, -7.5, -5.4, 0.55], kueche: [3.3, 5.65, -7.5, -6.85, 0.95], sofa: [0.35, 1.3, -3.9, -1.7, 0.55], tisch: [2.1, 3.1, -3.3, -2.3, 0.5], brett: [5.3, 5.65, -4.3, -2.9, 0.9] },
  },
};
export const stufe = (s, id) => Math.min(s.besitz[id] || 0, WOHNUNGEN[id].stufen.length);
// the next step: buying is step one → 'ok' | 'teuer' | 'fertig'
export function baueAus(s, id) {
  const n = stufe(s, id), q = WOHNUNGEN[id].stufen[n];
  if (!q) return 'fertig'; if (!zahle(s, q.preis)) return 'teuer';
  s.besitz[id] = n + 1; return 'ok';
}
export const amHaus = (haus) => Object.values(WOHNUNGEN).find((w) => w.haus === haus) || null;
// boxes of one room; k(x0, x1, z0, z1, y0, y1, options), boden: floor of the room over the house's own floor
export function planRaum(w, k, breit) {
  const [x0, x1, z0, z1] = w.raum, y = w.hoch;
  k(0, x0, z0, z1, y, y + w.decke, { haus: true }); k(x1, breit, z0, z1, y, y + w.decke, { haus: true });
  for (const [a, b, c, d, h] of Object.values(w.moebel)) k(a, b, c, d, y, y + h, { art: 'holz', deckung: true });
}
