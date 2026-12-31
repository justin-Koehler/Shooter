// The look of the AEGIS units, the Hollow and Goliath (Report.md, chapter 8; colours: doku/stil.md): white-grey plates
// over dark joints, red glowing visors, orange marks; the Drifter dark violet. Built in code from rounded, tapered plates –
// one mesh per joint (plus one glowing one), shared by all robots of a kind. Front is +x, right is +z, like the Blender models.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { hatFigur, figurTeile, plattenShader, FIGUR_ZEIT } from './figuren.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const P = 0xe6e8ea, P2 = 0xb9c0c8, D = 0x2a2d33, S = 0x565e69, O = 0xff7a1f, ROT = 0xf04455, V = 0x5b2a8c, V2 = 0x2e1a52, VL = 0xa45cff;
export const PLATTE = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.12 });
PLATTE.onBeforeCompile = plattenShader; PLATTE.customProgramCacheKey = () => 'platte'; PLATTE.defines.COMIC_FIGUR = 1;   // dark violet outlines (comic.js)
export const LEUCHT = new THREE.MeshBasicMaterial({ vertexColors: true }); LEUCHT.color.setRGB(2.3, 1.0, 1.9);
const KALT = 0x9fdcff, SCHWARZ = 0x23262d, RANG = 0xc9a24a;
const _c = new THREE.Color();

// how finely the parts are built: 0 close up, 1 from 12 m, 2 from 30 m (plain tapered boxes) – same joints, same colours
let FEIN = 0;
export const FIGUR_STUFEN = { mittel: 12, fern: 30, faktor: 1 };   // metres; faktor < 1 on weak machines (performance control): simpler figures sooner
export const figurStufe = (w) => (w > FIGUR_STUFEN.fern * FIGUR_STUFEN.faktor ? 2 : w > FIGUR_STUFEN.mittel * FIGUR_STUFEN.faktor ? 1 : 0);
// rounded box, tapered: oben / unten = [width factor, depth factor] at the top / bottom
const kiste = (w, h, d, r = 0.04, oben = null, unten = null) => {
  const g = FEIN === 2 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2 - FEIN, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), p = g.attributes.position;
  if (oben || unten) {
    for (let i = 0; i < p.count; i++) { const f = p.getY(i) / h + 0.5, a = oben || [1, 1], b = unten || [1, 1]; p.setX(i, p.getX(i) * (b[0] + (a[0] - b[0]) * f)); p.setZ(i, p.getZ(i) * (b[1] + (a[1] - b[1]) * f)); }
    g.computeVertexNormals();
  }
  return g;
};
const rohr = (r0, r1, l, n = 14) => new THREE.CylinderGeometry(r1, r0, l, [n, Math.min(n, 9), 5][FEIN]);
const kugel = (r, sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, [18, 10, 6][FEIN], [12, 7, 4][FEIN]); g.scale(sx, sy, sz); return g; };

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

// --- soldiers: one body, seven outfits. Proportions are pushed on purpose, so that each one reads as a silhouette at 40 m.
// b width, h height, k shoulder plates, u forearms, s boots, plates: [chest, arms, shoulders, legs]
const MASS = {
  trooper: { b: 1.02, h: 1, k: 1.18, u: 1.18, s: 1.12 }, engineer: { b: 1.06, h: 0.98, k: 1.05, u: 1.3, s: 1.15 }, bulwark: { b: 1.3, h: 1.08, k: 1.6, u: 1.4, s: 1.3 },
  marksman: { b: 0.82, h: 1.12, k: 0.9, u: 1.0, s: 0.95 }, breacher: { b: 1.48, h: 1.1, k: 1.85, u: 1.75, s: 1.55 },
  commander: { b: 1.04, h: 1.08, k: 1.1, u: 1.12, s: 1.1, farbe: [P, SCHWARZ, P, SCHWARZ] }, warden: { b: 1.2, h: 1.1, k: 1.35, u: 1.3, s: 1.25, farbe: [SCHWARZ, SCHWARZ, P, SCHWARZ] },
};
function soldat(art) {
  const M = MASS[art], b = new Bau(), breit = M.b, H = M.h, hz = 0.13 * breit, sz = 0.29 * breit, [FB, FA, FS, FL] = M.farbe || [P, P, art === 'engineer' ? O : P, P], platten = art !== 'marksman';
  b.gelenk('rumpf', 'wurzel', [0, 0.98 * H, 0]).gelenk('kopf', 'rumpf', [0.01, 0.6 * H, 0]);
  // belly, chest, belt
  b.t('rumpf', kiste(0.24, 0.26, 0.3 * breit, 0.07), D, [0, 0.1, 0]);
  // the chest plate and the left shoulder plate are joints of their own: they fly off when the armour breaks
  const brust = platten ? 'pl_brust' : 'rumpf'; if (platten) b.gelenk('pl_brust', 'rumpf', [0, 0, 0]);
  b.t('rumpf', kiste(0.32, 0.34 * H, 0.42 * breit, 0.08, [1, 1.02], [0.8, 0.72]), D, [0, 0.38 * H, 0]); for (const y of [0.3, 0.4, 0.5]) b.t('rumpf', kiste(0.03, 0.035, 0.24 * breit, 0.01), S, [0.155, y * H, 0]);
  b.t(brust, kiste(0.38, 0.38 * H, 0.48 * breit, 0.1, [1, 1.12], [0.78, 0.68]), FB, [0.02, 0.39 * H, 0]);
  b.t(brust, kiste(0.1, 0.17, 0.27 * breit, 0.035, [1, 1.1], [0.7, 0.7]), art === 'warden' ? P : P2, [0.185, 0.41 * H, 0]);
  b.t('rumpf', kiste(0.3, 0.1, 0.4 * breit, 0.03), S, [0, 0, 0]);
  for (const z of [-1, 0, 1]) b.t('rumpf', kiste(0.08, 0.1, 0.09, 0.02), D, [0.17, 0, z * 0.12 * breit]);
  b.t('rumpf', kiste(0.1, 0.2, 0.2 * breit, 0.03, null, [0.8, 0.6]), P2, [0.12, -0.12, 0]);
  b.t('rumpf', rohr(0.09, 0.08, 0.12), D, [0, 0.58 * H, 0]);
  if (art !== 'engineer' && art !== 'warden') { b.t('rumpf', kiste(0.18, 0.36, 0.32 * breit, 0.05), S, [-0.23, 0.36 * H, 0]); b.t('rumpf', kiste(0.06, 0.05, 0.2, 0.02), O, [-0.32, 0.46 * H, 0]); }
  b.t(brust, kiste(0.03, 0.055, 0.13, 0.01), art === 'commander' ? RANG : O, [0.222, 0.52 * H, -0.12 * breit]);   // rank mark
  // head: round helmet, dark face, one glowing visor band
  if (art === 'engineer') {
    b.t('kopf', kugel(0.15, 1.02, 1, 0.95), D, [0, 0.14, 0]);
    b.t('kopf', kugel(0.175, 1.05, 0.82, 1), O, [-0.01, 0.2, 0]); b.t('kopf', kiste(0.18, 0.03, 0.3, 0.012), O, [0.12, 0.17, 0]);   // hard hat
    for (const z of [-0.06, 0.06]) { b.t('kopf', rohr(0.055, 0.055, 0.07), S, [0.14, 0.12, z], [0, 0, Math.PI / 2]); b.l('kopf', rohr(0.04, 0.04, 0.02), ROT, [0.18, 0.12, z], [0, 0, Math.PI / 2]); }   // round goggles
    b.t('kopf', kiste(0.1, 0.09, 0.14, 0.03), S, [0.1, 0.02, 0]);
  } else if (art === 'breacher') {   // a welder's mask: one broad shield over the whole face, the slit deep inside
    b.t('kopf', kugel(0.18, 1.05, 1, 1.12), D, [-0.02, 0.14, 0]); b.t('kopf', kiste(0.14, 0.34, 0.4, 0.06, [0.8, 0.85], [1, 0.8]), P, [0.11, 0.12, 0], [0, 0, -0.1]); b.t('kopf', kiste(0.05, 0.1, 0.32, 0.02), D, [0.175, 0.17, 0], [0, 0, -0.1]);
    b.l('kopf', kiste(0.04, 0.05, 0.28, 0.015), ROT, [0.195, 0.17, 0]); b.t('kopf', kiste(0.05, 0.05, 0.3, 0.015), O, [0.16, -0.02, 0]);
  } else if (art === 'marksman') {   // small hooded head, one long lens
    b.t('kopf', kugel(0.15, 1.05, 1.12, 0.92), P, [-0.01, 0.16, 0]); b.t('kopf', kiste(0.34, 0.1, 0.13, 0.035, [1, 0.9]), D, [0.16, 0.16, 0]); b.t('kopf', kiste(0.24, 0.05, 0.15, 0.02), P2, [0.16, 0.225, 0]);
    b.l('kopf', rohr(0.05, 0.05, 0.03), ROT, [0.335, 0.16, 0], [0, 0, Math.PI / 2]); b.l('kopf', kiste(0.1, 0.03, 0.17, 0.01), ROT, [0.12, 0.12, 0]);
    b.t('kopf', kiste(0.24, 0.3, 0.32, 0.09, [0.75, 0.7], [1, 1.05]), S, [-0.1, 0.17, 0]);
  } else {
    b.t('kopf', kugel(0.17, 1.08, 1.05, 0.98), art === 'warden' ? SCHWARZ : P, [-0.01, 0.16, 0]);
    b.t('kopf', kiste(0.16, 0.13, 0.24, 0.04, [1, 1], [0.75, 0.75]), D, [0.085, 0.1, 0]);
    b.l('kopf', kiste(0.06, 0.055, 0.23, 0.02), ROT, [0.15, 0.15, 0]);
    b.t('kopf', kiste(0.11, 0.05, 0.12, 0.02), P2, [0.13, 0.04, 0]);
    b.t('kopf', kiste(0.24, 0.03, 0.05, 0.012), art === 'bulwark' ? O : art === 'commander' ? RANG : P2, [-0.02, 0.34, 0]);
    if (art === 'commander') { b.t('kopf', kiste(0.3, 0.09, 0.38, 0.035, [0.9, 0.9], [1, 1]), SCHWARZ, [-0.01, 0.31, 0]); b.t('kopf', kiste(0.16, 0.03, 0.3, 0.012), SCHWARZ, [0.17, 0.27, 0], [0, 0, -0.15]); }   // officer's cap over the helmet
    for (const z of [-1, 1]) b.t('kopf', rohr(0.05, 0.05, 0.04), S, [0, 0.14, z * 0.17], [Math.PI / 2, 0, 0]);
  }
  for (const [n, s] of [['l', -1], ['r', 1]]) {
    // arm: shoulder plate, upper arm, elbow, forearm plate, glove
    b.gelenk('arm_' + n, 'rumpf', [0, 0.48 * H, s * sz]).gelenk('unterarm_' + n, 'arm_' + n, [0, -0.29, 0]);
    b.t('arm_' + n, kugel(0.075), D); b.t('arm_' + n, kiste(0.12, 0.26, 0.12, 0.05), D, [0, -0.14, s * 0.02]);
    const k = M.k * (art === 'commander' && s < 0 ? 1.75 : 1), sch = platten && n === 'l' ? 'pl_l' : 'arm_' + n, u = M.u; if (sch === 'pl_l') b.gelenk('pl_l', 'arm_l', [0, 0, 0]);
    b.t(sch, kiste(0.23 * k, 0.17 * k, 0.17 * k, 0.06, [0.75, 0.6], [1, 1]), FS, [0, -0.01, s * 0.06], [s * 0.18, 0, 0]);
    if (art !== 'engineer') b.t(sch, kiste(0.235 * k, 0.035, 0.12, 0.012), art === 'commander' && s < 0 ? RANG : O, [0, -0.075 * k, s * 0.09], [s * 0.18, 0, 0]);
    b.t('unterarm_' + n, kugel(0.062), S); b.t('unterarm_' + n, kiste(0.13 * u, 0.23, 0.13 * u, 0.05, [0.85, 0.85], [1, 1]), FA, [0, -0.15, 0]); b.t('unterarm_' + n, kiste(0.105 * u ** 0.6, 0.11, 0.11 * u ** 0.6, 0.04), D, [0.01, -0.3, 0]);
    // leg: thigh, knee pad, shin plate, boot
    b.gelenk('bein_' + n, 'wurzel', [0, 0.95 * H, s * hz]).gelenk('schenkel_' + n, 'bein_' + n, [0, -0.44 * H, 0]);
    b.t('bein_' + n, kugel(0.1), D); b.t('bein_' + n, kiste(0.2, 0.42 * H, 0.2, 0.07, [1.05, 1.05], [0.8, 0.8]), D, [0, -0.21 * H, 0]);
    b.t('bein_' + n, kiste(0.15, 0.29, 0.2 * M.s ** 0.6, 0.05, [1.05, 1], [0.8, 0.8]), FL, [0.05, -0.18, s * 0.02]); b.t('bein_' + n, kiste(0.13, 0.13, 0.05, 0.02), S, [0, -0.12, s * 0.105]);
    b.t('schenkel_' + n, kugel(0.075), D); b.t('schenkel_' + n, kiste(0.08, 0.14, 0.14, 0.035, [0.8, 0.8], [0.9, 0.9]), P2, [0.075, 0.01, 0]);
    b.t('schenkel_' + n, kiste(0.2 * M.s, 0.35 * H, 0.19 * M.s, 0.06, [0.85, 0.85], [1.08, 1.08]), FL, [0, -0.23 * H, 0]);
    b.t('schenkel_' + n, kiste(0.31 * M.s, 0.15, 0.19 * M.s, 0.05, [0.8, 0.9]), S, [0.045, -0.455 * H, 0]); b.t('schenkel_' + n, kiste(0.32 * M.s, 0.035, 0.195 * M.s, 0.012), D, [0.045, -0.497 * H, 0]);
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
    // the shield: a white frame with an energy panel in it (its own material: shows hits and how much is left) and a slit for the visor
    b.gelenk('schild', 'rumpf', [0.52, -0.08, -0.12]).gelenk('energie', 'schild', [0, 0, 0]);
    for (const [z, w, d] of [[-0.58, 0.42, 0.13], [0.58, -0.42, 0.13]]) { b.t('schild', kiste(0.1, 1.7, 0.1, 0.035), P, [-d, 0, z], [0, w, 0]); b.t('schild', kiste(0.11, 0.3, 0.11, 0.035), O, [-d, -0.62, z], [0, w, 0]); }
    for (const y of [-0.82, 0.82]) for (const [z, w, d, l] of [[0, 0, 0, 0.46], [-0.41, 0.42, 0.055, 0.42], [0.41, -0.42, 0.055, 0.42]]) b.t('schild', kiste(0.12, 0.12, l, 0.04), P, [-d, y, z], [0, w, 0]);
    b.t('schild', kiste(0.09, 0.09, 0.96, 0.03), D, [-0.06, 0.1, 0]); b.t('schild', kiste(0.08, 0.26, 0.26, 0.04), S, [-0.02, 0.1, 0]); b.t('schild', kiste(0.05, 0.05, 0.2, 0.015), O, [0.03, 0.1, 0]);
    for (const [z, w, d, l] of [[0, 0, 0, 0.46], [-0.4, 0.42, 0.055, 0.4], [0.4, -0.42, 0.055, 0.4]]) b.l('energie', kiste(0.025, 1.56, l, 0.008), 0xffffff, [-d, 0, z], [0, w, 0]);
    b.t('schild', kiste(0.06, 0.05, 0.44, 0.015), P2, [0.01, 0.62, 0]); b.t('schild', kiste(0.06, 0.05, 0.44, 0.015), P2, [0.01, 0.48, 0]);
  } else if (art === 'marksman') {
    // a rifle as long as it is tall, a short cloak in three strips
    b.t('waffe', kiste(0.6, 0.12, 0.07, 0.025), P, [0.16, 0, 0]); b.t('waffe', kiste(0.3, 0.08, 0.085, 0.02), D, [0.1, -0.03, 0]); b.t('waffe', rohr(0.026, 0.02, 0.95), S, [0.9, 0.015, 0], [0, 0, Math.PI / 2]); b.t('waffe', kiste(0.16, 0.09, 0.09, 0.025), O, [1.36, 0.015, 0]);
    b.t('waffe', rohr(0.045, 0.045, 0.3), D, [0.16, 0.12, 0], [0, 0, Math.PI / 2]); b.l('waffe', rohr(0.036, 0.036, 0.02), ROT, [0.32, 0.12, 0], [0, 0, Math.PI / 2]); b.t('waffe', kiste(0.26, 0.1, 0.055, 0.02, null, [1, 0.8]), P2, [-0.24, -0.02, 0]); b.t('waffe', kiste(0.06, 0.16, 0.05, 0.015), D, [0.06, -0.13, 0], [0, 0, 0.2]);
    b.gelenk('umhang', 'rumpf', [-0.2, 0.56 * H, 0]); for (const [z, l, w] of [[-0.17, 0.82, -0.05], [0, 0.98, 0], [0.17, 0.74, 0.05]]) b.t('umhang', kiste(0.035, l, 0.2, 0.015, [1, 0.85], [1, 1.15]), 0x8b929c, [-0.04, -l / 2, z], [w, 0, 0]); b.t('umhang', kiste(0.16, 0.12, 0.52, 0.05), 0x8b929c, [0.04, 0, 0]);
  } else if (art === 'breacher') {
    // a shotgun like a drainpipe with cooling fins that glow when it vents; pistons at the legs
    b.t('waffe', kiste(0.46, 0.22, 0.2, 0.05), P, [0.1, 0, 0]); b.t('waffe', rohr(0.095, 0.115, 0.46), D, [0.5, 0.02, 0], [0, 0, Math.PI / 2]); b.t('waffe', rohr(0.13, 0.13, 0.1), O, [0.7, 0.02, 0], [0, 0, Math.PI / 2]); b.t('waffe', kiste(0.24, 0.13, 0.12, 0.03), S, [-0.22, -0.02, 0]); b.t('waffe', kiste(0.09, 0.2, 0.08, 0.02), D, [0.0, -0.18, 0], [0, 0, 0.2]);
    b.gelenk('rippen', 'waffe', [0.12, 0.13, 0]); for (const x of [-0.14, -0.05, 0.04, 0.13]) b.l('rippen', kiste(0.045, 0.09, 0.19, 0.015), O, [x, 0, 0]);
    for (const [n, s] of [['l', -1], ['r', 1]]) { b.t('schenkel_' + n, rohr(0.035, 0.035, 0.34, 10), O, [-0.15, -0.16, s * 0.05], [0, 0, 0.12]); b.t('bein_' + n, rohr(0.05, 0.05, 0.26, 10), S, [-0.13, -0.24, s * 0.06], [0, 0, -0.12]); }
    b.t('rumpf', kiste(0.34, 0.2, 0.6, 0.08), P, [-0.16, 0.66 * H, 0]);
  } else if (art === 'commander') {
    // pistol, a half coat, a holographic panel on the left forearm that opens when he gives an order
    b.t('waffe', kiste(0.24, 0.09, 0.06, 0.02), SCHWARZ, [0.16, 0, 0]); b.t('waffe', kiste(0.14, 0.05, 0.07, 0.015), P, [0.2, 0.04, 0]); b.t('waffe', kiste(0.06, 0.14, 0.05, 0.015), D, [0.08, -0.1, 0]); b.l('waffe', kiste(0.02, 0.03, 0.03, 0.006), ROT, [0.285, 0.01, 0]);
    b.gelenk('umhang', 'rumpf', [-0.06, 0, 0]); for (const z of [-0.2, 0.2]) b.t('umhang', kiste(0.26, 0.62, 0.05, 0.02, [1, 1], [1.25, 1]), SCHWARZ, [-0.06, -0.3, z], [z * 0.6, 0, 0]); b.t('umhang', kiste(0.05, 0.62, 0.36, 0.02, [1, 1], [1, 1.2]), SCHWARZ, [-0.18, -0.3, 0], [0, 0, -0.1]);
    b.gelenk('holo', 'unterarm_l', [0.1, -0.14, 0]); b.l('holo', kiste(0.012, 0.24, 0.32, 0.005), 0xff7a5a, [0.12, 0, 0]); b.t('unterarm_l', kiste(0.1, 0.16, 0.2, 0.03), RANG, [0.03, -0.14, 0]);
  } else if (art === 'warden') {
    // the suppressor on its back: a ring with a cold core, two horns that carry the field. This is the weak spot
    b.t('waffe', kiste(0.4, 0.13, 0.09, 0.025), P, [0.14, 0, 0]); b.t('waffe', rohr(0.045, 0.06, 0.24), D, [0.44, 0.01, 0], [0, 0, Math.PI / 2]); b.t('waffe', kiste(0.07, 0.17, 0.05, 0.015), D, [0.08, -0.13, 0], [0, 0, 0.2]); b.l('waffe', rohr(0.03, 0.03, 0.02), ROT, [0.57, 0.01, 0], [0, 0, Math.PI / 2]);
    b.t('rumpf', kiste(0.22, 0.56, 0.5, 0.07), SCHWARZ, [-0.26, 0.4, 0]); b.t('rumpf', new THREE.TorusGeometry(0.2, 0.055, 10, 24), P, [-0.38, 0.44, 0], [0, Math.PI / 2, 0]);
    b.gelenk('generator', 'rumpf', [-0.4, 0.44, 0]); b.l('generator', kugel(0.15, 0.7, 1, 1), KALT, [0, 0, 0]);
    for (const z of [-1, 1]) { b.t('rumpf', kiste(0.07, 0.62, 0.08, 0.025, [0.6, 0.6]), P, [-0.36, 0.86, z * 0.3], [z * 0.28, 0, 0.2]); b.l('generator', kugel(0.045), KALT, [-0.02, 0.76, z * 0.39]); }
  } else {
    // engineer: tool pack with a folded crane arm, a repair lance in the hand, no gun
    b.t('rumpf', kiste(0.26, 0.5, 0.42, 0.06), S, [-0.29, 0.38, 0]); b.t('rumpf', kiste(0.28, 0.12, 0.44, 0.03), O, [-0.29, 0.52, 0]);
    for (const z of [-0.12, 0.12]) b.t('rumpf', rohr(0.06, 0.06, 0.42), P2, [-0.44, 0.36, z]);
    b.t('rumpf', kiste(0.06, 0.4, 0.06, 0.02), D, [-0.32, 0.82, 0.14], [0, 0, -0.35]); b.t('rumpf', kiste(0.36, 0.05, 0.05, 0.02), D, [-0.08, 0.98, 0.14], [0, 0, 0.12]); b.l('rumpf', kugel(0.035), ROT, [0.12, 1.0, 0.14]);
    b.t('rumpf', kiste(0.07, 0.3, 0.07, 0.025), D, [-0.36, 0.66, -0.3], [-0.5, 0, 0.3]); b.t('rumpf', kiste(0.3, 0.06, 0.06, 0.02), P, [-0.18, 0.76, -0.4], [0, 0.2, -0.25]); for (const s of [-1, 1]) b.t('rumpf', kiste(0.12, 0.03, 0.04, 0.012), O, [0.01, 0.71 + s * 0.035, -0.42], [0, 0.2, -0.25 + s * 0.25]);   // second arm with a claw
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

// --- Crawler and Shard: a knot of a body, the legs float around it without touching
function krabbler(gross) {
  const b = new Bau(), n = gross ? 6 : 3; b.gelenk('rumpf', 'wurzel', [0, gross ? 0.36 : 0.4, 0]);
  if (gross) { b.t('rumpf', kugel(0.24, 1.35, 0.75, 1), V2); b.t('rumpf', kiste(0.34, 0.12, 0.34, 0.05, [0.6, 0.6]), V, [-0.1, 0.16, 0], [0, 0, 0.2]); b.t('rumpf', kiste(0.2, 0.09, 0.2, 0.03, [0.5, 0.6]), V, [0.18, 0.15, 0], [0, 0, -0.3]); b.l('rumpf', kiste(0.03, 0.05, 0.26, 0.012), VL, [0.31, 0.02, 0]); b.l('rumpf', kiste(0.36, 0.025, 0.03, 0.01), VL, [-0.05, 0.225, 0.05], [0, 0.3, 0.1]); }
  else { b.t('rumpf', kiste(0.22, 0.42, 0.2, 0.05, [0.35, 0.4], [0.6, 0.6]), V, [0, 0.02, 0], [0, 0, 0.15]); b.l('rumpf', kugel(0.09), VL, [0.07, 0, 0]); }
  for (let i = 0; i < n; i++) {
    const s = gross ? (i % 2 ? 1 : -1) : 0, w = gross ? s * (Math.PI / 2 - (Math.floor(i / 2) - 1) * 0.75) : i * 2.094 + 0.5, c = Math.cos(w), q = Math.sin(w), l = gross ? 1 : 0.62;
    b.gelenk('g' + i, 'rumpf', [c * 0.34 * l, 0.02, q * 0.34 * l]);
    b.t('g' + i, kiste(0.34 * l, 0.09, 0.1, 0.03, [0.9, 0.7]), V, [c * 0.17 * l, 0.12 * l, q * 0.17 * l], [0, -w, 0.55]); b.t('g' + i, kiste(0.09, 0.46 * l, 0.07, 0.02, [1, 1], [0.15, 0.3]), V2, [c * 0.4 * l, -0.1, q * 0.4 * l], [0, -w, 0.25]); b.l('g' + i, kugel(0.03), VL, [c * 0.32 * l, 0.17 * l, q * 0.32 * l]);
  }
  return b.fertig();
}
// --- Splinter: swollen, too heavy for its legs, three glowing cores sit in it like eggs
function splinter() {
  const b = new Bau(); b.gelenk('rumpf', 'wurzel', [0, 0.72, 0]);
  b.t('rumpf', kugel(0.6, 0.95, 0.95, 1.1), V2, [0, 0.35, 0]); b.t('rumpf', kugel(0.36, 1, 0.9, 1), V2, [0.05, 0.86, 0]);
  for (const [x, y, z, s, w] of [[-0.5, 0.8, 0.3, 0.42, 0.5], [-0.62, 0.35, -0.3, 0.46, 1.3], [0.42, -0.08, 0.3, 0.36, 2.2], [0.3, -0.1, -0.4, 0.36, 0.2], [-0.12, 1.24, 0.14, 0.34, 0.9], [-0.5, 0.0, 0.42, 0.4, 1.9], [0.1, 0.72, 0.56, 0.32, 0.4], [0.05, 0.7, -0.58, 0.36, 2.6], [-0.05, 1.12, -0.26, 0.28, 1.6], [0.62, 0.32, 0, 0.26, 0.1]]) b.t('rumpf', kiste(s, s * 0.8, s * 0.45, 0.05, [0.6, 0.8]), V, [x, y, z], [w, w * 1.3, 0.4]);
  for (const [i, x, y, z, r] of [[0, 0.3, 0.9, 0.05, 0.12], [1, 0.46, 0.22, -0.38, 0.15], [2, 0.44, 0.42, 0.34, 0.24]]) { b.t('rumpf', new THREE.TorusGeometry(r * 1.08, 0.05, 8, 18), V, [x, y, z], [0, Math.PI / 2 - Math.sign(z) * 0.5, 0]); b.gelenk('zelle' + i, 'rumpf', [x, y, z]); b.l('zelle' + i, kugel(r), VL); }
  for (const [n, s] of [['l', -1], ['r', 1]]) {
    b.gelenk('arm_' + n, 'rumpf', [0.05, 0.6, s * 0.66]); b.t('arm_' + n, kugel(0.19), V); b.t('arm_' + n, kiste(0.18, 0.5, 0.18, 0.06, [1, 1], [0.7, 0.7]), V2, [0.02, -0.3, 0]); b.t('arm_' + n, kiste(0.36, 0.42, 0.34, 0.12, [0.7, 0.7]), V, [0.08, -0.72, 0]);
    b.gelenk('bein_' + n, 'wurzel', [0, 0.62, s * 0.26]); b.t('bein_' + n, kiste(0.26, 0.44, 0.26, 0.09, [1, 1], [0.7, 0.7]), V2, [0, -0.2, 0]); b.t('bein_' + n, kiste(0.4, 0.22, 0.32, 0.08, [0.7, 0.8]), V, [0.05, -0.5, 0]);
  }
  return b.fertig();
}
// --- Screamer: a horn for a head, unfinished masks one inside the other, rags of itself trailing below
function screamer() {
  const b = new Bau(); b.gelenk('rumpf', 'wurzel', [0, 0.85, 0]).gelenk('trichter', 'rumpf', [0.05, 0.4, 0]);
  b.t('rumpf', kiste(0.26, 0.6, 0.34, 0.1, [1, 1.1], [0.35, 0.35]), V2, [-0.05, 0, 0]); b.t('rumpf', kiste(0.3, 0.2, 0.56, 0.07, [0.6, 0.8]), V, [-0.06, 0.26, 0]);
  const horn = new THREE.CylinderGeometry(0.46, 0.12, 0.6, 20, 1, true), innen = horn.clone(); innen.scale(0.97, 1, 0.97); innen.index.array.reverse(); for (let i = 0; i < innen.attributes.normal.array.length; i++) innen.attributes.normal.array[i] *= -1;
  b.t('trichter', horn, V, [0.2, 0.04, 0], [0, 0, -Math.PI / 2]); b.t('trichter', innen, V2, [0.2, 0.04, 0], [0, 0, -Math.PI / 2]); b.t('trichter', new THREE.TorusGeometry(0.46, 0.045, 8, 24), V, [0.5, 0.04, 0], [0, Math.PI / 2, 0]);
  for (const [i, x, r] of [[0, 0.42, 0.33], [1, 0.3, 0.22], [2, 0.18, 0.13]]) { b.gelenk('maske' + i, 'trichter', [x, 0.04, 0]); b.l('maske' + i, new THREE.TorusGeometry(r, 0.018, 6, 20, 4.6), VL, [0, 0, 0], [0, Math.PI / 2, 0]); for (const z of [-1, 1]) b.t('maske' + i, kiste(0.03, r * 0.4, r * 0.32, 0.01), P2, [0, r * 0.35, z * r * 0.5], [z * 0.3, 0, 0]); }
  for (const [n, s] of [['l', -1], ['r', 1]]) { b.gelenk('arm_' + n, 'rumpf', [0, 0.26, s * 0.34]); b.t('arm_' + n, kiste(0.09, 0.55, 0.08, 0.03, [1, 1], [0.6, 0.6]), V2, [0, -0.28, 0]); b.t('arm_' + n, kiste(0.12, 0.3, 0.05, 0.02, [1, 1], [0.2, 0.5]), V, [0.02, -0.68, 0]); }
  b.gelenk('fetzen', 'rumpf', [-0.05, -0.3, 0]); for (const [x, z, l, w] of [[0, -0.12, 0.7, -0.1], [0.05, 0.02, 0.85, 0], [-0.08, 0.14, 0.6, 0.12]]) b.t('fetzen', kiste(0.05, l, 0.13, 0.02, [1, 1], [0.4, 0.2]), V, [x, -l / 2, z], [w, 0, 0]);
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

const BAU = { crawler: () => krabbler(true), splitter: () => krabbler(false), splinter, screamer, hound: hund, turm, drifter, goliath };
for (const a of Object.keys(MASS)) BAU[a] = () => soldat(a);
const FERTIG = {};
// the Bulwark's energy panel: hexagons, a wave from the last hit, flickers and thins out as the shield wears down
const ENERGIE = () => new THREE.ShaderMaterial({
  uniforms: { uZeit: { value: 0 }, uSchlag: { value: 9 }, uRest: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
  vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
  fragmentShader: `uniform float uZeit, uSchlag, uRest; varying vec3 vP;
void main() {
  if ( vP.y > 0.5 && vP.y < 0.6 && abs( vP.z ) < 0.2 ) discard;   // the slit for its visor
  vec2 p = vP.zy * 7.0, r = vec2( 1.0, 1.732 ), h = r * 0.5, a = mod( p, r ) - h, b = mod( p - h, r ) - h, g = dot( a, a ) < dot( b, b ) ? a : b;
  vec2 q = abs( g ); float d = 0.5 - max( dot( q, r * 0.5 ), q.x ), linie = smoothstep( 0.09, 0.03, d );
  float welle = smoothstep( 0.22, 0.0, abs( length( vP.zy - vec2( 0.0, 0.3 ) ) - uSchlag * 3.2 ) ) * smoothstep( 0.45, 0.0, uSchlag );
  float weg = step( 1.0 - uRest * 1.15, fract( sin( dot( floor( ( p - g ) * 2.0 + 0.5 ), vec2( 12.9, 78.2 ) ) ) * 43758.5 ) );   // panes go out one by one
  float al = ( 0.2 + 0.5 * linie + 0.7 * welle ) * ( 0.25 + 0.75 * weg ) * ( 0.92 + 0.08 * sin( uZeit * 7.0 + vP.y * 5.0 ) );
  gl_FragColor = vec4( mix( vec3( 0.36, 0.68, 1.0 ), vec3( 1.1, 1.25, 1.4 ), clamp( linie * 0.5 + welle, 0.0, 1.0 ) ), clamp( al, 0.0, 0.9 ) );
}` });

// One figure = one skinned mesh for the plates and one for the lamps: every joint is a bone, so 14 joints cost 2 draw calls, not 28
// (and one in the shadow pass). A joint with visible = false collapses to a point. Only parts with a material of their own stay separate.
const _m0 = new THREE.Matrix4(), NULL16 = new Float32Array(16);
function haut(F, licht) {
  const L = [], namen = Object.keys(F);
  namen.forEach((n, i) => {
    const g = licht ? (EIGEN(n) ? null : F[n].licht) : F[n].netz; if (!g) return;
    const q = g.clone(), z = q.attributes.position.count, si = new Uint16Array(z * 4), sw = new Float32Array(z * 4);
    for (let v = 0; v < z; v++) { si[v * 4] = i; si[v * 4 + 1] = namen.length; sw[v * 4] = 1; }   // the second bone has no weight: it only carries the damage
    q.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); q.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); L.push(q);
  });
  if (!L.length) return null;
  return mergeGeometries(L);
}
const GANG = { hound: 1.9, crawler: 4.5, splinter: 2, drifter: 2 };
const EIGEN = (n) => n === 'energie' || n === 'rippen' || n.startsWith('kern_');
const HAUT = {}, FREI = {};
const bauteile = (art, f) => { const K = art + f; if (!FERTIG[K]) { if (hatFigur(art)) FERTIG[K] = figurTeile(art, f); else { FEIN = f; FERTIG[K] = BAU[art](); FEIN = 0; } } return FERTIG[K]; };
export const hautVon = (art, f) => { const K = art + f; if (!HAUT[K]) { const F = bauteile(art, f); HAUT[K] = { netz: haut(F, false), licht: haut(F, true) }; } return HAUT[K]; };
// a walk cycle as bone matrices, for the background army (armeebild.js): bilder × joints × 16 numbers
export function gangBilder(art, bilder) {
  const o = baueFigur(art), K = o.userData.knochen.bones, D = new Float32Array(bilder * K.length * 16), a = GANG[art] || 2.4;
  const g = { nr: 0, art, a: { h: 2 }, az: 'marsch', at: 0, atVoll: 1, gang: 0, tempo: 3, leben: 1, sieht: false, kerne: null };
  for (let f = 0; f < bilder; f++) { g.gang = f / bilder * 6.2832 / a; for (let i = 0; i < 3; i++) o.userData.pose(g, { feuer: 0 }, 1); o.updateMatrixWorld(true); K.forEach((b, i) => b.matrixWorld.toArray(D, (f * K.length + i) * 16)); }
  o.userData.knochen.dispose(); return { daten: D, knochen: K.length, weg: 6.2832 / a };   // weg: metres per cycle
}
// Schaden am Körper: ab 70 %, 40 % und 20 % Leben je eine Stufe. Nur Bild: Werte, Verhalten und Trefferzonen bleiben
export const schadenStufe = (g) => { const f = g.max > 0 ? g.leben / g.max : 1; return f > 0.7 ? 0 : f > 0.4 ? 1 : f > 0.2 ? 2 : 3; };
const HOLLOW = new Set(['drifter', 'crawler', 'splitter', 'splinter', 'screamer']);
const FAELLT = { schulter_r: 3, schwanz: 3, panzer: 3, deckel_l: 2, deckel_r: 3, fluegel1: 2, fluegel2: 3, greif_r: 2, umhang: 3, extra0: 2, extra1: 2, extra2: 2 };   // Zierteil fällt ab dieser Stufe ab
const SCHIEF = { schulter_r: [0.55, 0, -0.35], pl_brust: [0.16, 0, -0.1], pl_l: [-0.5, 0, 0.25], panzer: [0.2, 0.12, 0.06], deckel_r: [-0.5, 0, 0.2], fluegel2: [0.5, 0, 0], scherben: [0.3, 0, 0.4], umhang: [0.12, 0, 0] };   // ab Stufe 2 verrutscht
const sichtbar = (b, o) => { for (let j = b; j && j !== o; j = j.parent) if (!j.visible) return false; return true; };
// fallen figures are put away and used again: nothing to build, nothing for the garbage collector
export function aegisFigur(art) { const L = FREI[art]; if (!L || !L.length) return baueFigur(art); const o = L.pop(); o.userData.zurueck(); return o; }
export function figurFrei(o) { const a = o.userData.vorrat; if (!a || o.userData.kernMat) return; const L = FREI[a] || (FREI[a] = []); if (L.length < 24 && !L.includes(o)) L.push(o); else if (!L.includes(o)) o.userData.knochen.dispose(); }
// opt.einzeln: joints as single meshes (for tools that take a figure apart)
function baueFigur(art) {
  const F = bauteile(art, 0), o = new THREE.Group(), T = o.teil = {}, knochen = [];
  for (const [n, q] of Object.entries(F)) {
    const j = n === 'wurzel' ? o : new THREE.Group();
    if (j !== o) { j.position.set(...q.p); j.name = n; T[n] = j; (q.eltern === 'wurzel' ? o : T[q.eltern]).add(j); }
    knochen.push(j); j.userData.stuecke = () => [q.netz && new THREE.Mesh(q.netz, PLATTE), q.licht && n !== 'energie' && new THREE.Mesh(q.licht, LEUCHT)].filter(Boolean);   // for the wreck (physikbild.js)
    if (q.licht && EIGEN(n)) { const m = n === 'energie' ? new THREE.Mesh(q.licht, o.userData.energie = ENERGIE()) : new THREE.Mesh(q.licht, n === 'rippen' ? (o.userData.rippen = LEUCHT.clone()) : n.startsWith('kern_') ? (o.userData.kernMat || (o.userData.kernMat = new THREE.MeshBasicMaterial({ color: 0xff7a1f }))) : LEUCHT); if (n === 'energie') m.userData.fest = true; j.add(m); }
  }
  const H = hautVon(art, 0), sk = o.userData.knochen = new THREE.Skeleton([...knochen, new THREE.Group()], [...knochen, 0].map(() => _m0));   // letzter „Knochen“: der Schaden dieser Figur, für plattenShader
  sk.update = function () { const M = this.boneMatrices; knochen.forEach((b, i) => { if (sichtbar(b, o)) b.matrixWorld.toArray(M, i * 16); else M.set(NULL16, i * 16); }); M[knochen.length * 16] = o.userData.schaden || 0; if (this.boneTexture) this.boneTexture.needsUpdate = true; };
  const gr = art === 'goliath' ? 5 : 1.9;
  for (const [g, mat] of [[H.netz, PLATTE], [H.licht, LEUCHT]]) if (g) { const m = new THREE.SkinnedMesh(g, mat); m.bind(sk, _m0); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, gr / 2, 0), gr); m.castShadow = m.receiveShadow = mat === PLATTE; if (mat === PLATTE) o.userData.haut = m; else o.userData.lampen = m; o.add(m); }
  o.userData.fein = 0;
  o.userData.stufe = (f) => { if (f === o.userData.fein) return; o.userData.fein = f; const N = hautVon(art, f); o.userData.haut.geometry = N.netz; if (o.userData.lampen) o.userData.lampen.geometry = N.licht; };
  o.traverse((x) => { if (x.isMesh) x.userData.mat = x.material; });
  const anfang = knochen.map((j) => j.position.clone());
  o.userData.vorrat = art;
  o.userData.zurueck = () => { zus.length = 0; o.userData.ist = {}; o.userData.st = 0; o.userData.schaden = o.userData.stufeS = 0; if (o.userData.lampen) o.userData.lampen.visible = true; knochen.forEach((j, i) => { if (j !== o) j.position.copy(anfang[i]); j.rotation.set(0, 0, 0); j.scale.set(1, 1, 1); j.visible = true; }); o.traverse((x) => { if (x.isMesh && x.userData.mat) x.material = x.userData.mat; }); };
  o.userData.eigen = true; o.userData.ist = {};
  // flinches and stumbles lie on top of the pose: taken off again before the next one is worked out
  const zus = []; const dazu = (n, x, y, z) => { const j = T[n]; if (!j) return; j.rotation.x += x; j.rotation.y += y; j.rotation.z += z; zus.push([j, x, y, z]); };
  o.userData.pose = (g, b, dt) => {
    for (const [j, x, y, z] of zus) { j.rotation.x -= x; j.rotation.y -= y; j.rotation.z -= z; } zus.length = 0;
    POSE[art](o, T, g, dt, Math.min(1, 12 * dt), b); if (T.staub0) aufwaerts(o, T, g, dt);
    if (T.extra0) for (let i = 0; i < 3; i++) { const n = g.nr || 0; T['var' + i + '_brust'].visible = T['var' + i + '_l'].visible = n % 3 === i; T['extra' + i].visible = (n * 5 + 1) % 4 === i || (n % 5 === 0 && i === 2); }   // number, aerial, lamp, bag
    if (T.pl_l) { const da = !(g.a.ruestung && !(g.ruestung > 0) && g.nackt); T.pl_brust.visible = da; T.pl_l.visible = da; }
    { // Schaden: Risse wachsen weich, Zierteile rutschen und fallen, zuletzt flackert das Visier und er schleppt ein Bein nach
      const st = o.userData.stufeS = schadenStufe(g), U = o.userData, h = HOLLOW.has(art) ? 5 : 0, alt = Math.max(0, (U.schaden || 0) - h), s = alt + (st - alt) * Math.min(1, dt * 8); U.schaden = s > 0.02 ? s + h : 0;
      for (const n in FAELLT) if (T[n]) { if (st >= FAELLT[n]) T[n].visible = false; else if (!n.startsWith('extra')) T[n].visible = true; }
      if (st > 1) for (const n in SCHIEF) if (T[n]) dazu(n, ...SCHIEF[n]);
      if (U.lampen && !g.boss) { const z = performance.now() / 1000 + (g.nr || 0) * 1.7; U.lampen.visible = !(st > 2 && !h && Math.sin(z * 2.3) > 0.2 && Math.sin(z * 37) + Math.sin(z * 23) > 0.5); }
      if (st > 2 && !g.boss && T.bein_l) { const b = Math.min(1, g.tempo / 2), p = Math.max(0, Math.sin((g.gang || 0) * 2.4)); dazu('rumpf', 0.09 + 0.16 * p * b, 0, -0.1); dazu('kopf', 0.12, 0, -0.08); dazu('schenkel_l', 0, 0, 0.25 * b); o.position.y -= 0.07 * p * b; }
    }
    if (g.az === 'wankt') { const q = Math.min(1, g.at * 3), z = performance.now() / 95; dazu('rumpf', Math.sin(z) * 0.28 * q, 0, 0.18 * q); dazu('arm_l', -0.9 * q, 0, Math.cos(z) * 0.6 * q); dazu('arm_r', 0.7 * q, 0, -Math.cos(z) * 0.5 * q); dazu('bein_l', 0, 0, Math.sin(z) * 0.35 * q); o.position.y -= 0.06 * q; }
    if (g.staunt > 0) { const q = Math.min(1, g.staunt * 4); dazu('rumpf', 0, 0, 0.28 * q); dazu('kopf', 0, 0, 0.12 * q); dazu('arm_l', -0.9 * q, 0, 0.9 * q); dazu('arm_r', 0.7 * q, 0, 0.5 * q); }   // recoils, arms fly up
    if (g.furcht > 0) { const z = performance.now() / 1000; if (g.duckt) { dazu('kopf', 0, Math.sin(z * 7) * 0.4, -0.35); dazu('rumpf', Math.sin(z * 38) * 0.02, 0, -0.12); } else { dazu('rumpf', 0, 0, -0.3); dazu('arm_l', Math.sin(z * 16) * 0.3 - 0.4, 0, 1.3); dazu('kopf', 0, Math.sin(z * 9) * 0.5, 0.1); } }   // runs with an arm over its head; in cover it trembles and looks around
    if (g.zuck) { const q = g.zuck, f = q.f * Math.max(0, q.t / 0.22); if (q.teil === 'arm_l' || q.teil === 'arm_r') { dazu(q.teil, 0, 0, -1.1 * f); dazu('rumpf', 0, (q.teil === 'arm_r' ? -0.5 : 0.5) * f, 0.1 * f); } else if (q.teil === 'kopf') { dazu('kopf', 0, 0, 0.7 * f); dazu('rumpf', 0, 0, 0.2 * f); } else if (q.teil === 'bein') { dazu('bein_l', 0, 0, -0.5 * f); dazu('rumpf', 0, 0, -0.25 * f); } else dazu('rumpf', 0, q.s * 0.2 * f, 0.35 * f); }
  };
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

// soldier with a long gun: shared by Marksman and Warden
function gewehr(o, T, g, k, b, hoch) {
  const duck = gleit(o, 'duck', g.duckt ? 1 : 0, k), zielt = g.az === 'zielen' || g.az === 'salve', w = zielt ? nick(g) : 0;
  o.position.y += gehen(o, T, g, k, 2.4, duck) - duck * 0.42;
  dreh(o, T, 'rumpf', 0, zielt ? 0 : 0.15, (zielt ? w : -0.06) - duck * 0.1 + (b.feuer > 0 ? 0.08 : 0), k); dreh(o, T, 'kopf', 0, 0, 0, k);
  T.waffe.position.y += ((zielt ? hoch : 0.24) - T.waffe.position.y) * k; dreh(o, T, 'waffe', 0, zielt ? 0 : 0.35, zielt ? 0 : -0.35, k);
  dreh(o, T, 'arm_r', 0, 0, zielt ? 0.75 : 0.25, k); dreh(o, T, 'unterarm_r', 0.35, 0, zielt ? 1.2 : 1.05, k); dreh(o, T, 'arm_l', -0.5, 0, zielt ? 1.25 : 0.7, k); dreh(o, T, 'unterarm_l', -0.45, 0, zielt ? 0.3 : 0.6, k);
}
function glieder(o, T, g, k, n) {
  const duck = gleit(o, 'duck', g.az === 'ducken' ? 1 : 0, k), luft = g.az === 'sprung', z = performance.now() / 1000 + g.nr, ph = g.gang * 4.5, st = Math.min(1, Math.max(g.tempo / 3, g.az === 'klettern' || g.az === 'anDecke' ? 1 : 0)), quer = gleit(o, 'quer', g.az === 'klettern' ? g.quer || 0 : 0, k);
  T.rumpf.position.y += ((n > 3 ? (T.kern ? 0.26 : 0.36) : 0.4) - duck * 0.16 + Math.sin(z * 3) * 0.02 - T.rumpf.position.y) * k; dreh(o, T, 'rumpf', 0, luft && n === 3 ? T.rumpf.rotation.y + 1.2 : quer * Math.PI / 2, luft ? 0.3 : -duck * 0.15, k);
  for (let i = 0; i < n; i++) { const p = ph + (i % 2 ? Math.PI : 0) + i * 0.6; dreh(o, T, 'g' + i, 0, Math.sin(p) * 0.4 * st, luft ? -0.8 : duck * 0.45 + Math.max(0, Math.cos(p)) * 0.4 * st, k); T['g' + i].position.y = (T.kern ? 0 : n === 3 && hatFigur('splitter') ? -0.04 : 0.02) + Math.sin(z * 2.3 + i * 1.7) * 0.03; }
  if (T.kern) {   // the modelled Crawler: heart on its back, claws, a mouth that gapes before the leap
    const auf = luft ? 1 : duck; T.kern.scale.setScalar(1 + Math.max(0, Math.sin(z * 6)) ** 4 * 0.3 + auf * 0.3); dreh(o, T, 'maul_o', 0, 0, auf * 0.6 + Math.sin(z * 4) * 0.05, k); dreh(o, T, 'maul_u', 0, 0, -auf * 0.7, k);
    if (T.mandibel_l) { const m = 0.22 + Math.max(0, Math.sin(z * 7)) * 0.22 + auf * 0.75; T.mandibel_l.rotation.y = m; T.mandibel_r.rotation.y = -m * 0.9; T.mandibel_l.rotation.x = Math.sin(z * 11) * 0.12 * (1 - auf); }
    for (const [q, s] of [['kralle_l', -1], ['kralle_r', 1]]) dreh(o, T, q, 0, -s * auf * 0.35, luft ? 0.75 : duck * 0.9 + Math.max(0, Math.sin(ph + s)) * 0.45 * st, k);
  }
  // on a wall: feet to the wall, head up
  const w = g.wand && g.az !== 'zurWand' ? 1 : 0; o.rotation.z = gleit(o, 'wand', w, Math.min(1, k * 1.5)) * Math.PI / 2; if (w) { o.position.x -= g.wand.nx * g.a.r; o.position.z -= g.wand.nz * g.a.r; }
  const d = gleit(o, 'decke', g.decke ? 1 : 0, Math.min(1, k * 1.5)); if (d > 0.01) { o.rotation.z += d * Math.PI; o.position.y += d * g.a.h; }   // on a ceiling: upside down
}

// --- two-bone reach: the hand really holds what it should. ziel and pol (where the elbow points) in the frame of the torso
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _eins = new THREE.Quaternion();
function greif(T, n, ziel, pol, l2 = 0.32) {
  const A = T['arm_' + n], U = T['unterarm_' + n], l1 = -U.position.y; _a.copy(ziel).sub(A.position); let l = _a.length(); const max = (l1 + l2) * 0.995; _a.divideScalar(l || 1); l = Math.min(max, Math.max(Math.abs(l1 - l2) + 0.02, l));
  const ca = (l1 * l1 + l * l - l2 * l2) / (2 * l1 * l), sa = Math.sqrt(Math.max(0, 1 - ca * ca)); _b.copy(pol).addScaledVector(_a, -pol.dot(_a)).normalize();   // the elbow leaves the line towards the pole
  _d.copy(_a).multiplyScalar(ca).addScaledVector(_b, sa);   // along the upper arm
  _e.copy(_a).multiplyScalar(l).addScaledVector(_d, -l1); _e.addScaledVector(_d, -_e.dot(_d)).normalize();   // the forearm bends this way: local +x
  _d.negate(); _b.crossVectors(_e, _d); A.quaternion.setFromRotationMatrix(_m.makeBasis(_e, _d, _b));
  const w = Math.PI - Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - l * l) / (2 * l1 * l2)))); U.rotation.set(0, 0, w);
}
// the modelled soldiers: shoulder plates only follow the arm a little, hands on the weapon at grip and fore-end
const _z = new THREE.Vector3(), _p = new THREE.Vector3(), POL = { r: new THREE.Vector3(-0.35, -1, 0.75), l: new THREE.Vector3(0.1, -1, -0.45) };
function haende(o, T, griff, vorn, polR = POL.r, polL = POL.l) {
  T.waffe.updateMatrix(); greif(T, 'r', _z.fromArray(griff).applyMatrix4(T.waffe.matrix), polR); if (vorn) greif(T, 'l', _z.fromArray(vorn).applyMatrix4(T.waffe.matrix), polL);
  for (const [n, s] of [['r', 1], ['l', -1]]) { const P = T[n === 'l' ? 'pl_l' : 'schulter_r']; if (!P) continue; _p.set(0, -1, 0).applyQuaternion(T['arm_' + n].quaternion); P.rotation.set(s * -0.35 * Math.max(0, _p.z * s), 0, 0.32 * Math.max(0, _p.x)); }
}
const lage = (T, k, p, r) => { const W = T.waffe; W.position.x += (p[0] - W.position.x) * k; W.position.y += (p[1] - W.position.y) * k; W.position.z += (p[2] - W.position.z) * k; W.rotation.x += (r[0] - W.rotation.x) * k; W.rotation.y += (r[1] - W.rotation.y) * k; W.rotation.z += (r[2] - W.rotation.z) * k; };
// a trained stance: left leg forward, right leg back, knees soft; fades out while walking
const STAND = [['bein_l', 0.34, -0.06], ['schenkel_l', -0.42, 0], ['bein_r', -0.16, 0.1], ['schenkel_r', -0.3, 0]];
const standAb = (o, T) => { const s = o.userData.st || 0; if (s) for (const [n, z, x] of STAND) { T[n].rotation.z -= z * s; T[n].rotation.x -= x * s; } o.userData.st = 0; };
function stand(o, T, g, k, tief = 1) {
  const s = gleit(o, 'stand', (1 - Math.min(1, g.tempo / 1.2)) * tief * (g.duckt ? 0 : 1), k);
  for (const [n, z, x] of STAND) { T[n].rotation.z += z * s; T[n].rotation.x += x * s; } o.userData.st = s; o.position.y -= s * 0.035;
  for (const n of ['l', 'r']) T['fuss_' + n].rotation.z = Math.max(-0.5, Math.min(0.9, -(T['bein_' + n].rotation.z + T['schenkel_' + n].rotation.z) * 0.92));   // the soles stay on the ground
  return s;
}

// a leg that finds its foothold: paw (x, y) as seen from the hip; the bend stays on the side it was modelled
const BEINE = { vl: [[-0.13, -0.225], [0.085, -0.345]], hl: [[0.095, -0.215], [-0.15, -0.37]] }; BEINE.vr = BEINE.vl; BEINE.hr = BEINE.hl;
function lauf(T, n, x, y) {
  const [u, f] = BEINE[n], a = Math.hypot(...u), b = Math.hypot(...f), l = Math.min((a + b) * 0.998, Math.max(Math.abs(a - b) + 0.03, Math.hypot(x, y))), w = Math.atan2(y, x), s = Math.sign(u[0] * f[1] - u[1] * f[0]);
  const wu = w - s * Math.acos(Math.max(-1, Math.min(1, (a * a + l * l - b * b) / (2 * a * l)))), wf = Math.atan2(y - Math.sin(wu) * a, x - Math.cos(wu) * a), r = wu - Math.atan2(u[1], u[0]), nor = (q) => Math.atan2(Math.sin(q), Math.cos(q));
  T['bein_' + n].rotation.z = nor(r); T['fuss_' + n].rotation.z = nor(wf - Math.atan2(f[1], f[0]) - r);
}
// Goliath's three states: intact; shoulder plate and the shield's outer side gone; reactor bare, eye half blind, pistons red hot
function schaeden(T, B) {
  const p = B ? B.phase : 1, z = performance.now() / 1000, zu = B ? B.teile.schild : 1;
  T.sch_r.visible = T.flanke.visible = p < 2; T.riss_rumpf.visible = p > 1; T.schild_a.visible = p < 2 && zu > 300;
  T.pl_brust.visible = p < 3; T.glut_rumpf.visible = p > 2; T.kopf_licht.visible = p < 3 || Math.sin(z * 13) + Math.sin(z * 31) > 0.9;
  for (const n of ['glut_bl', 'glut_br', 'glut_kl', 'glut_kr']) if (T[n]) T[n].visible = p > 2;
}
// Hollow: splinters climb against gravity; what floats beside the body follows its turns a moment late
function aufwaerts(o, T, g, dt) {
  const z = performance.now() / 1000, u = o.userData, dreh = o.rotation.y - (u.altGier ?? o.rotation.y); FIGUR_ZEIT.value = z % 1000; u.altGier = o.rotation.y;
  u.nach = Math.max(-1.2, Math.min(1.2, (u.nach || 0) - Math.atan2(Math.sin(dreh), Math.cos(dreh)))) * Math.exp(-3.2 * dt);
  for (let i = 0; i < 3; i++) { const t = (z * 0.22 + i / 3 + g.nr * 0.17) % 1, j = T['staub' + i]; j.position.y = 0.1 + t * (g.a.h || 1.5); j.rotation.y = z * 0.4 + i * 2 + u.nach; j.scale.setScalar(Math.sin(Math.PI * t)); }
  for (const n of NACHZUG) if (T[n]) { const j = T[n]; j.rotation.y += u.nach - (j.userData.nach || 0); j.userData.nach = u.nach; }
}
const NACHZUG = ['scherben', 'bahn0', 'bahn1', 'fetzen', 'wange', 'kinn'];
// Splinter: floats, two rings of fragments at their own pace; opens like a blossom for the blow; with every core a third of the shell is gone
const DRITTEL = [[0.35, 0.8, 0], [0.45, -0.25, -0.8], [0.4, -0.1, 0.9]];
function kristall(o, T, g, dt, k) {
  const z = performance.now() / 1000 + g.nr, st = Math.min(1, g.tempo / 1.5), f = fort(g), hieb = g.az === 'hieb', erh = g.az === 'erholung', eng = hieb && f < 0.72, platzt = (hieb && !eng) || (erh && f < 0.3), auf = gleit(o, 'auf', eng ? -0.55 * Math.min(1, f * 2.2) : platzt ? 1.5 : erh ? 0.25 : 0, platzt ? Math.min(1, k * 4) : k * 1.4);   // draws everything in, then bursts
  o.position.y += Math.sin(z * 1.7) * 0.05 + (hieb ? 0.18 * f : erh ? -0.12 : 0); dreh(o, T, 'rumpf', Math.sin(z * 1.1) * 0.06, hieb ? Math.sin(z * 30) * 0.03 : Math.sin(z * 0.6) * 0.12, -0.14 * st + (hieb ? 0.25 * f : erh ? -0.5 : 0), k);
  T.bahn0.rotation.y += dt * (0.35 + Math.abs(auf) * 6); T.bahn1.rotation.y -= dt * (0.55 + Math.abs(auf) * 4); T.bahn0.scale.setScalar(1 + auf * 0.6); T.bahn1.scale.setScalar(1 + auf * 0.45);
  if (T.herz) { const p = Math.pow(Math.max(0, Math.sin(z * (hieb ? 11 : 3.1))), 6); T.herz.scale.setScalar((erh ? 0.6 : 1) * (0.86 + p * 0.3 + (eng ? f * 0.5 : 0))); } T.bahn0.rotation.z = Math.sin(z * 0.7) * 0.2;
  for (let i = 0; i < 3; i++) {
    const da = !g.kerne || g.kerne[i] > 0, [x, y, q] = DRITTEL[i], a = Math.max(auf, -0.3) * 0.24 + Math.sin(z * 2 + i * 2.1) * 0.008; T['schale' + i].visible = T['zelle' + i].visible = da; if (!da) continue;
    T['schale' + i].position.set(x * a, y * a, q * a); T['zelle' + i].scale.setScalar(1 + Math.sin(z * 5 + i * 2) * 0.08 + auf * 0.25);
  }
}
// Screamer: with its breath the whole body opens: jaw, face, ribs; three rows of teeth turn against each other, light falls into the throat
function maul(o, T, g, dt, k) {
  const z = performance.now() / 1000 + g.nr, l = g.az === 'laden', f = l ? fort(g) : 0, s = g.az === 'gestoert', auf = gleit(o, 'auf', s ? -0.12 : l ? 0.25 + 0.75 * f : 0.05 + Math.sin(z * 1.4) * 0.05, k), a = Math.max(0, auf), zuck = l ? Math.sin(z * 43) * 0.02 * f : 0;
  // it hangs still, then twitches: never a smooth movement
  const ruck = Math.sin(z * 0.7) + Math.sin(z * 2.3) > 1.55 ? Math.sin(z * 37) * 0.09 : 0;
  dreh(o, T, 'rumpf', s ? Math.sin(z * 14) * 0.3 : Math.sin(z * 0.9) * 0.05, 0, l ? 0.22 * f : -0.06 - Math.min(0.3, g.tempo * 0.05), k); dreh(o, T, 'trichter', ruck + zuck, 0, l ? 0.12 * f : Math.sin(z * 0.6) * 0.06, k * 0.7); T.trichter.position.y = 0.33 + Math.sin(z * 1.3) * 0.03;
  for (let i = 0; i < 6; i++) { const j = T['ring' + i], p = j.userData.p0 || (j.userData.p0 = j.position.clone()), n = Math.hypot(p.y, p.z), y = p.y / n, q = p.z / n, w = auf * (0.75 + (i * 5 % 3) * 0.12) + zuck, r = 1 + auf * 0.30 + Math.sin(z * 1.1 + i * 1.7) * 0.015; j.rotation.set(0, q * w, -y * w); j.position.set(p.x, p.y * r, p.z * r); }
  for (let i = 0; i < 3; i++) {
    const j = T['zahn' + i], p = j.userData.p0 || (j.userData.p0 = j.position.clone()); j.rotation.x += dt * (i % 2 ? -1 : 1) * (0.35 + i * 0.2 + 7 * f); j.scale.set(1, 1 + a * 0.22, 1 + a * 0.22); j.position.x = p.x + Math.sin(z * 1.9 - i * 0.9) * 0.015 + a * (0.09 - i * 0.02);
    const t = (z * (0.3 + 1.1 * f) + i / 3) % 1; T['sog' + i].position.x = 0.04 - t * 0.40; T['sog' + i].scale.setScalar(Math.max(0.02, (1 - t) * (1 + a * 0.2))); T['sog' + i].rotation.x = i * 2 + t * 1.5;
  }
  const b = (n, x, y, q, rx, ry, rz) => { const j = T[n], p = j.userData.p0 || (j.userData.p0 = j.position.clone()), h = Math.sin(z * 0.8 + x * 9 + q * 20) * 0.012; j.position.set(p.x + x * a, p.y + y * a + h, p.z + q * a); dreh(o, T, n, rx * a, ry * a + (j.userData.nach || 0), rz * a, k); };
  b('gesicht', 0.05, 0.16, -0.16, -0.35, 0, 0.55); b('gesicht_r', 0.03, 0.20, 0.14, 0.4, 0, 0.45); b('wange', 0.10, 0, 0, 0, 0, 0); b('kinn', 0.06, -0.24, 0, 0, 0, -0.6);
  dreh(o, T, 'rippe_l', 0, 0.06 + Math.sin(z * 1.4) * 0.05 + a * 0.95, 0, k); dreh(o, T, 'rippe_r', 0, -0.06 - Math.sin(z * 1.4) * 0.05 - a * 0.95, 0, k);
  dreh(o, T, 'arm_l', -0.12 - 1.5 * f, 0, 0.12 + 0.5 * f + Math.sin(z * 0.9) * 0.06, k); dreh(o, T, 'arm_r', 0.12 + 1.5 * f, 0, 0.12 + 0.5 * f + Math.sin(z * 0.9 + 1) * 0.06, k); T.fetzen.rotation.x = Math.sin(z * 1.6) * 0.1; T.fetzen.rotation.y = z * 0.25 % 6.283 + (T.fetzen.userData.nach || 0);
}
function rennhund(o, T, g, dt, k, duck, luft) {
  const st = g.starr > 0 || luft ? 0 : Math.min(1, g.tempo / 4), ph = g.gang * 1.9, z = performance.now() / 1000 + g.nr, atem = (1 - st) * Math.sin(z * 2.6) * 0.006, sp = gleit(o, 'luft', luft ? 1 : 0, k), a = Math.min(1, st * 1.4), tief = duck * 0.215 + (g.starr > 0 ? 0.2 : 0) + st * 0.04;
  o.position.y += Math.abs(Math.sin(ph)) * 0.05 * st - tief + atem;
  dreh(o, T, 'rumpf', 0, 0, luft ? Math.max(-0.5, Math.min(0.5, g.k.vy * 0.07)) : -duck * 0.1 + Math.sin(ph * 2) * 0.07 * st, k); const nr = T.rumpf.rotation.z;
  dreh(o, T, 'kopf', 0, duck || st > 0.3 ? 0 : Math.sin(z * 0.8) * 0.4, duck * 0.26 + (luft ? 0.1 : 0) - nr * 0.6 - st * 0.1, k); if (duck > 0.4) { T.kopf.rotation.y += Math.round(Math.sin(z * 5) * 2) * 0.02; T.kopf.rotation.x = Math.sin(z * 31) * 0.02; }   // locks on: tiny mechanical corrections
  dreh(o, T, 'kiefer', 0, 0, luft ? -0.7 : -0.12 - duck * 0.32 + Math.sin(z * 9) * 0.03 * duck, k); dreh(o, T, 'schwanz', 0, Math.sin(z * (3 + st * 9)) * (0.25 + 0.2 * st), duck * 0.7 - sp * 0.4, k);
  T.panzer.position.y = gleit(o, 'panzer', Math.max(st * 0.6, duck) * 0.03, k);   // the back plates lift: pistons at work
  for (const [n, p] of [['vl', 0], ['vr', 0.7], ['hl', Math.PI], ['hr', Math.PI + 0.7]]) {
    const [u, f] = BEINE[n], v = n[0] === 'v', x = u[0] + f[0], y = u[1] + f[1], q = ph + p, hy = (v ? 0.27 : -0.345) * nr;   // hy: the hip moves up and down as the body pitches
    lauf(T, n, x * (1 - sp) + Math.cos(q) * 0.19 * a + sp * (v ? 0.3 : -0.34) + duck * (v ? 0.09 : 0.05), Math.min(-0.12, y * (1 - sp * 0.45) + tief - hy + Math.max(0, -Math.sin(q)) * 0.13 * a));
  }
}

// --- the modelled units: each has its own way to stand
const uhr = () => performance.now() / 1000;
function gang(o, T, g, k, schritt, duck, tief = 1) { standAb(o, T); o.position.y += gehen(o, T, g, k, schritt, duck) - duck * 0.42; stand(o, T, g, k, tief); }
const umschau = (g, v = 0.35) => Math.sin(uhr() * 0.43 + g.nr * 2) * v * (1 - Math.min(1, g.tempo / 2));
const _h = new THREE.Vector3(), AUSSEN = { r: new THREE.Vector3(-0.5, -1, 1.1), l: new THREE.Vector3(-0.2, -1, -1.1) };
const EINHEIT = {
  bulwark(o, T, g, dt, k, b) {
    const zielt = g.az === 'zielen' || g.az === 'salve', bruch = g.az === 'gebrochen', offen = g.az === 'offen' || bruch, stoss = g.az === 'stossen', atem = Math.sin(uhr() * 1.1 + g.nr) * 0.01;
    gang(o, T, g, k, 2.1, bruch ? 0.35 : 0.08); for (const [n, s] of [['l', -1], ['r', 1]]) T['bein_' + n].rotation.x += (-s * 0.1 - T['bein_' + n].rotation.x) * k;
    dreh(o, T, 'rumpf', 0, stoss ? 0.5 : zielt ? -0.25 : 0.1, bruch ? 0.22 + Math.sin(uhr() * 11) * 0.04 : stoss ? 0.1 : -0.14, k); dreh(o, T, 'kopf', 0, -T.rumpf.rotation.y * 0.8, bruch ? 0.4 : 0.08, k);
    const S = T.schild, soll = stoss ? [0.26, 0.04, -0.14] : g.az === 'offen' ? [0.6, -0.08, -0.36] : bruch ? [0.32, -0.3, -0.62] : zielt ? [0.32, 0.02, -0.46] : [0.42, 0.0, -0.04];
    S.position.x += (soll[0] - S.position.x) * k; S.position.y += (soll[1] + atem - S.position.y) * k; S.position.z += (soll[2] - S.position.z) * k;
    dreh(o, T, 'schild', 0, (zielt ? 0.75 : offen ? 0.7 : 0) - T.rumpf.rotation.y * 0.5, bruch ? -0.5 : -T.rumpf.rotation.z, k); S.visible = g.schirm !== 0;
    { const u = o.userData.energie.uniforms; u.uZeit.value = uhr() % 100; u.uSchlag.value = g.schildBlitz > 0.11 && u.uSchlag.value > 0.08 ? 0 : u.uSchlag.value + dt; const r = (g.schirm ?? g.a.schirm) / g.a.schirm; u.uRest.value = r * (bruch ? 0.3 : 1); T.energie.visible = r > 0.35 || Math.sin(uhr() * 23) + Math.sin(uhr() * 9) > 0.7; } if (g.schildBlitz > 0) S.position.x -= 0.05;   // the wings fail first
    lage(T, k, zielt ? [0.4 - (b.feuer > 0 ? 0.04 : 0), 0.4, 0.4] : [0.22, 0.12, 0.5], zielt ? [0, 0.25, nick(g) - T.rumpf.rotation.z] : [0, 0.1, -0.7]); haende(o, T, [-0.045, -0.1, 0], null, AUSSEN.r);
    S.updateMatrix(); if (S.visible) greif(T, 'l', _h.set(-0.1, 0.12, 0).applyMatrix4(S.matrix), AUSSEN.l); else { T.arm_l.quaternion.slerp(_eins, k); T.unterarm_l.rotation.z += (0.7 - T.unterarm_l.rotation.z) * k; }
  },
  engineer(o, T, g, dt, k) {
    const duck = gleit(o, 'duck', g.duckt || g.az === 'aufstellen' ? 1 : 0, k), rep = g.az === 'reparieren' || g.az === 'wecken', stoer = g.az === 'gestoert', bau = g.az === 'aufstellen', z = uhr() + g.nr;
    gang(o, T, g, k, 2.4, duck); dreh(o, T, 'rumpf', 0, rep ? -0.2 : 0, stoer ? 0.2 : bau ? -0.5 : -0.24, k); dreh(o, T, 'kopf', Math.sin(z * 0.9) * 0.12, stoer ? Math.sin(z * 14) * 0.3 : umschau(g, 0.5), 0.22, k);
    lage(T, k, rep ? [0.34, 0.3, 0.12] : [0.24, 0.08, 0.14], [0, rep ? 0.2 : 0.5, rep ? 0.2 : -0.35]); haende(o, T, [-0.02, -0.08, 0], stoer ? null : [0.1, -0.03, -0.02]); if (stoer) { T.arm_l.quaternion.slerp(_eins, k); T.unterarm_l.rotation.z += (1.4 - T.unterarm_l.rotation.z) * k; }
    // the two arms on the pack work on their own
    const a = rep || bau ? 1 : 0; dreh(o, T, 'kran_r', 0, -0.2, a ? -0.75 + Math.sin(z * 5) * 0.1 : 0.15 + Math.sin(z * 0.8) * 0.08, k); dreh(o, T, 'greif_r', 0, a ? 0.25 + Math.sin(z * 7) * 0.15 : 0.1, a ? -0.35 + Math.sin(z * 6) * 0.2 : 0.1 + Math.sin(z) * 0.1, k);
    dreh(o, T, 'kran_l', 0, 0.2, a ? -0.65 + Math.sin(z * 4 + 1) * 0.1 : 0.05 + Math.sin(z * 0.7 + 2) * 0.08, k); dreh(o, T, 'greif_l', 0, a ? -0.25 : Math.sin(z * 0.5) * 0.4, a ? -0.4 + Math.sin(z * 5 + 2) * 0.2 : -0.25 + Math.sin(z * 1.3) * 0.12, k);
  },
  marksman(o, T, g, dt, k, b) {
    const seil = g.az === 'seil', zielt = g.az === 'zielen' || g.az === 'salve', duck = gleit(o, 'duck', g.duckt ? 1 : 0, k), z = gleit(o, 'zielt', zielt ? 1 : 0, k), w = zielt ? nick(g) : 0, atem = Math.sin(uhr() * 0.9 + g.nr) * 0.008 * (1 - z), r = b.feuer > 0 ? 0.07 : 0;
    gang(o, T, g, k, 2.4, duck, 1.1); dreh(o, T, 'rumpf', 0, -0.42 * z - 0.12, w * z - 0.05 - 0.1 * z - duck * 0.1 + (r ? 0.05 : 0) + atem, k); dreh(o, T, 'kopf', -0.16 * z, 0.42 * z + 0.12 + (zielt ? 0 : umschau(g)), zielt ? 0.08 : 0.05, k);   // the eye docks to the scope
    lage(T, k, zielt ? [0.32 - r, 0.485, 0.075] : [0.18, 0.2 + atem * 2, 0.12], zielt ? [0, 0.42, 0.14] : [0.2, 0.7, 0.62]); haende(o, T, [-0.05, -0.085, 0], seil ? null : [0.3, -0.02, 0]);
    dreh(o, T, 'umhang', Math.sin(uhr() * 1.3 + g.nr) * 0.03, 0, -0.04 - Math.min(0.5, g.tempo * 0.07) - (seil ? 0.7 : 0) + Math.sin(uhr() * 2.5 + g.nr) * 0.03, k);
    if (seil) { greif(T, 'l', _h.set(0.12, 1.1, -0.2), AUSSEN.l); dreh(o, T, 'bein_l', 0, 0, 0.7, k); dreh(o, T, 'schenkel_l', 0, 0, -1.1, k); }
  },
  breacher(o, T, g, dt, k, b) {
    const f = fort(g), an = g.az === 'anlauf', st = g.az === 'sturm', leg = g.az === 'anlegen', luft = g.az === 'lueften', z = uhr() + g.nr;
    gang(o, T, g, k, st ? 1.5 : 1.9, an ? 0.35 * f : luft ? 0.2 : 0.05); dreh(o, T, 'rumpf', 0, an || st ? -0.6 : leg ? -0.2 : 0, an ? -0.5 * f : st ? -0.6 : luft ? -0.32 + Math.sin(z * 5) * 0.05 : leg ? -0.1 : -0.2 + Math.sin(z) * 0.012, k); dreh(o, T, 'kopf', 0, an || st ? 0.5 : leg ? 0.2 : umschau(g, 0.25), an || st ? 0.35 : luft ? -0.3 : 0.16, k);
    const rk = b.feuer > 0 ? 0.35 : 0; T.arm_r.rotation.x = T.unterarm_r.rotation.x = T.unterarm_r.rotation.y = 0; dreh(o, T, 'arm_r', 0.16, leg ? 0.2 : 0, (leg ? -0.15 : luft ? 0.35 : an || st ? -0.9 : -0.12) - rk * 0.5, k); dreh(o, T, 'unterarm_r', 0, 0, (leg ? 1.72 + nick(g) * 0.8 - T.rumpf.rotation.z : luft ? 1.9 : an || st ? 1.2 : 0.75) + rk, k);
    dreh(o, T, 'arm_l', -0.22 - (st ? 0.2 : 0), 0, st ? 0.9 : leg ? 0.5 : 0.12 - Math.sin(g.gang * 1.9) * 0.3 * Math.min(1, g.tempo / 2.5), k); dreh(o, T, 'unterarm_l', 0, 0, st ? 1.3 : leg ? 1.1 : 0.55, k);
    const auf = gleit(o, 'deckel', leg || an || luft ? 1 : 0, k * 0.8); T.deckel_l.rotation.x = auf * 0.75; T.deckel_r.rotation.x = -auf * 0.75;   // the shoulders open: attack ahead
    const h = luft ? 2.4 : 0.25 + 0.4 * (g.schuesse || 0); o.userData.rippen.color.setRGB(h, h * 0.42, h * 0.12); T.rippen.position.x = 0.125 + (luft ? 0.05 : 0);
  },
  commander(o, T, g, dt, k, b) {
    const bef = g.az === 'befehl', ruf = g.az === 'rufen', zielt = g.az === 'zielen' || g.az === 'salve', duck = gleit(o, 'duck', g.duckt ? 1 : 0, k), z = uhr() + g.nr;
    gang(o, T, g, k, 2.3, duck, zielt ? 0.9 : 0.25); dreh(o, T, 'rumpf', 0, bef ? -0.3 : zielt ? 0.35 : 0, zielt ? nick(g) : 0.04 + Math.sin(z * 0.9) * 0.01, k); dreh(o, T, 'kopf', 0, zielt ? -0.35 : bef ? 0.2 : umschau(g), ruf ? -0.35 : -0.02, k);
    dreh(o, T, 'umhang', Math.sin(z * 1.1) * 0.02, 0, -0.03 - Math.min(0.4, g.tempo * 0.07) - duck * 0.7, k);
    lage(T, k, zielt ? [0.5 - (b.feuer > 0 ? 0.05 : 0), 0.52, 0.12] : bef ? [0.45, 0.62, 0.3] : [0.06, -0.06, 0.31], zielt ? [0, -0.35, 0] : bef ? [0, -0.1, 0.35] : [0, 0, -1.35]); haende(o, T, [-0.03, -0.055, 0], null, AUSSEN.r);
    dreh(o, T, 'arm_l', ruf || bef ? -0.35 : -0.08, 0, ruf || bef ? 0.65 : -0.1 + Math.sin(g.gang * 2.3) * 0.25 * Math.min(1, g.tempo / 2.5), k); dreh(o, T, 'unterarm_l', 0, ruf || bef ? 0.3 : 0, ruf || bef ? 1.45 : 0.3, k);
    T.holo.visible = ruf || bef; if (T.holo.visible) T.holo.scale.setScalar(Math.min(1, fort(g) * 5) * (0.95 + Math.random() * 0.08));
    T.drohne.position.set(-0.1 + Math.sin(z * 0.7) * 0.08, 0.86 + Math.sin(z * 1.9) * 0.04, -0.44 + Math.cos(z * 0.5) * 0.06); T.drohne.rotation.y = Math.sin(z * 0.8) * 0.7;
  },
  warden(o, T, g, dt, k, b) {
    const zielt = g.az === 'zielen' || g.az === 'salve', an = !(g.generator <= 0) && !(g.starr > 0), z = uhr() + g.nr, r = b.feuer > 0 ? 0.06 : 0;
    gang(o, T, g, k, 2.0, 0.04, 0.6); dreh(o, T, 'rumpf', Math.sin(g.gang * 2) * 0.05 * Math.min(1, g.tempo / 2), zielt ? 0.25 : 0, zielt ? nick(g) - 0.04 : -0.08 + Math.sin(z * 0.8) * 0.012, k); dreh(o, T, 'kopf', 0, zielt ? -0.25 : umschau(g, 0.6), 0.08, k);
    lage(T, k, zielt ? [0.62 - r, 0.5, 0.42] : [0.42, 0.12, 0.66], zielt ? [0, -0.25, 0] : [0, 0.15, -0.5]); haende(o, T, [-0.05, -0.17, 0], null, AUSSEN.r); dreh(o, T, 'arm_l', -0.22, 0, 0.1 - Math.sin(g.gang * 2) * 0.25 * Math.min(1, g.tempo / 2.5), k); dreh(o, T, 'unterarm_l', 0, 0, 0.6, k);
    T.generator.scale.setScalar(an ? 1 + Math.sin(z * 6) * 0.06 : 0.45); T.generator.visible = an || Math.random() < 0.15;
    const auf = gleit(o, 'fluegel', an && g.zustand === 'jagt' ? 1 : 0, k * 0.5);   // the projectors: folded on the back, a cross when the field is up, limp when it is dead
    for (let i = 0; i < 4; i++) { const sz = i % 2 ? 1 : -1, oben = i < 2; T['fluegel' + i].rotation.x = sz * (oben ? 0.1 + 0.72 * auf : 3.05 - 0.75 * auf) + (an ? Math.sin(z * 2 + i) * 0.03 * auf : 0); T['fluegel' + i].rotation.z = -0.12 * auf + (an ? 0 : 0.35); }
  },
};
const POSE = {
  marksman(o, T, g, dt, k, b) {
    if (T.schulter_r) return EINHEIT.marksman(o, T, g, dt, k, b);
    const seil = g.az === 'seil'; gewehr(o, T, g, k, b, 0.44); dreh(o, T, 'umhang', 0, 0, -0.08 - Math.min(0.5, g.tempo * 0.07) - (seil ? 0.7 : 0) + Math.sin(performance.now() / 400 + g.nr) * 0.04, k);
    if (seil) { dreh(o, T, 'arm_l', 0, 0, 2.7, k); dreh(o, T, 'unterarm_l', 0, 0, 0.1, k); dreh(o, T, 'bein_l', 0, 0, 0.7, k); dreh(o, T, 'schenkel_l', 0, 0, -1.1, k); }
  },
  breacher(o, T, g, dt, k, b) {
    if (T.schulter_r) return EINHEIT.breacher(o, T, g, dt, k, b);
    const f = fort(g), an = g.az === 'anlauf', st = g.az === 'sturm', leg = g.az === 'anlegen', luft = g.az === 'lueften';
    o.position.y += gehen(o, T, g, k, st ? 1.5 : 1.9, an ? 0.35 * f : luft ? 0.2 : 0.05) - (an ? 0.12 * f : luft ? 0.06 : 0);
    dreh(o, T, 'rumpf', 0, an || st ? -0.6 : 0, an ? -0.45 * f : st ? -0.6 : luft ? -0.3 + Math.sin(performance.now() / 200) * 0.05 : leg ? 0.05 : -0.1, k); dreh(o, T, 'kopf', 0, an || st ? 0.5 : 0, an || st ? 0.35 : luft ? -0.3 : 0, k);
    T.waffe.position.y += ((leg ? 0.34 : 0.16) - T.waffe.position.y) * k; dreh(o, T, 'waffe', 0, leg ? 0 : 0.3, luft ? 0.9 : leg ? 0 : -0.45, k); if (b.feuer > 0) T.waffe.position.x = 0.02; else T.waffe.position.x += (0.18 - T.waffe.position.x) * k;
    dreh(o, T, 'arm_r', 0, 0, leg ? 0.5 : 0.2, k); dreh(o, T, 'unterarm_r', 0.3, 0, 1.1, k); dreh(o, T, 'arm_l', -0.4, 0, leg ? 0.95 : st ? -0.4 : 0.55, k); dreh(o, T, 'unterarm_l', -0.4, 0, 0.6, k);
    const h = luft ? 2.4 : 0.25 + 0.4 * (g.schuesse || 0); o.userData.rippen.color.setRGB(h, h * 0.75, h * 0.6); if (T.rippen) T.rippen.position.y = 0.13 + (luft ? 0.06 : 0);
  },
  commander(o, T, g, dt, k, b) {
    if (T.schulter_r) return EINHEIT.commander(o, T, g, dt, k, b);
    const bef = g.az === 'befehl', ruf = g.az === 'rufen', zielt = g.az === 'zielen' || g.az === 'salve', duck = gleit(o, 'duck', g.duckt ? 1 : 0, k);
    o.position.y += gehen(o, T, g, k, 2.3, duck) - duck * 0.42; dreh(o, T, 'rumpf', 0, bef ? -0.3 : 0, zielt ? nick(g) : 0.03, k); dreh(o, T, 'kopf', 0, 0, ruf ? -0.35 : 0, k); dreh(o, T, 'umhang', 0, 0, -0.05 - Math.min(0.5, g.tempo * 0.08), k);
    T.waffe.position.y += ((zielt ? 0.46 : 0.02) - T.waffe.position.y) * k; dreh(o, T, 'waffe', 0, 0, zielt ? 0 : -1.2, k);
    dreh(o, T, 'arm_r', 0, 0, zielt ? 1.45 : bef ? 1.9 : 0.05, k); dreh(o, T, 'unterarm_r', 0, 0, zielt || bef ? 0.1 : 0.35, k);   // points where they should go
    dreh(o, T, 'arm_l', ruf || bef ? -0.3 : 0, 0, ruf || bef ? 0.7 : 0.1, k); dreh(o, T, 'unterarm_l', 0, 0, ruf || bef ? 1.4 : 0.3, k); T.holo.visible = ruf || bef; if (T.holo.visible) T.holo.scale.setScalar(Math.min(1, fort(g) * 5) * (0.95 + Math.random() * 0.08));
  },
  warden(o, T, g, dt, k, b) { if (T.schulter_r) return EINHEIT.warden(o, T, g, dt, k, b); gewehr(o, T, g, k, b, 0.42); const an = !(g.generator <= 0) && !(g.starr > 0); T.generator.scale.setScalar(an ? 1 + Math.sin(performance.now() / 160) * 0.06 : 0.45); T.generator.visible = an || Math.random() < 0.15; },
  crawler(o, T, g, dt, k) { glieder(o, T, g, k, 6); },
  splitter(o, T, g, dt, k) { glieder(o, T, g, k, 3); },
  splinter(o, T, g, dt, k) {
    if (T.schale0) return kristall(o, T, g, dt, k);
    const z = performance.now() / 1000 + g.nr, ph = g.gang * 2, st = Math.min(1, g.tempo / 1.5), f = fort(g), hieb = g.az === 'hieb', erh = g.az === 'erholung';
    o.position.y += Math.abs(Math.sin(ph)) * 0.05 * st; dreh(o, T, 'rumpf', Math.sin(ph) * 0.12 * st, 0, hieb ? 0.3 * f : erh ? -0.35 : -0.05, k); T.rumpf.scale.setScalar(1 + Math.sin(z * 2.4) * 0.02);
    dreh(o, T, 'bein_l', 0, 0, Math.sin(ph) * 0.45 * st, k); dreh(o, T, 'bein_r', 0, 0, -Math.sin(ph) * 0.45 * st, k);
    for (const [n, s] of [['l', -1], ['r', 1]]) dreh(o, T, 'arm_' + n, hieb ? 0 : s * -0.25, 0, hieb ? 2.9 * Math.min(1, f * 1.5) : erh ? 0.9 : Math.sin(ph + s) * 0.25 * st, erh ? 1 : k);
    for (let i = 0; i < 3; i++) { const q = !g.kerne || g.kerne[i] > 0; T['zelle' + i].visible = q; if (q) T['zelle' + i].scale.setScalar(1 + Math.sin(z * 5 + i * 2) * 0.1); }
  },
  screamer(o, T, g, dt, k) {
    if (T.ring0) return maul(o, T, g, dt, k);
    const z = performance.now() / 1000 + g.nr, l = g.az === 'laden', f = l ? fort(g) : 0, s = g.az === 'gestoert';
    dreh(o, T, 'rumpf', s ? Math.sin(z * 14) * 0.3 : 0, 0, l ? 0.35 * f : -0.1 - Math.min(0.3, g.tempo * 0.05), k); T.trichter.scale.setScalar(gleit(o, 'auf', s ? 0.7 : 1 + 0.45 * f, k) + (l ? Math.sin(z * 50) * 0.03 * f : 0));
    for (let i = 0; i < 3; i++) { T['maske' + i].rotation.x += dt * (i % 2 ? -1 : 1) * (0.5 + 9 * f); T['maske' + i].position.x = [0.42, 0.3, 0.18][i] + 0.22 * f * (3 - i) / 3; }
    dreh(o, T, 'arm_l', -0.3 - 1.2 * f, 0, 0.2, k); dreh(o, T, 'arm_r', 0.3 + 1.2 * f, 0, 0.2, k); dreh(o, T, 'fetzen', Math.sin(z * 1.6) * 0.15, 0, -0.25 - Math.min(0.5, g.tempo * 0.1), k);
  },
  trooper(o, T, g, dt, k, b) {
    const duck = gleit(o, 'duck', g.duckt ? 1 : 0, k), zielt = g.az === 'zielen' || g.az === 'salve', w = zielt ? nick(g) : 0; if (T.schulter_r) standAb(o, T); const hub = gehen(o, T, g, k, 2.4, duck);
    o.position.y += hub - duck * 0.42;
    if (T.schulter_r) {   // the modelled one: rifle at the shoulder, torso turned in, head down to the sight; otherwise low ready
      const z = gleit(o, 'zielt', zielt ? 1 : 0, k), st = Math.min(1, g.tempo / 2), atem = Math.sin(performance.now() / 900 + g.nr) * 0.012, r = b.feuer > 0 ? 0.03 : 0;
      stand(o, T, g, k); dreh(o, T, 'rumpf', 0, -0.36 * z - 0.12, w * z - 0.1 - 0.06 * st - duck * 0.1 + atem, k); dreh(o, T, 'kopf', -0.1 * z, 0.36 * z + 0.12 + (zielt ? 0 : Math.sin(performance.now() / 2300 + g.nr * 2) * 0.35 * (1 - st)), zielt ? -0.02 : 0.08, k);
      lage(T, k, zielt ? [0.3 - r, 0.5 + atem, 0.085] : [0.2, 0.235 + atem * 2, 0.1], zielt ? [0, 0.36, 0.1] : [0.25, 0.72, -0.42]); haende(o, T, [-0.05, -0.098, 0], [0.275, -0.052, 0]); return;
    }
    dreh(o, T, 'rumpf', 0, zielt ? 0 : 0.15, (zielt ? w : -0.08 * Math.min(1, g.tempo / 3)) - duck * 0.1 + (b.feuer > 0 ? 0.05 : 0), k);
    dreh(o, T, 'kopf', 0, 0, zielt ? 0 : -0.02, k);
    // both hands on the rifle: up to the shoulder to aim, low across the chest otherwise
    T.waffe.position.y += ((zielt ? 0.42 : 0.24) - T.waffe.position.y) * k; dreh(o, T, 'waffe', 0, zielt ? 0 : 0.35, zielt ? 0 : -0.4, k);
    dreh(o, T, 'arm_r', 0, 0, zielt ? 0.75 : 0.25, k); dreh(o, T, 'unterarm_r', 0.35, 0, zielt ? 1.2 : 1.05, k);
    dreh(o, T, 'arm_l', -0.5, 0, zielt ? 1.15 : 0.7, k); dreh(o, T, 'unterarm_l', -0.5, 0, zielt ? 0.45 : 0.6, k);
  },
  bulwark(o, T, g, dt, k, b) {
    if (T.schulter_r) return EINHEIT.bulwark(o, T, g, dt, k, b);
    const zielt = g.az === 'zielen' || g.az === 'salve', bruch = g.az === 'gebrochen', offen = g.az === 'offen' || bruch, stoss = g.az === 'stossen';
    o.position.y += gehen(o, T, g, k, 2.1, bruch ? 0.35 : 0.08) - (bruch ? 0.12 : 0.03);
    dreh(o, T, 'rumpf', 0, stoss ? 0.5 : zielt ? -0.25 : 0, bruch ? 0.22 + Math.sin(performance.now() / 90) * 0.04 : stoss ? 0.1 : -0.08, k); dreh(o, T, 'kopf', 0, 0, bruch ? 0.4 : 0, k);
    // the shield: closed in front, tipped aside to shoot, pulled back before the bash, down when the stance is broken
    const S = T.schild, soll = stoss ? [0.3, 0, -0.18] : g.az === 'offen' ? [0.75, -0.2, -0.3] : bruch ? [0.35, -0.35, -0.75] : zielt ? [0.3, -0.05, -0.62] : [0.52, -0.08, -0.05];
    S.position.x += (soll[0] - S.position.x) * k; S.position.y += (soll[1] - S.position.y) * k; S.position.z += (soll[2] - S.position.z) * k;
    dreh(o, T, 'schild', 0, zielt ? 0.9 : offen ? 0.7 : 0, bruch ? -0.5 : 0, k); T.schild.visible = g.schirm !== 0;
    { const u = o.userData.energie.uniforms; u.uZeit.value = performance.now() / 1000 % 100; u.uSchlag.value = g.schildBlitz > 0.11 && u.uSchlag.value > 0.08 ? 0 : u.uSchlag.value + dt; u.uRest.value = (g.schirm ?? g.a.schirm) / g.a.schirm * (bruch ? 0.3 : 1); } if (g.schildBlitz > 0) S.position.x -= 0.05;
    dreh(o, T, 'arm_l', -0.2, 0, bruch ? 0.2 : 0.45, k); dreh(o, T, 'unterarm_l', -0.3, 0, 0.7, k);
    dreh(o, T, 'arm_r', 0, 0, zielt ? 1.1 : 0.05, k); dreh(o, T, 'unterarm_r', 0, 0, zielt ? 0.45 : 0.8, k); dreh(o, T, 'waffe', 0, 0, zielt ? nick(g) : -1.1, k); T.waffe.position.y += ((zielt ? 0.4 : 0.2) - T.waffe.position.y) * k;
  },
  engineer(o, T, g, dt, k, b) {
    if (T.schulter_r) return EINHEIT.engineer(o, T, g, dt, k, b);
    const duck = gleit(o, 'duck', g.duckt || g.az === 'aufstellen' ? 1 : 0, k), rep = g.az === 'reparieren' || g.az === 'wecken', stoer = g.az === 'gestoert';
    o.position.y += gehen(o, T, g, k, 2.4, duck) - duck * 0.42;
    dreh(o, T, 'rumpf', 0, 0, stoer ? 0.25 : g.az === 'aufstellen' ? -0.45 : -0.06, k); dreh(o, T, 'kopf', 0, stoer ? Math.sin(performance.now() / 70) * 0.3 : 0, 0, k);
    dreh(o, T, 'arm_r', 0, 0, rep ? 1.25 : 0.35, k); dreh(o, T, 'unterarm_r', 0, 0, rep ? 0.3 : 0.9, k); dreh(o, T, 'waffe', 0, 0, rep ? 0.05 : -0.5, k); T.waffe.position.y += ((rep ? 0.42 : 0.2) - T.waffe.position.y) * k;
    dreh(o, T, 'arm_l', stoer ? -1.2 : -0.3, 0, stoer ? 1.6 : 0.8, k); dreh(o, T, 'unterarm_l', -0.4, 0, 0.7, k);
  },
  hound(o, T, g, dt, k) {
    const duck = gleit(o, 'duck', g.az === 'ducken' ? 1 : g.az === 'rutschen' ? 0.45 : 0, k), luft = g.az === 'sprung'; if (T.panzer) return rennhund(o, T, g, dt, k, duck, luft); const ph = g.gang * 1.9, st = g.starr > 0 || luft ? 0 : Math.min(1, g.tempo / 4);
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
    T.rumpf.position.z = Math.random() < 0.06 ? (Math.random() - 0.5) * 0.14 : T.rumpf.position.z * 0.8; T.scherben.rotation.y = Math.sin(z) * 0.4 + (T.scherben.userData.nach || 0); T.scherben.position.y = 0.3 + Math.sin(z * 1.7) * 0.06;
    dreh(o, T, 'rumpf', 0, hieb ? -0.7 : erh ? 0.6 : 0, erh ? -0.45 : -0.12 - Math.min(0.2, g.tempo * 0.03), k); dreh(o, T, 'kopf', Math.sin(z * (T.fetzen ? 0.35 : 0.9)) * (T.fetzen ? 0.3 : 0.15), T.fetzen ? Math.sin(z * 0.27) * 0.35 : 0, 0.1, T.fetzen ? k * 0.25 : k);
    dreh(o, T, 'arm_r', hieb ? -0.7 : 0.15, 0, hieb ? 2.4 * Math.min(1, f * 2) : erh ? -0.5 : 0.35, hieb ? k : k * 1.3); dreh(o, T, 'unterarm_r', 0, 0, hieb ? 0.9 : 0.5, k);
    dreh(o, T, 'arm_l', riss ? -0.2 : -0.15, 0, riss ? 1.6 : 0.3, k); dreh(o, T, 'unterarm_l', 0, 0, 0.5, k);
    dreh(o, T, 'bein_l', 0, 0, -0.2 - Math.min(0.5, g.tempo * 0.1), k); dreh(o, T, 'bein_r', 0, 0, 0.1 - Math.min(0.4, g.tempo * 0.1), k); dreh(o, T, 'schenkel_l', 0, 0, -0.5, k); dreh(o, T, 'schenkel_r', 0, 0, -0.35, k);
    const s = riss ? 1 - 0.9 * f * f * f : 1; o.scale.set(s, 1, s);
    if (T.fetzen) {   // the torn cloth trails behind, the shards lag and fly apart in the rift
      const v = Math.min(1, g.tempo / 4), w = 1 + gleit(o, 'platzt', riss || g.zuck ? 0.9 : 0, k * 0.8); dreh(o, T, 'fetzen', Math.sin(z * 1.3) * 0.08, hieb ? 0.5 : 0, -v * 0.55 - Math.sin(z * 2.6) * 0.06, k * 0.35);
      T.scherben.scale.set(w, w, w); T.scherben.position.x += (-0.12 * v - T.scherben.position.x) * k * 0.3;
    }
  },
  goliath(o, T, g, dt, k0, b) {
    const B = g.boss, k = Math.min(1, 7 * dt), a = B && B.angriff, warn = a && a.schritt === 'warn', art = a && a.art, f = a && a.voll ? 1 - Math.max(0, a.t) / a.voll : 0, offen = !!B && B.offen;
    const lauf = a && a.schritt === 'lauf', lahm = B && B.teile.antrieb <= 0, ph = g.gang * (lauf ? 0.9 : 1.25), st = Math.min(1, g.tempo / 1.8), s = Math.sin(ph) * 0.42 * st, knie = gleit(o, 'knie', offen ? 1 : 0, k);
    const hock = knie * 1 + (warn && art === 'ramme' ? 0.3 * f : 0);
    const neu = !!T.ramme;
    T.becken.position.y = (neu ? 2.19 : 2.05) - knie * 0.6 - (warn && art === 'ramme' ? 0.22 * f : 0) + Math.abs(Math.cos(ph)) * 0.08 * st - (lahm ? Math.max(0, Math.sin(ph)) * 0.12 * st : 0);
    dreh(o, T, 'bein_l', 0, 0, s + hock * 1.05, k0); dreh(o, T, 'bein_r', 0, 0, (warn && art === 'stampf' ? 1.1 * Math.min(1, f * 1.4) : -s) + hock * 0.85, k0);
    dreh(o, T, 'schenkel_l', 0, 0, -Math.max(0, Math.cos(ph)) * 0.55 * st - hock * 1.75, k0); dreh(o, T, 'schenkel_r', 0, 0, (warn && art === 'stampf' ? -1.2 * f : -Math.max(0, -Math.cos(ph)) * 0.55 * st) - hock * 1.55, k0);
    const brust = offen ? -0.5 : lauf || (warn && art === 'ramme') ? -0.3 : warn && art === 'stampf' ? 0.14 : B && B.zustand === 'phasenwechsel' ? 0.22 : 0;
    dreh(o, T, 'rumpf', lahm ? Math.sin(ph) * 0.08 * st : 0, warn && art === 'ramme' ? 0.35 * f : 0, brust, k); dreh(o, T, 'kopf', 0, 0, offen ? -0.35 : -brust * 0.7, k);
    const kanone = (warn || (a && (a.schritt === 'schuss' || a.schritt === 'aus'))) && (art === 'kanone' || art === 'sperrfeuer'), oben = B && B.schildOben;
    if (neu) {   // the ram: drawn back while it aims, shot out at the end of the run; soles stay level
      const holt = warn && art === 'ramme', raus = (lauf && art === 'ramme') || (a && art === 'ramme' && a.schritt === 'erholung' && a.t > a.voll * 0.6);
      T.ramme.position.x += ((raus ? 2.05 : holt ? 0.95 : 1.32) - T.ramme.position.x) * Math.min(1, (raus ? 16 : 5) * dt); for (const n of ['l', 'r']) T['fuss_' + n].rotation.z = -(T['bein_' + n].rotation.z + T['schenkel_' + n].rotation.z) * (1 - 0.35 * Math.max(0, Math.sin(ph) * (n === 'l' ? 1 : -1)) * st);
      schaeden(T, B);
    }
    dreh(o, T, 'arm_r', 0, 0, neu && ((lauf || warn) && art === 'ramme') ? (lauf ? 0.75 : -0.55) : kanone ? 0.75 : 0.15, k); dreh(o, T, 'unterarm_r', 0, 0, neu && ((lauf || warn) && art === 'ramme') ? (lauf ? -0.5 : 0.35) : neu && !kanone ? -1.0 : kanone ? -0.85 + (art === 'kanone' ? nick({ ...g, linie: g.linie || (a && a.fix) }) : -0.12) : -0.75, k); if (b.feuer > 0) T.unterarm_r.position.x = -0.12; else T.unterarm_r.position.x *= 0.8;
    dreh(o, T, 'arm_l', oben ? 0.35 : 0, 0, oben ? 0.75 : 0.1, k); dreh(o, T, 'unterarm_l', 0, oben ? 0.35 : 0, oben ? (neu ? -0.62 : -0.35) : 0, k);
    if (B) T.schild.visible = B.teile.schild > 0;
    // cooling: flaps shut, wide open in the window; the cores glow brighter the hotter it runs, dark red when they are spent
    const auf = offen ? 1 : B && B.zustand === 'phasenwechsel' ? 0.35 : 0;
    dreh(o, T, 'klappe_l', auf * 1.9, 0, 0, k); dreh(o, T, 'klappe_r', -auf * 1.9, 0, 0, k);
    const h = B ? (offen ? 2.6 + Math.sin(performance.now() / 60) * 0.6 : 0.5 + B.haltung / 100 * 1.3) : 0.5, kaputt = B && B.teile.kuehlung <= 0;
    if (neu && offen && !kaputt) o.userData.kernMat.color.setRGB(2.2 + h * 0.2, 0.62, 0.08); else o.userData.kernMat.color.setRGB(h, h * (kaputt ? 0.08 : offen ? 0.5 : 0.36), h * (offen && !kaputt ? 0.16 : 0.05));
  },
};
