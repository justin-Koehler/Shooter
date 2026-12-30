// Breakable street things. Each one is a list of parts { n, f: Form, da: 'hst', glas, masse, s } (+ still, kippt).
// The two doors have five states instead: h whole, a first damage, s damaged, k critical, t broken.
// Own space: ground y = 0, front to +z, metres. da: states the part is there (h whole, s damaged, t broken); a part that
// goes from one state to the next flies off as a fragment unless it is `still`. s: pose when damaged [dx,dy,dz, rx,ry,rz]
// round the middle of the part's bounding box; or an object with one such pose per state letter, { a, s, k }.
import * as THREE from 'three';
import { Form, F, S, lcg } from './brooklynform.js';

export const BRUCH_MASS = {
  hydrant: { w: 0.5, d: 0.48, h: 0.95 }, marktstand: { w: 2.4, d: 1.2, h: 2.3 }, automat: { w: 1.06, d: 0.88, h: 2.0 },
  loescher: { w: 0.4, d: 0.32, h: 1.35 }, stromkasten: { w: 1.15, d: 0.53, h: 1.5 }, laterne: { w: 0.58, d: 0.58, h: 5.12 },
  holztuer: { w: 1.7, d: 0.14, h: 2.8 }, metalltuer: { w: 1.7, d: 0.18, h: 2.4 }, lager: { w: 3.2, d: 2.6, h: 2.7 },
  schaufenster: { w: 4.6, d: 0.13, h: 2.4 }, dose: { w: 0.13, d: 0.13, h: 0.2 }, muelltonne: { w: 0.6, d: 0.6, h: 0.95 },
  orange: { w: 0.18, d: 0.18, h: 0.22 }, apfel: { w: 0.18, d: 0.18, h: 0.22 }, melone: { w: 0.34, d: 0.34, h: 0.34 }, sack: { w: 0.42, d: 0.4, h: 0.45 },
  pizza: { w: 0.42, d: 0.56, h: 0.38 }, katze: { w: 0.18, d: 0.54, h: 0.38 }, zeitung: { w: 0.35, d: 0.26, h: 0.05 }, preisschild: { w: 0.2, d: 0.03, h: 0.3 },
};

// --- helpers -------------------------------------------------------------------------------------------------------
function teil(L, n, da, masse, fn, mehr) { const f = new Form(); fn(f); const t = { n, f, da, glas: false, masse, s: null, ...mehr }; L.push(t); return t; }
function mitte(f) { const b = new THREE.Box3(), v = new THREE.Vector3(); for (let i = 0; i < f.p.length; i += 3) b.expandByPoint(v.fromArray(f.p, i)); return b.getCenter(new THREE.Vector3()); }
// pose: the part turns with `rot` round the point P (rigid for all parts with the same P), then turns `eigen` on itself and moves by `ab`
function pose(t, P, rot, eigen = [0, 0, 0], ab = [0, 0, 0]) {
  const c = mitte(t.f), p = new THREE.Vector3(...P), q = c.clone().sub(p).applyEuler(new THREE.Euler(...rot)).add(p).sub(c);
  return [q.x + ab[0], q.y + ab[1], q.z + ab[2], rot[0] + eigen[0], rot[1] + eigen[1], rot[2] + eigen[2]];
}
function kipp(t, P, rot, eigen, ab) { t.s = pose(t, P, rot, eigen, ab); }
function lage(t, st, s) { t.s = { ...t.s, [st]: s }; }   // pose for one state letter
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
// price card on a stick, foot at (x, y, z), turned by rx
function schild(f, x, y, z, rx = 0) {
  dreh(f, x, y, z, rx, 0, 0, () => {
    f.k(-0.009, 0.009, 0, 0.19, -0.008, 0.008, F('#c48d52'), S.holz, 'u');
    f.k(-0.1, 0.1, 0.17, 0.3, -0.012, 0.012, F('#c9372c'), S.lack, '', 0.008); f.k(-0.084, 0.084, 0.186, 0.284, 0.011, 0.015, F('#fff6dc'), S.lack, 'h');
    const c = F('#20232c'), q = (a, b, u, v, col = c) => f.k(a, b, u, v, 0.014, 0.018, col, S.lack, 'h');
    q(-0.055, -0.038, 0.204, 0.268); q(-0.068, -0.055, 0.248, 0.262); q(-0.022, -0.008, 0.204, 0.218);   // "1."
    q(0.006, 0.062, 0.254, 0.268, F('#c9372c')); q(0.048, 0.062, 0.229, 0.254, F('#c9372c')); q(0.006, 0.062, 0.229, 0.242, F('#c9372c')); q(0.006, 0.02, 0.204, 0.229, F('#c9372c')); q(0.02, 0.062, 0.204, 0.218, F('#c9372c'));   // "2"
  });
}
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
  for (let i = 0; i < 2; i++) teil(L, 'preis' + i, 'hs', 0.2, (f) => dreh(f, 0, 0.84, 0, 0.3, 0, 0, () => schild(f, i ? 0.285 : -0.855, 0.16, 0.4, -0.3)));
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
    let x = -0.43; k(x, x + t, 0, H); k(x + t, x + 0.12, H - t, H); k(x + t, x + 0.105, 0.1, 0.1 + t);
    x = -0.28; k(x, x + t * 1.2, 0, H);
    for (x of [-0.2, -0.04]) { k(x, x + 0.13, H - t, H); k(x, x + 0.13, 0, t); platte(f, [[x, y + t], [x + 0.055, y + t], [x + 0.13, y + H - t], [x + 0.075, y + H - t]], z0, z1, weiss, S.lack); }
    x = 0.12; k(x + 0.05, x + 0.05 + t * 1.1, 0, 0.12);   // Y
    for (const q of [-1, 1]) { const m = x + 0.072; platte(f, [[m - 0.022, y + 0.105], [m + 0.022, y + 0.105], [m + q * 0.072 + 0.023, y + H], [m + q * 0.072 - 0.023, y + H]], z0, z1 - 0.001 * (q + 1), weiss, S.lack); }
    x = 0.305; k(x, x + t * 1.2, 0.085, H); k(x, x + t * 1.2, 0, t * 1.1);
    for (const [u, v, q] of [[0.42, 1.85, 0.032], [0.43, 1.67, 0.024], [-0.465, 1.71, 0.02]]) rohr(f, [u, v, 0.41], 'z', 0.02, q, q, 8, gelb, S.lack, 'o');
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
  teil(L, 'kabelenden', 't', 0.5, (f) => {
    const kupfer = F('#e08a4a');
    for (const [col, p] of [['#e8c22f', [[0.2, 0.9, -0.1], [0.24, 0.8, 0.14], [0.21, 0.6, 0.25], [0.15, 0.52, 0.27]]], ['#c9372c', [[-0.26, 0.96, -0.1], [-0.3, 0.86, 0.16], [-0.34, 0.66, 0.24], [-0.31, 0.5, 0.26]]], ['#2f7fd0', [[-0.02, 0.8, -0.14], [0.0, 0.66, 0.1], [0.05, 0.44, 0.23], [0.02, 0.34, 0.28]]]]) {
      for (let i = 0; i + 1 < p.length; i++) f.stab(p[i], p[i + 1], 0.032, F(col), S.stoff);
      const [a, b] = p.slice(-2), d = b.map((q, i) => q - a[i]), l = Math.hypot(...d);
      for (const u of [-0.022, 0, 0.022]) f.stab(b, [b[0] + d[0] / l * 0.06 + u, b[1] + d[1] / l * 0.06, b[2] + d[2] / l * 0.06], 0.01, kupfer, S.metall);
    }
  }, { still: true });
  teil(L, 'sicherungen', 't', 0.5, (f) => {
    for (const x of [0.14, 0.31]) {
      platte(f, [[x - 0.085, 0.93], [x - 0.04, 0.875], [x + 0.02, 0.89], [x + 0.08, 0.93], [x + 0.055, 1.0], [x + 0.075, 1.07], [x, 1.045], [x - 0.06, 1.06], [x - 0.05, 0.99]], -0.069, -0.066, F('#17151a'), S.putz);
      f.zyl(x, -0.035, 0.89, 0.915, 0.03, 0.03, 8, F('#8b97a3'), S.metall, 'ou'); f.zyl(x, -0.035, 0.915, 0.945, 0.028, 0.026, 8, F('#d8cfb4'), S.lack, '');
      f.zyl(x, -0.035, 0.945, 0.985, 0.022, 0.03, 8, F('#ff7a1f'), S.leucht, ''); f.zyl(x, -0.035, 0.985, 1.01, 0.028, 0.026, 8, F('#3a2a24'), S.lack); f.zyl(x, -0.035, 1.01, 1.025, 0.02, 0.02, 8, F('#8b97a3'), S.metall);
      platte(f, [[x - 0.012, 0.95], [x + 0.006, 0.966], [x - 0.004, 0.97], [x + 0.014, 0.992], [x - 0.018, 0.968], [x - 0.006, 0.966]], -0.004, -0.003, F('#ffe9a0'), S.leucht);
    }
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
  // the felled mast: same length along the axis, bent at 55 % of its height, the globe smashed
  const krumm = (f) => {
    const Y = 0.75 + 0.55 * (5.122 - 0.75), R = 0.075 - 0.02 * (Y - 0.75) / 3.55, glas = F('#4a4c55'), innen = F('#2c2e36');
    f.zyl(0, 0, 0.75, Y, 0.075, R, 10, c, S.lack, 'ou'); f.zyl(0, 0, 0.75, 0.86, 0.17, 0.12, 12, gold, S.metall, 'ou'); f.kugel(0, Y, 0, R * 1.25, 8, c, S.lack);
    dreh(f, 0, Y, 0, 0, 0, 0.35, () => {
      const y = (q) => q - Y;
      f.zyl(0, 0, 0, y(4.3), R, 0.055, 10, c, S.lack, 'ou'); f.zyl(0, 0, y(4.2), y(4.42), 0.06, 0.2, 12, c, S.lack, 'ou'); f.zyl(0, 0, y(4.4), y(4.45), 0.215, 0.215, 12, gold, S.metall, 'ou');
      // jagged rest of the bowl, two skins
      const n = 12, r = lcg(13), hoch = Array.from({ length: n }, (_, i) => (i % 2 ? 4.5 + r() * 0.07 : 4.63 + r() * 0.17));
      const p = (i, h, q = 1) => { const a = i / n * 6.2832, u = Math.sqrt(Math.max(0, 0.29 * 0.29 - (h - 4.68) ** 2)) * q; return [Math.cos(a) * u, y(h), Math.sin(a) * u]; };
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) / n * 6.2832, m = [Math.cos(a), -0.4, Math.sin(a)], h0 = hoch[i], h1 = hoch[(i + 1) % n];
        for (const [q, col, aus] of [[1, glas, m], [0.93, innen, m.map((v) => -v)]]) { f.quad(p(i, 4.42, q), p(i + 1, 4.42, q), p(i + 1, 4.47, q), p(i, 4.47, q), col, S.lack, aus); f.quad(p(i, 4.47, q), p(i + 1, 4.47, q), p(i + 1, h1, q), p(i, h0, q), col, S.lack, aus); }
        f.quad(p(i, h0), p(i + 1, h1), p(i + 1, h1, 0.93), p(i, h0, 0.93), F('#aab6c4'), S.lack, [0, 1, 0]);
      }
      f.stab([0, y(4.45), 0], [0, y(4.93), 0], 0.035, F('#2c3a4c'), S.metall); f.zyl(0, 0, y(4.45), y(4.56), 0.05, 0.035, 8, F('#8b97a3'), S.metall);
      f.zyl(0, 0, y(4.92), y(5.06), 0.15, 0.05, 10, c, S.lack, 'ou'); f.kugel(0, y(5.08), 0, 0.042, 8, gold, S.metall);
    });
  };
  for (const [n, da, fn] of [['mast', 'hs', mast(true)], ['mastdunkel', '', mast(false)], ['mastkrumm', '', krumm]]) kipp(teil(L, n, da, 90, fn, { kippt: true }), [0, 0.75, 0], [0, 0, 0.06]);
  teil(L, 'kabel', 't', 0.5, (f) => {   // torn supply cables hang out of the stump
    for (const [w, l, col] of [[0.4, 0.5, '#c7352c'], [2.3, 0.38, '#2f3440'], [4.1, 0.58, '#e0a024']]) { let v = null; for (let i = 0; i <= 7; i++) { const u = i / 7, p = [Math.cos(w) * (0.02 + l * u * 0.75), 0.76 + 0.3 * Math.sin(u * 2.6) - 0.42 * u * u, Math.sin(w) * (0.02 + l * u * 0.75)]; if (v) f.stab(v, p, 0.016, F(i === 7 ? '#e8a868' : col), i === 7 ? S.metall : S.lack); v = p; } }
  }, { still: true });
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
  fertig.push(brett('brett0', 'hask', 0, rechteck(0, 0.01, h - 0.01)));
  const teilen = (i, y, n0, da0, n1, da1) => { const x0 = -W + i * b + g, x1 = -W + (i + 1) * b - g, z = zacken(x0, x1, y); fertig.push(brett(n0, da0, i, [[x0, 0.01], [x1, 0.01], ...z.slice().reverse()]), brett(n1, da1, i, [...z, [x1, h - 0.01], [x0, h - 0.01]])); };
  teilen(1, h * 0.6, 'brett1u', 'has', 'brett1o', 'hask');
  teilen(2, h * 0.36, 'brett2u', 'has', 'brett2o', 'ha');
  fertig.push(brett('brett3', 'has', 3, rechteck(3, 0.01, h - 0.01)));
  teilen(4, h * 0.72, 'brett4u', 'hask', 'brett4o', 'ha');
  fertig.push(brett('brett5', 'hask', 5, rechteck(5, 0.01, h - 0.01)));
  for (const [n2, y] of [['balken_unten', 0.42], ['balken_oben', h - 0.5]]) teil(L, n2, 'hask', 7, (f) => {
    for (const z of [1, -1]) {
      f.k(-W + 0.02, W - 0.02, y - 0.09, y + 0.09, z > 0 ? 0.043 : -0.07, z > 0 ? 0.07 : -0.043, F('#6e4024'), S.holz, '', 0.01);
      f.k(-W + 0.14, -W + 0.95, y - 0.035, y + 0.035, z > 0 ? 0.069 : -0.079, z > 0 ? 0.079 : -0.069, eisen, S.metall);
      for (let i = 0; i < 6; i++) schraube2(f, -W + 0.23 + i * (w - 0.34) / 5.3, y, z * (i < 3 ? 0.079 : 0.07), z, F('#8b97a8'));
    }
  });
  const angel = (f, y) => { f.zyl(-W + 0.035, 0.075, y - 0.12, y + 0.12, 0.028, 0.028, 8, eisen, S.metall, 'ou'); f.k(-W, -W + 0.14, y - 0.05, y + 0.05, 0.047, 0.084, eisen, S.metall, '', 0.008); };
  teil(L, 'angel_unten', 'has', 1, (f) => angel(f, 0.42)); teil(L, 'angel_oben', 'hask', 1, (f) => angel(f, h - 0.5));
  // what stays in the frame of a torn hinge: half the barrel and a bent, ripped strap
  const abriss = (n2, da, y) => teil(L, n2, da, 0.5, (f) => {
    f.zyl(-W + 0.035, 0.075, y - 0.12, y - 0.01, 0.028, 0.028, 8, eisen, S.metall, 'ou');
    dreh(f, -W + 0.035, y - 0.04, 0.085, 0, -0.5, -0.5, () => platte(f, [[0, -0.035], [0.075, -0.035], [0.05, -0.008], [0.095, 0.012], [0.055, 0.035], [0, 0.035]], -0.01, 0.01, eisen, S.metall));
    for (const [u, v] of [[0.025, 0.06], [0.07, -0.08]]) f.stab([-W, y + v, 0.07], [-W + u, y + v + 0.035, 0.11], 0.018, F('#8b97a8'), S.metall);
  }, { still: true });
  abriss('angel_unten_ab', 'kt', 0.42); abriss('angel_oben_ab', 't', h - 0.5);
  // wounds: fresh gouges (from state a) and cracks (from s); each sits on a board and moves with it
  const von = (n2) => fertig.find((t) => t.n === n2), wunden = [];
  const wunde = (name, auf, ab, fn) => { const b = von(auf), t = teil(L, name, [...b.da].filter((q) => ab.includes(q)).join(''), 0.1, fn, { still: true }); wunden.push([t, b]); };
  const xAuf = (i, q) => -W + (i + q) * b;
  [['brett0', 0, 0.55, 0.53, -0.25, 1], ['brett1o', 1, 0.45, 0.7, 0.2, 0.75], ['brett3', 3, 0.5, 0.55, -0.12, 1.15], ['brett4u', 4, 0.55, 0.31, 0.3, 0.9], ['brett5', 5, 0.45, 0.66, -0.35, 0.7], ['brett2u', 2, 0.5, 0.25, 0.15, 0.85]].forEach(([auf, i, u, v, a, g], nr) => wunde('kerbe' + nr, auf, 'ask', (f) => {
    for (const z of [1, -1]) dreh(f, xAuf(i, u), h * v, z * 0.048, 0, 0, a * z, () => {
      const m = nr % 2 ? -1 : 1, q = (pts, t, col) => platte(f, pts.map(([x, y]) => [x * m * g, y * g]), z > 0 ? 0 : -t, z > 0 ? t : 0, col, S.holz);
      q([[-0.028, -0.06], [-0.04, 0.04], [-0.012, 0.075], [-0.006, 0.19], [0.014, 0.085], [0.044, 0.05], [0.03, -0.03], [0.038, -0.09], [0.012, -0.075], [0.004, -0.16], [-0.012, -0.08]], 0.004, F('#e6b97c'));
      q([[-0.01, -0.07], [-0.022, 0.025], [-0.004, 0.11], [0.008, 0.035], [0.022, 0.02], [0.008, -0.03]], 0.007, F('#7a4622'));
      f.stab([0.018 * m * g, 0.04 * g, z * 0.006], [0.05 * m * g, 0.17 * g, z * 0.035], 0.02 * g, F('#f2d09a'), S.holz, 0.008);
      if (nr % 3 !== 1) f.stab([-0.022 * m * g, -0.05 * g, z * 0.006], [-0.05 * m * g, -0.13 * g, z * 0.024], 0.014 * g, F('#f2d09a'), S.holz, 0.007);
    });
  }));
  [['brett0', 0, 0.45, 0.4, 1], ['brett3', 3, 0.55, 0.3, -1], ['brett4u', 4, 0.45, 0.52, 1], ['brett5', 5, 0.55, 0.86, -1], ['brett1o', 1, 0.6, 0.88, 1]].forEach(([auf, i, u, v, q], nr) => wunde('riss' + nr, auf, 'sk', (f) => {
    const x = xAuf(i, u), y = h * v, pts = [[0, -0.24], [0.04, -0.12], [0.005, -0.03], [0.055, 0.09], [0.03, 0.24]];
    for (const z of [1, -1]) for (let k = 0; k + 1 < pts.length; k++) { const [a, c] = [pts[k], pts[k + 1]], br = (j) => 0.004 + 0.013 * Math.min(1, Math.min(j, 4 - j) / 1.5); platte(f, [[x + q * a[0] - br(k), y + a[1]], [x + q * a[0] + br(k), y + a[1]], [x + q * c[0] + br(k + 1), y + c[1]], [x + q * c[0] - br(k + 1), y + c[1]]], z * 0.05, z * 0.05, F('#341a0c'), S.holz); }
  }));
  // s: single boards work loose
  const locker = { brett0: [0, 0, 0.012, 0, 0, 0.012], brett1u: [-0.008, -0.01, 0.02, 0.04, 0, -0.022], brett1o: [0.012, -0.02, -0.03, -0.035, 0, -0.035], brett2u: [0, 0, 0.02, 0.07, 0, 0.02], brett3: [0.006, -0.015, -0.015, 0, 0.09, 0.012], brett4u: [0.012, 0, -0.02, -0.02, 0.06, 0], brett5: [0, 0, 0.01, 0, -0.05, 0] };
  for (const t of fertig) if (locker[t.n] && t.da.includes('s')) lage(t, 's', locker[t.n]);
  for (const [t, br] of wunden) if (br.s?.s && t.da.includes('s')) { const [dx, dy, dz, ...rot] = br.s.s, m = mitte(br.f); lage(t, 's', pose(t, m.toArray(), rot, [0, 0, 0], [dx, dy, dz])); }
  // k: the lower hinge is torn, what is left of the door hangs on the upper one
  for (const t of L) if (t.da.includes('k') && t.n !== 'angel_unten_ab') lage(t, 'k', pose(t, [-W + 0.035, h - 0.5, 0.075], [0.035, 0, -0.078], [0, 0, 0], [0.095, 0.06, 0]));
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
  // loose bolts: [name, x, y, states]
  const bolzen = [[-0.39, 1.68, 'ha'], [0.18, h - 0.1, 'ha'], [0.39, 1.68, 'has'], [-0.18, 0.1, 'has'], [-0.18, h - 0.1, 'hask'], [0.18, 0.1, 'hask']].map(([u, y, da], i) => ['bolzen' + i, u * w, y, da]);
  teil(L, 'blatt', 'hask', 60, (f) => {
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
    for (const [, x, y] of bolzen) rohr(f, [x, y, 0.06], 'z', 0.004, 0.028, 0.028, 8, schwarz, S.lack, 'o');   // the holes under the bolts
  });
  for (const [n, x, y, da] of bolzen) teil(L, n, da, 0.3, (f) => { rohr(f, [x, y, 0.062], 'z', 0.012, 0.047, 0.047, 10, F('#8b97a3'), S.metall, 'o'); rohr(f, [x, y, 0.072], 'z', 0.026, 0.035, 0.027, 6, F('#dbe4ec'), S.metall, 'o'); });
  teil(L, 'schloss', 'has', 8, (f) => {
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
  teil(L, 'glimmen', 'a', 0.5, (f) => {   // first damage: the keyhole starts to glow
    const ring = (q, z, col) => platte(f, Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.2832, r = q * (i % 2 ? 0.82 : 1.1); return [Math.cos(a) * r, 1.23 + Math.sin(a) * r]; }), z, z + 0.002, col, S.leucht);
    ring(0.068, 0.135, F('#ff7a1f')); ring(0.043, 0.137, F('#ffd23a'));
    platte(f, [[-0.008, 1.195], [0.008, 1.195], [0.013, 1.245], [0.0, 1.262], [-0.013, 1.245]], 0.14, 0.141, F('#5a2408'), S.lack);
    for (const [x, y] of [[-0.12, 1.11], [0.11, 1.16]]) platte(f, [[x - 0.018, y], [x, y - 0.028], [x + 0.016, y + 0.006], [x, y + 0.016]], 0.112, 0.115, F('#ff7a1f'), S.leucht);
  }, { still: true });
  // top right corner bent forward: crumpled facets in two tones, front and back
  teil(L, 'delle', 'sk', 1, (f) => {
    for (const z of [1, -1]) {
      const p = (x, y, d) => [W - x, h - y, z * (0.064 + d)], A = p(0.0, 0.66, 0), B = p(0.56, 0.0, 0), E = p(0.0, 0.0, z > 0 ? 0.15 : 0.0), M = p(0.22, 0.26, z > 0 ? 0.015 : 0.03), N = p(0.0, 0.3, 0.085), O = p(0.27, 0.0, 0.075);
      for (const [a, b, c, k] of [[A, M, N, 0.62], [N, M, E, 1.45], [E, M, O, 0.8], [O, M, B, 1.25], [A, B, M, 0.5]]) f.dreieck(a, b, c, F('#56748c', k), S.metall, [0, 0, z]);
    }
    // two hammered dents: a ring of facets, lit from above, shaded below
    for (const [x, y, q] of [[-0.3, 0.8, 0.17], [0.36, 1.5, 0.11]]) for (const z of [1, -1]) for (let i = 0; i < 7; i++) {
      const p = (k) => { const a = k / 7 * 6.2832, r = q * (k % 7 % 2 ? 0.72 : 1); return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.75, z * 0.0415]; };
      f.dreieck([x + 0.02, y - 0.01, z * 0.043], p(i), p(i + 1), F('#56748c', 1 - 0.5 * Math.sin((i + 0.5) / 7 * 6.2832)), S.metall, [0, 0, z]);
    }
  }, { still: true });
  teil(L, 'loch', 'k', 1, (f) => {   // where the lock was
    platte(f, [[-0.2, 0.94], [-0.06, 0.9], [0.08, 0.95], [0.21, 0.92], [0.18, 1.1], [0.22, 1.28], [0.17, 1.41], [0.02, 1.36], [-0.19, 1.4], [-0.17, 1.22], [-0.22, 1.08]], 0.041, 0.047, F('#aebccb'), S.metall);
    platte(f, [[-0.16, 0.98], [-0.05, 0.95], [0.08, 0.99], [0.16, 0.97], [0.14, 1.12], [0.17, 1.27], [0.13, 1.36], [0.01, 1.31], [-0.15, 1.35], [-0.13, 1.21], [-0.17, 1.08]], 0.047, 0.05, F('#14161c'), S.lack);
    for (const [x, y] of [[-0.15, 1.33], [0.15, 1.0], [-0.1, 0.97]]) platte(f, [[x - 0.03, y - 0.012], [x + 0.02, y - 0.025], [x + 0.035, y + 0.015], [x - 0.008, y + 0.022]], 0.05, 0.053, F('#ff7a1f'), S.leucht);
    for (const [c, x] of [['#c9372c', -0.05], ['#e8c22f', 0.05]]) { f.stab([x, 1.2, 0.04], [x * 1.6, 1.12, 0.12], 0.022, F(c), S.stoff); f.stab([x * 1.6, 1.12, 0.12], [x * 2, 1.0, 0.11], 0.022, F(c), S.stoff); }
  }, { still: true });
  // frame: catches on the right, two hinges on the left that give way one after the other
  const lasche = (f, x, y) => f.k(x, x + 0.07, y - 0.11, y + 0.11, -0.075, 0.075, F('#2b3446'), S.metall, '', 0.012);
  teil(L, 'laschen', 'haskt', 3, (f) => { for (const y of [0.35, h - 0.35]) lasche(f, W - 0.07, y); });
  for (const [n, da, y] of [['angel_unten', 'has', 0.35], ['angel_oben', 'hask', h - 0.35]]) teil(L, n, da, 2, (f) => {
    lasche(f, -W, y); f.k(-W + 0.02, -W + 0.34, y - 0.055, y + 0.055, 0.06, 0.082, F('#2b3446'), S.metall, '', 0.008); f.zyl(-W + 0.045, 0.095, y - 0.13, y + 0.13, 0.038, 0.038, 10, F('#39455c'), S.metall, 'ou');
    for (const x of [0.15, 0.27]) schraube2(f, -W + x, y, 0.082, 1, niete);
  });
  const rest = (n, da, y) => teil(L, n, da, 0.5, (f) => {
    lasche(f, -W, y); f.zyl(-W + 0.045, 0.095, y - 0.13, y - 0.02, 0.038, 0.038, 10, F('#39455c'), S.metall, 'ou');
    dreh(f, -W + 0.05, y - 0.05, 0.09, 0, -0.5, -0.55, () => platte(f, [[0, -0.045], [0.12, -0.045], [0.08, -0.01], [0.14, 0.015], [0.085, 0.045], [0, 0.045]], -0.012, 0.012, F('#2b3446'), S.metall));
  }, { still: true });
  rest('angel_unten_ab', 'kt', 0.35); rest('angel_oben_ab', 't', h - 0.35);
  teil(L, 'naht', 'k', 0.5, (f) => {   // overheated welds round the last hinge
    const y = h - 0.35, a = F('#ff7a1f'), b = F('#ffd23a');
    for (const [pts, c] of [[[[-W + 0.08, y + 0.075], [-W + 0.16, y + 0.1], [-W + 0.22, y + 0.07], [-W + 0.33, y + 0.085], [-W + 0.33, y + 0.06], [-W + 0.21, y + 0.045], [-W + 0.15, y + 0.072], [-W + 0.08, y + 0.052]], a], [[[-W + 0.09, y - 0.055], [-W + 0.18, y - 0.082], [-W + 0.26, y - 0.06], [-W + 0.35, y - 0.075], [-W + 0.26, y - 0.095], [-W + 0.17, y - 0.11], [-W + 0.09, y - 0.08]], a]]) platte(f, pts, 0.085, 0.09, c, S.leucht);
    for (const dy of [0.075, -0.085]) f.k(-W + 0.13, -W + 0.27, y + dy - 0.007, y + dy + 0.007, 0.089, 0.094, b, S.leucht, 'h');
    f.zyl(-W + 0.045, 0.095, y + 0.128, y + 0.16, 0.042, 0.03, 10, b, S.leucht); f.zyl(-W + 0.045, 0.095, y - 0.16, y - 0.128, 0.03, 0.042, 10, a, S.leucht, 'u');
  }, { still: true });
  // k: the leaf hangs on the upper hinge
  for (const t of L) if (t.da.includes('k') && !['laschen', 'angel_unten_ab'].includes(t.n)) lage(t, 'k', pose(t, [-W + 0.045, h - 0.35, 0.095], [0.02, 0, -0.115], [0, 0, 0], [0.11, 0.1, 0]));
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
    const z = (ax, ay, ux, uy, nx, ny, l) => { for (let s = r() * 0.12; s < l - 0.4; s += 0.15 + r() * 0.2) { const br = 0.14 + r() * 0.26, t = r() < 0.22 ? 0.32 + r() * 0.3 : 0.09 + r() * 0.16, p = (u, v) => [ax + ux * u + nx * v, ay + uy * u + ny * v]; platte(f, [p(s, 0), p(s + br, 0), p(s + br * (0.2 + r() * 0.6), t)], -0.004, 0.004, glas, S.glas); } };
    z(-W, 0, 1, 0, 0, 1, w); z(-W, h, 1, 0, 0, -1, w); z(-W, 0, 0, 1, 1, 0, h); z(W, 0, 0, 1, -1, 0, h);
  }, { glas: true, still: true });
  const stueck = (name, x0, x1, y0, y1) => teil(L, name, 'hs', 1, (f) => { f.k(x0, x1, y0, y1, -0.06, 0.06, lack, S.lack, '', 0.012); f.k(x0 + (x1 - x0 > 0.1 ? 0.01 : 0.028), x1 - (x1 - x0 > 0.1 ? 0.01 : 0.028), y0 + (y1 - y0 > 0.1 ? 0.01 : 0.028), y1 - (y1 - y0 > 0.1 ? 0.01 : 0.028), -0.066, 0.066, hell, S.lack, 'ulro'); });
  for (let k = 1; k < n; k++) { const x = -W + k * b, m = q * (0.4 + r() * 0.2); stueck(`pfosten${k}a`, x - 0.045, x + 0.045, 0, m); stueck(`pfosten${k}b`, x - 0.045, x + 0.045, m, q - 0.04); stueck(`pfosten${k}c`, x - 0.045, x + 0.045, q + 0.04, h); }
  for (let k = 0; k < n; k++) stueck('riegel' + k, -W + k * b, -W + (k + 1) * b, q - 0.04, q + 0.04);
  return L;
}

// --- soda can, street bin ----------------------------------------------------------------------------------------------------------------
function dose(o = {}) {
  const L = [], c = F(o.farbe || '#e0333f'), band = F(o.band || '#f4f1e6'), silber = F('#c9d0d6'), R = 0.065;
  teil(L, 'dose', 'h', 0.4, (f) => {
    f.zyl(0, 0, 0, 0.018, 0.052, R, 12, silber, S.metall, 'u'); f.zyl(0, 0, 0.018, 0.177, R, R, 12, c, S.lack, '');
    // the flavour band runs slanting round the can, bubbles sit beside it
    const p = (a, y, q = 0.0008) => [Math.cos(a) * (R + q), y, Math.sin(a) * (R + q)], schraeg = (a) => 0.095 + 0.035 * Math.sin(a - 1.57);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, b = (i + 1) / 12 * 6.2832, m = (a + b) / 2; f.quad(p(a, schraeg(a) - 0.023), p(b, schraeg(b) - 0.023), p(b, schraeg(b) + 0.023), p(a, schraeg(a) + 0.023), band, S.lack, [Math.cos(m), 0, Math.sin(m)]); }
    for (const [w, y, q] of [[1.25, 0.147, 0.017], [1.9, 0.165, 0.009], [4.4, 0.052, 0.014]]) for (let i = 0; i < 6; i++) { const u = (k) => p(w + Math.cos(k / 6 * 6.2832) * q / R, y + Math.sin(k / 6 * 6.2832) * q, 0.0022); f.dreieck(p(w, y, 0.0026), u(i), u(i + 1), band, S.lack, [Math.cos(w), 0, Math.sin(w)]); }
    f.zyl(0, 0, 0.177, 0.2, R, 0.052, 12, silber, S.metall); f.k(-0.012, 0.012, 0.2, 0.204, -0.006, 0.032, F('#8b97a3'), S.metall, 'u');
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

// --- loose goods: fruit, rubbish bag, pizza, cat, newspaper, price sign ----------------------------------------------------
function blatt(f, a, b, c, d) { const col = F('#4f9a34'); f.quad(a, b, c, d, col, S.stoff, [0, 1, 0]); f.quad(a, d, c, b, F('#3c7d28'), S.stoff, [0, -1, 0]); }
function kernobst(col, prof, stiel) {
  return (f) => {
    rund(f, prof, 9, col, S.lack);
    const y = prof.at(-1)[1]; f.stab([0, y - 0.01, 0], [0.008, y + stiel, 0], 0.012, F('#5a3a28'), S.holz);
    blatt(f, [0.006, y + 0.012, 0], [0.038, y + 0.028, 0.026], [0.082, y + 0.016, 0.008], [0.044, y + 0.022, -0.02]);
  };
}
function orange() { const L = []; teil(L, 'orange', 'h', 0.2, kernobst(F('#f58a14'), [[0.004, 0], [0.066, 0.025], [0.09, 0.09], [0.066, 0.155], [0.012, 0.18]], 0.018)); return L; }
function apfel(o = {}) { const L = []; teil(L, 'apfel', 'h', 0.2, kernobst(F(o.farbe || '#d92f2a'), [[0.004, 0.014], [0.042, 0], [0.078, 0.042], [0.09, 0.112], [0.068, 0.168], [0.03, 0.176], [0.004, 0.16]], 0.05)); return L; }
// part of a ball round (0, y, 0): angle a0..a1 round the upright axis, from pole angle t0 to t1
function schale(f, y, r, a0, a1, t0, t1, n, col, st) {
  const i0 = f.s.length;
  for (let j = 0; j <= n; j++) for (const a of [a0, a1]) { const t = t0 + (t1 - t0) * j / n, q = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]; f._ecke([q[0] * r, y + q[1] * r, q[2] * r], q, col, st); }
  for (let j = 0; j < n; j++) { const a = i0 + j * 2; f.i.push(a, a + 1, a + 3, a, a + 3, a + 2); }
}
function melone() {
  const L = [], R = 0.17, hell = F('#6cbb3c'), dunkel = F('#1f6a2c');
  // stripes: wide light and narrow dark slices in turn
  const streifen = (f, y, t0, t1, n) => { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832; schale(f, y, R, a, a + 0.43, t0, t1, n, hell, S.lack); schale(f, y, R, a + 0.43, a + 0.698, t0, t1, n, dunkel, S.lack); } };
  teil(L, 'melone', 'h', 3, (f) => { streifen(f, R, 0, Math.PI, 7); f.stab([0, 2 * R - 0.008, 0], [0.012, 2 * R + 0.02, 0.004], 0.018, F('#7a6a2c'), S.holz); });
  for (const s of [0, 1]) teil(L, 'haelfte' + s, 't', 1.5, (f) => {
    const x = s ? 0.185 : -0.185;
    dreh(f, x, 0.155, 0, 0.3, s ? 0.5 : -0.3, s ? -0.24 : 0.24, () => {
      streifen(f, 0, Math.PI / 2, Math.PI, 4);
      const n = 18, p = (i, q, y) => { const a = i / n * 6.2832; return [Math.cos(a) * q, y, Math.sin(a) * q]; };
      for (let i = 0; i < n; i++) {
        for (const [q0, q1, c] of [[0.85 * R, R, F('#e9f4cf')], [0, 0.85 * R, F('#ee3b45')]]) f.quad(p(i, q0, 0), p(i + 1, q0, 0), p(i + 1, q1, 0), p(i, q1, 0), c, S.lack, [0, 1, 0]);
      }
      for (let i = 0; i < 11; i++) { const a = i * 2.4 + s, q = R * (i % 2 ? 0.62 : 0.38), u = Math.cos(a), v = Math.sin(a), m = (k, l) => [u * (q + k) - v * l, 0.003, v * (q + k) + u * l]; f.quad(m(-0.014, 0), m(0, 0.008), m(0.016, 0), m(0, -0.008), F('#1d1216'), S.lack, [0, 1, 0]); }
    });
  });
  return L;
}
function sack() {
  const L = [], c = F('#43346e'), falte = F('#57468c'), r = lcg(27);
  teil(L, 'sack', 'h', 2, (f) => {
    const q = Array.from({ length: 11 }, () => 0.86 + r() * 0.28), rad = (i, j) => (j && j < 6 ? q[(i + j * 3) % 11] : 1);
    rund(f, [[0.004, 0.004], [0.15, 0], [0.205, 0.07], [0.19, 0.17], [0.13, 0.27], [0.06, 0.33], [0.032, 0.355]], 11, c, S.stoff, 0, 0, rad);
    f.zyl(0, 0, 0.345, 0.375, 0.038, 0.038, 8, F('#e8c22f'), S.stoff, 'ou');   // the tie
    for (const s of [-1, 1]) {
      const a = [s * 0.012, 0.37, 0], b = [s * 0.1, 0.45, 0.02], o = [s * 0.035, 0.45, -0.035], u = [s * 0.085, 0.385, 0.03];
      for (const z of [1, -1]) { f.dreieck(a, o, b, falte, S.stoff, [-s * z, z, z]); f.dreieck(a, b, u, c, S.stoff, [s * z, -z, z]); }
    }
  });
  return L;
}
function pizza() {
  const L = [], pappe = F('#d9a868'), innen = F('#f0d29a'), rot = F('#c9372c');
  teil(L, 'pizza', 'h', 0.8, (f) => {
    const z = 0.07;   // the open lid leans back, so the tray sits forward
    f.k(-0.21, 0.21, 0, 0.012, z - 0.21, z + 0.21, pappe, S.holz);
    for (const [a, b, c, d] of [[-0.21, -0.198, -0.21, 0.21], [0.198, 0.21, -0.21, 0.21], [-0.198, 0.198, 0.198, 0.21], [-0.198, 0.198, -0.21, -0.198]]) f.k(a, b, 0.01, 0.05, z + c, z + d, pappe, S.holz, 'u');
    dreh(f, 0, 0.045, z - 0.21, -0.3, 0, 0, () => {
      f.k(-0.21, 0.21, 0, 0.36, -0.012, 0, pappe, S.holz); f.quad([-0.2, 0.01, 0.001], [0.2, 0.01, 0.001], [0.2, 0.35, 0.001], [-0.2, 0.35, 0.001], innen, S.putz, [0, 0, 1]);
      const k = (a, b, c, d, col) => f.k(a, b, c, d, 0, 0.004, col, S.lack, 'h');
      platte(f, Array.from({ length: 14 }, (_, i) => [Math.cos(i / 14 * 6.2832) * 0.092, 0.2 + Math.sin(i / 14 * 6.2832) * 0.092]), 0.002, 0.003, rot, S.lack);
      platte(f, [[-0.055, 0.165], [0.06, 0.2], [-0.035, 0.26]], 0.005, 0.005, F('#ffd23a'), S.lack); for (const [u, v] of [[-0.025, 0.215], [0.01, 0.195], [-0.03, 0.185]]) platte(f, [[u - 0.01, v], [u, v - 0.01], [u + 0.01, v], [u, v + 0.01]], 0.007, 0.007, rot, S.lack);
      k(-0.13, 0.13, 0.05, 0.065, rot); k(-0.09, 0.09, 0.025, 0.036, F('#2f8a5a'));
    });
    // crust, sauce, cheese
    rund(f, [[0.176, 0.014], [0.192, 0.034], [0.176, 0.054], [0.156, 0.046], [0.148, 0.034]], 16, F('#d99038'), S.putz, 0, z);
    rund(f, [[0.15, 0.033], [0.135, 0.042], [0.004, 0.044]], 16, F('#ffcc3d'), S.lack, 0, z, (i, j) => (j === 1 ? (i % 2 ? 1.03 : 0.93) : 1));
    const oben = (pts, y, col) => { const p = pts.map(([u, v]) => [u, y, z + v]); for (let i = 1; i + 1 < p.length; i++) f.dreieck(p[0], p[i], p[i + 1], col, S.lack, [0, 1, 0]); };
    const kreis = (u, v, q, y, col, n = 9) => oben(Array.from({ length: n }, (_, i) => [u + Math.cos(i / n * 6.2832) * q, v + Math.sin(i / n * 6.2832) * q]), y, col);
    // a face: pepperoni eyes with olive pupils, a pepper grin, mushroom nose, basil hair
    for (const s of [-1, 1]) { f.zyl(s * 0.058, z - 0.04, 0.04, 0.052, 0.038, 0.036, 9, F('#c22f26'), S.lack); kreis(s * 0.052, -0.032, 0.014, 0.054, F('#1d1a22'), 7); kreis(s * 0.048, -0.037, 0.004, 0.0555, F('#fff6dc'), 5); }
    for (let i = 0; i < 6; i++) { const p = (k, q) => { const a = 0.45 + k / 6 * 2.24; return [Math.cos(a) * q, Math.sin(a) * q - 0.005]; }; oben([p(i, 0.082), p(i + 1, 0.082), p(i + 1, 0.106), p(i, 0.106)], 0.049, F('#3f9a2c')); }
    oben([[-0.026, 0.012], [-0.012, -0.004], [0.012, -0.004], [0.026, 0.012], [0.011, 0.016], [0.008, 0.038], [-0.008, 0.038], [-0.011, 0.016]], 0.049, F('#e8d3b0'));
    for (const [u, v] of [[-0.11, 0.035], [0.115, 0.02], [0.005, -0.105]]) { f.zyl(u, z + v, 0.04, 0.05, 0.027, 0.025, 8, F('#d9462f'), S.lack); }
    for (const [u, v, a] of [[-0.03, -0.105, 0.5], [0.045, -0.095, -0.4], [-0.095, -0.075, 1.1]]) { const c = Math.cos(a), s = Math.sin(a), p = (k, l) => [u + c * k - s * l, v + s * k + c * l]; oben([p(-0.03, 0), p(0, -0.014), p(0.032, 0), p(0, 0.014)], 0.048, F('#2f8a3a')); }
  });
  return L;
}
// smooth tube along the points [x, y, z, radius]
function schlauch(f, pts, seg, col, st, farbe = null) {
  const v = pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])), quer = new THREE.Vector3(1, 0, 0);
  f.haut(pts.map((p, i) => {
    const t = v[Math.min(i + 1, v.length - 1)].clone().sub(v[Math.max(i - 1, 0)]).normalize(), u = quer.clone().addScaledVector(t, -t.dot(quer)).normalize(), w = u.clone().cross(t);
    return Array.from({ length: seg + 1 }, (_, k) => { const a = k / seg * Math.PI * 2; return v[i].clone().addScaledVector(u, Math.cos(a) * p[3]).addScaledVector(w, Math.sin(a) * p[3]).toArray(); });
  }), farbe || (() => col), st, 1, true);
}
function katze() {
  const L = [], fell = F('#f28c28'), dunkel = F('#c65f14'), creme = F('#ffe7bd'), rosa = F('#f08a8a'), schwarz = F('#1d1a22'), gruen = F('#9be03a');
  teil(L, 'katze', 'h', 4, (f) => {
    // body rises to the front, one stripe over the back
    schlauch(f, [[0, 0.155, -0.142, 0.004], [0, 0.165, -0.125, 0.054], [0, 0.19, -0.07, 0.068], [0, 0.205, -0.025, 0.06], [0, 0.222, 0.022, 0.064], [0, 0.245, 0.085, 0.056], [0, 0.265, 0.115, 0.004]], 7, fell, S.stoff, (i, k) => (i === 3 && k >= 4 && k <= 6 ? dunkel : fell));
    // legs: front ones reach forward, hind ones push off
    for (const s of [-1, 1]) {
      schlauch(f, [[s * 0.04, 0.225, 0.06, 0.032], [s * 0.05, 0.178, 0.145, 0.021], [s * 0.05, 0.178, 0.2, 0.018], [s * 0.05, 0.18, 0.207, 0.026], [s * 0.05, 0.188, 0.242, 0.004]], 5, fell, S.stoff, (i) => (i >= 3 ? creme : fell));
      schlauch(f, [[s * 0.042, 0.175, -0.095, 0.045], [s * 0.052, 0.08, -0.14, 0.022], [s * 0.052, 0.04, -0.178, 0.018], [s * 0.052, 0.033, -0.184, 0.025], [s * 0.052, 0.003, -0.197, 0.004]], 5, fell, S.stoff, (i) => (i >= 3 ? creme : fell));
    }
    schlauch(f, [[0, 0.19, -0.13, 0.024], [0, 0.25, -0.198, 0.022], [0, 0.345, -0.18, 0.021], [0, 0.367, -0.128, 0.004]], 5, fell, S.stoff, (i) => (i >= 3 ? creme : fell));
    // head, the eyes are low domes on it
    const y = 0.292, z = 0.145, R = 0.075;
    f.kugel(0, y, z, R, 9, fell, S.stoff, 0.92);
    const auge = (u, v, rx, ry, n, hoch, col) => {
      const tief = (a, b) => z + Math.sqrt(Math.max(0, R * R - a * a - (b - y) ** 2)) + hoch, q = (i) => { const a = u + Math.cos(i / n * 6.2832) * rx, b = v + Math.sin(i / n * 6.2832) * ry; return [a, b, tief(a, b)]; };
      for (let i = 0; i < n; i++) f.dreieck([u, v, tief(u, v) + 0.004], q(i), q(i + 1), col, S.lack, [0, 0, 1]);
    };
    for (const s of [-1, 1]) {
      const a = [s * 0.072, y + 0.028, z], b = [s * 0.018, y + 0.062, z], c = [s * 0.045, y + 0.04, z - 0.035], o = [s * 0.066, y + 0.108, z - 0.004];
      f.dreieck(a, b, o, fell, S.stoff, [0, 0, 1]); f.dreieck(b, c, o, dunkel, S.stoff, [-s, 1, -1]); f.dreieck(c, a, o, dunkel, S.stoff, [s, 0, -1]);
      f.dreieck([s * 0.062, y + 0.04, z + 0.004], [s * 0.033, y + 0.059, z + 0.004], [s * 0.061, y + 0.093, z], rosa, S.stoff, [0, 0, 1]);
      auge(s * 0.031, y + 0.012, 0.02, 0.023, 8, 0.004, gruen); auge(s * 0.029, y + 0.012, 0.008, 0.017, 6, 0.009, schwarz); auge(s * 0.024, y + 0.022, 0.005, 0.005, 4, 0.015, F('#ffffff'));
      for (const d of [-0.008, 0.014]) f.dreieck([s * 0.026, y - 0.022, z + 0.082], [s * 0.026, y - 0.027, z + 0.082], [s * 0.098, y - 0.025 + d, z + 0.064], creme, S.stoff, [0, 0, 1]);
    }
    f.kugel(0, y - 0.029, z + 0.062, 0.027, 6, creme, S.stoff, 0.68);
    f.dreieck([-0.011, y - 0.012, z + 0.09], [0.011, y - 0.012, z + 0.09], [0, y - 0.025, z + 0.091], rosa, S.lack, [0, 0, 1]);
    for (const x of [-0.022, 0, 0.022]) f.dreieck([x - 0.006, y + 0.064, z + 0.04], [x + 0.006, y + 0.064, z + 0.04], [x * 1.1, y + 0.037, z + 0.069], dunkel, S.stoff, [0, 1, 1]);   // forehead stripes
  });
  return L;
}
function zeitung() {
  const L = [], papier = F('#e9e4d4'), kante = F('#c8c2b0'), tinte = F('#2a2c34');
  teil(L, 'zeitung', 'h', 0.2, (f) => {
    f.k(-0.175, 0.175, 0, 0.016, -0.128, 0.128, kante, S.stoff, 'u'); f.k(-0.17, 0.172, 0.016, 0.03, -0.124, 0.122, papier, S.stoff, 'u');
    f.k(-0.174, 0.168, 0.03, 0.042, -0.12, 0.126, papier, S.stoff, 'u', 0.005);
    const k = (a, b, c, d, col = tinte, y = 0.043) => f.quad([a, y, c], [b, y, c], [b, y, d], [a, y, d], col, S.stoff, [0, 1, 0]);
    k(-0.15, 0.145, -0.102, -0.066); k(-0.15, 0.145, -0.055, -0.049, F('#c9372c'));
    k(-0.15, -0.015, -0.035, 0.06, F('#6f93b4')); k(-0.12, -0.05, -0.0, 0.06, F('#3d5468'), 0.044);
    for (let i = 0; i < 8; i++) k(0.01, i % 4 === 3 ? 0.1 : 0.145, -0.034 + i * 0.019, -0.026 + i * 0.019, F('#777a84'));
    for (let i = 0; i < 3; i++) k(-0.15, -0.015, 0.072 + i * 0.016, 0.079 + i * 0.016, F('#777a84'));
  });
  return L;
}
function preisschild() { const L = []; teil(L, 'preisschild', 'h', 0.2, (f) => schild(f, 0, 0, 0)); return L; }

const ARTEN = { orange, apfel, melone, sack, pizza, katze, zeitung, preisschild, hydrant, marktstand, automat, loescher, stromkasten, laterne, holztuer, metalltuer, lager, schaufenster, dose, muelltonne };
export function bauBruch(art, o = {}) {
  if (!ARTEN[art]) throw new Error('bruchformen.js: unknown art ' + art);
  return ARTEN[art](o);
}
