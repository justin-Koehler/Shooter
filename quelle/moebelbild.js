// The picture of the movable furniture (data: moebel.js): each piece drawn round its own middle, y 0 = what it stands on,
// front towards +z; a hanging one with y 0 at its lower edge. All pieces of a flat are one mesh.
import * as THREE from 'three';
import { Form, S, F } from './brooklynform.js';
import { bauStoff } from './brooklynstoff.js';
import { KATALOG } from './moebel.js';

const EISEN = '#23262b', CREME = '#f2e6cc';
const beine = (f, b, t, h, c, r = 0.025) => { for (const x of [-b, b]) for (const z of [-t, t]) f.stab([x, 0, z], [x, h, z], r, F(c), S.holz); };
const polster = (f, b, t, c) => {
  f.k(-b, b, 0.1, 0.4, -t, t, F(c, 0.85), S.stoff, '', 0.07); f.k(-b + 0.14, b - 0.14, 0.4, 0.5, -t + 0.2, t, F(c), S.stoff, '', 0.06); f.k(-b, b, 0.4, 0.9, -t, -t + 0.22, F(c), S.stoff, '', 0.09);
  for (const s of [-1, 1]) f.k(s < 0 ? -b : b - 0.15, s < 0 ? -b + 0.15 : b, 0.4, 0.65, -t + 0.1, t, F(c, 0.9), S.stoff, '', 0.07); beine(f, b - 0.1, t - 0.1, 0.1, EISEN);
};
const BILD = {
  sessel: (f, c) => polster(f, 0.425, 0.425, c),
  couch: (f, c) => { polster(f, 0.85, 0.425, c); f.k(-0.006, 0.006, 0.4, 0.503, -0.22, 0.427, F(c, 0.6), S.stoff); },
  bett: (f, c) => { f.k(-0.5, 0.5, 0.08, 0.3, -1, 1, F('#6a3f28'), S.holz, '', 0.03); f.k(-0.47, 0.47, 0.3, 0.46, -0.97, 0.97, F(CREME), S.stoff, '', 0.07); f.k(-0.49, 0.49, 0.4, 0.5, -0.3, 0.99, F(c), S.tuch, '', 0.04); f.k(-0.32, 0.32, 0.45, 0.57, -0.9, -0.5, F('#f6f2ea'), S.stoff, '', 0.06); },
  stuhl: (f, c) => { beine(f, 0.18, 0.18, 0.45, c); f.k(-0.22, 0.22, 0.43, 0.48, -0.22, 0.22, F(c), S.holz, '', 0.015); for (const x of [-0.18, 0.18]) f.stab([x, 0.45, -0.19], [x, 0.9, -0.2], 0.022, F(c), S.holz); f.k(-0.2, 0.2, 0.68, 0.88, -0.22, -0.18, F(c), S.holz, '', 0.012); },
  tisch: (f, c) => { f.k(-0.45, 0.45, 0.39, 0.45, -0.275, 0.275, F(c), S.holz, '', 0.02); beine(f, 0.39, 0.21, 0.39, c, 0.03); },
  schreibtisch: (f, c) => { f.k(-0.65, 0.65, 0.7, 0.76, -0.325, 0.325, F(c), S.holz, '', 0.015); beine(f, 0.59, 0.27, 0.7, EISEN); f.k(0.2, 0.6, 0.42, 0.7, -0.3, 0.3, F(c, 0.8), S.holz, '', 0.01); f.k(0.34, 0.46, 0.55, 0.58, 0.3, 0.32, F('#d8a648'), S.metall); },
  regal: (f, c) => { for (const x of [-0.5, 0.46]) f.k(x, x + 0.04, 0, 1.8, -0.16, 0.16, F(c), S.holz, 'u'); f.k(-0.46, 0.46, 0.05, 1.78, -0.16, -0.14, F(c, 0.7), S.holz); const B = ['#a8382c', '#2f6a7a', '#d8962e', '#5a7a3a', '#6a4a7a'];
    for (let j = 0; j < 4; j++) { const y = 0.08 + j * 0.44; f.k(-0.46, 0.46, y - 0.03, y, -0.15, 0.16, F(c), S.holz); for (let i = 0; i < 9 - j * 2 % 5; i++) f.k(-0.43 + i * 0.09, -0.355 + i * 0.09, y, y + 0.22 + (i * 5 + j) % 3 * 0.05, -0.12, 0.08, F(B[(i + j * 2) % 5]), S.stoff, 'u'); } f.k(-0.5, 0.5, 1.76, 1.8, -0.16, 0.16, F(c), S.holz); },
  stehlampe: (f, c) => { f.zyl(0, 0, 0, 0.04, 0.16, 0.14, 12, F(EISEN), S.metall); f.stab([0, 0, 0], [0, 1.4, 0], 0.025, F(EISEN), S.metall); f.zyl(0, 0, 1.35, 1.65, 0.2, 0.12, 12, F(c), S.stoff, ''); f.kugel(0, 1.44, 0, 0.07, 8, F('#ffdf9f'), S.leucht); },
  pflanze: (f, c) => { f.zyl(0, 0, 0, 0.36, 0.15, 0.2, 12, F(c), S.stein); for (let i = 0; i < 14; i++) f.kugel(Math.cos(i * 2.4) * 0.14, 0.45 + i % 5 * 0.13, Math.sin(i * 2.4) * 0.14, 0.1 + i % 3 * 0.02, 7, F(['#4f7a35', '#6f9a35', '#3f6a30'][i % 3]), S.gras); },
  teppich: (f, c) => { for (const [o, k, y] of [[0, c, 0.066], [0.12, '#d8a648', 0.072], [0.22, c, 0.078]]) f.k(-1 + o, 1 - o, y - 0.006, y, -0.7 + o, 0.7 - o, F(k, o > 0.2 ? 0.75 : 1), S.tuch, 'u'); },
  tischlampe: (f, c) => { f.zyl(0, 0, 0, 0.03, 0.09, 0.08, 10, F(EISEN), S.metall); f.stab([0, 0, 0], [0, 0.3, 0], 0.018, F(EISEN), S.metall); f.zyl(0, 0, 0.27, 0.45, 0.14, 0.08, 10, F(c), S.stoff, ''); f.kugel(0, 0.33, 0, 0.045, 8, F('#ffe6b0'), S.leucht); },
  buecher: (f, c) => { for (let i = 0; i < 4; i++) f.k(-0.15 + i * 0.012, 0.15 - i * 0.008, i * 0.035, i * 0.035 + 0.033, -0.11 + i * 0.006, 0.11, F(i % 2 ? CREME : c, i === 2 ? 0.7 : 1), S.stoff); },
  tasse: (f, c) => { f.zyl(0, 0, 0, 0.11, 0.045, 0.052, 10, F(c), S.lack); f.stab([0.05, 0.03, 0], [0.075, 0.06, 0], 0.012, F(c), S.lack); f.stab([0.075, 0.06, 0], [0.05, 0.09, 0], 0.012, F(c), S.lack); },
  platte: (f, c) => { f.k(-0.23, 0.23, 0, 0.1, -0.18, 0.18, F(c), S.holz, '', 0.012); f.zyl(-0.04, 0, 0.1, 0.112, 0.15, 0.15, 16, F('#141218'), S.lack); f.zyl(-0.04, 0, 0.112, 0.116, 0.045, 0.045, 10, F('#c4322c'), S.lack); f.stab([0.17, 0.13, -0.11], [0.06, 0.125, 0.05], 0.01, F('#c9d0da'), S.metall); },
  poster: (f, c) => { f.k(-0.3, 0.3, 0, 0.85, -0.012, 0.004, F(CREME), S.stoff); f.k(-0.26, 0.26, 0.22, 0.81, 0.004, 0.008, F(c), S.lack, 'h'); f.kugel(0, 0.52, 0.008, 0.15, 12, F('#ffe9a8'), S.stoff, 1); f.k(-0.22, 0.22, 0.08, 0.15, 0.004, 0.008, F('#23262b'), S.lack, 'h'); },
  bild: (f, c) => { f.k(-0.4, 0.4, 0, 0.6, -0.025, 0.01, F(c), S.holz, '', 0.012); ['#6a5a9a', '#b86a8a', '#f58a6a', '#ffb46a'].forEach((k, i) => f.k(-0.35, 0.35, 0.5 - (i + 1) * 0.11 + 0.01, 0.5 - i * 0.11 + 0.01, 0.01, 0.014, F(k), S.lack, 'h')); for (let i = 0; i < 5; i++) f.k(-0.33 + i * 0.13, -0.24 + i * 0.13, 0.07, 0.15 + (i * 7) % 4 * 0.05, 0.014, 0.018, F('#2a2444'), S.lack, 'h'); },
  ledersofa: (f, c) => { polster(f, 0.9, 0.425, c); for (const x of [-0.25, 0.25]) f.k(x - 0.006, x + 0.006, 0.4, 0.503, -0.22, 0.427, F(c, 0.55), S.stoff); f.k(0.2, 0.52, 0.5, 0.506, 0, 0.26, F(c, 1.35), S.stoff); },
  kinositze: (f, c) => { for (const x of [-0.6, 0, 0.6]) { f.k(x - 0.035, x + 0.035, 0, 0.6, -0.2, 0.25, F(EISEN), S.metall, 'u', 0.015); f.k(x - 0.045, x + 0.045, 0.6, 0.65, -0.2, 0.3, F('#6a4228'), S.holz, '', 0.015); } for (const x of [-0.3, 0.3]) { f.k(x - 0.255, x + 0.255, 0.4, 0.5, -0.18, 0.325, F(c), S.stoff, '', 0.05); f.k(x - 0.255, x + 0.255, 0.48, 0.95, -0.325, -0.18, F(c, 0.85), S.stoff, '', 0.09); } },
  spind: (f, c) => { f.k(-0.4, 0.4, 0.06, 1.8, -0.25, 0.23, F(c), S.metall, '', 0.015); beine(f, 0.36, 0.2, 0.06, EISEN); for (const x of [-0.2, 0.2]) { f.k(x - 0.185, x + 0.185, 0.12, 1.74, 0.23, 0.244, F(c, 1.15), S.metall, 'h', 0.008); for (let i = 0; i < 4; i++) f.k(x - 0.09, x + 0.09, 1.5 + i * 0.045, 1.52 + i * 0.045, 0.244, 0.248, F(EISEN), S.metall, 'h'); f.k(x + 0.09, x + 0.12, 0.9, 1.02, 0.244, 0.25, F('#c9d0da'), S.metall, 'h'); } },
  rohrregal: (f, c) => { for (const x of [-0.56, 0.56]) { for (const z of [-0.14, 0.14]) f.stab([x, 0, z], [x, 1.7, z], 0.03, F(EISEN), S.metall); } for (let j = 0; j < 4; j++) { const y = 0.22 + j * 0.46; f.k(-0.6, 0.6, y, y + 0.045, -0.175, 0.175, F(c), S.holz, '', 0.008); } for (const [x, y, b, h, k] of [[-0.35, 0.265, 0.34, 0.26, '#5a6a58'], [0.25, 0.725, 0.26, 0.2, '#a8382c'], [-0.2, 1.185, 0.2, 0.16, '#c8862e']]) f.k(x - b / 2, x + b / 2, y, y + h, -0.13, 0.12, F(k), S.metall, 'u', 0.02); },
  trommel: (f, c) => { for (const y of [0, 0.44]) f.zyl(0, 0, y, y + 0.06, 0.4, 0.4, 18, F(c), S.holz, 'ou'); f.zyl(0, 0, 0.06, 0.44, 0.17, 0.17, 12, F(c, 0.7), S.holz, ''); for (let i = 0; i < 5; i++) f.zyl(0, 0, 0.1 + i * 0.06, 0.14 + i * 0.06, 0.2, 0.2, 12, F('#1a1a20'), S.stoff, ''); for (let i = 0; i < 6; i++) f.kugel(Math.cos(i) * 0.3, 0.5, Math.sin(i) * 0.3, 0.014, 6, F('#c9d0da'), S.metall); },
  koffer: (f, c) => { let y = 0; [[0.35, 0.225, 0.26, 1], [0.3, 0.2, 0.22, 0.7], [0.24, 0.16, 0.18, 1.25]].forEach(([b, t, h, hell], i) => { const u = (i - 1) * 0.025; f.k(u - b, u + b, y, y + h, -t, t, F(c, hell), S.stoff, '', 0.045); for (const s of [-1, 1]) f.k(u + s * b * 0.5 - 0.02, u + s * b * 0.5 + 0.02, y, y + h + 0.004, -t - 0.004, t + 0.004, F('#d8a648'), S.metall); y += h; }); },
  roehre: (f, c) => { f.k(-0.275, 0.275, 0.03, 0.44, -0.21, 0.19, F(c), S.holz, '', 0.05); beine(f, 0.2, 0.14, 0.04, EISEN, 0.02); f.k(-0.22, 0.1, 0.1, 0.38, 0.19, 0.205, F('#7fb8c8'), S.leucht, 'h', 0.03); for (const y of [0.16, 0.26]) f.kugel(0.19, y, 0.2, 0.032, 7, F('#d8a648'), S.metall); },
  emaille: (f, c) => { f.k(-0.35, 0.35, 0, 0.5, -0.02, 0.008, F(c), S.lack, '', 0.015); f.k(-0.31, 0.31, 0.04, 0.46, 0.008, 0.012, F(CREME), S.lack, 'h'); f.k(-0.28, 0.28, 0.07, 0.43, 0.012, 0.015, F(c), S.lack, 'h'); f.kugel(0, 0.25, 0.015, 0.11, 12, F(CREME), S.lack, 1); for (const x of [-0.2, 0.2]) f.k(x - 0.04, x + 0.04, 0.22, 0.28, 0.015, 0.018, F('#d8a648'), S.lack, 'h'); },
};
export const male = (f, p) => f.in(p.x, p.y, p.z, p.g, () => BILD[p.id](f, KATALOG[p.id].farben[p.f % KATALOG[p.id].farben.length]));

// all pieces of one flat, whose frame is w.s and whose floor is w.boden
export function bauMoebel(w, liste) {
  const f = new Form(); f.in(w.s.a[0], w.boden, w.s.a[1], w.s.w, () => { for (const p of liste) male(f, p); });
  const m = new THREE.Mesh(f.geometrie(), bauStoff()); m.receiveShadow = true; return m;
}
// the piece in hand: see-through, green where it may go, red where not
export function bauGeist(id, farbe) {
  const f = new Form(); male(f, { id, f: farbe, x: 0, y: 0, z: 0, g: 0 });
  return new THREE.Mesh(f.geometrie(), new THREE.MeshBasicMaterial({ color: 0x6dffa0, transparent: true, opacity: 0.5, depthWrite: false }));
}
