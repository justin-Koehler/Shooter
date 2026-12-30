// Personal things of the heroes at Fire Station 9: the small brush truck on its jack, Funke's motorbike, Patch's charging station, the hoop.
// Each piece is built in its own space: y = 0 is the ground; vehicles look to +x, things on a wall stand at z = 0 and look to +z.
import * as THREE from 'three';
import { S, F } from './brooklynform.js';
import { B, eul } from './brooklynriss.js';
import { strich } from './brooklynwache.js';

export const ROT = '#c5352b', CREME = '#f7e9cb', GOLD = '#e2ac3c', CHROM = '#cfd6da', DUNKEL = '#23262f', GELB = '#f7b524', CYAN = '#42e8da';
const ORANGE = '#f47a1c', GUMMI = '#1f2029', PI = Math.PI;
export const quer = (x, y, z) => new THREE.Matrix4().makeRotationX(PI / 2).setPosition(x, y, z);   // zyl along z

// round tube through points (smoothed): hoses, cables, exhausts
export function schlauch(f, P, r, c, st = S.stoff, seiten = 6, fein = 4) {
  const w = P.map((p) => new THREE.Vector3(...p)), k = new THREE.CatmullRomCurve3(w), n = (P.length - 1) * fein, o = new THREE.Vector3(0, 1, 0), u = new THREE.Vector3(), v = new THREE.Vector3();
  const G = Array.from({ length: n + 1 }, (_, i) => { const p = k.getPoint(i / n), t = k.getTangent(i / n); u.crossVectors(Math.abs(t.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : o, t).normalize(); v.crossVectors(t, u); return Array.from({ length: seiten + 1 }, (_, j) => { const a = j / seiten * 2 * PI, x = Math.cos(a) * r, y = Math.sin(a) * r; return [p.x + u.x * x + v.x * y, p.y + u.y * x + v.y * y, p.z + u.z * x + v.z * y]; }); });
  f.haut(G, () => c, st, -1, true);
}
// round arch over a wheel, from angle w0 to w1, z0..z1 wide
function bogen(f, x, y, r, z0, z1, c, w0 = 0, w1 = PI, d = 0.1) {
  const n = 8, p = (i, R) => { const a = w0 + (w1 - w0) * i / n; return [x + Math.cos(a) * R, y + Math.sin(a) * R]; }, hell = c.map((q) => q * 1.2);
  f.haut(Array.from({ length: n + 1 }, (_, i) => [[z0, r - 0.05], [z0 + 0.06, r], [z1 - 0.06, r], [z1, r - 0.05]].map(([z, R]) => [...p(i, R), z])), () => hell, S.lack, -1);
  for (let i = 0; i < n; i++) { const [z, s] = z0 + z1 < 0 ? [z0, -1] : [z1, 1]; f.quad([...p(i, r - d), z], [...p(i + 1, r - d), z], [...p(i + 1, r - 0.05), z], [...p(i, r - 0.05), z], c, S.lack, [0, 0, s]); }
}
function rad(f, r, b, felge, s = 1, nabe = GOLD, n = 14) {   // lies along z round the origin, fat tyre with round shoulders; rim and bolts on the side s
  f.mit(new THREE.Matrix4().makeRotationX(PI / 2 * s), () => { f.zyl(0, 0, -b, b * 0.6, r, r, n, F(GUMMI, 1.3), S.stoff, 'u'); f.zyl(0, 0, b * 0.6, b, r, r - 0.05, n, F(GUMMI), S.stoff); f.zyl(0, 0, b, b + 0.02, r * 0.64, r * 0.62, 12, F(felge), S.lack); f.zyl(0, 0, b, b + 0.06, r * 0.27, r * 0.23, 8, F(nabe), S.metall); for (let i = 0; i < 5; i++) { const x = Math.cos(i * 1.257) * r * 0.44, z = Math.sin(i * 1.257) * r * 0.44, y = b + 0.024, d = 0.035; f.quad([x - d, y, z], [x, y, z + d], [x + d, y, z], [x, y, z - d], F(DUNKEL), S.metall, [0, 1, 0]); } });
}
// side outline pushed out to both sides with a soft shoulder
function huelle(f, P, hw, farbe) {
  const Z = [[-1, 0.88], [-0.95, 0.96], [-0.84, 1], [0.84, 1], [0.95, 0.96], [1, 0.88]], mx = P.reduce((s, p) => s + p[0], 0) / P.length, my = P.reduce((s, p) => s + p[1], 0) / P.length, q = ([x, y], k, z) => [mx + (x - mx) * k, my + (y - my) * k, z * hw];
  f.haut(P.map((p) => Z.map(([z, k]) => q(p, k, z))), (i) => farbe(P[i][1]), S.lack, 1); for (const [k, s] of [[Z[0], -1], [Z[5], 1]]) for (let i = 0; i + 1 < P.length; i++) f.dreieck([mx, my, s * hw], q(P[i], k[1], s), q(P[i + 1], k[1], s), farbe((P[i][1] + P[i + 1][1]) / 2), S.lack, [0, 0, s]);
}
function beule(f, x, y, z, R, s, farbe, saat) {   // crumpled sheet: a flat fan of light and dark facets
  const n = 7, p = (i, k) => { const a = i / n * 2 * PI, q = R * k * (0.75 + 0.35 * Math.abs(Math.sin(i * 2.3 + saat))); return [x + Math.cos(a) * q * 1.3, y + Math.sin(a) * q, z + s * 0.008]; };
  for (let i = 0; i < n; i++) { f.dreieck([x + 0.04, y - 0.03, z + s * 0.012], p(i, 0.55), p((i + 1) % n, 0.55), F(farbe, [0.72, 0.85, 0.6][i % 3]), S.lack, [0, 0, s]); f.quad(p(i, 0.55), p((i + 1) % n, 0.55), p((i + 1) % n, 1), p(i, 1), F(farbe, [1.12, 0.8, 0.95][i % 3]), S.lack, [0, 0, s]); }
}

// Old brush truck, 4.3 m, back from a bad night: bonnet open, bumper bent, west front wheel off, standing on a jack.
export function brushtruck(f, bilder) {
  const rot = F(ROT), creme = F(CREME), chrom = F(CHROM), dunkel = F(DUNKEL), glas = F('#1d2f3a');
  f.mit(eul(0, 0.02, 0, 0, -0.035, -0.02), () => {
    f.k(-2.1, 1.95, 0.42, 0.62, -0.62, 0.62, dunkel, S.metall, '', 0.04);
    huelle(f, [[0.78, 0.6], [0.82, 1.24], [0.74, 1.34], [0.48, 1.96], [0.3, 2.1], [-0.35, 2.13], [-0.56, 2.02], [-0.62, 1.34], [-0.62, 0.6], [0.78, 0.6]], 0.84, (y) => (y > 1.9 ? creme : rot));
    // nose: low sides, engine in the open, bonnet up like a mouth
    f.k(0.72, 1.98, 0.6, 1.12, -0.52, 0.52, rot, S.lack, 'l', 0.12); f.k(0.86, 1.8, 1.1, 1.14, -0.42, 0.42, dunkel, S.metall); f.k(0.95, 1.55, 1.12, 1.34, -0.2, 0.2, F('#8f9aa2'), S.metall, 'u', 0.04); for (let i = 0; i < 4; i++) f.k(1.0 + i * 0.14, 1.07 + i * 0.14, 1.34, 1.4, -0.15, 0.15, F(GOLD), S.metall, 'u'); f.zyl(1.68, 0, 1.12, 1.36, 0.13, 0.13, 8, F('#5f6a78'), S.metall); schlauch(f, [[1.62, 1.3, 0.05], [1.4, 1.52, 0.24], [1.05, 1.3, 0.32]], 0.035, dunkel, S.stoff, 5, 3);
    f.mit(eul(0.8, 1.32, 0, 0, 0, 0.92), () => { f.k(0, 1.22, 0, 0.07, -0.55, 0.55, rot, S.lack, '', 0.05); f.k(0.08, 1.1, -0.02, 0, -0.45, 0.45, F(ROT, 0.55), S.lack); f.k(0.1, 1.12, 0.07, 0.1, -0.06, 0.06, creme, S.lack, 'u'); }); f.stab([1.7, 1.12, -0.42], [1.36, 2.02, -0.42], 0.03, chrom, S.metall);
    f.k(1.96, 2.03, 0.68, 1.08, -0.36, 0.36, chrom, S.metall, '', 0.05); for (let i = -3; i <= 3; i++) f.k(2.03, 2.045, 0.73, 1.03, i * 0.095 - 0.024, i * 0.095 + 0.024, dunkel, S.metall, 'lou');
    // round wings, front lamps: one looks ahead, the other hangs on its wire
    for (const s of [-1, 1]) for (const x of [1.42, -1.4]) { const [a, b] = s > 0 ? [0.5, 0.94] : [-0.94, -0.5]; bogen(f, x, 0.44, 0.56, a, b, rot, x > 0 ? 0.05 : 0.1, PI - 0.1); f.mit(quer(x, 0.42, 0), () => f.zyl(0, 0, s > 0 ? 0.5 : -0.7, s > 0 ? 0.7 : -0.5, 0.47, 0.47, 10, F('#15161f'), S.stoff, s > 0 ? 'o' : 'u')); }
    for (const [z, y, w] of [[0.66, 1.06, 0], [-0.72, 0.84, -0.7]]) f.mit(eul(1.82, y, z, 0, 0, w - PI / 2), () => { f.zyl(0, 0, -0.16, 0.06, 0.09, 0.17, 10, creme, S.lack, 'u'); f.zyl(0, 0, 0.06, 0.09, 0.18, 0.16, 10, chrom, S.metall, ''); f.zyl(0, 0, 0.07, 0.08, 0.15, 0.15, 10, F(w ? '#3a4250' : '#fff0c4'), w ? S.lack : S.leucht); }); schlauch(f, [[1.7, 1.0, -0.6], [1.78, 1.03, -0.68], [1.8, 0.9, -0.72]], 0.015, F(GOLD), S.stoff, 4, 3);
    for (const [a, b] of [[[2.12, 0.6, 0.92], [2.16, 0.56, -0.1]], [[2.16, 0.56, -0.1], [2.0, 0.3, -0.88]]]) f.stab(a, b, 0.17, chrom, S.metall, 0.1); f.stab([2.1, 0.58, 0.4], [1.9, 0.56, 0.4], 0.1, dunkel, S.metall);
    // windows, cracked screen
    f.quad([0.785, 1.4, -0.66], [0.785, 1.4, 0.66], [0.535, 1.93, 0.62], [0.535, 1.93, -0.62], glas, S.glas, [1, 0.4, 0]); for (const z of [-0.66, 0, 0.66]) f.stab([0.8, 1.38, z], [0.53, 1.95, z * 0.95], 0.045, creme, S.lack);
    for (const s of [-1, 1]) {
      const z = s * 0.846; f.quad([-0.42, 1.4, z], [0.56, 1.4, z], [0.36, 1.9, z], [-0.42, 1.9, z], glas, S.glas, [0, 0, s]); for (const [a, b] of [[[-0.44, 1.38], [0.6, 1.38]], [[-0.42, 1.92], [0.36, 1.92]], [[-0.43, 1.38], [-0.43, 1.92]], [[0.59, 1.38], [0.37, 1.92]]]) f.stab([...a, z], [...b, z], 0.045, creme, S.lack);
      for (const x of [-0.5, 0.66]) f.k(x - 0.01, x + 0.01, 0.66, 1.36, Math.min(z, z + s * 0.01), Math.max(z, z + s * 0.01), F(ROT, 0.5), S.lack); f.k(-0.4, -0.2, 1.24, 1.28, Math.min(z, z + s * 0.04), Math.max(z, z + s * 0.04), chrom, S.metall); f.in(0, 0, 0, s > 0 ? 0 : PI, () => bilder.push({ name: 'neun', m: f.m.clone(), x: s * 0.12, y: 1.0, z: 0.86, b: 0.44, h: 0.44 }));
      // bed with cream rail, step, side ladder
      f.k(-2.12, -0.68, 1.0, 1.12, Math.min(s * 0.87, s * 0.885), Math.max(s * 0.87, s * 0.885), creme, S.lack); f.k(-2.16, -0.66, 1.3, 1.4, s > 0 ? 0.76 : -0.9, s > 0 ? 0.9 : -0.76, creme, S.lack, '', 0.04); f.k(-0.66, 0.86, 0.4, 0.48, s > 0 ? 0.7 : -0.96, s > 0 ? 0.96 : -0.7, chrom, S.metall, 'u');
    }
    f.k(-2.14, -0.68, 0.62, 1.32, -0.87, 0.87, rot, S.lack, '', 0.08);
    beule(f, 0.45, 0.78, -0.85, 0.15, -1, ROT, 1);
    f.in(0, 0, 0, PI, () => { for (const P of [[[-0.62, 1.22], [-0.42, 1.12], [-0.24, 1.16]], [[-0.6, 1.1], [-0.36, 1.02]], [[0.9, 1.24], [1.2, 1.17], [1.45, 1.2]]]) strich(f, P, 0.02, 0.89, 0.892, F('#f0b0a0'), S.lack); });
    // load: tank, hose reel, lamps on the roof (one torn off, its wire left)
    f.mit(quer(-1.1, 1.62, 0), () => { f.zyl(0, 0, -0.62, -0.56, 0.4, 0.4, 16, rot, S.lack, 'ou'); f.zyl(0, 0, 0.56, 0.62, 0.4, 0.4, 16, rot, S.lack, 'ou'); for (let i = 0; i < 4; i++) f.zyl(0, 0, -0.55 + i * 0.278, -0.29 + i * 0.278, 0.31, 0.31, 10, F(GELB, i % 2 ? 1 : 0.82), S.stoff, ''); f.zyl(0, 0, -0.68, 0.68, 0.08, 0.08, 6, F(GOLD), S.metall, 'ou'); });
    f.k(-2.0, -1.58, 1.3, 1.72, -0.6, 0.6, F('#8f9aa2'), S.metall, 'u', 0.08); f.zyl(-1.79, 0, 1.72, 1.8, 0.12, 0.12, 10, F(GOLD), S.metall);
    f.mit(eul(-0.05, 2.12, 0.42, 0, 0.22), () => { f.zyl(0, 0, 0, 0.08, 0.15, 0.13, 8, chrom, S.metall); f.zyl(0, 0, 0.08, 0.26, 0.115, 0.1, 8, F('#ff3b28'), S.leucht); }); f.zyl(-0.05, -0.42, 2.12, 2.17, 0.14, 0.13, 8, chrom, S.metall); schlauch(f, [[-0.05, 2.15, -0.42], [0.02, 2.3, -0.5], [0.0, 2.2, -0.66], [0.06, 2.0, -0.78]], 0.016, F(GOLD), S.stoff, 4, 3);
    // the bare hub
    f.mit(quer(1.42, 0.42, -0.78), () => { f.zyl(0, 0, 0, 0.1, 0.2, 0.2, 10, F('#8a5a48'), S.metall, 'ou'); f.zyl(0, 0, -0.08, 0, 0.07, 0.07, 8, chrom, S.metall, 'u'); });
    f.mit(eul(-1.4, 0.41, -0.74), () => rad(f, 0.42, 0.13, CREME, -1)); for (const x of [1.42, -1.4]) f.mit(quer(x, 0.41, 0.74), () => { f.zyl(0, 0, -0.13, 0.13, 0.42, 0.42, 14, F(GUMMI), S.stoff); f.zyl(0, 0, 0.13, 0.15, 0.26, 0.26, 10, F(CREME), S.lack); });
  });
  // jack, the wheel lies flat beside the step, tools on a cloth
  f.in(0.86, 0, -0.74, 0, () => { f.k(-0.2, 0.2, 0, 0.05, -0.13, 0.13, F(GELB), S.lack, 'u'); for (const s of [-1, 1]) { f.stab([0, 0.06, 0], [s * 0.2, 0.22, 0], 0.06, F(GELB), S.lack, 0.12); f.stab([s * 0.2, 0.22, 0], [0, 0.4, 0], 0.06, F(GELB), S.lack, 0.12); } f.k(-0.1, 0.1, 0.39, 0.44, -0.09, 0.09, dunkel, S.metall); f.stab([-0.26, 0.22, 0], [0.26, 0.22, 0], 0.035, chrom, S.metall); f.stab([0.26, 0.22, 0], [0.34, 0.2, -0.5], 0.035, chrom, S.metall); });
  f.mit(eul(-0.3, 0.13, -1.46, 0.4, -PI / 2), () => rad(f, 0.42, 0.13, CREME));
  f.in(1.35, 0, -1.42, 0.25, () => { f.k(-0.42, 0.42, 0, 0.012, -0.24, 0.24, F('#3f7f92'), S.stoff, 'u'); f.k(-0.36, -0.02, 0.01, 0.2, -0.13, 0.13, rot, S.lack, 'u'); f.stab([-0.33, 0.27, 0], [-0.05, 0.27, 0], 0.03, chrom, S.metall); for (const x of [-0.33, -0.05]) f.stab([x, 0.19, 0], [x, 0.27, 0], 0.025, chrom, S.metall); f.stab([0.08, 0.03, -0.15], [0.3, 0.03, 0.12], 0.035, chrom, S.metall); f.stab([0.24, 0.03, -0.14], [0.36, 0.03, 0.06], 0.045, F(GOLD), S.metall); });
}

// Funke's machine: orange, far too much engine, an extinguisher as a joke of a booster
export function motorrad(f, bilder) { f.mit(new THREE.Matrix4().makeScale(1.12, 1.12, 1.12), () => maschine(f, bilder)); }
function maschine(f, bilder) {
  const o = F(ORANGE, 1.25), hell = F('#ff8a24', 1.35), chrom = F(CHROM), dunkel = F(DUNKEL), oval = (x, y, z, a, b, c, w, farbe, st, n = 12) => f.mit(eul(x, y, z, 0, 0, w).scale(new THREE.Vector3(a, b, c)), () => f.kugel(0, 0, 0, 1, n, farbe, st));
  f.stab([-0.3, 0.42, 0.1], [-0.2, 0.0, 0.42], 0.04, chrom, S.metall);
  f.mit(eul(0, 0, 0, 0, 0.13), () => {
    f.mit(eul(0.84, 0.37, 0), () => rad(f, 0.37, 0.11, GOLD, -1, CHROM, 18)); f.mit(eul(-0.74, 0.39, 0), () => rad(f, 0.39, 0.16, GOLD, -1, CHROM, 18));
    bogen(f, 0.84, 0.37, 0.43, -0.14, 0.13, o, 0.5, 2.5, 0.09); bogen(f, -0.74, 0.39, 0.46, -0.19, 0.18, o, 0.55, 3.0, 0.12);
    // engine: block and two finned cylinders in a V
    f.k(-0.3, 0.32, 0.28, 0.56, -0.17, 0.17, F('#8f9aa2'), S.metall, '', 0.06); f.mit(quer(0.0, 0.42, 0), () => { f.zyl(0, 0, -0.22, 0.22, 0.15, 0.15, 10, F(GOLD), S.metall, 'ou'); f.zyl(0, 0, -0.24, 0.24, 0.07, 0.07, 8, dunkel, S.metall, 'ou'); });
    for (const w of [-0.5, 0.42]) f.mit(eul(0.02, 0.5, 0, 0, 0, w), () => { for (let i = 0; i < 3; i++) f.zyl(0, 0, 0.04 + i * 0.1, 0.11 + i * 0.1, 0.145, 0.145, 7, i % 2 ? chrom : F('#5f6a78'), S.metall); f.zyl(0, 0, 0.34, 0.42, 0.12, 0.08, 8, F(GOLD), S.metall); });
    // tank, seat, tail
    oval(0.22, 0.99, 0, 0.42, 0.21, 0.21, -0.1, hell, S.lack); f.zyl(0.28, 0, 1.17, 1.21, 0.05, 0.05, 10, chrom, S.metall);
    f.k(-0.66, -0.12, 0.84, 0.96, -0.17, 0.17, F('#5a3226'), S.stoff, '', 0.06); f.k(-0.98, -0.58, 0.88, 1.04, -0.14, 0.14, o, S.lack, '', 0.06); f.k(-1.0, -0.97, 0.92, 1.0, -0.09, 0.09, F('#ff4030'), S.leucht); f.stab([-0.74, 0.39, 0.2], [-0.5, 0.86, 0.17], 0.05, chrom, S.metall); f.stab([-0.74, 0.39, -0.2], [-0.5, 0.86, -0.17], 0.05, chrom, S.metall); f.stab([-0.74, 0.39, 0.2], [0.05, 0.36, 0.17], 0.06, dunkel, S.metall); f.stab([-0.74, 0.39, -0.2], [0.05, 0.36, -0.17], 0.06, dunkel, S.metall);
    // fork, lamp, wide bars, flames on the tank
    for (const s of [-1, 1]) { f.stab([0.84, 0.37, s * 0.15], [0.56, 1.12, s * 0.12], 0.06, chrom, S.metall); schlauch(f, [[0.56, 1.12, s * 0.08], [0.5, 1.26, s * 0.2], [0.34, 1.24, s * 0.44]], 0.022, chrom, S.metall, 5, 3); f.stab([0.36, 1.243, s * 0.4], [0.27, 1.23, s * 0.56], 0.055, dunkel, S.stoff); f.stab([0.45, 1.27, s * 0.3], [0.42, 1.42, s * 0.36], 0.02, chrom, S.metall); f.k(0.4, 0.44, 1.4, 1.5, s * 0.36 - 0.07, s * 0.36 + 0.07, chrom, S.metall);
      for (const [x, y, l] of [[0.02, 0.92, 0.3], [0.06, 1.0, 0.36], [0.04, 1.07, 0.22]]) f.dreieck([x + 0.52, y - 0.045 - 0.03, s * 0.12], [x + 0.36, y + 0.03, s * 0.205], [x + 0.36 - l, y + 0.01, s * 0.215], F('#ffe08a'), S.lack, [0, 0, s]); }
    f.mit(eul(0.68, 1.03, 0, 0, 0, -PI / 2 - 0.1), () => { f.zyl(0, 0, -0.14, 0.04, 0.08, 0.16, 10, o, S.lack, 'u'); f.zyl(0, 0, 0.04, 0.07, 0.17, 0.15, 10, chrom, S.metall, ''); f.zyl(0, 0, 0.05, 0.06, 0.14, 0.14, 10, F('#fff0c4'), S.leucht); });
    for (const y of [0, 0.14]) schlauch(f, [[0.22, 0.66 - y, -0.12], [0.36, 0.46 - y, -0.22], [0.0, 0.26 - y * 0.6, -0.25], [-0.6, 0.32 - y * 0.8, -0.28], [-1.08, 0.5 - y * 0.8, -0.28]], 0.05, chrom, S.metall, 5, 2);
    f.mit(eul(-0.66, 0.76, -0.3, 0, 0, PI / 2 - 0.12), () => { f.zyl(0, 0, -0.2, 0.2, 0.095, 0.095, 8, F(ROT, 1.15), S.lack, 'u'); f.zyl(0, 0, 0.2, 0.27, 0.095, 0.03, 8, F(ROT, 1.15), S.lack); f.zyl(0, 0, -0.06, 0.02, 0.1, 0.1, 8, F(CREME), S.lack, ''); f.zyl(0, 0, 0.27, 0.34, 0.03, 0.04, 8, F(GOLD), S.metall); });
    f.in(-1.0, 0, 0, -PI / 2, () => bilder.push({ name: 'v_funke', m: f.m.clone(), x: 0, y: 0.76, z: 0.03, b: 0.34, h: 0.17 })); f.k(-1.02, -0.99, 0.66, 0.86, -0.18, 0.18, dunkel, S.metall);
  });
  // drip pan
  f.zyl(0.0, -0.1, 0, 0.05, 0.2, 0.24, 10, F('#8f9aa2'), S.metall, ''); f.zyl(0.0, -0.1, 0.02, 0.025, 0.21, 0.21, 10, F('#2a1f33'), S.lack);
}

// Patch's charging station: car batteries, a barrel, a dish and hope. 2 m wide, looks to +z
export function ladestation(f, b, bilder) {
  const cy = F(CYAN), rost = F('#b5653a'), petrol = F('#1f7f86'), dunkel = F(DUNKEL), chrom = F(CHROM);
  // back: sheets that were something else before
  for (const [x, y, w, h, c, q] of [[-0.5, 1.25, 1.0, 2.3, petrol, 0.03], [0.5, 1.12, 1.1, 2.1, rost, -0.04]]) f.mit(eul(x, y, 0.06 + (x > 0 ? 0.03 : 0), 0, 0, q), () => { f.k(-w / 2, w / 2, -h / 2, h / 2, -0.03, 0.02, c, S.lack, 'h'); for (let u = -w / 2 + 0.1; u < w / 2 - 0.05; u += 0.17) f.k(u, u + 0.07, -h / 2 + 0.05, h / 2 - 0.05, 0.02, 0.045, c.map((k) => k * 1.2), S.lack, 'hlou'); });
  f.mit(eul(0.62, 1.86, 0.17, 0, 0, PI / 4 + 0.12), () => { f.k(-0.29, 0.29, -0.29, 0.29, -0.015, 0.015, F(GELB), S.lack); }); strich(f, [[0.68, 2.06], [0.53, 1.86], [0.71, 1.88], [0.58, 1.66]], 0.055, 0.19, 0.2, dunkel, S.lack);
  // bench with two batteries underneath
  f.k(-1.0, 0.36, 0.78, 0.86, 0.12, 0.82, F('#c98a52'), S.holz); for (const x of [-0.95, 0.26]) for (const z of [0.2, 0.74]) f.k(x - 0.04, x + 0.04, 0, 0.78, z - 0.04, z + 0.04, dunkel, S.metall, 'u');
  for (const [x, c] of [[-0.62, '#e8483a'], [-0.08, '#3f7fc0']]) { f.k(x - 0.22, x + 0.22, 0, 0.36, 0.3, 0.68, dunkel, S.lack, 'u'); f.k(x - 0.225, x + 0.225, 0.1, 0.24, 0.295, 0.685, F(c), S.lack, 'uo'); for (const s of [-0.12, 0.12]) f.zyl(x + s, 0.5, 0.36, 0.43, 0.035, 0.03, 7, F(s > 0 ? ROT : '#8f9aa2'), S.metall); }
  // barrel with coils of light, dish on its mast
  const X = 0.74, Z = 0.55; f.zyl(X, Z, 0, 0.9, 0.31, 0.31, 12, F(ORANGE, 0.92), S.lack); for (const y of [0.3, 0.6, 0.86]) f.zyl(X, Z, y, y + 0.05, 0.33, 0.33, 12, F(ORANGE, 1.2), S.lack); f.zyl(X, Z, 0.9, 1.0, 0.2, 0.16, 12, dunkel, S.metall);
  for (let i = 0; i < 4; i++) { f.zyl(X, Z, 1.02 + i * 0.16, 1.09 + i * 0.16, 0.19 - i * 0.025, 0.19 - i * 0.025, 10, cy, S.leucht, 'ou'); f.zyl(X, Z, 1.09 + i * 0.16, 1.18 + i * 0.16, 0.12, 0.12, 6, chrom, S.metall, ''); } f.zyl(X, Z, 1.66, 2.5, 0.035, 0.03, 8, chrom, S.metall);
  f.mit(eul(X, 2.52, Z, 0.35, 0.85), () => { f.zyl(0, 0, 0, 0.07, 0.1, 0.26, 12, F(CREME, 0.85), S.lack, 'u'); f.zyl(0, 0, 0.07, 0.16, 0.26, 0.42, 12, F(CREME), S.lack, ''); f.zyl(0, 0, 0.1, 0.155, 0.02, 0.405, 12, petrol, S.lack, 'o'); f.stab([0, 0.1, 0], [0, 0.42, 0], 0.03, chrom, S.metall); f.kugel(0, 0.44, 0, 0.055, 6, cy, S.leucht); });
  // old television as a gauge, gloves and a drone on the bench
  f.k(-0.98, -0.34, 0.88, 1.4, 0.18, 0.62, F('#e9a53a'), S.lack, '', 0.07); f.k(-0.93, -0.5, 0.95, 1.33, 0.62, 0.64, F('#0f2f3a'), S.lack); f.mit(quer(0, 0, 0.62), () => { for (const y of [1.22, 1.06]) f.zyl(-0.42, -y, 0, 0.05, 0.04, 0.04, 8, dunkel, S.metall); });
  strich(f, [[-0.87, 1.02], [-0.87, 1.24], [-0.6, 1.24], [-0.6, 1.02]], 0.025, 0.645, 0.65, cy, S.leucht, true); f.k(-0.58, -0.55, 1.09, 1.17, 0.645, 0.65, cy, S.leucht); for (const s of [-1, 1]) f.stab([-0.66 + s * 0.02, 1.4, 0.4], [-0.66 + s * 0.24, 1.76, 0.38], 0.018, chrom, S.metall);
  f.in(0.02, 0.86, 0.5, 0.4, () => { f.k(-0.24, 0.24, 0, 0.05, -0.2, 0.2, dunkel, S.lack, 'u'); f.zyl(0, 0, 0.05, 0.06, 0.15, 0.15, 10, cy, S.leucht); f.k(-0.1, 0.1, 0.12, 0.24, -0.08, 0.08, F(CREME), S.lack, '', 0.04); f.kugel(0, 0.18, 0.08, 0.045, 5, cy, S.leucht); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { f.stab([0, 0.2, 0], [x * 0.17, 0.23, z * 0.14], 0.025, chrom, S.metall); f.zyl(x * 0.17, z * 0.14, 0.23, 0.245, 0.085, 0.085, 6, F(ORANGE), S.lack); } });
  // cables: thick, coloured, a little too many
  for (const [P, c, r] of [[[[-0.5, 0.42, 0.5], [-0.4, 0.62, 0.95], [0.2, 0.5, 1.02], [0.5, 0.75, 0.9], [0.66, 0.95, 0.62]], ROT, 0.026], [[[0.04, 0.42, 0.5], [0.2, 0.66, 0.92], [0.62, 0.3, 1.0], [0.95, 0.12, 0.92], [1.06, 0.7, 0.62], [0.88, 0.98, 0.55]], GELB, 0.026], [[[-0.36, 1.1, 0.35], [-0.12, 1.5, 0.3], [0.3, 1.3, 0.4], [0.72, 1.6, 0.45]], CYAN, 0.022], [[[0.78, 2.3, 0.5], [0.5, 2.75, 0.2], [0.1, 3.3, 0.12]], DUNKEL, 0.024], [[[-0.8, 0.3, 0.55], [-1.1, 0.03, 0.8], [-1.35, 0.03, 1.15], [-1.0, 0.03, 1.4], [-0.6, 0.03, 1.2]], ORANGE, 0.03]]) schlauch(f, P, r, F(c), S.stoff, 4, 2);
  f.k(-0.72, -0.48, 0.01, 0.09, 1.1, 1.28, F(ORANGE, 1.2), S.lack, 'u');
  bilder.push({ name: 'v_laden', m: f.m.clone(), x: -0.5, y: 2.02, z: 0.125, b: 0.92, h: 0.5, schief: 0.06 });
  // bars of the gauge fill, lamps blink
  b.mit(f.m, () => { for (let i = 0; i < 4; i++) b.weg(i < 2 ? 0 : B.blinken, i * 0.18, 0.45, 2, [0, 0, 0], () => b.quad([-0.845 + i * 0.058, 1.05, 0.652], [-0.8 + i * 0.058, 1.05, 0.652], [-0.8 + i * 0.058, 1.21, 0.652], [-0.845 + i * 0.058, 1.21, 0.652], cy, S.leucht, [0, 0, 1])); for (let i = 0; i < 3; i++) b.weg(B.blinken, i * 0.33, 0.8, 0, [0, 0, 0], () => b.k(0.3 + i * 0.1, 0.35 + i * 0.1, 2.0 - i * 0.02, 2.05 - i * 0.02, 0.14, 0.17, F(['#ff5a3a', '#ffc63e', '#5fe07a'][i]), S.leucht)); });
}

// basketball hoop on a wall, rim at height y, board pushed out by d
export function korb(f, y, d) {
  const w = F(CREME), o = F('#f0692a'); for (const x of [-0.45, 0.45]) { f.stab([x, y + 1.0, 0.04], [x, y + 0.75, d], 0.07, F(DUNKEL), S.metall); f.stab([x, y + 0.1, 0.04], [x, y + 0.3, d], 0.07, F(DUNKEL), S.metall); }
  f.k(-0.92, 0.92, y - 0.1, y + 1.1, d, d + 0.07, w, S.lack); strich(f, [[-0.84, y - 0.02], [-0.84, y + 1.02], [0.84, y + 1.02], [0.84, y - 0.02]], 0.07, d + 0.07, d + 0.08, F(ROT), S.lack, true); strich(f, [[-0.29, y + 0.14], [-0.29, y + 0.6], [0.29, y + 0.6], [0.29, y + 0.14]], 0.06, d + 0.07, d + 0.08, F(ROT), S.lack, true);
  const R = 0.28, z = d + 0.07 + 0.12 + R, n = 8, p = (i, r, h) => { const a = i / n * 2 * PI; return [Math.cos(a) * r, y + h, z + Math.sin(a) * r]; }; f.k(-0.12, 0.12, y - 0.08, y + 0.1, d + 0.07, d + 0.2, o, S.metall);
  for (let i = 0; i < n; i++) f.stab(p(i, R, 0), p(i + 1, R, 0), 0.045, o, S.metall); for (let i = 0; i < n; i += 1) for (const s of [-1, 1]) { f.stab(p(i, R, -0.02), p(i + s, R * 0.8, -0.24), 0.018, w, S.stoff); f.stab(p(i + s, R * 0.8, -0.24), p(i, R * 0.62, -0.46), 0.018, w, S.stoff); }
}
export function ball(f, x, y, z) { f.kugel(x, y, z, 0.13, 8, F('#ee7626'), S.stoff); for (const a of [0, 1.57]) f.mit(eul(x, y, z, a, PI / 2), () => f.zyl(0, 0, -0.008, 0.008, 0.133, 0.133, 10, F('#3a2030'), S.stoff, '')); }
