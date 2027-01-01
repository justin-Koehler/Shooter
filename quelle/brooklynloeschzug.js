// Engine 9, the old fire engine of Station 9: round, a little too big in the cab, kept shiny. Front to +x, 7.4 m long, wheels on y = 0.
import * as THREE from 'three';
import { S, F, Form } from './brooklynform.js';

const ROT = '#b8322a', CREME = '#f7e9cb', GOLD = '#e2ac3c', CHROM = '#cfd6da', DUNKEL = '#23262f';
const quer = (x, y, z, s = 1) => new THREE.Matrix4().makeRotationX(Math.PI / 2 * s).setPosition(x, y, z), laengs = (x, y, z) => new THREE.Matrix4().makeRotationZ(-Math.PI / 2).setPosition(x, y, z);

// body with a round cross-section edge: outline in the side view, pushed out to both sides with a soft shoulder
function kabine(f, P, hw, farbe) {
  const Z = [[-1, 0.86], [-0.97, 0.94], [-0.9, 0.985], [-0.8, 1], [0, 1.005], [0.8, 1], [0.9, 0.985], [0.97, 0.94], [1, 0.86]], my = 1.6, mx = P.reduce((s, p) => s + p[0], 0) / P.length;
  f.haut(P.map(([x, y]) => Z.map(([z, k]) => [mx + (x - mx) * k, my + (y - my) * k, z * hw])), (i, j) => farbe(P[i][1]), S.lack, -1);
  for (const [j, s] of [[0, -1], [8, 1]]) { const k = Z[j][1], q = P.map(([x, y]) => [mx + (x - mx) * k, my + (y - my) * k, s * hw]); for (let i = 0; i + 1 < q.length; i++) f.dreieck([mx, my, s * hw], q[i], q[i + 1], farbe((P[i][1] + P[i + 1][1]) / 2 < 1.75 ? 1 : 2), S.lack, [0, 0, s]); }
}
// radVon(x, y, z): a form of its own for a wheel, centred on its hub, so that it can turn (engine9.js)
export function loeschzug(f, schilder, bilder, radVon = null) {
  const fein = !Form.grob;   // Niedrig and Kartoffel: no gauges, wheel nuts, hose coils or ladder braces
  const rot = F(ROT), hell = F(ROT, 1.18), creme = F(CREME), chrom = F(CHROM), dunkel = F(DUNKEL), glas = F('#1d2f3a');
  f.k(-3.55, 3.5, 0.42, 0.72, -0.95, 0.95, dunkel, S.metall, '', 0.05);
  // cab: round nose, upright screen, cream roof
  kabine(f, [[1.2, 0.62], [3.42, 0.62], [3.58, 0.72], [3.62, 0.95], [3.6, 1.35], [3.52, 1.6], [3.4, 2.1], [3.28, 2.5], [3.275, 2.51], [3.1, 2.76], [2.8, 2.88], [1.7, 2.9], [1.38, 2.84], [1.2, 2.66], [1.2, 2.51], [1.2, 2.5], [1.2, 0.62]].reverse(), 1.2, (y) => (y > 2.505 ? creme : y < 1.6 ? rot : hell));
  const sch = (z0, z1) => f.quad([3.565, 1.68, z0], [3.565, 1.68, z1], [3.335, 2.46, z1], [3.335, 2.46, z0], glas, S.glas, [1, 0.3, 0]); sch(-0.92, -0.04); sch(0.04, 0.92); for (const z of [-0.95, 0, 0.95]) f.stab([3.57, 1.64, z], [3.34, 2.5, z], 0.06, chrom, S.metall); for (const y of [[3.58, 1.64], [3.335, 2.49]]) f.stab([...y, -0.96], [...y, 0.96], 0.06, chrom, S.metall); for (const z of [-0.5, 0.42]) f.stab([3.59, 1.66, z], [3.45, 2.16, z + 0.26], 0.025, dunkel, S.metall);
  // face: tall chrome grille, double lamps, thick bumper with a bell
  f.k(3.56, 3.66, 0.86, 1.5, -0.5, 0.5, chrom, S.metall, 'l', 0.05); for (let i = 0; i < 5; i++) f.k(3.66, 3.675, 0.93 + i * 0.105, 0.985 + i * 0.105, -0.42, 0.42, dunkel, S.metall); for (const s of [-1, 1]) { f.k(3.54, 3.63, 0.92, 1.44, s * 0.82 - 0.24, s * 0.82 + 0.24, creme, S.lack, 'l', 0.05); for (const [y, r] of [[1.26, 0.15], [1.02, 0.09]]) { f.mit(laengs(3.6, y, s * 0.82), () => { f.zyl(0, 0, 0, 0.06, r + 0.03, r + 0.02, 14, chrom, S.metall); f.zyl(0, 0, 0.06, 0.075, r, r * 0.8, 14, F(r > 0.1 ? '#fff0c4' : '#ff9a3a'), S.leucht); }); } }
  f.k(3.42, 3.72, 0.44, 0.72, -1.2, 1.2, chrom, S.metall, '', 0.08); f.k(3.72, 3.725, 0.52, 0.64, -0.3, 0.3, F(GOLD), S.metall);
  // waist: cream stripe with a gold line, all along
  for (const s of [-1, 1]) { const z = (k) => [s > 0 ? k : -k - 0.02, s > 0 ? k + 0.02 : -k]; f.k(1.3, 3.42, 1.4, 1.62, ...z(1.2), creme, S.lack, '', 0.008); f.k(1.3, 3.42, 1.34, 1.37, ...z(1.2), F(GOLD), S.metall); f.k(-3.62, 1.12, 1.4, 1.62, ...z(1.225), creme, S.lack, '', 0.008); f.k(-3.62, 1.12, 1.34, 1.37, ...z(1.225), F(GOLD), S.metall);
    // doors: windows, seams, handles, mirror, the nine
    const zs = s * 1.206; for (const [a, b, o] of [[1.42, 2.18, 0], [2.36, 3.2, 0.12]]) { f.quad([a, 1.74, zs], [b, 1.74, zs], [b - o, 2.42, zs], [a, 2.42, zs], glas, S.glas, [0, 0, s]); f.stab([a, 1.72, zs], [b, 1.72, zs], 0.04, chrom, S.metall); f.stab([a, 2.44, zs], [b - o, 2.44, zs], 0.04, chrom, S.metall); f.stab([a, 1.72, zs], [a, 2.44, zs], 0.04, chrom, S.metall); f.stab([b, 1.72, zs], [b - o, 2.44, zs], 0.04, chrom, S.metall); } for (const x of [1.32, 2.27, 3.3]) f.k(x - 0.01, x + 0.01, 0.72, 2.5, ...(s > 0 ? [1.2, 1.206] : [-1.206, -1.2]), F(ROT, 0.55), S.lack); f.stab([1.95, 1.66, s * 1.235], [2.15, 1.66, s * 1.235], 0.045, chrom, S.metall);
    f.stab([3.28, 1.7, s * 1.18], [3.4, 1.86, s * 1.36], 0.035, chrom, S.metall); f.k(3.34, 3.44, 1.8, 2.24, s * 1.38 - 0.1, s * 1.38 + 0.1, chrom, S.metall, '', 0.04);
    f.in(0, 0, 0, s > 0 ? 0 : Math.PI, () => { bilder.push({ name: 'neun', m: f.m.clone(), x: s * 1.5, y: 1.06, z: 1.212, b: 0.42, h: 0.42 }); schilder.push({ name: 'motor9', m: f.m.clone(), x: s * -1.25, y: 2.2, z: 1.236, b: 2.5, h: 0.3, neig: 0 }); });
    // three shutters, pump panel with gauges, running board
    for (const [a, b, u] of [[-3.5, -2.92, 0.82], [-1.28, -0.34, 0.68], [-0.24, 0.42, 0.68]]) { f.k(a, b, u, 1.32, ...(s > 0 ? [1.225, 1.24] : [-1.24, -1.225]), chrom, S.metall, '', 0.006); for (let y = u + 0.05; y < 1.28; y += fein ? 0.085 : 0.2) f.k(a + 0.04, b - 0.04, y, y + 0.05, ...(s > 0 ? [1.24, 1.252] : [-1.252, -1.24]), F('#eef2f4'), S.metall); }
    if (fein) f.k(0.52, 1.14, 0.68, 1.32, ...(s > 0 ? [1.225, 1.25] : [-1.25, -1.225]), F('#8f9aa2'), S.metall, '', 0.01); if (fein) f.mit(quer(0, 0, s * 1.25, s), () => { for (const [x, y, r, c] of [[0.66, 1.18, 0.075, CREME], [0.84, 1.18, 0.075, CREME], [1.02, 1.18, 0.075, CREME]]) { f.zyl(x, -s * y, 0, 0.02, r, r, 12, F(GOLD), S.metall); f.zyl(x, -s * y, 0.02, 0.025, r * 0.75, r * 0.75, 12, F(c), S.lack); } for (const x of [0.7, 0.98]) { f.zyl(x, -s * 0.88, 0, 0.1, 0.11, 0.1, 12, F(GOLD), S.metall); f.zyl(x, -s * 0.88, 0.1, 0.12, 0.07, 0.07, 10, dunkel, S.metall); } });
    f.k(-1.3, 1.5, 0.4, 0.5, s > 0 ? 0.95 : -1.3, s > 0 ? 1.3 : -0.95, chrom, S.metall, '', 0.03);
    // wheels: big, cream rims, in round red arches
    for (const x of [2.42, -2.1]) { const r = 0.53; f.mit(quer(x, r, s * 0.82, s), () => f.zyl(0, 0, 0, 0.415, r + 0.12, r + 0.12, 24, F('#191a22'), S.stoff, 'o')); const g = radVon ? radVon(x, r, s * 0.82) : f; g.mit(quer(radVon ? 0 : x, radVon ? 0 : r, radVon ? 0 : s * 0.82, s), () => { g.zyl(0, 0, 0.1, 0.46, r, r - 0.03, 24, dunkel, S.stoff); g.zyl(0, 0, 0.44, 0.475, r * 0.66, r * 0.62, 20, creme, S.lack); g.zyl(0, 0, 0.45, 0.52, r * 0.3, r * 0.24, 12, F(GOLD), S.metall); if (fein) for (let i = 0; i < 8; i++) g.zyl(Math.cos(i * 0.785) * r * 0.46, Math.sin(i * 0.785) * r * 0.46, 0.46, 0.5, 0.035, 0.03, 6, chrom, S.metall); });
      for (let i = 0, n = fein ? 12 : 6; i < n; i++) { const p = (k, R) => [x + Math.cos(k / n * Math.PI) * R, r + Math.sin(k / n * Math.PI) * R]; f.stab([...p(i, r + 0.15), s * 1.24], [...p(i + 1, r + 0.15), s * 1.24], 0.09, F(ROT, 1.3), S.lack, 0.16); } }
  }
  // body behind the cab, cream rail, tail
  f.k(-3.66, 1.14, 0.68, 2.42, -1.22, 1.22, rot, S.lack, '', 0.14); f.k(1.1, 1.24, 0.7, 2.1, -0.9, 0.9, dunkel, S.metall); for (const s of [-1, 1]) { f.k(-3.6, 1.08, 2.42, 2.56, s > 0 ? 1.0 : -1.16, s > 0 ? 1.16 : -1.0, creme, S.lack, 'u', 0.04); f.stab([-3.4, 2.74, s * 1.08], [0.9, 2.74, s * 1.08], 0.05, chrom, S.metall); for (const x of [-3.4, -2, -0.6, 0.9]) f.stab([x, 2.5, s * 1.08], [x, 2.74, s * 1.08], 0.045, chrom, S.metall); f.k(-3.7, -3.64, 0.95, 1.25, s * 0.95 - 0.14, s * 0.95 + 0.14, F('#ff4030'), S.leucht, 'r', 0.02); f.stab([-3.7, 0.8, s * 0.7], [-3.7, 2.4, s * 0.7], 0.05, chrom, S.metall); } f.k(-3.67, -3.655, 0.8, 2.2, -0.55, 0.55, chrom, S.metall); for (let y = 0.88; y < 2.15; y += fein ? 0.12 : 0.3) f.k(-3.68, -3.665, y, y + 0.07, -0.5, 0.5, F('#eef2f4'), S.metall);
  // hose bed and two reels
  for (let i = 0; i < 7; i++) f.k(-3.3, -0.6, 2.42, 2.52 + (i % 2) * 0.07, -0.84 + i * 0.24, -0.63 + i * 0.24, F(i % 3 === 1 ? '#e8b13a' : CREME, 0.92), S.stoff, 'u', 0.04);
  for (const x of [-0.05, 0.68]) f.mit(quer(x, 2.76, -0.78), () => { f.zyl(0, 0, 0, 0.05, 0.33, 0.33, 18, F(ROT, 1.2), S.lack, 'ou'); f.zyl(0, 0, 1.5, 1.55, 0.33, 0.33, 18, F(ROT, 1.2), S.lack, 'ou'); for (let i = 0; i < 9; i += fein ? 1 : 8) f.zyl(0, 0, 0.06 + i * 0.16, fein ? 0.2 + i * 0.16 : 1.5, 0.27, 0.27, 14, F(x > 0 ? '#e8b13a' : '#2f3350', i % 2 ? 1.1 : 0.92), S.stoff, 'ou'); });
  // ladder over the whole length
  for (const [z, x0, x1, y] of [[0.4, -3.6, 3.0, 3.2], [0.28, -3.3, 3.3, 3.32]]) { for (const s of [-1, 1]) { f.stab([x0, y, s * z], [x1, y, s * z], 0.075, chrom, S.metall, 0.1); if (z > 0.3) f.stab([x0, y + 0.3, s * z], [x1 - 0.4, y + 0.3, s * z], 0.05, chrom, S.metall); } for (let x = x0 + 0.2; x < x1; x += 0.36) { f.stab([x, y, -z], [x, y, z], 0.05, z > 0.3 ? chrom : F(GOLD), S.metall); if (fein && z > 0.3 && x < x1 - 0.7) for (const s of [-1, 1]) f.stab([x, y, s * z], [x + 0.36, y + 0.3, s * z], 0.03, chrom, S.metall); } } for (const x of [-3.1, 1.9]) f.k(x - 0.08, x + 0.08, x > 0 ? 2.85 : 2.4, 3.18, -0.5, 0.5, rot, S.lack, '', 0.03);
  // lamps on the roof
  for (const s of [-1, 1]) { f.zyl(2.75, s * 0.82, 2.84, 2.94, 0.17, 0.15, 14, chrom, S.metall); f.zyl(2.75, s * 0.82, 2.94, 3.14, 0.13, 0.11, 14, F('#ff3b28'), S.leucht); f.kugel(2.75, 3.14, s * 0.82, 0.11, 12, F('#ff5a3a'), S.leucht, 0.6); }
}
