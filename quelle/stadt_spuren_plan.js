// Traces of people in the small city, plain data: [kind, x, z, turn, extra]. Picture: stadt_spuren.js.
// Nothing new stands in front of Station 9 (Justin, 31.12.).
import { schraegerKasten } from './kollision.js';

const W = 1.061;   // things on Grand Avenue that look east, to the road
export const SPUREN = [
  // A1: Grand Avenue, Myrtle, Willow
  ['halte', -126, -79, W], ['busfeld', -122.6, -79, W], ['pfeil', -108, -82, 2.632], ['pfeil', -124, -86, -0.51],
  ['tor', -147.14, -134.24, 0], ['sackkarre', -144.2, -133.2, 0.3],
  ['kinderrad', -173.6, -104.5, 1.9],
  // A2: cinema (cases and popcorn are placed in stadt_spuren.js, at the house's own height)
  // A3: playground
  ['rucksack', -127.5, 58.5, 0.7], ['kreide_huepf', -134.2, 74.6, 0.2], ['kreide_sonne', -130.5, 74, 0], ['kreide_haus', -124.5, 73, -0.5],
  // B1: basketball lot (on the first step of the stand, and over the front fence)
  ['sporttasche', -28.65, -58.4, 1.571, 0.54], ['flasche', -28.6, -57.5, 0, 0.54], ['trikot', -38.4, -51.7, 0, 3.24],
  // B2: a corner of the neighbours in the courtyard
  ['klappstuhl', -35.6, 13.9, 2.2], ['klappstuhl', -35.2, 10.9, 0.7], ['grill', -33.4, 12.4, -1.2], ['lichter', -38, 12, 0.6],
  // B3: faded paint on the bare side wall by Station Street
  ['wandbild', -74.5, 92.94, 3.1416],
  // C1 and the park
  ['decke', 74, -44, 0.5], ['blumen', 64.5, -76, 0], ['blumen', 76, -48, 0], ['blumen', 66, -36, 0], ['blumen', 78, -68, 0],
  // C2: buoys round the pier
  ['boje', 104, 20.6, 0], ['boje', 113.5, 25, 0], ['boje', 109, 4, 0],
  // C3: one balloon tied to the carousel fence, the yard of the transit depot
  ['ballon', 75.9, 76.2, 0], ['markierung', 24, 96, 0], ['markierung', 44, 112, 1.571], ['container_offen', 47, 101, -0.35],
  // small stories (stadt_geschichten.js): a birthday in the park, chess at Brick & Bean, the game on the basketball lot,
  // the move on Depot Road (the truck stands where a car was parked)
  ['geburtstag', 79.6, 119.4, -0.5, 0.17], ['stammgast', 59.6, 23, 0.4, 0.17], ['klemmball', -34.9, -69.83, 0, 3.27], ['anzeige', -34.9, -67.6, 0, 0.19],
  ['laster', -114, 118.8, 0, 0], ['umzugsgut', -118.4, 120.9, 3.1416],
  // small puddles in shaded corners and by kerbs
  ['lache', -58, 24, 0.7], ['lache', -141, -87, 2.1], ['lache', -94.2, -62, 1.571], ['lache', -172.5, 40.2, 0.1], ['lache', -46, -61, 1.1], ['lache', -20, -119.4, 0],
  // what should not be (stadt_wunder.js; the umbrella, the paper, the rising leaves and the hands move in stadt_regung.js)
  ['wasserstrahl', -174.6, -30, 0], ['spiegelung', -55.5, -13, 0.3], ['rueckuhr', -14, -118.6, 0], ['stillballon', -118, 70, 0],
];
// leaves drifted against the kerbs: [x0, z0, x1, z1, heaps]
export const LAUB = [
  [-175.3, -118, -175.3, -48, 9], [-184.7, -110, -184.7, -52, 6], [-94.7, -116, -94.7, -50, 8], [-85.3, -110, -85.3, -52, 6],
  [-94.7, 46, -94.7, 104, 6], [-85.3, 46, -85.3, 104, 4], [-170, 40.7, -100, 40.7, 6], [-170, 110.3, -100, 110.3, 7], [-165, -120.3, -102, -120.3, 7],
  [-125.1, -46.5, -99.1, -93, 6], [-142.7, -46.5, -116.7, -93, 5],
];
// what one bumps into: [kind, width, depth, x in the thing, z in the thing, height]
const FEST = { halte: [[3.4, 0.14, 0, -0.62, 2.5], [2.2, 0.5, -0.3, -0.3, 0.55]], container_offen: [[4.2, 2.3, 0, 0, 2.4]], grill: [[0.8, 0.6, 0, 0, 1]], laster: [[6, 2.2, 0.05, 0, 3]], wasserstrahl: [[0.36, 0.36, 0, 0, 0.7]], rueckuhr: [[0.3, 0.3, 0, 0, 3.6]] };
export function spurenKaesten(boden) {
  const L = [];
  for (const [art, x, z, a] of SPUREN) for (const [w, d, u, v, h] of FEST[art] || []) {
    const c = Math.cos(a), s = Math.sin(a), y = boden(x, z);
    L.push(schraegerKasten(x + u * c + v * s, z - u * s + v * c, w, d, -a, y - 0.3, y + h, { ding: true, deckung: h > 0.9 }));
  }
  return L;
}
