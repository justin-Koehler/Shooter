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
  { key: 'platz', name: 'Plaza of Lights', art: 'platz', bloecke: [[2, 2]] },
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
    // Elevated railway: a viaduct over W 40 ST, enters from the west, stops at Central Station,
    // crosses the river on its own bridge in the north-east (drawn map: railway along the north).
    hochbahn: { punkte: [[-1.5, 0], [5.2, 0], [6.8, -0.4]], halt: 'zentralstation' },
    // Old diagonal street from before the fire: from the north-west over the plaza to the lighthouse.
    leuchtfeuerweg: [[0, 0], [2.5, 2.5], [4.6, 4.6], [5.35, 5.45]],
    // Disused tunnel under 4 AV (bible: Baulos 7), from Station 9 down to the vault under the harbor.
    baulos7: { avenue: '4 AV', k: 1, v0: 1.5, v1: 5 },
  },
  wasser: {
    fluss: { name: 'The Lichte', u0: 5.45, u1: 6.6 },        // east, the far bank is scenery only
    meer: { v0: 5.15 },                                        // south of the quay, ships pass by
    bruecken: [{ v: 0.95, name: 'North Bridge' }, { v: 2.95, name: 'Linden Bridge' }],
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
