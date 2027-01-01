// The cars of the HELIOS freight (gueterzugspiel.js), built and painted like the city: brooklynform.js shapes, the master shader of
// brooklynstoff.js. The paint is fixed to the car, not to the world, so nothing swims while the train rolls. Car space: x forward,
// y over the rails. The solid boxes and what is drawn come from the same numbers (KOLLISION, KISTEN).
import * as THREE from 'three';
import { Form, F, S } from './brooklynform.js';
import { bauStoff } from './brooklynstoff.js';
import { DECK } from './gueterzug.js';

// crates per car: [x, z, height, width]
const KISTEN = {
  waechter: [[-2, -0.75, 0.9, 1], [2.5, 0.8, 0.9, 1], [-2, 0.8, 0.7, 1]],
  kisten: [[-1.8, 0.7, 1.1, 1.2], [1.6, -0.7, 0.9, 1.1], [3, -0.75, 0.6, 0.8]],
  ende: [[2.8, 0.85, 0.7, 0.8]],
};
const BODEN = [
  [-4.9, 4.9, 0.25, DECK, -1.45, 1.45, 'boden'], ...[-1, 1].map((s) => [-4.4, 4.4, 1.15, 1.3, s * 1.45 - 0.05, s * 1.45 + 0.05, 'wand']),
  [-5.1, -4.9, 0.35, DECK, -0.5, 0.5, 'boden'], [4.9, 5.1, 0.35, DECK, -0.5, 0.5, 'boden'],
];
const AUFBAU = {
  lok: [[-3.2, 3.4, DECK, 2.7, -1.25, 1.25, 'wand'], [3.4, 4.8, DECK, 2.0, -1.1, 1.1, 'wand'], [-3.5, -3.2, 1.2, 1.9, -0.4, 0.4, 'wand']],
  tresor: [[-3.6, 3.8, DECK, 2.5, -1.35, 0.15, 'wand']],
};
export const kollision = (art) => [...BODEN, ...(AUFBAU[art] || []), ...(KISTEN[art] || []).map(([x, z, h, w]) => [x - w / 2, x + w / 2, DECK, DECK + h, z - w / 2, z + w / 2, 'wand'])];

const PETROL = '#1d6f73', PETROL_D = '#14494f', STAHL = '#4a4660', DUNKEL = '#221d33', GOLD = '#ffb02e', ROT = '#b8433a', CREME = '#e8dcc0';
const HOLZ = ['#8a5a40', '#7a4c38', '#99694a'], KISTENHOLZ = ['#b07a42', '#9a6436', '#a86b3c'];

// a disc or drum lying across (axis z) or along (axis x) the car
const liegt = (f, achse, x, y, z, r, dick, col, st, seg = 12) => f.mit(new THREE.Matrix4()[achse === 'z' ? 'makeRotationX' : 'makeRotationZ'](Math.PI / 2).setPosition(x, y, z), () => f.zyl(0, 0, -dick / 2, dick / 2, r, r, seg, col, st, 'ou'));

// what every car has: the frame, the planks, the side rails, bogies with wheels, couplers
function fahrgestell(f, fein) {
  // plank floor, every plank its own board
  const n = fein ? 14 : 4, l = 9.8 / n;
  for (let i = 0; i < n; i++) f.k(-4.9 + i * l, -4.9 + (i + 1) * l - 0.03, 0.42, DECK, -1.36, 1.36, F(HOLZ[(i * 2 + (i >> 2)) % 3]), S.holz, 'u', fein ? 0.02 : 0);
  f.k(-4.9, 4.9, 0.3, 0.44, -1.34, 1.34, F(DUNKEL), S.metall);
  for (const s of [-1, 1]) {
    f.k(-4.9, 4.9, 0.25, DECK + 0.02, s * 1.36, s * 1.45, F(PETROL), S.lack, '', 0.03);   // side sill
    f.k(-4.4, 4.4, 1.17, 1.29, s * 1.4, s * 1.5, F(PETROL), S.metall, '', 0.03);
    for (const x of [-4.36, -2.2, 0, 2.2, 4.36]) { f.k(x - 0.07, x + 0.07, DECK, 1.17, s * 1.41, s * 1.49, F(STAHL), S.metall); if (fein) f.k(x - 0.11, x + 0.11, 0.32, 0.54, s * 1.45, s * 1.48, F(GOLD), S.messing); }
    for (const x of [-4.4, -2.2, 0, 2.2]) if (fein) f.stab([x + 0.1, DECK + 0.03, s * 1.45], [x + 2.1, 1.16, s * 1.45], 0.045, F(STAHL), S.metall);
  }
  for (const m of [-3, 3]) {   // bogie: a dark beam, two axles
    for (const s of [-1, 1]) { f.k(m - 1.05, m + 1.05, 0.14, 0.32, s * 0.98, s * 1.1, F(STAHL), S.metall, '', fein ? 0.03 : 0); for (const x of [m - 0.6, m + 0.6]) { liegt(f, 'z', x, 0.28, s * 0.86, 0.33, 0.14, F(DUNKEL), S.metall, fein ? 14 : 8); if (fein) liegt(f, 'z', x, 0.28, s * 1.12, 0.1, 0.06, F(GOLD), S.messing, 8); } }
    f.k(m - 0.2, m + 0.2, 0.18, 0.32, -0.98, 0.98, F(DUNKEL), S.metall);
  }
  for (const s of [-1, 1]) {   // couplers and the striped end beams
    f.k(s * 4.9, s * 5.1, 0.38, DECK - 0.02, -0.18, 0.18, F(STAHL), S.metall);
    f.k(s * 4.9, s * 5.04, 0.35, DECK, -0.5, -0.24, F(GOLD), S.lack); f.k(s * 4.9, s * 5.04, 0.35, DECK, 0.24, 0.5, F(GOLD), S.lack);
    for (let i = 0; i < 6; i++) f.k(s * 4.86, s * 4.93, 0.27, 0.45, -1.35 + i * 0.48, -1.11 + i * 0.48, F(GOLD), S.lack);
  }
}

// a wooden crate with its frame, a brace and the HELIOS stamp
function kiste(f, [x, z, h, w], i, fein) {
  const y0 = DECK, y1 = DECK + h, a = w / 2;
  f.k(x - a, x + a, y0, y1, z - a, z + a, F(KISTENHOLZ[i % 3]), S.holz, 'u', 0.035);
  for (const y of [y0 + 0.04, y1 - 0.12]) f.k(x - a - 0.025, x + a + 0.025, y, y + 0.09, z - a - 0.025, z + a + 0.025, F('#6b4430'), S.holz, 'u');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) f.k(x + sx * (a - 0.08), x + sx * (a + 0.035), y0, y1 + 0.02, z + sz * (a - 0.08), z + sz * (a + 0.035), F(STAHL), S.metall, 'u');
  for (const s of [-1, 1]) {
    const Z = z + s * (a + 0.015);
    if (fein) f.stab([x - a + 0.12, y0 + 0.14, Z], [x + a - 0.12, y1 - 0.14, Z], 0.07, F('#6b4430'), S.holz, 0.02);
    liegt(f, 'z', x, y0 + h / 2, z + s * (a + 0.03), Math.min(0.16, h / 4), 0.02, F(GOLD), S.messing, 10);
  }
}

// the sun of HELIOS
function sonne(f, x, y, z, r, s) {
  liegt(f, 'z', x, y, z, r, 0.04, F(GOLD), S.messing, 16); liegt(f, 'z', x, y, z + s * 0.015, r * 0.5, 0.03, F(DUNKEL), S.lack, 12);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(a), q = Math.sin(a); f.stab([x + c * r * 1.25, y + q * r * 1.25, z], [x + c * r * 1.75, y + q * r * 1.75, z], 0.07, F(GOLD), S.messing, 0.03); }
}

const BAU = {
  lok(f, fein) {
    f.k(-3.2, 1.7, DECK, 2.62, -1.22, 1.22, F(PETROL), S.lack, 'u', 0.14);                    // engine house
    f.k(1.7, 3.4, DECK, 2.72, -1.25, 1.25, F(PETROL), S.lack, 'u', 0.16);                     // cab
    f.k(3.4, 4.8, DECK, 1.95, -1.08, 1.08, F(PETROL), S.lack, 'u', 0.22);                     // nose
    f.k(-3.25, 1.7, 2.58, 2.74, -1.12, 1.12, F(PETROL_D), S.metall, 'u', 0.08); f.k(1.62, 3.52, 2.68, 2.86, -1.34, 1.34, F(DUNKEL), S.metall, '', 0.07);
    for (const s of [-1, 1]) {
      f.k(-3.22, 3.42, 1.36, 1.52, s * 1.22, s * 1.265, F(GOLD), S.lack); f.k(-3.22, 3.42, 1.27, 1.32, s * 1.22, s * 1.262, F(CREME), S.lack);
      for (let i = 0; i < (fein ? 4 : 2); i++) { const x = -3 + i * 1.1; f.k(x, x + 0.92, 1.66, 2.42, s * 1.22, s * 1.245, F(PETROL_D), S.lack); if (fein) for (let j = 0; j < 5; j++) f.k(x + 0.08, x + 0.84, 1.76 + j * 0.13, 1.82 + j * 0.13, s * 1.245, s * 1.27, F(DUNKEL), S.metall); }
      for (const [x0, x1] of [[1.85, 2.5], [2.62, 3.25]]) { f.k(x0 - 0.05, x1 + 0.05, 1.73, 2.5, s * 1.25, s * 1.265, F(DUNKEL), S.metall); f.k(x0, x1, 1.78, 2.45, s * 1.265, s * 1.275, F('#c98f4a'), S.leucht); f.k(x0, x1, 2.2, 2.45, s * 1.275, s * 1.278, F('#ffd88a'), S.leucht); f.k((x0 + x1) / 2 - 0.025, (x0 + x1) / 2 + 0.025, 1.78, 2.45, s * 1.278, s * 1.29, F(DUNKEL), S.metall); f.k(x0, x1, 2.17, 2.21, s * 1.278, s * 1.29, F(DUNKEL), S.metall); }
      sonne(f, 0.9, 0.98, s * 1.24, 0.17, s);
      f.stab([-3.2, 1.05, s * 1.34], [1.6, 1.05, s * 1.34], 0.05, F(CREME), S.metall);
      liegt(f, 'x', 4.84, 1.62, s * 0.62, 0.17, 0.1, F('#fff1c4'), S.leucht, 12); liegt(f, 'x', 4.82, 1.62, s * 0.62, 0.22, 0.08, F(STAHL), S.metall, 12);
    }
    f.k(3.405, 3.46, 2.1, 2.55, -0.95, 0.95, F('#ffd88a'), S.leucht); f.k(3.46, 3.49, 2.1, 2.55, -0.04, 0.04, F(DUNKEL), S.metall);
    for (let j = 0; j < 4; j++) f.k(4.8, 4.83, 0.86 + j * 0.17, 0.95 + j * 0.17, -0.7, 0.7, F(DUNKEL), S.metall);   // radiator
    f.k(4.72, 5.0, 0.3, 0.66, -1.18, 1.18, F(ROT), S.lack, '', 0.08);   // buffer beam
    for (const x of [-2.4, -1]) { f.zyl(x, 0, 2.72, 2.82, 0.5, 0.46, fein ? 14 : 8, F(STAHL), S.metall); f.zyl(x, 0, 2.82, 2.84, 0.36, 0.36, 8, F(DUNKEL), S.metall); }
    for (const z of [-0.45, 0.45]) { f.zyl(0.6, z, 2.7, 3.14, 0.17, 0.14, 10, F(DUNKEL), S.metall, ''); f.zyl(0.6, z, 3.08, 3.16, 0.18, 0.18, 10, F(GOLD), S.messing, ''); }
    f.k(-3.26, -3.2, 0.9, 2.4, -0.7, 0.7, F(PETROL_D), S.metall);   // the back wall the brake wheel sits on
  },
  tresor(f, fein) {
    f.k(-3.6, 3.8, DECK, 2.46, -1.33, 0.13, F('#3f3b5c'), S.metall, 'u', 0.12); f.k(-3.68, 3.88, 2.42, 2.62, -1.42, 0.22, F(DUNKEL), S.metall, '', 0.07);
    for (let i = 0; i <= 6; i++) { const x = -3.5 + i * 1.2; for (const z of [-1.37, 0.13]) { f.k(x, x + 0.14, DECK, 2.42, z, z + 0.04, F(STAHL), S.metall, 'u'); if (fein) for (let j = 0; j < 4; j++) f.k(x + 0.04, x + 0.1, 0.8 + j * 0.46, 0.86 + j * 0.46, z - 0.02, z + 0.06, F(CREME), S.metall); } }
    for (const [z, s] of [[-1.38, -1], [0.18, 1]]) { f.k(-3.6, 3.8, 1.9, 2.02, z - 0.015, z + 0.015, F(GOLD), S.messing); sonne(f, 0.1, 1.38, z, 0.24, s); }
    liegt(f, 'x', -3.62, 1.55, -0.6, 0.55, 0.06, F(STAHL), S.metall, 20); liegt(f, 'x', -3.65, 1.55, -0.6, 0.44, 0.06, F('#5c5778'), S.metall, 20);   // the round door
    for (const y of [1.2, 1.9]) f.k(-3.68, -3.6, y - 0.07, y + 0.07, -1.25, -1.05, F(GOLD), S.messing);
  },
  ende(f) {
    f.k(-4.7, -4.4, DECK, 1.6, -0.12, 0.12, F(STAHL), S.metall); f.kugel(-4.55, 1.76, 0, 0.18, 10, F('#ff4a3a'), S.leucht);
    for (const s of [-1, 1]) f.kugel(-5.02, 0.52, s * 0.85, 0.1, 8, F('#ff4a3a'), S.leucht);
    f.k(0.4, 1.9, DECK, 0.74, -1.1, -0.35, F('#5b6a4a'), S.tuch, 'u', 0.06); f.k(-1.6, -0.6, DECK, 0.7, 0.55, 1.15, F(ROT), S.tuch, 'u', 0.05);
  },
};

// the painted material of the city with the brush held to the car: every pattern is looked up in car space
let stoff = null;
function wagenStoff() {
  if (stoff) return stoff;
  stoff = bauStoff(); const vor = stoff.onBeforeCompile;
  stoff.onBeforeCompile = (sh, r) => {
    vor.call(stoff, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('{ vec3 nn = normalize( vWN ), an = abs( nn );', '{ vec3 vWP = vOP + vec3( 0.0, 8.0, 0.0 ); vec3 nn = normalize( vON ), an = abs( nn );')
      // the dots and strokes of comic.js too
      .replace('#include <opaque_fragment>', THREE.ShaderChunk.opaque_fragment.replace('vec3 cO = ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz + cameraPosition, cN = abs( ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz );', 'vec3 cO = vOP, cN = abs( vON );'));
  };
  stoff.customProgramCacheKey = () => 'gueterwagen';
  return stoff;
}

function netz(f, name) {
  const n = new THREE.Mesh(f.geometrie(), wagenStoff()); n.castShadow = n.receiveShadow = true; n.name = name; return n;
}
// a hand wheel with spokes, turning about the car's long axis
function handrad(x, y, z, r, farbe) {
  const f = new Form(), c = F(farbe), n = 12, p = (i, q) => [0, Math.cos(i / n * 2 * Math.PI) * q, Math.sin(i / n * 2 * Math.PI) * q];
  for (let i = 0; i < n; i++) f.stab(p(i, r), p(i + 1, r), 0.08, c, S.lack);
  for (let i = 0; i < n; i += 3) f.stab([0, 0, 0], p(i, r), 0.055, c, S.lack);
  liegt(f, 'x', 0, 0, 0, 0.1, 0.14, F(GOLD), S.messing, 10);
  const m = netz(f, 'gueterrad'); m.position.set(x, y, z); return m;
}

// → the mesh of one car; userData.rad: the wheel that turns while the hero works on it
export function wagenNetz(art, fein = true) {
  const f = new Form(); fahrgestell(f, fein); BAU[art]?.(f, fein); (KISTEN[art] || []).forEach((k, i) => kiste(f, k, i, fein));
  const n = netz(f, `gueterwagen_${art}`), rad = art === 'lok' ? handrad(-3.42, 1.55, 0, 0.38, ROT) : art === 'tresor' ? handrad(-3.74, 1.55, -0.6, 0.3, GOLD) : null;
  if (rad) { n.add(rad); n.userData.rad = rad; }
  return n;
}
