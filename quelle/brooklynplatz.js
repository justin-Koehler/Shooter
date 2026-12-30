// What fills the Brooklyn block between the big shapes: sedans and the yellow cab, planters, fountain, food cart, yard walls.
import { markise, waren } from './brooklynhaus.js';
import { strauch } from './brooklyngruen.js';
import { F, S, lcg } from './brooklynform.js';
import { BORD, BEETE, BRUNNEN, WAGEN_B, HAEUSER, lage, LAEDEN_H, LADEN_H, STEG, anLinie, HB } from './brooklynplan.js';

// four-door sedan, front to +x; 5.2 m long. taxi: roof sign and chequered stripe
export function limousine(f, farbe, taxi = false) {
  const c = F(farbe), hell = F(farbe, 1.12), SCHWARZ = F('#17191c'), CHROM = F('#b9bfc2'), GLAS = F('#1d2f3a');
  // body: rings along the car, each from sill to belt line [x, bottom, belt, half width]
  const R = [[-2.6, 0.42, 0.74, 0.8], [-2.52, 0.3, 0.92, 0.88], [-1.9, 0.26, 0.98, 0.94], [-1.2, 0.24, 0.96, 0.95], [0.9, 0.24, 0.93, 0.95], [1.3, 0.26, 0.92, 0.94], [2.2, 0.28, 0.82, 0.9], [2.52, 0.32, 0.72, 0.82], [2.6, 0.42, 0.64, 0.76]];
  // one smooth skin from sill over the bonnet to the other sill; rows between the rings by a soft curve
  const Z = [[-1, 0], [-1.03, 0.2], [-1.05, 0.42], [-1.05, 0.62], [-1.01, 0.82], [-0.93, 0.95], [-0.78, 1], [-0.4, 1.02], [0, 1.03], [0.4, 1.02], [0.78, 1], [0.93, 0.95], [1.01, 0.82], [1.05, 0.62], [1.05, 0.42], [1.03, 0.2], [1, 0]], X = [];
  for (let i = 0; i + 1 < R.length; i++) for (let k = 0; k < 4; k++) { const u = k / 4, a = R[Math.max(0, i - 1)], b = R[i], q = R[i + 1], e = R[Math.min(R.length - 1, i + 2)]; X.push(b.map((_, n) => { const m0 = (q[n] - a[n]) / 2, m1 = (e[n] - b[n]) / 2, w = u * u, v = w * u; return n ? (2 * v - 3 * w + 1) * b[n] + (v - 2 * w + u) * m0 + (3 * w - 2 * v) * q[n] + (v - w) * m1 : b[0] + (q[0] - b[0]) * u; })); } X.push(R.at(-1));
  const G = X.map(([x, u, o, h]) => Z.map(([z, y]) => [x, u + (o - u) * y, z * h * 0.96])); f.haut(G, (i, j) => (j > 3 && j < 13 ? hell : c), S.lack, -1);
  for (const [g, s] of [[G[0], -1], [G.at(-1), 1]]) for (let j = 0; j < 8; j++) f.quad(g[j], g[j + 1], g[15 - j], g[16 - j], j > 3 ? hell : c, S.lack, [s, 0, 0]);
  f.k(-2.4, 2.4, 0.16, 0.3, -0.8, 0.8, SCHWARZ, S.metall, 'o');
  // cabin: body-coloured frame, dark panes a little proud of it
  const y0 = 0.92, y1 = 1.42, B = [-1.62, 1.16, 0.83], D = [-1.02, 0.36, 0.67];
  const e = (x, y, z) => [x, y, z], mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);
  const flaeche = (a, b, cc, d, aus, teile) => { f.quad(a, b, cc, d, c, S.lack, aus); for (const [u0, u1] of teile) { const P = (u, v) => mix(mix(a, b, u), mix(d, cc, u), v).map((q, i) => q + aus[i] * 0.012); f.quad(P(u0, 0.1), P(u1, 0.1), P(u1, 0.84), P(u0, 0.84), GLAS, S.glas, aus); } };
  for (const s of [1, -1]) flaeche(e(B[0], y0, B[2] * s), e(B[1], y0, B[2] * s), e(D[1], y1, D[2] * s), e(D[0], y1, D[2] * s), [0, 0.2, s], [[0.12, 0.46], [0.5, 0.88]]);
  flaeche(e(B[1], y0 - 0.02, B[2]), e(B[1], y0 - 0.02, -B[2]), e(D[1], y1, -D[2]), e(D[1], y1, D[2]), [1, 0.6, 0], [[0.06, 0.94]]); flaeche(e(B[0], y0, B[2]), e(B[0], y0, -B[2]), e(D[0], y1, -D[2]), e(D[0], y1, D[2]), [-1, 0.6, 0], [[0.08, 0.92]]);
  f.k(D[0] - 0.04, D[1] + 0.04, y1 - 0.05, y1 + 0.09, -D[2] - 0.04, D[2] + 0.04, hell, S.lack, 'u', 0.09);
  // wheels in dark arches
  for (const x of [-1.62, 1.6]) for (const s of [1, -1]) f.mit(new f.m.constructor().makeRotationX(Math.PI / 2 * s).setPosition(x, 0.35, 0.72 * s), () => { f.zyl(0, 0, 0, 0.225, 0.44, 0.44, 18, SCHWARZ, S.stoff); f.zyl(0, 0, 0.1, 0.26, 0.35, 0.34, 18, F('#202225'), S.stoff); f.zyl(0, 0, 0.2, 0.275, 0.22, 0.2, 14, CHROM, S.metall); f.zyl(0, 0, 0.2, 0.29, 0.07, 0.06, 8, F('#6d7478'), S.metall); });
  // bumpers, grille, lamps, plates, mirrors, door lines and handles
  for (const s of [1, -1]) { f.k(s > 0 ? 2.5 : -2.68, s > 0 ? 2.68 : -2.5, 0.34, 0.52, -0.84, 0.84, F(taxi ? '#2b2d30' : farbe, 0.8), S.lack, '', 0.04); f.k(s > 0 ? 2.68 : -2.695, s > 0 ? 2.695 : -2.68, 0.37, 0.5, -0.2, 0.2, F('#e8d9a0'), S.putz); }
  f.k(2.56, 2.63, 0.54, 0.66, -0.36, 0.36, SCHWARZ, S.metall); for (let i = -3; i <= 3; i++) f.k(2.62, 2.64, 0.54, 0.66, i * 0.1 - 0.012, i * 0.1 + 0.012, CHROM, S.metall);
  for (const s of [1, -1]) {
    f.k(2.5, 2.625, 0.54, 0.67, s * 0.58 - 0.17, s * 0.58 + 0.17, F('#fff3d2'), S.leucht, '', 0.02); f.k(-2.625, -2.5, 0.58, 0.76, s * 0.62 - 0.16, s * 0.62 + 0.16, F('#d0201a'), S.leucht, '', 0.02);
    f.k(0.72, 0.9, 0.96, 1.08, s * 0.98 - 0.07, s * 0.98 + 0.07, c, S.lack, '', 0.03);
    for (const x of [-1.02, -0.18, 0.86]) f.k(x - 0.008, x + 0.008, 0.34, 0.9, s * 0.956 - 0.004, s * 0.956 + 0.004, SCHWARZ, S.metall);
    for (const x of [-0.42, 0.6]) f.k(x - 0.1, x + 0.1, 0.76, 0.8, s * 0.96 - 0.015, s * 0.96 + 0.015, CHROM, S.metall);
    if (taxi) for (let i = 0; i < 17; i++) f.k(-0.98 + i * 0.108, -0.98 + (i + 1) * 0.108, i % 2 ? 0.6 : 0.65, i % 2 ? 0.65 : 0.7, s * 0.962 - 0.004, s * 0.962 + 0.004, SCHWARZ, S.putz);
  }
  if (taxi) { f.k(-0.62, -0.02, y1 + 0.08, y1 + 0.12, -0.4, 0.4, SCHWARZ, S.metall); f.k(-0.42, -0.22, y1 + 0.12, y1 + 0.36, -0.36, 0.36, F('#ffce57'), S.leucht, '', 0.02); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -0.24 + i * 0.16, x = s > 0 ? -0.22 : -0.424; f.k(x, x + 0.004, y1 + 0.17, y1 + 0.31, z - 0.045, z + 0.045, SCHWARZ, S.putz); } }
}

function beet(f, [x, z, w, d], r, gruen) {   // stone planter with a hedge: chest-high cover
  const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, st = F('#b9a98c');
  f.k(x0, x1, BORD, BORD + 0.5, z0, z1, st, S.stein, 'uo'); for (const [a, b, c, e] of [[x0 - 0.06, x1 + 0.06, z0 - 0.06, z0 + 0.3], [x0 - 0.06, x1 + 0.06, z1 - 0.3, z1 + 0.06], [x0 - 0.06, x0 + 0.3, z0 + 0.3, z1 - 0.3], [x1 - 0.3, x1 + 0.06, z0 + 0.3, z1 - 0.3]]) f.k(a, b, BORD + 0.5, BORD + 0.64, c, e, F('#cdbd9f'), S.stein, '', 0.03);
  f.quad([x0, BORD + 0.55, z0], [x1, BORD + 0.55, z0], [x1, BORD + 0.55, z1], [x0, BORD + 0.55, z1], F('#4a3524'), S.gras, [0, 1, 0]);
  const lang = Math.max(w, d), n = Math.round(lang / 0.95), quer = d > w, ort = (u, v) => (quer ? [x + v, z + u] : [x + u, z + v]);
  for (let i = 0; i < n; i++) { const [a, b] = ort(-lang / 2 + 0.6 + i * (lang - 1.2) / (n - 1), (r() - 0.5) * 0.5); strauch(gruen, a, BORD + 0.52, b, 0.62 + r() * 0.2, [0, 2, 1, 0, 2][(i + (x | 0)) % 5], r, f); }
  for (let i = 0; i < n * 5; i++) { const s = i % 2 ? 1 : -1, [a, b] = ort((r() - 0.5) * (lang - 0.9), s * (Math.min(w, d) / 2 - 0.42 - r() * 0.12)), y = BORD + 0.62 + r() * 0.16, c = F(['#f0a21c', '#e4572e', '#f5d04a', '#d86aa0'][(i / 5 | 0) % 4]); f.stab([a, BORD + 0.54, b], [a, y, b], 0.018, F('#3f8a46'), S.gras); for (let q = 0; q < 5; q++) { const e = q * 1.2566 + i, o = 0.052; f.dreieck([a, y, b], [a + Math.cos(e - 0.5) * o, y + 0.022, b + Math.sin(e - 0.5) * o], [a + Math.cos(e + 0.5) * o, y + 0.022, b + Math.sin(e + 0.5) * o], c, S.stoff, [0, 1, 0]); } }
}
function achteck(f, x, z, y0, y1, a, c, st, innen = 0) {   // eight-sided ring or slab, apothem a
  const R = (q) => q / Math.cos(Math.PI / 8), p = (i, q, y) => { const w = (i + 0.5) * Math.PI / 4; return [x + Math.cos(w) * R(q), y, z + Math.sin(w) * R(q)]; };
  for (let i = 0; i < 8; i++) { const w = (i + 1) * Math.PI / 4, n = [Math.cos(w), 0, Math.sin(w)]; f.quad(p(i, a, y0), p(i + 1, a, y0), p(i + 1, a, y1), p(i, a, y1), c, st, n); if (innen) f.quad(p(i, innen, y0), p(i + 1, innen, y0), p(i + 1, innen, y1), p(i, innen, y1), c, st, n.map((q) => -q)); f.quad(p(i, a, y1), p(i + 1, a, y1), p(i + 1, innen, y1), p(i, innen, y1), c, st, [0, 1, 0]); }
}
function brunnen(f) {   // fountain with a bronze globe
  const [x, z, a] = BRUNNEN, st = F('#c2b294'), h = F('#d8c8a8'), BRONZE = F('#8a5a2c'), WASSER = F('#2f8fa3');
  achteck(f, x, z, BORD, BORD + 0.12, a + 0.45, F('#a99a80'), S.stein); achteck(f, x, z, BORD + 0.12, BORD + 0.6, a, st, S.stein, a - 0.34); achteck(f, x, z, BORD + 0.6, BORD + 0.74, a + 0.07, h, S.stein, a - 0.42);
  achteck(f, x, z, BORD + 0.4, BORD + 0.46, a - 0.3, WASSER, S.glas);
  achteck(f, x, z, BORD + 0.3, BORD + 1.5, 0.55, st, S.stein); achteck(f, x, z, BORD + 1.5, BORD + 1.66, 0.75, h, S.stein); f.zyl(x, z, BORD + 1.66, BORD + 2.2, 0.36, 0.16, 12, BRONZE, S.metall);
  const m = BORD + 3.2, R = 1; f.kugel(x, m, z, 0.5, 14, F('#d99a2b'), S.metall);
  for (const [k, n] of [[0, 0], [1.1, 0.5], [-0.9, 1.4], [1.57, 0]]) { const p = (t) => { const c = Math.cos(t) * R, s = Math.sin(t) * R, y = s * Math.sin(k), q = s * Math.cos(k); return [x + c * Math.cos(n) + q * Math.sin(n), m + y, z - c * Math.sin(n) + q * Math.cos(n)]; }; for (let i = 0; i < 24; i++) f.stab(p(i / 24 * 6.2832), p((i + 1) / 24 * 6.2832), 0.07, BRONZE, S.metall, 0.1); }
  for (let i = 0; i < 4; i++) { const w = i * Math.PI / 2, c = Math.cos(w), s = Math.sin(w); let v = null; for (let j = 0; j <= 6; j++) { const t = j / 6, p = [x + c * (0.75 + t * 1), BORD + 1.45 + t * 0.55 - t * t * 1.55, z + s * (0.75 + t * 1)]; if (v) f.stab(v, p, 0.05, F('#bfe6ea'), S.glas); v = p; } }
}
function imbiss(f) {   // hot dog cart with a parasol
  f.k(-0.95, 0.95, 0.42, 1.05, -0.5, 0.5, F('#c8ccce'), S.metall, '', 0.04); f.k(-0.96, 0.96, 0.58, 0.86, -0.51, 0.51, F('#c23028'), S.putz); f.k(-1.0, 1.0, 1.05, 1.1, -0.56, 0.56, F('#e4e2da'), S.metall, '', 0.02); f.k(-0.9, 0.1, 1.1, 1.38, -0.4, 0.05, F('#9fa8ab'), S.metall, 'u', 0.03);
  for (const x of [-0.6, 0.6]) for (const s of [1, -1]) f.mit(new f.m.constructor().makeRotationX(Math.PI / 2 * s).setPosition(x, 0.3, 0.42 * s), () => { f.zyl(0, 0, 0, 0.1, 0.3, 0.3, 14, F('#202225'), S.stoff); f.zyl(0, 0, 0.05, 0.12, 0.16, 0.14, 10, F('#b9bfc2'), S.metall); });
  ['#d8a02a', '#c23028', '#4f8a3a'].forEach((c, i) => f.zyl(0.35 + i * 0.18, 0.25, 1.1, 1.36, 0.055, 0.03, 8, F(c), S.stoff)); f.zyl(0.5, -0.1, 1.1, 2.5, 0.03, 0.03, 6, F('#d8d4c8'), S.metall);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, b = (i + 1) / 12 * 6.2832, R = 1.45, p = (w, r, y) => [0.5 + Math.cos(w) * r, y, -0.1 + Math.sin(w) * r], c = F(i % 2 ? '#f0e4cc' : '#e0a21e'); f.dreieck([0.5, 2.75, -0.1], p(a, R, 2.3), p(b, R, 2.3), c, S.stoff, [0, 1, 0]); f.dreieck([0.5, 2.73, -0.1], p(a, R, 2.28), p(b, R, 2.28), c, S.stoff, [0, -1, 0]); f.quad(p(a, R, 2.3), p(b, R, 2.3), p(b, R, 2.16), p(a, R, 2.16), c, S.stoff, [Math.cos(a), 0, Math.sin(a)]); }
}
// wall painting, w x h in the plane z = 0: rays around a sun over blocks of houses
function wandbild(f, w, h, T, saat) {
  const r = lcg(saat), z = 0.03, mx = w * 0.5, my = h * 0.28; f.k(0, w, 0, h, 0, z, F(T[0]), S.putz, 'h');
  const rand = (a) => { const c = Math.cos(a), s = Math.sin(a), t = Math.min(c > 1e-4 ? (w - mx) / c : c < -1e-4 ? -mx / c : 1e9, s > 1e-4 ? (h - my) / s : 1e9); return [mx + c * t, my + s * t, z + 0.012]; }, ecken = [0, Math.atan2(h - my, w - mx), Math.atan2(h - my, -mx), Math.PI];
  const n = 18; for (let i = 0; i < n; i += 2) { const A = [i / n * Math.PI, ...ecken.filter((q) => q > i / n * Math.PI && q < (i + 1) / n * Math.PI), (i + 1) / n * Math.PI]; for (let j = 0; j + 1 < A.length; j++) f.dreieck([mx, my, z + 0.012], rand(A[j]), rand(A[j + 1]), F(T[1]), S.putz, [0, 0, 1]); }
  for (const [R, c, d] of [[h * 0.44, T[2], 0.02], [h * 0.34, T[3], 0.028]]) for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI, b = (i + 1) / 20 * Math.PI; f.dreieck([mx, my, z + d], [mx + Math.cos(a) * R, my + Math.sin(a) * R, z + d], [mx + Math.cos(b) * R, my + Math.sin(b) * R, z + d], F(c), S.putz, [0, 0, 1]); }
  let u = 0; while (u < w - 0.05) { const b = Math.min(w - u, 0.5 + r() * 0.8), hh = my * (0.7 + r() * 0.9); f.quad([u, 0, z + 0.036], [u + b, 0, z + 0.036], [u + b, hh, z + 0.036], [u, hh, z + 0.036], F(T[4], 0.8 + r() * 0.5), S.putz, [0, 0, 1]); for (let i = 0; i < 3; i++) if (r() < 0.7 && b > 0.5) f.quad([u + 0.14, hh - 0.3 - i * 0.32, z + 0.04], [u + 0.3, hh - 0.3 - i * 0.32, z + 0.04], [u + 0.3, hh - 0.14 - i * 0.32, z + 0.04], [u + 0.14, hh - 0.14 - i * 0.32, z + 0.04], F(T[3]), S.putz, [0, 0, 1]); u += b; }
}
function garage(f, w, h, farbe) {   // roller gate with frame, lamp above
  const c = F(farbe); f.k(-0.2, w + 0.2, 0, h + 0.3, 0, 0.1, F('#d2bd98'), S.stein, 'hu', 0.03); for (let y = 0.05; y < h - 0.02; y += 0.2) { f.quad([0, y, 0.13], [w, y, 0.13], [w, y + 0.15, 0.16], [0, y + 0.15, 0.16], c, S.lack, [0, 0, 1]); f.quad([0, y + 0.15, 0.16], [w, y + 0.15, 0.16], [w, y + 0.2, 0.13], [0, y + 0.2, 0.13], F(farbe, 0.7), S.lack, [0, 1, 0.3]); }
  f.k(w / 2 - 0.3, w / 2 + 0.3, h + 0.5, h + 0.6, 0, 0.45, F('#2f3a36'), S.lack); f.k(w / 2 - 0.22, w / 2 + 0.22, h + 0.45, h + 0.5, 0.08, 0.4, F('#ffdf9a'), S.leucht);
}
// shops under the railway and the catwalk; local x along the line (north), local z = right of it (east)
function baueUnterbahn(zelle, schilder, r) {
  const V = LADEN_H, l = V.lang / 2, HOLZ = F('#8a5a38'), GRUEN = '#177a80', STAHL = F('#7d868a');
  const FARBE = { taco: ['#b5402a', ['#d8432c', '#f6e6c4']], halle: ['#1f5a50', ['#2f7f6a', '#f2e8cf']], blumen: ['#6a3558', ['#d9738f', '#f8ead8']] };
  for (const L of LAEDEN_H) {
    const o = anLinie(L.z), [lk, mk] = FARBE[L.art], c = F(lk), offen = L.art === 'halle';
    zelle(o.x, o.z).in(o.x, BORD, o.z, o.a, (f) => {
      const schild = (z, a) => f.in(0, 0, z, a, () => { f.k(-2.6, 2.6, V.h - 0.1, V.h + 0.75, -0.08, 0.08, F(lk, 0.8), S.lack, '', 0.03); schilder.push({ name: L.art, m: f.m.clone(), x: 0, y: V.h + 0.33, z: 0.09, b: 4.9, h: 0.62, neig: 0 }); });
      f.k(-l - 0.25, l + 0.25, V.h - 0.22, V.h, V.q0 - 0.25, V.q1 + 0.25, F('#5c5f5e'), S.dach, '', 0.04); for (let u = -l; u < l; u += 0.7) f.k(u, u + 0.08, V.h, V.h + 0.05, V.q0 - 0.2, V.q1 + 0.2, STAHL, S.metall, 'u');
      for (const u of [-l, l - 0.3]) { f.k(u, u + 0.3, 0, V.h - 0.2, V.q0, V.q1, F('#9c4a34'), S.ziegel, 'u'); }
      for (const s of [-1, 1]) f.in(s * l, 0, (V.q0 + V.q1) / 2, s * Math.PI / 2, () => f.in(-2.1, 0.25, 0, 0, () => wandbild(f, 4.2, 2.5, L.art === 'taco' ? ['#e2a63a', '#d9682f', '#f3d98a', '#f7ecc8', '#7a2a20'] : L.art === 'halle' ? ['#3f8f92', '#69b3a8', '#f0b23c', '#f6df9a', '#1f4a45'] : ['#d98aa6', '#e9aebf', '#f5d04a', '#fbeecb', '#5a3558'], 3 + L.z)));
      f.quad([-l, 0.02, V.q0], [l, 0.02, V.q0], [l, 0.02, V.q1], [-l, 0.02, V.q1], F('#a08a70'), S.holz, [0, 1, 0]); f.k(-l, l, V.h - 0.28, V.h - 0.22, V.q0, V.q1, F('#eadfc6'), S.putz, 'o');
      for (const u of [-2.6, 0, 2.6]) f.k(u - 0.7, u + 0.7, V.h - 0.36, V.h - 0.3, -0.4, -0.2, F('#ffe2a8'), S.leucht);
      // open side to the road (and to the plaza for the hall): counter, posts, awning, sign
      const seite = (z, a, tuer) => f.in(0, 0, z, a, () => {
        for (const [p, q] of tuer ? [[-l + 0.3, -1.3], [1.3, l - 0.3]] : [[-l + 0.3, l - 0.3]]) { f.k(p, q, 0, 0.98, -0.28, 0, c, S.lack, 'u', 0.03); f.k(p - 0.02, q + 0.02, 0.98, 1.05, -0.5, 0.12, HOLZ, S.holz, '', 0.02); for (let u = p + 0.2; u < q - 0.5; u += 0.8) f.k(u, u + 0.6, 0.18, 0.82, 0, 0.03, F(lk, 1.5), S.lack, 'h', 0.015); }
        for (const u of [-l + 0.36, -1.35, 1.35, l - 0.36]) f.k(u - 0.06, u + 0.06, 0, V.h - 0.2, -0.16, -0.04, F(lk, 0.75), S.lack, 'u');
        markise(f, -l, l, V.h - 0.12, mk, 1.35, 0.6);
      });
      seite(V.q0, Math.PI, offen); schild(V.q0 - 0.12, Math.PI); if (offen) { seite(V.q1, 0, true); schild(V.q1 + 0.12, 0); } else { f.k(-l, l, 0, V.h - 0.2, V.q1 - 0.25, V.q1, F('#a5553c'), S.ziegel, 'u'); f.k(-0.55, 0.55, 0, 2.2, V.q1, V.q1 + 0.05, F(lk, 0.8), S.lack, 'u'); }
      if (offen) { for (const u of [-3.2, 3.2]) f.in(u - 0.6, 0, 0, 0, () => { waren(f, 0, 1.2, 0.2, 2.2, -0.5, r, 0.4); f.k(0, 1.2, 0, 2.3, -0.1, -0.05, HOLZ, S.holz); f.in(1.2, 0, -0.1, Math.PI, () => waren(f, 0, 1.2, 0.2, 2.2, 0.03, r, 0.4)); }); }
      else if (L.art === 'taco') { f.k(-3.6, 3.6, 0, 0.95, 0.9, 1.9, F('#b9bfc0'), S.metall, 'u', 0.03); f.k(-1.6, 0.4, 0.95, 1.2, 1.1, 1.8, F('#3a3d42'), S.metall, 'u'); f.k(-1.9, 0.8, 2.1, 2.7, 0.9, 2.2, STAHL, S.metall, '', 0.1); f.k(1.2, 3.8, 1.5, 2.5, 2.1, 2.24, F('#2b2320'), S.putz); for (let i = 0; i < 5; i++) f.k(1.4, 3.6 - (i % 3) * 0.3, 1.62 + i * 0.17, 1.7 + i * 0.17, 2.06, 2.1, F(i % 2 ? '#f0c860' : '#efe6d2'), S.putz); waren(f, -3.8, -2, 1.3, 2.4, 1.9, r, 0.3); for (const u of [-3, -1.8, -0.6, 0.6, 1.8, 3]) { f.zyl(u, V.q0 - 0.65, 0, 0.62, 0.04, 0.04, 8, STAHL, S.metall); f.zyl(u, V.q0 - 0.65, 0.62, 0.72, 0.19, 0.19, 12, F('#c9382a'), S.stoff, 'ou'); } }
      else for (let i = 0; i < 26; i++) { const u = -3.8 + (i % 13) * 0.62, q = i < 13 ? V.q0 - 0.45 : 1.3, y = i < 13 ? 0.02 : 0.9; f.zyl(u, q, y, y + 0.34, 0.13, 0.18, 9, F(i % 2 ? '#8d9498' : '#a5603c'), S.metall); const bl = F(['#e4572e', '#f5d04a', '#e98fb0', '#f6f0e2', '#9b4fa5'][r() * 5 | 0]); for (let j = 0; j < 7; j++) { const a = j * 0.9, R = j ? 0.15 : 0; f.kugel(u + Math.cos(a) * R, y + 0.52 + r() * 0.12, q + Math.sin(a) * R, 0.085, 5, j % 3 ? bl : F('#5f8a3a'), S.stoff); } }
    });
  }
  // catwalk: grating on brackets, yellow rail, steps at both ends
  const T = STEG, c = F('#d9a21f'), P = (z, q, y) => { const o = anLinie(z); return [o.x + o.nx * q, y, o.z + o.nz * q]; };
  const platte = (za, zb, y, f) => { f.quad(P(za, T.q0, y), P(za, T.q1, y), P(zb, T.q1, y), P(zb, T.q0, y), F('#8d969a'), S.metall, [0, 1, 0]); f.quad(P(za, T.q0, y - 0.08), P(za, T.q1, y - 0.08), P(zb, T.q1, y - 0.08), P(zb, T.q0, y - 0.08), F('#4d5659'), S.metall, [0, -1, 0]); };
  for (let z = T.z0; z > T.z1 + 0.01; z -= 2) {
    const f = zelle(anLinie(z).x, z); for (let i = 0; i < 5; i++) platte(z - i * 0.4, z - i * 0.4 - 0.36, T.h, f);
    for (const q of [T.q0, T.q1]) { f.stab(P(z, q, T.h - 0.1), P(z - 2, q, T.h - 0.1), 0.08, F(GRUEN), S.lack, 0.2); for (const y of [0.55, 1.05]) if (q === T.q1) f.stab(P(z, q, T.h + y), P(z - 2, q, T.h + y), 0.05, c, S.lack); }
    f.stab(P(z, T.q1, T.h - 0.1), P(z, T.q1, T.h + 1.05), 0.06, c, S.lack); f.stab(P(z, 3.9, T.h - 0.2), P(z, T.q1, T.h - 0.2), 0.1, F(GRUEN), S.lack); f.stab(P(z, 3.9, HB.unten), P(z, T.q1 - 0.1, T.h - 0.2), 0.05, F(GRUEN), S.lack);
    if (Math.round(z) % 8 === 0) f.k(...(([x, , zz]) => [x - 0.06, x + 0.06, BORD, T.h - 0.1, zz - 0.06, zz + 0.06])(P(z, T.q1, 0)), F(GRUEN), S.lack, 'u');
  }
  for (const [z, s] of [[T.z0, 1], [T.z1, -1]]) { const o = (T.stufen - 1) * T.tief, f = zelle(anLinie(z).x, z); for (let i = 0; i < T.stufen - 1; i++) { const y = BORD + (T.h - BORD) * (i + 1) / T.stufen, d = (T.stufen - 1 - i) * T.tief; platte(z + s * d, z + s * (d - T.tief), y, f); } for (const q of [T.q0, T.q1]) { f.stab(P(z + s * o, q, BORD), P(z, q, T.h - 0.1), 0.06, F(GRUEN), S.lack, 0.26); f.stab(P(z + s * o, q, BORD + 1), P(z, q, T.h + 1.05), 0.05, c, S.lack); f.stab(P(z + s * o, q, BORD), P(z + s * o, q, BORD + 1), 0.06, c, S.lack); } }
}
export function baueFuelle(zelle, schilder, gruen, bilder) {
  const r = lcg(77), W = -46;
  for (const b of BEETE) beet(zelle(b[0], b[1]), b, r, gruen);
  brunnen(zelle(BRUNNEN[0], BRUNNEN[1])); zelle(WAGEN_B[0], WAGEN_B[1]).in(WAGEN_B[0], BORD, WAGEN_B[1], WAGEN_B[2], imbiss);
  const west = (z, fn) => zelle(W, z).in(W, BORD, z, Math.PI / 2, fn), hinten = (id, u, fn) => { const h = HAEUSER.find((q) => q.id === id), l = lage(h), p = l.welt(h.w - u, -h.d); zelle(p.x, p.z).in(p.x, BORD, p.z, l.a + Math.PI, fn); };
  west(46, (f) => wandbild(f, 10, 3.7, ['#e2a63a', '#d9682f', '#f3d98a', '#f7ecc8', '#2d5a66'], 5)); west(16, (f) => garage(f, 3.4, 3, '#4f7f74')); west(10.5, (f) => garage(f, 3.4, 3, '#4f7f74')); west(1, (f) => wandbild(f, 7, 3.6, ['#3f8f92', '#69b3a8', '#f0b23c', '#f6df9a', '#8a3b2c'], 9)); west(-10, (f) => garage(f, 3.4, 3, '#a8512f'));
hinten('buch', 3, (f) => wandbild(f, 9, 3.6, ['#c8502e', '#e0783a', '#f2b948', '#f8e6b0', '#27424e'], 12)); hinten('musik', 5, (f) => garage(f, 3.2, 3, '#51707f')); hinten('friseur', 5, (f) => garage(f, 3.2, 3, '#51707f'));
  baueUnterbahn(zelle, schilder, r);
}
