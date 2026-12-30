// Brooklyn (Report.md, section 4): the first hand-made block, about 150 × 150 m, as plain data without graphics.
// x east, z south, metres. The road runs north under a green elevated railway that bends west over the crossing.
// West: bodega and brick houses with a courtyard behind them (second safe route). East: station, plaza, depot, river.
// kaesten: collision; netz/punkte: robots; haken/spiegel/magnet: surfaces for the heroes (hook points, ricochet, wall walk).
import { schraegerKasten } from './kollision.js';
import { Wegnetz } from './wegnetz.js';

export const GRENZE_B = { x0: -74, x1: 56.4, z0: -73, z1: 75 };
export const STRASSE_B = { halb: 6, geh: 11, querNord: -46, querSued: -34, gehNord: -51, gehSued: -29 };
export const BORD = 0.14;                                  // height of the pavement
export const HB = { unten: 6.3, deck: 7.7, halb: 4.3, stuetze: 4.0 };   // elevated railway: girder, ties, half width, columns off the line

// centre line of the railway: straight north, a quarter circle, then west along the cross street; far beyond both edges
export function bahnlinie(schritt = 1) {
  const p = [], R = 34, cx = 13.5 - R, cz = -6;
  for (let z = 230; z > cz; z -= schritt * 2) p.push({ x: 13.5, z });
  const n = Math.round(R * Math.PI / 2 / schritt);
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; p.push({ x: cx + Math.cos(a) * R, z: cz - Math.sin(a) * R }); }
  for (let x = cx - schritt * 2; x > -260; x -= schritt * 2) p.push({ x, z: cz - R });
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
  { id: 'eck', vorn: 'o', x: -11, z: 75, w: 13, d: 13, n: 4, farbe: '#a8412c', sims: '#2f4a3c', laden: 'wascherei', treppe: 2, tank: true },
  { id: 'bodega', vorn: 'o', x: -11, z: 62, w: 14, d: 13, n: 3, farbe: '#b5482f', sims: '#3a2f2a', laden: 'bodega', treppe: 1, offen: true, seite: 'r' },
  { id: 'buch', vorn: 'o', x: -11, z: 44, w: 14, d: 14, n: 4, farbe: '#96402f', sims: '#5a4632', laden: 'buch', treppe: 1, tank: true, seite: 'l' },
  { id: 'schmal', vorn: 'o', x: -11, z: 30, w: 12, d: 14, n: 3, farbe: '#c4683f', sims: '#33473f', laden: 'cafe', treppe: 0 },
  { id: 'musik', vorn: 'o', x: -11, z: 18, w: 16, d: 14, n: 5, farbe: '#8c3a2c', sims: '#6a5238', laden: 'musik', treppe: 2, tank: true, seite: 'lr' },
  { id: 'friseur', vorn: 'o', x: -11, z: 2, w: 14, d: 14, n: 3, farbe: '#b9563a', sims: '#2f4a3c', laden: 'friseur', treppe: 1 },
  { id: 'eckhaus', vorn: 'o', x: -11, z: -12, w: 17, d: 16, n: 4, farbe: '#a4452f', sims: '#3a2f2a', laden: 'pizza', treppe: 2, tank: true, seite: 'r' },
  // cross street, south side (fronts look north), west of a gap that opens the courtyard
  { id: 'q1', vorn: 'n', x: -33, z: -29, w: 14, d: 13, n: 3, farbe: '#bf6040', sims: '#5a4632', laden: 'lager', treppe: 1, seite: 'l' },
  { id: 'q2', vorn: 'n', x: -47, z: -29, w: 15, d: 13, n: 4, farbe: '#93402f', sims: '#33473f', laden: 'cafe', treppe: 1, tank: true },
  { id: 'q3', vorn: 'n', x: -62, z: -29, w: 15, d: 13, n: 3, farbe: '#ad4a32', sims: '#3a2f2a', laden: 'buch', treppe: 0 },
  // cross street, north side (fronts look south)
  { id: 'n1', vorn: 's', x: -27, z: -51, w: 16, d: 14, n: 5, farbe: '#a03f2c', sims: '#5a4632', laden: 'cafe', treppe: 1, tank: true, seite: 'r' },
  { id: 'n2', vorn: 's', x: -41, z: -51, w: 14, d: 14, n: 3, farbe: '#c06a44', sims: '#2f4a3c', laden: 'musik', treppe: 1 },
  { id: 'n3', vorn: 's', x: -58, z: -51, w: 17, d: 14, n: 4, farbe: '#8f3c2d', sims: '#3a2f2a', laden: 'wascherei', treppe: 2, tank: true },
  { id: 'n4', vorn: 's', x: -74, z: -51, w: 16, d: 14, n: 3, farbe: '#b5522f', sims: '#33473f', laden: 'lager', treppe: 1 },
  { id: 'o1', vorn: 's', x: 11, z: -51, w: 15, d: 14, n: 3, farbe: '#b14a30', sims: '#3a2f2a', laden: 'friseur', treppe: 1, tank: true, seite: 'l' },
  { id: 'o2', vorn: 's', x: 26, z: -51, w: 15, d: 14, n: 2, farbe: '#c56f48', sims: '#2f4a3c', laden: 'cafe', treppe: 0 },
  { id: 'o3', vorn: 's', x: 41, z: -51, w: 14, d: 14, n: 1, farbe: '#9a4230', sims: '#5a4632', laden: 'lager', treppe: 0, seite: 'r' },
  // behind the edges: only scenery, but the same houses, so no view ends in a grey box
  { id: 'k1', vorn: 'o', x: -11, z: -65, w: 16, d: 14, n: 4, farbe: '#a8472f', sims: '#3a2f2a', laden: 'buch', treppe: 1, tank: true, kulisse: true },
  { id: 'k2', vorn: 'o', x: -11, z: -81, w: 15, d: 14, n: 3, farbe: '#bc6242', sims: '#2f4a3c', laden: 'cafe', treppe: 1, kulisse: true },
  { id: 'k3', vorn: 'o', x: -11, z: -96, w: 16, d: 14, n: 5, farbe: '#94402e', sims: '#5a4632', laden: 'musik', treppe: 0, tank: true, kulisse: true },
  { id: 'k4', vorn: 'w', x: 11, z: -81, w: 16, d: 14, n: 4, farbe: '#b04c33', sims: '#5a4632', laden: 'cafe', treppe: 1, tank: true, kulisse: true },
  { id: 'k5', vorn: 'w', x: 11, z: -97, w: 16, d: 14, n: 3, farbe: '#9c4431', sims: '#3a2f2a', laden: 'buch', treppe: 1, kulisse: true },
  { id: 'k6', vorn: 'o', x: -11, z: 105, w: 15, d: 13, n: 4, farbe: '#9a4230', sims: '#33473f', laden: 'cafe', treppe: 1, tank: true, kulisse: true },
  { id: 'k7', vorn: 'o', x: -11, z: 90, w: 15, d: 13, n: 3, farbe: '#bd6040', sims: '#5a4632', laden: 'buch', treppe: 1, kulisse: true },
  { id: 'k8', vorn: 'n', x: 26, z: 104, w: 18, d: 14, n: 4, farbe: '#a8472f', sims: '#2f4a3c', laden: 'lager', treppe: 1, tank: true, kulisse: true },
  { id: 'k9', vorn: 'o', x: -88, z: -51, w: 26, d: 14, n: 4, farbe: '#a24330', sims: '#5a4632', laden: 'lager', treppe: 1, tank: true, kulisse: true },
  // the row that closes the courtyard to the west (it looks into the yard with its plain back walls)
  { id: 'h1', vorn: 'w', x: -46, z: -16, w: 22, d: 13, n: 3, farbe: '#9c4330', sims: '#3a2f2a', laden: 'lager', treppe: 1, seite: 'h', kulisse: true },
  { id: 'h2', vorn: 'w', x: -46, z: 6, w: 24, d: 13, n: 4, farbe: '#b9593a', sims: '#33473f', laden: 'lager', treppe: 1, tank: true, seite: 'h', kulisse: true },
  { id: 'h3', vorn: 'w', x: -46, z: 30, w: 22, d: 13, n: 3, farbe: '#8f3d2d', sims: '#5a4632', laden: 'lager', treppe: 1, seite: 'h', kulisse: true },
  { id: 'h4', vorn: 'w', x: -46, z: 52, w: 23, d: 13, n: 4, farbe: '#ac4a33', sims: '#3a2f2a', laden: 'lager', treppe: 1, tank: true, seite: 'h', kulisse: true },
];
// h-houses turn their backs to the yard: their fronts stand at x = -59
for (const h of HAEUSER) if (h.id[0] === 'h' && h.id.length === 2) h.x = -46 - h.d;

const RICHTUNG = { s: 0, o: Math.PI / 2, n: Math.PI, w: -Math.PI / 2 };
// rotation.y of a house and its box on the ground; local x runs along the front to the right (seen from the street), local +z out
export function lage(h) {
  const a = RICHTUNG[h.vorn], c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a));
  const welt = (x, z) => ({ x: h.x + x * c + z * s, z: h.z - x * s + z * c });
  const p = welt(0, 0), q = welt(h.w, -h.d);
  return { a, welt, x0: Math.min(p.x, q.x), x1: Math.max(p.x, q.x), z0: Math.min(p.z, q.z), z1: Math.max(p.z, q.z) };
}
export const H0 = 4.3, HS = 3.35;                          // ground floor, storey
export const hoehe = (h) => H0 + h.n * HS + 1.1;

// The depot (area E): walls with gates; [x0, x1, z0, z1, y0, y1]
export const DEPOT = { x0: 30, x1: 56, z0: 44, z1: 72, h: 9.5, tore: [[34, 39.5], [46.5, 52]], westtor: [54, 60], torH: 5.2, saeulen: [[39, 53], [47, 53], [39, 63], [47, 63]] };
export const STATION = { x0: 21, x1: 25, z0: 14, z1: 25 }; // stairs down to the subway, closed with a grille
export const BODEGA = { tuer: [6.2, 8.0], hinten: [9.6, 11.2], fenster: [[1.0, 5.6], [8.6, 13.0]] };   // local x on front/back wall

export const BAEUME = [[-8.6, 40.5], [-8.6, 26], [-8.6, 9], [-8.6, -7], [-8.6, -22], [19, -20], [28, -14], [38, -20], [49, -12], [30, 4], [42, 8], [52, 12], [31, 26], [42, 30], [52, 28], [50, -24], [18.6, 36], [-30, 34], [-38, 12], [-38, -8]];
export const LAMPEN = [[-7.2, 47], [-7.2, 18], [-7.2, -14], [-24, -52.2 + 5.6], [-52, -46.6], [-44, -33.2], [20, -27.4], [46, -32.6], [30, 15], [46, 20], [36, 38]];
export const KUGELN = [[20.6, 25.4], [25.4, 25.4], [20.6, 13.6], [25.4, 13.6]];   // globes at the subway entrance
// things from the kits (strasse.glb, dinge.glb): [model, x, z, turn]
export const DINGE_B = [
  ['obststand', -9.6, 60.2, Math.PI / 2], ['kiste_stapel', -9.9, 49.2, 0.3], ['briefkasten', -7.3, 34, Math.PI / 2], ['hydrant', -7.2, 52, 0], ['hydrant', 7.4, -27.5, 0],
  ['papierkorb', -7.4, 29, 0], ['papierkorb', 20, 9, 0], ['bank', 27, 20, 0], ['bank', 34, 33, Math.PI], ['bank', 47, 4, 0], ['bank', 54.6, -4, -Math.PI / 2], ['bank', 54.6, 18, -Math.PI / 2],
  ['zeitungsstand', 19.6, 30, Math.PI / 2], ['cafe_tisch', -9.2, 21.5, 0], ['cafe_tisch', -9.2, 25.6, 0.7], ['blumenkuebel', -9.9, 31, 0], ['blumenkuebel', -9.9, 13.6, 0], ['fahrradstaender', -7.6, -4, Math.PI / 2],
  ['muellsack_haufen', -7.6, 5, 0.6], ['muellsack_haufen', -27, 41, 1.6], ['kiste_stapel', -28, 24, 0.2], ['fass_gruppe', -43.6, 20, 0], ['palette', -42, -2, 0.4], ['rohrstapel', -41, 44, 0.1], ['kiste_holz', -26.6, 14, 0.2],
  ['briefkasten', -20, -51 + 1.4, 0], ['papierkorb', -34, -47.6, 0], ['hydrant', -48, -47.4, 0], ['blumenkuebel', 16, -49.8, 0], ['cafe_tisch', 31, -49, 0.4], ['muellsack_haufen', -60, -31, 0],
  ['fass', 32, 70, 0], ['kiste_stapel', 53, 69, 0], ['kiste_holz', 52.6, 65, 0.5], ['palette', 33, 63, 0], ['werkzeugkiste', 44, 70.6, Math.PI], ['bauzaun', -3, 73.6, 0], ['bauzaun', 1, 73.6, 0], ['bauzaun', 5, 73.6, 0],
];
// cover for fights (area D): concrete barriers and containers; [x, z, turn]
export const SPERREN = [[-3.4, 22, 0], [3.2, 22, 0], [-2.6, -10, 0.12], [3.4, -13, -0.1], [-20, -40, Math.PI / 2], [-38, -37.6, Math.PI / 2], [36, -40, Math.PI / 2], [30, -4, 0.5], [47.6, 10.5, 1.2], [24, -9, 0]];
export const BEETE = [[25, 1, 2.2, 8], [36, -1.6, 7, 2.2], [49.6, 22.5, 2.2, 6.5], [36, 30, 5, 2.2]];   // planters on the plaza [x, z, width, depth]
export const BRUNNEN = [40, 22, 2.6];                           // fountain [x, z, inner radius]
export const WAGEN_B = [28.4, 10.6, 0.5];                       // food cart
export const CONTAINER_B = [[45.5, -4.5, 0], [-36, 28, Math.PI / 2], [36.5, 51, Math.PI / 2]];
export const AUTOS_B = [['taxi', -3.5, 42, 1.5], ['limo', -4.7, 31, 1.57], ['transporter', -4.5, 2, -1.57], ['limo', 4.7, -2, 1.57], ['taxi', -30, -35.4, 0.02], ['gelaende', -58, -44.8, 3.13], ['polizei', 24, -36, 0.4]];
export const SEDAN = { taxi: '#eda60c', limo: '#2f5d78' };       // these are built here, the rest are the city's car models
const KIT = { kiste_stapel: [1.3, 1.3, 1.6], obststand: [2.4, 1.2, 1.1], zeitungsstand: [2.2, 1.6, 2.4], fass_gruppe: [1.6, 1.4, 1], rohrstapel: [3, 1.4, 1], kiste_holz: [1, 1, 1], muellsack_haufen: [1.4, 1.2, 0.8], bank: [1.7, 0.6, 0.5], briefkasten: [0.6, 0.6, 1.4], hydrant: [0.4, 0.4, 0.8], blumenkuebel: [1, 1, 0.8], fass: [0.6, 0.6, 0.95], cafe_tisch: [0.8, 0.8, 0.8] };

// scaffold with stairs (raised route C): deck 2.8 m high along the south pavement of the cross street
export const GERUEST = { x0: 32, x1: 42, z0: -33.4, z1: -30.2, h: 2.8, stufen: 7 };

let _p = null;
export function planeBrooklyn() {
  if (_p) return _p;
  const kaesten = [], B = GRENZE_B, S = STRASSE_B;
  const k = (x0, x1, z0, z1, y0, y1, extra = {}) => { const b = { x0, x1, z0, z1, y0, y1, ...extra }; kaesten.push(b); return b; };
  // pavements (a step the body climbs by itself)
  for (const [x0, x1, z0, z1] of [[-S.geh, -S.halb, S.gehSued, B.z1], [S.halb, 57, S.querSued, B.z1], [-S.geh, -S.halb, S.querSued, S.gehSued], [B.x0, -S.geh, S.querSued, S.gehSued], [B.x0, -S.halb, S.gehNord, S.querNord], [S.halb, 57, S.gehNord, S.querNord], [-S.geh, -S.halb, B.z0, S.gehNord], [S.halb, S.geh, B.z0, S.gehNord], [-46, -S.geh, S.gehSued, B.z1]]) k(x0, x1, z0, z1, -1, BORD, { tritt: true });
  // houses; the bodega is open: four walls with doors and a ceiling
  for (const h of HAEUSER) {
    const l = lage(h);
    if (!h.offen) { k(l.x0, l.x1, l.z0, l.z1, 0, hoehe(h), { haus: true, art: 'ziegel' }); continue; }
    const wand = (x0, x1, z0, z1, y0 = 0, y1 = H0) => { const p = l.welt(x0, z0), q = l.welt(x1, z1); k(Math.min(p.x, q.x), Math.max(p.x, q.x), Math.min(p.z, q.z), Math.max(p.z, q.z), y0, y1, { haus: true, art: 'ziegel' }); };
    const [t0, t1] = BODEGA.tuer, [r0, r1] = BODEGA.hinten;
    wand(0, t0, -0.4, 0); wand(t1, h.w, -0.4, 0); wand(t0, t1, -0.4, 0, 2.8);
    wand(0, r0, -h.d, -h.d + 0.4); wand(r1, h.w, -h.d, -h.d + 0.4); wand(r0, r1, -h.d, -h.d + 0.4, 2.6);
    wand(0, 0.4, -h.d, 0); wand(h.w - 0.4, h.w, -h.d, 0); wand(0, h.w, -h.d, 0, H0 - 0.35, hoehe(h));
    wand(1.2, 5.2, -4.4, -3.6, 0, 1.15);                                   // counter
    wand(9.0, 12.6, -4.2, -3.4, 0, 1.7); wand(9.0, 12.6, -7.6, -6.8, 0, 1.7); wand(1.2, 5.2, -9.4, -8.6, 0, 1.7);   // shelves
  }
  // courtyard: walls to the south and at the gap to the cross street, passage beside the bodega stays open
  k(-46, -24, 74, 75, 0, 5, { mauer: true });
  // depot
  const D = DEPOT, dk = (x0, x1, z0, z1, y0 = 0, y1 = D.h) => k(x0, x1, z0, z1, y0, y1, { haus: true, art: 'ziegel' });
  let x = D.x0; for (const [a, b] of D.tore) { dk(x, a, D.z0, D.z0 + 0.5); dk(a, b, D.z0, D.z0 + 0.5, D.torH); x = b; } dk(x, D.x1, D.z0, D.z0 + 0.5);
  dk(D.x0, D.x0 + 0.5, D.z0, D.westtor[0]); dk(D.x0, D.x0 + 0.5, D.westtor[1], D.z1); dk(D.x0, D.x0 + 0.5, D.westtor[0], D.westtor[1], D.torH);
  dk(D.x0, D.x1, D.z1 - 0.5, D.z1); dk(D.x1 - 0.5, D.x1, D.z0, D.z1); dk(D.x0, D.x1, D.z0, D.z1, D.h - 0.4, D.h + 0.6);
  const spiegel = [], haken = [], magnet = [];
  for (const [sx, sz] of D.saeulen) k(sx - 0.35, sx + 0.35, sz - 0.35, sz + 0.35, 0, D.h, { art: 'stahl', stahl: true });
  // railway: columns, deck
  const linie = bahnlinie(), stuetzen = []; let naechste = 5;
  for (const q of linie) {
    if (q.s < naechste) continue; naechste += 12.2;
    for (const sd of [-1, 1]) {
      const cx = q.x + q.nx * sd * HB.stuetze, cz = q.z + q.nz * sd * HB.stuetze;
      // never in the carriageway: columns slide out along the crossbeam to the kerb
      const st = { x: cx, z: cz, a: Math.atan2(q.dz, q.dx), sd, q: sd * HB.stuetze, nx: q.nx, nz: q.nz, s: q.s };
      const aufFahrbahn = (px, pz) => (Math.abs(px) < S.halb + 0.7) || (pz < S.querSued + 0.7 && pz > S.querNord - 0.7);
      if (Math.abs(cx) < 80 && Math.abs(cz) < 80) for (let e = 0; e < 14 && aufFahrbahn(st.x, st.z); e += 0.5) { st.q = sd * (HB.stuetze + e); st.x = q.x + q.nx * st.q; st.z = q.z + q.nz * st.q; }
      if (aufFahrbahn(st.x, st.z) && Math.abs(st.x) < 80) continue;
      if (st.z < 90 && st.x > -90) {
        // keep them out of houses: no column inside a wall
        if (HAEUSER.some((h) => { const l = lage(h); return st.x > l.x0 - 0.5 && st.x < l.x1 + 0.5 && st.z > l.z0 - 0.5 && st.z < l.z1 + 0.5; })) continue;
        const b = schraegerKasten(st.x, st.z, 0.72, 0.72, st.a, 0, HB.unten, { stuetze: true, art: 'stahl', stahl: true }); kaesten.push(b);
        const innen = -Math.sign(st.q), n = { x: q.nx * innen, y: 0, z: q.nz * innen };
        haken.push({ x: st.x + n.x * 0.7, y: 5.2, z: st.z + n.z * 0.7, r: 9 });
        spiegel.push({ x: st.x, y: 2.4, z: st.z, n, b: 0.72, h: 4.8 }); magnet.push({ x: st.x, y: 3.1, z: st.z, n, b: 0.72, h: 6.2 });
      }
      stuetzen.push(st);
    }
  }
  for (let i = 0; i + 6 < linie.length; i += 6) {
    const a = linie[i], b = linie[i + 6]; if (Math.max(a.z, b.z) > 95 || Math.min(a.x, b.x) < -95) continue;
    kaesten.push(schraegerKasten((a.x + b.x) / 2, (a.z + b.z) / 2, Math.hypot(b.x - a.x, b.z - a.z) + 0.6, HB.halb * 2, Math.atan2(b.z - a.z, b.x - a.x), HB.unten, HB.deck + 0.5, { viadukt: true, art: 'stahl' }));
    magnet.push({ x: (a.x + b.x) / 2, y: HB.unten, z: (a.z + b.z) / 2, n: { x: 0, y: -1, z: 0 }, b: HB.halb * 2, h: Math.hypot(b.x - a.x, b.z - a.z) });
  }
  // station stairs: railings all round, the opening closed with a grille
  const T = STATION;
  k(T.x0, T.x1, T.z0, T.z1, 0, 1.35, { gitter: true });
  // cover, containers, steel wall for the first ricochet
  for (const [bx, bz, a] of SPERREN) kaesten.push(schraegerKasten(bx, bz, 3.2, 0.7, a, 0, 1.15, { deckung: true, art: 'beton' }));
  for (const [cx, cz, a] of CONTAINER_B) { const quer = Math.abs(Math.sin(a)) > 0.5, hx = quer ? 1.25 : 3, hz = quer ? 3 : 1.25; k(cx - hx, cx + hx, cz - hz, cz + hz, 0, 2.6, { container: true, art: 'stahl', stahl: true }); spiegel.push({ x: cx + (quer ? hx : 0), y: 1.3, z: cz + (quer ? 0 : hz), n: { x: quer ? 1 : 0, y: 0, z: quer ? 0 : 1 }, b: 6, h: 2.6 }); }
  for (const [bx, bz, w, d] of BEETE) k(bx - w / 2, bx + w / 2, bz - d / 2, bz + d / 2, 0, BORD + 1.05, { deckung: true, art: 'beton' });
  for (let i = 0; i < 4; i++) kaesten.push(schraegerKasten(BRUNNEN[0], BRUNNEN[1], BRUNNEN[2] * 2, BRUNNEN[2] * 0.83, i * Math.PI / 4, 0, BORD + 0.74, { deckung: true, art: 'beton' }));
  k(BRUNNEN[0] - 0.7, BRUNNEN[0] + 0.7, BRUNNEN[1] - 0.7, BRUNNEN[1] + 0.7, 0, 4, { art: 'beton' });
  kaesten.push(schraegerKasten(WAGEN_B[0], WAGEN_B[1], 2, 1.1, -WAGEN_B[2], 0, BORD + 1.3, { deckung: true }));
  for (const [typ, cx, cz, a] of AUTOS_B) if (SEDAN[typ]) kaesten.push(schraegerKasten(cx, cz, 5.2, 1.9, -a, 0, 1, { deckung: true, art: 'stahl', stahl: true }), schraegerKasten(cx - 0.33 * Math.cos(a), cz + 0.33 * Math.sin(a), 2.1, 1.5, -a, 1, 1.46, { art: 'stahl', stahl: true }));
  for (const [bx, bz] of BAEUME) k(bx - 0.28, bx + 0.28, bz - 0.28, bz + 0.28, 0, 4, { baum: true });
  for (const [lx, lz] of LAMPEN) k(lx - 0.14, lx + 0.14, lz - 0.14, lz + 0.14, 0, 4.6, { laterne: true });
  for (const [n, dx, dz, a] of DINGE_B) { const g = KIT[n]; if (g) kaesten.push(schraegerKasten(dx, dz, g[0], g[1], -a, 0, BORD + g[2], { ding: true, deckung: g[2] > 0.9 })); }
  // scaffold: steps up at both ends
  const G = GERUEST, tr = 0.6;
  k(G.x0, G.x1, G.z0, G.z1, G.h - 0.25, G.h, { tritt: true, hochpunkt: true });
  for (let i = 0; i < G.stufen - 1; i++) { const y = BORD + (G.h - BORD) * (i + 1) / G.stufen, o = (G.stufen - 1 - i) * tr; for (const [a, b] of [[G.x0 - o, G.x0 - o + tr], [G.x1 + o - tr, G.x1 + o]]) k(a, b, G.z0 + 0.6, G.z1 - 0.6, y - 0.3, y, { tritt: true }); }
  haken.push({ x: 43, y: 7.4, z: 44.2, r: 9 }, { x: 37, y: 8.4, z: 58, r: 9 }, { x: 49, y: 8.4, z: 58, r: 9 });
  // edges
  k(B.x0 - 1, B.x0, -60, -20, -2, 12, { rand: true }); k(B.x0, 60, B.z1, B.z1 + 1, -2, 12, { rand: true }); k(B.x1, B.x1 + 1, -60, 80, -2, 12, { rand: true }); k(-12, 12, B.z0 - 1, B.z0, -2, 12, { rand: true });

  const netz = new Wegnetz({
    s: [0, 71], a: [0, 52], b: [0, 34], c: [0, 14], d: [0, -6], e: [0, -24], x: [0, -40], n: [0, -58], n2: [0, -70],
    p0: [-9, 46], p1: [-26, 46], h1: [-33, 46], h2: [-33, 20], h3: [-34, 0], h4: [-30, -20], g: [-30, -26], w1: [-30, -40], w2: [-50, -40], w3: [-70, -40],
    t0: [-9, 54.9], t1: [-17.5, 54.6], t2: [-22, 51.4], t3: [-27, 51.4],
    o1: [18, -40], o2: [34, -44], o3: [52, -40], pl1: [18, -10], pl2: [34, -10], pl3: [47, 2], pl4: [35, 14], pl5: [28, 36], pl6: [46, 38], m1: [10, 34], m2: [18, 30], d1: [36.7, 48], d2: [43, 58], d3: [49.2, 48], d4: [27, 57], d5: [10, 60], m3: [9, 5],
  }, ['s-a-b-c-d-e-x-n-n2', 'a-p0-p1-h1-h2-h3-h4-g-w1', 'x-w1-w2-w3', 'a-t0-t1-t2-t3-h1', 'x-o1-o2-o3', 'e-pl1-o1', 'pl1-pl2-pl3-pl4-pl5', 'pl3-o3', 'pl5-pl6-d3-d2-d1-pl5', 'b-m1-m2-pl5', 'd2-d4-d5-a', 'c-m3-pl1', 'pl5-d4'], 5);
  const inKasten = (p, r = 0.7) => kaesten.some((b) => {
    if (b.tritt || b.rand || b.y0 > 2 || b.y1 < 0.3) return false;
    if (b.dreh === undefined) return p.x > b.x0 - r && p.x < b.x1 + r && p.z > b.z0 - r && p.z < b.z1 + r;
    const rx = p.x - b.cx, rz = p.z - b.cz; return Math.abs(rx * b.c + rz * b.s) < b.hw + r && Math.abs(-rx * b.s + rz * b.c) < b.hd + r;
  });
  const autos = AUTOS_B.map(([, ax, az, a]) => ({ x: ax, z: az, a }));
  const punkte = netz.punkte(5).filter((p) => p.x > B.x0 + 3 && p.x < B.x1 - 2 && p.z > B.z0 + 3 && p.z < B.z1 - 3 && !inKasten(p) && autos.every((a) => Math.hypot(a.x - p.x, a.z - p.z) > 3.4) && Math.hypot(p.x - 1.5, p.z - 68) > 12);
  // parts for the minimap (same words as lichtgrau.js)
  const teile = [{ art: 'boden', umriss: [{ x: B.x0, z: B.z0 }, { x: 57, z: B.z0 }, { x: 57, z: B.z1 }, { x: B.x0, z: B.z1 }] }, { art: 'strasse', punkte: [{ x: 0, z: B.z1 }, { x: 0, z: B.z0 }], breite: 12 }, { art: 'strasse', punkte: [{ x: B.x0, z: -40 }, { x: 57, z: -40 }], breite: 12 }];
  const ziele = { station: { x: 19, z: 20 }, bodega: { x: -17.5, z: 54.6 }, kurve: { x: 0, z: -24 }, platz: { x: 35, z: 14 }, depot: { x: 43, z: 58 }, gleise: { x: 0, z: -68 }, hof: { x: -33, z: 20 } };
  _p = { teile, kaesten, netz, punkte, inKasten, grenze: { ...B }, start: { x: 1.5, z: 68, blick: { x: -0.5, z: 0 } }, stuetzen, linie, haken, spiegel, magnet, ziele, innen: [] };
  return _p;
}
