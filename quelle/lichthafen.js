// Lichthafen ("Lighthaven"), the campaign city: the street plan as data, without any picture.
// Layout traced from the drawn map (LichtHafen, 1536 × 1024 px); names and places from the world bible.
// Traced in map pixels, stored in metres: x east, z south, the Plaza of Lights is the origin.
// Phase 2 (greybox) builds the 3D city from these lines; parzellen() already lays out the building lots.

export const MASSSTAB = 0.7;                     // metres per map pixel (the playable city is about 950 × 600 m)
const MITTE = [745, 425];
const P = ([px, py]) => ({ x: Math.round((px - MITTE[0]) * MASSSTAB * 10) / 10, z: Math.round((py - MITTE[1]) * MASSSTAB * 10) / 10 });
const L = (pts) => pts.map(P);

const VIERTEL = {
  // order matters: a point belongs to the first district whose outline contains it
  lichter: { name: 'Lights District', farbe: '#e0b23c', hoehe: [16, 40], umriss: L([[590, 250], [870, 300], [862, 548], [590, 488]]) },
  linden: { name: 'Linden Quarter', farbe: '#4f8a4a', hoehe: [10, 22], umriss: L([[870, 300], [1100, 340], [1262, 385], [1292, 622], [1080, 598], [862, 548]]) },
  muenz: { name: 'Mint District', farbe: '#4a6fa8', hoehe: [34, 80], umriss: L([[880, 30], [1165, 30], [1250, 250], [1262, 385], [1100, 340], [870, 300]]) },
  nordstadt: { name: 'North End', farbe: '#a8763e', hoehe: [14, 30], umriss: L([[80, 30], [880, 30], [870, 300], [590, 250], [300, 170], [80, 110]]) },
  theater: { name: 'Theater District', farbe: '#7a4fa0', hoehe: [12, 26], umriss: L([[0, 110], [300, 170], [590, 250], [590, 488], [320, 440], [0, 410]]) },
  florian: { name: 'Florian Quarter', farbe: '#a4483a', hoehe: [9, 18], umriss: L([[0, 410], [320, 440], [590, 488], [565, 655], [330, 618], [60, 600], [0, 600]]) },
  hafen: { name: 'Harbor', farbe: '#3e6e7a', hoehe: [6, 15], umriss: L([[0, 600], [60, 600], [330, 618], [565, 655], [590, 488], [862, 548], [1080, 598], [1292, 622], [1345, 740], [1430, 900], [1390, 960], [0, 760]]) },
};

// Streets as traced lines. breite: carriageway in metres.
const STRASSEN = [
  { key: 'w40', name: 'W 40 ST', breite: 12, punkte: L([[150, 70], [420, 100], [700, 108], [880, 95], [1150, 108]]) },
  { key: 'w41', name: 'W 41 ST', breite: 12, punkte: L([[110, 235], [340, 282], [590, 330], [880, 350], [1100, 368], [1242, 392]]) },
  { key: 'w42', name: 'W 42 ST', breite: 14, punkte: L([[30, 330], [300, 385], [560, 418], [745, 425], [895, 440]]) },
  { key: 'w43', name: 'W 43 ST', breite: 16, punkte: L([[0, 410], [320, 442], [590, 490], [860, 548], [1080, 578], [1288, 626]]) },
  { key: 'w44', name: 'W 44 ST', breite: 12, punkte: L([[60, 590], [330, 612], [560, 645], [820, 693], [1060, 740], [1225, 795]]) },
  { key: 'kai', name: 'Harbor Front', breite: 12, punkte: L([[150, 648], [480, 688], [800, 708], [1000, 758], [1200, 835], [1335, 880]]) },
  { key: 'av3', name: '3 AV', breite: 14, punkte: L([[190, 100], [190, 225], [150, 400], [100, 600]]) },
  { key: 'av4', name: '4 AV', breite: 14, punkte: L([[360, 100], [350, 250], [315, 430], [285, 625]]) },
  { key: 'av5', name: '5 AV', breite: 16, punkte: L([[600, 90], [590, 240], [585, 480], [548, 668]]) },
  { key: 'av6', name: '6 AV', breite: 19, punkte: L([[880, 60], [866, 350], [845, 560], [815, 720]]) },
  { key: 'av7', name: '7 AV', breite: 16, punkte: L([[1165, 110], [1222, 250], [1268, 420], [1298, 630], [1340, 740], [1365, 872]]) },
  { key: 'muenzgasse', name: 'Mint Lane', breite: 10, punkte: L([[880, 160], [1010, 150], [1200, 182]]) },
  { key: 'boersenstr', name: 'Exchange Street', breite: 10, punkte: L([[878, 240], [1050, 252], [1228, 262]]) },
  { key: 'bahnhofstr', name: 'Station Road', breite: 10, punkte: L([[450, 100], [452, 160]]) },
  { key: 'marktstr', name: 'Market Street', breite: 10, punkte: L([[470, 140], [700, 152], [868, 168]]) },
  { key: 'theatergasse', name: 'Theater Lane', breite: 10, punkte: L([[60, 280], [330, 335], [588, 376]]) },
  { key: 'florianstr', name: 'Florian Street', breite: 10, punkte: L([[20, 500], [310, 527], [572, 570]]) },
  { key: 'platzsued', name: 'Plaza Street', breite: 10, punkte: L([[745, 487], [740, 693]]) },
  { key: 'leuchtfeuerweg', name: 'Lighthouse Way', breite: 12, punkte: L([[190, 225], [745, 425], [1010, 610], [1180, 760], [1355, 884]]) },   // ends at the lighthouse forecourt
];
// narrower carriageways (player, 10 Dec: "the streets are a bit too wide"): the houses move closer together
for (const s of STRASSEN) s.breite = Math.max(8, Math.round(s.breite * 0.8 * 2) / 2);

// Named places (centre point on the map).
const ORTE = [
  { key: 'platz', name: 'Plaza of Lights', art: 'platz', px: [745, 425], radius: 40 },
  { key: 'rathaus', name: 'City Hall', art: 'amt', px: [668, 362] },
  { key: 'glockenhof', name: 'Bell Court', art: 'hof', px: [826, 372] },
  { key: 'zentralstation', name: 'Central Station', art: 'bahnhof', px: [455, 180] },
  { key: 'markthalle', name: 'Market Hall', art: 'halle', px: [660, 175] },
  { key: 'funkhaus', name: 'Wave 44 Radio House', art: 'funk', px: [815, 200] },
  { key: 'brask', name: 'Brask Tower', art: 'turm', px: [1085, 205] },
  { key: 'boerse', name: 'Exchange Hall', art: 'halle', px: [990, 290] },
  { key: 'muenzplatz', name: 'Mint Square', art: 'platz', px: [1150, 305] },
  { key: 'sternentheater', name: 'Star Theater', art: 'theater', px: [445, 345] },
  { key: 'klinikum', name: 'St. Florian Hospital', art: 'klinik', px: [215, 495] },
  { key: 'umspannwerk', name: 'West Substation', art: 'strom', px: [200, 560] },
  { key: 'wache9', name: 'Station 9', art: 'wache', px: [430, 525] },
  { key: 'praesidium', name: 'Police HQ', art: 'polizei', px: [945, 375] },
  { key: 'lindenpark', name: 'Linden Park', art: 'park', px: [1090, 480] },
  { key: 'fischhalle', name: 'Fish Hall', art: 'halle', px: [700, 605] },
  { key: 'containerhof', name: 'Container Yard', art: 'container', px: [1150, 725] },
  { key: 'zollhof', name: 'Customs Yard', art: 'hof', px: [225, 630] },
  { key: 'werft', name: 'Old Shipyard', art: 'werft', px: [410, 652] },
  { key: 'fischmarkt', name: 'Fish Market', art: 'markt', px: [705, 688] },
  { key: 'leuchtfeuer', name: 'Old Lighthouse', art: 'leuchtturm', px: [1385, 905] },
  { key: 'technikmuseum', name: 'Tech Museum', art: 'museum', px: [497.3, 288.4] },   // the lot on W 41 ST (bau_technikmuseum.glb)
  { key: 'kai3', name: 'Pier 3', art: 'faehre', px: [586.3, 672.9] },   // ferry terminal facing the quay (bau_kai3.glb)
].map((o) => ({ ...o, ...P(o.px) }));

function kuesteY(px) {   // map y of the coast at map x (for placing piers)
  const k = [[0, 645], [60, 618], [150, 652], [480, 707], [800, 728], [1000, 780], [1200, 858], [1330, 903]];
  for (let a = 0; a < k.length - 1; a++) if (px >= k[a][0] && px <= k[a + 1][0]) return k[a][1] + (k[a + 1][1] - k[a][1]) * (px - k[a][0]) / (k[a + 1][0] - k[a][0]);
  return 900;
}

export const LICHTHAFEN = {
  name: 'Lighthaven',
  avenues: ['3 AV', '4 AV', '5 AV', '6 AV', '7 AV'],
  strassen: ['W 40 ST', 'W 41 ST', 'W 42 ST', 'W 43 ST', 'W 44 ST', 'Harbor Front'],
  viertel: VIERTEL,
  orte: ORTE,
  strassennetz: STRASSEN,
  // Playable area: west bank of the river, north of the sea. Everything outside is scenery.
  kern: L([[60, 60], [1160, 60], [1232, 250], [1278, 420], [1308, 640], [1352, 760], [1408, 900], [1398, 930], [1360, 918], [1200, 860], [1000, 783], [800, 732], [480, 712], [150, 668], [40, 612], [20, 330]]),
  wahrzeichen: [
    { key: 'brask', name: 'Brask Tower', ...P([1085, 205]), hoehe: 120 },
    { key: 'sendemast', name: 'Wave 44 Mast', ...P([815, 200]), hoehe: 70 },
    { key: 'bildschirme', name: 'The 400 Screens', ...P([745, 425]), hoehe: 30 },
    { key: 'leuchtfeuer', name: 'Old Lighthouse', ...P([1385, 905]), hoehe: 34 },
  ],
  linien: {
    // Railway on a viaduct, diagonal through the north (from the north-west to the river bridge), stops at Central Station.
    hochbahn: { punkte: L([[0, 60], [300, 158], [455, 200], [600, 243], [800, 290], [1000, 322], [1190, 290], [1360, 270], [1536, 250]]), halt: 'zentralstation' },
    // Old diagonal street from before the fire (bible): from the north-west over the plaza to the lighthouse.
    leuchtfeuerweg: L([[190, 225], [745, 425], [1010, 610], [1180, 760], [1385, 905]]),
    // Disused tunnel under 4 AV (bible: Baulos 7), from Station 9 down to the vault under the harbor.
    baulos7: { avenue: '4 AV', punkte: L([[315, 430], [285, 625], [282, 700]]) },
    park: L([[930, 395], [1080, 380], [1250, 412], [1272, 560], [1150, 590], [1000, 575], [895, 552], [888, 450]]),
    see: { ...P([1095, 497]), rx: 66, rz: 26, dreh: 12 },
    kreisel: { ...P([1300, 630]), r: 17 },
    containerfeld: L([[1080, 680], [1230, 700], [1240, 790], [1090, 772]]),
  },
  wasser: {
    fluss: { name: 'The Lichte', breite: 84, linie: L([[1215, 0], [1252, 120], [1300, 250], [1350, 380], [1405, 512], [1458, 640], [1485, 780], [1500, 1024]]) },
    // land/sea border from the west to the lighthouse spit
    kueste: L([[0, 645], [60, 618], [150, 652], [480, 707], [800, 728], [1000, 780], [1200, 858], [1330, 903], [1385, 935], [1425, 895], [1445, 800], [1440, 700]]),
    bruecken: [
      { name: 'North Bridge', punkte: L([[1215, 282], [1360, 275]]) },
      { name: 'Linden Bridge', punkte: L([[1290, 490], [1500, 462]]) },
    ],
    // piers: where they leave the quay, and their length in metres
    piers: [[165, 50], [275, 45], [365, 40], [500, 60], [545, 55], [615, 50], [790, 75], [840, 80], [880, 70], [950, 45], [1180, 40]]
      .map(([px, len]) => ({ ...P([px, kuesteY(px)]), laenge: len })),
  },
  raender: {
    nord: 'railway embankment and the viaduct, police barricades under the arches',
    west: 'crashed landing pods and barricades, facade scenery behind',
    ost: 'the river, the far bank is scenery with lights',
    sued: 'the sea with ships, the lighthouse at the tip',
  },
};

// ---- geometry helpers --------------------------------------------------------------------------
export function imPolygon(p, poly) {
  let drin = false;
  for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) {
    const A = poly[a], B = poly[b];
    if ((A.z > p.z) !== (B.z > p.z) && p.x < (B.x - A.x) * (p.z - A.z) / (B.z - A.z) + A.x) drin = !drin;
  }
  return drin;
}
export function abstandZuLinie(p, linie) {
  let best = Infinity;
  for (let a = 0; a < linie.length - 1; a++) {
    const A = linie[a], B = linie[a + 1], dx = B.x - A.x, dz = B.z - A.z, l2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((p.x - A.x) * dx + (p.z - A.z) * dz) / l2));
    best = Math.min(best, Math.hypot(p.x - A.x - t * dx, p.z - A.z - t * dz));
  }
  return best;
}
export function flaeche(poly) {
  let f = 0;
  for (let a = 0; a < poly.length; a++) { const p = poly[a], q = poly[(a + 1) % poly.length]; f += p.x * q.z - q.x * p.z; }
  return Math.abs(f) / 2;
}

export const ort = (key) => ORTE.find((o) => o.key === key) || null;
export function viertelAn(p) {
  for (const [k, v] of Object.entries(VIERTEL)) if (imPolygon(p, v.umriss)) return k;
  return null;
}
export const imViertel = (o, viertel) => viertelAn(o) === viertel;
export const imKern = (p) => imPolygon(p, LICHTHAFEN.kern);
export function aufStrasse(p, rand = 0) {
  return STRASSEN.some((s) => abstandZuLinie(p, s.punkte) < s.breite / 2 + rand);
}
export function imSee(p) {
  const s = LICHTHAFEN.linien.see, d = -s.dreh * Math.PI / 180;
  const dx = p.x - s.x, dz = p.z - s.z, u = dx * Math.cos(d) - dz * Math.sin(d), v = dx * Math.sin(d) + dz * Math.cos(d);
  return (u / s.rx) ** 2 + (v / s.rz) ** 2 <= 1;
}

// ---- building lots along the streets (Phase 2 builds houses on them) ---------------------------
function lcg(saat) { let s = saat >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// Do two convex outlines overlap (separating axis test), with a gap of luft metres?
function ueberlappt(A, B, luft = 0) {
  for (const poly of [A, B]) for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length], nx = q.z - p.z, nz = p.x - q.x, l = Math.hypot(nx, nz);
    const proj = (P) => P.map((e) => (e.x * nx + e.z * nz) / l);
    const a = proj(A), b = proj(B);
    if (Math.max(...a) + luft <= Math.min(...b) || Math.max(...b) + luft <= Math.min(...a)) return false;
  }
  return true;
}

// A lot: centre x, z, size w (along the street) × d (deep), turn dreh (radians), district and height.
export function parzellen(saat = 44) {
  const r = lcg(saat), out = [], gw = 4;           // gw: sidewalk
  const platz = ort('platz'), park = LICHTHAFEN.linien.park, container = LICHTHAFEN.linien.containerfeld;
  const frei = (p) => imKern(p) && !imPolygon(p, park) && !imPolygon(p, container)
    && Math.hypot(p.x - platz.x, p.z - platz.z) > platz.radius + 8
    && abstandZuLinie(p, LICHTHAFEN.linien.hochbahn.punkte) > 7;
  for (const s of STRASSEN) for (let a = 0; a < s.punkte.length - 1; a++) {
    const A = s.punkte[a], B = s.punkte[a + 1], lx = B.x - A.x, lz = B.z - A.z, len = Math.hypot(lx, lz);
    const ux = lx / len, uz = lz / len, nx = -uz, nz = ux, dreh = Math.atan2(uz, ux);
    for (const [seite, reihe] of [[1, 0], [-1, 0], [1, 1], [-1, 1]]) {
      let t = 4 + r() * 4;
      while (t < len - 4) {
        const w = 8 + r() * 11, d = 9 + r() * 9;
        const m = s.breite / 2 + gw + d / 2 + reihe * 20;
        const c = { x: A.x + ux * (t + w / 2) + nx * m * seite, z: A.z + uz * (t + w / 2) + nz * m * seite };
        const ecken = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => ({ x: c.x + ux * i * w / 2 + nx * j * d / 2, z: c.z + uz * i * w / 2 + nz * j * d / 2 }));
        const ok = frei(c) && !aufStrasse(c, 2.5) && ecken.every((e) => frei(e) && !aufStrasse(e, 2.5))
          && out.every((o) => Math.hypot(o.x - c.x, o.z - c.z) > 40 || !ueberlappt(o.ecken, ecken, 1.5));
        if (ok) {
          const vk = viertelAn(c) || 'hafen', h = VIERTEL[vk].hoehe;
          const vor = (k) => { for (let j = 2; j < 34; j += 2) if (aufStrasse({ x: c.x + nx * k * (d / 2 + j), z: c.z + nz * k * (d / 2 + j) })) return j; return 99; };
          const jv = vor(1), jh = vor(-1), um = jv === jh ? seite > 0 : jh < jv;   // local +z (front) faces the nearer street
          out.push({ x: c.x, z: c.z, w, d, dreh: um ? dreh + Math.PI : dreh, ecken, reihe, viertel: vk, hoehe: Math.round(h[0] + r() * r() * (h[1] - h[0])) });
        }
        t += w + 1 + r() * 2;
      }
    }
  }
  fuelleLuecken(out, saat, frei, gw);
  out.tore = schlitze(out, gw);
  return out;
}

// third pass: the narrow slits left between two neighbouring houses of a front row (0.3–5.5 m) get a wall with a gate,
// flush with the facades, so the street front is closed: [{ x, z, w, dreh }] (local +z towards the street)
function schlitze(out, gw) {
  const tore = [];
  for (const s of STRASSEN) for (let a = 0; a < s.punkte.length - 1; a++) {
    const A = s.punkte[a], B = s.punkte[a + 1], lx = B.x - A.x, lz = B.z - A.z, len = Math.hypot(lx, lz);
    const ux = lx / len, uz = lz / len, nx = -uz, nz = ux, dreh = Math.atan2(uz, ux), vorn = s.breite / 2 + gw;
    for (const seite of [1, -1]) {
      const iv = [];
      for (const o of out) {
        if (Math.abs(Math.sin(o.dreh - dreh)) > 0.2) continue;   // only houses along this street
        const q = o.ecken.map((e) => [(e.x - A.x) * ux + (e.z - A.z) * uz, ((e.x - A.x) * nx + (e.z - A.z) * nz) * seite]);
        const v0 = Math.min(...q.map((v) => v[1]));
        if (Math.abs(v0 - vorn) > 1.2) continue;                  // its front stands on the building line
        iv.push([Math.min(...q.map((v) => v[0])), Math.max(...q.map((v) => v[0]))]);
      }
      iv.sort((x, y) => x[0] - y[0]);
      for (let i = 0; i + 1 < iv.length; i++) {
        const g0 = iv[i][1], g1 = iv[i + 1][0], w = g1 - g0;
        if (w < 0.3 || w > 5.5 || g0 < 0 || g1 > len) continue;
        const tm = (g0 + g1) / 2, m = vorn + 0.3;
        const c = { x: A.x + ux * tm + nx * m * seite, z: A.z + uz * tm + nz * m * seite };
        if (aufStrasse(c, 1)) continue;
        tore.push({ x: c.x, z: c.z, w: w + 0.3, dreh: seite > 0 ? dreh + Math.PI : dreh });
      }
    }
  }
  return tore;
}

// second pass: close the gaps of the front rows with narrower houses (own seed, appended, so earlier lots stay put).
// Infill lots carry fueller: true and never become story or interior lots.
function fuelleLuecken(out, saat, frei, gw) {
  const r = lcg(saat + 1);
  for (const s of STRASSEN) for (let a = 0; a < s.punkte.length - 1; a++) {
    const A = s.punkte[a], B = s.punkte[a + 1], lx = B.x - A.x, lz = B.z - A.z, len = Math.hypot(lx, lz);
    const ux = lx / len, uz = lz / len, nx = -uz, nz = ux, dreh = Math.atan2(uz, ux);
    for (const seite of [1, -1]) {
      const vorn = s.breite / 2 + gw;
      // what already stands along this side: intervals of the corner projections
      const iv = [];
      for (const o of out) {
        const q = o.ecken.map((e) => [(e.x - A.x) * ux + (e.z - A.z) * uz, ((e.x - A.x) * nx + (e.z - A.z) * nz) * seite]);
        if (Math.max(...q.map((v) => v[1])) < vorn - 1 || Math.min(...q.map((v) => v[1])) > vorn + 18) continue;
        iv.push([Math.min(...q.map((v) => v[0])), Math.max(...q.map((v) => v[0]))]);
      }
      iv.sort((x, y) => x[0] - y[0]);
      let t = 3;
      const luecken = [];
      for (const [i0, i1] of iv) { if (i0 - t >= 3.6) luecken.push([t, Math.min(i0, len - 3)]); t = Math.max(t, i1); }
      if (len - 3 - t >= 3.6) luecken.push([t, len - 3]);
      for (const [g0, g1] of luecken) {   // greedy: the widest house that fits at t, else step on
        let t = g0 + 0.2;
        while (g1 - t >= 5) {
          let ok = null;
          for (let w = Math.min(15, g1 - t - 0.2); w >= 5 && !ok; w -= 1.5) for (const d of [10 + r() * 6, 8]) {
            const tm = t + w / 2, m = vorn + d / 2;
            const c = { x: A.x + ux * tm + nx * m * seite, z: A.z + uz * tm + nz * m * seite };
            const ecken = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => ({ x: c.x + ux * i * w / 2 + nx * j * d / 2, z: c.z + uz * i * w / 2 + nz * j * d / 2 }));
            if (frei(c) && !aufStrasse(c, 2.5) && ecken.every((e) => frei(e) && !aufStrasse(e, 2.5))
              && out.every((o) => Math.hypot(o.x - c.x, o.z - c.z) > 40 || !ueberlappt(o.ecken, ecken, 0.3))) { ok = { c, w, d, ecken }; break; }
          }
          if (!ok) { t += 1; continue; }
          const { c, w, d, ecken } = ok, vk = viertelAn(c) || 'hafen', h = VIERTEL[vk].hoehe;
          out.push({ x: c.x, z: c.z, w, d, dreh: seite > 0 ? dreh + Math.PI : dreh, ecken, reihe: 0, fueller: true, viertel: vk, hoehe: Math.round(h[0] + r() * r() * (h[1] - h[0])) });
          t += w + 0.2;
        }
      }
    }
  }
}
