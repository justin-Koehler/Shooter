// The model block on Grand Avenue: every house drawn by hand, shops to walk into, a way over the roofs. This file holds the
// data and what one bumps into; the picture is stadt_ga_bild.js (hangs itself in as nah and fern, so that no import circle arises).
// A house: { id, P: polygon (first side: the front, left to right), y: floor of the shop, n: storeys above it, seiten: what every
// side is ('laden' front, 'wand' party wall, 'hof' towards the yard), tuer: { side: [x0, x1] }, offen: one can walk in }
import { seiten, strassenHoehe, BORDSTEIN } from './gelaende.js';
import { MOEBEL_LAEDEN, KIOSK_AUSSEN } from './stadt_laeden.js';
import { planHof } from './stadt_hof.js';
import { AYDIN, MOEBEL_S9, planS9 } from './stadt_s9raeume.js';
import { amHaus, planRaum } from './wohnung.js';

export const H0 = 4.3, HS = 3.35, DECKE = 3.95, WAND = 0.3;                            // as brooklynplan.js: ground floor, storey; ceiling, wall
const O = [-129.917, -29], D = [-0.4878, 0.873], I = [0.873, 0.4878];                     // front on the avenue: north end, direction, inwards
export const W_AVE = -2.0803;                                                          // rotation of things that look at the avenue
export const ave = (u, t = 0) => [O[0] + D[0] * u + I[0] * t, O[1] + D[1] * u + I[1] * t]; // u along the front from the north, t inwards
const auf = (u) => strassenHoehe(...ave(u, -1)) + BORDSTEIN, rund = (v) => Math.round(v * 100) / 100;
const zeile = (a, b, t) => [ave(a), ave(b), ave(b, t), ave(a, t)], ost = (a, b, t = 13) => [[-99, 27 - a], [-99, 27 - b], [-99 - t, 27 - b], [-99 - t, 27 - a]], nord = (a, b, t) => [[-99 - a, -29], [-99 - b, -29], [-99 - b, -29 + t], [-99 - a, -29 + t]], sued = (a, b, t = 10) => [[a, 27], [b, 27], [b, 27 - t], [a, 27 - t]];
// the round corner of the restaurant: from the avenue into Orange Street
const ECKE = [-161.22, 27], bogen = (n, r) => {   // n pieces of a circle that touches both building lines
  const q = Math.acos(-D[0]) / 2, L = r / Math.tan(q), p = [ECKE[0] - D[0] * L, ECKE[1] - D[1] * L], m = [p[0] + I[0] * r, p[1] + I[1] * r], a0 = Math.atan2(p[1] - m[1], p[0] - m[0]); let e = Math.PI / 2 - a0; while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI;
  return Array.from({ length: n + 1 }, (_, i) => [m[0] + Math.cos(a0 + e * i / n) * r, m[1] + Math.sin(a0 + e * i / n) * r]); };
export const ECKE_RUND = bogen(5, 3.4);                                             // stadtplan.js: the block's corner is round too, the pavement follows it
const lad = 'laden', wa = 'wand', hof = 'hof';

export const HAEUSER_GA = [
  { id: 'pizza', P: [ave(0), ave(10), ave(10, 13), [-120.9, -13.93], [-120.9, -29]], y: rund(auf(6)), n: 2, seiten: [lad, wa, hof, wa, lad], tuer: { 0: [6.6, 8.4], 4: [1.2, 3] }, offen: true, farbe: '#d9583f', sims: '#2a6a4a', familie: 1, sturz: 2 },
  { id: 'crown', P: zeile(10, 19.5, 13), y: rund(auf(14.7)), n: 3, seiten: [lad, wa, hof, wa], tuer: { 0: [3.9, 5.7], 2: [1.2, 2.8] }, offen: true, farbe: '#e6b483', sims: '#3a3558', familie: 2, sturz: 3 },
  { id: 'volt', P: zeile(19.5, 25.5, 12), y: rund(auf(22.5)), n: 2, seiten: [lad, wa, hof, wa], tuer: { 0: [3.9, 5.2] }, farbe: '#7f93a8', sims: '#1c2a5a', familie: 3, sturz: 0, offen: true },
  { id: 'kino', P: zeile(28.6, 41, 15), y: rund(auf(34.8)), n: 2, seiten: [lad, wa, hof, wa], tuer: { 0: [3.4, 9] }, offen: true, farbe: '#f0d6ae', sims: '#b8862c', familie: 0, sturz: 0, flach: true },
  { id: 'platten', P: zeile(41, 50.5, 13), y: rund(auf(45)), n: 2, seiten: [lad, wa, hof, wa], tuer: { 0: [3.6, 5.4] }, offen: true, farbe: '#a8443a', sims: '#22314f', familie: 1, sturz: 1 },
  { id: 'lokal', P: [ave(50.5), ...ECKE_RUND, [-143.2, 27], ave(50.5, 13)], y: 4.1, n: 2, seiten: [lad, lad, lad, lad, lad, lad, lad, wa, wa], tuer: { 3: [0.02, 1.4] }, offen: true, farbe: '#d06a48', sims: '#2a5a5a', familie: 0, sturz: 2 },
  { id: 'greenhouse', P: sued(-139.4, -131), y: 2.8, n: 2, seiten: [lad, wa, hof, wa], tuer: { 0: [3.3, 4.8] }, farbe: '#e8c9a4', sims: '#2f6a58', familie: 3, sturz: 2, offen: true },
  { id: 'baecker', P: sued(-131, -121.5), y: 1.85, n: 3, seiten: [lad, wa, hof, wa], tuer: { 0: [3.9, 5.5] }, farbe: '#c8745a', sims: '#1f5a78', familie: 2, sturz: 0, laden: 'cafe', erker: 1 },
  { id: 'spielzeug', P: sued(-121.5, -112), y: 1.15, n: 2, seiten: [lad, wa, hof, wa], tuer: { 0: [3.9, 5.5] }, farbe: '#8fa8a0', sims: '#8a3a5a', familie: 0, sturz: 3, laden: 'buch' },
  { id: 'diner', P: [[-112, 27], [-99, 27], [-99, 14], [-112, 14]], y: 0.62, n: 3, seiten: [lad, lad, wa, hof], tuer: { 0: [8.9, 10.7] }, farbe: '#d98a62', sims: '#176a70', familie: 1, sturz: 1, laden: 'cafe' },
  { id: 'spaetschicht', P: ost(13, 22), y: 0.3, n: 2, seiten: [lad, wa, hof, wa], tuer: { 0: [3.7, 5.3], 2: [1.6, 2.8] }, farbe: '#c9ae8a', sims: '#1f4a55', familie: 0, sturz: 2, offen: true },
  { id: 'restwert', P: ost(22, 30), y: 0.3, n: 1, seiten: [lad, wa, hof, wa], tuer: { 0: [3.2, 4.8] }, farbe: '#93402f', sims: '#8a4a1c', familie: 3, sturz: 1, offen: true },
  { id: 'forma', P: ost(33.4, 42), y: 0.3, n: 3, seiten: [lad, wa, hof, wa], tuer: { 0: [3.5, 5.1] }, farbe: '#d9a878', sims: '#2a2a32', familie: 2, sturz: 3, offen: true },
  { id: 'eule', P: [[-99, -15], [-99, -29], [-113, -29], [-113, -15]], y: 0.3, n: 2, seiten: [lad, lad, wa, hof], tuer: { 0: [1.2, 3], 1: [5.4, 7.4] }, offen: true, farbe: '#6a5a9a', sims: '#33246a', familie: 1, sturz: 0 },
  { id: 'pixel', P: nord(14, 21.9, 12), y: 0.3, n: 2, seiten: [lad, wa, hof, wa], tuer: { 0: [3.1, 4.7] }, farbe: '#e0a04a', sims: '#2b2350', familie: 2, sturz: 2, offen: true },
  // the old newspaper on its own little island between Willow Street and the avenue
  { id: 'zeitung', P: [[-159.2, -25.4], [-162.4, -29], [-171, -29], [-171, -4.75]], y: 0.45, n: 4, seiten: [lad, lad, lad, lad], tuer: { 0: [1.5, 3.3] }, offen: true, farbe: '#b8604a', sims: '#1f4a4c', familie: 1, sturz: 0 },
  // Frau Aydin's house on Willow Street: her flat on the first floor, a balcony with its own stair (stadt_s9raeume.js)
  { id: 'aydin', P: AYDIN.P, y: AYDIN.y, n: 1, seiten: [lad, wa, hof, wa], tuer: { 0: [3.0, 4.6] }, offen: true, farbe: '#c4785a', sims: '#2f5a48', familie: 3, sturz: 2 },
];
for (const h of HAEUSER_GA) { h.S = seiten(h.P); h.dach = h.y + H0 + h.n * HS + 0.35; }
export const HAUS_GA = Object.fromEntries(HAEUSER_GA.map((h) => [h.id, h]));
// roofs one walks over: gaps in the parapets [house, side, x0, x1]
export const LUECKEN = [['volt', 1, 3, 5.4], ['volt', 2, 3.4, 5.6], ['volt', 3, 5, 7], ['crown', 1, 5, 7], ['kino', 3, 9.6, 12], ['kino', 1, 5, 7], ['platten', 3, 6, 8], ['platten', 1, 5, 7], ['lokal', 8, 6, 8], ['pizza', 1, 5, 7], ['crown', 3, 6, 8], ['pizza', 3, 9.07, 11.07], ['pixel', 1, 4, 6], ['pixel', 3, 6, 8], ['eule', 2, 4, 6]];
// passages into the yard (slopes): as in stadtplan.js umrand
export const GAENGE_GA = [
  { x: ave(25.6)[0], z: ave(25.6)[1], dx: D[0], dz: D[1], nx: -I[0], nz: -I[1], b: 2.9, t: 14, y: auf(27) }, { x: -143.1, z: 27, dx: 1, dz: 0, nx: 0, nz: 1, b: 3.6, t: 10.5, y: strassenHoehe(-141.3, 27.5) + BORDSTEIN }, { x: -99, z: -3, dx: 0, dz: -1, nx: 1, nz: 0, b: 3.4, t: 13, y: BORDSTEIN },
];
// inside: boxes [x0, x1, z0, z1, top, bottom] in the frame of the house's first side (z < 0 inwards), also drawn from here
export const MOEBEL = {
  ...MOEBEL_LAEDEN,
  pizza: { theke: [0.4, 5.2, -9.6, -8.7, 1.05], ofen: [2.6, 5.2, -11.3, -9.9, 2.4], tische: [[1.8, -2.4], [-1.4, -6.2], [4.4, -4.6], [8.9, -4.8]] },
  crown: { theke: [0.7, 2.8, -10.8, -9.9, 1.05], bank: [3.6, 5.9, -6.6, -5.6, 0.5], podest: [3.9, 5.6, -3.7, -2.5, 0.75] },
  kino: { kasse: [4.9, 7.5, -5.4, -3.9, 1.15], tresen: [1.0, 4.0, -9.4, -8.6, 1.1], seile: [[9.2, -5.4], [9.2, -8]] },
  platten: { faecher: [[2.0, 3.4, -8.6, -3.2], [6.0, 7.4, -8.6, -3.2]], theke: [0.6, 3.0, -11.8, -11.0, 1.05], buehne: [6.2, 9.1, -12.6, -10.2, 0.3] },
  lokal: { bar: [1.6, 2.5, -10.4, -3.4, 1.1], tische: [[5.4, -2.2], [8.2, -2.2], [5.2, -5.6], [8, -5.2], [5, -9], [4.6, -12.2]] },
  eule: { theke: [1.2, 4.4, -12.4, -11.5, 1.05], regale: [[4.9, 6.1, -10.6, -3.4], [8.0, 9.2, -10.6, -3.4], [11.1, 12.3, -8.6, -3.4]], kuehl: [6.2, 13.4, -13.7, -12.9, 2.3] },
};
export const TREPPE = { u: 14.2, t: 15.6, l: 4.4, b: 1.25, st: 11 };                      // iron stair in the yard behind Crown and the barber: middle, flight, width, steps
export const STRASSE_GA = { ampeln: [], schilder: [], hydranten: [], uhren: [], buegel: [], kaesten: [], post: [], muell: [], baeume: [], lampen: [], autos: [], baenke: [], tonnen: [], kegel: [], poller: [] };
const P_ = (u, e) => ave(u, -e), T = STRASSE_GA;                                          // e: metres in front of the building line (kerb: 4)
T.baeume.push(P_(17.6, 3), P_(26.6, 3), P_(41, 3), [-134, 30.1], [-117.5, 30.1], [-96, 17.6], [-96, -20]); T.lampen.push([...P_(10, 3.2), W_AVE], [...P_(24, 3.2), W_AVE], [...P_(37.5, 3.2), W_AVE], [...P_(50, 3.2), W_AVE], [-126, 30.2, 0], [-108, 30.2, 0], [-95.8, 17, Math.PI / 2], [-95.8, -8, Math.PI / 2], [-106, -32.2, Math.PI], [-118, -32.2, Math.PI]);
T.hydranten.push(P_(29.6, 3.2), [-122, 30.2], [-95.8, -14]); T.uhren.push(...[6, 12.6, 18.9, 28.8, 34.4, 40.8, 46.6].map((u) => [...P_(u, 3.45), W_AVE])); T.buegel.push([...P_(21, 2.9), W_AVE], [-95.9, 1.6, Math.PI / 2]); T.kaesten.push([...P_(1.2, 3), W_AVE], [-103, -32, Math.PI]); T.post.push([...P_(8, 3), W_AVE], [-129.6, 30, 0]);
T.muell.push(P_(14, 3.1), P_(43, 3.1), [-114.5, 30], [-95.9, -24]); T.baenke.push([...P_(33, 2.8), W_AVE], [...P_(45.4, 2.8), W_AVE]); T.tonnen.push([-129.6, 15.4], [-127.4, 15.4], [-113.9, 3.4], [-114.1, -9]);
T.ampeln.push([...P_(-1.8, 3), W_AVE, 0], [-161.2, 27.4, 0, 1], [-157.6, -33, Math.PI, 0], [-96.2, 29.8, 0, 1]);

T.autos.push(...[[17.6, 5.3, 2], [30.6, 5.2, 0], [45.6, 5.3, 1]].map(([u, e, k]) => [...P_(u, e), W_AVE, k]), ...[[21.6, 18.8, 3], [33.6, 18.7, 0]].map(([u, e, k]) => [...P_(u, e), W_AVE + Math.PI, k]));   // parked at the kerbs
export const KIOSK = [-173.4, 0.4, 0.33];
const lokal = (s, x, z) => [s.a[0] + s.dx * x - s.nx * -z, s.a[1] + s.dz * x - s.nz * -z];   // from the frame of a side into the world
function plan({ k, schraeg, prisma, haken, knoten, kanten, hoehe }) {
  const kasten = (s, x0, x1, z0, z1, y0, y1, e = {}) => { const [x, z] = lokal(s, (x0 + x1) / 2, (z0 + z1) / 2); schraeg(x, z, x1 - x0, z1 - z0, s.w, y0, y1, e); }, MASSIV = { haus: true, art: 'ziegel' };
  for (const h of HAEUSER_GA) {
    const oben = h.dach, y = h.y, W = amHaus(h.id), boden = W && y + W.hoch;
    // a room over the ground floor: hollow where it is (wohnung.js), solid round it
    const zimmer = (s) => {
      const [x0, x1, z0, z1] = W.raum, tief = Math.min(...h.P.map((p) => (p[0] - s.a[0]) * s.nx + (p[1] - s.a[1]) * s.nz));
      planRaum(W, (a, b, c, d, u, v, e) => kasten(s, a, b, c, d, y + u, y + v, e), s.l);
      kasten(s, x0, x1, z1, 0, boden, boden + W.decke, MASSIV); kasten(s, x0, x1, tief, z0, boden, boden + W.decke, MASSIV);
    };
    if (h.offen) {   // a shop one walks into, with or without a room above
      prisma(h.P, (x, z, w, t, a) => { schraeg(x, z, w, t, -a, -2, y, { tritt: true, art: 'holz' }); if (W) { schraeg(x, z, w, t, -a, y + DECKE, boden, { ...MASSIV, tritt: true }); schraeg(x, z, w, t, -a, boden + W.decke, oben, MASSIV); } else schraeg(x, z, w, t, -a, y + DECKE, oben, MASSIV); });
      if (W) zimmer(h.S[0]);
      h.S.forEach((s, i) => { const l = h.tuer[i], e = i ? WAND : 0; if (l) { kasten(s, -0.01, l[0], -WAND, 0, y - 2, y + DECKE, MASSIV); kasten(s, l[1], s.l, -WAND, 0, y - 2, y + DECKE, MASSIV); kasten(s, l[0], l[1], -WAND, 0, y + 2.8, y + DECKE, MASSIV); } else kasten(s, 0, s.l, -WAND, 0, y - 2, y + DECKE, MASSIV); void e; });
      const s = h.S[0], M = MOEBEL[h.id], ding = { deckung: true, art: 'holz' }; const kiste = (q, e = ding) => kasten(s, q[0], q[1], q[2], q[3], y, y + (q[4] || 1.4), e);
      for (const q of Object.values(MOEBEL_S9[h.id] || {})) k(q[0], q[1], q[2], q[3], y + (q[5] || 0), y + q[4], ding);
      for (const [n, q] of Object.entries(M || {})) { if (n === 'tische') for (const [x, z] of q) kasten(s, x - 0.42, x + 0.42, z - 0.42, z + 0.42, y, y + 0.8, { ...ding, ding: true }); else if (n === 'seile') for (const [x, z] of q) kasten(s, x - 0.08, x + 0.08, z - 1.2, z + 1.2, y, y + 0.95, ding); else if (Array.isArray(q[0])) q.forEach((p) => kiste(p)); else kiste(q, n === 'bank' || n === 'buehne' ? { tritt: true, art: 'holz' } : ding); }
    } else if (W) {
      prisma(h.P, (x, z, w, t, a) => { schraeg(x, z, w, t, -a, -2, boden, { ...MASSIV, tritt: true }); schraeg(x, z, w, t, -a, boden + W.decke, oben, MASSIV); });
      zimmer(h.S[0]);
    } else prisma(h.P, (x, z, w, t, a) => schraeg(x, z, w, t, -a, -2, oben, MASSIV));
    h.S.forEach((s, i) => { const L = LUECKEN.filter((q) => q[0] === h.id && q[1] === i).map((q) => [q[2], q[3]]); let p = 0; for (const [a, b] of [...L, [s.l, s.l]]) { if (a - p > 0.1) kasten(s, p, a, -0.32, 0, oben, oben + 0.95, { art: 'ziegel', deckung: true }); p = b; } });
  }
  planS9(k);
  planHof(k);
  for (const q of KIOSK_AUSSEN) kasten(HAUS_GA.spaetschicht.S[0], q[0], q[1], q[2], q[3], -0.3, q[4], { ding: true, art: 'holz' });
  // the stair to the roofs, planks over the passage, steps between roofs of different height
  { const s = HAUS_GA.crown.S[0], q = TREPPE, y0 = BORDSTEIN, ziel = HAUS_GA.volt.dach, n = q.st * 4, ho = (ziel - y0) / n, tief = q.l / q.st, t = { tritt: true, art: 'stahl' };
    for (let f = 0; f < 4; f++) { const hin = f % 2 ? -1 : 1, z = -q.t - (f % 2 ? q.b + 0.1 : 0); for (let i = 0; i < q.st; i++) { const y = y0 + (f * q.st + i + 1) * ho, x = q.u - 10 + hin * (-q.l / 2 + (i + 0.5) * tief); kasten(s, x - tief / 2, x + tief / 2, z - q.b / 2, z + q.b / 2, y - 0.25, y, t); }
      const y = y0 + (f + 1) * q.st * ho, x = q.u - 10 + hin * (q.l / 2 + 0.65); kasten(s, x - 0.65, x + 0.65, -q.t - q.b * 1.5 - 0.1, -q.t + q.b / 2, y - 0.2, y, t); }
    // from the last landing (south end after an odd flight: north) a grating along the back wall to the barber's roof
    const x = q.u - 10 - q.l / 2 - 0.65; kasten(s, x - 0.65, 13, -q.t + q.b / 2, -11.6, ziel - 0.2, ziel, t); }
  { const s = HAUS_GA.volt.S[0], a = HAUS_GA.volt.dach, b = HAUS_GA.kino.dach; kasten(s, 5.6, 9.5, -5, -3.4, a - 0.1, a, { tritt: true, art: 'holz' }); kasten(HAUS_GA.kino.S[0], 0.35, 1.3, -5.2, -3.2, b, b + 0.01, { tritt: true }); kasten(s, 7.9, 9.4, -5, -3.4, a, a + (b - a) / 2, { tritt: true, art: 'holz' }); }
  const stufen = (von, nach, x, r) => { const A = HAUS_GA[von], d = HAUS_GA[nach].dach - A.dach, n = Math.ceil(d / 0.4); for (let i = 0; i < n - 1; i++) { const w = (n - 1 - i) * 0.45; kasten(A.S[0], r > 0 ? x - w : x, r > 0 ? x : x + w, -6.9, -5.1, A.dach, A.dach + d * (i + 1) / n, { tritt: true, art: 'holz' }); } };
  stufen('volt', 'crown', 0, -1); stufen('pizza', 'crown', 10, 1); for (const [x, y] of [[6.7, 0.9], [6.7, 0.5]]) kasten(HAUS_GA.crown.S[0], x, x + 1.6, y > 0.6 ? -13.5 : -14, -13, 0, y, { tritt: true, art: 'beton' });
  stufen('kino', 'platten', 12.4, 1); stufen('platten', 'lokal', 9.5, 1);
  // street furniture
  const st = (x, z, r, h, e) => { const y = hoehe(x, z); k(x - r, x + r, z - r, z + r, y - 0.3, y + h, e); };
  for (const [x, z] of T.ampeln) st(x, z, 0.14, 4.6, { laterne: true }); for (const [x, z] of T.hydranten) st(x, z, 0.24, 0.85, { ding: true, art: 'stahl' }); for (const [x, z] of T.muell) st(x, z, 0.34, 1.05, { ding: true, art: 'stahl' }); for (const [x, z] of T.post) st(x, z, 0.36, 1.35, { deckung: true, art: 'stahl' }); for (const [x, z] of T.uhren) st(x, z, 0.09, 1.35, { ding: true });
  for (const [x, z, a] of T.kaesten) { const y = hoehe(x, z); schraeg(x, z, 2, 0.55, a, y - 0.3, y + 1.25, { deckung: true, art: 'stahl' }); } for (const [x, z, a] of T.baenke) { const y = hoehe(x, z); schraeg(x, z, 1.9, 0.6, a, y - 0.3, y + 0.5, { ding: true, tritt: true }); } for (const [x, z, a] of T.buegel) { const y = hoehe(x, z); schraeg(x, z, 2.6, 0.5, a, y - 0.3, y + 1, { ding: true }); } for (const [x, z] of T.tonnen) st(x, z, 0.75, 1.35, { deckung: true, art: 'stahl' });
  for (const [u, t, w, d, h] of AUFBAU) { const [x, z] = ave(u, -t), y = hoehe(x, z); schraeg(x, z, w, d, W_AVE, y - 0.4, y + h, { deckung: true, art: 'holz' }); }
  schraeg(KIOSK[0], KIOSK[1], 3.4, 1.9, KIOSK[2], -0.5, hoehe(KIOSK[0], KIOSK[1]) + 2.7, { deckung: true, art: 'holz' });
  // ways for people and bots
  const v = (id, x, z) => lokal(HAUS_GA[id].S[0], x, z);
  Object.assign(knoten, { ga_1: ave(-2, -2.2), ga_2: ave(7.5, -1.8), ga_3: ave(14.8, -1.8), ga_4: ave(27, -1.8), ga_5: ave(45.5, -1.6), ga_6: ave(59, -1.8), ga_7: [-160.2, 26.4], ga_8: [-141.3, 28.6], ga_9: [-110, 28.8], ga_a: [-97.4, 28.6], ga_b: [-97.2, -4.7], ga_c: [-97.4, -31], ga_h1: [-115, -4.7], ga_h2: [-119, 6], ga_h3: [-138.6, 14.2], ga_h4: ave(27, 15.6), ga_p: v('pizza', 7.4, -3), ga_cr: v('crown', 4.8, -1.4), ga_e: v('eule', 2.4, -2) });
  kanten.push('ga_1-ga_2-ga_3-ga_4-ga_5-ga_6-ga_7-ga_8-ga_9-ga_a-ga_b-ga_c-ga_1', 'ga_b-ga_h1-ga_h2-ga_h3-ga_8', 'ga_4-ga_h4-ga_h2', 'ga_2-ga_p', 'ga_3-ga_cr', 'ga_b-ga_e');
  haken.push({ x: ave(35)[0], y: HAUS_GA.kino.dach + 1, z: ave(35)[1] }, { x: ave(15)[0], y: HAUS_GA.crown.dach + 1, z: ave(15)[1] }, { x: -161, y: HAUS_GA.zeitung.dach + 1, z: -26 });
}
// built on the pavement and in the parking lane: [u, metres before the building line, width, depth, height]
export const AUFBAU = [[2.2, 5.2, 5.6, 0.2, 1.0], [53, 5.9, 7, 0.2, 1.0], [23.4, 5.4, 4.4, 1.9, 2.3], [38, 5.2, 5.4, 2.1, 2.5]];
export const GRANDAVENUE = { id: 'grandavenue', x0: -172, x1: -94, z0: -33, nord: -81,   /* nord: Frau Aydin's flat lies beyond the block; detail is measured from there too */ z1: 31, h: 22, glas: true, plan, nah() {}, fern() {} };
export const lokalGA = lokal;
