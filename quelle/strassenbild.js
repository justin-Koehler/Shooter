// Street life of Lighthaven, drawn: every kind of object is one InstancedMesh per layer (fixed colours, tinted,
// glowing). Chunky, readable shapes with bold colours. Only objects near the camera are drawn (refreshed twice a second).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { planeStrassenleben } from './strassenplan.js';
import { beimBlick, blickNeu, schattenZahl } from './sicht.js';

const C = (h) => new THREE.Color(h);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();

// one part: a base geometry moved, turned, scaled, painted
const BOX = new THREE.BoxGeometry(1, 1, 1), ZYL = (n = 10) => new THREE.CylinderGeometry(1, 1, 1, n), KUGEL = new THREE.SphereGeometry(1, 10, 7);
const KEGEL = (n = 10) => new THREE.ConeGeometry(1, 1, n);
function teil(geo, farbe, pos, gr, rot) {
  const [x, y, z] = pos || [0, 0, 0], [sx, sy, sz] = gr || [1, 1, 1], [rx, ry, rz] = rot || [0, 0, 0];
  const g = (geo.index ? geo.toNonIndexed() : geo.clone());
  g.deleteAttribute('uv');
  _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
  g.applyMatrix4(_m);
  const c = C(farbe), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
const form = (teile) => mergeGeometries(teile.filter(Boolean));
const box = (f, p, s, r) => teil(BOX, f, p, s, r);
const zyl = (f, p, rad, h, r, n) => teil(ZYL(n), f, p, [rad, h, rad], r);
const kugel = (f, p, s, r) => teil(KUGEL, f, p, s, r);
const kegel = (f, p, rad, h, r, n) => teil(KEGEL(n), f, p, [rad, h, rad], r);
const W = '#ffffff';   // tinted parts are white: the instance colour paints them

// ---- the shapes: { fest, farbig, farbig2, leucht } geometries; front = +z (towards the street) -----------------
const EISEN = '#1f2a26', GRAU = '#5a5f66', DUNKEL = '#26282c', HOLZ = '#9a6a3a', HOLZD = '#6e4a28', BETON = '#a8a49c', GUMMI = '#151516';
function formen() {
  const F = {};
  // Laterne wie in King's Row: Zierfuß, kanneliert, Schnörkelarm, Käfiglaterne mit Spitze, Stadtbanner (farbig)
  const bogen = (f, p, r, rot) => teil(new THREE.TorusGeometry(r, 0.025, 4, 10, Math.PI), f, p, [1, 1, 1], rot);
  F.laterne = {
    fest: form([zyl(EISEN, [0, 0.06, 0], 0.32, 0.12, null, 8), zyl(EISEN, [0, 0.4, 0], 0.24, 0.6, null, 8), zyl(EISEN, [0, 0.74, 0], 0.28, 0.08, null, 8),
      kegel(EISEN, [0, 1.0, 0], 0.2, 0.45, null, 8), zyl(EISEN, [0, 3.9, 0], 0.075, 6.0, null, 8),
      ...[1.6, 2.4, 4.6].map((y) => zyl(EISEN, [0, y, 0], 0.115, 0.1, null, 8)), kugel(EISEN, [0, 6.95, 0], [0.12, 0.1, 0.12]),
      box(EISEN, [0, 7.0, 0.48], [0.07, 0.07, 1.0]), bogen(EISEN, [0, 6.75, 0.3], 0.25, [0, Math.PI / 2, 0]), kugel(EISEN, [0, 6.62, 0.05], [0.05, 0.05, 0.05]),
      zyl(EISEN, [0, 7.05, 0.95], 0.06, 0.12, null, 6), kegel(EISEN, [0, 7.33, 0.95], 0.3, 0.26, null, 6), kugel(EISEN, [0, 7.5, 0.95], [0.05, 0.08, 0.05]),
      zyl(EISEN, [0, 7.16, 0.95], 0.26, 0.05, null, 6), zyl(EISEN, [0, 6.5, 0.95], 0.2, 0.06, null, 6), kegel(EISEN, [0, 6.38, 0.95], 0.12, 0.18, [Math.PI, 0, 0], 6),
      ...[0, 1, 2, 3, 4, 5].map((k) => box(EISEN, [Math.cos(k * Math.PI / 3) * 0.2, 6.83, 0.95 + Math.sin(k * Math.PI / 3) * 0.2], [0.025, 0.62, 0.025])),
      box(EISEN, [0, 5.1, -0.32], [0.04, 0.04, 0.6]), box(EISEN, [0, 3.9, -0.32], [0.04, 0.04, 0.6])]),
    farbig: form([box(W, [0, 4.5, -0.42], [0.03, 1.2, 0.52]), kegel(W, [0, 3.82, -0.42], 0.27, 0.16, [Math.PI, 0, 0], 4)]),
    leucht: form([zyl('#ffd9a0', [0, 6.83, 0.95], 0.18, 0.58, null, 6)]),
  };
  F.hydrant = {
    fest: form([zyl('#3a3d42', [0, 0.04, 0], 0.22, 0.08)]),
    farbig: form([zyl(W, [0, 0.36, 0], 0.16, 0.56), kugel(W, [0, 0.64, 0], [0.165, 0.13, 0.165]), zyl(W, [0, 0.8, 0], 0.05, 0.12),
      zyl(W, [0.2, 0.42, 0], 0.065, 0.14, [0, 0, Math.PI / 2]), zyl(W, [-0.2, 0.42, 0], 0.065, 0.14, [0, 0, Math.PI / 2]), zyl(W, [0, 0.42, 0.2], 0.08, 0.14, [Math.PI / 2, 0, 0])]),
  };
  F.papierkorb = {
    fest: form([zyl(DUNKEL, [0, 0.5, -0.24], 0.035, 1.0), zyl(DUNKEL, [0, 0.98, 0], 0.235, 0.05), zyl('#111', [0, 0.95, 0], 0.2, 0.02)]),
    farbig: form([zyl(W, [0, 0.68, 0], 0.22, 0.56, null, 12)]),
  };
  F.poller = { fest: form([zyl('#2e3338', [0, 0.04, 0], 0.15, 0.08, null, 8), kegel('#2e3338', [0, 0.45, 0], 0.13, 0.82, null, 8), zyl('#2e3338', [0, 0.82, 0], 0.11, 0.08, null, 8),
    kugel('#2e3338', [0, 0.92, 0], [0.1, 0.1, 0.1]), zyl('#d9a63a', [0, 0.66, 0], 0.095, 0.06, null, 8), zyl('#e8e8e0', [0, 0.56, 0], 0.1, 0.07, null, 8)]) };
  F.schild = {
    fest: form([zyl('#8a9096', [0, 1.3, 0], 0.04, 2.6), zyl('#f2f2f2', [0, 2.35, -0.01], 0.33, 0.03, [Math.PI / 2, 0, 0], 16)]),
    farbig: form([zyl(W, [0, 2.35, 0.012], 0.27, 0.03, [Math.PI / 2, 0, 0], 16)]),
  };
  F.zeitung = {
    fest: form([box(DUNKEL, [-0.2, 0.2, -0.17], [0.04, 0.4, 0.04]), box(DUNKEL, [0.2, 0.2, -0.17], [0.04, 0.4, 0.04]), box(DUNKEL, [-0.2, 0.2, 0.17], [0.04, 0.4, 0.04]), box(DUNKEL, [0.2, 0.2, 0.17], [0.04, 0.4, 0.04]),
      box('#cfd8dc', [0, 0.8, 0.205], [0.36, 0.26, 0.02]), box('#f4f1e8', [0, 0.78, 0.19], [0.3, 0.2, 0.01])]),
    farbig: form([box(W, [0, 0.78, 0], [0.5, 0.78, 0.4]), box(W, [0, 1.19, 0], [0.52, 0.05, 0.42])]),
  };
  F.rad = {
    fest: form([zyl('#b8bec4', [-0.35, 0.4, 0], 0.03, 0.8), zyl('#b8bec4', [0.35, 0.4, 0], 0.03, 0.8), zyl('#b8bec4', [0, 0.8, 0], 0.03, 0.7, [0, 0, Math.PI / 2]),
      teil(new THREE.TorusGeometry(0.33, 0.03, 5, 14), GUMMI, [0.12, 0.34, 0.52], [1, 1, 1], [0, Math.PI / 2, 0]), teil(new THREE.TorusGeometry(0.33, 0.03, 5, 14), GUMMI, [0.12, 0.34, -0.52], [1, 1, 1], [0, Math.PI / 2, 0]),
      box(GUMMI, [0.12, 0.92, -0.18], [0.08, 0.04, 0.22]), box(DUNKEL, [0.12, 1.02, 0.42], [0.5, 0.03, 0.03])]),
    farbig: form([box(W, [0.12, 0.58, 0.05], [0.04, 0.04, 0.7], [0.35, 0, 0]), box(W, [0.12, 0.62, -0.28], [0.04, 0.6, 0.04], [-0.3, 0, 0]), box(W, [0.12, 0.72, 0.42], [0.04, 0.6, 0.04], [0.25, 0, 0]), box(W, [0.12, 0.38, -0.3], [0.035, 0.04, 0.45])]),
  };
  F.bank = {
    fest: form([box(EISEN, [-0.75, 0.22, 0], [0.07, 0.44, 0.5]), box(EISEN, [0.75, 0.22, 0], [0.07, 0.44, 0.5]), box(EISEN, [-0.75, 0.62, -0.24], [0.07, 0.55, 0.06], [-0.2, 0, 0]), box(EISEN, [0.75, 0.62, -0.24], [0.07, 0.55, 0.06], [-0.2, 0, 0]),
      ...[-0.16, 0, 0.16].map((z) => box(HOLZ, [0, 0.46, z], [1.75, 0.05, 0.13])), ...[0.62, 0.82].map((y) => box(HOLZ, [0, y, -0.25 + (y - 0.62) * -0.2], [1.75, 0.13, 0.04], [-0.2, 0, 0]))]),
  };
  F.bushalt = {
    fest: form([...[[-1.7, -0.6], [1.7, -0.6], [-1.7, 0.6], [1.7, 0.6]].map(([x, z]) => box('#3a4048', [x, 1.25, z], [0.08, 2.5, 0.08])), box('#3a4048', [0, 2.55, 0], [3.7, 0.14, 1.6]),
      box('#9fc4d8', [0, 1.3, -0.62], [3.3, 1.9, 0.03]), box('#9fc4d8', [-1.7, 1.3, 0], [0.03, 1.9, 1.1]), box(HOLZ, [0, 0.48, -0.4], [2.4, 0.06, 0.4]), box(DUNKEL, [-1, 0.24, -0.4], [0.06, 0.48, 0.3]), box(DUNKEL, [1, 0.24, -0.4], [0.06, 0.48, 0.3]),
      zyl('#8a9096', [2.1, 1.4, 0.6], 0.04, 2.8)]),
    farbig: form([box(W, [2.1, 2.6, 0.6], [0.5, 0.36, 0.04]), box(W, [0, 2.66, 0.81], [3.72, 0.08, 0.02])]),
    leucht: form([box('#fff1d8', [1.7, 1.3, 0.05], [0.04, 1.5, 0.9])]),
  };
  F.roller = {
    fest: form([zyl(GUMMI, [0, 0.1, 0.38], 0.1, 0.06, [0, 0, Math.PI / 2]), zyl(GUMMI, [0, 0.1, -0.38], 0.1, 0.06, [0, 0, Math.PI / 2]), box(DUNKEL, [0, 1.05, 0.42], [0.45, 0.04, 0.04])]),
    farbig: form([box(W, [0, 0.14, 0], [0.16, 0.05, 0.72]), box(W, [0, 0.6, 0.42], [0.05, 0.95, 0.05], [-0.12, 0, 0])]),
  };
  F.tonne = {
    fest: form([zyl(GUMMI, [-0.25, 0.1, -0.3], 0.1, 0.06, [0, 0, Math.PI / 2]), zyl(GUMMI, [0.25, 0.1, -0.3], 0.1, 0.06, [0, 0, Math.PI / 2]), box(DUNKEL, [0, 0.98, -0.38], [0.5, 0.05, 0.05])]),
    farbig: form([box(W, [0, 0.52, 0], [0.58, 0.86, 0.66]), box(W, [0, 0.98, 0.02], [0.64, 0.06, 0.74]), box(W, [0, 0.62, 0.34], [0.44, 0.3, 0.03]),
      box(W, [0, 1.0, 0.36], [0.5, 0.05, 0.08]), ...[-0.2, 0, 0.2].map((x) => box(W, [x, 0.52, 0.335], [0.06, 0.7, 0.02])), box(W, [0.31, 0.5, 0], [0.04, 0.6, 0.5])]),
    farbig2: form([box(W, [0, 0.78, 0.345], [0.3, 0.1, 0.02])]),
  };
  F.sack = { fest: form([kugel('#16171a', [0, 0.26, 0], [0.32, 0.27, 0.3]), kegel('#16171a', [0, 0.56, 0], 0.08, 0.14), kugel('#22242a', [0.12, 0.3, 0.12], [0.12, 0.1, 0.12])]) };
  const latten = (f, b) => [box(f, [0, 0.4, 0], [b, 0.8, b]), ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => box(HOLZD, [sx * b / 2, 0.4, sz * b / 2], [0.08, 0.82, 0.08]))), box(HOLZD, [0, 0.4, b / 2 + 0.01], [b, 0.1, 0.02]), box(HOLZD, [b / 2 + 0.01, 0.4, 0], [0.02, 0.1, b])];
  F.kiste = { fest: form([...latten('#b07e48', 0.8), ...[-1, 1].flatMap((sx) => [-1, 1].map((sy) => box('#4a4f56', [sx * 0.36, 0.4 + sy * 0.36, 0.41], [0.12, 0.12, 0.02]))),
    box('#2a2c30', [0, 0.52, 0.415], [0.34, 0.08, 0.01]), box('#2a2c30', [0, 0.38, 0.415], [0.22, 0.08, 0.01])]) };
  F.karton = { fest: form([box('#c49a62', [0, 0.25, 0], [0.62, 0.5, 0.5]), box('#d8c49a', [0, 0.505, 0], [0.1, 0.01, 0.52]), box('#a8804c', [0.18, 0.505, 0.06], [0.14, 0.01, 0.2])]) };
  F.palette = { fest: form([...[-0.45, 0, 0.45].map((x) => box(HOLZD, [x, 0.06, 0], [0.14, 0.12, 1.0])), ...[-0.4, -0.13, 0.13, 0.4].map((z) => box('#b8905a', [0, 0.14, z], [1.2, 0.03, 0.16]))]) };
  F.container = {
    fest: form([...[-0.8, 0.8].flatMap((x) => [-0.45, 0.45].map((z) => zyl(GUMMI, [x, 0.1, z], 0.1, 0.07, [Math.PI / 2, 0, 0]))), box(DUNKEL, [-0.5, 1.33, 0.02], [0.98, 0.06, 1.22], [0.08, 0, 0]), box(DUNKEL, [0.5, 1.33, 0.02], [0.98, 0.06, 1.22], [0.08, 0, 0]),
      box(GRAU, [-1.04, 0.9, 0], [0.06, 0.08, 0.9]), box(GRAU, [1.04, 0.9, 0], [0.06, 0.08, 0.9])]),
    farbig: form([box(W, [0, 0.7, 0], [2.0, 1.1, 1.2]), box(W, [0, 0.4, 0.61], [1.8, 0.12, 0.04])]),
  };
  F.cafe = {
    fest: form([zyl('#e8e4dc', [0, 1.15, 0], 0.035, 2.3), zyl(DUNKEL, [0, 0.36, 0], 0.04, 0.72), zyl('#f2efe8', [0, 0.73, 0], 0.38, 0.03, null, 14), zyl(DUNKEL, [0, 0.02, 0], 0.22, 0.03),
      ...[[-0.6, 0.2], [0.6, -0.1], [0.05, 0.62]].flatMap(([x, z]) => [box('#3a3d42', [x, 0.45, z], [0.4, 0.04, 0.4]), box('#3a3d42', [x, 0.7, z - 0.2], [0.4, 0.45, 0.03]), box('#3a3d42', [x, 0.22, z], [0.34, 0.44, 0.34])])]),
    farbig: form([kegel(W, [0, 2.25, 0], 1.35, 0.5, null, 8)]),
    farbig2: form([zyl(W, [0, 1.96, 0], 1.36, 0.1, null, 8)]),
  };
  F.automat = {
    fest: form([box('#2a2c30', [0.25, 0.85, 0.41], [0.16, 0.24, 0.02]), box('#2a2c30', [0, 0.3, 0.41], [0.6, 0.16, 0.02])]),
    farbig: form([box(W, [0, 0.95, 0], [0.9, 1.9, 0.8]), box(W, [0, 1.92, 0.03], [0.94, 0.06, 0.86])]),
    leucht: form([box('#eaf4ff', [-0.12, 1.2, 0.405], [0.56, 1.1, 0.02])]),
  };
  F.telefon = {
    fest: form([box('#a8c8d8', [0, 1.2, 0.46], [0.8, 1.8, 0.02]), box('#a8c8d8', [0.46, 1.2, 0], [0.02, 1.8, 0.8]), box('#a8c8d8', [-0.46, 1.2, 0], [0.02, 1.8, 0.8]), box(DUNKEL, [0, 1.3, -0.4], [0.3, 0.4, 0.12])]),
    farbig: form([...[[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]].map(([x, z]) => box(W, [x, 1.15, z], [0.1, 2.3, 0.1])), box(W, [0, 2.34, 0], [1.02, 0.12, 1.02]), box(W, [0, 1.2, -0.46], [0.9, 2.2, 0.04]), box(W, [0, 0.05, 0], [0.95, 0.1, 0.95])]),
    leucht: form([box('#fff6dc', [0, 2.18, 0.47], [0.7, 0.16, 0.02])]),
  };
  F.pflanze = {
    fest: form([box(BETON, [0, 0.27, 0], [1.2, 0.54, 1.2]), box('#bcb8ae', [0, 0.56, 0], [1.28, 0.06, 1.28]), box('#4a3626', [0, 0.57, 0], [1.08, 0.04, 1.08]),
      kugel('#3f7a36', [0, 0.95, 0], [0.5, 0.42, 0.5]), kugel('#4f8c3c', [0.32, 0.82, 0.18], [0.3, 0.3, 0.3]), kugel('#35682e', [-0.3, 0.8, -0.2], [0.32, 0.3, 0.32])]),
    farbig: form([[0.3, 1.0, 0.32], [-0.36, 0.95, 0.12], [0.1, 1.25, -0.3], [-0.1, 1.2, 0.36], [0.4, 0.95, -0.2]].map((p) => kugel(W, p, [0.09, 0.08, 0.09]))),
  };
  F.kiosk = {
    fest: form([box('#3a3d42', [0, 2.55, 0.2], [3.0, 0.16, 2.6]), box('#f2ece0', [0, 1.05, 1.06], [2.2, 0.08, 0.3]), box(DUNKEL, [0, 0.1, 0], [2.7, 0.2, 2.1])]),
    farbig: form([box(W, [0, 0.6, 0], [2.6, 1.0, 2.0]), box(W, [-1.2, 1.7, 0], [0.2, 1.4, 2.0]), box(W, [1.2, 1.7, 0], [0.2, 1.4, 2.0]), box(W, [0, 1.7, -0.95], [2.6, 1.4, 0.1]), box(W, [0, 2.85, 0.2], [2.6, 0.4, 0.1])]),
    leucht: form([box('#ffe8b8', [0, 1.75, 0.6], [2.2, 1.2, 0.04])]),
  };
  // facades: unit width along x (scaled to the face), on the wall at z = 0, sticking out to +z
  const streifen = (gerade) => Array.from({ length: 10 }, (_, i) => i).filter((i) => i % 2 === (gerade ? 0 : 1)).flatMap((i) => {
    const x = -0.5 + (i + 0.5) / 10;
    return [box(W, [x, 3.35, 0.72], [0.1, 0.05, 1.5], [0.42, 0, 0]), box(W, [x, 2.88, 1.43], [0.1, 0.3, 0.03])];
  });
  F.markise = { farbig: form(streifen(true)), farbig2: form(streifen(false)), fest: form([box(DUNKEL, [0, 3.66, 0.03], [1, 0.08, 0.06])]) };
  F.leuchtschild = { fest: form([box('#1c1d22', [0, 0, 0.06], [1.06, 0.95, 0.12])]), leucht: form([box(W, [0, 0, 0.13], [0.96, 0.62, 0.02])]) };
  F.klima = { fest: form([box('#c9ccd0', [0, 0, 0.24], [0.82, 0.56, 0.46]), zyl('#3a3d42', [0.16, 0, 0.475], 0.18, 0.02, [Math.PI / 2, 0, 0], 12), box('#8a8e94', [-0.36, -0.36, 0.1], [0.04, 0.3, 0.04])]) };
  F.tank = {
    fest: form([...[[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].map(([x, z]) => box('#4a4038', [x, 0.75, z], [0.14, 1.5, 0.14])), box('#4a4038', [0, 1.5, 0], [2.0, 0.1, 2.0]),
      zyl('#8a6a48', [0, 2.65, 0], 1.25, 2.2, null, 14), zyl('#5a4430', [0, 2.0, 0], 1.27, 0.08, null, 14), zyl('#5a4430', [0, 3.2, 0], 1.27, 0.08, null, 14), kegel('#4a3a2a', [0, 4.0, 0], 1.35, 0.6, null, 14)]),
  };
  F.antenne = { fest: form([zyl('#6a6e74', [0, 1.6, 0], 0.04, 3.2), box('#6a6e74', [0, 2.6, 0], [1.6, 0.03, 0.03]), box('#6a6e74', [0, 2.2, 0], [1.2, 0.03, 0.03]), box('#6a6e74', [0, 2.9, 0], [0.03, 0.03, 0.9]), zyl('#6a6e74', [0.6, 1.0, 0], 0.25, 0.05, [0, 0, 0.9], 12)]) };
  // street paint
  F.strich = { fest: form([box('#ede3c8', [0, 0, 0], [0.26, 0.01, 3])]) };
  F.zebra = { fest: form([box('#ede3c8', [0, 0, 0], [0.56, 0.01, 3.2])]) };
  F.deckel = { fest: form([zyl('#2a2b2e', [0, 0, 0], 0.36, 0.02, null, 14), zyl('#3a3b3e', [0, 0.004, 0], 0.3, 0.02, null, 14)]) };
  return F;
}

// what the plan says → single instances (groups split into their pieces)
// Blender street kit (modelle/strasse.glb, flach()): replaces the procedural piece of the same art.
// putz parts take the instance colour (farbig), leucht/licht glow, everything else keeps its own vertex colours.
const AUS_KIT = { laterne: 'laterne', hydrant: 'hydrant', papierkorb: 'papierkorb', poller: 'poller', bank: 'bank', bushalt: 'haltestelle', telefon: 'telefonzelle',
  schild_rot: 'verkehrsschild_stop', schild_blau: 'verkehrsschild_halt_verboten', schild_gelb: 'verkehrsschild_fussgaenger',
  ampel: 'ampel', strassenschild: 'strassenschild', litfass: 'litfass', briefkasten: 'briefkasten', uhr: 'uhr', kuebel: 'blumenkuebel',
  kiste: 'kiste_holz', palette: 'palette', fass_gruppe: 'fass_gruppe', gasflaschen: 'gasflaschen', werkzeugkiste: 'werkzeugkiste', rohrstapel: 'rohrstapel', muellsack_haufen: 'muellsack_haufen' };
export function kitFormen(kit) {
  const F = {};
  if (!kit) return F;
  const lage = (a) => (a === 'putz' ? 'farbig' : a === 'leucht' || a === 'licht' ? 'leucht' : 'fest');
  for (const [art, name] of Object.entries(AUS_KIT)) {
    if (!kit[name]) continue;
    const g = {};
    for (const t of kit[name]) (g[lage(t.art)] || (g[lage(t.art)] = [])).push(t.geo);
    F[art] = { kit: true };
    for (const l in g) if (!g[l].every((q) => q.index)) g[l] = g[l].map((q) => (q.index ? q.toNonIndexed() : q));
    for (const l in g) F[art][l] = g[l].length > 1 ? mergeGeometries(g[l]) : g[l][0];
  }
  return F;
}

function stuecke(P, F_KIT = {}) {
  const L = [];
  const push = (art, x, y, z, gier, farbe, farbe2, sx = 1) => L.push({ art, x, y, z, gier, farbe, farbe2, sx });
  const vor = (d, lx, lz) => ({ x: d.x + Math.cos(d.gier) * lx + Math.sin(d.gier) * lz, z: d.z - Math.sin(d.gier) * lx + Math.cos(d.gier) * lz });
  const farbeVon = { rot: '#c8302a', blau: '#2a5ab8', gelb: '#e2b42a' };
  for (const d of P.dinge) {
    const v = d.v;
    switch (d.art) {
      case 'laterne': push('laterne', d.x, 0, d.z, d.gier, ['#2a5ab8', '#c8302a', '#2f7a62', '#e2a52a'][Math.floor((v || 0) * 4) % 4]); break;   // Stadtbanner
      case 'hydrant': push('hydrant', d.x, 0, d.z, d.gier, v < 0.7 ? '#c8302a' : '#e2b42a'); break;
      case 'papierkorb': push('papierkorb', d.x, 0, d.z, d.gier, v < 0.5 ? '#e0702a' : v < 0.8 ? '#2f6b3a' : '#2a5590'); break;
      case 'poller': for (let i = 0; i < d.n; i++) { const p = vor(d, (i - (d.n - 1) / 2) * 1.4, 0); push('poller', p.x, 0, p.z, d.gier); } break;
      case 'schild': push(F_KIT['schild_' + d.farbe] ? 'schild_' + d.farbe : 'schild', d.x, 0, d.z, d.gier, farbeVon[d.farbe]); break;
      case 'zeitung': push('zeitung', d.x, 0, d.z, d.gier, d.farbe); break;
      case 'rad': for (let i = 0; i < d.n; i++) { const p = vor(d, (i - (d.n - 1) / 2) * 0.85, 0); push('rad', p.x, 0, p.z, d.gier, ['#c8302a', '#2a7ad0', '#2a9a5a', '#f2c230', '#e8e8e8', '#2a2a2a'][Math.floor((v * 7 + i * 0.37) * 6) % 6]); } break;
      case 'bank': push('bank', d.x, 0, d.z, d.gier); break;
      case 'bushalt': push('bushalt', d.x, 0, d.z, d.gier, '#f2c230'); break;
      case 'roller': push('roller', d.x, 0, d.z, d.gier, d.farbe); break;
      case 'tonnen': d.farben.forEach((f, i) => { const p = vor(d, (i - (d.n - 1) / 2) * 0.72, 0); push('tonne', p.x, 0, p.z, d.gier + (v - 0.5) * 0.3 * (i % 2 ? 1 : -1), f); }); break;
      case 'saecke': for (let i = 0; i < d.n; i++) { const p = vor(d, Math.cos(i * 2.4) * 0.45, Math.sin(i * 2.4) * 0.35); push('sack', p.x, 0, p.z, i * 1.7 + v); } break;
      case 'kisten': for (let i = 0; i < d.n; i++) {
        const oben = i >= 2, p = vor(d, oben ? (i - 2.5) * 0.98 : (i - 0.5) * 0.98, oben ? 0 : (v - 0.5) * 0.2);
        const art = d.papp ? 'karton' : 'kiste', h = art === 'kiste' ? 0.8 : 0.5;
        push(art, p.x, oben ? h : 0, p.z, d.gier + (i * 0.37 + v) % 0.5 - 0.25);
      } break;
      case 'paletten': for (let i = 0; i < (F_KIT.palette?.kit ? 1 : d.n); i++) push('palette', d.x, i * 0.15, d.z, d.gier + (i % 2) * 0.1); break;
      case 'kram': if (F_KIT[d.was]) push(d.was, d.x, 0, d.z, d.gier, d.farbe); break;   // Blender clutter, only with the kit
      case 'container': push('container', d.x, 0, d.z, d.gier, d.farbe); break;
      case 'cafe': for (let i = 0; i < d.n; i++) { const p = vor(d, (i - (d.n - 1) / 2) * 3, 0); push('cafe', p.x, 0, p.z, d.gier + i, d.farbe[0], d.farbe[1]); } break;
      case 'automat': push('automat', d.x, 0, d.z, d.gier, d.farbe); break;
      case 'telefon': push('telefon', d.x, 0, d.z, d.gier, d.farbe); break;
      case 'pflanze': push('pflanze', d.x, 0, d.z, d.gier, d.bluete || '#e8506a'); break;
      case 'kiosk': push('kiosk', d.x, 0, d.z, d.gier, d.farbe); break;
      case 'ampel': case 'strassenschild': case 'litfass': case 'briefkasten': case 'uhr': push(d.art, d.x, 0, d.z, d.gier, '#c8302a'); break;
      case 'kuebel': push('kuebel', d.x, 0, d.z, d.gier, d.farbe); break;
      default: break;
    }
  }
  for (const f of P.fassade) {
    if (f.art === 'markise') push('markise', f.x, 0, f.z, f.gier, f.farbe[0], f.farbe[1], f.breit);
    else if (f.art === 'leuchtschild') push('leuchtschild', f.x, f.y, f.z, f.gier, f.farbe, null, f.breit);
    else if (f.art === 'klima') { const p = vor(f, f.quer, 0); push('klima', p.x, f.y, p.z, f.gier); }
    else push(f.art, f.x, f.y, f.z, f.gier);
  }
  for (const m of P.markierung) {
    if (m.art === 'zebra') { const n = Math.max(3, Math.floor(m.breit / 1.0)); for (let i = 0; i < n; i++) { const p = vor(m, (i - (n - 1) / 2) * 1.0, 0); push('zebra', p.x, 0.045, p.z, m.gier); } }
    else push(m.art, m.x, m.art === 'deckel' ? 0.03 : 0.045, m.z, m.gier);
  }
  return L;
}

const WEIT = { bord_a: 80, bord_b: 80, bord_c: 80, bord_tief: 80, gully: 90, strich: 110, zebra: 130, deckel: 70, klima: 160, sack: 120, karton: 120, palette: 120, fass_gruppe: 130, gasflaschen: 120, werkzeugkiste: 110, rohrstapel: 130, muellsack_haufen: 120, rad: 140, roller: 120, poller: 150, zeitung: 140, hydrant: 150, papierkorb: 150,
  // small clutter fades out sooner (60 fps: these kit pieces cost the most triangles in every pass); tall ones stay longer
  kiste: 100, tonne: 100, pflanze: 100, kuebel: 100, bank: 110, litfass: 140, cafe: 110, automat: 110, telefon: 120, uhr: 130,
  laterne: 170, ampel: 170, schild: 120, strassenschild: 130, briefkasten: 100, markise: 140 };

const OHNE_SCHATTEN = new Set(['bord_a', 'bord_b', 'bord_c', 'bord_tief', 'gully', 'deckel', 'strich', 'zebra']);   // flat on the ground

export class Strassenleben {
  // extra: more shapes and pieces (the ground kit: kerb stones, drains – bodenbild.js) and the worn street paint
  constructor(scene, M, G, { schatten = false, extra = {} } = {}) {
    this.plan = planeStrassenleben(G);
    const F = { ...formen(), ...kitFormen(extra.kit), ...(extra.formen || {}) }, L = stuecke(this.plan, F).concat(extra.stuecke || []);
    const kitDeckel = !!(extra.formen && extra.formen.deckel);
    this.gruppe = new THREE.Group(); this.gruppe.name = 'strassenleben';
    this.arten = [];
    const mat = { fest: M.matt, farbig: M.matt, farbig2: M.matt, leucht: M.leucht };
    const malen = extra.malen || M.farbe;   // street paint: polygon offset against the asphalt
    const nachArt = new Map();
    for (const s of L) { if (!nachArt.has(s.art)) nachArt.set(s.art, []); nachArt.get(s.art).push(s); }
    for (const [art, liste] of nachArt) {
      const f = F[art]; if (!f) continue;
      const matrizen = liste.map((s) => { _m.compose(_p.set(s.x, s.y, s.z), _q.setFromEuler(_e.set(0, s.gier, 0)), _s.set(s.sx || 1, 1, 1)); return _m.clone(); });
      const lagen = [];
      for (const lage of ['fest', 'farbig', 'farbig2', 'leucht']) {
        if (!f[lage]) continue;
        const flach = art === 'strich' || art === 'zebra' || (art === 'deckel' && !kitDeckel);
        const im = new THREE.InstancedMesh(f[lage], flach ? malen : mat[lage], liste.length);
        im.name = 'strasse_' + art + '_' + lage;
        im.castShadow = schatten && !flach && lage !== 'leucht'; im.receiveShadow = !flach && lage !== 'leucht';
        im.frustumCulled = false; schattenZahl(im);
        const farben = lage === 'farbig' ? liste.map((s) => C(s.farbe || '#888888')) : lage === 'farbig2' ? liste.map((s) => C(s.farbe2 || '#eeeeee'))
          : lage === 'leucht' && art === 'leuchtschild' ? liste.map((s) => C(s.farbe)) : null;
        lagen.push({ im, farben });
        this.gruppe.add(im);
      }
      const gr = Math.max(...lagen.map((l) => { l.im.geometry.computeBoundingSphere(); const b = l.im.geometry.boundingSphere; return b.center.length() + b.radius; }));
      this.arten.push({ art, liste, matrizen, lagen, weit: WEIT[art] || 230, nahe: [], gr: gr * Math.max(1, ...liste.map((s) => s.sx || 1)), wirft: lagen.some((l) => l.im.castShadow) && !OHNE_SCHATTEN.has(art) });
    }
    scene.add(this.gruppe);
    this.uhr = 0;
    beimBlick((ort, sieht) => this.blick(ort, sieht));
  }

  // twice a second: what is near enough to be drawn at all
  schritt(dt, kam) {
    this.uhr -= dt;
    if (this.uhr > 0) return;
    this.uhr = 0.5;
    if (this.bei && Math.hypot(kam.x - this.bei.x, kam.z - this.bei.z) < 3) return;
    this.bei = { x: kam.x, z: kam.z };
    for (const a of this.arten) {
      const w2 = a.weit * a.weit; a.nahe.length = 0;
      for (let i = 0; i < a.liste.length; i++) {
        const s = a.liste[i], dx = s.x - kam.x, dz = s.z - kam.z;
        if (dx * dx + dz * dz <= w2) a.nahe.push(i);
      }
    }
    blickNeu();
  }

  // whenever the camera has turned or moved a little: only what it sees; things close by come first and cast shadows
  blick(ort, sieht) {
    for (const a of this.arten) {
      const spaeter = []; let n = 0, ns = 0;
      const setze = (i) => { for (const l of a.lagen) { a.matrizen[i].toArray(l.im.instanceMatrix.array, n * 16); if (l.farben) l.im.setColorAt(n, l.farben[i]); } n++; };
      for (const i of a.nahe) {
        const s = a.liste[i], dx = s.x - ort.x, dz = s.z - ort.z;
        if (a.wirft && dx * dx + dz * dz < 1600) setze(i); else if (sieht(s.x, s.y, s.z, a.gr)) spaeter.push(i);
      }
      ns = n; for (const i of spaeter) setze(i);
      for (const l of a.lagen) { l.im.count = n; l.im.userData.schatten = ns; l.im.visible = n > 0; l.im.instanceMatrix.needsUpdate = true; if (l.im.instanceColor) l.im.instanceColor.needsUpdate = true; }
    }
  }
}
