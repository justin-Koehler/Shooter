// The whole of Brooklyn (doku/stadtlayout.md): 800 x 800 m round the hand-made block of Fulton Avenue, as plain data without
// graphics. Same coordinates as brooklynplan.js: x east, z south, metres; north is -z. Opens with ?stadt=brooklyn&karte=gross.
// A block is a rectangle between kerbs; its houses come from a small set of kinds (ARTEN), so the picture can repeat them.
import { lcg } from './zufallsfolge.js';
import { schraegerKasten } from './kollision.js';
import { TEILE } from './stadtteile.js';
import { legeBahn, bahnFrei } from './stadt_bahn.js';

export const KARTE = { gross: false };                                                // set before anything is built (setzeGross in brooklynplan.js)
export const GRENZE_S = { x0: -430, x1: 330, z0: -420, z1: 380 };
export const BORD_S = 0.14, GEH_S = 4;
export const KERN = { x0: -85, x1: 57.4, z0: -75, z1: 75, suedOst: 128 };          // what brooklynplan.js covers (in the south-east down to suedOst)
// carriageways [axis: 'x' = runs along z at x = pos, pos, half width, from, to, name]
export const STRASSEN = [
  ['x', 0, 6, -420, 380, 'Fulton Avenue'], ['x', -90, 5, -420, 380, 'Station Street'], ['x', -180, 5, -134, 380, 'Willow Street'], ['x', -270, 5, -420, 380, 'Heights Avenue'], ['x', -360, 5, -134, 110, 'Cranberry Street'],
  ['x', 100, 5, -420, -210, 'Tech Place'], ['x', 200, 5, -420, -210, 'Bridge Street'],
  ['z', -40, 6, -430, 57, 'Water Street'], ['z', -125, 5, -430, 57, 'Myrtle Avenue'], ['z', -210, 5, -90, 330, 'Park Avenue'], ['z', -295, 5, -430, 330, 'HELIOS Boulevard'], ['z', -380, 5, -90, 330, 'North Street'],
  ['z', 36, 5, -430, -90, 'Orange Street'], ['z', 115, 5, -430, 0, 'Depot Road'], ['z', 200, 5, -430, 57, 'Harbor Road'], ['z', 290, 5, -430, 57, 'Pier Street'],
];
// land: everything else inside the borders is water
export const LAND = [[-430, 57.4, -420, 380], [57.4, 250, -210, -80], [57.4, 330, -420, -205], [57.4, 150, 128, 380]];
export const VIERTEL = {
  station: { name: 'Station 9', farbe: '#e0563c' }, heights: { name: 'The Heights', farbe: '#e39a68' }, iron: { name: 'Iron District', farbe: '#8d99a6' }, downtown: { name: 'Downtown', farbe: '#42a8da' },
  riverside: { name: 'Riverside', farbe: '#6fae4a' }, zero: { name: 'Ground Zero', farbe: '#a344ff' }, kraft: { name: 'Kraftwerk', farbe: '#f0b52c' }, depot: { name: 'Bahndepot', farbe: '#b8703c' }, hafen: { name: 'Hafen', farbe: '#2f8f90' },
};

// kinds of buildings: w along the front, d deep, h to the roof; everything else is for the picture (stadthaus.js)
const H0 = 4.3, HS = 3.35, Z = ['#c8745a', '#d9583f', '#9a4650', '#dda070', '#c9503f', '#e39a68', '#b8443c', '#d98a62', '#93402f', '#c98068', '#8a5068', '#d9946c'], SI = ['#176a70', '#3a3558', '#6a3f52', '#1f5a78'];
export const ARTEN = {};
const laeden = ['wascherei', 'buch', 'cafe', 'pizza', 'friseur', 'apotheke', 'eule', 'musik', 'fisch', 'rad'];
for (let i = 0; i < 12; i++) { const n = [3, 4, 2, 5, 3, 4, 3, 5, 2, 4, 3, 4][i]; ARTEN['z' + i] = { art: 'ziegel', w: [13, 15, 12, 16, 11, 14, 15, 13, 14, 12, 16, 13][i], d: 13, n, h: H0 + n * HS + 0.6, farbe: Z[i], sims: SI[i % 4], laden: laeden[i % 10], treppe: i % 3, tank: i % 3 === 0, eingang: i % 2 === 0, erker: i % 5 === 4 ? 1 : 0, seite: i % 2 ? 'lr' : '', terrasse: n === 2 }; }
for (let i = 0; i < 8; i++) { const n = [3, 3, 4, 3, 2, 3, 4, 3][i]; ARTEN['b' + i] = { art: 'braun', w: [7.5, 8, 8.5, 7, 9, 8, 7.5, 8.5][i], d: 12, n, h: 1.5 + n * HS + 0.7, farbe: ['#9a4a3a', '#8a5a48', '#b8664a', '#7d4650', '#c98a68', '#a85a48', '#94503a', '#d0a080'][i], sims: SI[(i + 1) % 4], tuer: ['#14606a', '#7a2f3a', '#1f3f5a', '#c98a2c'][i % 4] }; }
for (let i = 0; i < 8; i++) { const n = [14, 22, 11, 28, 17, 9, 24, 13][i]; ARTEN['t' + i] = { art: 'turm', w: [26, 24, 30, 26, 22, 34, 24, 28][i], d: [26, 24, 24, 26, 24, 22, 26, 24][i], n, h: 5.5 + n * 3.6, farbe: ['#d8c0a8', '#5f8fb0', '#c8765a', '#8fa8c8', '#e0cdb4', '#b8584a', '#4f7f98', '#cfb59c'][i], glas: i % 2, stil: i % 4 }; }
for (let i = 0; i < 4; i++) ARTEN['f' + i] = { art: 'fabrik', w: [36, 28, 44, 24][i], d: [22, 20, 24, 18][i], n: 1, h: [11, 9, 13, 8][i], farbe: ['#a8523f', '#8d8f98', '#93402f', '#5f7f88'][i], schlot: i % 2 === 0 };

// blocks: [quarter, x0, x1, z0, z1, filling]; the rectangle is the building line, the pavement lies round it
const B = [];
const reihe = (v, X, Zz, fuellung) => { for (const [x0, x1] of X) for (const [z0, z1] of Zz) B.push({ v, x0, x1, z0, z1, art: typeof fuellung === 'function' ? fuellung(x0, z0) : fuellung }); };
const W = [[-430, -369], [-351, -279], [-261, -189], [-171, -99]];
reihe('heights', W, [[-116, -51], [-29, 27], [45, 106]], (x, z) => (x === -261 && z === -29 ? 'schule' : x === -171 && z === 45 ? 'spielplatz' : x === -351 && z === 45 ? 'garten' : 'wohnen'));
reihe('iron', [[-430, -279], [-261, -99]], [[-286, -134], [-420, -304]], (x, z) => (x === -430 ? (z === -286 ? 'schrott' : 'gueter') : z === -286 ? 'fabrik' : 'aegis'));
reihe('station', [[-81, -11]], [[-201, -134]], 'laeden'); reihe('station', [[11, 57]], [[-201, -134]], 'laeden');
reihe('downtown', [[-81, -11]], [[-286, -219]], 'metro9'); reihe('downtown', [[-81, -11]], [[-371, -304], [-420, -389]], 'tuerme'); reihe('downtown', [[11, 91]], [[-286, -219]], 'helios'); reihe('downtown', [[11, 91]], [[-371, -304], [-420, -389]], 'tuerme');
reihe('downtown', [[109, 191]], [[-371, -304]], 'hauptquartier'); reihe('downtown', [[109, 191]], [[-286, -219], [-420, -389]], 'tuerme');
reihe('zero', [[209, 330]], [[-286, -219], [-371, -304], [-420, -389]], 'bruch');
reihe('station', [[-81, -11]], [[124, 191]], 'laeden');
reihe('kraft', [[-430, -279]], [[124, 191], [209, 281], [299, 380]], 'kraftwerk'); reihe('depot', [[-261, -189], [-171, -99]], [[124, 191]], 'wohnen'); reihe('depot', [[-261, -189], [-171, -99], [-81, -11]], [[209, 281], [299, 380]], 'gleise');
reihe('hafen', [[19, 57]], [[137, 191]], 'lager'); reihe('hafen', [[19, 57]], [[209, 281], [299, 380]], 'container');
export const BLOECKE = B.map((b, i) => ({ ...b, nr: i }));
export const STREIFEN = { park: [66, 250, -200, -88], kai: [57.4, 150, 128, 380] };   // no blocks: the park on the river, the quay

let _s = null;
// everything that stands in the city: { art, x, z, a, block, s } with x/z the left end of the front (houses) or the middle (things)
export function stadtplan() {
  if (_s) return _s;
  const haeuser = [], dinge = [], r = lcg(4711), wahl = (L) => L[r() * L.length | 0];
  // a row of houses along a building line: from (x, z) in direction a, len metres; frei: metres of open passage somewhere in it
  const zeile = (nr, x, z, a, len, sorte, frei = 0) => {
    const c = Math.cos(a), s = -Math.sin(a), L = []; let rest = len - frei, letzte = '';
    const pool = Object.keys(ARTEN).filter((k) => k[0] === sorte), klein = Math.min(...pool.map((k) => ARTEN[k].w));
    while (rest > klein * 0.55) { let k = wahl(pool); for (let i = 0; i < 6 && (k === letzte || ARTEN[k].w > rest * 1.06); i++) k = wahl(pool); if (ARTEN[k].w > rest * 1.06) k = pool.reduce((p, q) => (Math.abs(ARTEN[q].w - rest) < Math.abs(ARTEN[p].w - rest) ? q : p)); L.push(k); letzte = k; rest -= ARTEN[k].w; }
    const summe = L.reduce((q, k) => q + ARTEN[k].w, 0), f = Math.max(0.86, Math.min(1.1, (len - frei) / summe)), luecke = Math.max(0, len - summe * f), wo = L.length > 1 ? 1 + (r() * (L.length - 1) | 0) : L.length; let u = 0;
    L.forEach((k, i) => { if (i === wo) u += luecke; haeuser.push({ art: k, x: x + c * u, z: z + s * u, a, s: f, block: nr }); u += ARTEN[k].w * f; });
  };
  const N = Math.PI, O = Math.PI / 2, WE = -Math.PI / 2;   // front looks north, east, west (south: 0)
  // rows on the four sides of a rectangle; the short sides leave a passage into the yard
  const rand = (b, sorte, d, seiten = 'nsow', frei = 3.4) => {
    if (seiten.includes('s')) zeile(b.nr, b.x0, b.z1, 0, b.x1 - b.x0, sorte, seiten.length < 3 ? frei : 0); if (seiten.includes('n')) zeile(b.nr, b.x1, b.z0, N, b.x1 - b.x0, sorte, seiten.length < 3 ? frei : 0);
    const z0 = b.z0 + (seiten.includes('n') ? d : 0), z1 = b.z1 - (seiten.includes('s') ? d : 0);
    if (seiten.includes('o')) zeile(b.nr, b.x1, z1, O, z1 - z0, sorte, frei); if (seiten.includes('w')) zeile(b.nr, b.x0, z0, WE, z1 - z0, sorte, frei);
  };
  const ding = (art, x, z, a = 0, y = BORD_S) => dinge.push({ art, x, z, a, y });
  const baeume = (x0, x1, z0, z1, n, frei = 3) => { for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (dinge.every((q) => q.art !== 'baum' || Math.hypot(q.x - x, q.z - z) > frei)) ding('baum', x, z, r() * 6); } };
  const FUELLE = {
    wohnen: (b) => { rand(b, 'b', 12, b.x1 - b.x0 < 65 ? 'nso' : 'nsow'); baeume(b.x0 + 18, b.x1 - 18, b.z0 + 16, b.z1 - 16, 5, 7); },
    laeden: (b) => { rand(b, 'z', 13, b.x0 > 0 ? 'nsw' : 'nsow'); baeume(b.x0 + 18, b.x1 - 18, b.z0 + 17, b.z1 - 17, 3, 7); },
    // The Heights: the rows are drawn as before and taken back where a place stands, so that the dice for all other blocks fall the same; trees by hand
    schule: (b) => { const h = haeuser.length, d = dinge.length; zeile(b.nr, b.x0, b.z0 + 24, 0, b.x1 - b.x0, 'z', 0); baeume(b.x0 + 4, b.x1 - 4, b.z1 - 6, b.z1 - 3, 6, 8); haeuser.length = h; dinge.length = d; for (const [x, z] of [[-198.6, 19.4], [-196.4, -5.6], [-258.6, 22.6]]) ding('baum', x, z, x); },
    spielplatz: (b) => { zeile(b.nr, b.x0, b.z1, 0, b.x1 - b.x0, 'b'); const d = dinge.length; baeume(b.x0 + 3, b.x1 - 3, b.z0 + 3, b.z0 + 9, 7, 7); dinge.length = d; for (const [x, z] of [[-103.6, 50.6], [-102.6, 84], [-105, 89.4], [-135.6, 71], [-168.6, 91.4], [-140.4, 91.6], [-122, 90.4], [-120.6, 53.6], /* lane by the garages */ [-66.4, -9], [-66, 33.4], [-62.6, 57.4], [-78.6, 73]]) ding('baum', x, z, x); },
    garten: (b) => { zeile(b.nr, b.x1, b.z0, N, b.x1 - b.x0, 'b'); const d = dinge.length; baeume(b.x0 + 4, b.x1 - 4, b.z0 + 22, b.z1 - 4, 16, 7); dinge.length = d; for (const [x, z] of [[-328.6, 101.6], [-321, 102.6], [-333.4, 92.6], [-296.6, 94], [-292, 89], [-291.6, 98.6], [-283.6, 91.4], [-346, 92.8]]) ding('baum', x, z, x); },
    tuerme: (b) => { const tief = b.z1 - b.z0; zeile(b.nr, b.x0, b.z1, 0, b.x1 - b.x0, 't', 4); if (tief > 55) zeile(b.nr, b.x1, b.z0, N, b.x1 - b.x0, 't', 4); },
    metro9: (b) => zeile(b.nr, b.x1, b.z0, N, b.x1 - b.x0, 't', 4), helios: () => {}, hauptquartier: () => {},
    fabrik: (b) => { zeile(b.nr, b.x0, b.z1, 0, b.x1 - b.x0, 'f', 14); zeile(b.nr, b.x1, b.z0, N, b.x1 - b.x0, 'f', 14); zeile(b.nr, b.x1, b.z1 - 40, O, 72, 'f', 12); },
    schrott: (b) => { zeile(b.nr, b.x1, b.z0, N, b.x1 - b.x0, 'f', 16); }, gueter: (b) => zeile(b.nr, b.x0 + 40, b.z1, 0, b.x1 - b.x0 - 40, 'f', 14), aegis: (b) => zeile(b.nr, b.x0, b.z1, 0, b.x1 - b.x0, 'f', 20),
    bruch: (b) => { if (b.z1 - b.z0 < 40) return; const n = haeuser.length; rand(b, 'z', 13, 'w', 6); haeuser.splice(n, haeuser.length - n, ...haeuser.slice(n).filter((h) => h.z < -350 || h.z > -243)); }, kraftwerk: (b) => { if (b.z0 < 200) zeile(b.nr, b.x0, b.z1, 0, b.x1 - b.x0, 'f', 16); },
    gleise: () => {}, lager: (b) => zeile(b.nr, b.x0, b.z0, WE, b.z1 - b.z0, 'f', 6), container: () => {},
  };
  for (const b of BLOECKE) FUELLE[b.art](b);
  // round the hand-made block: rows that close it towards Station Street, Myrtle Avenue and Depot Road
  const kern = BLOECKE.length;
  zeile(kern, -81, -116, WE, 65, 'z', 3); zeile(kern, -25.2, -116, N, 42.6, 'z', 2.5); zeile(kern + 1, -81, 106, 0, 56, 'z', 3); zeile(kern + 2, 57, -116, N, 31, 'z', 2);
  // trees and lamps along the pavements, parked cars at the kerb
  const imKern = (x, z, q = 0) => x > KERN.x0 - q && x < 62 && z > KERN.z0 - q && z < (x > 6 ? KERN.suedOst : KERN.z1) + q;
  for (const [ax, pos, halb, von, bis] of STRASSEN) for (const sd of [-1, 1]) {
    let i = 0; for (let t = von + 12; t < bis - 8; t += 9.5, i++) {
      const quer = STRASSEN.some(([bx, p, h, v, w]) => bx !== ax && Math.abs(t - p) < h + 5.5 && pos > v - 6 && pos < w + 6); if (quer) continue;
      const q = pos + sd * (halb + 1), P = (e) => (ax === 'x' ? [pos + sd * e, t] : [t, pos + sd * e]), [x, z] = P(halb + 1); if (imKern(x, z) || !land(x, z, 1)) continue;
      const v = viertelBei(x, z), rauh = v === 'iron' || v === 'kraft' || v === 'depot' || v === 'hafen';
      if (i % 3 === 0) ding('lampe', x, z, ax === 'x' ? (sd > 0 ? N : 0) : (sd > 0 ? O : WE)); else if (!rauh && v !== 'zero' && r() < 0.72) ding('baum', x, z, r() * 6);
      if (r() < (v === 'zero' ? 0.1 : 0.34)) { const [cx, cz] = P(halb - 1.2); ding('auto' + (r() * 4 | 0), cx, cz, (ax === 'x' ? O : 0) + (sd > 0 ? 0 : Math.PI), 0); }
    }
  }
  for (const [y, ...P] of [[0.14,[58.8,-145.5],[68.6,-184.2],[69.9,-152],[69.7,-194.9],[63.2,-173.8],[70.1,-175.4],[59.7,-197.9],[63,-162.6],[188.1,-196.5],[187.3,-186.5],[188.5,-175.1],[208.5,-178.5],[206.3,-186.3],[205.8,-196.8],[192.9,-110.8],[188.1,-101],[208.3,-109.3],[209.3,-99.2],[237.5,-161.8],[237.5,-148.2],[237.4,-169.2]],[1.04,[112.3,-144.4],[84.1,-153],[100.1,-134.1],[108.9,-136.8],[122.2,-124.6],[114.3,-130.7],[75.5,-166.5],[78,-176.3],[105.9,-104.2],[94.7,-144.9],[76.8,-159.3],[86,-105.8],[125,-115.3],[124.7,-101.9],[122.7,-138.4],[84.2,-127.7],[78.8,-112.3],[77.4,-148.6],[98.3,-101.2],[102.8,-145.9],[93.4,-107.2],[125.7,-145.2],[86.1,-115.3],[84.1,-163.2],[74.3,-117.8],[73.5,-130.3],[96.1,-124.8],[77.3,-101.9],[85.6,-174.8],[91,-130],[117.2,-103.2],[140.4,-172.5],[149.4,-121],[152.8,-130.2],[134.1,-142.6],[166,-119.9],[156.2,-123.3],[138.8,-161.3],[137.7,-153.8],[182.6,-127.8],[182.5,-136.2],[157.4,-112.3],[170.5,-125.7],[171.3,-112.2],[180,-103.9],[182.1,-116.8],[130.6,-174.9],[160.3,-102.3],[163,-133.3],[148.8,-109.8],[140.8,-131.9],[170.4,-101.5],[140.4,-146.7],[173.7,-138],[132.8,-134.6]]]) for (const [x, z] of P) ding('baum', x, z, (x * 7 + z) % 6, y);   // Riverside: on the lawns between the paths (stadt_riverside.js)
  const kaesten = [];   // [x0, x1, z0, z1, y0, y1, extra] in world space, turned ones as { ... } from the picture's side
  for (const h of haeuser) { const A = ARTEN[h.art], c = Math.round(Math.cos(h.a)), s = Math.round(Math.sin(h.a)), p = [h.x, h.z], q = [h.x + A.w * h.s * c - A.d * s, h.z - A.w * h.s * s - A.d * c]; h.box = { x0: Math.min(p[0], q[0]), x1: Math.max(p[0], q[0]), z0: Math.min(p[1], q[1]), z1: Math.max(p[1], q[1]), y0: 0, y1: A.h, haus: true, art: 'ziegel' }; kaesten.push(h.box); }
  legeBahn(STRASSEN, haeuser.map((h) => h.box)); dinge.splice(0, dinge.length, ...dinge.filter((d) => bahnFrei(d.x, d.z, d.art)));
  for (const d of dinge) { if (d.art === 'baum') kaesten.push({ x0: d.x - 0.28, x1: d.x + 0.28, z0: d.z - 0.28, z1: d.z + 0.28, y0: 0, y1: 4, baum: true }); else if (d.art === 'lampe') kaesten.push({ x0: d.x - 0.14, x1: d.x + 0.14, z0: d.z - 0.14, z1: d.z + 0.14, y0: 0, y1: 4.6, laterne: true }); else if (d.art.startsWith('auto')) { const l = Math.abs(Math.sin(d.a)) > 0.5, w = l ? 0.95 : 2.4, t = l ? 2.4 : 0.95; kaesten.push({ x0: d.x - w, x1: d.x + w, z0: d.z - t, z1: d.z + t, y0: 0, y1: 1.35, deckung: true, art: 'stahl', stahl: true }); } }
  for (const [x0, x1, z0, z1] of platten()) kaesten.push({ x0, x1, z0, z1, y0: -1, y1: BORD_S, tritt: true });
  // the edge of the map and the water: nobody falls in
  const G = GRENZE_S, w = (x0, x1, z0, z1) => kaesten.push({ x0, x1, z0, z1, y0: -2, y1: 12, rand: true });
  w(G.x0 - 1, G.x0, G.z0, G.z1); w(G.x0, G.x1, G.z0 - 1, G.z0); w(G.x0, 150, G.z1, G.z1 + 1); w(G.x1, G.x1 + 1, G.z0, -205); w(250, 330, -205, -204); w(250, 251, -205, -80); w(57.4, 195.6, -80, -79); w(204.4, 250, -80, -79); w(57.4, 125.6, 127, 128); w(134.4, 150, 127, 128); for (const [a, b, c] of [[195.6, 204.4, -80], [125.6, 134.4, 127]]) kaesten.push({ x0: a, x1: b, z0: c, z1: c + 1, y0: -2, y1: 6.2, rand: true }); for (const [a, b] of [[127, 276], [278.2, 295], [297.2, 333], [335.2, 380]]) w(150, 151, a, b); w(57.4, 58.4, -80, 128);
  const haken = [], knoten = {}, kanten = [], k = (x0, x1, z0, z1, y0, y1, extra = {}) => { kaesten.push({ x0, x1, z0, z1, y0, y1, ...extra }); }, schraeg = (x, z, w, t, a, y0, y1, extra = {}) => { kaesten.push(schraegerKasten(x, z, w, t, -a, y0, y1, extra)); };   // a: rotation.y
  for (const T of TEILE) if (T.plan) T.plan({ k, schraeg, haken, knoten, kanten });
  return (_s = { haeuser, dinge, kaesten, haken, knoten, kanten, bloecke: BLOECKE, anzahl: kern + 3 });
}
export function land(x, z, r = 0) { return LAND.some(([a, b, c, d]) => x > a + r - 0.01 && x < b - r + 0.01 && z > c + r - 0.01 && z < d - r + 0.01); }
export function viertelBei(x, z) { for (const b of BLOECKE) if (x > b.x0 - 9.1 && x < b.x1 + 9.1 && z > b.z0 - 9.1 && z < b.z1 + 9.1) return b.v; return z > -210 && z < -78 && x > 57 ? 'riverside' : z > 120 && x > 57 ? 'hafen' : 'station'; }
// raised ground: every block with its pavement; the ring round the hand-made block
export function platten() {
  const L = []; for (const b of BLOECKE) { const e = (v, aussen) => (Math.abs(v) === 11 || v === -51 || v === -29 ? 5 : aussen ? 0 : 4); L.push([b.x0 - e(b.x0, b.x0 <= -430), b.x1 + e(b.x1, b.x1 >= 330 || b.x1 === 57), b.z0 - e(b.z0, b.z0 <= -420), b.z1 + e(b.z1, b.z1 >= 380), b]); }
  L.push([-85, -6, -120, -75, null], [-85, -74, -75, -46, null], [-85, -74, -34, 75, null], [-85, -6, 75, 110, null], [6, 57.4, -120, -75, null], [57, 250, -205, -80, null], [6, 19, 128, 380, null], [57, 150, 128, 380, null]); return L;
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
  const T = stadtplan(); return { knoten: { ...knoten, ...T.knoten }, kanten: [...kanten, ...T.kanten] };
}
