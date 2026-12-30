// Breakable street things. Each one is a list of parts { n, f: Form, da: 'hst', glas, masse, s } (+ still, kippt).
// Own space: ground y = 0, front to +z, metres. da: states the part is there (h whole, s damaged, t broken); a part that
// goes from one state to the next flies off as a fragment unless it is `still`. s: pose when damaged [dx,dy,dz, rx,ry,rz]
// round the middle of the part's bounding box.
import * as THREE from 'three';
import { Form, F, S, lcg } from './brooklynform.js';

export const BRUCH_MASS = {
  hydrant: { w: 0.5, d: 0.48, h: 0.95 }, marktstand: { w: 2.4, d: 1.2, h: 2.3 }, automat: { w: 1.06, d: 0.88, h: 2.0 },
  loescher: { w: 0.4, d: 0.32, h: 1.35 }, stromkasten: { w: 1.15, d: 0.53, h: 1.5 }, laterne: { w: 0.58, d: 0.58, h: 5.12 },
  holztuer: { w: 1.7, d: 0.14, h: 2.8 }, metalltuer: { w: 1.7, d: 0.18, h: 2.4 }, lager: { w: 3.2, d: 2.6, h: 2.7 },
  schaufenster: { w: 4.6, d: 0.13, h: 2.4 }, dose: { w: 0.13, d: 0.13, h: 0.2 }, muelltonne: { w: 0.6, d: 0.6, h: 0.95 },
};

// --- helpers -------------------------------------------------------------------------------------------------------
function teil(L, n, da, masse, fn, mehr) { const f = new Form(); fn(f); const t = { n, f, da, glas: false, masse, s: null, ...mehr }; L.push(t); return t; }
function mitte(f) { const b = new THREE.Box3(), v = new THREE.Vector3(); for (let i = 0; i < f.p.length; i += 3) b.expandByPoint(v.fromArray(f.p, i)); return b.getCenter(new THREE.Vector3()); }
// pose: the part turns with `rot` round the point P (rigid for all parts with the same P), then turns `eigen` on itself and moves by `ab`
function kipp(t, P, rot, eigen = [0, 0, 0], ab = [0, 0, 0]) {
  const c = mitte(t.f), p = new THREE.Vector3(...P), q = c.clone().sub(p).applyEuler(new THREE.Euler(...rot)).add(p).sub(c);
  t.s = [q.x + ab[0], q.y + ab[1], q.z + ab[2], rot[0] + eigen[0], rot[1] + eigen[1], rot[2] + eigen[2]];
}
function dreh(f, x, y, z, rx, ry, rz, fn) { f.mit(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z), fn); }
// turned body: profile [[radius, height], …] bottom to top; rad(angle, row) dents it
function rund(f, prof, seg, col, st, x = 0, z = 0, rad = null) {
  f.haut(prof.map(([r, y], j) => Array.from({ length: seg + 1 }, (_, i) => { const a = i / seg * Math.PI * 2, q = r * (rad ? rad(i % seg, j) : 1); return [x + Math.cos(a) * q, y, z + Math.sin(a) * q]; })), () => col, st, 1);
}
// cylinder lying along +x, -x or +z, starting at the point
function rohr(f, p, achse, l, r0, r1, seg, col, st, deckel = 'ou') {
  dreh(f, p[0], p[1], p[2], achse === 'z' ? Math.PI / 2 : 0, 0, achse === 'x' ? -Math.PI / 2 : achse === '-x' ? Math.PI / 2 : 0, () => f.zyl(0, 0, 0, l, r0, r1, seg, col, st, deckel));
}
// flat polygon [[x, y], …] between z0 and z1, closed all round
function platte(f, pts, z0, z1, col, st, rand = col) {
  const v = pts.map((p) => new THREE.Vector2(p[0], p[1])); if (THREE.ShapeUtils.isClockWise(v)) { v.reverse(); }
  const P = v.map((p) => [p.x, p.y]);
  for (const t of THREE.ShapeUtils.triangulateShape(v, [])) {
    const [a, b, c] = t.map((i) => P[i]), ccw = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
    for (const [z, n] of [[z1, 1], [z0, -1]]) { const i = f._ecke([...a, z], [0, 0, n], col, st); f._ecke([...b, z], [0, 0, n], col, st); f._ecke([...c, z], [0, 0, n], col, st); if (ccw === n > 0) f.i.push(i, i + 1, i + 2); else f.i.push(i, i + 2, i + 1); }
  }
  if (z1 - z0 > 0.012) P.forEach((a, i) => { const b = P[(i + 1) % P.length]; f.quad([...a, z0], [...b, z0], [...b, z1], [...a, z1], rand, st, [b[1] - a[1], a[0] - b[0], 0]); });
}
const schraube = (f, x, y, z, r, col) => rohr(f, [x, y, z - 0.005], 'z', r * 0.9 + 0.005, r, r * 0.6, 6, col, S.metall, 'o');

// --- hydrant -------------------------------------------------------------------------------------------------------
function hydrant() {
  const L = [], rot = F('#d8362c'), dunkel = F('#a82422'), silber = F('#c9d0d6'), P = [0, 0.09, 0];
  teil(L, 'flansch', 'hst', 8, (f) => { f.zyl(0, 0, 0, 0.055, 0.235, 0.225, 14, dunkel, S.lack); f.zyl(0, 0, 0.055, 0.09, 0.19, 0.18, 14, rot, S.lack); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832; f.zyl(Math.cos(a) * 0.206, Math.sin(a) * 0.206, 0.05, 0.085, 0.022, 0.018, 6, silber, S.metall); } });
  const rumpf = teil(L, 'rumpf', 'hs', 30, (f) => {
    f.zyl(0, 0, 0.09, 0.12, 0.14, 0.17, 14, rot, S.lack, 'u'); rund(f, [[0.17, 0.12], [0.175, 0.165], [0.155, 0.19]], 14, rot, S.lack);
    rund(f, [[0.155, 0.19], [0.135, 0.23], [0.13, 0.42], [0.14, 0.59]], 14, rot, S.lack);
    rund(f, [[0.14, 0.59], [0.185, 0.61], [0.19, 0.65], [0.175, 0.685], [0.14, 0.695]], 14, dunkel, S.lack);
    rund(f, [[0.14, 0.695], [0.145, 0.73], [0.125, 0.79], [0.085, 0.83], [0.04, 0.846], [0.004, 0.85]], 14, rot, S.lack);
    rohr(f, [0, 0.42, 0.1], 'z', 0.085, 0.105, 0.105, 12, rot, S.lack); rohr(f, [0, 0.42, 0.185], 'z', 0.045, 0.09, 0.08, 12, silber, S.metall); rohr(f, [0, 0.42, 0.228], 'z', 0.022, 0.035, 0.028, 5, silber, S.metall);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832 + 0.2; f.kugel(Math.cos(a) * 0.185, 0.635, Math.sin(a) * 0.185, 0.02, 6, silber, S.metall); }
  });
  const kappe = teil(L, 'kappe', 'hs', 3, (f) => { f.zyl(0, 0, 0.828, 0.87, 0.085, 0.08, 12, silber, S.metall, 'ou'); rund(f, [[0.08, 0.87], [0.065, 0.89], [0.035, 0.9]], 12, silber, S.metall); f.zyl(0, 0, 0.89, 0.95, 0.042, 0.035, 5, silber, S.metall); });
  kipp(rumpf, P, [0, 0, 0.09]); kipp(kappe, P, [0, 0, 0.09], [0.24, 0, 0.34], [-0.02, 0.006, 0.005]);
  for (const [n, a, s] of [['stutzen_l', '-x', -1], ['stutzen_r', 'x', 1]]) {
    const t = teil(L, n, 'hs', 4, (f) => { rohr(f, [s * 0.11, 0.46, 0], a, 0.09, 0.075, 0.075, 10, rot, S.lack); rohr(f, [s * 0.19, 0.46, 0], a, 0.04, 0.09, 0.08, 10, silber, S.metall); rohr(f, [s * 0.228, 0.46, 0], a, 0.022, 0.032, 0.025, 5, silber, S.metall); });
    kipp(t, P, [0, 0, 0.09]);
  }
  teil(L, 'stumpf', 't', 3, (f) => {   // torn pipe: ragged ring round a dark mouth
    const r = lcg(31), n = 12, hoch = Array.from({ length: n }, () => 0.13 + r() * 0.09);
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, p = (w, q, y) => [Math.cos(w) * q, y, Math.sin(w) * q], h0 = hoch[i], h1 = hoch[(i + 1) % n], m = [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)];
      f.quad(p(a, 0.13, 0.09), p(b, 0.13, 0.09), p(b, 0.135, h1), p(a, 0.135, h0), rot, S.lack, m); f.quad(p(a, 0.095, 0.09), p(b, 0.095, 0.09), p(b, 0.1, h1), p(a, 0.1, h0), dunkel, S.lack, m.map((q) => -q)); f.quad(p(a, 0.1, h0), p(b, 0.1, h1), p(b, 0.135, h1), p(a, 0.135, h0), silber, S.metall, [0, 1, 0]);
    }
    f.zyl(0, 0, 0.088, 0.095, 0.097, 0.097, 12, F('#14161c'), S.lack);
  }, { still: true });
  return L;
}

// --- fruit stand ---------------------------------------------------------------------------------------------------
function frucht(f, x, y, z, r, col) { rund(f, [[0.04 * r, y - r * 0.9], [r * 0.92, y - r * 0.42], [r * 0.82, y + r * 0.58], [0.04 * r, y + r * 0.92]], 7, col, S.lack, x, z); }
function marktstand() {
  const L = [], r = lcg(7), holz = '#a96f3f', gruen = F('#2f8a5a'), creme = F('#f1e6c8'), W = 1.12;
  teil(L, 'brett', 'hst', 15, (f) => { for (let i = 0; i < 4; i++) f.k(-1.15, 1.15, 0, 0.06, -0.5 + i * 0.255, -0.26 + i * 0.255, F(holz, 0.62 + (i % 2) * 0.1), S.holz, 'u'); });
  teil(L, 'tisch', 'hs', 25, (f) => {
    for (const x of [-1.04, 1.04]) for (const [z, h] of [[-0.42, 1.0], [0.42, 0.7]]) f.k(x - 0.06, x + 0.06, 0.06, h, z - 0.06, z + 0.06, F(holz, 0.75), S.holz, 'uo', 0.015);
    for (let i = 0; i < 3; i++) f.k(-1.1, 1.1, 0.2 + i * 0.17, 0.35 + i * 0.17, 0.43, 0.49, F(holz, 0.95 + (i % 2) * 0.14), S.holz);
    dreh(f, 0, 0.84, 0, 0.3, 0, 0, () => { f.k(-1.17, 1.17, -0.06, 0, -0.55, 0.55, F(holz), S.holz); f.k(-1.17, 1.17, -0.06, 0.07, 0.52, 0.58, F(holz, 1.2), S.holz, '', 0.015); });
  });
  const obst = ['#f28a1d', '#d92f2a', '#77b82e', '#f6c927'];
  for (let k = 0; k < 4; k++) teil(L, 'kiste' + k, 'hs', 7, (f) => {
    const x = -0.855 + k * 0.57;
    dreh(f, 0, 0.84, 0, 0.3, 0, 0, () => {
      const c = F(k % 2 ? '#d6a565' : '#c48d52');
      f.k(x - 0.265, x + 0.265, 0, 0.04, -0.45, 0.47, F(holz, 0.6), S.holz);
      f.k(x - 0.265, x + 0.265, 0.03, 0.18, -0.45, -0.4, c, S.holz); f.k(x - 0.265, x + 0.265, 0.03, 0.17, 0.42, 0.47, c, S.holz);
      for (const u of [x - 0.265, x + 0.225]) f.k(u, u + 0.04, 0.03, 0.15, -0.4, 0.42, c, S.holz);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) frucht(f, x + (i - 0.5) * 0.23 + (r() - 0.5) * 0.02, 0.14, -0.27 + j * 0.27, 0.117 + r() * 0.012, F(obst[k], 0.9 + r() * 0.2));
    });
  });
  for (let i = 0; i < 8; i++) teil(L, 'frucht' + i, 'hs', 0.3, (f) => { const k = i >> 1, x = -0.855 + k * 0.57; dreh(f, 0, 0.84, 0, 0.3, 0, 0, () => frucht(f, x + (r() - 0.5) * 0.08, 0.29, i % 2 ? 0.14 : -0.13, 0.105, F(obst[k], 1.05))); });
  const stange = (f, x, z, y0, y1) => f.k(x - 0.045, x + 0.045, y0, y1, z - 0.045, z + 0.045, F('#5a3a28'), S.holz, '', 0.015);
  const Q = [1.15, 2.05, 0.5], schief = [0.02, 0, 0.11];
  teil(L, 'pfosten_hl', 'hs', 4, (f) => stange(f, -W, -0.5, 0.06, 2.17)); teil(L, 'pfosten_hr', 'hs', 4, (f) => stange(f, W, -0.5, 0.06, 2.17)); teil(L, 'pfosten_vr', 'hs', 4, (f) => stange(f, W, 0.53, 0.06, 1.95));
  teil(L, 'pfosten_stumpf', 'hs', 2, (f) => { stange(f, -W, 0.53, 0.06, 1.05); });
  const bruch = teil(L, 'pfosten_oben', 'hs', 2, (f) => stange(f, -W, 0.53, 1.05, 1.95)); bruch.s = [-0.05, -0.14, 0.08, 0.2, 0, 0.32];
  const dach = teil(L, 'markise', 'hs', 12, (f) => {
    const b = 2.4 / 8;
    dreh(f, 0, 2.14, 0.02, 0.2, 0, 0, () => {
      for (let i = 0; i < 8; i++) { const x = -1.2 + i * b, c = i % 2 ? creme : gruen; f.k(x, x + b, 0, 0.055, -0.62, 0.62, c, S.stoff, (i ? 'l' : '') + (i < 7 ? 'r' : '')); platte(f, [[x, 0.04], [x, -0.1], [x + b * 0.2, -0.16], [x + b * 0.5, -0.19], [x + b * 0.8, -0.16], [x + b, -0.1], [x + b, 0.04]], 0.6, 0.635, c, S.stoff); }
    });
  });
  kipp(dach, Q, schief);
  return L;
}

// --- soda machine ---------------------------------------------------------------------------------------------------
function automat() {
  const L = [], cyan = '#1ea4dc', magenta = F('#d8307e'), weiss = F('#f4f1e6'), gelb = F('#ffd23a'), schwarz = F('#10131b'), stahl = F('#8b97a3');
  teil(L, 'korpus', 'hst', 80, (f) => {
    const c = F(cyan);
    f.k(-0.525, -0.445, 0.08, 1.93, -0.425, 0.34, c, S.lack, '', 0.025); f.k(-0.525, 0.525, 1.9, 2.0, -0.425, 0.34, c, S.lack, '', 0.03); f.k(-0.525, 0.525, 0.06, 0.16, -0.425, 0.34, F(cyan, 0.6), S.lack, '', 0.02); f.k(-0.45, 0.525, 0.1, 1.93, -0.425, -0.35, F(cyan, 0.75), S.lack);
    for (const x of [-0.45, 0.38]) for (const z of [-0.36, 0.22]) f.k(x, x + 0.08, 0, 0.07, z, z + 0.1, schwarz, S.metall);
    f.quad([-0.445, 0.16, -0.345], [0.47, 0.16, -0.345], [0.47, 1.9, -0.345], [-0.445, 1.9, -0.345], schwarz, S.lack, [0, 0, 1]);
    const r = lcg(3); for (let j = 0; j < 4; j++) { const y = 0.45 + j * 0.34; f.k(-0.445, 0.47, y, y + 0.03, -0.34, 0.04, F('#3c4450'), S.metall, 'hlr'); for (let i = 0; i < 6; i++) if (r() < 0.6) f.zyl(-0.36 + i * 0.15, -0.1, y + 0.03, y + 0.19, 0.045, 0.045, 7, F(['#d8307e', '#1ea4dc', '#ffd23a', '#e0333f'][r() * 4 | 0], 0.8), S.lack); }
  });
  const seite = teil(L, 'seite', 'hs', 14, (f) => { f.k(0.47, 0.525, 0.16, 1.9, -0.35, 0.34, F(cyan), S.lack, '', 0.015); f.k(0.524, 0.532, 0.6, 1.25, -0.22, 0.2, magenta, S.lack, 'l'); });
  seite.s = [0.025, 0, 0.01, 0, 0.07, -0.02];
  teil(L, 'dellen', 's', 1, (f) => {
    const d = F(cyan, 0.45), h = F(cyan, 1.5);
    dreh(f, -0.527, 1.15, -0.05, 0, -Math.PI / 2, 0, () => { platte(f, [[-0.2, -0.1], [0.02, -0.17], [0.21, 0.04], [0.04, 0.15], [-0.16, 0.09]], 0, 0.006, d, S.lack); platte(f, [[-0.16, 0.09], [0.04, 0.15], [0.21, 0.04], [0.05, 0.19]], 0, 0.008, h, S.lack); });
    dreh(f, -0.527, 0.55, 0.1, 0, -Math.PI / 2, 0, () => platte(f, [[-0.13, 0], [0, -0.09], [0.14, 0.02], [0.01, 0.07]], 0, 0.006, d, S.lack));
  }, { still: true });
  const vorn = (n, m, fn) => { const t = teil(L, n, 'hs', m, fn); kipp(t, [-0.5, 1.95, 0.42], [0.03, 0, -0.085], [0, 0, 0], [-0.005, -0.02, 0.05]); return t; };
  vorn('front_oben', 10, (f) => {
    f.k(-0.51, 0.51, 1.55, 1.95, 0.34, 0.415, magenta, S.lack, '', 0.025);
    const z0 = 0.414, z1 = 0.438, y = 1.63, H = 0.24, t = 0.042, k = (x0, x1, a, b) => f.k(x0, x1, y + a, y + b, z0, z1, weiss, S.lack, 'h');
    let x = -0.39; k(x, x + t, 0, H); k(x + t, x + 0.13, H - t, H); k(x + t, x + 0.11, 0.1, 0.1 + t);
    x = -0.22; k(x, x + t * 1.2, 0, H);
    for (x of [-0.13, 0.05]) { k(x, x + 0.14, H - t, H); k(x, x + 0.14, 0, t); platte(f, [[x, y + t], [x + 0.055, y + t], [x + 0.14, y + H - t], [x + 0.085, y + H - t]], z0, z1, weiss, S.lack); }
    x = 0.25; k(x, x + t * 1.2, 0.085, H); k(x, x + t * 1.2, 0, t * 1.1);
    for (const [u, v, q] of [[0.4, 1.83, 0.035], [0.43, 1.67, 0.022], [-0.45, 1.71, 0.025]]) rohr(f, [u, v, 0.41], 'z', 0.02, q, q, 8, gelb, S.lack, 'o');
  });
  vorn('front_mitte', 12, (f) => {
    f.k(-0.51, 0.51, 0.62, 1.55, 0.34, 0.41, F(cyan, 0.85), S.lack, '', 0.025);
    f.k(-0.45, 0.17, 0.7, 1.47, 0.405, 0.414, F('#173a48'), S.lack, 'h');
    f.k(0.23, 0.46, 0.7, 1.47, 0.405, 0.42, F('#1d2534'), S.lack, 'h', 0.012);
    ['#d8307e', '#ffd23a', '#77d02e', '#f4f1e6'].forEach((c, i) => f.k(0.265, 0.425, 1.3 - i * 0.14, 1.39 - i * 0.14, 0.42, 0.45, F(c), S.lack, 'h', 0.012));
    f.k(0.29, 0.4, 0.75, 0.83, 0.42, 0.428, stahl, S.metall, 'h'); f.k(0.338, 0.352, 0.765, 0.815, 0.428, 0.431, schwarz, S.lack, 'h');
    // a big can and its bubbles
    dreh(f, -0.15, 1.06, 0.43, 0, 0, -0.28, () => { f.k(-0.11, 0.11, -0.22, 0.18, -0.008, 0.012, magenta, S.lack, 'h', 0.03); f.k(-0.09, 0.09, 0.18, 0.22, -0.008, 0.006, stahl, S.metall, 'h'); f.k(-0.11, 0.11, -0.08, 0.03, 0.008, 0.016, weiss, S.lack, 'h'); });
    for (const [u, v, q] of [[-0.36, 0.84, 0.045], [-0.3, 1.28, 0.03], [0.06, 1.36, 0.05], [0.08, 1.2, 0.022], [0.04, 0.82, 0.032], [-0.38, 1.02, 0.02], [-0.04, 1.4, 0.018]]) rohr(f, [u, v, 0.414], 'z', 0.014, q, q, 8, weiss, S.lack, 'o');
  });
  vorn('front_unten', 9, (f) => {
    f.k(-0.51, 0.51, 0.12, 0.62, 0.34, 0.415, F(cyan, 0.7), S.lack, '', 0.025);
    f.k(-0.33, 0.33, 0.21, 0.45, 0.41, 0.425, schwarz, S.lack, 'h'); f.k(-0.29, 0.29, 0.31, 0.43, 0.423, 0.442, F('#3a4250'), S.metall, 'h', 0.01);
    for (const [a, b, c, d] of [[-0.37, 0.37, 0.45, 0.49], [-0.37, 0.37, 0.17, 0.21], [-0.37, -0.33, 0.21, 0.45], [0.33, 0.37, 0.21, 0.45]]) f.k(a, b, c, d, 0.41, 0.45, stahl, S.metall, 'h', 0.01);
    f.k(-0.45, 0.45, 0.53, 0.575, 0.41, 0.43, gelb, S.lack, 'h');
  });
  teil(L, 'licht', 'h', 0.5, (f) => {
    const q = (x0, x1, y0, y1, z, c) => f.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], c, S.leucht, [0, 0, 1]);
    q(-0.43, 0.15, 0.72, 1.45, 0.4155, F('#48c8f0', 0.55)); q(-0.47, 0.47, 1.575, 1.595, 0.4165, F('#ffe9b0', 0.7)); q(-0.47, 0.47, 1.905, 1.925, 0.4165, F('#ffe9b0', 0.7));
  }, { still: true });
  return L;
}

// --- fire extinguisher post ------------------------------------------------------------------------------------------
function loescher() {
  const L = [], stahl = F('#41556b'), rot = F('#de2f2a'), schwarz = F('#1a1d25'), creme = F('#efe5c9'), gelb = F('#f2b134');
  teil(L, 'pfosten', 'hst', 14, (f) => {
    f.k(-0.2, 0.2, 0, 0.05, -0.15, 0.15, F('#2c3a4c'), S.metall, 'u', 0.012); for (const x of [-0.15, 0.15]) for (const z of [-0.1, 0.1]) f.zyl(x, z, 0.05, 0.067, 0.016, 0.013, 6, F('#c9d0d6'), S.metall);
    f.k(-0.045, 0.045, 0.05, 1.12, -0.14, -0.075, stahl, S.metall, 'u', 0.012);
    f.k(-0.17, 0.17, 1.09, 1.35, -0.135, -0.08, creme, S.lack, '', 0.02); f.k(-0.15, 0.15, 1.11, 1.33, -0.082, -0.074, rot, S.lack, 'h'); f.k(-0.135, 0.135, 1.125, 1.315, -0.076, -0.068, creme, S.lack, 'h');
    platte(f, [[-0.04, 1.145], [0.05, 1.145], [0.082, 1.2], [0.05, 1.245], [0.035, 1.215], [0.01, 1.3], [-0.03, 1.235], [-0.062, 1.255], [-0.072, 1.19]], -0.07, -0.062, rot, S.lack);
  });
  teil(L, 'halter', 'hs', 1, (f) => { f.k(-0.125, 0.125, 0.6, 0.65, -0.08, -0.03, gelb, S.metall); f.k(-0.11, 0.11, 0.155, 0.19, -0.08, 0.1, gelb, S.metall, '', 0.008); }, { still: true });
  teil(L, 'halter_krumm', 't', 1, (f) => { dreh(f, -0.03, 0.625, -0.05, 0.2, -0.35, -0.45, () => f.k(-0.12, 0.08, -0.025, 0.025, -0.025, 0.025, gelb, S.metall, '', 0.008)); dreh(f, 0, 0.17, -0.06, 0.6, 0, 0.18, () => f.k(-0.1, 0.11, -0.018, 0.018, 0, 0.14, gelb, S.metall, '', 0.008)); }, { still: true });
  const l = teil(L, 'loescher', 'hs', 9, (f) => {
    const z = 0.025;
    f.zyl(0, z, 0.19, 0.215, 0.09, 0.103, 14, schwarz, S.lack, 'u'); rund(f, [[0.103, 0.215], [0.106, 0.24], [0.106, 0.72], [0.095, 0.77], [0.065, 0.805], [0.035, 0.815]], 14, rot, S.lack, 0, z);
    f.zyl(0, z, 0.42, 0.57, 0.109, 0.109, 14, creme, S.lack, ''); f.k(-0.04, 0.04, 0.46, 0.53, z + 0.103, z + 0.114, rot, S.lack, 'h');
    f.zyl(0, z, 0.81, 0.87, 0.038, 0.034, 8, F('#c9d0d6'), S.metall); f.k(-0.03, 0.03, 0.865, 0.905, z - 0.03, z + 0.03, schwarz, S.lack, '', 0.008);
    f.k(-0.02, 0.13, 0.91, 0.932, z - 0.018, z + 0.018, schwarz, S.lack, '', 0.006); f.stab([0, 0.885, z], [0.12, 0.872, z], 0.024, schwarz, S.lack);
    rohr(f, [0, 0.845, z + 0.03], 'z', 0.015, 0.025, 0.025, 8, creme, S.lack, 'o');
    const h = [[-0.02, 0.855, z], [-0.095, 0.87, z + 0.02], [-0.145, 0.8, z + 0.05], [-0.15, 0.62, z + 0.07], [-0.135, 0.42, z + 0.08], [-0.1, 0.33, z + 0.095]];
    for (let i = 0; i + 1 < h.length; i++) f.stab(h[i], h[i + 1], 0.03, schwarz, S.stoff);
    f.stab([-0.1, 0.34, z + 0.095], [-0.065, 0.27, z + 0.11], 0.048, schwarz, S.lack);
  });
  l.s = [0.035, -0.02, 0.02, 0.04, 0.3, -0.17];
  return L;
}

// --- electric cabinet --------------------------------------------------------------------------------------------------
function stromkasten() {
  const L = [], c = '#4a6272', dunkel = F('#141920'), gelb = F('#ffc928'), stahl = F('#b9c2c8'), schwarz = F('#15181f');
  teil(L, 'kasten', 'hst', 70, (f) => {
    f.k(-0.575, 0.575, 0, 0.12, -0.25, 0.25, F('#a9a294'), S.stein, 'u', 0.025);
    for (const x of [-0.55, 0.49]) f.k(x, x + 0.06, 0.12, 1.39, -0.22, 0.2, F(c), S.lack, 'u', 0.015);
    f.k(-0.49, 0.49, 0.12, 1.39, -0.22, -0.17, F(c, 0.8), S.lack, 'ulr'); f.k(-0.49, 0.49, 0.12, 0.18, -0.17, 0.2, F(c, 0.8), S.lack, 'lr'); f.k(-0.49, 0.49, 1.33, 1.39, -0.17, 0.2, F(c, 0.8), S.lack, 'lr');
    f.k(-0.575, 0.575, 1.39, 1.47, -0.25, 0.25, F(c, 1.15), S.lack, '', 0.03); f.k(-0.5, 0.5, 1.47, 1.5, -0.2, 0.2, F(c, 1.05), S.lack, 'u', 0.012);
    f.quad([-0.49, 0.18, -0.165], [0.49, 0.18, -0.165], [0.49, 1.33, -0.165], [-0.49, 1.33, -0.165], dunkel, S.lack, [0, 0, 1]);
    for (const [x, y, w, h, col] of [[-0.4, 0.95, 0.32, 0.25, '#58636e'], [0.06, 0.86, 0.34, 0.34, '#454e58'], [-0.36, 0.35, 0.26, 0.3, '#6a737c']]) { f.k(x, x + w, y, y + h, -0.165, -0.07, F(col), S.metall, 'h', 0.015); for (let i = 0; i < 3; i++) f.k(x + 0.04 + i * 0.08, x + 0.09 + i * 0.08, y + h * 0.55, y + h * 0.8, -0.07, -0.05, i ? schwarz : F('#d9582c'), S.lack, 'h'); }
    for (const [col, pts] of [['#c9372c', [[-0.25, 0.95], [-0.2, 0.75], [0.05, 0.68], [0.16, 0.86]]], ['#2f7fd0', [[-0.14, 0.95], [-0.05, 0.7], [0.24, 0.6], [0.3, 0.86]]], ['#e8c22f', [[-0.3, 0.65], [-0.02, 0.45], [0.18, 0.4], [0.3, 0.2]]]]) for (let i = 0; i + 1 < pts.length; i++) f.stab([...pts[i], -0.1], [...pts[i + 1], -0.1], 0.026, F(col), S.stoff);
    for (const x of [0.25, 0.37]) rohr(f, [x, 1.43, 0.24], 'z', 0.02, 0.036, 0.036, 10, schwarz, S.lack, 'o');
  });
  const lampe = (n, da, x, col, st) => teil(L, n, da, 0.2, (f) => { rohr(f, [x, 1.43, 0.259], 'z', 0.018, 0.026, 0.017, 10, col, st, 'o'); }, { still: true });
  lampe('lampe_gruen', 'h', 0.25, F('#4dff7a'), S.leucht); lampe('lampe_gruen_aus', 's', 0.25, F('#1f4a2e'), S.lack); lampe('lampe_aus', 'ht', 0.37, F('#4a2020'), S.lack); lampe('lampe_rot', 's', 0.37, F('#ff3a30'), S.leucht);
  const tuer = (n, x0, x1, fn) => teil(L, n, 'hs', 12, (f) => {
    f.k(x0, x1, 0.15, 1.37, 0.2, 0.235, F(c), S.lack, '', 0.012); f.k(x0 + 0.05, x1 - 0.05, 0.21, 1.31, 0.233, 0.245, F(c, 1.1), S.lack, 'h', 0.01);
    for (let i = 0; i < 4; i++) f.k(x0 + 0.13, x1 - 0.13, 0.3 + i * 0.065, 0.33 + i * 0.065, 0.244, 0.249, dunkel, S.lack, 'h'); fn(f);
  });
  const l = tuer('tuer_l', -0.49, -0.004, (f) => { f.k(-0.075, -0.045, 0.7, 0.86, 0.244, 0.25, stahl, S.metall, 'h'); f.k(-0.39, -0.17, 0.98, 1.1, 0.244, 0.249, F('#eee6d0'), S.lack, 'h'); for (let i = 0; i < 2; i++) f.k(-0.36, -0.2, 1.01 + i * 0.045, 1.03 + i * 0.045, 0.248, 0.25, schwarz, S.lack, 'h'); });
  tuer('tuer_r', 0.004, 0.49, (f) => {
    f.k(0.045, 0.075, 0.7, 0.86, 0.244, 0.25, stahl, S.metall, 'h');
    platte(f, [[0.09, 0.87], [0.41, 0.87], [0.25, 1.15]], 0.244, 0.249, schwarz, S.lack); platte(f, [[0.125, 0.89], [0.375, 0.89], [0.25, 1.11]], 0.249, 0.252, gelb, S.lack);
    platte(f, [[0.265, 1.05], [0.215, 0.965], [0.248, 0.965], [0.23, 0.9], [0.29, 0.99], [0.255, 0.99], [0.285, 1.05]], 0.252, 0.255, schwarz, S.lack);
  });
  kipp(l, [-0.49, 0.76, 0.22], [0, -0.75, 0]);
  teil(L, 'russ', 't', 1, (f) => {
    const s = F('#17151a');
    platte(f, [[-0.46, 1.392], [-0.33, 1.34], [-0.26, 1.39], [-0.13, 1.31], [-0.04, 1.392], [0.09, 1.37], [0.13, 1.43], [0, 1.415], [-0.09, 1.46], [-0.2, 1.42], [-0.36, 1.455]], 0.251, 0.253, s, S.putz);
    platte(f, [[0.49, 0.5], [0.55, 0.45], [0.552, 1.2], [0.52, 1.39], [0.42, 1.33], [0.49, 1.15], [0.45, 0.95]], 0.201, 0.204, s, S.putz);
    platte(f, [[-0.45, 0.18], [0.3, 0.18], [0.14, 0.3], [-0.02, 0.24], [-0.2, 0.37], [-0.3, 0.25]], -0.164, -0.161, s, S.putz);
    f.stab([0.12, 0.62, -0.08], [0.3, 0.3, 0.12], 0.026, F('#2f7fd0'), S.stoff); f.stab([-0.1, 0.55, -0.08], [-0.24, 0.14, 0.17], 0.026, F('#c9372c'), S.stoff);
  }, { still: true });
  return L;
}

// --- street lamp (same shape and colours as laterne() in brooklynbau.js) ----------------------------------------------
function laterne() {
  const L = [], c = F('#1f3a33'), gold = F('#c39a3f');
  teil(L, 'fuss', 'hst', 60, (f) => { f.zyl(0, 0, 0, 0.75, 0.2, 0.15, 12, c, S.lack, 'ou'); f.zyl(0, 0, 0, 0.1, 0.23, 0.22, 12, c, S.lack); f.zyl(0, 0, 0.62, 0.68, 0.172, 0.172, 12, gold, S.metall, 'ou'); f.k(-0.055, 0.055, 0.22, 0.46, 0.155, 0.19, F('#2c5046'), S.lack, 'h', 0.012); });
  const mast = (hell) => (f) => {
    f.zyl(0, 0, 0.75, 4.3, 0.075, 0.055, 10, c, S.lack, 'ou'); f.zyl(0, 0, 0.75, 0.86, 0.17, 0.12, 12, gold, S.metall, 'ou');
    f.zyl(0, 0, 4.2, 4.42, 0.06, 0.2, 12, c, S.lack, 'ou'); f.zyl(0, 0, 4.4, 4.45, 0.215, 0.215, 12, gold, S.metall, 'ou');
    f.kugel(0, 4.68, 0, 0.29, 12, hell ? F('#ffe2ad') : F('#4a4c55'), hell ? S.leucht : S.lack);
    f.zyl(0, 0, 4.92, 5.06, 0.15, 0.05, 10, c, S.lack, 'ou'); f.kugel(0, 5.08, 0, 0.042, 8, gold, S.metall);
  };
  for (const [n, da, hell] of [['mast', 'hs', true], ['mastdunkel', '', false]]) kipp(teil(L, n, da, 90, mast(hell), { kippt: true }), [0, 0.75, 0], [0, 0, 0.06]);
  teil(L, 'bruchrand', 't', 2, (f) => {
    const r = lcg(5), n = 10, h = Array.from({ length: n }, () => 0.78 + r() * 0.15);
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, p = (w, q, y) => [Math.cos(w) * q, y, Math.sin(w) * q], j = (i + 1) % n, m = [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)];
      f.quad(p(a, 0.1, 0.75), p(b, 0.1, 0.75), p(b, 0.085, h[j]), p(a, 0.085, h[i]), c, S.lack, m); f.quad(p(a, 0.06, 0.75), p(b, 0.06, 0.75), p(b, 0.075, h[j]), p(a, 0.075, h[i]), F('#7f929c'), S.metall, m.map((q) => -q)); f.quad(p(a, 0.085, h[i]), p(b, 0.085, h[j]), p(b, 0.075, h[j]), p(a, 0.075, h[i]), F('#aebbc2'), S.metall, [0, 1, 0]);
    }
    f.zyl(0, 0, 0.75, 0.756, 0.065, 0.065, 10, F('#10151a'), S.lack);
  }, { still: true });
  return L;
}

// --- wooden door --------------------------------------------------------------------------------------------------------
function holztuer(o = {}) {
  const L = [], w = o.w || 1.7, h = o.h || 2.8, r = lcg(23), W = w / 2, n = 6, b = w / n, eisen = F('#2b3446'), holz = ['#9a5f34', '#ab6d3c', '#8c542f', '#a56a40', '#955a30', '#b0743f'];
  const zacken = (x0, x1, y) => [0, 0.3, 0.55, 0.8, 1].map((q, i) => [x0 + (x1 - x0) * q, y + (i % 2 ? 0.14 : -0.09) * (0.6 + r() * 0.7)]);
  const brett = (n2, da, i, pts) => teil(L, n2, da, 6, (f) => {
    platte(f, pts, -0.045, 0.045, F(holz[i]), S.holz, F(holz[i], 0.72));
    const x = -W + i * b, ys = pts.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
    for (const [u, z0, z1] of [[x + b * 0.3, 0.045, 0.048], [x + b * 0.68, -0.048, -0.045]]) f.k(u, u + 0.012, y0 + 0.2, y1 - 0.25, z0, z1, F(holz[i], 0.68), S.holz, z0 > 0 ? 'h' : 'v');
    if (i === 5 && y0 < 1.1) { for (const z of [1, -1]) { f.k(W - 0.17, W - 0.08, 1.05, 1.33, z > 0 ? 0.045 : -0.055, z > 0 ? 0.055 : -0.045, eisen, S.metall, '', 0.006); rohr(f, [W - 0.125, 1.24, z * 0.05], 'z', z * 0.025, 0.02, 0.02, 8, F('#d8a83c'), S.metall); f.kugel(W - 0.125, 1.24, z * 0.08, 0.035, 10, F('#e8b846'), S.metall); } }
  });
  const g = 0.006, rechteck = (i, y0, y1) => [[-W + i * b + g, y0], [-W + (i + 1) * b - g, y0], [-W + (i + 1) * b - g, y1], [-W + i * b + g, y1]];
  const fertig = [];
  fertig.push(brett('brett0', 'hs', 0, rechteck(0, 0.01, h - 0.01)));
  const teilen = (i, y, n0, da0, n1, da1) => { const x0 = -W + i * b + g, x1 = -W + (i + 1) * b - g, z = zacken(x0, x1, y); fertig.push(brett(n0, da0, i, [[x0, 0.01], [x1, 0.01], ...z.slice().reverse()]), brett(n1, da1, i, [...z, [x1, h - 0.01], [x0, h - 0.01]])); };
  teilen(1, h * 0.6, 'brett1u', 'hs', 'brett1o', 'hs');
  teilen(2, h * 0.36, 'brett2u', 'hs', 'brett2o', 'h');
  fertig.push(brett('brett3', 'h', 3, rechteck(3, 0.01, h - 0.01)));
  teilen(4, h * 0.72, 'brett4u', 'hs', 'brett4o', 'hs');
  fertig.push(brett('brett5', 'hs', 5, rechteck(5, 0.01, h - 0.01)));
  const posen = { brett0: [0, 0, 0.012, 0, 0, 0.012], brett1o: [0.012, -0.02, -0.03, -0.035, 0, -0.035], brett2u: [0, 0, 0.02, 0.07, 0, 0.02], brett4u: [0.012, 0, -0.02, -0.02, 0.06, 0], brett4o: [0.015, -0.05, 0.03, 0.05, 0, 0.07], brett5: [0, 0, 0.01, 0, -0.05, 0] };
  for (const t of fertig) t.s = posen[t.n] || null;
  for (const [n2, y] of [['balken_unten', 0.42], ['balken_oben', h - 0.5]]) teil(L, n2, 'hs', 7, (f) => {
    for (const z of [1, -1]) {
      f.k(-W + 0.02, W - 0.02, y - 0.09, y + 0.09, z > 0 ? 0.043 : -0.07, z > 0 ? 0.07 : -0.043, F('#6e4024'), S.holz, '', 0.01);
      f.k(-W + 0.14, -W + 0.95, y - 0.035, y + 0.035, z > 0 ? 0.069 : -0.079, z > 0 ? 0.079 : -0.069, eisen, S.metall);
      for (let i = 0; i < 6; i++) schraube2(f, -W + 0.23 + i * (w - 0.34) / 5.3, y, z * (i < 3 ? 0.079 : 0.07), z, F('#8b97a8'));
    }
  });
  teil(L, 'angeln', 'hst', 2, (f) => { for (const y of [0.42, h - 0.5]) { f.zyl(-W + 0.035, 0.075, y - 0.12, y + 0.12, 0.028, 0.028, 8, eisen, S.metall, 'ou'); f.k(-W, -W + 0.14, y - 0.05, y + 0.05, 0.047, 0.084, eisen, S.metall, '', 0.008); } });
  teil(L, 'stuempfe', 't', 1, (f) => {
    const c = F('#a96d3e'), k = F('#d9a66b');
    for (const y of [0.42, h - 0.5]) platte(f, [[-W, y - 0.09], [-W + 0.17, y - 0.09], [-W + 0.11, y - 0.01], [-W + 0.2, y + 0.04], [-W, y + 0.09]], -0.04, 0.04, F('#6e4024'), S.holz, k);
    for (let y = 0.7; y < h - 0.4; y += 0.55) { const t = 0.04 + r() * 0.07; platte(f, [[W, y], [W, y + 0.3], [W - t, y + 0.2 + r() * 0.08], [W - 0.02, y + 0.14], [W - t * 0.8, y + 0.05]], -0.04, 0.04, c, S.holz, k); }
    for (let x = -W + 0.1; x < W - 0.2; x += 0.24) { const t = 0.05 + r() * 0.12; platte(f, [[x, h], [x + 0.04, h - t], [x + 0.09, h - 0.03], [x + 0.14, h - t * 0.7], [x + 0.18, h]], -0.04, 0.04, c, S.holz, k); }
  }, { still: true });
  return L;
}
// rivet head on the front (s = 1) or back (s = -1) of a door
function schraube2(f, x, y, z, s, col) { rohr(f, [x, y, z - s * 0.003], 'z', s * 0.014, 0.022, 0.012, 5, col, S.metall, 'o'); }

// --- steel door ------------------------------------------------------------------------------------------------------------
function metalltuer(o = {}) {
  const L = [], w = o.w || 1.7, h = o.h || 2.4, W = w / 2, c = '#56748c', rahmen = F('#3d5468'), niete = F('#aebccb'), schwarz = F('#171b24'), gelb = F('#ffc226');
  teil(L, 'blatt', 'hs', 60, (f) => {
    f.k(-W + 0.01, W - 0.01, 0.01, h - 0.01, -0.04, 0.04, F(c), S.metall, '', 0.012);
    for (const z of [1, -1]) {
      const zk = (a, b) => (z > 0 ? [a, b] : [-b, -a]);
      for (const [x0, x1, y0, y1] of [[-W + 0.03, -W + 0.17, 0.03, h - 0.03], [W - 0.17, W - 0.03, 0.03, h - 0.03], [-W + 0.17, W - 0.17, 0.03, 0.17], [-W + 0.17, W - 0.17, h - 0.17, h - 0.03], [-W + 0.17, W - 0.17, 1.62, 1.74]]) f.k(x0, x1, y0, y1, ...zk(0.038, 0.062), rahmen, S.metall, '', 0.012);
      const x0 = -W + 0.17, x1 = W - 0.17, y0 = 0.36, y1 = 0.6, b = (x1 - x0) / 9;
      f.k(x0, x1, y0, y1, ...zk(0.038, 0.047), gelb, S.lack);
      for (let i = 0; i < 9; i += 2) platte(f, [[x0 + i * b, y0], [x0 + (i + 1) * b, y0], [Math.min(x1, x0 + (i + 1.8) * b), y1], [Math.min(x1, x0 + (i + 0.8) * b), y1]], ...zk(0.047, 0.05), schwarz, S.lack);
      for (let y = 0.1; y < h; y += (h - 0.2) / 5) for (const x of [-W + 0.1, W - 0.1]) schraube2(f, x, y, z * 0.062, z, niete);
      for (let i = 1; i < 5; i++) for (const y of [0.1, h - 0.1, 1.68]) schraube2(f, -W + 0.1 + i * (w - 0.2) / 5, y, z * 0.062, z, niete);
      f.k(-0.4, 0.4, 1.89, 2.07, ...zk(0.038, 0.048), F(c, 1.18), S.metall, '', 0.008); for (let i = 0; i < 3; i++) f.k(-0.32, 0.32, 1.92 + i * 0.05, 1.94 + i * 0.05, ...zk(0.047, 0.05), schwarz, S.lack);
    }
  });
  teil(L, 'schloss', 'hs', 8, (f) => {
    f.k(-0.21, 0.21, 0.92, 1.4, 0.04, 0.11, F('#d8952c'), S.metall, 'h', 0.022);
    rohr(f, [0, 1.23, 0.108], 'z', 0.022, 0.085, 0.075, 14, niete, S.metall, 'o'); rohr(f, [0, 1.245, 0.128], 'z', 0.006, 0.024, 0.024, 8, schwarz, S.lack, 'o'); f.k(-0.012, 0.012, 1.18, 1.24, 0.128, 0.134, schwarz, S.lack, 'h');
    f.k(-0.13, 0.13, 0.99, 1.06, 0.108, 0.135, schwarz, S.lack, 'h', 0.01); for (const x of [-0.16, 0.16]) for (const y of [0.97, 1.35]) schraube(f, x, y, 0.114, 0.022, niete);
  });
  teil(L, 'glut', 's', 1, (f) => {   // the lock is melting
    const a = F('#ff7a1f'), b = F('#ffc23a'), k = F('#ffe9a0');
    platte(f, [[-0.23, 1.06], [-0.19, 0.93], [-0.12, 0.9], [-0.1, 0.72], [-0.065, 0.69], [-0.045, 0.89], [0.03, 0.92], [0.06, 0.8], [0.095, 0.82], [0.11, 0.92], [0.22, 0.97], [0.23, 1.2], [0.19, 1.39], [0.04, 1.43], [-0.16, 1.4], [-0.235, 1.27]], 0.135, 0.142, a, S.leucht);
    platte(f, [[-0.16, 1.08], [-0.07, 0.99], [0.1, 1.02], [0.17, 1.16], [0.11, 1.32], [-0.04, 1.36], [-0.14, 1.27]], 0.142, 0.148, b, S.leucht);
    platte(f, [[-0.075, 1.15], [0.02, 1.09], [0.085, 1.19], [0.035, 1.27], [-0.055, 1.25]], 0.148, 0.153, k, S.leucht);
  }, { still: true });
  teil(L, 'laschen', 'hst', 3, (f) => { for (const y of [0.35, h - 0.35]) for (const s of [-1, 1]) f.k(s < 0 ? -W : W - 0.07, s < 0 ? -W + 0.07 : W, y - 0.11, y + 0.11, -0.075, 0.075, F('#2b3446'), S.metall, '', 0.012); });
  return L;
}

// --- supply container ---------------------------------------------------------------------------------------------------------
function lager() {
  const L = [], petrol = '#2a7079', ocker = F('#d49232'), innen = F('#8fa4a0'), holz = F('#8a5a38'), r = lcg(41);
  teil(L, 'huelle', 'hst', 900, (f) => {
    const c = F(petrol), rippe = F(petrol, 1.18);
    f.k(-1.57, -1.47, 0, 2.6, -1.27, 1.27, c, S.lack, 'ur'); f.k(1.47, 1.57, 0, 2.6, -1.27, 1.27, c, S.lack, 'ul'); f.k(-1.47, 1.47, 0, 2.6, -1.27, -1.17, c, S.lack, 'ulr');
    for (const s of [-1, 1]) f.k(s < 0 ? -1.57 : 0.85, s < 0 ? -0.85 : 1.57, 0, 2.4, 1.17, 1.27, c, S.lack, 'u');
    f.k(-1.57, 1.57, 2.4, 2.6, 1.17, 1.27, ocker, S.lack); f.k(-1.6, 1.6, 2.6, 2.7, -1.3, 1.3, ocker, S.dach, '', 0.025);
    f.quad([-1.47, 0.012, -1.17], [1.47, 0.012, -1.17], [1.47, 0.012, 1.27], [-1.47, 0.012, 1.27], F('#6b6f74'), S.metall, [0, 1, 0]);
    // inside skin in a lighter tone
    for (const s of [-1, 1]) f.quad([s * 1.467, 0, -1.17], [s * 1.467, 0, 1.17], [s * 1.467, 2.6, 1.17], [s * 1.467, 2.6, -1.17], innen, S.putz, [-s, 0, 0]);
    f.quad([-1.47, 0, -1.167], [1.47, 0, -1.167], [1.47, 2.6, -1.167], [-1.47, 2.6, -1.167], innen, S.putz, [0, 0, 1]); f.quad([-1.47, 2.597, -1.17], [1.47, 2.597, -1.17], [1.47, 2.597, 1.17], [-1.47, 2.597, 1.17], F('#647a78'), S.putz, [0, -1, 0]);
    // corrugation
    for (let z = -1.04; z < 1.05; z += 0.29) for (const s of [-1, 1]) f.k(s < 0 ? -1.6 : 1.56, s < 0 ? -1.56 : 1.6, 0.16, 2.46, z - 0.07, z + 0.07, rippe, S.lack, s < 0 ? 'r' : 'l', 0.018);
    for (let x = -1.32; x < 1.4; x += 0.29) f.k(x - 0.07, x + 0.07, 0.16, 2.46, -1.3, -1.26, rippe, S.lack, 'v', 0.018);
    for (const x of [-1.33, -1.09, 1.09, 1.33]) f.k(x - 0.065, x + 0.065, 0.16, 2.32, 1.26, 1.3, rippe, S.lack, 'h', 0.018);
    for (const x of [-1.6, 1.43]) for (const z of [-1.3, 1.13]) f.k(x, x + 0.17, 0, 2.62, z, z + 0.17, ocker, S.lack, 'u', 0.025);
    for (const x of [-0.93, 0.85]) f.k(x, x + 0.08, 0, 2.4, 1.16, 1.3, ocker, S.lack, 'u', 0.015);
    for (let i = 0; i < 6; i++) { const x = -0.7 + i * 0.25; platte(f, [[x, 2.43], [x + 0.11, 2.43], [x + 0.21, 2.57], [x + 0.1, 2.57]], 1.27, 1.278, F('#1b212b'), S.lack); }
    // shelf with crates, lamp
    for (const x of [-1.32, 0, 1.32]) f.k(x - 0.03, x + 0.03, 0, 1.85, -0.78, -0.72, F('#3d4c5c'), S.metall, 'u');
    for (const y of [0.14, 0.82, 1.5]) f.k(-1.4, 1.4, y, y + 0.05, -1.16, -0.7, holz, S.holz);
    for (const y of [0.19, 0.87, 1.55]) for (let x = -1.3; x < 0.95;) { const b = 0.3 + r() * 0.25, hh = 0.26 + r() * 0.24, col = ['#c9872f', '#a96f3f', '#3f8a5a', '#c9452f', '#d6b06a'][r() * 5 | 0]; if (r() < 0.82) { f.k(x, x + b, y, y + hh, -1.13, -0.76, F(col), S.holz, 'hu', 0.018); f.k(x + 0.03, x + b - 0.03, y + hh * 0.4, y + hh * 0.56, -0.762, -0.752, F('#efe5c9'), S.stoff, 'h'); } x += b + 0.08; }
    f.k(-0.35, 0.35, 2.5, 2.6, -0.35, -0.05, F('#2c3a4c'), S.metall, 'o', 0.015); f.k(-0.29, 0.29, 2.47, 2.5, -0.3, -0.1, F('#ffe6b0'), S.leucht, 'o');
  });
  return L;
}

// --- shop window -------------------------------------------------------------------------------------------------------------------
function schaufenster(o = {}) {
  const L = [], w = o.w || 4.6, h = o.h || 2.4, n = o.felder || 3, lack = F(o.farbe || '#5a3420'), hell = F(o.farbe || '#5a3420', 1.35), r = lcg(17);
  const W = w / 2, b = w / n, q = h - 0.58, glas = F('#cfe6ea'), riss = F('#f4fdff');
  // convex cells: the rectangle cut down by the halfway lines to all other seeds
  const zellen = (x0, x1, y0, y1, cols, rows) => {
    const saat = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) saat.push([x0 + (i + 0.15 + r() * 0.7) / cols * (x1 - x0), y0 + (j + 0.15 + r() * 0.7) / rows * (y1 - y0)]);
    return saat.map((p) => {
      let P = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      for (const s of saat) if (s !== p) {
        const d = (v) => (v[0] - (p[0] + s[0]) / 2) * (s[0] - p[0]) + (v[1] - (p[1] + s[1]) / 2) * (s[1] - p[1]), Q = [];
        P.forEach((a, i) => { const c = P[(i + 1) % P.length], da = d(a), dc = d(c); if (da <= 0) Q.push(a); if (da * dc < 0) { const t = da / (da - dc); Q.push([a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t]); } });
        P = Q;
      }
      return P;
    });
  };
  const risse = [];
  for (let k = 0; k < n; k++) {
    const x0 = -W + k * b + (k ? 0.04 : 0), x1 = -W + (k + 1) * b - (k < n - 1 ? 0.04 : 0);
    [...zellen(x0, x1, 0, q - 0.04, 2, 3), ...zellen(x0, x1, q + 0.04, h, 2, 1)].forEach((P, i) => {
      const m = [0, 1].map((a) => P.reduce((s, p) => s + p[a], 0) / P.length), weg = (k === 0 && i === 3) || (k === n - 1 && i === 2);
      teil(L, `scherbe${k}_${i}`, weg ? 'h' : 'hs', 0.5, (f) => platte(f, P.map((p) => [p[0] + (m[0] - p[0]) * 0.004, p[1] + (m[1] - p[1]) * 0.004]), -0.004, 0.004, F('#cfe6ea', 0.94 + r() * 0.12), S.glas), { glas: true });
      P.forEach((a, j) => { const c = P[(j + 1) % P.length], rand = (i, e) => Math.abs(a[i] - e) < 0.01 && Math.abs(c[i] - e) < 0.01; if (![x0, x1].some((e) => rand(0, e)) && ![0, h, q - 0.04, q + 0.04].some((e) => rand(1, e)) && r() < 0.4) risse.push([a, c]); });
    });
  }
  teil(L, 'risse', 's', 0.5, (f) => {
    for (const [a, c] of risse) {
      const dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l < 0.06) continue;
      const nx = -dy / l, ny = dx / l, j = (r() - 0.5) * 0.07, m = [a[0] + dx * 0.5 + nx * j, a[1] + dy * 0.5 + ny * j];
      for (const s of [1, -1]) platte(f, [a, [m[0] + nx * 0.012, m[1] + ny * 0.012], c, [m[0] - nx * 0.012, m[1] - ny * 0.012]], s * 0.007, s * 0.007, riss, S.stein);
    }
  }, { still: true });
  teil(L, 'zacken', 't', 0.5, (f) => {
    const z = (ax, ay, ux, uy, nx, ny, l) => { for (let s = r() * 0.12; s < l - 0.18; s += 0.16 + r() * 0.22) { const br = 0.08 + r() * 0.13, t = 0.04 + r() * 0.1, p = (u, v) => [ax + ux * u + nx * v, ay + uy * u + ny * v]; platte(f, [p(s, 0), p(s + br, 0), p(s + br * (0.2 + r() * 0.6), t)], -0.004, 0.004, glas, S.glas); } };
    z(-W, 0, 1, 0, 0, 1, w); z(-W, h, 1, 0, 0, -1, w); z(-W, 0, 0, 1, 1, 0, h); z(W, 0, 0, 1, -1, 0, h);
  }, { glas: true, still: true });
  const stueck = (name, x0, x1, y0, y1) => teil(L, name, 'hs', 1, (f) => { f.k(x0, x1, y0, y1, -0.06, 0.06, lack, S.lack, '', 0.012); f.k(x0 + (x1 - x0 > 0.1 ? 0.01 : 0.028), x1 - (x1 - x0 > 0.1 ? 0.01 : 0.028), y0 + (y1 - y0 > 0.1 ? 0.01 : 0.028), y1 - (y1 - y0 > 0.1 ? 0.01 : 0.028), -0.066, 0.066, hell, S.lack, 'ulro'); });
  for (let k = 1; k < n; k++) { const x = -W + k * b, m = q * (0.4 + r() * 0.2); stueck(`pfosten${k}a`, x - 0.045, x + 0.045, 0, m); stueck(`pfosten${k}b`, x - 0.045, x + 0.045, m, q - 0.04); stueck(`pfosten${k}c`, x - 0.045, x + 0.045, q + 0.04, h); }
  for (let k = 0; k < n; k++) stueck('riegel' + k, -W + k * b, -W + (k + 1) * b, q - 0.04, q + 0.04);
  return L;
}

// --- soda can, street bin ----------------------------------------------------------------------------------------------------------------
function dose(o = {}) {
  const L = [], c = F(o.farbe || '#e0333f'), silber = F('#c9d0d6');
  teil(L, 'dose', 'h', 0.4, (f) => {
    f.zyl(0, 0, 0, 0.018, 0.052, 0.065, 12, silber, S.metall, 'u'); f.zyl(0, 0, 0.018, 0.177, 0.065, 0.065, 12, c, S.lack, ''); f.zyl(0, 0, 0.075, 0.115, 0.0655, 0.0655, 12, F('#f4f1e6'), S.lack, '');
    f.zyl(0, 0, 0.177, 0.2, 0.065, 0.052, 12, silber, S.metall); f.k(-0.012, 0.012, 0.2, 0.204, -0.006, 0.032, F('#8b97a3'), S.metall, 'u');
  });
  return L;
}
function muelltonne() {
  const L = [], c = '#8399a8', ring = F('#a9b8c4'), r = lcg(9), sack = F('#4c4278');
  const delle = (i, y) => (y > 0.3 && y < 0.55 ? (i === 3 || i === 5 ? 0.9 : i === 4 ? 0.8 : 1) : 1);
  teil(L, 'tonne', 'h', 12, (f) => {
    const ys = [0.06, 0.2, 0.38, 0.5, 0.6, 0.68];
    rund(f, ys.map((y) => [0.235 + y * 0.055, y]), 18, F(c), S.metall, 0, 0, (i, j) => delle(i, ys[j]) * (i % 2 ? 1 : 0.965));
    f.zyl(0, 0, 0, 0.07, 0.255, 0.255, 18, F(c, 0.6), S.metall, 'u'); for (const y of [0.065, 0.56, 0.665]) f.zyl(0, 0, y, y + 0.035, 0.25 + y * 0.055, 0.252 + y * 0.055, 18, ring, S.metall, 'ou');
    // the bag bulging out under the lid
    const q = Array.from({ length: 10 }, () => 0.85 + r() * 0.3);
    rund(f, [[0.24, 0.66], [0.287, 0.73], [0.25, 0.79], [0.13, 0.83], [0.004, 0.84]], 10, sack, S.stoff, 0.012, 0, (i, j) => (j ? q[(i + j * 3) % 10] : 1));
    platte(f, [[0.17, 0.71], [0.25, 0.73], [0.297, 0.58], [0.27, 0.5], [0.22, 0.65]], 0.13, 0.17, sack, S.stoff);
  });
  teil(L, 'deckel', 'h', 3, (f) => {
    dreh(f, -0.012, 0.815, 0, 0.05, 0, 0.11, () => {
      f.zyl(0, 0, -0.01, 0.03, 0.29, 0.285, 18, F(c, 1.15), S.metall, 'u'); rund(f, [[0.285, 0.03], [0.22, 0.06], [0.1, 0.075], [0.004, 0.078]], 18, F(c, 1.1), S.metall);
      f.stab([-0.08, 0.07, 0], [-0.05, 0.115, 0], 0.025, ring, S.metall); f.stab([0.08, 0.07, 0], [0.05, 0.115, 0], 0.025, ring, S.metall); f.k(-0.065, 0.065, 0.1, 0.128, -0.018, 0.018, ring, S.metall, '', 0.008);
    });
  });
  return L;
}

const ARTEN = { hydrant, marktstand, automat, loescher, stromkasten, laterne, holztuer, metalltuer, lager, schaufenster, dose, muelltonne };
export function bauBruch(art, o = {}) {
  if (!ARTEN[art]) throw new Error('bruchformen.js: unknown art ' + art);
  return ARTEN[art](o);
}
