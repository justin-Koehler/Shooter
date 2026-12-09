// Lichthafen ("Lighthaven"), the campaign city: the street plan as data, without any picture.
// Source: the world bible (districts, places, landmarks) and the drawn map (layout).
// Grid units: u runs west → east along the streets (u = 0 is 3 AV, u = 5 is 8 AV),
// v runs north → south along the avenues (v = 0 is W 40 ST, v = 4 is W 44 ST, v = 5 is the quay).
// Block (i, j) lies between u = i … i+1 and v = j … j+1. Rows 0–3 are city, row 4 is the harbor front.
// Phase 2 (greybox) turns these units into metres.

const VIERTEL = {
  nordstadt: { name: 'North End', farbe: '#a8763e', hoehe: [14, 32] },
  theater: { name: 'Theater District', farbe: '#7a4fa0', hoehe: [12, 26] },
  florian: { name: 'Florian Quarter', farbe: '#a4483a', hoehe: [9, 18] },
  lichter: { name: 'Lights District', farbe: '#e0b23c', hoehe: [18, 48] },
  linden: { name: 'Linden Quarter', farbe: '#4f8a4a', hoehe: [10, 22] },
  muenz: { name: 'Mint District', farbe: '#4a6fa8', hoehe: [36, 90] },
  hafen: { name: 'Harbor', farbe: '#3e6e7a', hoehe: [6, 15] },
};

// District of each block, row by row (north → south), west → east.
const RASTER = [
  ['theater', 'nordstadt', 'nordstadt', 'nordstadt', 'muenz'],
  ['florian', 'theater', 'lichter', 'linden', 'muenz'],
  ['florian', 'florian', 'lichter', 'linden', 'linden'],
  ['florian', 'florian', 'hafen', 'hafen', 'hafen'],
  ['hafen', 'hafen', 'hafen', 'hafen', 'hafen'],
];

// Named places. bloecke: blocks the place fills; u, v: its centre (default: centre of the first block).
const ORTE = [
  { key: 'zentralstation', name: 'Central Station', art: 'bahnhof', bloecke: [[1, 0]] },
  { key: 'markthalle', name: 'Market Hall', art: 'halle', bloecke: [[2, 0]] },
  { key: 'funkhaus', name: 'Wave 44 Radio House', art: 'funk', bloecke: [[3, 0]] },
  { key: 'brask', name: 'Brask Tower', art: 'turm', bloecke: [[4, 0]] },
  { key: 'klinikum', name: 'St. Florian Hospital', art: 'klinik', bloecke: [[0, 1]] },
  { key: 'sternentheater', name: 'Star Theater', art: 'theater', bloecke: [[1, 1]] },
  { key: 'rathaus', name: 'City Hall', art: 'amt', bloecke: [[2, 1]], u: 2.35, v: 1.5 },
  { key: 'glockenhof', name: 'Bell Court', art: 'hof', bloecke: [[2, 1]], u: 2.75, v: 1.5 },
  { key: 'praesidium', name: 'Police HQ', art: 'polizei', bloecke: [[3, 1]] },
  { key: 'boerse', name: 'Exchange Hall', art: 'halle', bloecke: [[4, 1]], u: 4.5, v: 1.3 },
  { key: 'muenzplatz', name: 'Mint Square', art: 'platz', bloecke: [[4, 1]], u: 4.5, v: 1.8 },
  { key: 'umspannwerk', name: 'West Substation', art: 'strom', bloecke: [[0, 2]] },
  { key: 'wache9', name: 'Station 9', art: 'wache', bloecke: [[1, 2]] },
  { key: 'platz', name: 'Plaza of Lights', art: 'platz', bloecke: [[2, 2]], radius: 34 },
  { key: 'lindenpark', name: 'Linden Park', art: 'park', bloecke: [[3, 2], [4, 2]], u: 4, v: 2.5 },
  { key: 'fischhalle', name: 'Fish Hall', art: 'halle', bloecke: [[2, 3]] },
  { key: 'containerhof', name: 'Container Yard', art: 'container', bloecke: [[3, 3], [4, 3]], u: 4, v: 3.5 },
  { key: 'zollhof', name: 'Customs Yard', art: 'hof', bloecke: [[0, 4]] },
  { key: 'werft', name: 'Old Shipyard', art: 'werft', bloecke: [[1, 4]] },
  { key: 'fischmarkt', name: 'Fish Market', art: 'markt', bloecke: [[2, 4]] },
  { key: 'leuchtfeuer', name: 'Old Lighthouse', art: 'leuchtturm', bloecke: [[4, 4]], u: 5.35, v: 5.45 },
].map((o) => ({ ...o, i: o.bloecke[0][0], j: o.bloecke[0][1], u: o.u ?? o.bloecke[0][0] + 0.5, v: o.v ?? o.bloecke[0][1] + 0.5 }));

export const LICHTHAFEN = {
  name: 'Lighthaven',
  spalten: 5,
  reihen: 5,
  avenues: ['3 AV', '4 AV', '5 AV', '6 AV', '7 AV', '8 AV'],
  strassen: ['W 40 ST', 'W 41 ST', 'W 42 ST', 'W 43 ST', 'W 44 ST', 'Harbor Front'],
  viertel: VIERTEL,
  orte: ORTE,
  // Seen from almost everywhere (bible: orientation). hoehe in metres.
  wahrzeichen: [
    { key: 'brask', name: 'Brask Tower', u: 4.5, v: 0.5, hoehe: 120 },
    { key: 'sendemast', name: 'Wave 44 Mast', u: 3.5, v: 0.5, hoehe: 70 },
    { key: 'bildschirme', name: 'The 400 Screens', u: 2.5, v: 2.5, hoehe: 30 },
    { key: 'leuchtfeuer', name: 'Old Lighthouse', u: 5.35, v: 5.45, hoehe: 34 },
  ],
  linien: {
    // Elevated railway on a viaduct, diagonal through the north like on the drawn map: from the north-west,
    // a stop at Central Station (north of W 40 ST), then across the river on its own bridge.
    hochbahn: { punkte: [[-1.6, -1.0], [0, -0.55], [1.5, -0.22], [3.2, -0.12], [4.8, -0.2], [5.45, -0.05], [6.9, 0.2]], halt: 'zentralstation' },
    // Old diagonal street from before the fire: from the north-west over the plaza to the lighthouse.
    leuchtfeuerweg: [[0, 0], [2.5, 2.5], [4.6, 4.6], [5.35, 5.45]],
    // Disused tunnel under 4 AV (bible: Baulos 7), from Station 9 down to the vault under the harbor.
    baulos7: { avenue: '4 AV', k: 1, v0: 1.5, v1: 5 },
    // Lake in Linden Park (centre in grid units, radii in metres) and the roundabout where the river road meets the harbor.
    see: { u: 4.25, v: 2.55, rx: 38, rz: 22 },
    kreisel: { u: 5.1, v: 4.05, r: 16 },
    // River road along the west bank, from the North Bridge down to the roundabout.
    uferstrasse: [[5.05, -0.3], [5.12, 1.0], [5.08, 2.0], [5.14, 3.0], [5.1, 4.05]],
  },
  wasser: {
    fluss: { name: 'The Lichte', u0: 5.45, u1: 6.6 },        // east, the far bank is scenery only
    meer: { v0: 5.15 },                                        // south of the quay, ships pass by
    bruecken: [{ v: 1.15, name: 'North Bridge' }, { v: 2.95, name: 'Linden Bridge' }],
    piers: [0.3, 1.4, 2.6, 3.3, 4.1],                          // u of the piers sticking into the sea
  },
  // How the edges are closed (bible: every border has a reason in the story).
  raender: {
    nord: 'railway embankment and the elevated line, police barricades under the arches',
    west: 'crashed landing pods and barricades, facade scenery behind',
    ost: 'the river, the far bank is scenery with lights',
    sued: 'the sea with ships, the lighthouse at the tip',
  },
};

export function block(i, j) {
  if (i < 0 || j < 0 || i >= LICHTHAFEN.spalten || j >= LICHTHAFEN.reihen) return null;
  const orte = ORTE.filter((o) => o.bloecke.some(([a, b]) => a === i && b === j)).map((o) => o.key);
  return { i, j, viertel: RASTER[j][i], orte };
}

export const ort = (key) => ORTE.find((o) => o.key === key) || null;

// A place belongs to a district when its first block does (the lighthouse stands on the harbor tip).
export const imViertel = (o, viertel) => RASTER[o.j][o.i] === viertel;

// ---------------------------------------------------------------------------------------------
// Organic geometry in metres (x east, z south). The grid keeps its topology (5 × 5 blocks between
// 6 avenues and 6 streets/quay) but every crossing is moved, the whole grid is turned a little,
// and most streets bend. 6 AV stays straight: the main axis from the north down to the harbor.

const ABSTAND = { x: 120, z: 85 };
const DREH = 6 * Math.PI / 180;

// Hand-shaped offsets: the west leans, the north fans out, the quay waves.
function versatz(k, l) {
  let dx = 13 * Math.sin(1.3 * l + 0.7 * k) - (k === 0 ? 14 * (l - 2.5) / 2.5 : 0) + (k === 1 ? -8 * (l - 2.5) / 2.5 : 0);
  let dz = 9 * Math.sin(1.1 * k + 0.5 * l + 0.6) + (l === 0 ? -10 * Math.cos(0.9 * k) : 0) + (l === 5 ? 14 * Math.sin(2.2 * k + 0.4) : 0);
  if (k === 3) dx *= 0.15;                       // 6 AV runs straight
  if (k === 5) dx += 10 * Math.sin(0.9 * l);     // 8 AV follows the river bend
  return [dx, dz];
}

export function knoten(k, l) {
  const [dx, dz] = versatz(k, l);
  const x = (k - 2.5) * ABSTAND.x + dx, z = (l - 2.5) * ABSTAND.z + dz;
  return { x: x * Math.cos(DREH) - z * Math.sin(DREH), z: x * Math.sin(DREH) + z * Math.cos(DREH) };
}

const kurveAvenue = (k, l) => (k === 3 ? 0 : Math.round(9 * Math.sin(2.3 * k + 1.1 * l + 0.4) * 10) / 10);
const kurveStrasse = (l, k) => Math.round((l === 5 ? 13 : 8) * Math.sin(1.7 * l + 2.9 * k + 1) * 10) / 10;

// A street piece from crossing a to crossing b, bent sideways by kurve metres (quadratic curve).
function biege(a, b, kurve, n = 8) {
  const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, lx = b.x - a.x, lz = b.z - a.z, len = Math.hypot(lx, lz);
  const cx = mx - (lz / len) * kurve * 2, cz = mz + (lx / len) * kurve * 2;   // control point: twice the sag
  const out = [];
  for (let s = 0; s <= n; s++) {
    const t = s / n, u = 1 - t;
    out.push({ x: u * u * a.x + 2 * u * t * cx + t * t * b.x, z: u * u * a.z + 2 * u * t * cz + t * t * b.z });
  }
  return out;
}

// All street pieces of the core: avenues (k fixed, l → l+1) and streets (l fixed, k → k+1).
export const STRASSENNETZ = [];
for (let k = 0; k <= 5; k++) for (let l = 0; l < 5; l++) {
  const kurve = kurveAvenue(k, l);
  STRASSENNETZ.push({ art: 'avenue', k, l, name: LICHTHAFEN.avenues[k], breite: k === 3 ? 19 : 16, kurve, punkte: biege(knoten(k, l), knoten(k, l + 1), kurve) });
}
for (let l = 0; l <= 5; l++) for (let k = 0; k < 5; k++) {
  const kurve = kurveStrasse(l, k);
  STRASSENNETZ.push({ art: l === 5 ? 'kai' : 'strasse', k, l, name: LICHTHAFEN.strassen[l], breite: l === 5 ? 14 : 12, kurve, punkte: biege(knoten(k, l), knoten(k + 1, l), kurve) });
}
const stueck = (art, k, l) => STRASSENNETZ.find((s) => (art === 'avenue' ? s.art === 'avenue' : s.art !== 'avenue') && s.k === k && s.l === l);

// Outline of block (i, j) along the street centre lines, clockwise from the north-west corner.
export function blockPolygon(i, j) {
  const n = stueck('strasse', i, j).punkte;
  const o = stueck('avenue', i + 1, j).punkte;
  const s = [...stueck('strasse', i, j + 1).punkte].reverse();
  const w = [...stueck('avenue', i, j).punkte].reverse();
  return [...n.slice(0, -1), ...o.slice(0, -1), ...s.slice(0, -1), ...w.slice(0, -1)];
}

export function flaeche(poly) {
  let f = 0;
  for (let a = 0; a < poly.length; a++) { const p = poly[a], q = poly[(a + 1) % poly.length]; f += p.x * q.z - q.x * p.z; }
  return Math.abs(f) / 2;
}

// Grid units → metres, through the moved crossings (also a little outside the grid).
export function punkt(u, v) {
  const i = Math.min(4, Math.max(0, Math.floor(u))), j = Math.min(4, Math.max(0, Math.floor(v)));
  const s = u - i, t = v - j;
  const a = knoten(i, j), b = knoten(i + 1, j), c = knoten(i, j + 1), d = knoten(i + 1, j + 1);
  return {
    x: (1 - s) * (1 - t) * a.x + s * (1 - t) * b.x + (1 - s) * t * c.x + s * t * d.x,
    z: (1 - s) * (1 - t) * a.z + s * (1 - t) * b.z + (1 - s) * t * c.z + s * t * d.z,
  };
}

// Water in metres: a river with bends, a coast with harbor basins and a spit with the lighthouse.
{
  const W = LICHTHAFEN.wasser;
  W.flusslinie = [[5.6, -1.4], [5.75, -0.4], [5.55, 0.7], [5.8, 1.8], [5.6, 2.9], [5.75, 3.8], [6.1, 4.8], [6.4, 6.0]].map(([u, v]) => punkt(u, v));
  W.flussbreite = 70;
  // Quay line west → east with two basins cut into the land and the spit at the end.
  W.kueste = [[-1.6, 5.3], [-0.5, 5.15], [0.2, 5.05], [0.75, 5.0], [0.85, 4.75], [1.3, 4.72], [1.4, 5.05], [2.6, 5.1],
    [3.1, 5.0], [3.2, 4.78], [3.75, 4.76], [3.85, 5.05], [4.6, 5.15], [5.0, 5.35], [5.25, 5.55], [5.45, 5.5], [5.5, 5.2], [5.6, 4.6]].map(([u, v]) => punkt(u, v));
  W.becken = [
    { name: 'Customs Fleet', punkte: [[0.75, 5.0], [0.85, 4.75], [1.3, 4.72], [1.4, 5.05]].map(([u, v]) => punkt(u, v)) },
    { name: 'Fish Basin', punkte: [[3.1, 5.0], [3.2, 4.78], [3.75, 4.76], [3.85, 5.05]].map(([u, v]) => punkt(u, v)) },
  ];
}
