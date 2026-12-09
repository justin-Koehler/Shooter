// Street life of Lighthaven, drawn: every kind of object is one InstancedMesh per layer (fixed colours, tinted,
// glowing). Chunky, readable shapes with bold colours. Only objects near the camera are drawn (refreshed twice a second).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { planeStrassenleben } from './strassenplan.js';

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
  F.laterne = {
    fest: form([zyl(EISEN, [0, 0.3, 0], 0.22, 0.6), zyl(EISEN, [0, 3.6, 0], 0.08, 6.6), zyl(EISEN, [0, 2.4, 0], 0.13, 0.14), zyl(EISEN, [0, 0.75, 0], 0.15, 0.12),
      box(EISEN, [0, 7.0, 0.45], [0.07, 0.07, 0.95]), box(EISEN, [0, 6.75, 0.2], [0.05, 0.5, 0.05], [0.6, 0, 0]),
      zyl(EISEN, [0, 7.02, 0.92], 0.24, 0.1, null, 6), kegel(EISEN, [0, 7.22, 0.92], 0.3, 0.3, null, 6), zyl(EISEN, [0, 6.5, 0.92], 0.12, 0.08, null, 6)]),
    leucht: form([zyl('#ffd9a0', [0, 6.75, 0.92], 0.19, 0.42, null, 6)]),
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
  F.poller = { fest: form([zyl('#3a3f46', [0, 0.45, 0], 0.1, 0.9), kugel('#3a3f46', [0, 0.9, 0], [0.1, 0.07, 0.1]), zyl('#e8e8e0', [0, 0.72, 0], 0.104, 0.08)]) };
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
    farbig: form([box(W, [0, 0.52, 0], [0.58, 0.86, 0.66]), box(W, [0, 0.98, 0.02], [0.64, 0.06, 0.74]), box(W, [0, 0.62, 0.34], [0.44, 0.3, 0.03])]),
  };
  F.sack = { fest: form([kugel('#16171a', [0, 0.26, 0], [0.32, 0.27, 0.3]), kegel('#16171a', [0, 0.56, 0], 0.08, 0.14), kugel('#22242a', [0.12, 0.3, 0.12], [0.12, 0.1, 0.12])]) };
  const latten = (f, b) => [box(f, [0, 0.4, 0], [b, 0.8, b]), ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => box(HOLZD, [sx * b / 2, 0.4, sz * b / 2], [0.08, 0.82, 0.08]))), box(HOLZD, [0, 0.4, b / 2 + 0.01], [b, 0.1, 0.02]), box(HOLZD, [b / 2 + 0.01, 0.4, 0], [0.02, 0.1, b])];
  F.kiste = { fest: form(latten('#b07e48', 0.8)) };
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
  F.strich = { fest: form([box('#e6e2d6', [0, 0, 0], [0.16, 0.01, 3])]) };
  F.zebra = { fest: form([box('#ece8dc', [0, 0, 0], [0.5, 0.01, 3.2])]) };
  F.deckel = { fest: form([zyl('#2a2b2e', [0, 0, 0], 0.36, 0.02, null, 14), zyl('#3a3b3e', [0, 0.004, 0], 0.3, 0.02, null, 14)]) };
  return F;
}

// what the plan says → single instances (groups split into their pieces)
function stuecke(P) {
  const L = [];
  const push = (art, x, y, z, gier, farbe, farbe2, sx = 1) => L.push({ art, x, y, z, gier, farbe, farbe2, sx });
  const vor = (d, lx, lz) => ({ x: d.x + Math.cos(d.gier) * lx + Math.sin(d.gier) * lz, z: d.z - Math.sin(d.gier) * lx + Math.cos(d.gier) * lz });
  const farbeVon = { rot: '#c8302a', blau: '#2a5ab8', gelb: '#e2b42a' };
  for (const d of P.dinge) {
    const v = d.v;
    switch (d.art) {
      case 'laterne': push('laterne', d.x, 0, d.z, d.gier); break;
      case 'hydrant': push('hydrant', d.x, 0, d.z, d.gier, v < 0.7 ? '#c8302a' : '#e2b42a'); break;
      case 'papierkorb': push('papierkorb', d.x, 0, d.z, d.gier, v < 0.5 ? '#e0702a' : v < 0.8 ? '#2f6b3a' : '#2a5590'); break;
      case 'poller': for (let i = 0; i < d.n; i++) { const p = vor(d, (i - (d.n - 1) / 2) * 1.4, 0); push('poller', p.x, 0, p.z, d.gier); } break;
      case 'schild': push('schild', d.x, 0, d.z, d.gier, farbeVon[d.farbe]); break;
      case 'zeitung': push('zeitung', d.x, 0, d.z, d.gier, d.farbe); break;
      case 'rad': for (let i = 0; i < d.n; i++) { const p = vor(d, (i - (d.n - 1) / 2) * 0.85, 0); push('rad', p.x, 0, p.z, d.gier, ['#c8302a', '#2a7ad0', '#2a9a5a', '#f2c230', '#e8e8e8', '#2a2a2a'][Math.floor((v * 7 + i * 0.37) * 6) % 6]); } break;
      case 'bank': push('bank', d.x, 0, d.z, d.gier); break;
      case 'bushalt': push('bushalt', d.x, 0, d.z, d.gier, '#f2c230'); break;
      case 'roller': push('roller', d.x, 0, d.z, d.gier, d.farbe); break;
      case 'tonnen': d.farben.forEach((f, i) => { const p = vor(d, (i - (d.n - 1) / 2) * 0.72, 0); push('tonne', p.x, 0, p.z, d.gier + (v - 0.5) * 0.3 * (i % 2 ? 1 : -1), f); }); break;
      case 'saecke': for (let i = 0; i < d.n; i++) { const p = vor(d, Math.cos(i * 2.4) * 0.45, Math.sin(i * 2.4) * 0.35); push('sack', p.x, 0, p.z, i * 1.7 + v); } break;
      case 'kisten': for (let i = 0; i < d.n; i++) {
        const oben = i >= 2, p = vor(d, oben ? (i - 2.5) * 0.4 : (i - 0.5) * 0.86, oben ? 0 : (v - 0.5) * 0.2);
        const art = d.papp ? 'karton' : 'kiste', h = art === 'kiste' ? 0.8 : 0.5;
        push(art, p.x, oben ? h : 0, p.z, d.gier + (i * 0.37 + v) % 0.5 - 0.25);
      } break;
      case 'paletten': for (let i = 0; i < d.n; i++) push('palette', d.x, i * 0.15, d.z, d.gier + (i % 2) * 0.1); break;
      case 'container': push('container', d.x, 0, d.z, d.gier, d.farbe); break;
      case 'cafe': for (let i = 0; i < d.n; i++) { const p = vor(d, (i - (d.n - 1) / 2) * 3, 0); push('cafe', p.x, 0, p.z, d.gier + i, d.farbe[0], d.farbe[1]); } break;
      case 'automat': push('automat', d.x, 0, d.z, d.gier, d.farbe); break;
      case 'telefon': push('telefon', d.x, 0, d.z, d.gier, d.farbe); break;
      case 'pflanze': push('pflanze', d.x, 0, d.z, d.gier, d.bluete || '#e8506a'); break;
      case 'kiosk': push('kiosk', d.x, 0, d.z, d.gier, d.farbe); break;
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
    else push(m.art, m.x, m.art === 'deckel' ? 0.04 : 0.045, m.z, m.gier);
  }
  return L;
}

const WEIT = { strich: 110, zebra: 130, deckel: 70, klima: 160, sack: 120, karton: 120, palette: 120, rad: 140, roller: 120, poller: 150, zeitung: 140, hydrant: 150, papierkorb: 150 };

export class Strassenleben {
  constructor(scene, M, G, { schatten = false } = {}) {
    this.plan = planeStrassenleben(G);
    const F = formen(), L = stuecke(this.plan);
    this.gruppe = new THREE.Group(); this.gruppe.name = 'strassenleben';
    this.arten = [];
    const mat = { fest: M.matt, farbig: M.matt, farbig2: M.matt, leucht: M.leucht };
    const malen = M.farbe;   // street paint: polygon offset against the asphalt
    const nachArt = new Map();
    for (const s of L) { if (!nachArt.has(s.art)) nachArt.set(s.art, []); nachArt.get(s.art).push(s); }
    for (const [art, liste] of nachArt) {
      const f = F[art]; if (!f) continue;
      const matrizen = liste.map((s) => { _m.compose(_p.set(s.x, s.y, s.z), _q.setFromEuler(_e.set(0, s.gier, 0)), _s.set(s.sx || 1, 1, 1)); return _m.clone(); });
      const lagen = [];
      for (const lage of ['fest', 'farbig', 'farbig2', 'leucht']) {
        if (!f[lage]) continue;
        const flach = art === 'strich' || art === 'zebra' || art === 'deckel';
        const im = new THREE.InstancedMesh(f[lage], flach ? malen : mat[lage], liste.length);
        im.name = 'strasse_' + art + '_' + lage;
        im.castShadow = schatten && !flach && lage !== 'leucht'; im.receiveShadow = !flach && lage !== 'leucht';
        im.frustumCulled = false;
        const farben = lage === 'farbig' ? liste.map((s) => C(s.farbe || '#888888')) : lage === 'farbig2' ? liste.map((s) => C(s.farbe2 || '#eeeeee'))
          : lage === 'leucht' && art === 'leuchtschild' ? liste.map((s) => C(s.farbe)) : null;
        lagen.push({ im, farben });
        this.gruppe.add(im);
      }
      this.arten.push({ art, liste, matrizen, lagen, weit: WEIT[art] || 230 });
    }
    scene.add(this.gruppe);
    this.uhr = 0;
  }

  // draw only what is near the camera
  schritt(dt, kam) {
    this.uhr -= dt;
    if (this.uhr > 0) return;
    this.uhr = 0.5;
    const x = kam.x, z = kam.z;
    for (const a of this.arten) {
      const w2 = a.weit * a.weit; let n = 0;
      for (let i = 0; i < a.liste.length; i++) {
        const s = a.liste[i], dx = s.x - x, dz = s.z - z;
        if (dx * dx + dz * dz > w2) continue;
        for (const l of a.lagen) { l.im.setMatrixAt(n, a.matrizen[i]); if (l.farben) l.im.setColorAt(n, l.farben[i]); }
        n++;
      }
      for (const l of a.lagen) { l.im.count = n; l.im.instanceMatrix.needsUpdate = true; if (l.im.instanceColor) l.im.instanceColor.needsUpdate = true; }
    }
  }
}

// sidewalks and kerbs: a lighter band under every street, kerb stones along the edges (gaps where streets cross)
export function gehwege(G, M) {
  const S = G.teile.filter((t) => t.art === 'strasse');
  const p = [], n = [], c = [];
  const quad = (a, b, cc, d, nx, ny, nz, col) => { for (const v of [a, b, cc, a, cc, d]) { p.push(...v); n.push(nx, ny, nz); c.push(col.r, col.g, col.b); } };
  const geh = C('#a6a297'), bord = C('#b4b0a6'), bordS = C('#8e8a82');
  const naheAnderer = (x, z, s, rand) => S.some((q) => q !== s && abstand(x, z, q) < q.breite / 2 + rand);
  for (const s of S) {
    for (let i = 0; i + 1 < s.punkte.length; i++) {
      const A = s.punkte[i], B = s.punkte[i + 1], l = Math.hypot(B.x - A.x, B.z - A.z) || 1, tx = (B.x - A.x) / l, tz = (B.z - A.z) / l;
      // sidewalk band (under the street, which lies higher)
      const o = s.breite / 2 + 4.5, ex = tx * 3, ez = tz * 3;
      quad([A.x - ex - tz * o, 0.018, A.z - ez + tx * o], [B.x + ex - tz * o, 0.018, B.z + ez + tx * o], [B.x + ex + tz * o, 0.018, B.z + ez - tx * o], [A.x - ex + tz * o, 0.018, A.z - ez - tx * o], 0, 1, 0, geh);
      // kerb stones, 2 m pieces
      for (let u = 0; u < l; u += 2) {
        const u1 = Math.min(l, u + 2);
        for (const sg of [1, -1]) {
          const k = s.breite / 2 * sg, mx = A.x + tx * (u + u1) / 2 - tz * k, mz = A.z + tz * (u + u1) / 2 + tx * k;
          if (naheAnderer(mx, mz, s, 0.4)) continue;
          const a0 = [A.x + tx * u - tz * k, 0, A.z + tz * u + tx * k], a1 = [A.x + tx * u1 - tz * k, 0, A.z + tz * u1 + tx * k];
          const w = 0.24 * sg, b0 = [a0[0] - tz * w, 0, a0[2] + tx * w], b1 = [a1[0] - tz * w, 0, a1[2] + tx * w];
          const H = 0.14, up = (v) => [v[0], H, v[2]];
          quad(up(a0), up(a1), up(b1), up(b0), 0, 1, 0, bord);
          quad(a0, a1, up(a1), up(a0), tz * sg, 0, -tx * sg, bordS);
        }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }));
  m.name = 'gehwege'; m.receiveShadow = true;
  void M;
  return m;
}
function abstand(x, z, s) {
  let best = Infinity;
  for (let i = 0; i + 1 < s.punkte.length; i++) {
    const A = s.punkte[i], B = s.punkte[i + 1], dx = B.x - A.x, dz = B.z - A.z, l2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - A.x) * dx + (z - A.z) * dz) / l2));
    best = Math.min(best, Math.hypot(x - A.x - t * dx, z - A.z - t * dz));
  }
  return best;
}
