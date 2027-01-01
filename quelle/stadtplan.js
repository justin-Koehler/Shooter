// The city round Station 9 (31 Dec: cut to its core, about 285 x 250 m, round the hand-made block of Fulton Avenue), without
// graphics. Same coordinates as brooklynplan.js: x east, z south, metres; north is -z. Opens with ?stadt=brooklyn&karte=gross.
// What stands where is data in stadtdaten.js; here it gets its ground, its walls and its collision.
import { schraegerKasten } from './kollision.js';
import { wagenFuer, wagenKaesten } from './fahrzeugkasten.js';
import { TEILE } from './stadtteile.js';
import { festeKaesten } from './stadt_viertelzeichen.js';
import { GAENGE_GA } from './stadt_grandavenue.js';
import { UFER_BAEUME, uferX, UZ0, UZ1 } from './stadt_ufer.js';
import { GEH, BORDSTEIN, strassenHoehe, schneide, seiten, versetzt, drin, flaeche } from './gelaende.js';
import { legeBahn } from './stadt_bahn.js';
import { MASS } from './stadt_leben.js';
import { spurenKaesten } from './stadt_spuren_plan.js';
import { WOHNUNGEN, planMyrtle } from './wohnung.js';
import { BLOECKE as ROH, HAEUSER, EIGEN, DINGE, LEBENDINGE, MARKISEN } from './stadtdaten.js';

export const KARTE = { gross: false };                                                // set before anything is built (setzeGross in brooklynplan.js)
export const GRENZE_S = { x0: -189, x1: 124, z0: -134, z1: 128, deck: 7.5 };   // how far one gets: the facades across the outer streets, the building sites (stadt_rand.js), the pier; above deck only a train goes on
export const BORD_S = 0.14, GEH_S = 4;
export const KERN = { x0: -85, x1: 57.4, z0: -75, z1: 75, suedOst: 128 };          // what brooklynplan.js covers (in the south-east down to suedOst)
// carriageways [axis: 'x' = runs along z at x = pos, pos, half width, from, to, name]
export const STRASSEN = [
  ['x', 0, 6, -125, 115, 'Fulton Avenue'], ['x', -90, 5, -125, 115, 'Station Street'], ['x', -180, 5, -125, 115, 'Willow Street'],
  ['z', -40, 6, -180, 57, 'Water Street'], ['z', -125, 5, -180, 57, 'Myrtle Avenue'], ['z', 36, 5, -180, -90, 'Orange Street'], ['z', 115, 5, -180, 0, 'Depot Road'],
];
// the diagonal: [name, half width, points]
export const DIAGONALEN = [['Grand Avenue', 8, [[-180, 36], [-90, -125]]]];
// land: everything else inside the borders is water (the shore park east of x 57.4 is stadt_ufer.js)
export const LAND = [[-430, 57.4, -420, 380]];
export const VIERTEL = { station: { name: 'Station 9', farbe: '#e0563c' }, heights: { name: 'The Heights', farbe: '#e39a68' } };

// kinds of buildings: w along the front, d deep, h to the roof; everything else is for the picture (stadthaus.js)
const H0 = 4.3, HS = 3.35, Z = ['#c8745a', '#d9583f', '#9a4650', '#dda070', '#c9503f', '#e39a68', '#b8443c', '#d98a62', '#93402f', '#c98068', '#8a5068', '#d9946c'], SI = ['#176a70', '#3a3558', '#6a3f52', '#1f5a78'];
export const ARTEN = {};
const laeden = ['wascherei', 'buch', 'cafe', 'pizza', 'friseur', 'apotheke', 'eule', 'musik', 'fisch', 'rad'];
for (let i = 0; i < 12; i++) { const n = [3, 4, 2, 5, 3, 4, 3, 5, 2, 4, 3, 4][i]; ARTEN['z' + i] = { art: 'ziegel', w: [13, 15, 12, 16, 11, 14, 15, 13, 14, 12, 16, 13][i], d: 13, n, h: H0 + n * HS + 0.6, farbe: Z[i], sims: SI[i % 4], laden: laeden[i % 10], treppe: i % 3, tank: i % 3 === 0, eingang: i % 2 === 0, erker: i % 5 === 4 ? 1 : 0, seite: i % 2 ? 'lr' : '', terrasse: n === 2 }; }
for (let i = 0; i < 8; i++) { const n = [3, 3, 4, 3, 2, 3, 4, 3][i]; ARTEN['b' + i] = { art: 'braun', w: [7.5, 8, 8.5, 7, 9, 8, 7.5, 8.5][i], d: 12, n, h: 1.5 + n * HS + 0.7, farbe: ['#9a4a3a', '#8a5a48', '#b8664a', '#7d4650', '#c98a68', '#a85a48', '#94503a', '#d0a080'][i], sims: SI[(i + 1) % 4], tuer: ['#14606a', '#7a2f3a', '#1f3f5a', '#c98a2c'][i % 4] }; }
for (let i = 0; i < 8; i++) { const n = [14, 22, 11, 28, 17, 9, 24, 13][i]; ARTEN['t' + i] = { art: 'turm', w: [26, 24, 30, 26, 22, 34, 24, 28][i], d: [26, 24, 24, 26, 24, 22, 26, 24][i], n, h: 5.5 + n * 3.6, farbe: ['#d8c0a8', '#5f8fb0', '#c8765a', '#8fa8c8', '#e0cdb4', '#b8584a', '#4f7f98', '#cfb59c'][i], glas: i % 2, stil: i % 4 }; }
for (let i = 0; i < 4; i++) ARTEN['f' + i] = { art: 'fabrik', w: [36, 28, 44, 24][i], d: [22, 20, 24, 18][i], n: 1, h: [11, 9, 13, 8][i], farbe: ['#a8523f', '#8d8f98', '#93402f', '#5f7f88'][i], schlot: i % 2 === 0 };

// the house under Myrtle Apartment (wohnung.js): like z4, but the flat stands on its roof and its fire escape is a real one
ARTEN.myrtle = { ...ARTEN.z4, wohnung: true, treppe: 0, erker: 0, ohneSims: true };   // ohneSims: the cornice would stand in the room; myrtle_bild.js draws its own

// a kind with another number of floors: 'z3_6' is z3 with six (same footprint; phase 2, uneven roofline)
for (const id of new Set(HAEUSER.map((h) => h[0]))) if (!ARTEN[id]) { const [k, n] = id.split('_'), A = ARTEN[k], hs = (A.h - A.n * HS); ARTEN[id] = { ...A, n: +n, h: hs + n * HS, terrasse: +n === 2, tank: A.tank || +n >= 6 }; }

// blocks: a rectangle between kerbs, or what the diagonal left of it; hang: not on level ground or not a rectangle
// (drawn and walked on through hoeheBei), hof: height of the terrace inside
export const BLOECKE = ROH.map((b) => ({ ...b, gaenge: (b.gaenge || []).map((g) => ({ ...g })) }));
const HANG = BLOECKE.filter((b) => b.hang), MUSTER = BLOECKE.find((b) => b.art === 'muster').nr;
BLOECKE[MUSTER].gaenge = GAENGE_GA;
// height one stands on: carriageway, pavement, ramp of a passage or terrace. Outside the hill and the cut blocks: 0 (the pavements there are boxes)
export function hoeheBei(x, z) {
  for (const b of HANG) { if (x < b.x0 - GEH || x > b.x1 + GEH || z < b.z0 - GEH || z > b.z1 + GEH) continue; let d = -Infinity; for (const s of b.S || (b.S = seiten(b.P))) d = Math.max(d, (x - s.a[0]) * s.nx + (z - s.a[1]) * s.nz); if (d > GEH) continue; if (d > 0) return strassenHoehe(x, z) + BORDSTEIN;
    for (const g of b.gaenge || []) { const u = (x - g.x) * g.dx + (z - g.z) * g.dz, t = -((x - g.x) * g.nx + (z - g.z) * g.nz); if (u > 0 && u < g.b && t >= 0 && t < g.t) return g.y + (b.hof - g.y) * t / g.t; } return b.hof; }
  return strassenHoehe(x, z);
}
export const STREIFEN = { park: [57.4, 90, UZ0, UZ1] };   // no blocks: the park on the river

// the gate of the playground, where a stair is needed: [filling, x, z]
const TORE = [['spielplatz', -135, 45]];
const innen = (k, x, z) => { if (k.dreh === undefined) return x > k.x0 && x < k.x1 && z > k.z0 && z < k.z1; const rx = x - k.cx, rz = z - k.cz; return Math.abs(rx * k.c + rz * k.s) < k.hw && Math.abs(-rx * k.s + rz * k.c) < k.hd; };
// a prism over a polygon as boxes: slices across its longest side
const prisma = (P, fn) => { const s = [...seiten(P)].sort((p, q) => q.l - p.l)[0], U = P.map(([x, z]) => (x - s.a[0]) * s.dx + (z - s.a[1]) * s.dz), u0 = Math.min(...U), u1 = Math.max(...U), n = Math.ceil((u1 - u0) / 2.2), m = s.a[0] * s.dx + s.a[1] * s.dz; for (let i = 0; i < n; i++) { const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n; let Q = schneide(P, -s.dx, -s.dz, -(m + a)); Q = Q && schneide(Q, s.dx, s.dz, m + b); if (!Q) continue; const V = Q.map(([x, z]) => -((x - s.a[0]) * s.nx + (z - s.a[1]) * s.nz)), mitteU = (a + b) / 2, h = Math.max(0.3, flaeche(Q) / (b - a)), v0 = Math.min(...V); fn(s.a[0] + s.dx * mitteU - s.nx * (v0 + h / 2), s.a[1] + s.dz * mitteU - s.nz * (v0 + h / 2), b - a + 0.02, h, -s.w); } };
// how much higher than level ground a landmark stands: the terrace of its block
export const teilHoehe = (T) => { const x = (T.x0 + T.x1) / 2, z = (T.z0 + T.z1) / 2, b = HANG.find((q) => q.hof > 0.2 && x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1); return b ? b.hof - BORDSTEIN : 0; };

let _s = null;
// everything that stands in the city: { art, x, z, a, block, s } with x/z the left end of the front (houses) or the middle (things)
export function stadtplan() {
  if (_s) return _s;
  const haeuser = HAEUSER.map(([art, x, z, a, s, block]) => ({ art, x, z, a, s, block })), eigen = EIGEN.map((e) => ({ ...e })), mauern = [], treppen = [];
  const dinge = DINGE.map(([art, x, z, a, y]) => ({ art, x, z, a, y }));
  for (const [x, z, g] of UFER_BAEUME) dinge.push({ art: 'baum', x, z, a: x * 7 % 6, y: 0.17, g });
  const kaesten = [];   // [x0, x1, z0, z1, y0, y1, extra] in world space, turned ones as { ... } from the picture's side
  // everything stands on its ground: houses at the height of their door, things where they are
  for (const h of haeuser) { const A = ARTEN[h.art], c = Math.cos(h.a), s = Math.sin(h.a), w = A.w * h.s; h.y = strassenHoehe(h.x + c * w / 2 + s * 0.6, h.z - s * w / 2 + c * 0.6); }
  for (const h of haeuser) { const A = ARTEN[h.art], c = Math.round(Math.cos(h.a)), s = Math.round(Math.sin(h.a)), p = [h.x, h.z], q = [h.x + A.w * h.s * c - A.d * s, h.z - A.w * h.s * s - A.d * c]; if (Math.abs(Math.sin(h.a * 2)) > 0.01) { const C = Math.cos(h.a), Q = Math.sin(h.a), w = A.w * h.s; h.box = schraegerKasten(h.x + C * w / 2 - Q * A.d / 2, h.z - Q * w / 2 - C * A.d / 2, w, A.d, -h.a, h.y - 9, h.y + A.h, { haus: true, art: 'ziegel' }); kaesten.push(h.box); continue; } h.box = { x0: Math.min(p[0], q[0]), x1: Math.max(p[0], q[0]), z0: Math.min(p[1], q[1]), z1: Math.max(p[1], q[1]), y0: h.y ? h.y - 9 : 0, y1: h.y + A.h, haus: true, art: 'ziegel' }; kaesten.push(h.box); }
  legeBahn(STRASSEN, haeuser.map((h) => h.box));
  for (const d of dinge) { const Y = d.y > 0.2 ? d.y - (d.art.startsWith('auto') ? 0 : BORDSTEIN) : 0; if (d.art === 'baum') kaesten.push({ x0: d.x - 0.28, x1: d.x + 0.28, z0: d.z - 0.28, z1: d.z + 0.28, y0: Y, y1: Y + 4, baum: true }); else if (d.art === 'lampe') kaesten.push({ x0: d.x - 0.14, x1: d.x + 0.14, z0: d.z - 0.14, z1: d.z + 0.14, y0: Y, y1: Y + 4.6, laterne: true }); else if (d.art.startsWith('auto')) kaesten.push(...wagenKaesten(wagenFuer(viertelBei(d.x, d.z), d.x, d.z).typ, d.x, d.z, d.a, Y, { deckung: true, art: 'stahl', stahl: true })); }
  for (const e of eigen) { e.y1 = e.y + (e.h || H0 + e.n * HS + 0.6); prisma(e.P, (x, z, w, t, a) => kaesten.push(schraegerKasten(x, z, w, t, a, e.y - 9, e.y1, { haus: true, art: 'ziegel' }))); }
  // walls where a terrace and its street are not on one height; at the gates a stair on the lower side
  for (const b of HANG) for (const s of b.art === 'muster' ? [] : seiten(b.P)) {
    const n = Math.max(1, Math.round(s.l / 2)); for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * s.l / n, x = s.a[0] + s.dx * u, z = s.a[1] + s.dz * u, y = strassenHoehe(x + s.nx * 0.4, z + s.nz * 0.4) + BORDSTEIN, h = Math.abs(y - b.hof), gang = (b.gaenge || []).some((g) => { const v = (x - g.x) * g.dx + (z - g.z) * g.dz; return Math.abs((x - g.x) * g.nx + (z - g.z) * g.nz) < 0.1 && v > -0.2 && v < g.b + 0.2; });
      const T = TORE.find((q) => q[0] === b.art && Math.hypot(q[1] - x, q[2] - z) < 1.6), zu = [0.7, 2.6].some((e) => { const p = x - s.nx * e, q = z - s.nz * e; return haeuser.some((g) => g.block === b.nr && innen(g.box, p, q)) || eigen.some((g) => g.block === b.nr && drin(g.P, p, q)); });
      if (h < 0.35 || gang || zu) { continue; }
      if (T) { if (!T.da) { T.da = true; const unten = y < b.hof ? 1 : -1, st = Math.ceil(h / 0.3), ho = h / st, tief = Math.min(0.42, 3.7 / st), t = { x: T[1], z: T[2], w: s.w, unten, st, ho, tief, oben: Math.max(y, b.hof), b: 3.2 }; treppen.push(t); for (let k = 0; k < st - 1; k++) { const e = unten * (k + 0.5) * tief; kaesten.push(schraegerKasten(T[1] + s.nx * e, T[2] + s.nz * e, 3.2, tief + 0.02, -s.w, Math.min(y, b.hof) - 1, t.oben - (k + 1) * ho, { tritt: true, art: 'beton' })); } } continue; }
      const oben = Math.max(y, b.hof), l = s.l / n; kaesten.push(schraegerKasten(x - s.nx * 0.15, z - s.nz * 0.15, l + 0.04, 0.34, -s.w, Math.min(y, b.hof) - 2, oben, { haus: h > 2.5, art: 'beton', deckung: h <= 2.5 })); if (h > 0.9) kaesten.push(schraegerKasten(x - s.nx * 0.15, z - s.nz * 0.15, l + 0.04, 0.12, -s.w, oben, oben + 1, { gitter: true, art: 'stahl', stahl: true }));
      const Y = (e) => strassenHoehe(s.a[0] + s.dx * e + s.nx * 0.4, s.a[1] + s.dz * e + s.nz * 0.4) + BORDSTEIN; mauern.push({ a: [x - s.dx * l / 2, z - s.dz * l / 2], b: [x + s.dx * l / 2, z + s.dz * l / 2], ya: Y(u - l / 2), yb: Y(u + l / 2), hof: b.hof, nx: s.nx, nz: s.nz, gel: h > 0.9 });
    } }
  planMyrtle(WOHNUNGEN.myrtle, (x0, x1, z0, z1, y0, y1, e) => kaesten.push({ x0, x1, z0, z1, y0, y1, ...e }));
  for (const [x0, x1, z0, z1] of platten()) kaesten.push({ x0, x1, z0, z1, y0: -1, y1: BORD_S, tritt: true });
  // the edge of the map: the facades across the outer streets, and across the park in the north and south
  const G = GRENZE_S, w = (x0, x1, z0, z1) => kaesten.push({ x0, x1, z0, z1, y0: -2, y1: 26, rand: true });
  w(G.x0, G.x1, G.z0 - 1, G.z0); w(G.x1, G.x1 + 1, G.z0, G.z1);
  // west and south: open above the deck where the elevated railway leaves the crop (Water Street, Fulton Avenue)
  w(G.x0 - 1, G.x0, G.z0, -46); w(G.x0 - 1, G.x0, -34, G.z1); w(G.x0, 7.5, G.z1, G.z1 + 1); w(19.5, G.x1, G.z1, G.z1 + 1);
  for (const [x0, x1, z0, z1] of [[G.x0 - 1, G.x0, -46, -34], [7.5, 19.5, G.z1, G.z1 + 1]]) kaesten.push({ x0, x1, z0, z1, y0: -2, y1: 6.3, rand: true });
  const leben = { dinge: LEBENDINGE.map((d) => ({ ...d })), markisen: MARKISEN.map((d) => ({ ...d })) };
  for (const d of leben.dinge) { const [w, t, h] = MASS[d.art]; kaesten.push(schraegerKasten(d.x, d.z, w, t, -d.a, d.y - 0.3, d.y + h, { ding: true, deckung: h > 0.9 })); }
  kaesten.push(...spurenKaesten((x, z) => Math.max(hoeheBei(x, z), BORD_S)));
  const haken = [], knoten = {}, kanten = [], k = (x0, x1, z0, z1, y0, y1, extra = {}) => { const b = { x0, x1, z0, z1, y0, y1, ...extra }; kaesten.push(b); return b; }, schraeg = (x, z, w, t, a, y0, y1, extra = {}) => { kaesten.push(schraegerKasten(x, z, w, t, -a, y0, y1, extra)); };   // a: rotation.y
  for (const T of TEILE) if (T.plan) { const y = teilHoehe(T); if (!y) { T.plan({ k, schraeg, haken, knoten, kanten, prisma, hoehe: hoeheBei }); continue; } const hk = []; T.plan({ k: (x0, x1, z0, z1, y0, y1, e) => k(x0, x1, z0, z1, y0 + y - (y0 < 0.2 ? 1 : 0), y1 + y, e), schraeg: (x, z, w, t, a, y0, y1, e) => schraeg(x, z, w, t, a, y0 + y - (y0 < 0.2 ? 1 : 0), y1 + y, e), haken: hk, knoten, kanten }); haken.push(...hk.map((q) => ({ ...q, y: q.y + y }))); }
  kaesten.push(...festeKaesten());
  return (_s = { leben, eigen, mauern, treppen, haeuser, dinge, kaesten, haken, knoten, kanten, bloecke: BLOECKE, anzahl: BLOECKE.length + 3 });
}
// the network for traffic and people: middle lines with heights every 8 m, crossings, and the pavements as rings round the blocks
export function verkehrsnetz() {
  const linie = (L) => { const A = []; L.forEach((p, i) => { const q = L[i + 1]; if (!q) { A.push(p); return; } const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 8)); for (let k = 0; k < n; k++) A.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); }); return A; }, hoch = (dy) => ([x, z]) => [x, strassenHoehe(x, z) + dy, z];
  const roh = [...STRASSEN.map(([ax, p, halb, v, b, name]) => ({ name, halb, L: ax === 'x' ? [[p, v], [p, b]] : [[v, p], [b, p]] })), ...DIAGONALEN.map(([name, halb, L]) => ({ name, halb, L }))], kreuzungen = [];
  const teile = roh.flatMap((s, i) => s.L.slice(1).map((b, k) => ({ i, a: s.L[k], b }))); for (const s of teile) for (const t of teile) { if (t.i <= s.i) continue; const ux = s.b[0] - s.a[0], uz = s.b[1] - s.a[1], vx = t.b[0] - t.a[0], vz = t.b[1] - t.a[1], D = ux * vz - uz * vx; if (Math.abs(D) < 1) continue; const wx = t.a[0] - s.a[0], wz = t.a[1] - s.a[1], p = (wx * vz - wz * vx) / D, q = (wx * uz - wz * ux) / D, e1 = 9 / Math.hypot(ux, uz), e2 = 9 / Math.hypot(vx, vz); if (p < -e1 || p > 1 + e1 || q < -e2 || q > 1 + e2) continue; const x = s.a[0] + ux * p, z = s.a[1] + uz * p, r = Math.max(roh[s.i].halb, roh[t.i].halb) + 4, k = kreuzungen.find((c) => Math.hypot(c.x - x, c.z - z) < 9); if (k) k.r = Math.max(k.r, r, Math.hypot(k.x - x, k.z - z) + r - 2); else kreuzungen.push({ x, y: strassenHoehe(x, z), z, r, ampel: roh[s.i].halb + roh[t.i].halb > 10 }); }
  return { strassen: roh.map(({ name, halb, L }) => ({ name, punkte: linie(L).map(hoch(0)), halb, spuren: 2, einbahn: false })), kreuzungen, gehwege: BLOECKE.filter((b) => b.x1 > GRENZE_S.x0 + 1 && b.z1 > GRENZE_S.z0 + 1 && b.z0 < GRENZE_S.z1 - 5).map((b) => { const R = versetzt(b.P, () => 2); return { punkte: linie([...R, R[0]]).map(hoch(BORDSTEIN)), breit: 4 }; }) };
}
export function land(x, z, r = 0) { return (x > 57 && z > UZ0 - 1 && z < UZ1 + 1 && x < uferX(z) - r) || LAND.some(([a, b, c, d]) => x > a + r - 0.01 && x < b - r + 0.01 && z > c + r - 0.01 && z < d - r + 0.01); }
export function viertelBei(x, z) { for (const b of BLOECKE) if (x > b.x0 - 9.1 && x < b.x1 + 9.1 && z > b.z0 - 9.1 && z < b.z1 + 9.1) return b.v; return 'station'; }
// raised ground: every block with its pavement; the ring round the hand-made block
export function platten() {
  const L = []; for (const b of BLOECKE) { if (b.hang) continue; const e = (v) => (Math.abs(v) === 11 || v === -51 || v === -29 ? 5 : v === 57 ? 0 : 4); L.push([b.x0 - e(b.x0), b.x1 + e(b.x1), b.z0 - e(b.z0), b.z1 + e(b.z1), b]); }
  L.push([-85, -6, -120, -75, null], [-85, -74, -75, -46, null], [-85, -74, -34, 75, null], [-85, -6, 75, 110, null], [6, 57.4, -120, -75, null]); return L;
}
// nodes for the robots: every crossing and the middle between two
export function netzS() {
  const X = STRASSEN.filter((s) => s[0] === 'x'), Zz = STRASSEN.filter((s) => s[0] === 'z'), knoten = {}, kanten = [], n = (x, z) => 's' + Math.round(x + 500) + 'q' + Math.round(z + 500);
  const da = (x, z) => { const k = n(x, z); knoten[k] = [x, z]; return k; }, innen = (x, z) => x > KERN.x0 && x < 60 && z > KERN.z0 && z < 75;
  for (const [ax, pos, , von, bis] of STRASSEN) {
    const quer = (ax === 'x' ? Zz : X).filter(([, p, , v, b]) => p >= von - 1 && p <= bis + 1 && pos >= v - 1 && pos <= b + 1).map((q) => q[1]).sort((a, b) => a - b), P = (t) => (ax === 'x' ? [pos, t] : [t, pos]);
    for (let i = 0; i + 1 < quer.length; i++) { const a = P(quer[i]), b = P(quer[i + 1]), m = P((quer[i] + quer[i + 1]) / 2); if (innen(...a) && innen(...b)) continue; if (innen(...m) || innen(...a) || innen(...b)) { if (ax === 'x' && pos === 0) continue; } kanten.push(`${da(...a)}-${da(...m)}-${da(...b)}`); }
  }
  // joints with the paths of the hand-made block: north and south end of the road, west end of Water Street
  if (knoten[n(0, -125)]) kanten.push(`n2-${n(0, -125)}`); da(-90, -40); kanten.push(`w3-${n(-90, -40)}`); da(0, 115); kanten.push(`s-${n(0, 115)}`);
  kanten.push(`${da(-180, 36)}-${da(-159, -2)}-${da(-137.5, -40)}-${da(-114, -82)}-${da(-90, -125)}`);
  const T = stadtplan(); return { knoten: { ...knoten, ...T.knoten }, kanten: [...kanten, ...T.kanten] };
}
