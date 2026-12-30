// Brooklyn below ground: the subway from the stairs on Station 9 plaza to a cellar flight in the west courtyard. Pure data.
// Every room is a rectangle with a floor and a ceiling; boxes, pits and (brooklynunten.js) the picture all come from this one list.
import { ohne, schraegerKasten } from './kollision.js';

const BORD = 0.14;                                        // pavement (brooklynplan.js has the same; importing it would be a circle)
export const TIEF = -4.5, GLEIS = -5.6, GRUND = 6;        // floor, track bed, bottom of the pits
export const STATION = { x0: 26.6, x1: 31.8, z0: 14, z1: 25 };   // opening of the station stairs
export const KELLER = { x0: -44.2, x1: -41.8, z0: 5.2, z1: 9.3 }; // opening of the cellar flight in the courtyard
export const OEFFNUNGEN = [STATION, KELLER];
export const loch = OEFFNUNGEN.map((o) => [o.x0, o.x1, o.z0, o.z1]);
// oben: y of the ceiling, null = open to the sky; art: how brooklynunten.js paints it
export const RAEUME = {
  treppe: { x0: 26.6, x1: 31.8, z0: 14, z1: 25, y: TIEF, oben: null },
  halle: { x0: 22, x1: 37, z0: 2, z1: 14, y: TIEF, oben: -1.2, art: 'fliese' },
  spalt: { x0: 37, x1: 38, z0: 2.2, z1: 3.9, y: TIEF, oben: -2.2, art: 'ziegel' },
  fund: { x0: 38, x1: 45, z0: 2.2, z1: 9.6, y: TIEF, oben: -1.6, art: 'ziegel' },
  gang: { x0: 13, x1: 22, z0: 5, z1: 9, y: TIEF, oben: -1.6, art: 'fliese' },
  steig: { x0: 6, x1: 13, z0: -8, z1: 20, y: TIEF, oben: -0.8, art: 'fliese' },
  gleis: { x0: 0.5, x1: 6, z0: -8, z1: 20, y: GLEIS, oben: -0.8, art: 'beton' },
  mund: { x0: -0.6, x1: 0.5, z0: 4, z1: 6.4, y: GLEIS, oben: -1.9, art: 'beton' },
  stollen: { x0: -14, x1: -0.6, z0: 4, z1: 6.4, y: TIEF, oben: -1.9, art: 'beton' },
  pumpe: { x0: -22, x1: -14, z0: 0, z1: 9, y: TIEF, oben: -1.3, art: 'ziegel' },
  stollen2: { x0: -44.2, x1: -22, z0: 0.6, z1: 3, y: TIEF, oben: -1.9, art: 'beton' },
  kehle: { x0: -44.2, x1: -41.8, z0: 3, z1: 5.2, y: TIEF, oben: -0.4, art: 'beton' },
  keller: { x0: -44.2, x1: -41.8, z0: 5.2, z1: 9.3, y: TIEF, oben: null },
};
// flights: from the upper edge (x or z) down; n steps of tritt metres. [x0, x1, z0, z1, top, bottom, n, dx, dz]: dx/dz = way down
const flug = (n, oben, unten, f) => Array.from({ length: n }, (_, i) => ({ y: oben - (oben - unten) * (i + 1) / (n + 1), ...f(i) }));
export const STUFEN = {
  station: flug(18, BORD, TIEF, (i) => ({ x0: 26.6, x1: 31.8, z0: 24.5 - i * 0.5, z1: 25 - i * 0.5 })),
  keller: flug(13, BORD, TIEF, (i) => ({ x0: -44.2, x1: -41.8, z0: 8.85 - i * 0.45, z1: 9.3 - i * 0.45 })),
  mund: flug(2, TIEF, GLEIS, (i) => ({ x0: -0.6 + i * 0.4, x1: -0.2 + i * 0.4, z0: 4, z1: 6.4 })),
  steigA: flug(2, TIEF, GLEIS, (i) => ({ x0: 5.6 - i * 0.4, x1: 6 - i * 0.4, z0: 7, z1: 9.8 })),
  steigB: flug(2, TIEF, GLEIS, (i) => ({ x0: 5.6 - i * 0.4, x1: 6 - i * 0.4, z0: -4.6, z1: -1.8 })),
};
// what stands down there: [kind, x, z, turn (rotation.y), width, depth, height, floor, extra]
const D = { ding: true }, C = { deckung: true }, ST = { art: 'stahl', stahl: true }, HOLZ = { ding: true, art: 'holz' };
export const DINGE_U = [
  ['saeule', 26.2, 7.4, 0, 0.6, 0.6, 3.3, TIEF, { art: 'beton' }], ['saeule', 31.6, 7.4, 0, 0.6, 0.6, 3.3, TIEF, { art: 'beton' }],
  ['kasse', 23.5, 12.4, 0, 3, 3.2, 3.3, TIEF, { haus: false, art: 'beton' }],
  ['mauer', 35.25, 3.7, 0, 0.3, 3.4, 3.3, TIEF, { art: 'beton' }],
  ['sperre', 21.5, 5.2, 0, 1.2, 0.3, 1.0, TIEF, ST], ['sperre', 21.5, 6.05, 0, 1.2, 0.3, 1.0, TIEF, ST], ['sperre', 21.5, 6.9, 0, 1.2, 0.3, 1.0, TIEF, ST],
  ['bett', 35.9, 12.9, 0, 2, 0.85, 0.5, TIEF, D], ['bett', 35.9, 11.2, 0, 2, 0.85, 0.5, TIEF, D], ['bett', 36.4, 8.7, Math.PI / 2, 2, 0.85, 0.5, TIEF, D],
  ['tisch', 33.4, 9.9, 0.3, 1.3, 0.8, 0.8, TIEF, HOLZ], ['vorrat', 29.4, 2.75, 0, 3, 0.9, 1.3, TIEF, { ...HOLZ, deckung: true }], ['bank', 24.4, 2.5, 0, 2.2, 0.55, 0.5, TIEF, D],
  ['regal', 41.6, 9.25, Math.PI, 5.6, 0.6, 2.2, TIEF, HOLZ], ['regal', 44.65, 5.9, -Math.PI / 2, 4.6, 0.6, 2.2, TIEF, HOLZ], ['theke', 41.2, 6.3, 0, 2.2, 0.7, 1.0, TIEF, { ...HOLZ, deckung: true }],
  ['stuetze', 8.6, -4.5, 0, 0.4, 0.4, 3.7, TIEF, ST], ['stuetze', 8.6, 2, 0, 0.4, 0.4, 3.7, TIEF, ST], ['stuetze', 8.6, 12, 0, 0.4, 0.4, 3.7, TIEF, ST], ['stuetze', 8.6, 17.5, 0, 0.4, 0.4, 3.7, TIEF, ST],
  ['kiosk', 11.9, 13.6, -Math.PI / 2, 2.6, 1.6, 2.4, TIEF, { ...C, art: 'stahl' }], ['bank', 12.6, 1.2, -Math.PI / 2, 2.2, 0.55, 0.5, TIEF, D], ['bank', 12.6, -3.6, -Math.PI / 2, 2.2, 0.55, 0.5, TIEF, D],
  ['kisten', 10.6, -6.6, 0.2, 1.3, 1.1, 1.1, TIEF, { ...HOLZ, deckung: true }],
  ['zug', 3.2, 16, 0, 4.4, 8, 2.9, GLEIS, { ...C, ...ST }], ['schutt', 3.25, -6.9, 0, 5.5, 2.2, 1.4, GLEIS, { art: 'beton', deckung: true }], ['lore', 3.2, 0.6, 0.12, 1.5, 2.1, 1.15, GLEIS, { ...C, ...ST }],
  ['tank', -19.6, 7.4, 0, 2.6, 2.2, 2.4, TIEF, { ...C, ...ST }], ['pumpe', -16.4, 1.2, 0, 2, 1.2, 1.2, TIEF, { ...C, ...ST }], ['kisten', -18, 4.2, 0.15, 1.2, 1.1, 1.1, TIEF, { ...HOLZ, deckung: true }], ['bank2', -15.7, 8.5, Math.PI, 2.4, 0.7, 0.9, TIEF, HOLZ],
  ['fass', -31, 0.95, 0, 0.6, 0.6, 0.95, TIEF, D], ['fass', -31.7, 0.95, 0, 0.6, 0.6, 0.95, TIEF, D], ['schrank', -36.6, 2.8, Math.PI, 1.2, 0.4, 1.9, TIEF, ST],
];
export const WANDHOCH = 1.0;   // brick wall round the cellar flight
// lamps [x, y, z, reach, colour, strength]: brooklynunten.js bakes their light, dunst draws the glow
const W = '#ffb45c', K = '#ffd59a', P = '#46c7c0', V = '#a35cff';
export const LAMPEN_U = [
  [24.6, -1.5, 5, 7, W, 0.9], [29.2, -1.6, 9.5, 8, K, 1], [33.4, -3.3, 9.9, 5.5, W, 1.1], [36.6, -2.6, 12, 4.5, W, 0.8], [23.5, -2.2, 10.2, 3.4, P, 0.7], [36.3, -2.4, 4.6, 3.2, W, 0.6],
  [41.2, -2.2, 6.3, 6, W, 1.15], [39, -3.9, 9, 3, W, 0.6], [17.5, -1.9, 7, 6.5, W, 0.9],
  [9.6, -1.2, 7, 8, K, 0.95], [9.6, -1.2, -4, 7, W, 0.85], [9.6, -1.2, 15.6, 7, W, 0.9], [3.2, -3.9, 11.4, 6, K, 0.9], [1, -2.3, -3.6, 6, P, 0.75], [1.1, -2.2, 7.4, 4.5, W, 0.7],
  [-5, -2.15, 5.2, 6.5, W, 0.85], [-12, -2.15, 5.2, 5.5, W, 0.7], [-18, -1.7, 4.4, 7.5, W, 1], [-21.2, -3.6, 7.2, 3.4, P, 0.7],
  [-26, -2.15, 1.8, 6.5, W, 0.8], [-33.5, -2.15, 1.8, 6.5, W, 0.8], [-39, -4, 1.8, 3.6, V, 0.45], [-42.6, -2.1, 1.2, 5, K, 0.9],
];

const hat = (r, o) => r.x0 < o.x1 && r.x1 > o.x0 && r.z0 < o.z1 && r.z1 > o.z0, flach = (r) => [r.x0, r.x1, r.z0, r.z1];
// Plain data for planeBrooklyn(): boxes, hero surfaces, goals, and the building the robots walk through (innen.js)
export function planUnten({ k, kaesten, haken, spiegel, magnet }) {
  const L = Object.values(RAEUME), U = { unter: true, prall: false }, w = 0.8;
  for (const r of L) {
    const rest = L.filter((q) => q !== r).map(flach);
    k(r.x0, r.x1, r.z0, r.z1, r.y - 0.9, r.y, { ...U, tritt: true });                                    // floor
    if (r.oben !== null) k(r.x0, r.x1, r.z0, r.z1, r.oben, 0, { ...U, tritt: true });                    // ceiling, and the street on top of it
    for (const s of [[r.x0 - w, r.x0, r.z0 - w, r.z1 + w], [r.x1, r.x1 + w, r.z0 - w, r.z1 + w], [r.x0, r.x1, r.z0 - w, r.z0], [r.x0, r.x1, r.z1, r.z1 + w]])   // walls, open where another room begins
      for (const [x0, x1, z0, z1] of ohne(s, rest)) k(x0, x1, z0, z1, -GRUND, 0, { unter: true, wand: true, art: 'beton', tritt: true });
  }
  // the platform stands beside the deeper track bed; its floor box is the edge
  for (const F of Object.values(STUFEN)) for (const s of F) k(s.x0, s.x1, s.z0, s.z1, -GRUND, s.y, { ...U, tritt: true });
  for (const [, x, z, a, b, d, h, y, ex] of DINGE_U) kaesten.push(schraegerKasten(x, z, b, d, -a, y, y + h, { unter: true, ...ex }));
  // round the station stairs: plinth, railing, the two halves of the folding gate; the gap between them is the way in
  const T = STATION, p = BORD + 0.52, G = { gitter: true };
  for (const [x0, x1, z0, z1] of [[T.x0 - 0.28, T.x0, T.z0 - 0.35, T.z1 + 0.1], [T.x1, T.x1 + 0.28, T.z0 - 0.35, T.z1 + 0.1], [T.x0, T.x1, T.z0 - 0.35, T.z0]]) { k(x0, x1, z0, z1, 0, p, { art: 'beton' }); k(x0 + (x1 - x0 < 1 ? 0.1 : 0), x1 - (x1 - x0 < 1 ? 0.1 : 0), z0 + (z1 - z0 < 1 ? 0.1 : 0), z1 - (z1 - z0 < 1 ? 0.1 : 0), p, 1.7, G); }
  for (const [a, b] of GITTER) k(a, b, T.z1 - 0.1, T.z1, 0, BORD + 1.9, G);
  // the cellar flight: a low brick wall on three sides
  const X = KELLER; for (const [x0, x1, z0, z1] of [[X.x0 - 0.3, X.x0, X.z0 - 0.3, X.z1], [X.x1, X.x1 + 0.3, X.z0 - 0.3, X.z1], [X.x0, X.x1, X.z0 - 0.3, X.z0]]) k(x0, x1, z0, z1, 0, BORD + WANDHOCH, { deckung: true, art: 'ziegel' });
  haken.push({ x: 8.6, y: -1.2, z: 7, r: 9 }, { x: 29, y: -1.6, z: 8, r: 9 }); spiegel.push({ x: 5.4, y: -4.2, z: 16, n: { x: 1, y: 0, z: 0 }, b: 8, h: 2.4 }, { x: -18.3, y: -3.4, z: 7.4, n: { x: 1, y: 0, z: 0 }, b: 2.2, h: 2.2 });
  magnet.push({ x: 0.5, y: -3.2, z: -2, n: { x: 1, y: 0, z: 0 }, b: 10, h: 4.6 });
  const m = 0.06, gruben = L.map((r) => ({ x0: r.x0 - m, x1: r.x1 + m, z0: r.z0 - m, z1: r.z1 + (r.oben === null ? 0 : m), tief: GRUND }));
  for (const [a, b] of [['treppe', 'z1'], ['keller', 'z1']]) { const g = gruben[Object.keys(RAEUME).indexOf(a)]; g.x0 = RAEUME[a].x0; g.x1 = RAEUME[a].x1; g[b] = RAEUME[a][b]; }
  return { knoten: {}, kanten: [], ziele: { tunnel: { x: 9.5, z: 5, y: TIEF }, fundbuero: { x: 40.5, z: 4.4, y: TIEF } }, teile: Object.values(RAEUME).filter((r) => r.art).map((r) => ({ art: 'tunnel', umriss: [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]].map(([x, z]) => ({ x, z })) })), innen: [bau(gruben)] };
}
export const GITTER = [[26.6, 28.3], [31.35, 31.8]];
// The walk graph for robots that follow a hero down (gegner.js, _innenZiel); two ways in
function bau(gruben) {
  const N = {}, kn = (id, x, z, y) => { N[id] = { id, x, z, y, nach: [] }; }, weg = (...L) => { for (let i = 0; i + 1 < L.length; i++) { N[L[i]].nach.push(L[i + 1]); N[L[i + 1]].nach.push(L[i]); } };
  kn('aussen', 29, 26.8, BORD); kn('oben', 29.9, 25, BORD); kn('tuer', 29.8, 22.4, -1.2); kn('fuss', 29.2, 14.6, TIEF); kn('halle', 29, 7, TIEF); kn('lager', 34.2, 6.6, TIEF); kn('spalt', 36.2, 5.9, TIEF); kn('spalt2', 36.2, 3.1, TIEF); kn('fund', 39.4, 3.6, TIEF);
  kn('sperre', 23.2, 8, TIEF); kn('gang', 17, 7.6, TIEF); kn('steig', 9.8, 7.8, TIEF); kn('nord', 10.2, -3.2, TIEF); kn('sued', 9.8, 16, TIEF); kn('kante', 6.6, 8.4, TIEF); kn('kanteB', 6.6, -3.2, TIEF); kn('gleis', 3.4, 7.6, GLEIS); kn('gleisB', 4.6, -3.2, GLEIS); kn('mund', 1.2, 5.2, GLEIS);
  kn('stollen', -3, 5.2, TIEF); kn('pumpe', -14.6, 5.2, TIEF); kn('pumpe2', -17.4, 2.7, TIEF); kn('west', -21.4, 1.9, TIEF); kn('mitte', -33, 1.9, TIEF); kn('ecke', -43, 2.1, TIEF); kn('hoftuer', -43, 7, -1.6); kn('hof', -43, 10.2, BORD);
  weg('aussen', 'oben', 'tuer', 'fuss', 'halle', 'sperre', 'gang', 'steig', 'kante', 'gleis', 'mund', 'stollen', 'pumpe', 'pumpe2', 'west', 'mitte', 'ecke', 'hoftuer', 'hof'); weg('halle', 'lager', 'spalt', 'spalt2', 'fund'); weg('sued', 'steig', 'nord', 'kanteB', 'gleisB', 'mund');
  return { name: 'tunnel', lot: { x: 0.4, z: 8.5, w: 90, d: 34, dreh: 0 }, unten: -GRUND, oben: -0.2, knoten: N, eingaenge: [['aussen', 'tuer'], ['hof', 'hoftuer']], gruben, teile: [], kaesten: [], lampen: [], personen: [], orte: {} };
}
