// Renovating the run-down homes (Justin, 31.12., "Living Spaces" section 8): the jobs with his prices and what turns up while one
// works. The finds are a proposal. The save keeps the done jobs per flat in s.renoviert (geld.js). Picture: renovierbild.js.
import { zahle } from './geld.js';

const j = (name, preis, text, fund) => ({ name, preis, text, ...(fund && { fund }) });
export const ARBEITEN = {
  keller: {
    wand: j('Paint the walls', 120, 'Limewash over the front and the door wall; the old brick stays.'),
    boden: j('New floor', 250, 'Fresh boards instead of the stained ones.', ['A letter under the boards', 'To whoever lifts this floor: I worked for Helios. If the sky over the river ever splits, do not believe it was an accident. I am not waiting to be asked. — Dr. E. Marsh']),
    fenster: j('Repair the windows', 180, 'New panes for the cracked ones, and curtains.'),
    licht: j('New lighting', 150, 'The tube stops flickering; a string of warm bulbs.'),
    bad: j('Renovate the bathroom', 600, 'Tiles, a new mirror, no more bucket.'),
    kueche: j('Modern kitchen', 850, 'One set of fronts, a new worktop, tiles behind it.', ['A tin behind the cupboard', 'Rent book of the caretaker. The last page: "Third floor can\'t pay again. Wrote it down as paid. Don\'t tell the owner."']),
  },
  myrtle: {
    balkon: j('Restore the balcony', 450, 'Rust off, fresh paint on the rails, flower boxes.', ['A postcard in a flower box', '"Dear neighbour at 3B, water the basil while I am away. Two weeks, I promise." It is dated nine years ago.']),
  },
  engine: {
    wand: j('Paint the walls', 120, 'Cream walls, a fresh red dado.', ['A drawing behind the maps', 'A fire truck in crayon and six stick people in helmets. "THANK YOU ENGINE 9 for getting our cat and also my dad."']),
    boden: j('New floor', 250, 'The concrete ground clean, the boards upstairs oiled.'),
    fenster: j('Repair the windows', 180, 'Glass where the cardboard was, and curtains.'),
    licht: j('New lighting', 150, 'Every lamp works again.'),
    kueche: j('Modern kitchen', 850, 'New fronts and a steel worktop for the crew kitchen.'),
    dach: j('Build the roof terrace', 1500, 'The leak sealed, a wooden deck, a table and loungers.', ['A bottle under the tar paper', 'A slip of paper: "Rooftop rule: whoever makes it back last buys. — the night shift"']),
    garage: j('Fit out the garage', 2000, 'The bays cleared, the doors painted, racks for two vehicles.'),
  },
};
export const gemacht = (s, id) => s.renoviert?.[id] || [];
export const fertig = (s, id, was) => gemacht(s, id).includes(was);
// → 'ok' | 'teuer' | 'fertig' | 'nicht' (no such job)
export function renoviere(s, id, was) {
  const q = ARBEITEN[id]?.[was];
  if (!q) return 'nicht'; if (fertig(s, id, was)) return 'fertig'; if (!zahle(s, q.preis, q.name)) return 'teuer';
  (s.renoviert ||= {})[id] = [...gemacht(s, id), was]; return 'ok';
}
