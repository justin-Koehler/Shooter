// Brooklyn: Transit Depot, the arena for Goliath and other heavy enemies, south of Fire Station 9 and east of the railway.
// This file holds the data (boxes, paths, goals); brooklynarenabild.js draws the same numbers.
// Order from the middle outwards: free field 18 x 18 m, islands of cover, a lane at least 5 m wide all round, walls.
import { schraegerKasten } from './kollision.js';
import { BORD } from './brooklynplan.js';

export const ARENA = { x0: 18.6, x1: 56, z0: 75.2, z1: 124, mitte: [28.3, 46.6, 90, 108], h: 5, halle: 8.6 };   // halle: height of the sheds in the south
export const TOR_A = { x0: 20, x1: 28, h: 6.4, oben: 8.4, z0: 74.4, z1: 75.2 };   // rolling gate; Goliath (6 m) fits
export const SUEDTOR = [41, 45, 2.7, 3];                    // opening in the station's south wall: x, x, spring line, crown. Too low for Goliath
// raised way along the river side: two platforms and a catwalk. Its underside is below 60 % of Goliath's height, so he cannot get under it
export const BUEHNE = { h: 3.3, dick: 0.3, x0: 52.9, xs: 54.2, x1: 56, za: 84, zb: 90, zc: 106, zd: 112, treppe: [54.4, 56], n: 8, tief: 0.42, luecke: [[86.2, 87.8], [108.2, 109.8]] };
export const KABINE = { x0: 18.6, x1: 23.4, z0: 113.4, z1: 118, h: 4.3, dick: 0.3, dach: 6.75, treppe: [18.6, 20.1], n: 10, tief: 0.38, pult: [22.55, 23.28, 114.2, 117.2] };
// the walk-through car sits on its belly: its wheel sets stand beside it. tueren: gaps in its west and east side
export const WAGEN_A = { x0: 24.4, x1: 27.3, z0: 91, z1: 107, boden: 0.54, bruest: 1.5, dach: 2.75, oben: 3.35, tuer: [25.1, 26.6], w: [[95, 96.7], [101.3, 103]], o: [[92.4, 94.1], [103.9, 105.6]], baenke: [[24.55, 25.05, 91.4, 94.6], [24.55, 25.05, 103.4, 106.6], [26.65, 27.15, 95, 102.9]] };
export const ENTGLEIST = { x: 38.2, z: 111.3, l: 15, b: 2.9, h: 3.75, a: 0.2 };   // a: rotation.y
export const KRAN = { x: [27.9, 47.35], z: 99, fuss: 3.4, kopf: 1.2, unten: 9.6, oben: 10.9, von: 25.2, bis: 50.2, katze: 40.5 };
export const GLEISE_A = [[25.85, 88, 124], [37, 91, 124], [49.4, 117, 124]];      // tracks set into the floor [x, z, z]
export const GRUBE = [35.7, 38.3, 93, 104];                // inspection pit: closed, only its outline is painted
export const CONTAINER_A = [[30, 36, 85.8, 88.3, 0], [40.8, 46.8, 86.2, 88.7, 0], [41.2, 47.2, 86.3, 88.8, 1]];   // last number: storey
// single things [kind, x, z, width, depth, height]
export const DINGE_A = [
  ['radsatz', 47.35, 92.6, 0.95, 1.9, 0.95], ['radsatz', 47.35, 105.4, 0.95, 1.9, 0.95], ['radsatz', 21.6, 121.9, 1.9, 0.95, 0.95], ['trommel', 28.65, 86.9, 1.1, 1.9, 1.9], ['trommel', 47.1, 111, 1.1, 1.9, 1.9],
  ['kiste', 43.6, 89.35, 1.8, 1.1, 1.15], ['faesser', 31.9, 88.95, 1.9, 1.2, 1], ['faesser', 52, 123.2, 1.9, 1.2, 1], ['faesser', 48.4, 72.9, 1.9, 1.2, 1], ['schienen', 31.4, 123.3, 6, 1, 0.75], ['spinde', 18.9, 86.1, 0.6, 4.2, 2.2], ['werkbank', 18.95, 89.8, 0.7, 2.4, 1],
];
export const stufen = (n, tief, h) => Array.from({ length: n - 1 }, (_, i) => ({ y: BORD + (h - BORD) * (i + 1) / n, weg: (n - 1 - i) * tief }));   // weg: from the deck's edge to the far side of the step
export const kranbein = (t) => KRAN.fuss + (KRAN.kopf - KRAN.fuss) * t;           // distance from the crane's axis, t = 0 at the foot, 1 at the girder

export function planArena({ k, kaesten, haken, spiegel, magnet }) {
  const A = ARENA, T = TOR_A, B = BUEHNE, K = KABINE, W = WAGEN_A, E = ENTGLEIST, R = KRAN, mauer = { haus: true, art: 'ziegel' }, st = { art: 'stahl', stahl: true }, gitter = { gitter: true, ...st };
  k(17.95, 57, 75, A.z1, -1, BORD, { tritt: true });
  // walls: railway side, gate, corner to the station, sheds, river side
  k(17.95, A.x0, T.z0, A.z1, 0, A.h, mauer); k(17.95, T.x0, T.z0, T.z1, 0, T.oben, mauer); k(T.x1, 30, T.z0, T.z1, 0, T.oben, mauer); k(T.x0, T.x1, T.z0, T.z1, T.h, T.oben, mauer); k(29.4, 30, 72, T.z1, 0, T.oben, mauer);
  k(17.95, 57, A.z1, A.z1 + 16, 0, A.halle, mauer); k(A.x1, 56.4, 72, A.z1, 0, 3, mauer);
  // nobody leaves over the walls
  k(17.6, 17.95, 76, A.z1 + 1, -2, 14, { rand: true }); k(17.6, 58, A.z1 + 0.3, A.z1 + 1, A.halle, 16, { rand: true });
  // stairs are solid down to the floor, a railing on the open side of every step: Goliath cannot climb them either
  const treppe = ([x0, x1], z, sz, n, tief, h) => { for (const { y, weg } of stufen(n, tief, h)) { const a = z + sz * weg, b = a - sz * tief, z0 = Math.min(a, b), z1 = Math.max(a, b); k(x0, x1, z0, z1, 0, y, { tritt: true }); const g = x0 > 40 ? x0 - 0.1 : x1; k(g, g + 0.1, z0, z1, 0, y + 1, gitter); } };
  const boden = (x0, x1, z0, z1, q) => k(x0, x1, z0, z1, q.h - q.dick, q.h, { tritt: true, hochpunkt: true, ...st }), rail = (x0, x1, z0, z1, h) => k(x0, x1, z0, z1, h, h + 1, gitter);
  // the high way
  boden(B.x0, B.x1, B.za, B.zb, B); boden(B.xs, B.x1, B.zb, B.zc, B); boden(B.x0, B.x1, B.zc, B.zd, B); treppe(B.treppe, B.za, -1, B.n, B.tief, B.h); treppe(B.treppe, B.zd, 1, B.n, B.tief, B.h);
  rail(B.xs, B.xs + 0.08, B.zb, B.zc, B.h); rail(B.x1 - 0.02, B.x1 + 0.1, B.za, B.zd, B.h);
  for (const [z0, z1, [l0, l1]] of [[B.za, B.zb, B.luecke[0]], [B.zc, B.zd, B.luecke[1]]]) { rail(B.x0, B.x0 + 0.08, z0, l0, B.h); rail(B.x0, B.x0 + 0.08, l1, z1, B.h); }
  for (const [z, x1] of [[B.za, B.treppe[0]], [B.zb - 0.08, B.xs], [B.zc, B.xs], [B.zd - 0.08, B.treppe[0]]]) rail(B.x0, x1, z, z + 0.08, B.h);
  for (const z of [B.za + 0.15, B.zb - 0.15, B.zc + 0.15, B.zd - 0.15]) k(B.x0, B.x0 + 0.26, z - 0.13, z + 0.13, 0, B.h - B.dick, st);
  for (const z of [94, 98, 102]) k(B.xs, B.xs + 0.22, z - 0.11, z + 0.11, 0, B.h - B.dick, st);
  // control cabin: two doors, open window band, tie beams that keep Goliath out from under it
  boden(K.x0, K.x1, K.z0, K.z1, K); treppe(K.treppe, K.z0, -1, K.n, K.tief, K.h); treppe(K.treppe, K.z1, 1, K.n, K.tief, K.h);
  const blech = (x0, x1, z0, z1) => k(x0, x1, z0, z1, K.h, K.h + 1.05, st); blech(K.treppe[1], K.x1, K.z0, K.z0 + 0.12); blech(K.treppe[1], K.x1, K.z1 - 0.12, K.z1); blech(K.x1 - 0.12, K.x1, K.z0, K.z1);
  k(K.x0, K.x1, K.z0, K.z1, K.dach, K.dach + 0.3, st); k(...K.pult, K.h, K.h + 0.95, st);
  for (const z of [K.z0 + 0.2, K.z1 - 0.2]) { k(K.x1 - 0.4, K.x1, z - 0.2, z + 0.2, 0, K.h - K.dick, st); k(K.x1 - 0.16, K.x1, z - 0.08, z + 0.08, K.h, K.dach, st); k(K.treppe[1], K.x1, z - 0.1, z + 0.1, 2.7, 3, st); }
  k(K.x1 - 0.3, K.x1 - 0.1, K.z0, K.z1, 2.7, 3, st);
  // walk-through car
  k(W.x0, W.x1, W.z0, W.z1, 0, W.boden, { tritt: true, ...st }); k(W.x0, W.x1, W.z0, W.z1, W.dach, W.oben, st);
  for (const z of [W.z0, W.z1 - 0.2]) { k(W.x0, W.tuer[0], z, z + 0.2, W.boden, W.dach, st); k(W.tuer[1], W.x1, z, z + 0.2, W.boden, W.dach, st); }
  for (const [x, T2] of [[W.x0, W.w], [W.x1 - 0.14, W.o]]) { let z = W.z0; for (const [a, b] of [...T2, [W.z1, W.z1]]) { k(x, x + 0.14, z, a, W.boden, W.bruest, { deckung: true, ...st }); for (const p of [z, a - 0.2]) k(x, x + 0.14, p, p + 0.2, W.bruest, W.dach, st); z = b; } }
  for (const [x0, x1, z0, z1] of W.baenke) k(x0, x1, z0, z1, W.boden, W.boden + 0.46, { ding: true });
  kaesten.push(schraegerKasten(E.x, E.z, E.l, E.b, -E.a, 0, E.h, { deckung: true, ...st }));
  // gantry crane: leaning legs as four boxes each
  for (const x of R.x) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = R.z + s * kranbein(i / 4), b = R.z + s * kranbein((i + 1) / 4); k(x - 0.35, x + 0.35, Math.min(a, b) - 0.3, Math.max(a, b) + 0.3, R.unten * i / 4, R.unten * (i + 1) / 4, st); }
  k(R.von, R.bis, R.z - 1.7, R.z + 1.7, R.unten, R.oben, st);
  for (const [x0, x1, z0, z1, e] of CONTAINER_A) k(x0, x1, z0, z1, e ? BORD + 2.6 : 0, BORD + 2.6 * (e + 1), { container: true, ...st });
  for (const [art, x, z, w, d, h] of DINGE_A) k(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 0, BORD + h, { ding: true, deckung: h > 0.9, ...(/radsatz|schienen|kiste|faesser/.test(art) ? st : {}) });
  for (const x of [SUEDTOR[0] - 0.18, SUEDTOR[1] + 0.18]) k(x - 0.13, x + 0.13, 72, 72.45, 0, 0.95, { ding: true });   // bumper posts of the south door
  k(48.2, 54.6, 70.9, 71.5, 0, 1, { ding: true });            // the station's workbench had to make room for the south door

  // for the heroes
  for (const x of [31, 37.4, 44]) haken.push({ x, y: R.unten - 0.4, z: R.z, r: 12 }); haken.push({ x: 24, y: 6, z: 75.6, r: 9 }, { x: K.x1 + 0.3, y: 6.5, z: 115.7, r: 9 }, { x: 31.4, y: 6, z: A.z1 - 0.6, r: 9 }, { x: 43, y: 6, z: A.z1 - 0.6, r: 9 }, { x: B.x0 - 0.2, y: 5.2, z: 98, r: 9 });
  for (const [x0, x1, z0, z1, e] of CONTAINER_A) for (const s of [-1, 1]) { const q = { x: (x0 + x1) / 2, y: BORD + 1.3 + 2.6 * e, z: s < 0 ? z0 : z1, n: { x: 0, y: 0, z: s }, b: 6, h: 2.6 }; spiegel.push(q); magnet.push(q); }
  for (const s of [-1, 1]) spiegel.push({ x: E.x + s * Math.sin(E.a) * E.b / 2, y: 1.9, z: E.z + s * Math.cos(E.a) * E.b / 2, n: { x: s * Math.sin(E.a), y: 0, z: s * Math.cos(E.a) }, b: E.l, h: 3.5 });
  for (const [x, s] of [[W.x0, -1], [W.x1, 1]]) magnet.push({ x, y: 1, z: 99, n: { x: s, y: 0, z: 0 }, b: 16, h: 1.9 });
  magnet.push({ x: A.x0, y: 2.6, z: 100, n: { x: 1, y: 0, z: 0 }, b: 20, h: 4.6 });

  return {
    knoten: { ar0: [24.4, 66], ar1: [24, 73], ar2: [24, 81.4], ar3: [38.4, 81.4], ar4: [50.4, 80.6], ar5: [50.3, 99], ar6: [50.3, 118.4], ar7: [37.4, 118.4], ar8: [26.4, 117.6], ar9: [27, 110], arw: [21.8, 107.6], arn: [21.8, 90], arm: [37.4, 99], ars: [43, 68], art: [43, 74.4] },
    kanten: ['d4-ar0-ar1-ar2-ar3-ar4-ar5-ar6-ar7-ar8-ar9-arw-arn-ar2', 'ar3-arm-ar5', 'arm-ar9', 'd2-ars-art-ar3', 'art-ar4'],
    ziele: { arena: { x: 37.4, z: 99 }, kabine: { x: 21.4, z: 115.6 } },
    grenze: { z1: A.z1 + 0.2 }, boden: [{ x: 18, z: 75 }, { x: 57, z: 75 }, { x: 57, z: A.z1 }, { x: 18, z: A.z1 }],
  };
}
