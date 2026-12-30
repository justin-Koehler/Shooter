// Brooklyn, plain data of three parts: the basketball lot with its back alley, Blue Note Records from inside, and what lies
// in the streets instead of concrete barriers. Pictures: brooklynhofbild.js, brooklynplatten.js, brooklynhindernis.js.
import { schraegerKasten } from './kollision.js';
import { BORD, HAEUSER, lage, cafe, mitte } from './brooklynplan.js';

// --- vacant lot between n3 and n1, open to the back into an alley that runs west behind n3 and comes out beside n4
export const LOT = { x0: -41, x1: -27, z0: -72.7, z1: -51, hinten: -65, ost: -25, west: -63, gasse: -58 };   // west..gasse: the gap between n4 and n3
export const ZAUN = { h: 3.1, front: -51.7, teile: [[-41, -36.1], [-33.1, -29.5], [-27.9, -27]], seite: [[-65, -68.1], [-70.3, -72.7]] };   // wire fence: along the street, and across the way into the alley
export const KORB = { x: -34.9, z: -70.9, brett: -70.0, ring: -69.55, y: 3.19 };   // y: height of the ring (3.05 m over the pavement)
export const TRIBUENE = { x0: -28.95, x1: -27, z0: -63.6, z1: -55.6, stufen: 3, h: 0.4 };
export const MASTEN = [[-27.5, -53.8, -1], [-40.5, -64.2, 1], [-27.5, -65.6, -1]];   // floodlights [x, z, side they lean to]
export const BALL = [-32.6, -59.6];
export const TONNEN = [[-46.2, -66.1, 0], [-55.4, -66.1, 0.05]];   // dumpsters against the back of n3
export const HINTEN = [['kisten', -50.6, -71.6, 1.5, 1.3, 1.3], ['paletten', -43.2, -71.7, 1.4, 1.2, 0.9], ['kisten', -26.1, -70.6, 1.3, 1.5, 1.3], ['kuehl', -61.9, -66.6, 1.3, 0.9, 1.9]];   // [kind, x, z, width, depth, height]
export const STAHLTOR = [-60.5, 4.2, 4.3];                 // steel gate in the end wall: middle, width, height

// --- Blue Note Records, in the space of its front (x along the street, z to the back is negative). The neighbours stand
// at an angle, so the room gets narrower towards the yard: left and right wall are lines
export const links = (z) => (z > -3.2 ? 0.45 : 0.9 + (-3.2 - z) * 0.2404), rechts = (z) => 15.45 - Math.max(0, -1.1 - z) * 0.336;
export const LADEN_P = {
  hinten: [5.3, 7.0], buehne: [0.45, 3.5, -4.7, -1.15, 0.34],
  faecher: [[4.5, 5.9, -4.5, -1.9], [3.6, 5.0, -10.4, -7.2], [9.9, 11.3, -4.7, -2.1]],    // record bins, 1 m high
  theke: [8.7, 10.8, -7.1, -6.3], regal: [10.9, 13.25, -7.1, -6.75],                       // behind counter and shelf runs the way to the gap
  sessel: [[13.5, -1.75, -0.5], [13.1, -4.3, -2.3]], schrank: [13.3, 15.4, -0.85, -0.4],
  studio: { x: 8.3, z: -8.6, tuer: [-12.95, -11.4], spalt: [11.2, 12.75] },
  pult: [8.75, 10.6, -9.75, -8.95], band: [10.1, 11.35, -13.45, -12.75],
};
export const AUSLAGE = [[0.9, 6.3], [9.5, 12.8]];        // window boards, 0.75 m high
export const platten = (h) => ({ tuer: [h.w * 0.44, h.w * 0.44 + 1.7], hinten: LADEN_P.hinten, theke: LADEN_P.theke, tische: [] });

// --- instead of concrete barriers. Local space: x along the thing, z across; body: [x0, x1, z0, z1, y0, y1]
const S_ = { deckung: true, art: 'stahl', stahl: true }, D_ = { deckung: true, ding: true };
export const FORMEN = {
  platte: { teile: [[-1.7, 1.7, 0.45, 1.1, 0, 0.3], [-1.7, 1.7, -0.15, 0.45, 0, 0.65], [-1.7, 1.7, -0.95, -0.15, 0, 1.12]], extra: { deckung: true, art: 'beton' } },
  geruest: { teile: [[-1.9, -0.7, -0.55, 0.55, 0, 0.5], [-0.7, 1.7, -0.6, 0.6, 0, 1.15]], extra: D_ },
  baum: { teile: [[-2.35, -1.65, -0.95, 0.95, 0, 1.6], [-1.65, 0.7, -0.36, 0.36, 0, 1.0], [0.7, 2.3, -0.85, 0.85, 0, 1.3]], extra: D_ },
  van: { teile: [[-2.35, 1.5, -1.0, 1.0, 0, 1.9], [1.5, 2.35, -1.0, 0.35, 0, 1.85]], extra: S_ },
  drohne: { teile: [[-0.95, 0.95, -0.7, 0.7, 0, 1.2], [-1.85, -0.95, -0.55, 0.55, 0, 0.8], [0.95, 1.85, -0.55, 0.55, 0, 0.5]], extra: S_ },
  sand: { teile: [[-1.6, 1.6, -0.38, 0.38, 0, 1.12]], extra: { ding: true, deckung: true, prall: false } },
  stand: { teile: [[-1.55, 1.55, -0.45, 0.45, 0, 1.12], [-1.7, 1.7, -0.6, 0.75, 2.42, 2.55]], extra: D_ },
};
const quer = (z) => Math.atan((mitte(z + 0.05) - mitte(z - 0.05)) / 0.1);
export const hindernisse = () => [   // [kind, x, z, turn, ground]
  ['platte', -3.4 + mitte(22), 22, 0.14, 0], ['geruest', 3.5 + mitte(22), 22, -0.12, 0], ['baum', -3.4 + mitte(-10), -10, quer(-10) - 0.1, 0],
  ['van', 3.7 + mitte(-13), -13, quer(-13) + Math.PI / 2 - 0.16, 0], ['drohne', -20.5, -37.2, 0.5, 0], ['sand', 35.5, 8, -0.6, BORD], ['stand', 50, 12.8, -1.2, BORD], ['sand', -9, -55.5, 0.1, BORD],
];

export function planHof({ k, kaesten, haken, spiegel, magnet }) {
  const L = LOT, dreh = (x, z, w, d, a, y0, y1, ex) => kaesten.push(schraegerKasten(x, z, w, d, -a, y0, y1, ex)), ziegel = { haus: true, art: 'ziegel' }, stahl = { art: 'stahl', stahl: true };
  // lot and alley lie as high as the pavement; walls round them. gitter on a solid body only means: no painted contact shadow
  k(L.west, L.ost, L.z0, L.z1, -1, BORD, { tritt: true });
  k(L.west - 0.5, L.ost, L.z0 - 1, L.z0, 0, 9, { ...ziegel, gitter: true }); k(L.west - 0.5, L.west, L.z0, L.hinten, 0, 5, { ...ziegel, gitter: true });
  const draht = { gitter: true, stoff: 'glas', zaun: true };   // glass: a hot shot goes through; robots do not see through it
  for (const [a, b] of ZAUN.teile) k(a, b, ZAUN.front - 0.05, ZAUN.front + 0.05, 0, BORD + ZAUN.h, draht);
  for (const [a, b] of ZAUN.seite) k(L.x0 - 0.05, L.x0 + 0.05, b, a, 0, BORD + ZAUN.h, draht);
  const T = TRIBUENE, t = (T.x1 - T.x0) / T.stufen; for (let i = 0; i < T.stufen; i++) k(T.x0 + i * t, T.x1, T.z0, T.z1, 0, BORD + (i + 1) * T.h, { ding: true, deckung: i === 2, gitter: i > 0 });
  k(KORB.x - 0.14, KORB.x + 0.14, KORB.z - 0.14, KORB.z + 0.14, 0, KORB.y + 0.6, { laterne: true, ...stahl }); k(KORB.x - 0.92, KORB.x + 0.92, KORB.brett - 0.05, KORB.brett + 0.05, KORB.y - 0.15, KORB.y + 0.95, { art: 'stahl', stahl: true });
  for (const [x, z, s] of MASTEN) { k(x - 0.12, x + 0.12, z - 0.12, z + 0.12, 0, 7, { laterne: true, ...stahl }); haken.push({ x: x + s * 0.7, y: 6.2, z, r: 9 }); }
  k(BALL[0] - 0.14, BALL[0] + 0.14, BALL[1] - 0.14, BALL[1] + 0.14, 0, BORD + 0.25, { tritt: true });
  for (const [x, z, a] of TONNEN) { dreh(x, z, 2.3, 1.3, a, 0, BORD + 1.35, { deckung: true, ...stahl }); spiegel.push({ x, y: BORD + 0.7, z: z - 0.65, n: { x: 0, y: 0, z: -1 }, b: 2.3, h: 1.3 }); }
  for (const [, x, z, w, d, h] of HINTEN) k(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 0, BORD + h, D_);
  { const [x, b, h] = STAHLTOR, n = { x: 0, y: 0, z: 1 }; k(x - b / 2, x + b / 2, L.z0, L.z0 + 0.1, 0, BORD + h, stahl); magnet.push({ x, y: BORD + h / 2, z: L.z0 + 0.1, n, b, h }); spiegel.push({ x, y: BORD + h / 2, z: L.z0 + 0.1, n, b, h }); }

  // Blue Note Records: walls and doors come with the house (cafe() in brooklynplan.js), here what stands inside
  const h = HAEUSER.find((q) => q.id === 'musik'), l = lage(h), P = LADEN_P, U = P.studio, C = cafe(h), wand = { ...ziegel, gitter: true };
  const m = ([x0, x1, z0, z1], y1, ex = { ding: true, deckung: true }, y0 = 0) => { const q = l.welt((x0 + x1) / 2, (z0 + z1) / 2); dreh(q.x, q.z, x1 - x0, z1 - z0, h.a, y0, y1, ex); };
  m(P.buehne.slice(0, 4), BORD + P.buehne[4], { tritt: true }); for (const f of P.faecher) m(f, BORD + 1); m(P.regal, BORD + 2.5); m(P.schrank, BORD + 2.6, { ding: true, deckung: true, gitter: true }); for (const [a, b] of AUSLAGE) m([a, b, -0.88, -0.4], 0.76, { ding: true, gitter: true });
  for (const [x, z] of P.sessel) m([x - 0.48, x + 0.48, z - 0.42, z + 0.42], BORD + 0.95, { ding: true });
  m([U.x - 0.1, U.x + 0.1, -h.d, U.tuer[0]], 4, wand); m([U.x - 0.1, U.x + 0.1, U.tuer[1], U.z], 4, wand); m([U.x - 0.1, U.x + 0.1, ...U.tuer], 4, wand, 2.5);
  m([U.x - 0.1, U.spalt[0], U.z - 0.1, U.z + 0.1], 4, wand); m([...U.spalt, U.z - 0.1, U.z + 0.1], 4, wand, 2.5); m([U.spalt[1], rechts(U.z) + 0.3, U.z - 0.1, U.z + 0.1], 4, wand);
  m(P.pult, BORD + 1); m(P.band, BORD + 1.9, { deckung: true, ...stahl });
  { const q = l.welt((P.band[0] + P.band[1]) / 2, P.band[3]); spiegel.push({ x: q.x, y: BORD + 1, z: q.z, n: { x: Math.sin(h.a), y: 0, z: Math.cos(h.a) }, b: 1.2, h: 1.8 }); }

  for (const [art, x, z, a, y] of hindernisse()) { const c = Math.cos(a), s = Math.sin(a), F = FORMEN[art]; for (const [x0, x1, z0, z1, y0, y1] of F.teile) { const u = (x0 + x1) / 2, v = (z0 + z1) / 2; dreh(x + u * c + v * s, z - u * s + v * c, x1 - x0, z1 - z0, a, y0 ? y + y0 : 0, y + y1, art === 'van' && x0 > 0 ? { ...F.extra, gitter: true } : F.extra); } }

  const w = (x, z) => { const q = l.welt(x, z); return [q.x, q.z]; }, tm = (C.tuer[0] + C.tuer[1]) / 2, hm = (C.hinten[0] + C.hinten[1]) / 2, tz = (U.tuer[0] + U.tuer[1]) / 2;
  return {
    knoten: { hb1: [-34.6, -49.2], hb2: [-34.6, -54], hb3: [-35, -62], hb4: [-38.4, -69.2], ga1: [-44, -69.2], ga2: [-52, -69.2], ga3: [-60.5, -69.2], ga4: [-60.5, -58], ga5: [-60, -49.4],
      bn1: w(tm, 2.6), bn2: w(tm, -2), bn3: w(7.3, -7.5), bn4: w(hm, tz), bn5: w(hm, -16.6), bn6: w(9.7, tz), bc: [-2.6, 8], bh: [-28, 12] },
    kanten: ['w1-hb1-hb2-hb3-hb4-ga1-ga2-ga3-ga4-ga5-w2', 'c2-bc-bn1-bn2-bn3-bn4-bn5-bh-h2', 'bn5-h3', 'bn4-bn6'],
    ziele: { basketball: { x: -34.6, z: -60 }, plattenladen: { x: w(7.6, -5)[0], z: w(7.6, -5)[1] }, studio: { x: w(9.7, -11)[0], z: w(9.7, -11)[1] } },
  };
}
