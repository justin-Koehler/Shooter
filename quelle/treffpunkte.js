// Where people of the hand-made block sit and meet (for the residents, AI Engineer). Derived from the plan, so it moves with it.
// { x, y, z, w }: w is rotation.y of someone looking out; art: 'warten' | 'verkaufen' | 'reden' | 'spielen'.
import { DINGE_B, BRUNNEN, WAGEN_B, STATION_D, BORD } from './brooklynplan.js';

const vor = (x, z, a, d) => ({ x: x + Math.sin(a) * d, z: z + Math.cos(a) * d });
export const SITZE = [
  // benches: two places side by side
  ...DINGE_B.filter(([n]) => n === 'bank').flatMap(([, x, z, a]) => [-0.4, 0.4].map((u) => ({ x: x + Math.cos(a) * u, y: BORD + 0.5, z: z - Math.sin(a) * u, w: a }))),
  // the round bench of the Atlas monument, looking outward
  ...Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3; return { ...vor(BRUNNEN[0], BRUNNEN[1], a, BRUNNEN[2] - 0.3), y: BORD + 0.5, w: a }; }),
];
const bei = (art, x, z, w) => ({ art, x, y: BORD, z, w });
export const TREFF = [
  (([x, z, a]) => bei('verkaufen', vor(x, z, a, -1).x, vor(x, z, a, -1).z, a))(WAGEN_B),
  (([x, z, a]) => bei('warten', vor(x, z, a, 1.3).x, vor(x, z, a, 1.3).z, a + Math.PI))(WAGEN_B),
  ...DINGE_B.filter(([n]) => n === 'obststand' || n === 'zeitungsstand').map(([, x, z, a]) => bei('verkaufen', vor(x, z, a, -1.3).x, vor(x, z, a, -1.3).z, a)),
  ...STATION_D.filter(([n]) => n === 'karte' || n === 'automat').map(([, x, z, a]) => bei('warten', vor(x, z, a, 1.1).x, vor(x, z, a, 1.1).z, a + Math.PI)),
  bei('reden', 38, 36, 0.8), bei('reden', 39, 37.2, -2.3), bei('spielen', 45, 12, 0),
];
