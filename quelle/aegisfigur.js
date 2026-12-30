// The look of the AEGIS units, the Hollow Drifter and Goliath (Report.md, chapter 8; colours: doku/stil.md): white-grey plates
// over dark joints, red glowing visors, orange marks; the Drifter dark violet. Built in code from rounded, tapered plates –
// one mesh per joint (plus one glowing one), shared by all robots of a kind. Front is +x, right is +z, like the Blender models.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const P = 0xe6e8ea, P2 = 0xb9c0c8, D = 0x2a2d33, S = 0x565e69, O = 0xff7a1f, ROT = 0xff3b30, V = 0x3a2158, V2 = 0x1c1230, VL = 0xa45cff;
const PLATTE = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.12 });
const LEUCHT = new THREE.MeshBasicMaterial({ vertexColors: true }); LEUCHT.color.setRGB(1.5, 0.75, 1.3);
const _c = new THREE.Color();

// rounded box, tapered: oben / unten = [width factor, depth factor] at the top / bottom
const kiste = (w, h, d, r = 0.04, oben = null, unten = null) => {
  const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), p = g.attributes.position;
  if (oben || unten) {
    for (let i = 0; i < p.count; i++) { const f = p.getY(i) / h + 0.5, a = oben || [1, 1], b = unten || [1, 1]; p.setX(i, p.getX(i) * (b[0] + (a[0] - b[0]) * f)); p.setZ(i, p.getZ(i) * (b[1] + (a[1] - b[1]) * f)); }
    g.computeVertexNormals();
  }
  return g;
};
const rohr = (r0, r1, l, n = 14) => new THREE.CylinderGeometry(r1, r0, l, n);
const kugel = (r, sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, 18, 12); g.scale(sx, sy, sz); return g; };

// a figure under construction: joints with a parent and a pivot, and the plates on each of them
class Bau {
  constructor() { this.g = { wurzel: { p: [0, 0, 0], eltern: null, teile: [], licht: [] } }; }
  gelenk(name, eltern, p) { this.g[name] = { p, eltern, teile: [], licht: [] }; return this; }
  // geo at p with rotation d, painted with a soft light-to-dark run from top to bottom
  t(j, geo, farbe, p = [0, 0, 0], d = null, licht = false) {
    let g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv');
    g.computeBoundingBox(); const b = g.boundingBox, n = g.attributes.position.count, f = new Float32Array(n * 3), h = b.max.y - b.min.y || 1;
    _c.setHex(farbe);
    for (let i = 0; i < n; i++) { const v = licht ? 1 : 0.8 + 0.22 * (g.attributes.position.getY(i) - b.min.y) / h; f[i * 3] = _c.r * v; f[i * 3 + 1] = _c.g * v; f[i * 3 + 2] = _c.b * (licht ? 1 : v * 0.97 + 0.03); }
    g.setAttribute('color', new THREE.BufferAttribute(f, 3));
    if (d) { g.rotateX(d[0]); g.rotateY(d[1]); g.rotateZ(d[2]); }
    g.translate(p[0], p[1], p[2]);
    this.g[j][licht ? 'licht' : 'teile'].push(g); return this;
  }
  l(j, geo, farbe, p, d) { return this.t(j, geo, farbe, p, d, true); }
  fertig() {
    const aus = {};
    for (const [n, q] of Object.entries(this.g)) aus[n] = { p: q.p, eltern: q.eltern, netz: q.teile.length ? mergeGeometries(q.teile) : null, licht: q.licht.length ? mergeGeometries(q.licht) : null };
    return aus;
  }
}

// --- soldiers: one body, three outfits
function soldat(art) {
  const b = new Bau(), breit = art === 'bulwark' ? 1.22 : 1, H = art === 'bulwark' ? 1.08 : 1, hz = 0.13 * breit, sz = 0.29 * breit;
  b.gelenk('rumpf', 'wurzel', [0, 0.98 * H, 0]).gelenk('kopf', 'rumpf', [0.01, 0.6 * H, 0]);
  // belly, chest, belt
  b.t('rumpf', kiste(0.24, 0.26, 0.3 * breit, 0.07), D, [0, 0.1, 0]);
  b.t('rumpf', kiste(0.36, 0.36 * H, 0.46 * breit, 0.09, [1, 1.05], [0.8, 0.72]), P, [0.02, 0.38 * H, 0]);
  b.t('rumpf', kiste(0.1, 0.16, 0.26 * breit, 0.03, [1, 1.1], [0.7, 0.7]), P2, [0.18, 0.4 * H, 0]);
  b.t('rumpf', kiste(0.3, 0.1, 0.4 * breit, 0.03), S, [0, 0, 0]);
  for (const z of [-1, 0, 1]) b.t('rumpf', kiste(0.08, 0.1, 0.09, 0.02), D, [0.17, 0, z * 0.12 * breit]);
  b.t('rumpf', kiste(0.1, 0.2, 0.2 * breit, 0.03, null, [0.8, 0.6]), P2, [0.12, -0.12, 0]);
  b.t('rumpf', rohr(0.09, 0.08, 0.12), D, [0, 0.58 * H, 0]);
  if (art !== 'engineer') { b.t('rumpf', kiste(0.18, 0.36, 0.32 * breit, 0.05), S, [-0.23, 0.36 * H, 0]); b.t('rumpf', kiste(0.06, 0.05, 0.2, 0.02), O, [-0.32, 0.46 * H, 0]); }
  b.t('rumpf', kiste(0.02, 0.05, 0.12, 0.008), O, [0.215, 0.5 * H, -0.12 * breit]);   // rank mark
  // head: round helmet, dark face, one glowing visor band
  if (art === 'engineer') {
    b.t('kopf', kugel(0.15, 1.02, 1, 0.95), D, [0, 0.14, 0]);
    b.t('kopf', kugel(0.175, 1.05, 0.82, 1), O, [-0.01, 0.2, 0]); b.t('kopf', kiste(0.18, 0.03, 0.3, 0.012), O, [0.12, 0.17, 0]);   // hard hat
    for (const z of [-0.06, 0.06]) { b.t('kopf', rohr(0.055, 0.055, 0.07), S, [0.14, 0.12, z], [0, 0, Math.PI / 2]); b.l('kopf', rohr(0.04, 0.04, 0.02), ROT, [0.18, 0.12, z], [0, 0, Math.PI / 2]); }   // round goggles
    b.t('kopf', kiste(0.1, 0.09, 0.14, 0.03), S, [0.1, 0.02, 0]);
  } else {
    b.t('kopf', kugel(0.17, 1.08, 1.05, 0.98), P, [-0.01, 0.16, 0]);
    b.t('kopf', kiste(0.16, 0.13, 0.24, 0.04, [1, 1], [0.75, 0.75]), D, [0.085, 0.1, 0]);
    b.l('kopf', kiste(0.06, 0.055, 0.23, 0.02), ROT, [0.15, 0.15, 0]);
    b.t('kopf', kiste(0.11, 0.05, 0.12, 0.02), P2, [0.13, 0.04, 0]);
    b.t('kopf', kiste(0.24, 0.03, 0.05, 0.012), art === 'bulwark' ? O : P2, [-0.02, 0.34, 0]);
    for (const z of [-1, 1]) b.t('kopf', rohr(0.05, 0.05, 0.04), S, [0, 0.14, z * 0.17], [Math.PI / 2, 0, 0]);
  }
  for (const [n, s] of [['l', -1], ['r', 1]]) {
    // arm: shoulder plate, upper arm, elbow, forearm plate, glove
    b.gelenk('arm_' + n, 'rumpf', [0, 0.48 * H, s * sz]).gelenk('unterarm_' + n, 'arm_' + n, [0, -0.29, 0]);
    b.t('arm_' + n, kugel(0.075), D); b.t('arm_' + n, kiste(0.12, 0.26, 0.12, 0.05), D, [0, -0.14, s * 0.02]);
    const k = art === 'bulwark' ? 1.4 : 1;
    b.t('arm_' + n, kiste(0.23 * k, 0.17 * k, 0.17 * k, 0.06, [0.75, 0.6], [1, 1]), art === 'engineer' ? O : P, [0, -0.01, s * 0.06], [s * 0.18, 0, 0]);
    if (art !== 'engineer') b.t('arm_' + n, kiste(0.235 * k, 0.03, 0.12, 0.01), O, [0, -0.075 * k, s * 0.09], [s * 0.18, 0, 0]);
    b.t('unterarm_' + n, kugel(0.062), S); b.t('unterarm_' + n, kiste(0.13, 0.22, 0.13, 0.045, [1, 1], [0.78, 0.78]), P, [0, -0.15, 0]); b.t('unterarm_' + n, kiste(0.1, 0.1, 0.1, 0.035), D, [0.01, -0.3, 0]);
    // leg: thigh, knee pad, shin plate, boot
    b.gelenk('bein_' + n, 'wurzel', [0, 0.95 * H, s * hz]).gelenk('schenkel_' + n, 'bein_' + n, [0, -0.44 * H, 0]);
    b.t('bein_' + n, kugel(0.1), D); b.t('bein_' + n, kiste(0.2, 0.42 * H, 0.2, 0.07, [1.05, 1.05], [0.8, 0.8]), D, [0, -0.21 * H, 0]);
    b.t('bein_' + n, kiste(0.15, 0.29, 0.2, 0.05, [1.05, 1], [0.8, 0.8]), P, [0.05, -0.18, s * 0.02]); b.t('bein_' + n, kiste(0.13, 0.13, 0.05, 0.02), S, [0, -0.12, s * 0.105]);
    b.t('schenkel_' + n, kugel(0.075), D); b.t('schenkel_' + n, kiste(0.08, 0.14, 0.14, 0.035, [0.8, 0.8], [0.9, 0.9]), P2, [0.075, 0.01, 0]);
    b.t('schenkel_' + n, kiste(0.2, 0.35 * H, 0.19, 0.06, [1, 1], [0.85, 0.85]), P, [0, -0.23 * H, 0]);
    b.t('schenkel_' + n, kiste(0.3, 0.13, 0.18, 0.045, [0.8, 0.9]), S, [0.045, -0.455 * H, 0]); b.t('schenkel_' + n, kiste(0.31, 0.035, 0.185, 0.012), D, [0.045, -0.497 * H, 0]);
  }
  b.gelenk('waffe', 'rumpf', [0.18, 0.26, 0.14]);
  if (art === 'trooper') {
    // rifle: white body, dark barrel, red sight
    b.t('waffe', kiste(0.46, 0.11, 0.07, 0.02), D, [0.12, 0, 0]); b.t('waffe', kiste(0.26, 0.09, 0.085, 0.025, [0.9, 0.8]), P, [0.2, 0.025, 0]);
    b.t('waffe', rohr(0.022, 0.022, 0.32), S, [0.48, 0.015, 0], [0, 0, Math.PI / 2]); b.t('waffe', rohr(0.034, 0.034, 0.09), D, [0.62, 0.015, 0], [0, 0, Math.PI / 2]);
    b.t('waffe', kiste(0.2, 0.09, 0.05, 0.02, null, [1, 0.8]), P2, [-0.18, -0.01, 0]); b.t('waffe', kiste(0.07, 0.17, 0.05, 0.015), D, [0.14, -0.12, 0], [0, 0, 0.2]);
    b.t('waffe', kiste(0.1, 0.06, 0.04, 0.012), D, [0.08, 0.09, 0]); b.l('waffe', kiste(0.012, 0.03, 0.03, 0.005), ROT, [0.135, 0.095, 0]);
  } else if (art === 'bulwark') {
    b.t('waffe', kiste(0.26, 0.1, 0.07, 0.02), D, [0.24, 0, 0.12]); b.t('waffe', kiste(0.18, 0.07, 0.08, 0.02), P, [0.28, 0.03, 0.12]); b.t('waffe', rohr(0.03, 0.03, 0.12), S, [0.42, 0.01, 0.12], [0, 0, Math.PI / 2]);
    // the shield: tall, bent, white with a dark core, orange edge and a glowing slit
    b.gelenk('schild', 'rumpf', [0.52, -0.08, -0.12]);
    for (const [z, w, d] of [[0, 0, 0], [-0.4, 0.42, 0.055], [0.4, -0.42, 0.055]]) {
      b.t('schild', kiste(0.07, 1.62, z ? 0.36 : 0.5, 0.03, [1, 0.94], [1, 0.9]), P, [z ? -d - 0.02 : 0, 0, z], [0, w, 0]);
      b.t('schild', kiste(0.05, 1.68, z ? 0.38 : 0.52, 0.02, [1, 0.94], [1, 0.9]), D, [z ? -d - 0.055 : -0.035, 0, z], [0, w, 0]);
    }
    b.t('schild', kiste(0.03, 0.5, 0.34, 0.012, [1, 1], [1, 0.55]), S, [0.035, -0.1, 0]);
    for (const y of [-0.22, -0.1, 0.02]) for (const s of [-1, 1]) b.t('schild', kiste(0.03, 0.05, 0.17, 0.01), O, [0.052, y, s * 0.065], [s * 0.6, 0, 0]);
    b.l('schild', kiste(0.03, 0.05, 0.4, 0.012), ROT, [0.04, 0.56, 0]);
    b.t('schild', kiste(0.09, 0.06, 0.5, 0.02), O, [0, -0.76, 0]);
  } else {
    // engineer: tool pack with a folded crane arm, a repair lance in the hand, no gun
    b.t('rumpf', kiste(0.26, 0.5, 0.42, 0.06), S, [-0.29, 0.38, 0]); b.t('rumpf', kiste(0.28, 0.12, 0.44, 0.03), O, [-0.29, 0.52, 0]);
    for (const z of [-0.12, 0.12]) b.t('rumpf', rohr(0.06, 0.06, 0.42), P2, [-0.44, 0.36, z]);
    b.t('rumpf', kiste(0.06, 0.4, 0.06, 0.02), D, [-0.32, 0.82, 0.14], [0, 0, -0.35]); b.t('rumpf', kiste(0.36, 0.05, 0.05, 0.02), D, [-0.08, 0.98, 0.14], [0, 0, 0.12]); b.l('rumpf', kugel(0.035), ROT, [0.12, 1.0, 0.14]);
    b.t('waffe', rohr(0.03, 0.03, 0.5), S, [0.18, -0.02, 0], [0, 0, Math.PI / 2]); b.t('waffe', kiste(0.14, 0.11, 0.1, 0.03), P, [0.08, 0, 0]); b.l('waffe', rohr(0.045, 0.02, 0.09), O, [0.46, -0.02, 0], [0, 0, -Math.PI / 2]);
  }
  return b.fertig();
}

// --- Hound: long body low between four legs, narrow head with one red eye band
function hund() {
  const b = new Bau();
  b.gelenk('rumpf', 'wurzel', [0, 0.68, 0]).gelenk('kopf', 'rumpf', [0.46, 0.1, 0]);
  b.t('rumpf', kiste(0.78, 0.2, 0.24, 0.08), D); b.t('rumpf', kiste(0.42, 0.24, 0.36, 0.09, [0.85, 0.75], [1, 1]), P, [0.2, 0.05, 0]); b.t('rumpf', kiste(0.32, 0.19, 0.3, 0.07, [0.85, 0.7], [1, 1]), P, [-0.24, 0.05, 0]);
  b.t('rumpf', kiste(0.5, 0.06, 0.08, 0.02), O, [0.0, 0.17, 0]); for (const x of [-0.1, 0.02]) b.t('rumpf', kiste(0.05, 0.16, 0.27, 0.02), S, [x, 0.02, 0]);
  b.t('rumpf', kiste(0.24, 0.05, 0.05, 0.02), D, [-0.5, 0.12, 0], [0, 0, -0.5]); b.l('rumpf', kugel(0.03), ROT, [-0.61, 0.18, 0]);
  b.t('kopf', kiste(0.16, 0.12, 0.14, 0.04), D, [0, 0, 0]); b.t('kopf', kiste(0.36, 0.16, 0.22, 0.06, [0.8, 0.7], [1, 0.9]), P, [0.16, 0.06, 0], [0, 0, -0.12]);
  b.l('kopf', kiste(0.05, 0.04, 0.19, 0.015), ROT, [0.3, 0.075, 0]); b.t('kopf', kiste(0.24, 0.05, 0.13, 0.02), S, [0.2, -0.06, 0]);
  for (const z of [-1, 1]) b.t('kopf', kiste(0.12, 0.12, 0.03, 0.012, [0.3, 1]), P2, [0.02, 0.17, z * 0.08], [0, 0, 0.35]);
  for (const [n, x, z] of [['vl', 0.28, -1], ['vr', 0.28, 1], ['hl', -0.32, -1], ['hr', -0.32, 1]]) {
    const v = n[0] === 'v' ? 1 : -1;
    b.gelenk('bein_' + n, 'rumpf', [x, -0.02, z * 0.2]).gelenk('fuss_' + n, 'bein_' + n, [-0.12, -0.3, 0]);
    b.t('bein_' + n, kugel(0.085), S); b.t('bein_' + n, kiste(0.13, 0.36, 0.1, 0.04, [1.25, 1.1], [0.7, 0.8]), P, [-0.055, -0.15, z * 0.02], [0, 0, -0.38]);
    b.t('fuss_' + n, kugel(0.05), D); b.t('fuss_' + n, kiste(0.075, 0.36, 0.07, 0.03, [1.2, 1.1], [0.7, 0.8]), D, [0.055, -0.15, 0], [0, 0, 0.36]); b.t('fuss_' + n, kiste(0.13, 0.06, 0.1, 0.025), v > 0 ? O : S, [0.13, -0.325, 0]);
  }
  return b.fertig();
}

// --- the Engineer's turret: three legs, a turning head
function turm() {
  const b = new Bau(); b.gelenk('kopf', 'wurzel', [0, 0.78, 0]);
  for (let i = 0; i < 3; i++) { const w = i * 2.094 + Math.PI, c = Math.cos(w), s = Math.sin(w); b.t('wurzel', kiste(0.5, 0.06, 0.09, 0.02), D, [c * 0.2, 0.26, -s * 0.2], [0, 0, 0]); b.t('wurzel', rohr(0.03, 0.045, 0.52, 8), S, [c * 0.25, 0.24, s * 0.25], [s * -0.7, 0, c * 0.7]); b.t('wurzel', kiste(0.14, 0.05, 0.14, 0.02), O, [c * 0.44, 0.03, s * 0.44]); }
  b.t('wurzel', rohr(0.09, 0.07, 0.4), P2, [0, 0.52, 0]);
  b.t('kopf', kiste(0.42, 0.26, 0.34, 0.08, [0.8, 0.8]), P, [0, 0.1, 0]); b.t('kopf', kiste(0.2, 0.14, 0.4, 0.03), S, [-0.05, 0.08, 0]); b.l('kopf', kiste(0.05, 0.05, 0.2, 0.015), ROT, [0.2, 0.16, 0]);
  for (const z of [-0.07, 0.07]) b.t('kopf', rohr(0.03, 0.03, 0.36), D, [0.34, 0.05, z], [0, 0, Math.PI / 2]);
  b.t('kopf', kiste(0.1, 0.05, 0.1, 0.02), O, [-0.1, 0.25, 0]);
  return b.fertig();
}

// --- Drifter: tall, thin, hovering; torn plates out of place, one glowing crack through the body, blade arms
function drifter() {
  const b = new Bau();
  b.gelenk('rumpf', 'wurzel', [0, 1.05, 0]).gelenk('kopf', 'rumpf', [0.06, 0.66, 0]).gelenk('scherben', 'rumpf', [0, 0.3, 0]);
  b.t('rumpf', kiste(0.22, 0.62, 0.3, 0.08, [1.1, 1.35], [0.6, 0.5]), V, [0, 0.3, 0]); b.t('rumpf', kiste(0.14, 0.4, 0.16, 0.06, [1, 1], [0.4, 0.4]), V2, [0, -0.12, 0]);
  b.l('rumpf', kiste(0.03, 0.24, 0.025, 0.01), VL, [0.125, 0.42, 0.03], [0.4, 0, 0]); b.l('rumpf', kiste(0.03, 0.2, 0.025, 0.01), VL, [0.115, 0.25, 0.0], [-0.5, 0, 0]); b.l('rumpf', kiste(0.03, 0.14, 0.02, 0.008), VL, [0.105, 0.36, -0.06], [-1.1, 0, 0]);
  b.t('kopf', kiste(0.2, 0.34, 0.19, 0.07, [0.7, 0.6], [0.8, 0.8]), V2, [0, 0.12, 0]); b.l('kopf', kiste(0.03, 0.17, 0.025, 0.01), VL, [0.095, 0.12, 0]);
  b.t('kopf', kiste(0.09, 0.22, 0.05, 0.02, [0.2, 0.4]), V, [-0.03, 0.34, 0.07], [0.25, 0, 0.2]); b.t('kopf', kiste(0.09, 0.16, 0.05, 0.02, [0.2, 0.4]), V, [-0.03, 0.32, -0.07], [-0.3, 0, 0.2]);
  for (const [x, y, z, s, w] of [[-0.24, 0.3, 0.2, 0.13, 0.4], [-0.28, 0.1, -0.16, 0.16, 1.2], [-0.2, 0.44, -0.26, 0.11, 2], [0.05, -0.02, 0.32, 0.09, 0.8], [-0.22, -0.2, 0.08, 0.12, 2.6]]) b.t('scherben', kiste(s, s * 1.7, s * 0.4, 0.015, [0.5, 1]), V, [x, y, z], [w, w * 0.7, 0.3]);
  for (const [n, s] of [['l', -1], ['r', 1]]) {
    b.gelenk('arm_' + n, 'rumpf', [0, 0.54, s * 0.25]).gelenk('unterarm_' + n, 'arm_' + n, [0, -0.34, 0]);
    b.t('arm_' + n, kiste(0.17, 0.2, 0.15, 0.05, [0.5, 0.5]), V, [0, 0.02, s * 0.03], [s * 0.3, 0, 0]); b.t('arm_' + n, kiste(0.075, 0.34, 0.075, 0.03), V2, [0, -0.17, 0]);
    b.t('unterarm_' + n, kugel(0.05), V); b.t('unterarm_' + n, kiste(0.08, 0.3, 0.08, 0.03, [1, 1], [1.3, 1]), V, [0, -0.15, 0]); b.t('unterarm_' + n, kiste(0.13, 0.52, 0.03, 0.012, [1, 1], [0.12, 0.6]), V2, [0.03, -0.52, 0]); b.l('unterarm_' + n, kiste(0.016, 0.46, 0.036, 0.006), VL, [0.08, -0.5, 0], [0, 0, -0.09]);
    b.gelenk('bein_' + n, 'wurzel', [0, 0.92, s * 0.1]).gelenk('schenkel_' + n, 'bein_' + n, [0, -0.44, 0]);
    b.t('bein_' + n, kiste(0.12, 0.44, 0.11, 0.045, [1.1, 1.1], [0.7, 0.7]), V2, [0, -0.2, 0]); b.t('schenkel_' + n, kiste(0.1, 0.46, 0.09, 0.035, [1.1, 1.1], [0.25, 0.3]), V, [0, -0.2, 0]);
  }
  return b.fertig();
}

// --- Goliath, 5 m: legs of a digger, a chest like a bunker, shield arm left, cannon arm right, two cooling flaps on the shoulders
function goliath() {
  const b = new Bau();
  b.gelenk('becken', 'wurzel', [0, 2.05, 0]).gelenk('rumpf', 'becken', [0, 0.3, 0]).gelenk('kopf', 'rumpf', [0.72, 1.35, 0]);
  b.t('becken', kiste(0.9, 0.5, 1.5, 0.14), D); b.t('becken', kiste(0.5, 0.6, 0.62, 0.1, [1, 1], [0.7, 0.7]), P2, [0.34, -0.1, 0]); b.t('becken', kiste(0.06, 0.14, 0.5, 0.02), O, [0.6, 0.02, 0]); b.t('becken', rohr(0.5, 0.5, 0.26, 20), S, [0, 0.28, 0]);
  b.t('rumpf', kiste(1.7, 1.5, 2.1, 0.24, [0.9, 1.05], [0.72, 0.75]), P, [0, 0.92, 0]); b.t('rumpf', kiste(0.5, 0.9, 1.2, 0.12, [1, 1], [0.6, 0.8]), P2, [0.74, 0.72, 0]);
  for (const z of [-1, 1]) { b.t('rumpf', kiste(0.1, 0.5, 0.26, 0.03), D, [0.98, 0.76, z * 0.34]); for (const y of [0.62, 0.76, 0.9]) b.t('rumpf', kiste(0.06, 0.05, 0.22, 0.015), S, [1.03, y, z * 0.34]); }
  b.t('rumpf', kiste(0.05, 0.12, 0.9, 0.02), O, [1.0, 1.12, 0]); b.t('rumpf', kiste(0.5, 1.0, 1.4, 0.14), S, [-0.86, 0.9, 0]); for (const z of [-0.45, 0.45]) b.t('rumpf', rohr(0.16, 0.16, 0.8), D, [-1.1, 1.3, z]);
  b.t('kopf', kiste(0.6, 0.42, 0.72, 0.14, [0.75, 0.8]), P, [0.1, 0.12, 0]); b.t('kopf', kiste(0.3, 0.22, 0.6, 0.06), D, [0.32, 0.06, 0]); b.l('kopf', kiste(0.08, 0.09, 0.5, 0.03), ROT, [0.46, 0.09, 0]); b.t('kopf', kiste(0.3, 0.06, 0.16, 0.02), O, [0.05, 0.34, 0]);
  // cooling: glowing cores under two flaps (closed: only a thin line shows)
  for (const [n, s] of [['l', -1], ['r', 1]]) {
    b.gelenk('kern_' + n, 'rumpf', [-0.1, 1.68, s * 0.6]); b.t('kern_' + n, kiste(1.0, 0.18, 0.66, 0.05), D, [0, -0.02, 0]);
    for (const x of [-0.33, -0.11, 0.11, 0.33]) b.l('kern_' + n, kiste(0.13, 0.3, 0.52, 0.04), 0xffffff, [x, 0.12, 0]);
    b.gelenk('klappe_' + n, 'rumpf', [-0.1, 1.72, s * 0.98]); b.t('klappe_' + n, kiste(1.2, 0.16, 0.9, 0.06, [0.88, 0.85]), P, [0, 0.3, -s * 0.42]); b.t('klappe_' + n, kiste(1.24, 0.3, 0.12, 0.04), S, [0, 0.16, 0]); b.t('klappe_' + n, kiste(0.7, 0.04, 0.14, 0.015), O, [0, 0.385, -s * 0.42]);
    // legs
    b.gelenk('bein_' + n, 'becken', [0, -0.05, s * 0.86]).gelenk('schenkel_' + n, 'bein_' + n, [0.1, -0.95, 0]);
    b.t('bein_' + n, rohr(0.34, 0.34, 0.5, 18), S, [0, 0, 0], [Math.PI / 2, 0, 0]); b.t('bein_' + n, kiste(0.6, 1.1, 0.5, 0.14, [1.1, 1.1], [0.75, 0.85]), P, [0.06, -0.5, s * 0.04]);
    b.t('bein_' + n, kiste(0.3, 0.6, 0.06, 0.02), O, [0.05, -0.45, s * 0.3]);
    b.t('schenkel_' + n, rohr(0.24, 0.24, 0.6, 16), D, [0, 0, 0], [Math.PI / 2, 0, 0]); b.t('schenkel_' + n, kiste(0.58, 0.95, 0.58, 0.14, [0.8, 0.85], [1.05, 1.05]), P, [-0.04, -0.48, 0]); b.t('schenkel_' + n, kiste(0.12, 0.4, 0.4, 0.04), P2, [0.27, -0.2, 0]);
    b.t('schenkel_' + n, kiste(1.15, 0.26, 0.78, 0.08, [0.75, 0.85]), S, [0.1, -0.93, 0]); for (const z of [-0.24, 0.24]) b.t('schenkel_' + n, kiste(0.3, 0.14, 0.24, 0.04), D, [0.68, -0.98, z]);
    b.gelenk('arm_' + n, 'rumpf', [0.05, 1.2, s * 1.32]).gelenk('unterarm_' + n, 'arm_' + n, [0, -0.85, s * 0.1]);
    b.t('arm_' + n, kugel(0.36), S); b.t('arm_' + n, kiste(0.95, 0.72, 0.62, 0.18, [0.7, 0.6]), P, [0, 0.16, s * 0.14]); b.t('arm_' + n, kiste(0.97, 0.09, 0.4, 0.03), O, [0, -0.12, s * 0.26]); b.t('arm_' + n, kiste(0.34, 0.8, 0.34, 0.1), D, [0, -0.45, s * 0.08]);
  }
  b.t('unterarm_l', kiste(0.55, 0.95, 0.5, 0.14), P, [0, -0.35, 0]); b.t('unterarm_l', kiste(0.4, 0.4, 0.4, 0.1), D, [0, -0.95, 0]);
  b.gelenk('schild', 'unterarm_l', [0.42, -0.35, 0.35]);
  b.t('schild', kiste(0.2, 2.3, 1.5, 0.07, [1, 0.85], [1, 0.75]), P); b.t('schild', kiste(0.14, 2.4, 1.58, 0.05, [1, 0.85], [1, 0.75]), D, [-0.1, 0, 0]); b.t('schild', kiste(0.06, 0.8, 0.8, 0.02, [1, 1], [1, 0.5]), S, [0.1, 0.1, 0]);
  for (const y of [-0.1, 0.1, 0.3]) for (const s of [-1, 1]) b.t('schild', kiste(0.05, 0.1, 0.42, 0.02), O, [0.14, y, s * 0.16], [s * 0.6, 0, 0]); b.l('schild', kiste(0.05, 0.07, 0.9, 0.02), ROT, [0.09, 0.85, 0]);
  b.t('unterarm_r', kiste(0.7, 0.6, 0.62, 0.16), P, [0.1, -0.1, 0]); b.t('unterarm_r', rohr(0.26, 0.26, 0.9, 18), D, [0.75, -0.1, 0], [0, 0, Math.PI / 2]);
  for (let i = 0; i < 5; i++) { const w = i / 5 * 6.283; b.t('unterarm_r', rohr(0.07, 0.07, 1.0, 8), S, [1.05, -0.1 + Math.cos(w) * 0.17, Math.sin(w) * 0.17], [0, 0, Math.PI / 2]); }
  b.t('unterarm_r', rohr(0.29, 0.29, 0.12, 18), O, [1.12, -0.1, 0], [0, 0, Math.PI / 2]); b.l('unterarm_r', rohr(0.09, 0.09, 0.04), ROT, [1.56, -0.1, 0], [0, 0, Math.PI / 2]);
  return b.fertig();
}

const BAU = { trooper: () => soldat('trooper'), bulwark: () => soldat('bulwark'), engineer: () => soldat('engineer'), hound: hund, turm, drifter, goliath };
const FERTIG = {};

export function aegisFigur(art) {
  const F = FERTIG[art] || (FERTIG[art] = BAU[art]()), o = new THREE.Group(), T = o.teil = {};
  for (const [n, q] of Object.entries(F)) {
    const j = n === 'wurzel' ? o : new THREE.Group();
    if (j !== o) { j.position.set(...q.p); j.name = n; T[n] = j; (q.eltern === 'wurzel' ? o : T[q.eltern]).add(j); }
    if (q.netz) { const m = new THREE.Mesh(q.netz, PLATTE); m.castShadow = true; m.receiveShadow = true; j.add(m); }
    if (q.licht) { const m = new THREE.Mesh(q.licht, n.startsWith('kern_') ? (o.userData.kernMat || (o.userData.kernMat = new THREE.MeshBasicMaterial({ color: 0xff7a1f }))) : LEUCHT); j.add(m); }
  }
  o.traverse((x) => { if (x.isMesh) x.userData.mat = x.material; });
  o.userData.eigen = true; o.userData.ist = {};
  o.userData.pose = (g, b, dt) => POSE[art](o, T, g, dt, Math.min(1, 12 * dt), b);
  return o;
}

// --- moves: joints glide to their target; the targets come straight from the state of the rules (g.az, g.at, g.duckt …)
const dreh = (o, T, n, x, y, z, k) => { const j = T[n]; if (!j) return; j.rotation.x += (x - j.rotation.x) * k; j.rotation.y += (y - j.rotation.y) * k; j.rotation.z += (z - j.rotation.z) * k; };
const gleit = (o, name, soll, k) => (o.userData.ist[name] = (o.userData.ist[name] || 0) + (soll - (o.userData.ist[name] || 0)) * k);
const fort = (g) => 1 - Math.max(0, g.at || 0) / (g.atVoll || 1);   // 0 … 1 through the current state

function gehen(o, T, g, k, schritt = 2.4, duck = 0) {
  const ph = g.gang * schritt, st = g.starr > 0 ? 0 : Math.min(1, g.tempo / 2.5), s = Math.sin(ph) * 0.62 * st;
  const knie = duck * 1.75, huefte = duck * 1.05;
  dreh(o, T, 'bein_l', 0, 0, s + huefte, k); dreh(o, T, 'bein_r', 0, 0, -s + huefte * 0.55, k);
  dreh(o, T, 'schenkel_l', 0, 0, -Math.max(0, Math.cos(ph)) * 0.85 * st - knie, k); dreh(o, T, 'schenkel_r', 0, 0, -Math.max(0, -Math.cos(ph)) * 0.85 * st - knie * 0.98, k);
  return Math.abs(Math.cos(ph)) * 0.05 * st;
}
const nick = (g) => { const z = g.linie || g.fix; if (!z) return 0; return Math.atan2(z.y - (g.k.y + g.a.h * 0.7), Math.hypot(z.x - g.k.x, z.z - g.k.z)); };

const POSE = {
  trooper(o, T, g, dt, k, b) {
    const duck = gleit(o, 'duck', g.duckt ? 1 : 0, k), zielt = g.az === 'zielen' || g.az === 'salve', w = zielt ? nick(g) : 0, hub = gehen(o, T, g, k, 2.4, duck);
    o.position.y += hub - duck * 0.42;
    dreh(o, T, 'rumpf', 0, zielt ? 0 : 0.15, (zielt ? w : -0.08 * Math.min(1, g.tempo / 3)) - duck * 0.1 + (b.feuer > 0 ? 0.05 : 0), k);
    dreh(o, T, 'kopf', 0, 0, zielt ? 0 : -0.02, k);
    // both hands on the rifle: up to the shoulder to aim, low across the chest otherwise
    T.waffe.position.y += ((zielt ? 0.42 : 0.24) - T.waffe.position.y) * k; dreh(o, T, 'waffe', 0, zielt ? 0 : 0.35, zielt ? 0 : -0.4, k);
    dreh(o, T, 'arm_r', 0, 0, zielt ? 0.75 : 0.25, k); dreh(o, T, 'unterarm_r', 0.35, 0, zielt ? 1.2 : 1.05, k);
    dreh(o, T, 'arm_l', -0.5, 0, zielt ? 1.15 : 0.7, k); dreh(o, T, 'unterarm_l', -0.5, 0, zielt ? 0.45 : 0.6, k);
  },
  bulwark(o, T, g, dt, k, b) {
    const zielt = g.az === 'zielen' || g.az === 'salve', bruch = g.az === 'gebrochen', offen = g.az === 'offen' || bruch, stoss = g.az === 'stossen';
    o.position.y += gehen(o, T, g, k, 2.1, bruch ? 0.35 : 0.08) - (bruch ? 0.12 : 0.03);
    dreh(o, T, 'rumpf', 0, stoss ? 0.5 : zielt ? -0.25 : 0, bruch ? 0.22 + Math.sin(performance.now() / 90) * 0.04 : stoss ? 0.1 : -0.08, k); dreh(o, T, 'kopf', 0, 0, bruch ? 0.4 : 0, k);
    // the shield: closed in front, tipped aside to shoot, pulled back before the bash, down when the stance is broken
    const S = T.schild, soll = stoss ? [0.3, 0, -0.18] : g.az === 'offen' ? [0.75, -0.2, -0.3] : bruch ? [0.35, -0.35, -0.75] : zielt ? [0.3, -0.05, -0.62] : [0.52, -0.08, -0.05];
    S.position.x += (soll[0] - S.position.x) * k; S.position.y += (soll[1] - S.position.y) * k; S.position.z += (soll[2] - S.position.z) * k;
    dreh(o, T, 'schild', 0, zielt ? 0.9 : offen ? 0.7 : 0, bruch ? -0.5 : 0, k); if (g.schildBlitz > 0) S.position.x -= 0.05;
    dreh(o, T, 'arm_l', -0.2, 0, bruch ? 0.2 : 0.45, k); dreh(o, T, 'unterarm_l', -0.3, 0, 0.7, k);
    dreh(o, T, 'arm_r', 0, 0, zielt ? 1.1 : 0.05, k); dreh(o, T, 'unterarm_r', 0, 0, zielt ? 0.45 : 0.8, k); dreh(o, T, 'waffe', 0, 0, zielt ? nick(g) : -1.1, k); T.waffe.position.y += ((zielt ? 0.4 : 0.2) - T.waffe.position.y) * k;
  },
  engineer(o, T, g, dt, k) {
    const duck = gleit(o, 'duck', g.duckt || g.az === 'aufstellen' ? 1 : 0, k), rep = g.az === 'reparieren', stoer = g.az === 'gestoert';
    o.position.y += gehen(o, T, g, k, 2.4, duck) - duck * 0.42;
    dreh(o, T, 'rumpf', 0, 0, stoer ? 0.25 : g.az === 'aufstellen' ? -0.45 : -0.06, k); dreh(o, T, 'kopf', 0, stoer ? Math.sin(performance.now() / 70) * 0.3 : 0, 0, k);
    dreh(o, T, 'arm_r', 0, 0, rep ? 1.25 : 0.35, k); dreh(o, T, 'unterarm_r', 0, 0, rep ? 0.3 : 0.9, k); dreh(o, T, 'waffe', 0, 0, rep ? 0.05 : -0.5, k); T.waffe.position.y += ((rep ? 0.42 : 0.2) - T.waffe.position.y) * k;
    dreh(o, T, 'arm_l', stoer ? -1.2 : -0.3, 0, stoer ? 1.6 : 0.8, k); dreh(o, T, 'unterarm_l', -0.4, 0, 0.7, k);
  },
  hound(o, T, g, dt, k) {
    const duck = gleit(o, 'duck', g.az === 'ducken' ? 1 : g.az === 'rutschen' ? 0.45 : 0, k), luft = g.az === 'sprung', ph = g.gang * 1.9, st = g.starr > 0 || luft ? 0 : Math.min(1, g.tempo / 4);
    o.position.y += Math.abs(Math.sin(ph)) * 0.06 * st - duck * 0.26 + (g.starr > 0 ? -0.2 : 0);
    dreh(o, T, 'rumpf', 0, 0, luft ? Math.max(-0.5, Math.min(0.5, g.k.vy * 0.07)) : duck * -0.16 + Math.sin(ph * 2) * 0.05 * st, k); dreh(o, T, 'kopf', 0, 0, duck * 0.2 + (luft ? 0.25 : 0), k);
    for (const [n, p] of [['vl', 0], ['hr', 0.4], ['vr', Math.PI], ['hl', Math.PI + 0.4]]) {
      const v = n[0] === 'v', s = Math.sin(ph + p) * 0.7 * st;
      dreh(o, T, 'bein_' + n, 0, 0, luft ? (v ? 1.1 : -0.9) : s - duck * 0.55, k); dreh(o, T, 'fuss_' + n, 0, 0, luft ? (v ? 0.3 : -0.2) : Math.max(0, Math.cos(ph + p)) * -0.6 * st + duck * 1.1, k);
    }
  },
  turm(o, T, g) { const f = Math.min(1, (g.a.dauer - g.rest) * 2 || 1); o.scale.y = 0.35 + 0.65 * f; T.kopf.rotation.z = nick(g); T.kopf.rotation.x = g.rest < 3 ? Math.sin(performance.now() / 40) * 0.06 : 0; },
  drifter(o, T, g, dt, k) {
    const z = performance.now() / 1000 + g.nr, f = fort(g), hieb = g.az === 'hieb', erh = g.az === 'erholung', riss = g.az === 'riss';
    o.position.y += 0.12 + Math.sin(z * 2.2) * 0.05;
    // the body is never quite in one place
    T.rumpf.position.z = Math.random() < 0.06 ? (Math.random() - 0.5) * 0.14 : T.rumpf.position.z * 0.8; T.scherben.rotation.y = Math.sin(z) * 0.4; T.scherben.position.y = 0.3 + Math.sin(z * 1.7) * 0.06;
    dreh(o, T, 'rumpf', 0, hieb ? -0.7 : erh ? 0.6 : 0, erh ? -0.45 : -0.12 - Math.min(0.2, g.tempo * 0.03), k); dreh(o, T, 'kopf', Math.sin(z * 0.9) * 0.15, 0, 0.1, k);
    dreh(o, T, 'arm_r', hieb ? -0.7 : 0.15, 0, hieb ? 2.4 * Math.min(1, f * 2) : erh ? -0.5 : 0.35, hieb ? k : k * 1.3); dreh(o, T, 'unterarm_r', 0, 0, hieb ? 0.9 : 0.5, k);
    dreh(o, T, 'arm_l', riss ? -0.2 : -0.15, 0, riss ? 1.6 : 0.3, k); dreh(o, T, 'unterarm_l', 0, 0, 0.5, k);
    dreh(o, T, 'bein_l', 0, 0, -0.2 - Math.min(0.5, g.tempo * 0.1), k); dreh(o, T, 'bein_r', 0, 0, 0.1 - Math.min(0.4, g.tempo * 0.1), k); dreh(o, T, 'schenkel_l', 0, 0, -0.5, k); dreh(o, T, 'schenkel_r', 0, 0, -0.35, k);
    const s = riss ? 1 - 0.9 * f * f * f : 1; o.scale.set(s, 1, s);
  },
  goliath(o, T, g, dt, k0, b) {
    const B = g.boss, k = Math.min(1, 7 * dt), a = B && B.angriff, warn = a && a.schritt === 'warn', art = a && a.art, f = a && a.voll ? 1 - Math.max(0, a.t) / a.voll : 0, offen = !!B && B.offen;
    const lauf = a && a.schritt === 'lauf', lahm = B && B.teile.antrieb <= 0, ph = g.gang * (lauf ? 0.9 : 1.25), st = Math.min(1, g.tempo / 1.8), s = Math.sin(ph) * 0.42 * st, knie = gleit(o, 'knie', offen ? 1 : 0, k);
    const hock = knie * 1 + (warn && art === 'ramme' ? 0.3 * f : 0);
    T.becken.position.y = 2.05 - knie * 0.6 - (warn && art === 'ramme' ? 0.22 * f : 0) + Math.abs(Math.cos(ph)) * 0.08 * st - (lahm ? Math.max(0, Math.sin(ph)) * 0.12 * st : 0);
    dreh(o, T, 'bein_l', 0, 0, s + hock * 1.05, k0); dreh(o, T, 'bein_r', 0, 0, (warn && art === 'stampf' ? 1.1 * Math.min(1, f * 1.4) : -s) + hock * 0.85, k0);
    dreh(o, T, 'schenkel_l', 0, 0, -Math.max(0, Math.cos(ph)) * 0.55 * st - hock * 1.75, k0); dreh(o, T, 'schenkel_r', 0, 0, (warn && art === 'stampf' ? -1.2 * f : -Math.max(0, -Math.cos(ph)) * 0.55 * st) - hock * 1.55, k0);
    const brust = offen ? -0.5 : lauf || (warn && art === 'ramme') ? -0.3 : warn && art === 'stampf' ? 0.14 : B && B.zustand === 'phasenwechsel' ? 0.22 : 0;
    dreh(o, T, 'rumpf', lahm ? Math.sin(ph) * 0.08 * st : 0, warn && art === 'ramme' ? 0.35 * f : 0, brust, k); dreh(o, T, 'kopf', 0, 0, offen ? -0.35 : -brust * 0.7, k);
    const kanone = (warn || (a && (a.schritt === 'schuss' || a.schritt === 'aus'))) && (art === 'kanone' || art === 'sperrfeuer'), oben = B && B.schildOben;
    dreh(o, T, 'arm_r', 0, 0, kanone ? 0.75 : 0.15, k); dreh(o, T, 'unterarm_r', 0, 0, kanone ? -0.85 + (art === 'kanone' ? nick({ ...g, linie: g.linie || (a && a.fix) }) : -0.12) : -0.75, k); if (b.feuer > 0) T.unterarm_r.position.x = -0.12; else T.unterarm_r.position.x *= 0.8;
    dreh(o, T, 'arm_l', oben ? 0.35 : 0, 0, oben ? 0.75 : 0.1, k); dreh(o, T, 'unterarm_l', 0, oben ? 0.35 : 0, oben ? -0.35 : 0, k);
    if (B) T.schild.visible = B.teile.schild > 0;
    // cooling: flaps shut, wide open in the window; the cores glow brighter the hotter it runs, dark red when they are spent
    const auf = offen ? 1 : B && B.zustand === 'phasenwechsel' ? 0.35 : 0;
    dreh(o, T, 'klappe_l', auf * 1.9, 0, 0, k); dreh(o, T, 'klappe_r', -auf * 1.9, 0, 0, k);
    const h = B ? (offen ? 2.6 + Math.sin(performance.now() / 60) * 0.6 : 0.5 + B.haltung / 100 * 1.3) : 0.5, kaputt = B && B.teile.kuehlung <= 0;
    o.userData.kernMat.color.setRGB(h, h * (kaputt ? 0.08 : offen ? 0.5 : 0.36), h * (offen && !kaputt ? 0.16 : 0.05));
  },
};
