// The picture of renovating (data: renovieren.js): for each job what is broken before and what is new after. Walls, floors and
// lamp light are painted by raumlicht.js (RENO); here are the things one can see. Frame of the flat, as in wohnung.js.
import * as THREE from 'three';
import { Form, S, F } from './brooklynform.js';
import { bauStoff } from './brooklynstoff.js';
import { RENO } from './raumlicht.js';
import { ARBEITEN, gemacht, fertig } from './renovieren.js';
import { fenster } from './moebel.js';

const EISEN = '#23262b', HOLZ = '#5a3a28', HELL = '#b98a5a', CREME = '#f2e6cc', ROHR = '#c9d0da', ROST = '#8a4a26', GRUEN = '#2f6a58', PAPPE = '#a8855a', PI = Math.PI;
const BUNT = ['#a8382c', '#2f6a7a', '#d8962e', '#5a7a3a', '#6a4a7a'];

// cracked panes with cardboard and tape → curtains on a rod; just inside the wall with the window
function scheiben(w, oben) {
  const L = [0, ...(oben ? [oben] : [])].flatMap((y0) => fenster(w, y0).map(([a, b, , z1, u, o]) => [a, b, y0 + u, y0 + o, z1 - 0.05]));
  return [(f) => { for (const [a, b, u, o, z] of L) { const h = o - u, m = a + (b - a) * 0.35;
    for (const [p, q] of [[[m, u + h * 0.5], [a + 0.1, o - 0.05]], [[m, u + h * 0.5], [b - 0.2, o - 0.1]], [[m, u + h * 0.5], [m + 0.2, u + 0.05]], [[m, u + h * 0.5], [a + 0.05, u + h * 0.3]]]) f.stab([p[0], p[1], z], [q[0], q[1], z], 0.012, F(CREME), S.stoff);
    f.k(b - (b - a) * 0.38, b - 0.06, u + 0.02, u + h * 0.62, z - 0.012, z, F(PAPPE), S.stoff); f.stab([b - (b - a) * 0.4, u + h * 0.66, z - 0.014], [b - 0.04, u + h * 0.5, z - 0.014], 0.035, F('#c8c0a0'), S.stoff); } },
  (f) => { for (const [a, b, u, o, z] of L) { f.stab([a - 0.16, o + 0.04, z - 0.04], [b + 0.16, o + 0.04, z - 0.04], 0.025, F(EISEN), S.metall);
    for (const x of [a - 0.14, b - 0.12]) for (let i = 0; i < 3; i++) f.k(x + i * 0.085, x + i * 0.085 + 0.08, u - 0.05, o + 0.03, z - 0.05 - (i % 2) * 0.02, z - 0.03 - (i % 2) * 0.02, F('#c8702e', 0.85 + (i % 2) * 0.25), S.tuch); } }];
}
// a worn board hanging loose from one end: a bare bulb → a string of warm bulbs under the ceiling
function licht(x0, x1, y, z) {
  return [(f) => { const x = (x0 + x1) / 2; f.stab([x, y + 0.14, z], [x + 0.1, y - 0.35, z + 0.05], 0.012, F(EISEN), S.metall); f.kugel(x + 0.11, y - 0.4, z + 0.05, 0.05, 8, F('#8a8a7a'), S.glas);
    for (let i = 0; i < 4; i++) f.stab([x0, y + 0.12, z], [x0 + 0.15 + i * 0.12, y + 0.13 - (i % 2) * 0.2, z + 0.1], 0.004, F('#d8d4c8'), S.stoff); },
  (f) => { const n = 12; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, h = y + 0.12 - Math.sin((i % 4) / 4 * PI) * 0.12, j = i + 1; if (i < n) f.stab([x, h, z], [x0 + (x1 - x0) * j / n, y + 0.12 - Math.sin((j % 4) / 4 * PI) * 0.12, z], 0.008, F(EISEN), S.metall); f.kugel(x, h - 0.04, z, 0.028, 6, F('#ffd86a'), S.leucht); } }];
}

const TEILE = {
  keller(w) {
    const M = w.moebel;
    return {
      fenster: scheiben(w),
      licht: licht(9.6, 13.0, w.decke - 0.3, -1.3),
      kueche: (() => { const [a, b, d, e, h] = M.kueche, t = (b - a) / 3;
        return [(f) => { f.in(a + t, 0.12, e + 0.02, -0.35, () => f.k(0, t - 0.05, 0, h - 0.3, 0, 0.025, F('#6a5a30'), S.lack)); for (const [x, y, r] of [[a + 0.15, 0.5, 0.09], [b - 0.3, 0.25, 0.13], [a + 1.4, 0.65, 0.07]]) f.kugel(x, y, e - 0.02, r, 7, F(ROST), S.stoff, 0.02); f.k(a + 0.7, a + 0.95, h, h + 0.006, d + 0.25, e - 0.05, F(ROST, 0.7), S.stoff); },
          (f) => { for (let i = 0; i < 3; i++) { const x = a + i * t; f.k(x + 0.01, x + t - 0.02, 0.03, h - 0.07, e - 0.02, e + 0.015, F(GRUEN), S.lack, '', 0.012); f.k(x + t / 2 - 0.09, x + t / 2 + 0.07, h - 0.18, h - 0.15, e + 0.015, e + 0.05, F(ROHR), S.metall); }
            f.k(a - 0.04, b, h + 0.006, h + 0.012, d + 0.02, e + 0.03, F(HELL), S.holz, 'u'); for (let x = a, i = 0; x < b - 0.05; x += 0.15, i++) for (let y = h + 0.06, j = 0; j < 3; j++, y += 0.15) f.k(x + 0.005, x + 0.145, y, y + 0.14, d + 0.035, d + 0.045, F((i + j) % 2 ? '#e8e4d8' : '#7ab0b8'), S.lack); }]; })(),
      bad: (() => { const [, , , e] = M.badwand_hinten, [, , v] = M.badwand_vorn, h = M.badwand_hinten[4] - 0.2;
        return [(f) => { f.zyl(13.35, -2.75, 0, 0.26, 0.13, 0.16, 12, F('#8a8f9a'), S.metall, ''); f.zyl(13.35, -2.75, 0.18, 0.2, 0.14, 0.14, 12, F('#5a7a8a'), S.lack); for (const [x, y, r] of [[13.25, 1.9, 0.14], [13.6, 0.35, 0.18], [14.1, 1.6, 0.1]]) f.kugel(x, y, e + 0.012, r, 8, F('#3a4a34'), S.stoff, 0.01); for (const [p, q] of [[[14.46, 1.82, -2.52], [14.46, 1.5, -2.3]], [[14.46, 1.5, -2.3], [14.46, 1.3, -2.46]]]) f.stab(p, q, 0.012, F(EISEN), S.metall); },
          (f) => { for (const [z, s] of [[e, 1], [v, -1]]) for (let x = 13.1, i = 0; x < 14.4; x += 0.2, i++) for (let y = 0.05, j = 0; y < h; y += 0.2, j++) f.k(x + 0.006, x + 0.194, y, y + 0.188, Math.min(z, z + s * 0.014), Math.max(z, z + s * 0.014), F((i + j) % 2 ? '#e8e4d8' : '#4a8a9a'), S.lack);
            f.k(13.2, 14.3, 0.002, 0.04, -3.1, -2.2, F('#c8862e'), S.tuch, 'u', 0.015); f.k(14.42, 14.47, 1.15, 1.95, -2.62, -2.08, F(HELL), S.holz, '', 0.012); f.k(14.41, 14.42, 1.22, 1.88, -2.56, -2.14, F('#d8f0f8'), S.glas); f.stab([14.4, 2.02, -2.52], [14.4, 2.02, -2.18], 0.03, F('#fff0c8'), S.leucht); }]; })(),
    };
  },
  myrtle(w) {
    const u = w.decke, n = [0.5, 1.6, 2.7, 3.5, 8.9, 10.0, 11.1];   // places along the balcony rail that are clear of the stairs
    return {
      balkon: [(f) => { for (const x of n) { for (let i = 0; i < 3; i++) f.kugel(x + i * 0.17, 1.0 - (i % 2) * 0.35, 0.9, 0.05, 6, F(ROST), S.stoff); f.k(x - 0.2, x + 0.25, 0.006, 0.012, 0.1 + (x % 0.5), 0.5 + (x % 0.4), F(ROST, 0.8), S.stoff); } f.stab([1.6, 0.02, 0.6], [2.5, 0.06, 0.2], 0.03, F(ROST), S.metall); },
        (f) => { for (const [p, q] of [[0.1, 3.9], [8.6, 12.0]]) f.stab([p, 1.04, 0.9], [q, 1.04, 0.9], 0.075, F(GRUEN), S.lack);
          for (const [i, x] of n.entries()) { f.k(x - 0.3, x + 0.3, 0.72, 0.94, 0.94, 1.14, F('#a85a38'), S.stein, '', 0.02); for (let k = 0; k < 7; k++) { f.kugel(x - 0.24 + k * 0.08, 0.98 + (k % 3) * 0.04, 1.04, 0.07, 6, F(k % 2 ? '#4f7a35' : '#6f9a35'), S.gras); if (k % 2) f.kugel(x - 0.24 + k * 0.08, 1.07 + (k % 3) * 0.04, 1.06, 0.035, 6, F(BUNT[(i + k) % 3]), S.stoff); } } }],
    };
  },
  engine(w) {
    const o = w.oben, D = w.dach2, M = w.moebel, decke = o + w.deckeOben;
    const tueren = [0.7, 4.3];
    return {
      fenster: scheiben(w, o),
      licht: [(f) => { licht(1.0, 3.4, w.decke - 0.35, -2.0)[0](f); licht(9.4, 12.6, decke - 0.3, -2.0)[0](f); }, (f) => { licht(1.0, 7.4, w.decke - 0.3, -2.0)[1](f); licht(8.4, 13.4, decke - 0.3, -1.6)[1](f); }],
      kueche: (() => { const [a, , c, d, h] = M.kueche;
        return [(f) => { f.in(a - 0.02, 0.12, c + 0.1, -0.3, () => f.k(-0.025, 0, 0, h - 0.3, 0, 0.7, F('#4a5248'), S.lack)); for (const [y, z, r] of [[0.4, c + 1.1, 0.14], [0.65, c + 2.3, 0.09], [0.2, c + 3.0, 0.12]]) f.kugel(a, y, z, 0.02, 7, F(ROST), S.stoff, r); },
          (f) => { for (let i = 0; i < 4; i++) { const z = c + 0.03 + i * (d - c - 0.06) / 4, t = (d - c - 0.06) / 4 - 0.03; f.k(a - 0.015, a + 0.02, 0.06, h - 0.1, z, z + t, F('#a8382c'), S.lack, '', 0.012); f.k(a - 0.05, a - 0.015, h - 0.2, h - 0.17, z + t / 2 - 0.1, z + t / 2 + 0.1, F(ROHR), S.metall); }
            f.k(a - 0.03, a + 0.65, h, h + 0.006, c, d, F(ROHR), S.metall, 'u'); }]; })(),
      dach: [(f) => { f.zyl(10.4, -5.6, o, o + 0.3, 0.16, 0.2, 12, F('#8a8f9a'), S.metall, ''); f.zyl(10.4, -5.6, o + 0.2, o + 0.22, 0.17, 0.17, 12, F('#5a7a8a'), S.lack); f.zyl(10.62, -5.3, o + 0.004, o + 0.01, 0.26, 0.26, 11, F('#4a3a30'), S.lack); f.zyl(10.4, -5.6, decke - 0.028, decke - 0.022, 0.22, 0.22, 9, F('#8a7048'), S.putz, 'u'); f.zyl(10.55, -5.5, decke - 0.03, decke - 0.024, 0.13, 0.13, 7, F('#7a6040'), S.putz, 'u');
          for (const [x, z, g] of [[9.6, -3.0, 0.4], [11.8, -5.0, -0.8], [6.0, -5.5, 1.1]]) f.in(x, D, z, g, () => { f.k(-0.5, 0.5, 0.005, 0.03, -0.35, 0.35, F('#2a2630'), S.stoff); f.k(-0.3, 0.2, 0.03, 0.09, -0.06, 0.06, F(HOLZ), S.holz); }); },
        (f) => { for (let z = -7.35, i = 0; z < -0.45; z += 0.25, i++) f.k(5.0, 13.6, D + 0.004, D + 0.03, z, z + 0.235, F(HELL, 0.8 + ((i * 7) % 5) * 0.08), S.holz, 'u');
          f.in(9.6, D, -3.2, 0, () => { f.zyl(0, 0, 0.7, 0.75, 0.55, 0.55, 16, F(HOLZ), S.holz); f.stab([0, 0, 0], [0, 0.7, 0], 0.05, F(EISEN), S.metall); f.stab([0, 0.75, 0], [0, 2.2, 0], 0.025, F(ROHR), S.metall); f.zyl(0, 0, 2.0, 2.4, 1.2, 0.04, 10, F('#c4522c'), S.tuch, ''); });
          for (const x of [7.6, 11.6]) f.in(x, D, -1.4, 0, () => { f.k(-0.4, 0.4, 0.22, 0.34, -0.8, 0.5, F('#d8c8a0'), S.stoff, '', 0.05); f.k(-0.4, 0.4, 0.34, 0.85, -0.8, -0.62, F('#d8c8a0'), S.stoff, '', 0.05); for (const a of [-0.36, 0.3]) for (const b of [-0.72, 0.38]) f.k(a, a + 0.06, 0, 0.22, b, b + 0.06, F(HOLZ), S.holz, 'u'); });
          for (const x of [5.4, 13.2]) for (const z of [-6.9, -0.8]) { f.zyl(x, z, D, D + 0.4, 0.2, 0.28, 10, F('#a85a38'), S.stein); for (let k = 0; k < 9; k++) f.kugel(x + Math.cos(k * 2.4) * 0.17, D + 0.5 + (k % 4) * 0.14, z + Math.sin(k * 2.4) * 0.17, 0.13, 7, F(k % 2 ? '#4f7a35' : '#6f9a35'), S.gras); } }],
      garage: [(f) => { for (const [x, z] of [[1.3, -6.4], [6.4, -7.0]]) for (let i = 0; i < 3; i++) f.zyl(x + i * 0.06, z, i * 0.13, i * 0.13 + 0.12, 0.34, 0.34, 12, F('#1c1a20'), S.stoff);
          for (let i = 0; i < 34; i++) { const x = 0.8 + (i * 2.31) % 6.4, z = -7.0 + (i * 1.73) % 5.6; f.in(x, 0, z, i * 1.9, () => f.k(-0.06 - (i % 3) * 0.05, 0.06 + (i % 4) * 0.04, 0.003, 0.02 + (i % 3) * 0.02, -0.05, 0.05, F(i % 2 ? ROST : PAPPE, 0.7), S.stoff)); }
          for (const x of tueren) for (let i = 0; i < 6; i++) f.k(x + (i * 0.83) % 2.4, x + (i * 0.83) % 2.4 + 0.3 + (i % 3) * 0.1, 0.1 + (i % 4) * 0.3, 0.3 + (i % 4) * 0.32, 0.095, 0.1, F(ROST, 0.8 + (i % 3) * 0.15), S.stoff); },
        (f) => { for (const x of tueren) { for (let i = 0; i < 9; i++) f.k(x, x + 3, -w.boden + 0.02 + i * 0.39, -w.boden + 0.39 + i * 0.39, 0.092, 0.11, F('#c4322c', 0.94 + (i % 2) * 0.1), S.lack, '', 0.01); f.k(x + 0.1, x + 2.9, 1.5, 1.68, 0.11, 0.118, F(CREME), S.lack); for (let i = 0; i < 4; i++) f.k(x + 0.3 + i * 0.68, x + 0.8 + i * 0.68, 2.45, 2.75, 0.11, 0.12, F('#9fc4d0'), S.glas); }
          for (const [x0, x1] of [[0.6, 3.85], [4.15, 7.4]]) for (const [p, q, c, d] of [[x0, x1, -7.6, -7.5], [x0, x0 + 0.1, -7.5, -0.8], [x1 - 0.1, x1, -7.5, -0.8]]) f.k(p, q, 0.008, 0.012, c, d, F('#ffd23e'), S.lack, 'u');
          for (const z of [-7.9, -6.9]) { for (const y of [0.9, 1.75]) f.k(0.3, 0.9, y - 0.05, y, z, z + 0.85, F(ROHR), S.metall); for (const y of [0.9, 1.75]) f.in(0.6, y, z + 0.42, 0, () => { f.zyl(0, 0, 0, 0.24, 0.3, 0.3, 12, F('#1c1a20'), S.stoff); f.zyl(0, 0, 0.24, 0.25, 0.14, 0.14, 10, F(ROHR), S.metall); }); }
          f.k(7.6, 8.1, 0, 1.1, -7.2, -6.4, F('#a8382c'), S.lack, '', 0.04); for (let i = 0; i < 4; i++) f.k(7.57, 7.6, 0.2 + i * 0.22, 0.23 + i * 0.22, -7.1, -6.5, F(ROHR), S.metall); }],
    };
  },
};

// netz: the flat's meshes (wohnung_bild.js); shows what the save says; offen: the windows stand open, their cracks with them
export function zeigeRenovierung(o, netz, w, s, id) {
  if (!ARBEITEN[id]) return;
  const mesh = (male) => { const f = new Form(); f.in(w.s.a[0], w.boden, w.s.a[1], w.s.w, () => male(f)); const m = new THREE.Mesh(f.geometrie(), bauStoff()); m.receiveShadow = true; o.add(m); return m; };
  netz.reno ||= Object.fromEntries(Object.entries(TEILE[id](w)).map(([was, [alt, neu]]) => [was, [mesh(alt), mesh(neu)]]));
  for (const [was, [alt, neu]] of Object.entries(netz.reno)) { const da = fertig(s, id, was); alt.visible = !da; neu.visible = da; }
  if (RENO[id]) RENO[id].value = ['wand', 'boden', 'licht'].map((was) => +gemacht(s, id).includes(was));
}
