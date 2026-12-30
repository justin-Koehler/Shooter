// Loose things of the Transit Depot (places and sizes: brooklynarena.js): two subway cars, containers, wheel sets, cable drums, drums,
// Ballast's old locker and the AEGIS crate.
import * as THREE from 'three';
import { S, F } from './brooklynform.js';
import { BORD } from './brooklynplan.js';
import { WAGEN_A, ENTGLEIST, CONTAINER_A, DINGE_A } from './brooklynarena.js';
import { eul } from './brooklynriss.js';
import { quer } from './brooklynhelden.js';

const PI = Math.PI, ROT = '#c5352b', CREME = '#f7e9cb', DUNKEL = '#23262f', SILBER = '#cfd5dc', PETROL = '#176064', GELB = '#f0a92a', GLAS = '#4f7f98', STAHL = '#8d97a4', HOLZ = '#b5793f';
const M4 = (x, y, z, a) => new THREE.Matrix4().makeRotationY(a).setPosition(x, y, z);

// front of a subway car in the plane z = 0, looking to +z; u: height of its floor
export function bug(f, u, farbe) {
  f.k(-1.4, 1.4, u, u + 2.75, -0.9, 0, F(farbe), S.lack, 'h', 0.16); f.k(-1.2, 1.2, u + 2.75, u + 3.0, -0.9, -0.12, F('#b9bfc8'), S.lack, 'hu', 0.1); f.k(-1.1, 1.1, u - 0.45, u, -0.8, -0.1, F(DUNKEL), S.lack, 'h'); f.k(-1.38, 1.38, u + 0.72, u + 0.94, -0.02, 0.012, F(CREME), S.lack, 'h');
  for (const s of [-1, 1]) { f.k(s > 0 ? 0.5 : -1.18, s > 0 ? 1.18 : -0.5, u + 1.25, u + 2.2, 0, 0.03, F(DUNKEL), S.lack, 'h'); f.k(s > 0 ? 0.56 : -1.12, s > 0 ? 1.12 : -0.56, u + 1.31, u + 2.14, 0.03, 0.035, F(GLAS), S.glas, 'h'); f.mit(quer(s * 0.95, u + 0.42, 0), () => { f.zyl(0, 0, 0, 0.07, 0.17, 0.16, 12, F(STAHL), S.metall); f.zyl(0, 0, 0.07, 0.08, 0.13, 0.13, 12, F('#fff0c8'), S.leucht); }); }
  f.k(-0.4, 0.4, u + 0.05, u + 2.2, 0, 0.04, F(farbe, 1.15), S.lack, 'h'); f.k(-0.27, 0.27, u + 1.25, u + 2.05, 0.04, 0.045, F(GLAS), S.glas, 'h'); f.k(-0.55, 0.55, u + 2.32, u + 2.62, 0, 0.03, F(DUNKEL), S.lack, 'h'); f.k(-0.48, 0.48, u + 2.37, u + 2.57, 0.03, 0.035, F('#ffb44a', 0.9), S.leucht, 'h');
}

export function wagenA(f, d, bilder) {   // silver car on its belly, doors open: a covered way through the west side
  const W = WAGEN_A, { x0, x1, z0, z1, boden: b, bruest: h, dach: o } = W, c = F(SILBER), p = F(PETROL, 1.35), t = 0.14, Z = z1 - z0;
  f.k(x0, x1, BORD + 0.06, b, z0, z1, F(DUNKEL), S.lack, 'u'); f.quad([x0 + t, b + 0.004, z0 + 0.05], [x1 - t, b + 0.004, z0 + 0.05], [x1 - t, b + 0.004, z1 - 0.05], [x0 + t, b + 0.004, z1 - 0.05], F('#9a8f96'), S.beton, [0, 1, 0]);
  f.k(x0, x1, o, o + 0.38, z0, z1, c, S.lack, '', 0.16); f.k(x0 + 0.75, x1 - 0.75, o + 0.36, W.oben, z0 + 0.4, z1 - 0.4, F('#aab2bd'), S.lack, 'u', 0.08); for (let z = z0 + 1; z < z1 - 1; z += 2.4) f.k(25.75, 25.95, o - 0.05, o, z, z + 1.5, F('#fff0c8', 0.8), S.leucht, 'o');
  for (const [x, T, s] of [[x0, W.w, -1], [x1 - t, W.o, 1]]) { let z = z0; const a = s < 0 ? x - 0.015 : x + t, e = a + 0.015;
    f.k(x, x + t, o - 0.22, o, z0, z1, c, S.lack, 'o');
    for (const [u, v] of [...T, [z1, z1]]) { f.k(x, x + t, b, h, z, u, c, S.lack, 'u'); f.k(a, e, 0.98, 1.2, z, u, p, S.lack); f.k(a, e, 0.72, 0.78, z, u, F(GELB), S.lack); f.k(x - 0.02, x + t + 0.02, h - 0.03, h + 0.04, z, u, F(STAHL), S.metall); for (const q of [z, u - 0.2]) f.k(x, x + t, h, o, q, q + 0.2, c, S.lack, 'uo'); const n = Math.round((u - z) / 1.6); for (let i = 1; i < n; i++) { const m = z + (u - z) * i / n; f.k(x + 0.03, x + t - 0.03, h, o, m - 0.035, m + 0.035, F(STAHL), S.metall, 'uo'); }
      if (v < z1) { f.k(x - 0.03, x + t + 0.03, b, b + 0.02, u, v, F(GELB), S.lack, 'u'); for (const [q, w] of [[u - 0.75, u - 0.02], [v + 0.02, v + 0.75]]) f.k(s < 0 ? x - 0.07 : x + t + 0.02, s < 0 ? x - 0.02 : x + t + 0.07, b + 0.05, o - 0.15, q, w, F('#b4bcc7'), S.lack, ''); }   // leaves pushed open along the outside
      z = v; } }
  for (const [z, s] of [[z0, -1], [z1 - 0.2, 1]]) { for (const [a, e] of [[x0, W.tuer[0]], [W.tuer[1], x1]]) { f.k(a, e, b, o, z, z + 0.2, c, S.lack, 'uo'); const u = s < 0 ? z - 0.015 : z + 0.2; f.k(a + 0.1, e - 0.1, 1.55, 2.45, u, u + 0.015, F(GLAS), S.glas); f.k(a, e, 0.98, 1.2, u, u + 0.013, p, S.lack); f.k((a + e) / 2 - 0.12, (a + e) / 2 + 0.12, 0.66, 0.86, u, u + 0.03, F('#fff0c8'), S.leucht); } f.k(W.tuer[0], W.tuer[1], o - 0.02, o + 0.26, s < 0 ? z - 0.02 : z + 0.2, s < 0 ? z : z + 0.22, F('#ffb44a', 0.9), S.leucht); }
  for (const [a, e, u, v] of W.baenke) { f.k(a, e, b + 0.12, b + 0.46, u, v, F('#e8862c'), S.lack, 'u'); const w = a < 25 ? a : e - 0.07; f.k(w, w + 0.07, b + 0.46, b + 0.95, u, v, F('#e8b13a'), S.lack, 'u'); for (let z = u + 0.9; z < v - 0.3; z += 1.8) f.stab([a < 25 ? e + 0.1 : a - 0.1, b, z], [a < 25 ? e + 0.1 : a - 0.1, o, z], 0.045, F('#ffe2a0'), S.metall); }
  for (let z = z0 + 1; z < z1; z += Z / 5) for (const [a, e] of [[x0 - 0.22, x0 + 0.2], [x1 - 0.2, x1 + 0.22]]) if (![...W.w, ...W.o].some(([u, v]) => z > u - 0.5 && z < v + 0.2)) f.k(a, e, BORD, BORD + 0.16, z, z + 0.32, F(HOLZ, 0.8), S.holz, 'u');
  d.schein(25.85, 2.3, 95, 1.5, '#6a4a20'); d.schein(25.85, 2.3, 103, 1.5, '#6a4a20');
}

export function entgleist(f, d) {   // red car thrown across its track: the big colour in the south
  const E = ENTGLEIST, l = E.l / 2, c = F(ROT), k = F(CREME), y0 = 0.62;
  f.in(E.x, BORD, E.z, E.a, () => {
    for (const [x, q] of [[-4.6, 0.12], [4.9, -0.34]]) f.in(x, 0, 0, q, () => { f.k(-1.25, 1.25, 0.28, 0.62, -0.95, 0.95, F(DUNKEL), S.lack, '', 0.06); for (const u of [-0.8, 0.8]) for (const s of [-1, 1]) f.mit(quer(u, 0.42, s > 0 ? 0.72 : -0.86), () => { f.zyl(0, 0, 0, 0.14, 0.44, 0.44, 12, F(STAHL), S.metall, 'ou'); f.zyl(0, 0, s > 0 ? 0.14 : -0.05, s > 0 ? 0.19 : 0, 0.16, 0.16, 8, F(GELB), S.lack, 'ou'); }); });
    f.mit(eul(0, 0.02, 0, 0, 0.035, 0.022), () => {
      f.k(-l, l, y0, 3.2, -1.4, 1.4, c, S.lack, 'u', 0.14); f.k(-l + 0.1, l - 0.1, y0 - 0.14, y0 + 0.1, -1.3, 1.3, F(DUNKEL), S.lack, ''); f.k(-l + 0.3, l - 0.3, 3.18, 3.5, -1.1, 1.1, F('#b9bfc8'), S.lack, 'u', 0.14); for (const x of [-4.5, 0, 4.5]) f.k(x - 0.7, x + 0.7, 3.42, 3.62, -0.6, 0.6, F(STAHL), S.lack, 'u');
      for (const s of [-1, 1]) f.in(0, 0, 0, s > 0 ? 0 : PI, () => { f.k(-l + 0.05, l - 0.05, 1.42, 1.62, 1.4, 1.415, k, S.lack, 'h'); for (let i = 0; i < 9; i++) { const x = -l + 0.55 + i * 1.6, tuer = i % 4 === 1, w = 1.15; if (tuer) { f.k(x - 0.05, x + w + 0.05, 0.75, 2.85, 1.4, 1.42, F(ROT, 0.72), S.lack, 'h'); for (const q of [0, 0.59]) { f.k(x + q, x + q + 0.55, 0.8, 2.8, 1.42, 1.45, F(ROT, 1.15), S.lack, 'h'); f.k(x + q + 0.1, x + q + 0.45, 1.75, 2.6, 1.45, 1.455, F(GLAS), S.glas, 'h'); } } else { f.k(x - 0.05, x + w + 0.05, 1.75, 2.72, 1.4, 1.425, F('#b9bfc8'), S.metall, 'h'); f.k(x, x + w, 1.8, 2.67, 1.425, 1.43, i === 4 ? F('#ffca86', 0.7) : F(GLAS), i === 4 ? S.leucht : S.glas, 'h'); } } });
      f.in(l, 0, 0, PI / 2, () => bug(f, y0, ROT)); f.in(-l, 0, 0, -PI / 2, () => bug(f, y0, ROT));
    });
    // floor slabs its wheels have pushed up
    for (const [x, z, a, k2] of [[6.3, 1.0, 0.5, 0.16], [5.8, -1.2, 1.9, 0.2], [-6.4, 0.9, 2.6, 0.18]]) f.mit(eul(x, 0.02, z, a, k2, 0.1), () => f.k(-0.6, 0.6, -0.1, 0.1, -0.4, 0.4, F('#a59b90'), S.beton, ''));
  });
  d.schein(E.x + 7.6, 1.2, E.z - 1.6, 1.3, '#6a5020', 0.7, 0.2);
}

export function container(O, W, bilder) {
  const T = ['#2f6f9a', '#d0642c', '#e6d3ae'];
  CONTAINER_A.forEach(([x0, x1, z0, z1, e], n) => { const f = x0 < 40 ? W : O, h = T[n]; f.in((x0 + x1) / 2, BORD + 2.6 * e, (z0 + z1) / 2, 0, () => { const c = F(h), r = F(h, 0.78), w = 3, t = 1.25;
    f.k(-w, w, 0.1, 2.52, -t + 0.05, t - 0.05, c, S.lack, 'u'); for (const [y0, y1] of [[0, 0.18], [2.42, 2.6]]) { for (const s of [-1, 1]) f.k(-w, w, y0, y1, s > 0 ? t - 0.16 : -t, s > 0 ? t : -t + 0.16, r, S.lack, y0 ? '' : 'u'); for (const s of [-1, 1]) f.k(s > 0 ? w - 0.16 : -w, s > 0 ? w : -w + 0.16, y0, y1, -t, t, r, S.lack, y0 ? '' : 'u'); }
    for (const a of [-1, 1]) for (const s of [-1, 1]) f.k(a > 0 ? w - 0.18 : -w, a > 0 ? w : -w + 0.18, 0, 2.6, s > 0 ? t - 0.18 : -t, s > 0 ? t : -t + 0.18, r, S.lack, 'u'); for (let u = -2.62; u < 2.6; u += 0.44) { f.k(u, u + 0.24, 0.2, 2.4, -t, -t + 0.05, F(h, 1.14), S.lack, 'vuo'); f.k(u, u + 0.24, 0.2, 2.4, t - 0.05, t, F(h, 1.14), S.lack, 'huolr'); }   // the shaded side without rib edges: the shadow map would let the sun through there
    for (const z of [-0.72, -0.24, 0.24, 0.72]) { f.k(w - 0.05, w, 0.15, 2.45, z - 0.035, z + 0.035, F(STAHL), S.metall, 'l'); f.k(w, w + 0.03, 1.05, 1.15, z - 0.1, z + 0.1, F(DUNKEL), S.metall, 'l'); } for (const s of [-1, 1]) if (n === 1) f.in(0, 0, 0, s > 0 ? 0 : PI, () => bilder.push({ name: 'ar_tonnen', m: f.m.clone(), x: 1.9, y: 1.9, z: t + 0.01, b: 0.9, h: 0.5 })); }); });
}

function radsatz(f, [, x, z, w, t]) { f.in(x, BORD, z, w > t ? PI / 2 : 0, () => { f.mit(quer(0, 0.46, -0.95), () => { f.zyl(0, 0, 0, 1.9, 0.09, 0.09, 8, F(STAHL), S.metall, 'ou'); for (const u of [0.2, 1.55]) { f.zyl(0, 0, u, u + 0.13, 0.4, 0.4, 12, F('#6f7886'), S.metall, 'ou'); f.zyl(0, 0, u < 1 ? u + 0.13 : u - 0.05, u < 1 ? u + 0.18 : u, 0.46, 0.46, 12, F('#c3cbd6'), S.metall, 'ou'); f.zyl(0, 0, u - 0.06, u + 0.2, 0.17, 0.17, 8, F(GELB), S.lack, 'ou'); } }); for (const u of [-0.5, 0.42]) f.k(u - 0.1, u + 0.18, 0, 0.14, -0.9, 0.9, F(HOLZ, 0.8), S.holz, 'u'); }); }
function trommel(f, [, x, z, w, t], farbe) { const R = t / 2; f.in(x, BORD + R, z, PI / 2, () => { for (const u of [-w / 2, w / 2 - 0.12]) f.mit(quer(0, 0, u), () => { f.zyl(0, 0, 0, 0.12, R, R, 18, F(HOLZ), S.holz, 'ou'); { const q = u < 0 ? -0.015 : 0.12; f.zyl(0, 0, q, q + 0.015, 0.26, 0.26, 10, F(DUNKEL), S.metall, 'ou'); for (let i = 0; i < 6; i++) { const a = i * PI / 3; f.zyl(Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62, q, q + 0.015, 0.07, 0.07, 5, F(DUNKEL), S.metall, u < 0 ? 'u' : 'o'); } } }); f.mit(quer(0, 0, -w / 2 + 0.12), () => { for (let i = 0; i < 4; i++) { const a = (w - 0.24) / 4; f.zyl(0, 0, i * a, (i + 0.5) * a, R * 0.72, R * 0.78, 12, F(farbe), S.stoff, ''); f.zyl(0, 0, (i + 0.5) * a, (i + 1) * a, R * 0.78, R * 0.72, 12, F(farbe, 0.8), S.stoff, ''); } }); }); }
function fass(f, x, z, c = ROT) { f.zyl(x, z, BORD, BORD + 0.95, 0.29, 0.29, 10, F(c), S.lack, ''); for (const y of [0.33, 0.62, 0.9]) f.zyl(x, z, BORD + y, BORD + y + 0.05, 0.31, 0.31, 10, F(c, 1.25), S.lack, y > 0.8 ? 'o' : ''); f.zyl(x, z, BORD + 0.42, BORD + 0.58, 0.294, 0.294, 10, F(CREME), S.lack, ''); }

function spinde(f, d, bilder, [, x, z, , l]) {   // six lockers; the third is Ballast's and stands open
  f.in(x - 0.3, BORD, z + l / 2, PI / 2, () => { const b = l / 6; for (let i = 0; i < 6; i++) { const a = i * b, e = a + b, auf = i === 3, c = F(auf ? GELB : PETROL, auf ? 1 : 1.35);
    if (!auf) { f.k(a + 0.01, e - 0.01, 0.08, 2.1, 0, 0.55, c, S.lack, 'hu'); for (let j = 0; j < 4; j++) f.k(a + 0.18, e - 0.18, 1.72 + j * 0.07, 1.755 + j * 0.07, 0.55, 0.565, F(DUNKEL), S.lack, 'h'); f.k(e - 0.16, e - 0.11, 0.95, 1.2, 0.55, 0.59, F(STAHL), S.metall, 'h'); f.k(a + 0.18, a + 0.48, 1.45, 1.58, 0.55, 0.56, F(CREME), S.lack, 'h'); continue; }
    f.k(a, a + 0.03, 0.08, 2.1, 0, 0.55, c, S.lack, 'h'); f.k(e - 0.03, e, 0.08, 2.1, 0, 0.55, c, S.lack, 'h'); f.k(a, e, 2.05, 2.1, 0, 0.55, c, S.lack, 'h'); f.k(a, e, 0.08, 0.14, 0, 0.55, c, S.lack, 'h'); f.k(a, e, 1.62, 1.65, 0, 0.5, c, S.lack, 'h'); f.quad([a, 0.1, 0.01], [e, 0.1, 0.01], [e, 2.1, 0.01], [a, 2.1, 0.01], F('#8a5a2a'), S.lack, [0, 0, 1]);
    f.k(a + 0.15, e - 0.15, 0.72, 1.5, 0.08, 0.34, F(GELB, 1.1), S.stoff, '', 0.08); f.k(a + 0.145, e - 0.145, 1.0, 1.08, 0.075, 0.345, F('#fff4d0'), S.stoff); f.kugel(a + b / 2, 1.76, 0.28, 0.17, 12, F(GELB), S.lack, 0.8); f.zyl(a + b / 2, 0.28, 1.65, 1.7, 0.24, 0.2, 14, F(GELB), S.lack, 'ou'); for (const s of [-0.1, 0.12]) f.k(a + b / 2 + s - 0.07, a + b / 2 + s + 0.07, 0.14, 0.38, 0.1, 0.42, F('#6a4030'), S.lack, '');
    f.in(e, 0, 0.55, -PI / 2 - 0.35 + PI, () => 0); f.in(e - 0.02, 0, 0.55, -1.9, () => { f.k(-0.02, b - 0.04, 0.1, 2.08, -0.03, 0, c, S.lack, ''); }); }
  f.k(-0.03, l + 0.03, 2.1, 2.2, 0, 0.58, F(PETROL), S.lack, 'h'); f.k(0, l, 0, 0.08, 0, 0.5, F(DUNKEL), S.lack, 'hu');
  const m = 3.5 * b, z1 = 0.6; f.k(m - 0.42, m + 0.42, 2.24, 2.5, 0.46, 0.52, F(DUNKEL), S.lack, ''); bilder.push({ name: 'ar_name', m: f.m.clone(), x: m, y: 2.37, z: 0.53, b: 0.78, h: 0.24 }, { name: 'ar_mia', m: f.m.clone(), x: 2.5 * b, y: 1.15, z: z1 - 0.02, b: 0.52, h: 0.65, schief: 0.05 }, { name: 'ar_zettel', m: f.m.clone(), x: 4.5 * b, y: 1.12, z: z1 - 0.02, b: 0.42, h: 0.52, schief: -0.06 }); });
  d.schein(x + 0.5, BORD + 1.4, z - 0.35, 1.2, '#5a3a10');
}
function werkbank(f, bilder, [, x, z, w, l]) {
  f.in(x - w / 2, BORD, z + l / 2, PI / 2, () => { f.k(0, l, 0.86, 1, 0, w, F(HOLZ), S.holz, 'h'); for (const u of [0.08, l - 0.2]) f.k(u, u + 0.12, 0, 0.86, 0.05, w - 0.05, F(PETROL, 1.3), S.lack, 'uo'); f.k(0.3, l - 0.3, 0.25, 0.32, 0.05, w - 0.1, F(HOLZ, 0.8), S.holz); f.k(0.4, 1.1, 0.32, 0.66, 0.12, 0.5, F(ROT), S.lack, 'u'); f.k(0, l, 1.3, 2.5, 0, 0.05, F('#d2a366'), S.holz, 'h');
    for (let i = 0; i < 5; i++) { const u = 0.25 + i * 0.2; f.stab([u, 1.55, 0.08], [u, 2.0 + (i % 3) * 0.12, 0.08], 0.05, F(i % 2 ? GELB : STAHL), S.metall); f.k(u - 0.07, u + 0.07, 2.0 + (i % 3) * 0.12, 2.12 + (i % 3) * 0.12, 0.05, 0.11, F(STAHL), S.metall, 'h'); }
    f.k(1.75, 2.1, 1, 1.24, 0.3, 0.62, F('#2f6f9a'), S.lack, 'u'); f.zyl(1.35, 0.4, 1, 1.12, 0.05, 0.06, 9, F(ROT), S.lack); f.k(0.2, 0.7, 1, 1.4, 0.12, 0.42, F(GELB), S.lack, 'u'); f.k(0.27, 0.48, 1.1, 1.3, 0.42, 0.43, F('#ffca86', 0.7), S.leucht, 'h'); bilder.push({ name: 'ar_dienst', m: f.m.clone(), x: 1.75, y: 1.95, z: 0.06, b: 0.62, h: 0.63, schief: -0.03 }); });
}
function kiste(f, d, bilder, [, x, z, w, t, h]) {   // AEGIS crate broken open: inside a golden HELIOS cell, still running
  f.in(x, BORD, z, 0, () => { const c = F('#e4e8ee'), D = F('#5a6274'), a = w / 2, b = t / 2, o = h - 0.15; f.k(-a, a, 0.08, o, -b, b, c, S.lack, 'uo'); f.k(-a + 0.1, a - 0.1, 0, 0.1, -b + 0.05, b - 0.05, D, S.lack, 'u'); f.quad([-a, o - 0.12, -b], [a, o - 0.12, -b], [a, o - 0.12, b], [-a, o - 0.12, b], F('#2a2440'), S.stoff, [0, 1, 0]);
    for (const s of [-1, 1]) { f.k(s * a - 0.09, s * a + 0.09, 0, o + 0.04, -b - 0.02, b + 0.02, D, S.lack, 'u'); f.k(-a, a, o - 0.05, o + 0.03, s * b - 0.04, s * b + 0.04, D, S.lack, ''); }
    f.mit(eul(0, o + 0.1, -b - 0.02, 0, -1.25), () => f.k(-a, a, 0, 0.08, 0, 0.62, c, S.lack, ''));
    f.kugel(0, o + 0.12, 0.02, 0.33, 16, F('#ffcf5a', 0.95), S.leucht); for (let i = 0; i < 11; i++) { const q = i / 11 * 2 * PI; f.kugel(Math.cos(q) * 0.48, o + 0.02, 0.02 + Math.sin(q) * 0.42, 0.05, 4, F('#ffe9a8'), S.leucht); } f.zyl(0, 0.02, o - 0.12, o - 0.02, 0.56, 0.5, 18, F('#c8923a'), S.metall);
    for (const u of [-0.42, 0.34]) bilder.push({ name: u < 0 ? 'ar_aegis' : 'ar_helios', m: f.m.clone(), x: u, y: 0.52, z: b + 0.012, b: u < 0 ? 0.72 : 0.5, h: u < 0 ? 0.3 : 0.5 }); });
  d.schein(x, BORD + h, z + 0.1, 2.0, '#b06a10');
}

export function dinge(W, O, d, bilder) {
  let n = 0;
  for (const e of DINGE_A) { const [art, x, z, w, t] = e, f = x < 40 ? W : O;
    if (art === 'radsatz') radsatz(f, e); else if (art === 'trommel') trommel(f, e, n++ ? '#d0642c' : '#2f8f96'); else if (art === 'spinde') spinde(f, d, bilder, e); else if (art === 'werkbank') werkbank(f, bilder, e); else if (art === 'kiste') kiste(f, d, bilder, e);
    else if (art === 'faesser') for (const [u, v] of [[-0.62, -0.28], [0, -0.28], [0.62, -0.28], [-0.32, 0.28], [0.32, 0.28]]) fass(f, x + u, z + v);
    else if (art === 'schienen') { for (const u of [-2.3, 0, 2.3]) for (const y of [0, 0.3]) f.k(x + u - 0.12, x + u + 0.12, BORD + y, BORD + y + 0.12, z - t / 2, z + t / 2, F(HOLZ, 0.8), S.holz, ''); for (const y of [0.12, 0.42]) for (let i = 0; i < 5; i++) { const q = z - 0.4 + i * 0.2; f.k(x - w / 2, x + w / 2, BORD + y, BORD + y + 0.04, q - 0.08, q + 0.08, F('#7a5a50'), S.metall); f.k(x - w / 2, x + w / 2, BORD + y + 0.04, BORD + y + 0.18, q - 0.035, q + 0.035, F('#b9c1cc'), S.metall, 'u'); } } }
}
