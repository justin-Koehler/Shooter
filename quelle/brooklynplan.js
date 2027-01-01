// Brooklyn (Report.md, section 4): the first hand-made block, about 150 × 150 m, as plain data without graphics.
// x east, z south, metres. The road runs north under a green elevated railway that bends west over the crossing.
// West: bodega and brick houses with a courtyard behind them (second safe route). East: station, plaza, depot, river.
// kaesten: collision; netz/punkte: robots; haken/spiegel/magnet: surfaces for the heroes (hook points, ricochet, wall walk).
import { MOEBEL_B } from './stadt_brooklyn_raeume.js';
import { amKern, amKeller, planRaum, planKeller, grube } from './wohnung.js';
import { ohne, schraegerKasten } from './kollision.js';
import { Wegnetz } from './wegnetz.js';
import { planOben, DACH, dachHoehe } from './brooklynoben.js';
import { planUnten, STATION, loch } from './brooklynuntenplan.js';
import { planHof, platten } from './brooklynhof.js';
import { planArena, SUEDTOR } from './brooklynarena.js';
import { UFER_LINIE } from './stadt_ufer.js';
import { KARTE, GRENZE_S, LAND, STREIFEN, STRASSEN, DIAGONALEN, stadtplan, netzS, hoeheBei } from './stadtplan.js';
import { DEPOT, WACHE_AUTO, WACHE_MOEBEL } from './brooklynwacheplan.js';
export { DEPOT, WACHE_AUTO, WACHE_MOEBEL };

export const GRENZE_B = { x0: -74, x1: 56.4, z0: -73, z1: 75 };
export const STRASSE_B = { halb: 6, geh: 11, querNord: -46, querSued: -34, gehNord: -51, gehSued: -29 };
export const BORD = 0.14;                                  // height of the pavement
export const HB = { unten: 6.3, deck: 7.7, geh: 7.87, halb: 4.3, stuetze: 4.0 };   // elevated railway: girder, ties, boards one walks on (level with the rails), half width, columns off the line

// The road swings east and back again between the bodega and the crossing: centre line x = mitte(z).
export function mitte(z) { return z >= 44 || z <= -29 ? 0 : 3.75 * (1 - Math.cos((44 - z) / 73 * Math.PI * 2)); }
export const drall = (z) => Math.atan((mitte(z + 0.05) - mitte(z - 0.05)) / 0.1);           // turn (rotation.y) of things that follow the road
export const biege = (x, z) => (Math.abs(x) <= 18 ? x + mitte(z) : x);                       // street coordinates -> world
const mit = (L, vor = 1) => L.map((e) => { const i = typeof e[0] === 'string' ? 1 : 0, o = [...e]; if (Math.abs(e[i]) <= 18) { o[i] += mitte(e[i + 1]); if (vor && typeof e[i + 2] === 'number') o[i + 2] += vor * drall(e[i + 1]); } return o; });
// Water Street: leaves the road at an angle and runs under the railway to the promenade
export const QUERGASSE = { a: [12.6, 3.1], b: [57, -12.03], halb: 3.2 };
const GASSE_A = Math.atan2(12.03 + 3.1, 57 - 12.6);        // its turn: x along it = (cos, -sin)

// centre line of the railway: beside the road, then a wide bend over the crossing, then west along the cross street; far beyond both edges
export function bahnlinie(schritt = 1) {
  const p = [];
  for (let z = 230; z > 0; z -= schritt * (z > 48 ? 2 : 1)) p.push({ x: 13.5 + mitte(z), z });
  const a = [13.5 + mitte(0), 0], t = Math.tan(drall(0)), l = Math.hypot(t, 1), b = [a[0] - t / l * 24, -24 / l], c = [2, -40], d = [-22, -40], n = Math.round(62 / schritt);
  for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u, f = (k) => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]; p.push({ x: f(0), z: f(1) }); }
  for (let x = d[0] - schritt * 2; x > (KARTE.gross ? -246 : -260); x -= schritt * 2) p.push({ x, z: -40 });
  let s = 0;
  p.forEach((q, i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z);
    q.dx = (b.x - a.x) / l; q.dz = (b.z - a.z) / l; q.nx = -q.dz; q.nz = q.dx;   // n: right of travel
    if (i) s += Math.hypot(q.x - p[i - 1].x, q.z - p[i - 1].z); q.s = s;
  });
  return p;
}

// Houses. vorn: which way the front looks; x/z: left end of the front seen from the street; w wide, d deep, n storeys over the shop.
// laden: ground floor; farbe: brick; sims: cornice; treppe: bays of the fire escape; seite: walls that show windows
export const HAEUSER = [
  { id: 'eck', vorn: 'o', x: -11, z: 75, w: 13, d: 13, n: 4, farbe: '#c8745a', sims: '#176a70', laden: 'wascherei', treppe: 2, tank: true, eingang: true },
  { id: 'bodega', vorn: 'o', x: -11, z: 62, w: 14, d: 13, n: 3, farbe: '#d9583f', sims: '#3a3558', laden: 'bodega', treppe: 1, offen: true, seite: 'r', terrasse: true },
  { id: 'buch', vorn: 'o', x: -11, z: 44, w: 14, d: 14, n: 4, farbe: '#9a4650', sims: '#6a3f52', laden: 'buch', treppe: 1, tank: true, seite: 'l', erker: 1, eingang: true },
  { id: 'schmal', vorn: 'o', x: -11, z: 30, w: 12, d: 14, n: 3, farbe: '#dda070', sims: '#1f5a78', laden: 'cafe', treppe: 0, durch: true },
  { id: 'musik', vorn: 'o', x: -11, z: 18, w: 16, d: 14, n: 6, farbe: '#c9503f', sims: '#6a5238', laden: 'musik', treppe: 2, tank: true, seite: 'lr', eingang: true, erker: 3, durch: true },
  { id: 'friseur', vorn: 'o', x: -11, z: 2, w: 14, d: 14, n: 2, farbe: '#e39a68', sims: '#176a70', laden: 'friseur', treppe: 1, terrasse: true },
  { id: 'eckhaus', vorn: 'o', x: -11, z: -12, w: 17, d: 16, n: 4, farbe: '#b8443c', sims: '#3a3558', laden: 'pizza', treppe: 2, tank: true, seite: 'r', eingang: true },
  // cross street, south side (fronts look north), west of a gap that opens the courtyard
  { id: 'q1', vorn: 'n', x: -33, z: -29, w: 14, d: 13, n: 3, farbe: '#d98a62', sims: '#6a3f52', laden: 'apotheke', treppe: 1, seite: 'l' },
  { id: 'q2', vorn: 'n', x: -47, z: -29, w: 15, d: 13, n: 4, farbe: '#93402f', sims: '#1f5a78', laden: 'cafe', treppe: 1, tank: true },
  { id: 'q3', vorn: 'n', x: -62, z: -29, w: 15, d: 13, n: 3, farbe: '#ad4a32', sims: '#3a3558', laden: 'buch', treppe: 0 },
  // cross street, north side (fronts look south)
  { id: 'n1', vorn: 's', x: -27, z: -51, w: 16, d: 14, n: 5, farbe: '#d9946c', sims: '#6a3f52', laden: 'eule', treppe: 1, tank: true, seite: 'lr', erker: 1 },
  // no n2: the vacant lot with the basketball court (brooklynhof.js)
  { id: 'n3', vorn: 's', x: -58, z: -51, w: 17, d: 14, n: 4, farbe: '#8a5068', sims: '#3a3558', laden: 'wascherei', treppe: 2, tank: true, seite: 'l' },
  { id: 'n4', vorn: 's', x: -74, z: -51, w: 11, d: 14, n: 3, farbe: '#b5522f', sims: '#1f5a78', laden: 'lager', treppe: 1, seite: 'r' },
  { id: 'o1', vorn: 's', x: 11, z: -51, w: 15, d: 14, n: 3, farbe: '#a84a4c', sims: '#3a3558', laden: 'friseur', treppe: 1, tank: true, seite: 'l', erker: 2, eingang: true },
  { id: 'o2', vorn: 's', x: 26, z: -51, w: 15, d: 14, n: 2, farbe: '#dd9a68', sims: '#176a70', laden: 'cafe', treppe: 0, terrasse: true },
  { id: 'o3', vorn: 's', x: 41, z: -51, w: 14, d: 14, n: 1, farbe: '#9a4230', sims: '#6a3f52', laden: 'helios', treppe: 0, seite: 'r' },
  // behind the edges: only scenery, but the same houses, so no view ends in a grey box
  { id: 'k1', vorn: 'o', x: -11, z: -65, w: 16, d: 14, n: 4, farbe: '#a8472f', sims: '#3a3558', laden: 'buch', treppe: 1, tank: true, kulisse: true },
  { id: 'k2', vorn: 'o', x: -11, z: -81, w: 15, d: 14, n: 3, farbe: '#bc6242', sims: '#176a70', laden: 'cafe', treppe: 1, kulisse: true },
  { id: 'k3', vorn: 'o', x: -11, z: -96, w: 16, d: 14, n: 5, farbe: '#94402e', sims: '#6a3f52', laden: 'musik', treppe: 0, tank: true, kulisse: true },
  { id: 'k4', vorn: 'w', x: 11, z: -81, w: 16, d: 14, n: 4, farbe: '#b04c33', sims: '#6a3f52', laden: 'cafe', treppe: 1, tank: true, kulisse: true },
  { id: 'k5', vorn: 'w', x: 11, z: -97, w: 16, d: 14, n: 3, farbe: '#9c4431', sims: '#3a3558', laden: 'buch', treppe: 1, kulisse: true },
  { id: 'k6', vorn: 'o', x: -11, z: 105, w: 15, d: 13, n: 4, farbe: '#9a4230', sims: '#1f5a78', laden: 'cafe', treppe: 1, tank: true, kulisse: true },
  { id: 'k7', vorn: 'o', x: -11, z: 90, w: 15, d: 13, n: 3, farbe: '#bd6040', sims: '#6a3f52', laden: 'buch', treppe: 1, kulisse: true },
  { id: 'k8', vorn: 'n', x: 26, z: 142, w: 18, d: 14, n: 4, farbe: '#a8472f', sims: '#176a70', laden: 'lager', treppe: 1, tank: true, kulisse: true },
  { id: 'k9', vorn: 'o', x: -88, z: -51, w: 26, d: 14, n: 4, farbe: '#a24330', sims: '#6a3f52', laden: 'lager', treppe: 1, tank: true, kulisse: true },
  // the corner between Water Street and the cross street
  { id: 'e1', vorn: 's', x: 26, z: -7.6, w: 14, d: 12, n: 3, farbe: '#dc7050', sims: '#176a70', laden: 'fisch', treppe: 1, tank: true, seite: 'lrh', a: GASSE_A, erker: 3, eingang: true },
  { id: 'e2', vorn: 's', x: 26 + 14 * Math.cos(GASSE_A), z: -7.6 - 14 * Math.sin(GASSE_A), w: 12, d: 10, n: 2, farbe: '#c25a48', sims: '#6a3f52', laden: 'rad', treppe: 0, seite: 'rh', a: GASSE_A, terrasse: true },
  // the row that closes the courtyard to the west (it looks into the yard with its plain back walls)
  { id: 'h1', vorn: 'w', x: -46, z: -16, w: 22, d: 13, n: 3, farbe: '#9c4330', sims: '#3a3558', laden: 'lager', treppe: 1, seite: 'h', kulisse: true },
  { id: 'h2', vorn: 'w', x: -46, z: 6, w: 24, d: 13, n: 4, farbe: '#c98068', sims: '#1f5a78', laden: 'lager', treppe: 1, tank: true, seite: 'h', kulisse: true },
  { id: 'h3', vorn: 'w', x: -46, z: 30, w: 22, d: 13, n: 3, farbe: '#8f3d2d', sims: '#6a3f52', laden: 'lager', treppe: 1, seite: 'h', kulisse: true },
  { id: 'h4', vorn: 'w', x: -46, z: 52, w: 23, d: 13, n: 4, farbe: '#ac4a33', sims: '#3a3558', laden: 'lager', treppe: 1, tank: true, seite: 'h', kulisse: true },
];
// h-houses turn their backs to the yard: their fronts stand at x = -59
for (const h of HAEUSER) if (h.id[0] === 'h' && h.id.length === 2) h.x = -46 - h.d;

// the west row follows the bend front to front; zurueck: set back from the pavement (forecourt)
for (const [id, z1, zurueck] of [['buch', 30, 0], ['schmal', 18, 3.4], ['musik', 2, 0], ['friseur', -12, 1.1], ['eckhaus', -29, 0]]) {
  const h = HAEUSER.find((q) => q.id === id), dx = mitte(z1) - mitte(h.z), dz = z1 - h.z; h.x = -11 + mitte(h.z); h.w = Math.hypot(dx, dz); h.a = Math.atan2(-dz, dx); h.reihe = true;
  h.x -= Math.sin(h.a) * zurueck; h.z -= Math.cos(h.a) * zurueck;
}
// the big city round this block (?karte=gross): scenery houses that stand in its streets go
export function setzeGross() { if (KARTE.gross) return; KARTE.gross = true; for (const h of HAEUSER) if (amKern(h.id)) Object.assign(h, { wohnung: true, tank: false }); for (const id of ['n4', 'k8', 'k9', 'o1', 'o2', 'k4', 'n1', 'k1']) HAEUSER.splice(HAEUSER.findIndex((h) => h.id === id), 1); RAD_P.splice(4, 1); ZEITUNG_P.splice(2, 1); for (let i = DINGE_B.length; i--;) { const [, x, z] = DINGE_B[i]; if (x > 11 && x < 41 && z > -51 && z < -46) DINGE_B.splice(i, 1); } }   // o1, o2, k4: the 9th Precinct (stadt_revier.js), n1, k1: the Meridian Bank (stadt_bank.js)
const RICHTUNG = { s: 0, o: Math.PI / 2, n: Math.PI, w: -Math.PI / 2 };
// rotation.y of a house and its box on the ground; local x runs along the front to the right (seen from the street), local +z out
export function lage(h) {
  const frei = h.a !== undefined, a = frei ? h.a : RICHTUNG[h.vorn], c = frei ? Math.cos(a) : Math.round(Math.cos(a)), s = frei ? Math.sin(a) : Math.round(Math.sin(a));
  const welt = (x, z) => ({ x: h.x + x * c + z * s, z: h.z - x * s + z * c }), drin = (x, z, r = 0) => { const X = x - h.x, Z = z - h.z, u = X * c - Z * s, v = X * s + Z * c; return u > -r && u < h.w + r && v < r && v > -h.d - r; };
  if (frei) { const e = [[0, 0], [h.w, 0], [0, -h.d], [h.w, -h.d]].map(([x, z]) => welt(x, z)); return { a, welt, drin, x0: Math.min(...e.map((q) => q.x)), x1: Math.max(...e.map((q) => q.x)), z0: Math.min(...e.map((q) => q.z)), z1: Math.max(...e.map((q) => q.z)) }; }
  const p = welt(0, 0), q = welt(h.w, -h.d);
  return { a, welt, drin, x0: Math.min(p.x, q.x), x1: Math.max(p.x, q.x), z0: Math.min(p.z, q.z), z1: Math.max(p.z, q.z) };
}
export const cafe = (h) => (h.id === 'musik' ? platten(h) : { tuer: [h.w * 0.44, h.w * 0.44 + 1.7], hinten: [h.w * 0.44, h.w * 0.44 + 1.7], theke: [0.9, 4.2, -9.4, -8.6], tische: [[1.6, -2.2], [3.4, -4.6], [9.6, -2.4], [8.9, -5.4], [8.1, -8.6]] });   // room behind the coffee house
export const H0 = 4.3, HS = 3.35;                          // ground floor, storey
export const hoehe = (h) => (DACH[h.id] ? dachHoehe(h) : H0 + h.n * HS + 1.1);   // walkable roofs end at the surface: parapets come from brooklynoben.js

// The depot (area E): walls with gates; [x0, x1, z0, z1, y0, y1]
export { STATION };                                        // stairs down to the subway
export const BODEGA = { tuer: [6.2, 8.0], hinten: [9.6, 11.2], fenster: [[1.0, 5.6], [8.6, 13.0]] };   // local x on front/back wall

export const BAEUME = mit([[-8.6, 40.5], [-8.6, 26], [-8.6, 9], [-8.6, -7], [-8.6, -22], [39, 1], [52, -1.5], [52, 12], [53, 29], [23.5, 46], [24.6, -24.5], [-30, 34], [-38, 12], [-38, -8]]);
export const LAMPEN = mit([[-7.2, 47], [-7.2, 18], [-7.2, -14], [-24, -46.6], [-52, -46.6], [-44, -33.2], [20, -27.4], [46, -32.6], [33.5, 5.5], [46, 16], [36, 38], [47.5, -4.3]]);
export const KUGELN = [[25.7, 26.3], [32.7, 26.3], [26.0, 13.2], [32.4, 13.2]];   // globes at the subway entrance
// round Station 9: furniture and what the survivors brought [kind, x, z, turn, width, depth, height]
export const STATION_D = [['automat', 25.6, 28.1, 1.2, 1.05, 0.8, 2], ['karte', 33.6, 28.3, -0.75, 2.2, 0.4, 2.4], ['schild', 26.1, 30, 0.35, 0.3, 0.3, 1.7], ['generator', 33.3, 23.6, Math.PI / 2, 1.7, 1, 1.1]];
// things from the kits (strasse.glb, dinge.glb): [model, x, z, turn]
export const DINGE_B = mit([
  ['obststand', -9.6, 60.2, Math.PI / 2], ['kiste_stapel', -9.9, 49.2, 0.3], ['briefkasten', -7.3, 34, Math.PI / 2], ['hydrant', -7.2, 52, 0], ['hydrant', 7.4, -27.5, 0],
  ['papierkorb', -7.4, 29, 0], ['bank', 54.6, -4, -Math.PI / 2], ['bank', 54.6, 18, -Math.PI / 2],
  ['zeitungsstand', 23.9, 50.4, Math.PI / 2], ['cafe_tisch', -12, 21, 0], ['cafe_tisch', -12.2, 24.4, 0.7], ['cafe_tisch', -10, 27.4, 0.3], ['blumenkuebel', -10, 29.4, 0], ['blumenkuebel', -10, 18.8, 0], ['fahrradstaender', -11.2, -5, Math.PI / 2],
  ['muellsack_haufen', -7.6, 5, 0.6], ['muellsack_haufen', -27, 41, 1.6], ['kiste_stapel', -28, 24, 0.2], ['fass_gruppe', -43.6, 20, 0], ['palette', -42, -2, 0.4], ['rohrstapel', -41, 44, 0.1], ['kiste_holz', -26.6, 14, 0.2],
  ['briefkasten', -20, -51 + 1.4, 0], ['papierkorb', -40.2, -47.6, 0], ['hydrant', -48, -47.4, 0], ['blumenkuebel', 16, -49.8, 0], ['cafe_tisch', 31, -49, 0.4], ['muellsack_haufen', -60, -31, 0],
  ['fass', 32, 70, 0], ['kiste_stapel', 53, 69, 0], ['kiste_holz', 52.6, 65, 0.5], ['palette', 33, 63, 0], ['werkzeugkiste', 47, 70.6, Math.PI], ['bauzaun', -3, 73.6, 0], ['bauzaun', 1, 73.6, 0], ['bauzaun', 5, 73.6, 0],
]);
// cover for fights (area D): the last three concrete barriers, far apart; everything else is in brooklynhof.js (hindernisse); [x, z, turn]
export const SPERREN = [[-38, -37.6, Math.PI / 2], [36, -40, Math.PI / 2], [38.5, -4.6, 1.24]];
export const BEETE = [[49.6, 22.5, 2.2, 6.5]];   // planters on the plaza [x, z, width, depth]
export const BRUNNEN = [40, 22, 2.6];                           // Atlas monument [x, z, radius of the round bench]
// small places where time and weight go wrong (brooklynzeichen.js)
export const ZEICHEN_B = { tassen: [-12.2 + mitte(24.4), 24.4], rad: [56.3, 5, Math.PI / 2], wolke: [13.6 + mitte(11.8) - 4.2, 11.8], uhr: [22.6, 32.2, -0.5] };
export const WAGEN_B = [29, 8.6, 0.5];                       // food cart
// small stories (brooklyngeschichte.js): AEGIS road blocks, fallen bicycles, shopping bags, cables, floating things
export const AEGIS_B = [[-3.9, -54.5, 0.12], [2.8, -51.2, -0.15], [51.5, 17.2, 0.1], [55, 14.6, 1.5], [18.6, -36.2, 1.3]];
export const ANOMALIEN = [{ x: 3.6, y: 0, z: 47, taxi: true, a: 1.75 }, { x: 45.4, y: BORD, z: 5.4 }, { x: -40, y: BORD, z: 1 }];
export const RAEDER_B = mit([[-7.9, 22.4, 2.0], [55, 2, 1.2]], 0);   // the first one lies at the coffee shop
export const TUETEN_B = mit([[55, 26, 0]], 0);
// what the rift does to the street (brooklynriss.js) and the scenes (brooklynszenen.js)
export const RISS_B = { streifen: [4.5, 60.9], ampel: [6.75, 53.1], lampen: mit([[-6.9, -4.6], [7.1, 8.2]]) };
export const SZENEN_B = { telefon: [-9.0, 43.1, Math.PI / 2], kinderwagen: [55, 30, 0.5], becher: [-8.6 + mitte(20.8), 20.8], deckel: [[biege(-2.2, -11.5), -11.5, 0.5]] };
export const KABEL_B = [[[-11, 9, -30], [16, 9.4, -51.2]]];
export const CONTAINER_B = [[-36, 28, Math.PI / 2], [36.5, 51, Math.PI / 2]];   // the second one is the fire engine of Station 9
// forecourt of Station 9 (brooklynvorplatz.js): brush truck on its jack, Funke's motorbike, Patch's charging station [x, z, turn]
export const VORPLATZ_B = { brush: [54.0, 41.35, Math.PI / 2 + 0.1], motorrad: [29.05, 50.4, Math.PI / 2 + 0.1], laden: [29.95, 62.55, -Math.PI / 2] };
export const AUTOS_B = mit([['taxi', -3.4, 40.6, 1.5], ['limo', -4.6, 33.6, 1.57], ['transporter', 4.7, 34, 1.57], ['limo', 4.7, 12, -1.57], ['taxi', -30, -35.4, 0.02], ['gelaende', -68.5, -44.8, 3.13], ['transporter', 45.5, -10.2, GASSE_A], ['polizei', -19.6, -43.2, 0.5]]);
export const SEDAN = { taxi: '#eda60c', limo: '#2f5d78', polizei: '#dfe5ee', gelaende: '#4f7a68' };       // these are built here, the rest are the city's car models
// what the shops put on the pavement, and HELIOS (brooklynladen.js): [kind, house, x and z in the space of its front, turn, width, depth, height]
export const LADEN_D = [['roller', 'eckhaus', 3.1, 1.15, 0.12, 1.8, 0.7, 1.15], ['tafel', 'schmal', 4.1, 1.75, 0.25, 0.7, 0.6, 1.05], ['kuehl', 'bodega', 12.4, -12.2, 0, 1.9, 0.75, 2.2], ['generator', 'o3', -0.1, 0.85, 0, 2, 1, 1.4], ['plan', 'eck', 11.5, 4.2, -0.5, 1, 0.35, 2.2], ['behaelter', 'q1', 10.4, -15.2, 3.4, 2.3, 1.3, 1.3]];
// what stands solid in the two rooms (stadt_brooklyn_raeume.js); the café's counter is C.theke above
const moebel = (raum, alle) => Object.entries(MOEBEL_B[raum]).filter(([n]) => alle || n !== 'theke').map(([, q]) => q);
const KIT = { kiste_stapel: [1.3, 1.3, 1.6], obststand: [2.4, 1.2, 1.1], zeitungsstand: [2.2, 1.6, 2.4], fass_gruppe: [1.6, 1.4, 1], rohrstapel: [3, 1.4, 1], kiste_holz: [1, 1, 1], muellsack_haufen: [1.4, 1.2, 0.8], bank: [1.7, 0.6, 0.5], briefkasten: [0.6, 0.6, 1.4], hydrant: [0.4, 0.4, 0.8], blumenkuebel: [1, 1, 0.8], fass: [0.6, 0.6, 0.95], cafe_tisch: [0.8, 0.8, 0.8] };

// scaffold with stairs (raised route C): deck 2.8 m high along the south pavement of the cross street
export const GERUEST = { x0: 32, x1: 42, z0: -33.4, z1: -30.2, h: 2.8, stufen: 7 };

// daily life on the pavements (brooklyngehweg.js): parked bicycles, newspaper boxes; along a front: u from its left end, v in front of it
const an = (id, u, v, a = 0) => { const h = HAEUSER.find((q) => q.id === id), l = lage(h), p = l.welt(u, v); return [p.x, p.z, l.a + a]; };
export const RAD_P = [an('buch', 3.1, 0.5, 0.06), an('musik', 5.0, 0.52, -0.05), an('eckhaus', 3.4, 0.5, 0.05), an('n1', 3.6, 0.52, 0.04), an('o1', 3.6, 0.5, -0.04), an('e2', 1.6, 0.5, 0.05), an('e2', 3.7, 0.56, Math.PI - 0.06)];
export const ZEITUNG_P = [[...an('eck', 3.1, 0.42), 3], [...an('eckhaus', 12.6, 0.42), 3], [...an('o1', 9.6, 0.42), 2], [...an('q1', 1.4, 0.42), 2], [...an('e1', 8.9, 0.42), 2]];   // last number: how many boxes

const inGasse = (x, z, r = 0) => { const G = QUERGASSE, dx = G.b[0] - G.a[0], dz = G.b[1] - G.a[1], l = Math.hypot(dx, dz), u = ((x - G.a[0]) * dx + (z - G.a[1]) * dz) / l; return u > -2 && u < l && Math.abs((x - G.a[0]) * dz - (z - G.a[1]) * dx) / l < G.halb + r; };
// Under the railway, by the distance along its line: shops between the columns and a raised catwalk beside them (q: metres right of the line).
export const LAEDEN_H = [{ z: 48.1, art: 'taco' }, { z: 23.9, art: 'halle' }, { z: 11.8, art: 'blumen' }], LADEN_H = { q0: -2.9, q1: 2.5, lang: 8.6, h: 3.3 };
export const STEG = { z0: 40, z1: 12, q0: 4.7, q1: 6.3, h: 3.3, stufen: 9, tief: 0.6 };
const _l = bahnlinie();
export function anLinie(z) { let i = _l.findIndex((q) => q.z <= z); const a = _l[i - 1], b = _l[i], u = (a.z - z) / (a.z - b.z); return { x: a.x + (b.x - a.x) * u, z, dx: b.dx, dz: b.dz, nx: b.nx, nz: b.nz, a: Math.atan2(-b.dz, b.dx) }; }   // a: rotation.y, local x along the line, local z = right of it
export const WARTUNG = [[47, -1], [0, 1], [-23, -1]];   // hung maintenance platforms [z on the line, side: -1 left of travel]
let _p = null;
export function planeBrooklyn() {
  if (_p) return _p;
  const kaesten = [], B = GRENZE_B, S = STRASSE_B;
  const k = (x0, x1, z0, z1, y0, y1, extra = {}) => { const b = { x0, x1, z0, z1, y0, y1, ...extra }; kaesten.push(b); return b; };
  // pavements (a step the body climbs by itself), open over the two flights that lead below
  const weg = (x0, x1, z0, z1) => { for (const q of ohne([x0, x1, z0, z1], loch)) k(...q, -1, BORD, { tritt: true }); };
  for (const [x0, x1, z0, z1] of [[-S.geh, -S.halb, S.gehSued, B.z1], [S.halb, 57, S.querSued, B.z1], [-S.geh, -S.halb, S.querSued, S.gehSued], [B.x0, -S.geh, S.querSued, S.gehSued], [B.x0, -S.halb, S.gehNord, S.querNord], [S.halb, 57, S.gehNord, S.querNord], [-S.geh, -S.halb, B.z0, S.gehNord], [S.halb, S.geh, B.z0, S.gehNord], [-46, -S.geh, S.gehSued, B.z1]]) {
    if (z1 <= -29 || (Math.abs(x0) > 18 && Math.abs(x1) > 18)) { weg(x0, x1, z0, z1); continue; }
    weg(x0, x1, 44, z1); if (z0 < -29) weg(x0, x1, z0, -29);
    for (let z = -29; z < 44 - 0.01; z += 73 / 48) weg(biege(x0, z + 0.76), biege(x1, z + 0.76), z, z + 73 / 48);
  }
  // houses; the bodega is open: four walls with doors and a ceiling
  const gruben = [];
  for (const h of HAEUSER) {
    const l = lage(h);
    if (KARTE.gross && amKern(h.id)) planRaum(amKern(h.id), (x0, x1, z0, z1, y0, y1, ex) => { const m = l.welt((x0 + x1) / 2, (z0 + z1) / 2); kaesten.push(schraegerKasten(m.x, m.z, x1 - x0, z1 - z0, -l.a, hoehe(h) + y0, hoehe(h) + y1, ex)); }, h.w);   // a flat on the roof (wohnung.js)
    if (h.durch) {   // a room you can cross from the street to the courtyard
      const C = cafe(h), wk = (x0, x1, z0, z1, y0 = 0, y1 = H0, ex = { haus: true, art: 'ziegel' }) => { const m = l.welt((x0 + x1) / 2, (z0 + z1) / 2); kaesten.push(schraegerKasten(m.x, m.z, x1 - x0, z1 - z0, -h.a, y0, y1, ex)); };
      for (const [a, b, z0, z1, o] of [[...C.tuer, -0.4, 0, 2.8], [...C.hinten, -h.d, -h.d + 0.4, 2.6]]) { wk(0, a, z0, z1); wk(b, h.w, z0, z1); wk(a, b, z0, z1, o); }
      wk(0, 0.4, -h.d, 0); wk(h.w - 0.4, h.w, -h.d, 0); wk(0, h.w, -h.d, 0, H0 - 0.35, hoehe(h)); wk(...C.theke, 0, BORD + 1.05, { deckung: true }); for (const [x, z] of C.tische) wk(x - 0.4, x + 0.4, z - 0.4, z + 0.4, 0, BORD + 0.75, { ding: true });
      if (h.id === 'schmal') for (const [x0, x1, z0, z1, o] of moebel('cafe')) wk(x0, x1, z0, z1, 0, BORD + o, { deckung: true }); continue;
    }
    if (h.a !== undefined) { const m = l.welt(h.w / 2, -h.d / 2); kaesten.push(schraegerKasten(m.x, m.z, h.w, h.d, -h.a, 0, hoehe(h), { haus: true, art: 'ziegel' })); continue; }
    if (KARTE.gross && amKeller(h.id)) {   // a flat in the cellar: the house stands on its ceiling there
      const W = amKeller(h.id), G = grube(W), oben = W.boden + W.decke, stein = { haus: true, art: 'ziegel' };
      for (const q of ohne([l.x0, l.x1, l.z0, l.z1], [G])) k(...q, 0, hoehe(h), stein);
      k(...G, oben, hoehe(h), { ...stein, unter: true });
      planKeller(W, (x0, x1, z0, z1, y0, y1, ex) => { const p = l.welt(x0, z0), q = l.welt(x1, z1); k(Math.min(p.x, q.x), Math.max(p.x, q.x), Math.min(p.z, q.z), Math.max(p.z, q.z), y0, y1, ex); });
      gruben.push({ x0: G[0], x1: G[1], z0: G[2], z1: G[3], tief: -W.boden }); continue;
    }
    if (!h.offen) { k(l.x0, l.x1, l.z0, l.z1, 0, hoehe(h), { haus: true, art: 'ziegel' }); continue; }
    const wand = (x0, x1, z0, z1, y0 = 0, y1 = H0) => { const p = l.welt(x0, z0), q = l.welt(x1, z1); k(Math.min(p.x, q.x), Math.max(p.x, q.x), Math.min(p.z, q.z), Math.max(p.z, q.z), y0, y1, { haus: true, art: 'ziegel' }); };
    const [t0, t1] = BODEGA.tuer, [r0, r1] = BODEGA.hinten;
    wand(0, t0, -0.4, 0); wand(t1, h.w, -0.4, 0); wand(t0, t1, -0.4, 0, 2.8);
    wand(0, r0, -h.d, -h.d + 0.4); wand(r1, h.w, -h.d, -h.d + 0.4); wand(r0, r1, -h.d, -h.d + 0.4, 2.6);
    wand(0, 0.4, -h.d, 0); wand(h.w - 0.4, h.w, -h.d, 0); wand(0, h.w, -h.d, 0, H0 - 0.35, hoehe(h));
    for (const [x0, x1, z0, z1, o] of moebel('bodega', true)) wand(x0, x1, z0, z1, 0, BORD + o);   // counter, shelves, fridges
  }
  // courtyard: walls to the south and at the gap to the cross street, passage beside the bodega stays open
  k(-46, -24, 74, 75, 0, 5, { mauer: true });
  // depot
  const D = DEPOT, dk = (x0, x1, z0, z1, y0 = 0, y1 = D.h) => k(x0, x1, z0, z1, y0, y1, { haus: true, art: 'ziegel' });
  let x = D.x0; for (const [a, b] of D.tore) { dk(x, a, D.z0, D.z0 + 0.5); dk(a, b, D.z0, D.z0 + 0.5, D.torH); x = b; } dk(x, D.x1, D.z0, D.z0 + 0.5);
  dk(D.x0, D.x0 + 0.5, D.z0, D.westtor[0]); dk(D.x0, D.x0 + 0.5, D.westtor[1], D.z1); dk(D.x0, D.x0 + 0.5, D.westtor[0], D.westtor[1], D.torH);
  dk(D.x0, SUEDTOR[0], D.z1 - 0.5, D.z1); dk(SUEDTOR[1], D.x1, D.z1 - 0.5, D.z1); dk(SUEDTOR[0], SUEDTOR[1], D.z1 - 0.5, D.z1, SUEDTOR[3]); dk(D.x1 - 0.5, D.x1, D.z0, D.z1); dk(D.x0, D.x1, D.z0, D.z1, D.h - 0.4, D.h + 0.6);
  const spiegel = [], haken = [], magnet = [];
  for (const [x0, x1, z0, z1, h] of Object.values(WACHE_MOEBEL)) k(x0, x1, z0, z1, 0, BORD + h, { ding: true });
  for (const [sx, sz] of D.saeulen) k(sx - 0.35, sx + 0.35, sz - 0.35, sz + 0.35, 0, D.h, { art: 'stahl', stahl: true });
  k(WACHE_AUTO[0] - 1.25, WACHE_AUTO[0] + 1.25, 54, WACHE_AUTO[1] + 3.7, 0, 2.6, { art: 'stahl', stahl: true, engine9: true });   // tail of the fire engine; the rest of it is the third CONTAINER_B box
  // railway: columns, deck
  const linie = bahnlinie(), stuetzen = []; let naechste = 5;
  for (const q of linie) {
    if (q.s < naechste) continue; naechste += 12.2;
    for (const sd of [-1, 1]) {
      const cx = q.x + q.nx * sd * HB.stuetze, cz = q.z + q.nz * sd * HB.stuetze;
      // never in the carriageway: columns slide out along the crossbeam to the kerb
      const st = { x: cx, z: cz, a: Math.atan2(q.dz, q.dx), sd, q: sd * HB.stuetze, nx: q.nx, nz: q.nz, s: q.s };
      const aufFahrbahn = (px, pz) => (Math.abs(px - mitte(pz)) < S.halb + 0.7) || inGasse(px, pz, 0.6) || (pz < S.querSued + 0.7 && pz > S.querNord - 0.7);
      if (KARTE.gross || (Math.abs(cx) < 80 && Math.abs(cz) < 80)) for (let e = 0; e < 14 && aufFahrbahn(st.x, st.z); e += 0.5) { st.q = sd * (HB.stuetze + e); st.x = q.x + q.nx * st.q; st.z = q.z + q.nz * st.q; }
      if (aufFahrbahn(st.x, st.z) && Math.abs(st.x) < 80) continue;
      if (KARTE.gross && DIAGONALEN[0][2].some((a, i, L) => { const b = L[i + 1]; if (!b) return false; const u = b[0] - a[0], v = b[1] - a[1], l = Math.hypot(u, v), t = ((st.x - a[0]) * u + (st.z - a[1]) * v) / l; return t > 0 && t < l && Math.abs((st.x - a[0]) * v - (st.z - a[1]) * u) / l < 8; })) continue;   // nor in Grand Avenue
      if (KARTE.gross || (st.z < 90 && st.x > -90)) {
        // keep them out of houses: no column inside a wall
        if (HAEUSER.some((h) => lage(h).drin(st.x, st.z, 0.5))) continue;
        const b = schraegerKasten(st.x, st.z, 0.72, 0.72, st.a, 0, HB.unten, { stuetze: true, art: 'stahl', stahl: true }); kaesten.push(b);
        const innen = -Math.sign(st.q), n = { x: q.nx * innen, y: 0, z: q.nz * innen };
        haken.push({ x: st.x + n.x * 0.7, y: 5.2, z: st.z + n.z * 0.7, r: 9 });
        spiegel.push({ x: st.x, y: 2.4, z: st.z, n, b: 0.72, h: 4.8 }); magnet.push({ x: st.x, y: 3.1, z: st.z, n, b: 0.72, h: 6.2 });
      }
      stuetzen.push(st);
    }
  }
  // column numbers count from the south end; every third foot wears a warning band (no gusset under it)
  stuetzen.filter((q) => Math.abs(q.x) < 80 && Math.abs(q.z) < 80).forEach((q, i) => { q.nr = i + 1; q.warn = i % 3 === 2 && i !== 11; });
  for (let i = 0; i + 6 < linie.length; i += 6) {
    const a = linie[i], b = linie[i + 6]; if (!KARTE.gross && (Math.max(a.z, b.z) > 95 || Math.min(a.x, b.x) < -95)) continue;
    kaesten.push(schraegerKasten((a.x + b.x) / 2, (a.z + b.z) / 2, Math.hypot(b.x - a.x, b.z - a.z) + 0.6, HB.halb * 2, Math.atan2(b.z - a.z, b.x - a.x), HB.unten, HB.geh, { viadukt: true, art: 'stahl' }));
    magnet.push({ x: (a.x + b.x) / 2, y: HB.unten, z: (a.z + b.z) / 2, n: { x: 0, y: -1, z: 0 }, b: HB.halb * 2, h: Math.hypot(b.x - a.x, b.z - a.z) });
  }
  // shops under the railway: closed kiosks and one hall with doors to both sides; catwalk with steps at both ends
  for (const L of LAEDEN_H) {
    const o = anLinie(L.z), V = LADEN_H, box = (u0, u1, q0, q1, y0, y1, ex) => { const u = (u0 + u1) / 2, q = (q0 + q1) / 2; kaesten.push(schraegerKasten(o.x + o.dx * u + o.nx * q, o.z + o.dz * u + o.nz * q, u1 - u0, q1 - q0, -o.a, y0, y1, ex)); }, l = V.lang / 2, ex = { haus: true, art: 'ziegel' };
    if (L.art !== 'halle') { box(-l, l, V.q0, V.q1, 0, V.h, ex); continue; }
    box(-l, -l + 0.3, V.q0, V.q1, 0, V.h, ex); box(l - 0.3, l, V.q0, V.q1, 0, V.h, ex); box(-l, l, V.q0, V.q1, V.h - 0.25, V.h, ex);
    for (const [q0, q1] of [[V.q0, V.q0 + 0.3], [V.q1 - 0.3, V.q1]]) { box(-l, -1.3, q0, q1, 0, 1.05, { ...ex, deckung: true }); box(1.3, l, q0, q1, 0, 1.05, { ...ex, deckung: true }); }
  }
  { const T = STEG, teil = (za, zb, y0, y1, ex) => { const a = anLinie(za), b = anLinie(zb), q = (T.q0 + T.q1) / 2, ax = a.x + a.nx * q, az = a.z + a.nz * q, bx = b.x + b.nx * q, bz = b.z + b.nz * q; kaesten.push(schraegerKasten((ax + bx) / 2, (az + bz) / 2, Math.hypot(bx - ax, bz - az) + 0.12, T.q1 - T.q0, Math.atan2(bz - az, bx - ax), y0, y1, { tritt: true, ...ex })); };
    for (let z = T.z0; z > T.z1 + 0.01; z -= 4) teil(z, z - 4, T.h - 0.22, T.h, { hochpunkt: true });
    for (let i = 0; i < T.stufen - 1; i++) { const y = BORD + (T.h - BORD) * (i + 1) / T.stufen, o = (T.stufen - 1 - i) * T.tief; teil(T.z0 + o, T.z0 + o - T.tief, y - 0.3, y, {}); teil(T.z1 - o + T.tief, T.z1 - o, y - 0.3, y, {}); } }
  for (const [, dx, dz, a, w, d, h] of STATION_D) kaesten.push(schraegerKasten(dx, dz, w, d, -a, 0, BORD + h, { ding: true, deckung: h > 0.9 }));
  for (const [, id, lx, lz, a, w, d, h] of LADEN_D) { const l = lage(HAEUSER.find((q) => q.id === id)), m = l.welt(lx, lz); kaesten.push(schraegerKasten(m.x, m.z, w, d, -(l.a + a), 0, BORD + h, { ding: true, deckung: h > 0.9 })); }
  // cover, containers, steel wall for the first ricochet
  for (const [bx, bz, a] of SPERREN) kaesten.push(schraegerKasten(bx, bz, 3.2, 0.7, a, 0, 1.15, { deckung: true, art: 'beton' }));
  for (const [i, [cx, cz, a]] of CONTAINER_B.entries()) { const quer = Math.abs(Math.sin(a)) > 0.5, hx = quer ? 1.25 : 3, hz = quer ? 3 : 1.25; k(cx - hx, cx + hx, cz - hz, cz + hz, 0, 2.6, { container: true, art: 'stahl', stahl: true, engine9: i === 1 }); spiegel.push({ x: cx + (quer ? hx : 0), y: 1.3, z: cz + (quer ? 0 : hz), n: { x: quer ? 1 : 0, y: 0, z: quer ? 0 : 1 }, b: 6, h: 2.6 }); }
  for (const [bx, bz, w, d] of BEETE) k(bx - w / 2, bx + w / 2, bz - d / 2, bz + d / 2, 0, BORD + 1.05, { deckung: true, art: 'beton' });
  for (let i = 0; i < 4; i++) kaesten.push(schraegerKasten(BRUNNEN[0], BRUNNEN[1], BRUNNEN[2] * 2, BRUNNEN[2] * 0.83, i * Math.PI / 4, 0, BORD + 0.74, { deckung: true, art: 'beton' }));
  k(BRUNNEN[0] - 0.7, BRUNNEN[0] + 0.7, BRUNNEN[1] - 0.7, BRUNNEN[1] + 0.7, 0, 4, { art: 'beton' });
  k(ZEICHEN_B.uhr[0] - 0.3, ZEICHEN_B.uhr[0] + 0.3, ZEICHEN_B.uhr[1] - 0.3, ZEICHEN_B.uhr[1] + 0.3, 0, 4.5, { laterne: true });
  kaesten.push(schraegerKasten(WAGEN_B[0], WAGEN_B[1], 2, 1.1, -WAGEN_B[2], 0, BORD + 1.3, { deckung: true }));
  for (const [bx, bz, a] of AEGIS_B) kaesten.push(schraegerKasten(bx, bz, 3, 0.8, a, 0, BORD + 1.3, { deckung: true, art: 'stahl', stahl: true }));
  for (const A of ANOMALIEN) if (A.taxi) kaesten.push(schraegerKasten(A.x, A.z, 5.2, 2, -A.a, 0, 2.9, { deckung: true, art: 'stahl', stahl: true, anomalie: true })); else k(A.x - 0.8, A.x + 0.8, A.z - 0.8, A.z + 0.8, 0, 3.2, { ding: true, anomalie: true });
  for (const [typ, cx, cz, a] of AUTOS_B) if (SEDAN[typ]) kaesten.push(schraegerKasten(cx, cz, 5.2, 1.9, -a, 0, 1, { deckung: true, art: 'stahl', stahl: true }), schraegerKasten(cx - 0.33 * Math.cos(a), cz + 0.33 * Math.sin(a), 2.1, 1.5, -a, 1, 1.46, { art: 'stahl', stahl: true }));
  { const [rx, rz] = RISS_B.streifen; k(rx - 0.75, rx + 0.75, rz - 3, rz + 2.8, 0, 1.2, { ding: true }); kaesten.push(schraegerKasten(SZENEN_B.telefon[0], SZENEN_B.telefon[1], 1.05, 1.05, 0, 0, BORD + 2.7, { ding: true, deckung: true })); }
  for (const [bx, bz] of BAEUME) k(bx - 0.28, bx + 0.28, bz - 0.28, bz + 0.28, 0, 4, { baum: true });
  for (const [lx, lz] of [...LAMPEN, ...RISS_B.lampen, RISS_B.ampel]) k(lx - 0.14, lx + 0.14, lz - 0.14, lz + 0.14, 0, 4.6, { laterne: true });
  for (const [n, dx, dz, a] of DINGE_B) { const g = KIT[n]; if (g) kaesten.push(schraegerKasten(dx, dz, g[0], g[1], -a, 0, BORD + g[2], { ding: true, deckung: g[2] > 0.9 })); }
  { const { brush: [bx, bz, a], motorrad: [mx, mz, ma], laden: [lx, lz] } = VORPLATZ_B; kaesten.push(schraegerKasten(bx, bz, 4.3, 1.9, -a, 0, BORD + 1.35, { deckung: true, art: 'stahl', stahl: true }), schraegerKasten(bx, bz, 1.4, 1.6, -a, 1.4, BORD + 2.1, { art: 'stahl', stahl: true }), schraegerKasten(mx, mz, 2.2, 0.6, -ma, 0, BORD + 1.1, { ding: true, deckung: true })); k(lx - 0.95, lx, lz - 1.05, lz + 1.05, 0, BORD + 1.7, { ding: true, deckung: true }); }
  for (const [x, z, a] of RAD_P) kaesten.push(schraegerKasten(x, z, 1.75, 0.5, -a, 0, BORD + 0.9, { ding: true })); for (const [x, z, a, n] of ZEITUNG_P) kaesten.push(schraegerKasten(x, z, n * 0.56, 0.46, -a, 0, BORD + 1.15, { ding: true, deckung: true }));
  // scaffold: steps up at both ends
  const G = GERUEST, tr = 0.6;
  k(G.x0, G.x1, G.z0, G.z1, G.h - 0.25, G.h, { tritt: true, hochpunkt: true });
  for (let i = 0; i < G.stufen - 1; i++) { const y = BORD + (G.h - BORD) * (i + 1) / G.stufen, o = (G.stufen - 1 - i) * tr; for (const [a, b] of [[G.x0 - o, G.x0 - o + tr], [G.x1 + o - tr, G.x1 + o]]) k(a, b, G.z0 + 0.6, G.z1 - 0.6, y - 0.3, y, { tritt: true }); }
  haken.push({ x: 43, y: 7.4, z: 44.2, r: 9 }, { x: 37, y: 8.4, z: 58, r: 9 }, { x: 49, y: 8.4, z: 58, r: 9 });
  for (const [z, sd] of WARTUNG) { const o = anLinie(z), q = sd * (HB.halb + 1.4); haken.push({ x: o.x + o.nx * q, y: 4.95, z: o.z + o.nz * q, r: 9 }); }
  const mehr = [planOben, planUnten, planHof, planArena].map((f) => f({ k, kaesten, haken, spiegel, magnet }));   // each part of the level brings its own boxes and paths
  // edges; the field reaches further south only between the railway and the river (brooklynarena.js)
  const grenze = Object.assign({ ...B }, ...mehr.map((q) => q.grenze));
  if (KARTE.gross) { for (let i = kaesten.length; i--;) if (kaesten[i].rand) kaesten.splice(i, 1); Object.assign(grenze, GRENZE_S); for (const q of stadtplan().kaesten) kaesten.push(q); haken.push(...stadtplan().haken); } else {
    k(B.x0 - 1, B.x0, -60, -20, -2, 12, { rand: true }); k(B.x0, 17.95, B.z1, B.z1 + 1, -2, 12, { rand: true }); k(B.x1, B.x1 + 1, -60, grenze.z1 + 1, -2, 12, { rand: true }); k(-12, 12, B.z0 - 1, B.z0, -2, 12, { rand: true }); }

  const m = (x, z) => [biege(x, z), z], K = HAEUSER.find((h) => h.durch), kl = lage(K), kt = K.w * 0.44 + 0.85, kp = (z) => { const p = kl.welt(kt, z); return [p.x, p.z]; };
  const stadtnetz = KARTE.gross ? netzS() : { knoten: {}, kanten: [] };
  const netz = new Wegnetz({
    s: [0, 71], a: [0, 52], b: m(0, 34), b3: m(0, 27.6), k1: kp(4.5), k2: kp(-3), k3: kp(-11), k4: kp(-16.5), b2: m(0, 24), c: m(0, 14), c2: m(0, 5), d: m(0, -6), d6: m(0, -15), e: m(0, -24), x: [0, -40], n: [-0.6, -57], n2: [-0.6, -70],
    p0: [-9, 46], p1: [-26, 46], h1: [-33, 46], h2: [-33, 20], h3: [-34, 0], h4: [-30, -20], g: [-30, -26], w1: [-30, -40], w2: [-50, -40], w3: [-70, -40],
    t0: [-9, 54.9], t1: [-17.5, 54.6], t2: [-22, 51.4], t3: [-27, 51.4],
    o1: [18, -40], o2: [34, -44], o3: [52, -40], q1: [26, -1.4], q2: [35, -4.5], q3: [41, -6.6], q4: [53.6, -11.2], pl3: [48, 1.5], pl4: [34, 11.5], pl6: [35.4, 21.5], pl5: [28, 35], pl7: [46, 38], m1: [10, 36], m2: [21, 35], d1: [38.2, 47], d2: [43, 58], d3: [49.2, 48], d4: [27, 57], d5: [10, 60],
    u1: m(9.4, 23.4), u2: m(13.5, 23.4), u3: [24.4, 21], u4: [24.4, 10.4],
    // around posts, containers, stalls and the store room: the straight line would lead through them (tests/brooklyn.test.mjs)
    ka: [-8.1, 22.9], ap: [-6.4, 46], gw: [-33.8, -33.4], gx: [-33.8, -37.6], xa: [-20, -39.4], xb: [-27.6, -38.6], qa: [37, -7], qb: [39.4, -7.4], pa: [36.9, 13.9], pb: [36.6, 19.1], pc: [34.7, 25.3], pd: [29.2, 29.1], pe: [30, 31.5],
    uv: [12.4, 26.4], pf: [42.8, 4.7], pg: [36.8, 10.3], da: [44.8, 53.2], dc: [34.7, 43.2], ma: [23.2, 36], mb: [26.8, 36], ua: [21.2, 24.5], ub: [25.3, 14.6], ue: [25.4, 12.9], uc: [26, 12.1], ud: [24.85, 7.1], uf: [26.2, 6.8],
    ...Object.assign({}, ...mehr.map((q) => q.knoten)), ...stadtnetz.knoten,
  }, [...stadtnetz.kanten, ...mehr.flatMap((q) => q.kanten), 'b3-k1-ka-k2-k3-k4-h2', 's-a-b-b3-b2-c-c2-d-d6-e-x-n-n2', 'a-ap-p0-p1-h1-h2-h3-h4-g-gw-gx-w1', 'x-xa-xb-w1-w2-w3', 'a-t0-t1-t2-t3-h1', 'x-o1-o2-o3', 'c2-q1-q2-qa-qb-q3-q4-o3', 'q1-pl4-pa-pb-pl6-pc-pd-pe-pl5', 'q3-pl3-pf-pg-pl4', 'pl5-pl7-d3-da-d2-d1-dc-pl5', 'b-m1-m2-ma-mb-pl5', 'd2-d4-d5-a', 'pl5-d4', 'u1-uv', 'b2-u1-u2-ua-u3-ub-ue-uc-u4-ud-uf-q1'], 5);
  const inKasten = (p, r = 0.7) => loch.some(([x0, x1, z0, z1]) => p.x > x0 - r && p.x < x1 + r && p.z > z0 - r && p.z < z1 + r) || kaesten.some((b) => {
    if (b.tritt || b.rand || b.y0 > 2 || b.y1 < 0.3) return false;
    if (b.dreh === undefined) return p.x > b.x0 - r && p.x < b.x1 + r && p.z > b.z0 - r && p.z < b.z1 + r;
    const rx = p.x - b.cx, rz = p.z - b.cz; return Math.abs(rx * b.c + rz * b.s) < b.hw + r && Math.abs(-rx * b.s + rz * b.c) < b.hd + r;
  });
  const autos = AUTOS_B.map(([, ax, az, a]) => ({ x: ax, z: az, a }));
  const punkte = netz.punkte(5).filter((p) => p.x > (KARTE.gross ? grenze.x0 : B.x0) + 3 && p.x < (KARTE.gross ? grenze.x1 : B.x1) - 2 && p.z > (KARTE.gross ? grenze.z0 : B.z0) + 3 && p.z < grenze.z1 - 3 && !inKasten(p) && autos.every((a) => Math.hypot(a.x - p.x, a.z - p.z) > 3.4) && Math.hypot(p.x - 1.5, p.z - 68) > 12);
  // parts for the minimap (same words as lichtgrau.js)
  const teile = [{ art: 'boden', umriss: [{ x: B.x0, z: B.z0 }, { x: 57, z: B.z0 }, { x: 57, z: B.z1 }, { x: B.x0, z: B.z1 }] }, ...mehr.filter((q) => q.boden).map((q) => ({ art: 'boden', umriss: q.boden })), { art: 'strasse', punkte: [B.z1, 44, 34, 24, 14, 4, -6, -16, -29, B.z0].map((z) => ({ x: mitte(z), z })), breite: 12 }, { art: 'strasse', punkte: [QUERGASSE.a, QUERGASSE.b].map(([x, z]) => ({ x, z })), breite: 6.4 }, { art: 'strasse', punkte: [{ x: B.x0, z: -40 }, { x: 57, z: -40 }], breite: 12 }, ...mehr.flatMap((q) => q.teile || [])];
  if (KARTE.gross) { const R = (x0, x1, z0, z1) => [{ x: x0, z: z0 }, { x: x1, z: z0 }, { x: x1, z: z1 }, { x: x0, z: z1 }]; teile.unshift(...LAND.map((q) => ({ art: 'boden', umriss: R(...q) })), { art: 'park', umriss: R(...STREIFEN.park) }, { art: 'boden', umriss: UFER_LINIE.map(([x, z]) => ({ x, z })) }, { art: 'park', umriss: UFER_LINIE.map(([x, z]) => ({ x: Math.max(57.4, x - 5), z })) }, ...STRASSEN.filter((q) => q[1] || q[0] === 'z').map(([ax, p, h, v, b]) => ({ art: 'strasse', breite: h * 2, punkte: ax === 'x' ? [{ x: p, z: v }, { x: p, z: b }] : [{ x: v, z: p }, { x: b, z: p }] })), { art: 'strasse', breite: 12, punkte: [{ x: 0, z: -420 }, { x: 0, z: -70 }] }, { art: 'strasse', breite: 12, punkte: [{ x: 0, z: 70 }, { x: 0, z: 380 }] }); }
  const ziele = { station: { x: 33, z: 20 }, bodega: { x: -17.5, z: 54.6 }, kurve: { x: mitte(-24), z: -24 }, platz: { x: 34, z: 12 }, gasse: { x: 45, z: -4.5 }, cafe: { x: kp(-7)[0], z: kp(-7)[1] }, unterbahn: { x: 13.5 + mitte(24), z: 24 }, depot: { x: 43, z: 58 }, gleise: { x: 0, z: -68 }, hof: { x: -33, z: 20 }, ...Object.assign({}, ...mehr.map((q) => q.ziele)) };
  if (KARTE.gross) teile.push(...DIAGONALEN.map(([, h, L]) => ({ art: 'strasse', breite: h * 2, punkte: L.map(([x, z]) => ({ x, z })) })));
  _p = { gelaende: KARTE.gross ? hoeheBei : null, teile, kaesten, netz, punkte, inKasten, grenze, start: { x: 1.5, z: 68, blick: { x: -0.5, z: 0 } }, stuetzen, linie, haken, spiegel, magnet, ziele, innen: mehr.flatMap((q) => q.innen || []), gruben };
  return _p;
}
