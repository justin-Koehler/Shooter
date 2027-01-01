// The two walk-in rooms of the Fulton Avenue block, as data: Brick & Bean (house 'schmal') and the bodega. No imports:
// read by the colliders (brooklynplan.js), the light (raumlicht.js) and the builders (stadt_brooklyn_innen.js).
// Frame of a room as in the other shops: x along the front, z < 0 inwards, y 0 = floor.
export const BODEN_B = 0.155, DECKE_B = 4.3 - 0.35 - BODEN_B;
// Where the two houses stand and how they are turned, as brooklynplan.js sets them: the café's row follows the bend of the
// road (set back 3.4 m), the bodega stands straight. tests/brooklyn_raeume.test.mjs keeps the two in step.
const mitte = (z) => 3.75 * (1 - Math.cos((44 - z) / 73 * Math.PI * 2));
const haus = (x, z, a, w) => ({ y: BODEN_B, a, w, S: [{ a: [x, z], dx: Math.cos(a), dz: -Math.sin(a), nx: Math.sin(a), nz: Math.cos(a) }] });
const DX = mitte(18) - mitte(30), A = Math.atan2(12, DX);
export const HAUS_CAFE = haus(-11 + mitte(30) - Math.sin(A) * 3.4, 30 - Math.cos(A) * 3.4, A, Math.hypot(DX, 12)), HAUS_BODEGA = haus(-11, 62, Math.PI / 2, 14);
export const CAFE_R = HAUS_CAFE.w - 0.4;   // the café's right wall inside
// The record shop next door (set back less, turned otherwise) reaches into the café: its side wall is the café's right wall up
// to z SCHRAEG_BIS, slanting inwards. x of that wall at depth z, and the yaw of something hanging on it:
export const SCHRAEG = (z) => 11.744 + 0.237 * z, SCHRAEG_BIS = -10.22, SCHRAEG_A = Math.atan2(-0.973, 0.231);

// [x0, x1, z0, z1, height]: what stands solid
export const MOEBEL_B = {
  cafe: { theke: [0.9, 4.2, -9.4, -8.6, 0.98], rueck: [0.4, 4.7, -13.6, -13.0, 2.6], regal: [0.4, 0.75, -7.4, -5.8, 2.0], roester: [8.6, 10.7, -13.0, -11.6, 1.75], saecke: [CAFE_R - 1.2, CAFE_R, -13.6, -12.0, 0.9] },
  bodega: {
    theke: [1.2, 5.2, -4.4, -3.6, 1.0], gondel1: [9.0, 12.6, -4.2, -3.4, 1.55], gondel2: [9.0, 12.6, -7.6, -6.8, 1.55], hinten: [1.2, 5.2, -9.4, -8.6, 1.55],
    kuehl: [5.5, 9.3, -12.6, -11.9, 2.3], kaffee: [0.4, 1.05, -7.6, -5.4, 1.0], wandl: [0.4, 0.8, -12.0, -9.8, 2.3], wandr: [13.15, 13.6, -10.9, -8.5, 2.3],
    brot: [1.3, 5.3, -0.95, -0.4, 0.75], obst: [8.8, 12.9, -1.3, -0.4, 0.75],
  },
};
// [x, y, z, colour, strength]: a lamp hangs at every one of these
export const LAMPEN_CAFE = [
  [1.6, 2.35, -2.2, [1.0, 0.68, 0.36], 1.2], [3.4, 2.35, -4.6, [1.0, 0.68, 0.36], 1.1], [9.6, 2.35, -2.4, [1.0, 0.68, 0.36], 1.2], [8.9, 2.35, -5.4, [1.0, 0.68, 0.36], 1.1], [8.1, 2.35, -8.6, [1.0, 0.68, 0.36], 1.1],
  [1.7, 2.6, -8.9, [1.0, 0.76, 0.46], 1.3], [3.5, 2.6, -8.9, [1.0, 0.76, 0.46], 1.3], [2.5, 3.2, -12.3, [1.0, 0.62, 0.3], 1.3], [9.7, 2.9, -11.4, [1.0, 0.55, 0.22], 1.9],
];
export const LAMPEN_BODEGA = [
  [3.2, 3.5, -2.5, [1.0, 0.9, 0.68], 1.3], [7.0, 3.5, -2.5, [1.0, 0.9, 0.68], 1.2], [10.8, 3.5, -5.4, [0.9, 0.95, 0.85], 1.4], [7.0, 3.5, -8.4, [0.9, 0.95, 0.85], 1.2], [3.2, 3.5, -7.0, [1.0, 0.9, 0.68], 1.1],
  [2.3, 2.45, -4.0, [1.0, 0.66, 0.34], 1.2], [0.9, 2.1, -6.5, [1.0, 0.6, 0.3], 0.8], [10.8, 2.6, -1.1, [1.0, 0.72, 0.4], 1.0],
];
