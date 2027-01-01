// A landmark for each quarter that had none (Justin 31.12., city prompt, sections 03 and 09): the historic water tower (A1),
// the old tree of the yard (B1) and the crane (B3) are his; the brick chimney (B2) and the climbing rocket (A3) are a
// proposal. The others have theirs already: cinema (A2), 9th Precinct mast (C1), Station 9 (C2), fire station (C3).
// They stand on all four graphics levels, as they are solid; far away the same shape without the small parts. Posts and
// rails that carry something are at least DICK (brooklynferne.js) wide: thinner ones are not drawn on the weak levels.
import { S, F } from './brooklynform.js';
import { WAND, GLATT } from './stadtfern.js';
import * as THREE from 'three';
import { lcg } from './brooklynform.js';
import { Laub } from './brooklyngruen.js';

const PI = Math.PI;
const FERN = { ziegel: WAND, stein: GLATT, metall: GLATT, lack: GLATT, holz: GLATT, dach: GLATT, laub: GLATT };
const NAH = { ziegel: S.ziegel, stein: S.stein, metall: S.metall, lack: S.lack, holz: S.holz, dach: S.dach, laub: S.gras };
// kept however far the distant picture is thinned (brooklynferne.js)
const halte = (f, fn) => { const a = f.i.length; fn(); (f.halte ||= []).push([a, f.i.length]); };
const box = (f, x0, x1, y0, y1, z0, z1, c, st) => f.k(x0, x1, y0, y1, z0, z1, F(c), st, y0 ? '' : 'u');

// letters as strokes on a field of 4 x 6, painted round the tank
const O = [[1, 0, 3, 0], [3, 0, 4, 1], [4, 1, 4, 5], [4, 5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 5], [0, 5, 0, 1], [0, 1, 1, 0]];
const LETTER = {
  B: [[0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 4, 4.6], [4, 4.6, 3, 3.2], [0, 3.2, 3, 3.2], [3, 3.2, 4, 1.6], [4, 1.6, 3, 0], [0, 0, 3, 0]],
  R: [[0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 4, 4.6], [4, 4.6, 3, 3.2], [0, 3.2, 3, 3.2], [1.8, 3.2, 4, 0]],
  K: [[0, 0, 0, 6], [4, 6, 0, 2.6], [1.4, 3.6, 4, 0]], L: [[0, 0, 0, 6], [0, 0, 4, 0]],
  Y: [[0, 6, 2, 3], [4, 6, 2, 3], [2, 3, 2, 0]], N: [[0, 0, 0, 6], [0, 6, 4, 0], [4, 0, 4, 6]], O,
};
// a word on a round wall; `mitte`: the angle (from +x towards +z) its middle faces
function rundschrift(f, wort, x, z, y, r, s, mitte, c, st) {
  const breit = (wort.length * 5.4 - 1.4) * s, P = (u, v) => { const a = mitte - (u - breit / 2) / r; return [x + Math.cos(a) * r, y + v, z + Math.sin(a) * r]; };
  [...wort].forEach((l, i) => { for (const [x0, y0, x1, y1] of LETTER[l]) for (let t = 0; t < 3; t++) { const q = (k) => P((i * 5.4 + x0 + (x1 - x0) * k) * s, (y0 + (y1 - y0) * k) * s); f.stab(q(t / 3), q((t + 1) / 3), 0.14, c, st); } });
}

const WASSERTURM = { x: -148.5, z: -57, dach: 15.6 };
function wasserturm(f, M, fein) {
  const { x, z, dach: y } = WASSERTURM, u = y + 5, R = 3, eisen = '#2f3a40';
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) f.stab([x + i * 2.8, y - 0.2, z + j * 2.8], [x + i * 2.1, u, z + j * 2.1], 0.45, F(eisen), M.metall);
  for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) {
    f.stab([x + a[0] * 2.75, y + 0.4, z + a[1] * 2.75], [x + b[0] * 2.18, u - 0.5, z + b[1] * 2.18], 0.12, F(eisen), M.metall);
    f.stab([x + b[0] * 2.75, y + 0.4, z + b[1] * 2.75], [x + a[0] * 2.18, u - 0.5, z + a[1] * 2.18], 0.12, F(eisen), M.metall);
  }
  // the service platform, one can stand on it
  box(f, x - 4.2, x + 4.2, u, u + 0.25, z - 4.2, z + 4.2, '#4a3a30', M.holz);
  for (const s of [-4.1, 4.1]) { box(f, x - 4.2, x + 4.2, u + 1.25, u + 1.35, z + s - 0.05, z + s + 0.05, '#e0a24a', M.metall); box(f, x + s - 0.05, x + s + 0.05, u + 1.25, u + 1.35, z - 4.2, z + 4.2, '#e0a24a', M.metall); }
  if (fein) for (let i = -4.1; i <= 4.1; i += 2.05) for (const [a, b] of [[i, -4.1], [i, 4.1], [-4.1, i], [4.1, i]]) f.stab([x + a, u + 0.25, z + b], [x + a, u + 1.3, z + b], 0.09, F(eisen), M.metall);
  f.zyl(x, z, u + 0.25, u + 5.8, R, R * 0.96, 20, F('#9a5f3c'), M.holz, '');
  f.zyl(x, z, u + 1.5, u + 4.2, R + 0.04, R * 0.98 + 0.04, 20, F('#d9c9a4'), M.lack, '');   // the faded painted band
  for (const q of [0.5, 1.3, 4.4, 5.5]) f.zyl(x, z, u + q, u + q + 0.14, R + 0.1, R + 0.1, 20, F(eisen), M.metall, '');
  rundschrift(f, 'BROOKLYN', x, z, u + 2.2, R + 0.14, 0.17, PI / 4, F('#8f3a30'), M.lack);
  f.zyl(x, z, u + 5.8, u + 8, R + 0.45, 0.15, 16, F('#3f6f6a'), M.dach, 'u'); f.stab([x, u + 7.9, z], [x, u + 9.4, z], 0.14, F(eisen), M.metall);
}

const BAUM = { x: -45, z: -91 };
function baum(f, M, fein) {
  const { x, z } = BAUM, rinde = F('#6a4632');
  f.zyl(x, z, 0, 6, 0.85, 0.5, 10, rinde, M.holz, '');
  for (const [dx, y, dz] of [[3.2, 9.4, 0.8], [-3, 9, -1.4], [0.6, 10.4, -3], [-0.8, 9.6, 3], [0.2, 11.6, 0]]) f.stab([x, 4.6, z], [x + dx, y, z + dz], 0.42, rinde, M.holz);
  // far away: the crown as clumps of three autumn colours; near by it is painted sprigs (krone)
  if (!fein) for (let i = 0; i < 30; i++) {
    const t = (i + 0.5) / 30, w = i * 2.39996, q = Math.sqrt(1 - (1.7 * t - 0.85) ** 2);
    f.kugel(x + Math.cos(w) * q * (4.2 + (i % 3) * 0.5), 10.8 + (1.7 * t - 0.85) * 3.3 + (i % 5) * 0.2, z + Math.sin(w) * q * (4 + (i % 2) * 0.6), 1.45 + (i % 4) * 0.22, 5, F(['#d9822c', '#c8622a', '#e0a032', '#b8502a'][i % 4]), M.laub, 0.75);
  }
  // roots and a round bench
  for (let i = 0; i < 10; i++) f.in(x, 0, z, i * PI / 5, () => { box(f, -0.6, 0.6, 0.45, 0.58, 1.55, 2.05, '#b07c48', M.holz); if (fein) box(f, -0.06, 0.06, 0, 0.45, 1.74, 1.86, '#3a3e42', M.metall); });
}

// the near crown, grown like the other trees (brooklyngruen.js): a broad uneven head with a ragged outline
function krone(stoff) {
  const L = new Laub(), r = lcg(19), { x, z } = BAUM, K = [x, 10.8, z];
  for (let i = 0; i < 22; i++) {
    const t = (i + 0.5) / 22, w = i * 2.39996, q = Math.sqrt(1 - (1.7 * t - 0.85) ** 2);
    L.ballen(x + Math.cos(w) * q * (3.8 + r() * 1.3), 10.8 + (1.7 * t - 0.85) * 3.2 + r() * 0.6, z + Math.sin(w) * q * (3.6 + r() * 1.3), 1.25 + r() * 0.7, 0.72, ['gold', 'rost', 'gold'][i % 3], K, 3.5, r, { karten: 46, blatt: 0.55 });
  }
  const me = new THREE.Mesh(L.geometrie(), stoff); me.name = 'st_teil_baum'; me.castShadow = me.receiveShadow = true; return me;
}

const SCHLOT = { x: -62.5, z: -13.5, h: 27 };
function schlot(f, M, fein) {
  const { x, z, h } = SCHLOT;
  box(f, x - 1.5, x + 1.5, 0, 2.4, z - 1.5, z + 1.5, '#7d3b30', M.ziegel); box(f, x - 1.65, x + 1.65, 2.4, 2.75, z - 1.65, z + 1.65, '#d9c9a4', M.stein);
  f.zyl(x, z, 2.75, h, 1.3, 0.85, 12, F('#a8503c'), M.ziegel, '');
  const ring = (y, d, c) => f.zyl(x, z, y, y + d, 1.34 - (y - 2.75) / (h - 2.75) * 0.45, 1.34 - (y + d - 2.75) / (h - 2.75) * 0.45, 12, F(c), M.stein, '');
  ring(h - 7, 1.3, '#d9c9a4'); ring(h - 4.6, 1.3, '#d9c9a4'); ring(12, 0.25, '#2f3a40');
  f.zyl(x, z, h, h + 0.6, 1.1, 1.15, 12, F('#2f3a40'), M.metall, 'ou');
  if (fein) for (let y = 3.2; y < h - 1; y += 0.6) { const r = 1.3 - (y - 2.75) / (h - 2.75) * 0.45; box(f, x - 0.25, x + 0.25, y, y + 0.05, z + r, z + r + 0.12, '#2f3a40', M.metall); }
}

const KRAN = { x: -63, z: 48, h: 24, arm: 19 };
function kran(f, M, fein) {
  const { x, z, h, arm } = KRAN, gelb = F('#f0b428'), dunkel = F('#2a2e36'), s = 0.8;
  box(f, x - 1.6, x + 1.6, 0, 0.7, z - 1.6, z + 1.6, '#8d8a86', M.stein);
  for (const [i, j] of [[-s, -s], [s, -s], [s, s], [-s, s]]) f.stab([x + i, 0.7, z + j], [x + i, h, z + j], 0.44, gelb, M.lack);
  for (let y = 0.7, n = 0; y < h - 2; y += 2.6, n++) { const v = n % 2 ? 1 : -1; for (const q of [-s, s]) { f.stab([x - s * v, y, z + q], [x + s * v, y + 2.6, z + q], 0.12, gelb, M.lack); if (fein) f.stab([x + q, y, z - s * v], [x + q, y + 2.6, z + s * v], 0.12, gelb, M.lack); } }
  // cab, jib towards the east, counterweight
  box(f, x - 1.3, x + 1.3, h, h + 2.2, z - 1.2, z + 1.2, '#f0b428', M.lack); box(f, x + 1.3, x + 1.36, h + 0.7, h + 1.8, z - 0.9, z + 0.9, '#9fd0dc', M.lack);
  for (const q of [-0.55, 0.55]) box(f, x - 7, x + arm, h + 2.05, h + 2.47, z + q - 0.21, z + q + 0.21, '#f0b428', M.lack);
  box(f, x - 7, x + arm, h + 3.55, h + 3.97, z - 0.21, z + 0.21, '#f0b428', M.lack);
  for (let u = -7, n = 0; u < arm; u += 2, n++) f.stab([x + u, h + (n % 2 ? 3.8 : 2.35), z], [x + u + 2, h + (n % 2 ? 2.35 : 3.8), z], 0.11, gelb, M.lack);
  box(f, x - 7, x - 4.4, h + 0.4, h + 2.2, z - 0.9, z + 0.9, '#2a2e36', M.stein);
  // hook with a girder on two ropes
  const u = x + arm - 3; f.stab([u, h + 2.2, z], [u, 17, z], 0.07, dunkel, M.metall); for (const q of [-1.8, 1.8]) f.stab([u, 17, z], [u + q, 15.4, z], 0.06, dunkel, M.metall);
  box(f, u - 2.6, u + 2.6, 15, 15.4, z - 0.25, z + 0.25, '#b5472f', M.lack);
}

const RAKETE = { x: -133, z: 57 };
function rakete(f, M, fein) {
  const { x, z } = RAKETE, rot = F('#d8372c'), creme = F('#f6ead0'), blau = F('#2f6f9a');
  for (let i = 0; i < 3; i++) f.in(x, 0, z, i * PI * 2 / 3, () => { f.stab([0, 5, 1.1], [0, 0.2, 2.7], 0.3, blau, M.lack, 0.9); box(f, -0.25, 0.25, 0, 0.3, 2.4, 3, '#2f6f9a', M.lack); });
  f.zyl(x, z, 1.4, 2.2, 0.9, 1.45, 14, blau, M.lack, 'u');
  f.zyl(x, z, 2.2, 5, 1.45, 1.6, 14, creme, M.lack, ''); f.zyl(x, z, 5, 6, 1.6, 1.6, 14, rot, M.lack, ''); f.zyl(x, z, 6, 9.6, 1.6, 1.25, 14, creme, M.lack, '');
  f.zyl(x, z, 9.6, 12.6, 1.25, 0.08, 14, rot, M.lack, 'u'); f.kugel(x, 12.75, z, 0.24, 8, F('#e8b82c'), M.metall);
  for (const [y, r] of [[3.7, 1.53], [7.6, 1.46]]) for (const a of [0.6, 2.4, 4.4]) f.in(x, y, z, a, () => { f.kugel(0, 0, r - 0.12, 0.48, fein ? 12 : 6, F('#e8b82c'), M.metall); f.kugel(0, 0, r + 0.12, 0.33, fein ? 10 : 6, F('#7fc4dc'), M.lack); });
}

const teil = (id, [x0, x1, z0, z1, h], fest, bild, extra, dazu) => ({
  id: 'wahrzeichen_' + id, x0, x1, z0, z1, h,
  plan: ({ k, haken }) => { fest(k); if (extra) haken.push(extra); },
  nah: (f, { laub } = {}) => { bild(f, NAH, true); return dazu && laub ? [dazu(laub)] : []; },
  fern: (f) => halte(f, () => bild(f, FERN, false)),
});
const STAHL = { art: 'stahl', stahl: true }, ZIEGEL = { art: 'ziegel' }, HOLZ = { art: 'holz' };
const T = WASSERTURM, D = T.dach + 5;

export const WAHRZEICHEN = [
  teil('wasserturm', [T.x - 4.3, T.x + 4.3, T.z - 4.3, T.z + 4.3, D + 9.4], (k) => { for (const i of [-2.4, 2.4]) for (const j of [-2.4, 2.4]) k(T.x + i - 0.3, T.x + i + 0.3, T.z + j - 0.3, T.z + j + 0.3, T.dach, D, STAHL); k(T.x - 4.2, T.x + 4.2, T.z - 4.2, T.z + 4.2, D, D + 0.25, { art: 'holz', tritt: true }); k(T.x - 2.4, T.x + 2.4, T.z - 2.4, T.z + 2.4, D + 0.25, D + 5.8, HOLZ); }, wasserturm, { x: T.x, y: D + 8.4, z: T.z }),
  teil('baum', [BAUM.x - 6.2, BAUM.x + 6.2, BAUM.z - 6, BAUM.z + 6, 15], (k) => k(BAUM.x - 0.7, BAUM.x + 0.7, BAUM.z - 0.7, BAUM.z + 0.7, 0, 6, HOLZ), baum, null, krone),
  teil('schlot', [SCHLOT.x - 1.7, SCHLOT.x + 1.7, SCHLOT.z - 1.7, SCHLOT.z + 1.7, SCHLOT.h + 0.6], (k) => { k(SCHLOT.x - 1.5, SCHLOT.x + 1.5, SCHLOT.z - 1.5, SCHLOT.z + 1.5, 0, 2.75, ZIEGEL); k(SCHLOT.x - 1, SCHLOT.x + 1, SCHLOT.z - 1, SCHLOT.z + 1, 2.75, SCHLOT.h + 0.6, ZIEGEL); }, schlot, { x: SCHLOT.x, y: SCHLOT.h + 1, z: SCHLOT.z }),
  teil('kran', [KRAN.x - 7, KRAN.x + KRAN.arm, KRAN.z - 1.6, KRAN.z + 1.6, KRAN.h + 3.9], (k) => { k(KRAN.x - 0.9, KRAN.x + 0.9, KRAN.z - 0.9, KRAN.z + 0.9, 0, KRAN.h, STAHL); k(KRAN.x - 7, KRAN.x + KRAN.arm, KRAN.z - 0.7, KRAN.z + 0.7, KRAN.h, KRAN.h + 2.45, { ...STAHL, tritt: true }); }, kran, { x: KRAN.x + KRAN.arm - 1, y: KRAN.h + 3.9, z: KRAN.z }),
  teil('rakete', [RAKETE.x - 3, RAKETE.x + 3, RAKETE.z - 3, RAKETE.z + 3, 13], (k) => k(RAKETE.x - 1.5, RAKETE.x + 1.5, RAKETE.z - 1.5, RAKETE.z + 1.5, 1.4, 10, STAHL), rakete),
];
