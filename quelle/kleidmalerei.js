// Painted clothes of the townsfolk (Justin, 31.12.): collars, seams, pockets, folds, weave and wear, painted into one atlas.
// The bodies have no texture coordinates (leute.glb stays under 1 MB), so the cloth is painted round each part: across =
// the angle round its axis (0 = front), up = its height. The atlas holds factors (128 = unchanged) that multiply the
// vertex colour, so every coat tint and the instanced crowd keep their colour. One row per figure, painted when first used.
// Positions below are in metres of the build (werkzeuge/blender/leute_buerger.py, leute_story.py): z = height above ground,
// u = arc length from the middle of the front.

export const FIGUREN = ['buerger_a', 'buerger_b', 'buerger_c', 'buerger_d', 'buerger_e', 'buerger_f', 'nora', 'aydin', 'mara', 'ben', 'kommissar', 'polizist', 'techniker', 'alvarez', 'gala_holm', 'gala_teo', 'gala_vale', 'gala_herr', 'gala_dame', 'gala_lady'];
export const BREITE = 1024, ZEILE = 192;
// part: column in the atlas [px from, px wide], radius of the limb (m), node-local height [from, to], build height of the node's origin
export const TEILE = {
  rumpf: { x: 0, w: 512, r: 0.19, y: [-0.56, 0.68], z0: 0.95 },
  arm: { x: 512, w: 256, r: 0.055, y: [-0.68, 0.08], z0: 1.39 },
  bein: { x: 768, w: 256, r: 0.078, y: [-0.96, 0.08], z0: 0.92 },
};
const GROESSE = { buerger_a: 1.80, buerger_b: 1.70, buerger_c: 1.88, buerger_d: 1.62, buerger_e: 1.64, buerger_f: 1.74, nora: 1.70, aydin: 1.62, mara: 1.64, ben: 1.80, kommissar: 1.80, polizist: 1.82, techniker: 1.74, alvarez: 1.62, gala_holm: 1.62, gala_teo: 1.80, gala_vale: 1.80, gala_herr: 1.80, gala_dame: 1.70, gala_lady: 1.62 };

const DUNKEL = [0.56, 0.52, 0.66], HELL = [1.34, 1.29, 1.18];     // shadows lean violet, lights lean warm
const klemm = (v, a, b) => Math.min(b, Math.max(a, v));
const zufall = (i, j) => { let h = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function rauschen(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (zufall(i, j) * (1 - a) + zufall(i + 1, j) * a) * (1 - b) + (zufall(i, j + 1) * (1 - a) + zufall(i + 1, j + 1) * a) * b;
}

// The painter of one part: f holds r, g, b factors per texel, texel (i, j) lies at u(i), z(j)
function maler(teil, k) {
  const T = TEILE[teil], w = T.w, h = ZEILE, umfang = 2 * Math.PI * T.r, f = new Float32Array(w * h * 3).fill(1);
  const u = (i) => ((i + 0.5) / w - 0.5) * umfang, z = (j) => T.z0 + (T.y[0] + (j + 0.5) / h * (T.y[1] - T.y[0])) / k;
  const jVon = (zz) => Math.floor(((zz - T.z0) * k - T.y[0]) / (T.y[1] - T.y[0]) * h), iVon = (uu) => Math.floor((uu / umfang + 0.5) * w);
  const mische = (i, j, farbe, s) => { const o = (j * w + ((i % w) + w) % w) * 3; for (let c = 0; c < 3; c++) f[o + c] *= 1 + (farbe[c] - 1) * s; };   // round the back
  // every texel inside the box [u0,u1] × [z0,z1]
  const feld = (u0, u1, z0, z1, tu) => { for (let j = Math.max(0, jVon(z0)); j <= Math.min(h - 1, jVon(z1)); j++) for (let i = iVon(u0); i <= iVon(u1); i++) tu(i, j, u(i), z(j)); };
  const M = {
    f, teil, umfang,
    alle: (tu) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) tu(i, j, u(i), z(j)); },
    mische,
    ton: (u0, u1, z0, z1, farbe, s = 1) => feld(u0, u1, z0, z1, (i, j, x, y) => { if (x >= u0 && x <= u1 && y >= z0 && y <= z1) mische(i, j, farbe, s); }),
    // a stroke along points [u, z], half width d metres, soft towards its edge and thinning at both ends (spitz)
    strich(pts, d, farbe, s = 1, spitz = false) {
      for (let n = 0; n + 1 < pts.length; n++) {
        const [a, b] = pts[n], [c, e] = pts[n + 1], du = c - a, dz = e - b, l2 = du * du + dz * dz || 1e-9;
        feld(Math.min(a, c) - d, Math.max(a, c) + d, Math.min(b, e) - d, Math.max(b, e) + d, (i, j, x, y) => {
          const t = klemm(((x - a) * du + (y - b) * dz) / l2, 0, 1), g = (n + t) / (pts.length - 1);
          const br = spitz ? d * (0.25 + 0.75 * Math.sin(Math.PI * g)) : d, ab = Math.hypot(x - a - du * t, y - b - dz * t);
          if (ab < br && (t < 1 || n + 2 === pts.length)) mische(i, j, farbe, s * klemm((br - ab) / (br * 0.5), 0, 1));
        });
      }
    },
  };
  // a seam: dark groove, a light lip beside it, a row of stitches
  M.naht = (pts, { s = 0.8, stich = true, breit = 0.0045 } = {}) => {
    const senk = Math.abs(pts[pts.length - 1][1] - pts[0][1]) > Math.abs(pts[pts.length - 1][0] - pts[0][0]);
    const um = (d) => pts.map(([a, b]) => (senk ? [a + d, b] : [a, b + d]));
    M.strich(pts, breit, DUNKEL, s); M.strich(um(breit * 1.7), breit, HELL, s * 0.6);
    if (!stich) return;
    const q = um(-breit * 2.6);
    for (let n = 0; n + 1 < q.length; n++) {
      const [a, b] = q[n], [c, e] = q[n + 1], l = Math.hypot(c - a, e - b), m = Math.max(1, Math.round(l / 0.028));
      for (let i = 0; i < m; i++) M.strich([[a + (c - a) * i / m, b + (e - b) * i / m], [a + (c - a) * (i + 0.55) / m, b + (e - b) * (i + 0.55) / m]], breit * 0.7, HELL, s * 0.8);
    }
  };
  // a fold: a soft shadow with its lit ridge above
  M.falte = (pts, d = 0.018, s = 0.6) => { M.strich(pts, d, DUNKEL, s, true); M.strich(pts.map(([a, b]) => [a, b + d * 1.25]), d * 0.8, HELL, s * 0.65, true); };
  M.knopf = (x, y, r = 0.011) => { M.strich([[x, y - 0.002], [x, y - 0.0021]], r * 1.5, DUNKEL, 0.9); M.strich([[x + 0.002, y + 0.002], [x + 0.002, y + 0.0021]], r * 0.8, HELL, 1); };
  // a patch pocket: shadow under the flap, stitched outline
  M.tasche = (x, y, b, ho, klappe = true) => {
    M.naht([[x - b / 2, y - ho / 2], [x + b / 2, y - ho / 2]]); M.naht([[x - b / 2, y - ho / 2], [x - b / 2, y + ho / 2]], { stich: false }); M.naht([[x + b / 2, y - ho / 2], [x + b / 2, y + ho / 2]], { stich: false });
    if (!klappe) { M.naht([[x - b / 2, y + ho / 2], [x + b / 2, y + ho / 2]]); return; }
    M.strich([[x - b / 2, y + ho / 2 - 0.022], [x, y + ho / 2 - 0.034], [x + b / 2, y + ho / 2 - 0.022]], 0.012, DUNKEL, 0.85);
    M.naht([[x - b / 2, y + ho / 2 + 0.006], [x + b / 2, y + ho / 2 + 0.006]]);
  };
  // ribbed knit (cuffs, hems): upright ribs between two heights
  M.rippen = (z0, z1, weit = 0.016, s = 0.55, u0 = -umfang / 2, u1 = umfang / 2) => feld(u0, u1, z0, z1, (i, j, x, y) => {
    if (y < z0 || y > z1 || x < u0 || x > u1) return;
    const q = Math.sin(x / weit * 2 * Math.PI); mische(i, j, q < 0 ? DUNKEL : HELL, s * Math.abs(q));
  });
  M.reiss = (x, z0, z1) => {
    M.strich([[x, z0], [x, z1]], 0.011, DUNKEL, 0.8);
    for (let y = z0; y < z1; y += 0.018) M.strich([[x - 0.004, y], [x + 0.004, y]], 0.0035, HELL, 1);
    M.strich([[x + 0.019, z0], [x + 0.019, z1]], 0.0045, HELL, 0.5); M.strich([[x - 0.019, z0], [x - 0.019, z1]], 0.0045, DUNKEL, 0.5);
  };
  return M;
}

// Brush patches and the grain of the cloth over the whole part
function grund(M, art, saat) {
  M.alle((i, j, x, y) => {
    const a = rauschen(x * 16 + saat, y * 7) - 0.5, b = rauschen(x * 55 - saat, y * 22) - 0.5;   // long brush strokes
    let v = a * 0.24 + b * 0.14, warm = (rauschen(x * 9, y * 9 + saat) - 0.5) * 0.1;
    if (art === 'denim') v += (((i + j * 2) % 6 < 2 ? 0.09 : -0.04) + (zufall(i, j + saat) - 0.5) * 0.16);
    else if (art === 'strick') v += Math.sin(x * 2 * Math.PI / 0.022) * 0.11 + ((j % 4) < 1 ? -0.07 : 0);
    else if (art === 'cord') v += Math.sin(x * 2 * Math.PI / 0.028) * 0.18;
    else if (art === 'wolle') v += (zufall(i + saat, j) - 0.5) * 0.24 + (rauschen(x * 130, y * 130) - 0.5) * 0.2;
    else if (art === 'leinen') v += ((i % 5) < 1 ? -0.07 : 0) + ((j % 4) < 1 ? -0.07 : 0);
    else if (art === 'glatt') v += Math.max(0, rauschen(x * 26, y * 4.5 + saat) - 0.62) * 0.8;
    const o = (j * TEILE[M.teil].w + i) * 3;
    M.f[o] *= 1 + v + warm; M.f[o + 1] *= 1 + v; M.f[o + 2] *= 1 + v - warm;
  });
}

// What every garment has: shade under the collar, at the armpits and the hem, side seams, folds at waist, elbow, knee
function rumpfGrund(M, saum = 0.80) {
  M.ton(-0.6, 0.6, 1.485, 1.53, DUNKEL, 0.45);
  M.ton(-0.6, 0.6, 1.525, 1.56, HELL, 0.7);
  for (const s of [-1, 1]) {
    M.naht([[s * 0.29, saum], [s * 0.30, 1.05], [s * 0.31, 1.36]], { stich: false });
    M.falte([[s * 0.25, 1.33], [s * 0.19, 1.27], [s * 0.10, 1.25]], 0.02, 0.55);
    M.falte([[s * 0.28, 1.14], [s * 0.20, 1.09], [s * 0.09, 1.11]], 0.018, 0.55);
    M.falte([[s * 0.26, 1.01], [s * 0.17, 1.03], [s * 0.11, 0.99]], 0.015, 0.45);
    M.falte([[s * 0.52, 1.30], [s * 0.40, 1.16], [s * 0.36, 1.02]], 0.022, 0.4);       // back
  }
  M.naht([[-0.24, 1.40], [-0.12, 1.43], [0, 1.45]], { stich: false, s: 0.5 }); M.naht([[0, 1.45], [0.12, 1.43], [0.24, 1.40]], { stich: false, s: 0.5 });
}
function aermel(M, { buendchen = 'naht', flicken = false } = {}) {
  const h = M.umfang / 2;
  M.naht([[-h, 1.36], [-0.06, 1.33], [0, 1.325], [0.06, 1.33], [h, 1.36]], { s: 0.7 });             // shoulder
  M.naht([[h * 0.96, 0.92], [h * 0.96, 1.33]], { stich: false, s: 0.6 });
  M.falte([[-0.09, 1.145], [-0.03, 1.12], [0.05, 1.135]], 0.012, 0.8);
  M.falte([[-0.07, 1.10], [0.01, 1.085], [0.09, 1.105]], 0.011, 0.7);
  M.falte([[-0.02, 1.175], [0.07, 1.16]], 0.009, 0.55);
  if (flicken) M.tasche(h - 0.001, 1.09, 0.09, 0.11, false);
  if (buendchen === 'rippe') { M.rippen(0.855, 0.925, 0.014, 0.65); M.naht([[-h, 0.928], [h, 0.928]], { stich: false }); }
  else { M.naht([[-h, 0.915], [h, 0.915]]); M.ton(-h, h, 0.85, 0.875, DUNKEL, 0.35); }
  M.ton(-h, h, 0.60, 0.853, [1, 1, 1], 0);
}
function hose(M, art, { nieten = false, saum = true } = {}) {
  const h = M.umfang / 2;
  M.naht([[h * 0.5, 0.14], [h * 0.5, 0.88]], { stich: art === 'denim' }); M.naht([[-h * 0.5, 0.14], [-h * 0.5, 0.88]], { stich: art === 'denim' });
  M.strich([[0, 0.16], [0, 0.52]], 0.012, HELL, art === 'denim' ? 0.35 : 0.6); M.strich([[0, 0.54], [0, 0.82]], 0.012, HELL, 0.35);   // crease
  M.ton(-0.07, 0.07, 0.48, 0.55, HELL, art === 'denim' ? 0.45 : 0.25);                           // worn knees
  for (const [z, s] of [[0.56, 0.6], [0.47, 0.75], [0.43, 0.5], [0.19, 0.7], [0.155, 0.55]]) M.falte([[-0.09, z + 0.012], [-0.01, z - 0.008], [0.09, z + 0.018]], 0.011, s);
  M.falte([[-0.10, 0.90], [-0.05, 0.84], [0.02, 0.83]], 0.014, 0.7); M.falte([[0.10, 0.88], [0.06, 0.81], [0.01, 0.79]], 0.012, 0.55);
  M.naht([[-0.085, 0.86], [-0.05, 0.80], [-0.085 + 0.05, 0.79]], { stich: art === 'denim' });
  if (art === 'denim') { for (const s of [-1, 1]) M.tasche(h - 0.06 * s - (s < 0 ? M.umfang : 0), 0.82, 0.09, 0.09, false); }
  if (nieten) { M.knopf(-0.085, 0.862, 0.008); M.knopf(-0.036, 0.792, 0.008); }
  if (saum) { M.naht([[-h, 0.135], [h, 0.135]]); M.ton(-h, h, 0.08, 0.20, DUNKEL, 0.3); }
}
// shoes (their geometry hangs below the trousers): sole edge, toe cap, stitching
function schuh(M) {
  const h = M.umfang / 2;
  M.ton(-h, h, -0.05, 0.03, DUNKEL, 0.55);
  M.naht([[-h, 0.036], [h, 0.036]], { stich: false });
  M.strich([[-0.07, 0.075], [-0.03, 0.055], [0.03, 0.055], [0.07, 0.075]], 0.005, HELL, 0.8);
}
// the skirt of a long coat hangs on the leg nodes
function schoss(M, unten) {
  const h = M.umfang / 2;
  M.naht([[-h, unten + 0.03], [h, unten + 0.03]]); M.ton(-h, h, unten - 0.02, unten + 0.015, DUNKEL, 0.4);
  for (const x of [-0.09, 0.02, 0.11]) M.falte([[x, unten + 0.02], [x + 0.012, (unten + 0.88) / 2], [x - 0.01, 0.86]], 0.016, 0.55);
}

// per figure: cloth of torso, arms and legs, then what makes it its own
const KLEID = {
  buerger_a: {   // blouson with ribbed cuffs, jeans
    rumpf: ['glatt', (M) => { rumpfGrund(M); M.rippen(0.80, 0.86); M.naht([[-0.3, 0.866], [0.3, 0.866]]); M.rippen(1.49, 1.56, 0.018); M.reiss(0, 0.86, 1.45);
      for (const s of [-1, 1]) { M.naht([[s * 0.02, 1.31], [s * 0.13, 1.33], [s * 0.29, 1.36]]); M.naht([[s * 0.09, 0.92], [s * 0.17, 1.04]], { breit: 0.007 }); M.falte([[s * 0.05, 0.89], [s * 0.15, 0.88]], 0.014, 0.6); } }],
    arm: ['glatt', (M) => aermel(M, { buendchen: 'rippe' })], bein: ['denim', (M) => { hose(M, 'denim', { nieten: true }); schuh(M); }] },
  buerger_b: {   // long wool coat with lapels and belt
    rumpf: ['wolle', (M) => { rumpfGrund(M, 0.84); for (const s of [-1, 1]) { M.strich([[s * 0.004, 1.24], [s * 0.075, 1.38], [s * 0.095, 1.45], [s * 0.05, 1.47], [s * 0.085, 1.51]], 0.008, DUNKEL, 0.85); M.strich([[s * 0.012, 1.26], [s * 0.078, 1.39]], 0.006, HELL, 0.8);
      M.naht([[s * 0.08, 0.90], [s * 0.19, 0.95]], { breit: 0.008 }); M.naht([[s * 0.09, 1.11], [s * 0.11, 1.30], [s * 0.20, 1.40]], { stich: false }); }
      M.naht([[0.012, 0.84], [0.012, 1.05]]); M.ton(-0.6, 0.6, 1.058, 1.103, DUNKEL, 0.3); M.naht([[-0.6, 1.058], [0.6, 1.058]]); M.naht([[-0.6, 1.103], [0.6, 1.103]]); for (const y of [1.20, 0.98, 0.88]) M.knopf(0.03, y, 0.015); }],
    arm: ['wolle', (M) => { aermel(M); M.naht([[-0.18, 0.955], [0.18, 0.955]]); }], bein: ['wolle', (M) => { schoss(M, 0.50); hose(M, 'stoff'); schoss(M, 0.50); schuh(M); }] },
  buerger_c: {   // hoodie under a quilted vest, cargo trousers
    rumpf: ['glatt', (M) => { rumpfGrund(M, 0.76); for (const z of [0.955, 1.045, 1.135, 1.225, 1.315, 1.405]) { M.strich([[-0.6, z], [0.6, z]], 0.012, DUNKEL, 0.6); M.strich([[-0.6, z + 0.022], [0.6, z + 0.022]], 0.013, HELL, 0.45); }
      M.reiss(0, 0.93, 1.46); M.rippen(0.76, 0.80); M.tasche(0, 0.87, 0.28, 0.11, false); }],
    arm: ['wolle', (M) => aermel(M, { buendchen: 'rippe' })], bein: ['leinen', (M) => { hose(M, 'stoff'); M.tasche(0.12, 0.66, 0.11, 0.14); M.tasche(-0.12, 0.66, 0.11, 0.14); schuh(M); }] },
  buerger_d: {   // quilted jacket
    rumpf: ['glatt', (M) => { rumpfGrund(M, 0.78); for (let z = 0.885; z < 1.45; z += 0.09) { M.strich([[-0.6, z], [0.6, z]], 0.008, DUNKEL, 0.45); M.strich([[-0.6, z + 0.018], [0.6, z + 0.018]], 0.011, HELL, 0.3); }
      M.reiss(0, 0.79, 1.50); for (const s of [-1, 1]) M.naht([[s * 0.09, 0.92], [s * 0.18, 0.94]], { breit: 0.008 });
      M.strich([[-0.12, 1.45], [-0.06, 1.30], [0.08, 1.10], [0.20, 0.95]], 0.022, DUNKEL, 0.4); }],                   // shadow of the bag strap
    arm: ['glatt', (M) => { aermel(M); for (const z of [1.02, 1.21]) M.naht([[-0.18, z], [0.18, z]], { stich: false }); }], bein: ['wolle', (M) => { hose(M, 'stoff'); schuh(M); }] },
  buerger_e: {   // rain jacket, leggings
    rumpf: ['glatt', (M) => { rumpfGrund(M); M.rippen(0.80, 0.83); M.reiss(0, 0.81, 1.50); for (const s of [-1, 1]) { M.naht([[s * 0.03, 1.34], [s * 0.12, 1.34], [s * 0.20, 1.29]]); M.naht([[s * 0.08, 0.90], [s * 0.16, 0.99]], { breit: 0.008 }); M.naht([[s * 0.16, 0.84], [s * 0.14, 1.30]], { stich: false }); } }],
    arm: ['glatt', (M) => { aermel(M, { buendchen: 'rippe' }); M.naht([[-0.18, 1.24], [0.18, 1.24]]); }],
    bein: ['strick', (M) => { const h = M.umfang / 2; M.strich([[h * 0.5, 0.14], [h * 0.5, 0.88]], 0.014, HELL, 1); M.strich([[-h * 0.5, 0.14], [-h * 0.5, 0.88]], 0.014, HELL, 1); M.falte([[-0.08, 0.47], [0.08, 0.485]], 0.011, 0.6); M.falte([[-0.08, 0.17], [0.08, 0.19]], 0.01, 0.5); schuh(M); }] },
  buerger_f: {   // cardigan over a shirt, corduroys
    rumpf: ['strick', (M) => { rumpfGrund(M, 0.78); M.rippen(0.78, 0.83); M.ton(-0.035, 0.035, 1.36, 1.52, HELL, 0.55);
      for (const s of [-1, 1]) { M.strich([[s * 0.008, 0.80], [s * 0.008, 1.27], [s * 0.04, 1.40], [s * 0.075, 1.50]], 0.016, HELL, 0.45); M.naht([[s * 0.028, 0.80], [s * 0.028, 1.26], [s * 0.095, 1.50]]); M.tasche(s * 0.12, 0.92, 0.11, 0.11, false); M.rippen(0.955, 0.985, 0.014, 0.5, s * 0.12 - 0.055, s * 0.12 + 0.055); }
      for (const y of [1.22, 1.10, 0.98, 0.86]) M.knopf(-0.014, y); }],
    arm: ['strick', (M) => { aermel(M, { buendchen: 'rippe' }); M.ton(-0.06, 0.06, 1.07, 1.17, DUNKEL, 0.2); }], bein: ['cord', (M) => { hose(M, 'stoff'); schuh(M); }] },
  nora: {        // knit pullover under the apron
    rumpf: ['strick', (M) => { rumpfGrund(M, 0.84); M.rippen(0.84, 0.885); M.rippen(1.46, 1.53, 0.016);
      for (const s of [-1, 1]) { M.naht([[s * 0.005, 0.99], [s * 0.095, 0.99]]); M.naht([[s * 0.085, 1.345], [s * 0.005, 1.345]]); M.naht([[s * 0.165, 0.86], [s * 0.155, 1.05]]); } }],
    arm: ['strick', (M) => aermel(M, { buendchen: 'rippe' })], bein: ['denim', (M) => { hose(M, 'denim'); schuh(M); }] },
  aydin: {       // heavy cable-knit cardigan
    rumpf: ['strick', (M) => { rumpfGrund(M, 0.74); M.rippen(0.74, 0.805, 0.018, 0.7);
      for (const x of [-0.135, -0.085, 0.085, 0.135]) for (let z = 0.82; z < 1.40; z += 0.07) { M.strich([[x - 0.018, z], [x + 0.018, z + 0.07]], 0.009, HELL, 0.6); M.strich([[x + 0.018, z], [x - 0.018, z + 0.07]], 0.008, DUNKEL, 0.55); }
      M.naht([[0.022, 0.80], [0.022, 1.20]]); M.ton(-0.04, 0.04, 1.34, 1.52, HELL, 0.45); }],
    arm: ['strick', (M) => { aermel(M, { buendchen: 'rippe' }); for (let z = 0.95; z < 1.28; z += 0.06) M.strich([[-0.02, z], [0.02, z + 0.06]], 0.007, HELL, 0.55); }], bein: ['wolle', (M) => { hose(M, 'stoff'); schuh(M); }] },
  alvarez: {     // the old neighbour: cardigan under a crocheted shawl, a long faded skirt
    rumpf: ['strick', (M) => { rumpfGrund(M); M.rippen(0.80, 0.85); M.naht([[0.022, 0.86], [0.022, 1.14]]);
      for (let z = 1.36; z < 1.52; z += 0.035) for (let x = -0.3; x < 0.3; x += 0.045) { M.strich([[x, z], [x + 0.022, z + 0.022], [x + 0.045, z]], 0.006, DUNKEL, 0.6); M.strich([[x, z - 0.012], [x + 0.022, z + 0.01], [x + 0.045, z - 0.012]], 0.005, HELL, 0.5); } }],
    arm: ['strick', (M) => aermel(M, { buendchen: 'rippe' })], bein: ['wolle', (M) => { schoss(M, 0.30); for (const x of [-0.14, -0.05, 0.05, 0.15]) M.falte([[x, 0.32], [x + 0.01, 0.58], [x, 0.82]], 0.014, 0.5); schuh(M); }] },
  mara: {        // trench coat
    rumpf: ['leinen', (M) => { rumpfGrund(M, 0.78); M.naht([[0.085, 0.80], [0.085, 1.20], [0.11, 1.40]]); M.naht([[-0.085, 0.80], [-0.085, 1.00]]);
      for (const s of [-1, 1]) { M.strich([[s * 0.006, 1.22], [s * 0.07, 1.37], [s * 0.095, 1.45], [s * 0.05, 1.47], [s * 0.085, 1.52]], 0.008, DUNKEL, 0.85); M.naht([[s * 0.09, 0.90], [s * 0.17, 0.97]], { breit: 0.008 }); }
      M.naht([[-0.6, 1.33], [-0.34, 1.27], [-0.12, 1.33]]); M.naht([[0.34, 1.27], [0.6, 1.33]]); M.naht([[-0.6, 1.04], [0.6, 1.04]]); M.naht([[-0.6, 1.092], [0.6, 1.092]]); }],
    arm: ['leinen', (M) => { aermel(M); M.naht([[-0.18, 0.96], [0.18, 0.96]]); M.naht([[-0.18, 0.99], [0.18, 0.99]]); }], bein: ['denim', (M) => { hose(M, 'denim'); schuh(M); }] },
  ben: {         // washed-out work jacket
    rumpf: ['leinen', (M) => { rumpfGrund(M, 0.79); M.rippen(0.79, 0.85, 0.022, 0.4); M.reiss(0, 0.85, 1.22);
      for (const s of [-1, 1]) { M.naht([[s * 0.01, 1.24], [s * 0.065, 1.38], [s * 0.085, 1.50]]); M.naht([[s * 0.04, 1.27], [s * 0.20, 1.29]]); M.naht([[s * 0.20, 0.87], [s * 0.21, 1.29]]); M.tasche(s * 0.12, 0.93, 0.11, 0.10); }
      M.ton(-0.6, 0.6, 1.38, 1.47, HELL, 0.2); }],
    arm: ['leinen', (M) => { aermel(M); M.ton(-0.07, 0.07, 1.05, 1.19, HELL, 0.45); M.tasche(0.17, 1.09, 0.10, 0.12, false); }], bein: ['denim', (M) => { hose(M, 'denim', { nieten: true }); schuh(M); }] },
};
// evening dress (gala.glb): satin with long falls, dinner jackets with a pressed trouser stripe
function robe(M, unten) {
  for (const [x, dx] of [[-0.16, -0.03], [-0.09, 0.012], [-0.02, -0.01], [0.05, 0.015], [0.12, 0.028], [0.18, 0.04]]) M.falte([[x + dx, unten + 0.03], [x + dx * 0.4, (unten + 0.88) / 2], [x * 0.7, 0.87]], 0.02, 0.62);
  M.naht([[-M.umfang / 2, unten + 0.035], [M.umfang / 2, unten + 0.035]], { stich: false, s: 0.5 });
}
const mieder = (M) => { rumpfGrund(M, 0.82); for (const s of [-1, 1]) { M.naht([[s * 0.07, 0.86], [s * 0.05, 1.10], [s * 0.11, 1.34]], { stich: false, s: 0.6 }); M.falte([[s * 0.02, 1.08], [s * 0.10, 1.13], [s * 0.20, 1.12]], 0.013, 0.5); M.falte([[s * 0.03, 1.02], [s * 0.12, 1.06]], 0.011, 0.45); } };
const smoking = (M) => { rumpfGrund(M, 0.79); for (const s of [-1, 1]) { M.naht([[s * 0.10, 0.88], [s * 0.20, 0.89]], { stich: false }); M.naht([[s * 0.07, 0.80], [s * 0.012, 0.93], [s * 0.012, 1.10]], { stich: false, s: 0.6 }); } };
const buegelfalte = (M) => { const h = M.umfang / 2; M.strich([[h * 0.5, 0.14], [h * 0.5, 0.88]], 0.009, HELL, 0.9); M.strich([[-h * 0.5, 0.14], [-h * 0.5, 0.88]], 0.009, HELL, 0.9); hose(M, 'stoff'); schuh(M); };
const ABEND = {
  herr: { rumpf: ['glatt', smoking], arm: ['glatt', (M) => aermel(M)], bein: ['wolle', buegelfalte] },
  kleid: (unten) => ({ rumpf: ['glatt', mieder], arm: ['glatt', (M) => M.falte([[-0.05, 1.12], [0.05, 1.125]], 0.01, 0.35)], bein: ['glatt', (M) => robe(M, unten)] }),
};
KLEID.gala_teo = KLEID.gala_vale = KLEID.gala_herr = ABEND.herr;
KLEID.gala_holm = ABEND.kleid(0.04); KLEID.gala_dame = ABEND.kleid(0.04); KLEID.gala_lady = ABEND.kleid(0.10);
const SONST = {   // the police, Hartmann, Oskar: seams and folds, their own parts are modelled
  rumpf: ['leinen', (M) => { rumpfGrund(M); M.naht([[0.014, 0.82], [0.014, 1.44]]); }],
  arm: ['leinen', (M) => aermel(M)], bein: ['leinen', (M) => { hose(M, 'stoff'); schuh(M); }],
};

// Paints the row of one figure into the atlas pixels (RGBA, BREITE wide)
export function male(daten, name) {
  const zeile = FIGUREN.indexOf(name), k = GROESSE[name] / 1.80;
  for (const teil in TEILE) {
    const M = maler(teil, k), [art, eigen] = (KLEID[name] || SONST)[teil];
    grund(M, art, zeile * 17 + 3); eigen(M);
    if (name === 'kommissar' && teil === 'rumpf') { M.naht([[0.09, 0.15], [0.09, 0.85]]); M.naht([[-0.09, 0.15], [-0.09, 0.85]]); M.naht([[-0.6, 0.50], [0.6, 0.50]]); }   // one piece: legs and coat skirt too
    const T = TEILE[teil];
    for (let j = 0; j < ZEILE; j++) for (let i = 0; i < T.w; i++) {
      const q = (j * T.w + i) * 3, o = ((zeile * ZEILE + j) * BREITE + T.x + i) * 4;
      for (let c = 0; c < 3; c++) daten[o + c] = klemm(Math.round(M.f[q + c] * 128), 40, 230);
      daten[o + 3] = 255;
    }
  }
}

// The field of a figure's part in the atlas as [u0, v0, breite, hoehe], half a texel inside so that neighbours do not bleed
export function feld(name, teil) {
  const T = TEILE[teil], zeile = FIGUREN.indexOf(name), H = FIGUREN.length * ZEILE;
  return [(T.x + 0.5) / BREITE, (zeile * ZEILE + 1) / H, (T.w - 1) / BREITE, (ZEILE - 2) / H];
}
