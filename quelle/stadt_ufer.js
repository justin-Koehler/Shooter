// The shore between Riverside and the harbour (Justin's "Brooklyn Alive" and the environment review): a curved park behind the
// Station 9 plaza. The water's edge swings (uferX), the promenade follows it through six parts: sport, quiet, the way in from
// Station 9, the lookout, families with the carousel, the pier. Here: numbers and collision; the picture is stadt_ufer_bild.js.
import { B } from './stadt_riverside_bild.js';

export const UX0 = 57.4, UZ0 = -80, UZ1 = 128;
const PKT = [[-80, 92], [-58, 87], [-34, 76], [-8, 71], [18, 75], [42, 86], [66, 99], [88, 104], [108, 101], [128, 95]], PI = Math.PI;
// the water's edge at z (smooth through the points)
export function uferX(z) {
  let i = 0; while (i < PKT.length - 2 && z > PKT[i + 1][0]) i++; const [za, a] = PKT[i], [zb, b] = PKT[i + 1], h = zb - za, t = Math.min(1, Math.max(0, (z - za) / h)), s = (k) => { const p = PKT[Math.max(0, k - 1)], q = PKT[Math.min(PKT.length - 1, k + 1)]; return (q[1] - p[1]) / (q[0] - p[0]); };
  const t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * h * s(i) + (3 * t2 - 2 * t3) * b + (t3 - t2) * h * s(i + 1);
}
// promenade width; carousel and its radius; pier: middle, half width, end, half size of its head
export const PROM = 5.2, KAR = [85.6, 78.4], KAR_R = 7.6, PIER = { z: 14, b: 3.2, x1: 116, kopf: 8 };
export const RAND = [];   // the edge as a line, every 4 m
for (let z = UZ0; z <= UZ1 + 0.01; z += 4) RAND.push([uferX(z), z]);
export const UFER_LINIE = [[UX0, UZ0], ...RAND, [UX0, UZ1]];
export const pierX = uferX(PIER.z);
const imPier = (z) => Math.abs(z - PIER.z) < PIER.b;
export const WEGE = [[[[57.6, -74], [64, -66], [70, -52], [64, -36], [61, -20], [62.5, -4], [61, 14]], 2.6], [[[61, 14], [64, 32], [72, 44], [76, 58], [79, 66]], 2.6], [[[84, 90], [82, 102], [74, 112], [72, 127.5]], 2.6], [[[57.8, 36], [64, 38], [70, 42]], 3], [[[57.8, -30], [61, -30]], 3]];
export const nahWeg = (x, z, r) => WEGE.some(([L]) => L.some((p, i) => { const q = L[i + 1]; if (!q) return false; const a = q[0] - p[0], b = q[1] - p[1], t = Math.min(1, Math.max(0, ((x - p[0]) * a + (z - p[1]) * b) / (a * a + b * b))); return Math.hypot(p[0] + a * t - x, p[1] + b * t - z) < r; }));
// paved or rubber grounds [x0, x1, z0, z1]
export const PLATZ = { sport: [73, 82, -69, -59], station: [UX0, 64.6, -13, 24], spiel: [60.4, 71, 84, 97.4] };
// the lookout: a terrace with steps at both ends
export const DECK = { x0: 74.4, x1: 79.2, z0: 39, z1: 49, y: B + 1.44, st: 6, tief: 0.4 };
const frei = (x, z) => !Object.values(PLATZ).some(([a, b, c, d]) => x > a - 1.5 && x < b + 1.5 && z > c - 1.5 && z < d + 1.5) && !(x > DECK.x0 - 2 && x < DECK.x1 + 2 && z > DECK.z0 - 4 && z < DECK.z1 + 4);
// trees [x, z, size]: old ones and young ones
export const UFER_BAEUME = [[62, -70, 1.1], [80.4, -73.4, 0.85], [66, -46.5, 0.7], [59.8, 27, 0.9], [66.6, -24, 1.25], [59.4, -52, 1.15], [69, 27, 0.75], [60, 47, 1.2], [66, 52, 0.8], [70, 62, 1.15], [62, 70, 0.95], [72, 79, 0.7], [90.6, 96, 1.2], [62, 102, 1.05], [92.6, 60.4, 0.8], [66.4, 111, 1.2], [84, 114, 1.15], [60.5, 81, 0.8], [93, 104, 0.75], [77.5, -51, 0.65], [71.6, -37, 0.6], [90.8, 119, 0.9]].filter(([x, z]) => frei(x, z) && x < uferX(z) - PROM - 1 && !nahWeg(x, z, 2) && Math.hypot(x - KAR[0], z - KAR[1]) > KAR_R + 3);
export const LAMPEN = [], BAENKE = [];
for (let z = -74; z < 126; z += 13) if (!imPier(z)) { LAMPEN.push([uferX(z) - PROM + 0.4, z]); if (Math.abs(z - PIER.z) > 8) BAENKE.push([uferX(z + 5) - PROM + 0.7, z + 5]); }
export const PIERBAENKE = [[112, 8, PI], [112, 20, 0], [114.5, 14, PI / 2]], UFERBAENKE = [...BAENKE.map(([x, z]) => [x, z, PI / 2]), ...PIERBAENKE];   // all benches [x, z, looks toward]: they face the water; one can sit there (offenleben.js)
export const STREIFEN = []; for (let z = UZ0; z < UZ1; z += 2) STREIFEN.push([z, z + 2]);
export const pierRand = () => { const { z, b, x1, kopf: k } = PIER, a = x1 - k * 2; return [[pierX + 0.2, z - b], [a, z - b], [a, z - k], [x1, z - k], [x1, z + k], [a, z + k], [a, z + b], [pierX + 0.2, z + b]]; };
export const KRISTALL = [uferX(55) - 1.3, 55], HUETTE = [103, 9];
// single things: name: [x, z, turn, width, depth, height]
export const DINGE_U = {
  klimm: [75.6, -66.4, 0, 3.4, 0.2, 2.5], barren: [79.6, -66.2, 0, 2.2, 0.7, 1.3], schraeg: [75.2, -61.6, 0.3, 1.7, 0.6, 0.6], balken: [79.4, -61.4, 0, 4, 0.3, 0.45],
  brunnen: [80.4, -56.4, 0, 0.5, 0.5, 1.05], buch: [68.2, -30.6, PI / 2, 0.8, 0.5, 1.9], automat: [58.6, -8.6, PI / 2, 1.9, 0.8, 2.0], raeder: [59.4, -2.6, PI / 2, 4.4, 1.6, 1.0], plan: [58.9, 2.6, PI / 2, 1.7, 0.3, 2.3],
  tisch1: [62.6, 20.6, 0, 0.8, 0.8, 0.8], tisch2: [62.2, 14.2, 0, 0.8, 0.8, 0.8], tisch3: [59.6, 23, 0, 0.8, 0.8, 0.8],
  kasse: [75.2, 69.2, 0.5, 2.1, 2.1, 3.2], eis: [91.4, 66.8, 0.6, 2.4, 1.2, 1.3], turm: [63.4, 87.4, 0, 2, 2, 1.5], schaukel: [66.6, 94.6, 0, 4.6, 0.3, 2.5], wippe1: [68.8, 86.4, 0.6, 0.9, 0.4, 0.8], wippe2: [69, 89.6, -0.4, 0.9, 0.4, 0.8],
  pick1: [88.6, 107.6, 0.3, 1.9, 1.6, 0.8], pick2: [79.6, 119.4, -0.5, 1.9, 1.6, 0.8], pick3: [84.4, 121.6, 0.2, 1.9, 1.6, 0.8], wc: [62.2, 121.4, PI / 2, 4.6, 3.2, 3.2],
  mess: [88.4, 51.2, 0.5, 0.8, 0.8, 1.7], sperr1: [87.6, 54.4, PI / 2, 2.2, 0.4, 1.05], sperr2: [89.4, 58, 0.7, 2.2, 0.4, 1.05], snack: [101.4, 19.6, PI / 2, 1, 0.8, 1.95],
};
export const BEETE = [[69.6, 73.4, 63.6, 65], [64.6, 68.6, -17.2, -15.8], [78, 81.8, 89, 90.4], [73, 77, -55.6, -54.2]];   // raised flower beds
export const MAHNMAL = { x: 62.4, z: -42.4, r: 3.4, n: 6, h: 1.5 };   // a low curved wall with the names, open to the path
export const mahnteil = (i) => { const M = MAHNMAL, w = PI * (0.62 + 0.76 * (i + 0.5) / M.n); return [M.x + Math.cos(w) * M.r, M.z + Math.sin(w) * M.r, -w + PI / 2, 2 * M.r * Math.sin(PI * 0.38 / M.n) + 0.12]; };

function plan({ k, haken, knoten, kanten, schraeg }) {
  for (const [a, b] of STREIFEN) k(UX0, Math.max(uferX(a), uferX(b)), a, b, -0.5, B, { tritt: true });
  const zaun = ([ax, az], [bx, bz]) => { const l = Math.hypot(bx - ax, bz - az), w = Math.atan2(-(bz - az), bx - ax); schraeg((ax + bx) / 2, (az + bz) / 2, l, 0.2, w, 0, B + 1.15, { ding: true }); schraeg((ax + bx) / 2 - (bz - az) / l * -0.4, (az + bz) / 2 - (bx - ax) / l * 0.4, l + 0.3, 0.4, w, -2, 26, { rand: true }); };
  const { z, b, x1, kopf } = PIER; for (let i = 0; i + 1 < RAND.length; i++) { const p = [RAND[i][0] - 0.3, RAND[i][1]], q = [RAND[i + 1][0] - 0.3, RAND[i + 1][1]]; const oben = z + b, unten = z - b; if (q[1] <= unten || p[1] >= oben) zaun(p, q); else { if (p[1] < unten) zaun(p, [uferX(unten) - 0.3, unten]); if (q[1] > oben) zaun([uferX(oben) - 0.3, oben], q); } }
  k(pierX - 2, x1 - kopf * 2, z - b, z + b, -0.5, B, { tritt: true }); k(x1 - kopf * 2, x1, z - kopf, z + kopf, -0.5, B, { tritt: true });
  const R = pierRand(); R.forEach((p, i) => { if (R[i + 1]) zaun(p, R[i + 1]); });
  for (const [x, zz] of LAMPEN) k(x - 0.14, x + 0.14, zz - 0.14, zz + 0.14, 0, B + 4.3, { laterne: true });
  for (const [x, zz, a] of UFERBAENKE) { const q = Math.abs(Math.sin(a)) > 0.5; k(x - (q ? 0.35 : 1.1), x + (q ? 0.35 : 1.1), zz - (q ? 1.1 : 0.35), zz + (q ? 1.1 : 0.35), 0, B + 0.5, { ding: true, tritt: true }); }
  for (const [n, [x, zz, a, w, d, h]] of Object.entries(DINGE_U)) if (!/klimm|schaukel/.test(n)) schraeg(x, zz, w, d, a, 0, B + h, { deckung: h > 1, ding: h <= 1, tritt: h < 0.9, art: /tisch|pick|buch/.test(n) ? 'holz' : 'stahl' });
  for (const n of ['klimm', 'schaukel']) { const [x, zz, , w, , h] = DINGE_U[n]; for (const s of [-1, 1]) k(x + s * w / 2 - 0.08, x + s * w / 2 + 0.08, zz - 0.1, zz + 0.1, 0, B + h, { ding: true }); }
  for (let i = 0; i < MAHNMAL.n; i++) { const [x, zz, a, l] = mahnteil(i); schraeg(x, zz, l, 0.5, a, 0, B + MAHNMAL.h, { deckung: true, art: 'beton' }); }
  for (const [a, b, c, d] of BEETE) k(a, b, c, d, 0, B + 0.42, { ding: true, tritt: true });
  // the lookout and its steps
  { const D = DECK; k(D.x0, D.x1, D.z0, D.z1, 0, D.y, { tritt: true, deckung: true, art: 'beton' }); for (let i = 1; i < D.st; i++) { const y = B + (D.y - B) * i / D.st, q = (D.st - i) * D.tief; k(D.x0 + 0.9, D.x1 - 0.9, D.z0 - q, D.z0, 0, y, { tritt: true }); k(D.x0 + 0.9, D.x1 - 0.9, D.z1, D.z1 + q, 0, y, { tritt: true }); } k(D.x1 - 0.12, D.x1, D.z0, D.z1, 0, D.y + 1.05, { ding: true }); k(D.x0, D.x0 + 0.12, D.z0, D.z1, 0, D.y + 1.05, { ding: true }); for (const u of [41.4, 46.6]) k(D.x1 - 0.8, D.x1 - 0.4, u - 0.2, u + 0.2, 0, D.y + 1.4, { ding: true }); k(75.4, 76.1, 42.9, 45.1, 0, D.y + 0.5, { ding: true, tritt: true }); haken.push({ x: 76.8, y: D.y + 0.1, z: 44 }); }
  { const [x, zz] = KRISTALL; k(x - 0.7, x + 0.9, zz - 1.1, zz + 1.1, 0, 2.6, { deckung: true, art: 'beton' }); }
  // carousel: round platform, the middle, its roof (one can stand up there)
  const r2 = KAR_R * 2; for (let i = 0; i < 6; i++) schraeg(KAR[0], KAR[1], r2, r2 * 0.265, i * PI / 6, 0, B + 0.35, { tritt: true }); k(KAR[0] - 1.35, KAR[0] + 1.35, KAR[1] - 1.35, KAR[1] + 1.35, 0, 4.4, { deckung: true, art: 'holz' });
  for (let i = 0; i < 6; i++) { schraeg(KAR[0], KAR[1], r2 + 1.2, r2 * 0.28, i * PI / 6, 4.3, 4.75, { tritt: true, art: 'holz' }); schraeg(KAR[0], KAR[1], 9, 2.4, i * PI / 6, 4.6, 5.6, { tritt: true, art: 'holz' }); } haken.push({ x: KAR[0], y: 5.65, z: KAR[1] });
  k(HUETTE[0] - 2.1, HUETTE[0] + 2.1, HUETTE[1] - 1.6, HUETTE[1] + 1.6, 0, B + 3.2, { deckung: true, art: 'holz' });   // the angler's hut on the pier's head
  Object.assign(knoten, { uf_1: [76, -77], uf_2: [82, -56], uf_3: [71, -34], uf_4: [66.4, -8], uf_5: [70, 11], uf_6: [81, 35], uf_6b: [84.6, 48], uf_7: [94.8, 64], uf_8: [98.6, 88], uf_9: [94, 110], uf_a: [80, 125], uf_p: [98, 14], uf_c: [58.6, -30], uf_d: [58.6, 35], uf_e: [73, 34] });
  kanten.push('rv_s2-uf_1-uf_2-uf_3-uf_4-uf_5-uf_6-uf_6b-uf_7-uf_8-uf_9-uf_a-mb6', 'uf_5-uf_p', 'o3-uf_c-uf_3', 'pl7-uf_d-uf_e-uf_6', 'q4-uf_4');
}
export const UFER = [{ id: 'ufer', x0: UX0, x1: PIER.x1, z0: UZ0, z1: UZ1, h: 9, plan, nah: () => {}, fern: () => {} }];
