// The little collectors' figures of Pixel & Pappe: in the shop's cabinet (stadt_pixel_innen.js) and as statues one can
// put up at home (moebelbild.js).
import * as THREE from 'three';
import { S, F } from './brooklynform.js';

const EISEN = '#23262b', CREME = '#fff0d2', CHROM = '#c9d0da', HOLZ = '#8a5230', GELB = '#ffd23e', LILA = '#7a4fc0', PINK = '#ff5a9a';

export function pixelFiguren(f) {
  // ---- little figures, stand on y 0, front to +z: the three heroes, then what the comics and games brought along
  const sockel = (col = EISEN) => f.zyl(0, 0, 0, 0.025, 0.085, 0.075, 9, F(col), S.lack);
  const beine = (col, w = 0.035) => { for (const s of [-1, 1]) f.stab([s * w, 0.025, 0], [s * w * 0.6, 0.13, 0], 0.04, F(col), S.lack); };
  const arm = (s, x, y, col, z = 0.02) => f.stab([s * 0.045, 0.23, 0], [s * x, y, z], 0.028, F(col), S.lack);
  const rumpf = (col) => f.stab([0, 0.12, 0], [0, 0.25, 0], 0.09, F(col), S.lack, 0.065);
  const kopf = (col, y = 0.3, R = 0.047) => f.kugel(0, y, 0, R, 7, F(col), S.lack);
  // Button, the plush cat of the block: on a base as a figure, without one in the basket
  const knopf = () => { for (const s of [-1, 1]) f.kugel(s * 0.035, 0.05, 0.02, 0.03, 6, F('#c89a64'), S.stoff); f.kugel(0, 0.14, 0, 0.085, 9, F('#8a5a3c'), S.stoff); f.kugel(0, 0.27, 0, 0.07, 9, F('#8a5a3c'), S.stoff); for (const s of [-1, 1]) { f.dreieck([s * 0.02, 0.32, 0.02], [s * 0.075, 0.31, 0.02], [s * 0.065, 0.38, 0], F('#8a5a3c'), S.stoff, [0, 0, 1]); f.kugel(s * 0.027, 0.28, 0.064, 0.014, 5, F(EISEN), S.lack); } };
  const FIGUREN = [
    () => { sockel(); beine('#2b2838'); rumpf('#c4322c'); arm(-1, 0.12, 0.14, '#c4322c'); arm(1, 0.1, 0.3, '#c4322c'); kopf('#d8a078'); kopf('#ffc63e', 0.33, 0.04); f.stab([0.1, 0.24, 0.02], [0.14, 0.4, 0.02], 0.014, F(HOLZ), S.holz); f.k(0.1, 0.18, 0.37, 0.42, 0.012, 0.03, F(CHROM), S.metall); },   // firefighter with axe
    () => { sockel(); beine('#6a5a78'); rumpf('#f4efe2'); arm(-1, 0.12, 0.28, '#f4efe2'); arm(1, 0.11, 0.16, '#f4efe2'); kopf('#d8a078'); kopf('#2a1c24', 0.325, 0.045); f.dreieck([-0.13, 0.29, 0.03], [-0.19, 0.33, 0.02], [-0.11, 0.34, 0.03], F('#fff8ec'), S.lack, [0, 0, 1]); },   // the paper folder with a crane
    () => { sockel(); beine('#3a3658'); rumpf('#2f8fd0'); arm(-1, 0.1, 0.14, '#2f8fd0'); arm(1, 0.12, 0.24, '#2f8fd0'); kopf('#c48a60'); kopf('#e8468a', 0.33, 0.045); f.zyl(0.13, 0.03, 0.22, 0.29, 0.022, 0.022, 7, F(GELB), S.metall); },   // the kid with the spray can
    () => { sockel(LILA); knopf(); },   // Button
    () => { sockel(); beine('#5a6272', 0.045); f.k(-0.07, 0.07, 0.13, 0.27, -0.04, 0.045, F('#8a94a8'), S.metall, '', 0.015); arm(-1, 0.13, 0.15, '#8a94a8'); arm(1, 0.13, 0.15, '#8a94a8'); f.k(-0.055, 0.055, 0.275, 0.36, -0.045, 0.045, F('#c9d0da'), S.metall, '', 0.018); f.k(-0.035, 0.035, 0.31, 0.33, 0.045, 0.05, F('#ff5a4a'), S.leucht, 'h'); f.stab([0, 0.36, 0], [0, 0.4, 0], 0.01, F(EISEN), S.metall); f.kugel(0, 0.405, 0, 0.013, 5, F(PINK), S.leucht); },   // robot
    () => { sockel(); beine('#c9d0da'); rumpf('#e8ecf2'); arm(-1, 0.11, 0.18, '#e8ecf2'); arm(1, 0.13, 0.3, '#e8ecf2'); kopf('#e8ecf2', 0.31, 0.06); f.kugel(0, 0.31, 0.03, 0.038, 7, F('#2fd0c8'), S.glas); f.k(-0.045, 0.045, 0.15, 0.26, -0.09, -0.04, F('#ff7a2a'), S.lack, '', 0.012); },   // astronaut
    () => { sockel(); beine('#3f6a44', 0.05); f.kugel(0, 0.17, 0, 0.09, 9, F('#3f9d58'), S.lack); f.kugel(0, 0.29, 0.02, 0.065, 8, F('#3f9d58'), S.lack); for (const s of [-1, 1]) { f.kugel(s * 0.03, 0.315, 0.07, 0.018, 6, F(CREME), S.lack); f.dreieck([s * 0.02, 0.34, 0], [s * 0.06, 0.33, 0], [s * 0.07, 0.42, -0.01], F(GELB), S.lack, [0, 0, 1]); arm(s, 0.14, 0.24, '#3f9d58', 0.05); } f.stab([0, 0.1, -0.07], [0.09, 0.04, -0.13], 0.035, F('#3f9d58'), S.lack, 0.012); },   // little monster
    () => { sockel(); beine('#7a808c'); rumpf('#9aa4b4'); arm(-1, 0.11, 0.17, '#9aa4b4'); arm(1, 0.11, 0.17, '#9aa4b4'); kopf('#c9d0da', 0.31, 0.052); f.stab([0, 0.33, -0.01], [0, 0.41, -0.05], 0.025, F('#c8302c'), S.stoff, 0.008); f.k(-0.17, -0.09, 0.12, 0.25, 0.035, 0.055, F('#2f5fb0'), S.metall, '', 0.008); f.stab([0.11, 0.1, 0.03], [0.13, 0.36, 0.03], 0.012, F(CHROM), S.metall); },   // knight
  ];
  const figur = (i, x, y, z, a = 0, s = 1) => f.in(x, y, z, a, () => s === 1 ? FIGUREN[i]() : f.mit(new THREE.Matrix4().makeScale(s, s, s), FIGUREN[i]));
  return { knopf, figur, FIGUREN };
}
