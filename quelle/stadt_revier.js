// The 9th Precinct (Justin, 31 Dec): a small, old police station at Fulton Avenue / Water Street that AEGIS takes over after
// the fracture. Two floors, a yard with a garage wing, a roof one can walk on. Data and collision, world coordinates; the
// picture is stadt_revier_bild.js. Every solid is said once: a box [x0, x1, y0, y1, z0, z1, colour, surface, extra];
// colour null: only collision; extra null: only picture.
// The wanted system (next step) starts its backup from the places in REVIER: garage doors, roll gate, drone pads, mast.
import { S } from './brooklynform.js';
import { wagenKaesten } from './fahrzeugkasten.js';

export const EG = 0.14, OG = 3.9, DACH = 7.4;
export const HAUS = { x0: 11, x1: 33, z0: -67, z1: -51 };
export const HOF = { x0: 11, x1: 45, z0: -81, z1: -67 };
export const WAGEN = [[22, -78.2, 0], [22, -72.6, 0]];   // the two places in the yard [x, z, turn]
export const REVIER = {
  aegis: false,
  tueren: { haupt: [20.6, 23.4, -51], hof: [29.6, 31.6, -67] },
  garagentore: [{ x: 45, z0: -80, z1: -76, h: 3.2 }, { x: 45, z0: -73.5, z1: -69.5, h: 3.2 }],   // face west into the yard
  rolltor: { x: 11, z0: -77, z1: -72, h: 3 },                    // to Fulton Avenue, shut
  ausfahrt: { x0: 33, x1: 41, z: -52 },                          // to Water Street, rolled up
  plattformen: [{ x: 19, z: -53.1 }, { x: 25.5, z: -53.1 }],   // drone charging pads at the front of the roof (3.6 x 2.6 m)
  carrier: [{ x: 16, z: -59.6 }, { x: 24.8, z: -59.6 }],       // AEGIS parks its carriers here, noses to the street
  ladeplaetze: [27.6, 30, 32.4, 34.8, 37.2].map((x) => ({ x, z: -79.8 })),   // robot charging stations on the north wall
  mast: { x: 30.6, z: -53.4, h: 7.5 },
};

// Who lives in the house, and what they do there. Before the fracture officers and two citizens, after it AEGIS robots.
// s: AEGIS · art: officer, citizen, trooper, warden · y: floor · fest: stands there for good and is solid
// halte: walked round in a loop [x, z, seconds there, which way they look there (0 = south, +z), what they do]
//   'tippt' types, 'zeigt' points, 'weg' is out of the house (hidden); without halte: stands at x, z
// alarm: { ab: level, halte } – from that alarm level on they walk this once and stay; below it they walk back
const N = Math.PI, W = -Math.PI / 2, O = Math.PI / 2;
const posten = (s, art, y, x, z, a, tat, dazu) => ({ s, art, y, halte: [[x, z, 60, a, tat]], ...dazu });
export const GAENGE = [
  posten(false, 'officer', EG, 15.8, -57.6, 0, 'tippt'),                                              // the desk
  { s: false, art: 'officer', y: EG, halte: [[25.2, -54.5, 6, -0.9], [21, -54.2, 3, N], [21.4, -58.8, 5, W], [24.9, -58.8, 0, 0], [24.9, -61.6, 7, W], [24.9, -58.8, 0, 0]] },
  { s: false, art: 'officer', y: EG, halte: [[27, -73, 5, W], [27, -69, 0, 0], [17, -69, 4, N], [17, -75.4, 6, O], [17, -69, 0, 0], [27, -69, 0, 0]] },   // the yard
  posten(false, 'officer', OG, 20.4, -54.2, N, 'tippt'),                                              // at a desk upstairs
  { s: false, art: 'officer', y: OG, halte: [[22.4, -54.2, 4, N, 'tippt'], [22.4, -59.5, 0, 0], [17.9, -62.6, 9, W, 'zeigt'], [22.4, -59.5, 0, 0]] },   // desk and map table
  { s: false, art: 'officer', y: OG, halte: [[15.6, -55.8, 10, 0], [17, -54.7, 0, 0], [20, -54.3, 3, O], [17, -54.7, 0, 0]] },   // the chief
  { s: false, art: 'citizen', y: EG, halte: [[30, -48.4, 22, W, 'weg'], [22, -48.6, 0, 0], [22, -53, 0, 0], [18, -54.9, 11, N, 'zeigt'], [22, -53, 0, 0], [22, -48.6, 0, 0]] },
  { s: false, art: 'citizen', y: EG, halte: [[29.6, -52.8, 14, N], [31, -53.2, 9, W]] },                 // waiting
  posten(true, 'trooper', EG, 19.6, -50.1, 0, undefined, { fest: true }),
  posten(true, 'trooper', EG, 24.4, -50.1, 0, undefined, { fest: true }),
  { s: true, art: 'warden', y: EG, halte: [[22, -55.5, 7, 0], [25.2, -55, 2, O], [24.9, -61.6, 5, W], [25.2, -55, 0, 0]] },
  { s: true, art: 'trooper', y: EG, halte: [[27, -73, 5, W], [27, -69, 0, 0], [17, -69, 4, N], [17, -75.4, 6, O], [17, -69, 0, 0], [27, -69, 0, 0]] },
  posten(true, 'warden', OG, 17.9, -62.6, W, 'zeigt'),                                                // at the map table
  { s: true, art: 'trooper', y: OG, halte: [[20, -59.5, 4, N], [24.5, -59.5, 3, O], [22.4, -54.2, 5, N, 'tippt']] },
  { s: true, art: 'trooper', y: DACH, halte: [[29.2, -55, 6, 0], [29.2, -65, 6, N]] },
  // the charging stations: wanted badly enough, they step out and form up at the way out to Water Street
  ...REVIER.ladeplaetze.map((p, i) => ({ s: true, art: i % 2 ? 'warden' : 'trooper', y: EG, halte: [[p.x, p.z, 60, 0]],
    alarm: { ab: i < 2 ? 2 : 3, halte: [[p.x, p.z], [p.x, -76], [36.5 + (i % 2), -69], [36 + (i % 3) * 1.6, -55.5 - (i / 3 | 0) * 2.4, 0, 0]] } })),
];

const Z = (x0, x1, y0, y1, z0, z1, c, st, extra = null) => [x0, x1, y0, y1, z0, z1, c, st, extra];
const MAUER = { art: 'ziegel' }, BETON = { art: 'beton' }, STAHL = { art: 'stahl', stahl: true }, HOLZ = { art: 'holz' }, TRITT = { art: 'beton', tritt: true }, DECKUNG = { art: 'holz', deckung: true };
const ZIEGEL = '#8f3f34', SOCKEL = '#d8c6a8', SIMS = '#efe0c2', PUTZ = '#c9c2ae', BLAU = '#27456e', EISEN = '#2a2e36', HOLZF = '#8a5a34', BODEN = '#a89b8c';

// a wall along x (a = 'x') or z, at `v` with thickness t from u0 to u1, from y0 to y1; holes: [[a, b, top]] stay open
function wand(L, a, u0, u1, v0, v1, y0, y1, c, st, e, holes = []) {
  const q = (p, r, ya, yb) => { if (r - p > 0.01) L.push(a === 'x' ? Z(p, r, ya, yb, v0, v1, c, st, e) : Z(v0, v1, ya, yb, p, r, c, st, e)); };
  let u = u0;
  for (const [p, r, top] of holes) { q(u, p, y0, y1); q(p, r, y0 + top, y1); u = r; }
  q(u, u1, y0, y1);
}
// stairs: n steps along axis a from u0 (bottom) to u1 (top), side v0..v1, from height y0 to y1, solid underneath
function treppe(L, a, u0, u1, v0, v1, y0, y1) {
  const n = Math.ceil((y1 - y0) / 0.27), l = (u1 - u0) / n, h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) { const p = u0 + i * l, r = p + l, top = y0 + (i + 1) * h; L.push(a === 'x' ? Z(Math.min(p, r), Math.max(p, r), y0, top, v0, v1, '#b0a596', S.stein, TRITT) : Z(v0, v1, y0, top, Math.min(p, r), Math.max(p, r), '#b0a596', S.stein, TRITT)); }
}
// a floor slab over the whole house with one hole [x0, x1, z0, z1]
function decke(L, x0, x1, z0, z1, y0, y1, [a, b, c, d], col, st, e) {
  for (const [p, q, r, s] of [[x0, x1, z0, c], [x0, x1, d, z1], [x0, a, c, d], [b, x1, c, d]]) if (q - p > 0.01 && s - r > 0.01) L.push(Z(p, q, y0, y1, r, s, col, st, e));
}

function haus() {
  const L = [], { x0, x1, z0, z1 } = HAUS, T = 0.4;
  L.push(Z(x0, x1, -0.5, EG, z0, z1, BODEN, S.stein, TRITT));
  // outer walls: the stone ground floor, brick above, a parapet round the roof
  for (const [y0, y1, c, st, h] of [[EG, OG, SOCKEL, S.stein, true], [OG, DACH, ZIEGEL, S.ziegel, false]]) {
    wand(L, 'x', x0, x1, z1 - T, z1, y0, y1, c, st, MAUER, h ? [[20.6, 23.4, 2.9]] : []);
    wand(L, 'x', x0, x1, z0, z0 + T, y0, y1, c, st, MAUER, h ? [[29.6, 31.6, 2.7]] : []);
    wand(L, 'z', z0 + T, z1 - T, x0, x0 + T, y0, y1, c, st, MAUER);
    wand(L, 'z', z0 + T, z1 - T, x1 - T, x1, y0, y1, c, st, MAUER);
  }
  for (const [p, q, r, s] of [[x0, x1, z1 - 0.3, z1], [x0, x1, z0, z0 + 0.3], [x0, x0 + 0.3, z0 + 0.3, z1 - 0.3], [x1 - 0.3, x1, z0 + 0.3, z1 - 0.3]]) L.push(Z(p, q, DACH, DACH + 1, r, s, ZIEGEL, S.ziegel, MAUER), Z(p - 0.08, q + 0.08, DACH + 1, DACH + 1.16, r - 0.08, s + 0.08, SIMS, S.stein, BETON));
  const i = { x0: x0 + T, x1: x1 - T, z0: z0 + T, z1: z1 - T };
  // floors with the stair holes, stairs: ground → upper along the back wall (going east), upper → roof along the east wall (going south)
  decke(L, i.x0, i.x1, i.z0, i.z1, OG - 0.25, OG, [23, 28.6, -66.6, -65], '#8a7a6a', S.holz, TRITT);
  decke(L, i.x0, i.x1, i.z0, i.z1, DACH - 0.25, DACH, [30.8, 32.6, -63.5, -57.9], '#5e5a66', S.dach, TRITT);
  treppe(L, 'x', 23, 28.6, -66.6, -65, EG, OG);
  treppe(L, 'z', -63.5, -57.9, 30.8, 32.6, OG, DACH);
  // rails round the upper hole
  L.push(Z(23, 28.6, OG, OG + 1, -65, -64.9, EISEN, S.metall, STAHL), Z(22.9, 23, OG, OG + 1, -66.6, -64.9, EISEN, S.metall, STAHL));
  // the hut over the roof stair, its door looks south
  L.push(Z(30.6, 30.8, DACH, DACH + 2.6, -63.7, -57.9, ZIEGEL, S.ziegel, MAUER), Z(30.8, 32.6, DACH, DACH + 2.6, -63.7, -63.5, ZIEGEL, S.ziegel, MAUER), Z(30.4, 33, DACH + 2.6, DACH + 2.8, -63.9, -57.6, '#6d6874', S.dach, MAUER));

  // ground floor: lobby in front; behind the wall two cells, the interrogation room and the way to the yard
  wand(L, 'x', i.x0, i.x1, -60.2, -60, EG, OG - 0.25, PUTZ, S.putz, MAUER, [[23.9, 25.9, 2.7]]);
  // cells: walls between, bars to the front, the western door is shut, the other stands open
  wand(L, 'z', i.z0, -63, 14.15, 14.3, EG, OG - 0.25, PUTZ, S.putz, MAUER);
  wand(L, 'z', i.z0, -63, 17.1, 17.25, EG, OG - 0.25, PUTZ, S.putz, MAUER);
  for (let x = 11.55; x < 17.1; x += 0.22) if (!(x > 14.9 && x < 16.3)) L.push(Z(x, x + 0.05, EG, 2.7, -63.05, -63, EISEN, S.metall));
  for (const [a, b] of [[11.4, 14.9], [16.3, 17.1]]) L.push(Z(a, b, 2.7, 2.82, -63.08, -62.97, EISEN, S.metall), Z(a, b, EG, 2.7, -63.05, -63, null, 0, { art: 'stahl', stahl: true, gitter: true }));   // the last one only stops bodies
  for (const x of [11.6, 14.5]) L.push(Z(x, x + 1.9, EG, 0.65, -66.5, -65.8, '#6a7482', S.metall, DECKUNG));
  // interrogation room: its door to the south, a table and two chairs
  wand(L, 'z', i.z0, -62.6, 21.7, 21.85, EG, OG - 0.25, PUTZ, S.putz, MAUER);
  wand(L, 'x', 17.25, 21.7, -62.75, -62.6, EG, OG - 0.25, PUTZ, S.putz, MAUER, [[18.9, 20.5, 2.6]]);
  L.push(Z(18.6, 20.4, 0.85, 0.95, -65.3, -64.4, '#8d929c', S.metall, DECKUNG), Z(19.35, 19.65, EG, 0.85, -65, -64.7, EISEN, S.metall));
  for (const z of [-66, -63.9]) L.push(Z(19.25, 19.75, EG, 0.62, z, z + 0.45, BLAU, S.stoff, HOLZ));
  // reception: the desk with its safety glass, benches to wait on
  L.push(Z(13, 19.6, EG, 1.25, -56.8, -56, HOLZF, S.holz, DECKUNG), Z(12.9, 19.7, 1.25, 1.33, -56.9, -55.85, SIMS, S.stein, BETON));
  for (const x of [13, 15.15, 17.35, 19.52]) L.push(Z(x, x + 0.08, 1.33, 2.5, -56.45, -56.37, EISEN, S.metall));
  L.push(Z(13, 19.6, 2.5, 2.58, -56.46, -56.36, EISEN, S.metall), Z(13, 19.6, 1.33, 2.5, -56.45, -56.37, null, 0, { art: 'glas', gitter: true }));   // the pane itself: stadt_revier_bild.js
  for (const [a, b] of [[25.4, 28.2], [28.8, 31.6]]) L.push(Z(a, b, EG, 0.62, -52.1, -51.5, BLAU, S.holz, DECKUNG), Z(a, b, 0.62, 1.15, -51.55, -51.4, BLAU, S.holz));

  // upper floor: chief (south-west), the desks, the operations room (north-west), servers (south-east)
  wand(L, 'x', i.x0, 18, -57.2, -57, OG, DACH - 0.25, PUTZ, S.putz, MAUER);
  wand(L, 'z', -57, i.z1, 18, 18.2, OG, DACH - 0.25, PUTZ, S.putz, MAUER, [[-55.6, -53.8, 2.7]]);
  wand(L, 'z', -56.8, i.z1, 26.5, 26.7, OG, DACH - 0.25, PUTZ, S.putz, MAUER);
  wand(L, 'x', 26.7, i.x1, -57, -56.8, OG, DACH - 0.25, PUTZ, S.putz, MAUER, [[27.5, 29.3, 2.7]]);
  L.push(Z(12.4, 15, OG + 0.72, OG + 0.8, -54.6, -53.4, HOLZF, S.holz, DECKUNG), Z(12.6, 14.8, OG, OG + 0.72, -54.4, -53.6, '#6a4228', S.holz, DECKUNG));   // chief's desk
  for (const [x, z] of [[19.4, -55.6], [23.2, -55.6], [19.4, -53], [23.2, -53]]) L.push(Z(x, x + 2.1, OG + 0.72, OG + 0.8, z, z + 0.9, HOLZF, S.holz, DECKUNG), Z(x + 0.1, x + 0.2, OG, OG + 0.72, z + 0.1, z + 0.8, EISEN, S.metall), Z(x + 1.9, x + 2, OG, OG + 0.72, z + 0.1, z + 0.8, EISEN, S.metall));
  L.push(Z(13.4, 17.4, OG, OG + 0.9, -64, -62, '#2f4a5c', S.metall, { art: 'stahl', deckung: true }));                       // the map table
  for (let x = 27; x < 30.4; x += 1.1) L.push(Z(x, x + 0.8, OG, OG + 2.3, -52.6, -51.4, '#20242e', S.metall, STAHL));       // server racks

  // roof: drone pads, the radio mast's foot, search lights
  for (const P of REVIER.plattformen) L.push(Z(P.x - 1.8, P.x + 1.8, DACH, DACH + 0.22, P.z - 1.3, P.z + 1.3, '#4a4f5c', S.metall, { art: 'stahl', stahl: true, tritt: true }));
  L.push(Z(30, 31.2, DACH, DACH + 0.8, -54, -52.8, '#6d6874', S.beton, BETON));
  return L;
}

function hof() {
  const L = [], H = HOF, mauer = (x0, x1, z0, z1, h = 3.2) => L.push(Z(x0, x1, -0.3, h, z0, z1, ZIEGEL, S.ziegel, MAUER), Z(x0 - 0.06, x1 + 0.06, h, h + 0.14, z0 - 0.06, z1 + 0.06, SIMS, S.stein, BETON));
  // the ground of the yard and of the way out to Water Street
  L.push(Z(H.x0, H.x1, -0.5, EG, H.z0, H.z1, '#77737c', S.beton, TRITT), Z(33, 41, -0.5, EG, -67, -51, '#77737c', S.beton, TRITT));
  const R = REVIER.rolltor;
  mauer(H.x0, H.x0 + 0.35, H.z0, R.z0); mauer(H.x0, H.x0 + 0.35, R.z1, HAUS.z0);
  L.push(Z(H.x0 + 0.08, H.x0 + 0.26, EG, R.h, R.z0, R.z1, '#7d8791', S.metall, STAHL));                                 // the electric roll gate
  for (let y = 0.45; y < R.h; y += 0.32) L.push(Z(H.x0 + 0.06, H.x0 + 0.28, y, y + 0.05, R.z0, R.z1, '#5d6670', S.metall));
  mauer(H.x0 + 0.35, H.x1, H.z0, H.z0 + 0.35);
  mauer(41, H.x1, -67, -65);
  // the gate frame over the way out, rolled up under its drum
  for (const x of [33, 40.6]) L.push(Z(x, x + 0.4, EG, 3.6, -52.4, -51.6, SOCKEL, S.stein, MAUER));
  L.push(Z(33, 41, 3.6, 4.15, -52.35, -51.65, BLAU, S.metall, STAHL), Z(33.4, 40.6, 3.3, 3.6, -52.15, -51.85, '#7d8791', S.metall));
  // the garage wing: two doors to the yard
  const gx0 = 45, gx1 = 55, gz0 = -81, gz1 = -67, [a, b] = REVIER.garagentore;
  wand(L, 'z', gz0, gz1, gx0, gx0 + 0.35, EG, 4.2, ZIEGEL, S.ziegel, MAUER, [[a.z0, a.z1, a.h - EG], [b.z0, b.z1, b.h - EG]]);
  wand(L, 'z', gz0, gz1, gx1 - 0.35, gx1, -0.3, 4.2, ZIEGEL, S.ziegel, MAUER);
  wand(L, 'x', gx0 + 0.35, gx1 - 0.35, gz0, gz0 + 0.35, -0.3, 4.2, ZIEGEL, S.ziegel, MAUER);
  wand(L, 'x', gx0 + 0.35, gx1 - 0.35, gz1 - 0.35, gz1, -0.3, 4.2, ZIEGEL, S.ziegel, MAUER);
  L.push(Z(gx0 - 0.1, gx1 + 0.1, 4.2, 4.45, gz0 - 0.1, gz1 + 0.1, '#6d6874', S.dach, MAUER), Z(gx0, gx1, -0.5, EG, gz0, gz1, '#6a6670', S.beton, TRITT));
  for (const T of REVIER.garagentore) {
    L.push(Z(T.x + 0.1, T.x + 0.25, EG, T.h, T.z0, T.z1, '#9aa3ad', S.metall, STAHL));
    for (let y = 0.5; y < T.h; y += 0.38) L.push(Z(T.x + 0.08, T.x + 0.1, y, y + 0.05, T.z0, T.z1, '#6f7882', S.metall));
    L.push(Z(T.x - 0.05, T.x, T.h, T.h + 0.22, T.z0 - 0.2, T.z1 + 0.2, SIMS, S.stein));
  }
  // charging stations for the robots: a floor plate and the column behind it (dressing: stadt_revier_bild.js)
  for (const { x } of REVIER.ladeplaetze) L.push(Z(x - 0.65, x + 0.65, EG, EG + 0.12, -80.65, -79.2, '#3a404c', S.metall, TRITT), Z(x - 0.5, x + 0.5, EG, 2.5, -80.65, -80.3, '#4a5262', S.metall, STAHL));
  L.push(Z(39, 43.4, 0.85, 0.97, -80.65, -79.8, HOLZF, S.holz, DECKUNG), Z(39.1, 39.25, EG, 0.85, -80.55, -79.9, EISEN, S.metall), Z(43.1, 43.25, EG, 0.85, -80.55, -79.9, EISEN, S.metall), Z(39, 43.4, 1.3, 2.4, -80.65, -80.6, '#3a5a4a', S.holz));
  for (let i = 0; i < 6; i++) L.push(Z(39.3 + i * 0.7, 39.42 + i * 0.7, 1.5, 2.2 - (i % 3) * 0.14, -80.6, -80.55, '#c8ced6', S.metall));
  L.push(Z(43.6, 44.6, EG, 1.2, -68.4, -67.4, '#c4522c', S.lack, DECKUNG));
  return L;
}

export const BAU_HAUS = haus(), BAU_HOF = hof();

// vehicles and figures differ between the two states: both sets of boxes exist, the unused one is sunk below the ground
const WECHSEL = [[], []];
export function setzeAegis(an) {
  REVIER.aegis = an = !!an;
  WECHSEL.forEach((L, i) => { for (const [b, y0, y1] of L) { const da = i === (an ? 1 : 0); b.y0 = da ? y0 : y0 - 60; b.y1 = da ? y1 : y1 - 60; } });
}
export function planRevier(k, haken) {
  for (const [x0, x1, y0, y1, z0, z1, , , e] of [...BAU_HAUS, ...BAU_HOF]) if (e) k(x0, x1, z0, z1, y0, y1, { ...e });
  WECHSEL.forEach((L, i) => {
    L.length = 0;
    const dazu = (x0, x1, z0, z1, y0, y1, e) => L.push([k(x0, x1, z0, z1, y0, y1, e), y0, y1]);
    for (const [x, z, a] of WAGEN) for (const b of wagenKaesten(i ? 'aegis' : 'polizei', x, z, a, EG, { deckung: true, art: 'stahl', stahl: true })) dazu(b.x0, b.x1, b.z0, b.z1, b.y0, b.y1, { deckung: true, art: 'stahl', stahl: true });
    if (i) for (const C of REVIER.carrier) dazu(C.x - 0.95, C.x + 0.95, C.z - 4.4, C.z + 4.4, DACH, DACH + 3, { art: 'stahl', stahl: true });
    for (const { s, y, fest, halte: [[x, z]] } of GAENGE) if (fest && s === !!i) dazu(x - 0.3, x + 0.3, z - 0.3, z + 0.3, y, y + 1.8, { ding: true });
  });
  setzeAegis(REVIER.aegis);
  haken?.push({ x: 22, y: DACH + 1.4, z: -50.6, r: 9 }, { x: 10.6, y: DACH + 1.4, z: -59, r: 9 }, { x: 33.4, y: DACH + 1.4, z: -59, r: 9 });
}
