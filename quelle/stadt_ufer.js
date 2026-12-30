// The shore between Riverside and the harbour: a curved park behind the Station 9 plaza. The water's edge swings (uferX),
// a promenade follows it, a winding path crosses the lawn; a wooden pier and an old carousel are the places to walk to.
import { S, F } from './brooklynform.js';
import { WAND, GLATT, LEUCHT } from './stadtfern.js';
import { B, U, TK, TKH, STEIN, WEISS, GELB, KORALLE, HOLZ, laub, weg, gelaender, lampe, bank, busch, bueschel, bluete } from './stadt_riverside_bild.js';

export const UX0 = 57.4, UZ0 = -80, UZ1 = 128;
const PKT = [[-80, 92], [-58, 87], [-34, 76], [-8, 71], [18, 75], [42, 86], [66, 99], [88, 104], [108, 101], [128, 95]], PI = Math.PI;
// the water's edge at z (smooth through the points)
export function uferX(z) {
  let i = 0; while (i < PKT.length - 2 && z > PKT[i + 1][0]) i++; const [za, a] = PKT[i], [zb, b] = PKT[i + 1], h = zb - za, t = Math.min(1, Math.max(0, (z - za) / h)), s = (k) => { const p = PKT[Math.max(0, k - 1)], q = PKT[Math.min(PKT.length - 1, k + 1)]; return (q[1] - p[1]) / (q[0] - p[0]); };
  const t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * h * s(i) + (3 * t2 - 2 * t3) * b + (t3 - t2) * h * s(i + 1);
}
export const PROM = 5.2, KAR = [84, 78], PIER = { z: 14, b: 3.2, x1: 116, kopf: 8 };   // promenade width; carousel; pier: middle, half width, end, half size of its head
const RAND = [];   // the edge as a line, every 4 m
for (let z = UZ0; z <= UZ1 + 0.01; z += 4) RAND.push([uferX(z), z]);
export const UFER_LINIE = [[UX0, UZ0], ...RAND, [UX0, UZ1]];
const pierX = uferX(PIER.z);
const imPier = (z) => Math.abs(z - PIER.z) < PIER.b;
const WEGE = [[[[57.6, -74], [64, -66], [70, -52], [64, -36], [61, -20], [62.5, -4], [61, 14]], 2.6], [[[61, 14], [64, 32], [72, 44], [76, 58], [79, 66]], 2.6], [[[84, 90], [82, 102], [74, 112], [72, 127.5]], 2.6], [[[57.8, 36], [64, 38], [70, 42]], 3], [[[57.8, -30], [61, -30]], 3]];
const nahWeg = (x, z, r) => WEGE.some(([L]) => L.some((p, i) => { const q = L[i + 1]; if (!q) return false; const a = q[0] - p[0], b = q[1] - p[1], t = Math.min(1, Math.max(0, ((x - p[0]) * a + (z - p[1]) * b) / (a * a + b * b))); return Math.hypot(p[0] + a * t - x, p[1] + b * t - z) < r; }));
export const UFER_BAEUME = [[62, -70], [76, -64], [80, -72], [66, -46.5], [59.8, 24], [69, -24], [60, -48], [67, 26], [60, 47], [66, 52], [70, 62], [62, 70], [72, 78], [64, 86], [71, 94], [90, 96], [62, 102], [90, 62], [66, 119], [84, 113], [60.5, 112], [92, 106]].filter(([x, z]) => x < uferX(z) - PROM - 1 && !nahWeg(x, z, 2) && Math.hypot(x - KAR[0], z - KAR[1]) > 9);
const LAMPEN = [], BAENKE = [];
for (let z = -74; z < 126; z += 13) if (!imPier(z)) { LAMPEN.push([uferX(z) - PROM + 0.4, z]); if (Math.abs(z - PIER.z) > 8) BAENKE.push([uferX(z + 5) - PROM + 0.7, z + 5]); }
export const PIERBAENKE = [[112, 8, PI], [112, 20, 0]], UFERBAENKE = [...BAENKE.map(([x, z]) => [x, z, PI / 2]), ...PIERBAENKE];   // all benches [x, z, looks toward]: they face the water; one can sit there (offenleben.js)
const STREIFEN = []; for (let z = UZ0; z < UZ1; z += 2) STREIFEN.push([z, z + 2]);
const pierRand = () => { const { z, b, x1, kopf: k } = PIER, a = x1 - k * 2; return [[pierX + 0.2, z - b], [a, z - b], [a, z - k], [x1, z - k], [x1, z + k], [a, z + k], [a, z + b], [pierX + 0.2, z + b]]; };

function plan({ k, haken, knoten, kanten, schraeg }) {
  for (const [a, b] of STREIFEN) k(UX0, Math.max(uferX(a), uferX(b)), a, b, -0.5, B, { tritt: true });
  const zaun = ([ax, az], [bx, bz]) => { const l = Math.hypot(bx - ax, bz - az), w = Math.atan2(-(bz - az), bx - ax); schraeg((ax + bx) / 2, (az + bz) / 2, l, 0.2, w, 0, B + 1.15, { ding: true }); schraeg((ax + bx) / 2 - (bz - az) / l * -0.4, (az + bz) / 2 - (bx - ax) / l * 0.4, l + 0.3, 0.4, w, -2, 26, { rand: true }); };
  const { z, b, x1, kopf } = PIER; for (let i = 0; i + 1 < RAND.length; i++) { const p = [RAND[i][0] - 0.3, RAND[i][1]], q = [RAND[i + 1][0] - 0.3, RAND[i + 1][1]]; const oben = z + b, unten = z - b; if (q[1] <= unten || p[1] >= oben) zaun(p, q); else { if (p[1] < unten) zaun(p, [uferX(unten) - 0.3, unten]); if (q[1] > oben) zaun([uferX(oben) - 0.3, oben], q); } }
  k(pierX - 2, x1 - kopf * 2, z - b, z + b, -0.5, B, { tritt: true }); k(x1 - kopf * 2, x1, z - kopf, z + kopf, -0.5, B, { tritt: true });
  const R = pierRand(); R.forEach((p, i) => { if (R[i + 1]) zaun(p, R[i + 1]); });
  for (const [x, zz] of LAMPEN) k(x - 0.14, x + 0.14, zz - 0.14, zz + 0.14, 0, B + 4.3, { laterne: true });
  for (const [x, zz] of BAENKE) k(x - 0.35, x + 0.35, zz - 1.1, zz + 1.1, 0, B + 0.5, { ding: true, tritt: true });
  // carousel: round platform, the middle, its roof (one can stand up there)
  for (let i = 0; i < 4; i++) schraeg(KAR[0], KAR[1], 12, 5, i * PI / 4, 0, B + 0.35, { tritt: true }); k(KAR[0] - 1.1, KAR[0] + 1.1, KAR[1] - 1.1, KAR[1] + 1.1, 0, 4.4, { deckung: true, art: 'holz' });
  for (let i = 0; i < 4; i++) schraeg(KAR[0], KAR[1], 12.6, 5.2, i * PI / 4, 4.3, 4.75, { tritt: true, art: 'holz' }); haken.push({ x: KAR[0], y: 4.8, z: KAR[1] });
  k(x1 - 10.6, x1 - 6.4, z - 1.6, z + 1.6, 0, B + 3.2, { deckung: true, art: 'holz' });   // the angler's hut on the pier's head
  Object.assign(knoten, { uf_1: [76, -77], uf_2: [80, -56], uf_3: [71, -34], uf_4: [66.4, -8], uf_5: [70, 12], uf_6: [80, 42], uf_7: [94, 66], uf_8: [98.6, 88], uf_9: [94, 110], uf_a: [80, 125], uf_p: [98, 14], uf_c: [58.6, -30], uf_d: [58.6, 36] });
  kanten.push('rv_s2-uf_1-uf_2-uf_3-uf_4-uf_5-uf_6-uf_7-uf_8-uf_9-uf_a-mb6', 'uf_5-uf_p', 'o3-uf_c-uf_3', 'pl7-uf_d-uf_6', 'q4-uf_4');
}

const kante = (f, st) => { for (let i = 0; i + 1 < RAND.length; i++) { const [ax, az] = RAND[i], [bx, bz] = RAND[i + 1]; f.quad([bx, -3, bz], [ax, -3, az], [ax, B, az], [bx, B, bz], F('#8d8578'), st, [1, 0, 0]); f.quad([ax - 0.55, B + 0.02, az], [ax + 0.08, B + 0.02, az], [bx + 0.08, B + 0.02, bz], [bx - 0.55, B + 0.02, bz], U('#cdb9ac', B), st, [0, 1, 0]); } };
function holz(f, st) {   // the pier: planks on piles
  const { z, b, x1, kopf } = PIER, a = x1 - kopf * 2, fein = st !== GLATT, br = fein ? 0.5 : 4;
  for (let x = pierX - 0.3; x < x1 - 0.01; x += br) { const h = x < a - 0.01 ? b : kopf, e = Math.min(x1, x + br); f.k(x, e - (fein ? 0.03 : 0), B - 0.18, B, z - h, z + h, U(['#b8763f', '#a96a38', '#c48449', '#b07040'][Math.round(x * 2) % 4], B), st, 'u'); }
  for (let x = pierX + 3; x <= x1; x += 6) for (const v of x < a ? [-b + 0.3, b - 0.3] : [-kopf + 0.4, 0, kopf - 0.4]) f.k(x - 0.2, x + 0.2, -3, B - 0.1, z + v - 0.2, z + v + 0.2, F('#6b4334'), fein ? S.rinde : st, 'uo');
}
const ROT = '#d6402e', CREME = '#fff0d8';
function karussell(f, nah) {
  const st = nah ? S.lack : GLATT, n = 16, R = 6, P = (i, r, y) => [Math.cos(i / n * 2 * PI) * r, y, Math.sin(i / n * 2 * PI) * r];
  f.in(KAR[0], 0, KAR[1], 0, () => {
    f.zyl(0, 0, 0, B + 0.35, R, R, n, F('#8a5a3c'), nah ? S.holz : st); for (let i = 0; i < n; i++) { const c = F(i % 2 ? ROT : CREME), a = P(i, R + 0.5, 4.5), b = P(i + 1, R + 0.5, 4.5), m = [0, 7, 0]; f.dreieck(b, a, m, c, nah ? S.tuch : st, [a[0] + b[0], 6, a[2] + b[2]]); f.dreieck(a, b, [0, 4.4, 0], F('#6b4a5c'), st, [0, -1, 0]);
      const d = P(i, R + 0.5, 3.9), e = P(i + 1, R + 0.5, 3.9), aus = [a[0] + b[0], 0, a[2] + b[2]]; f.quad(e, d, a, b, F(i % 2 ? TK : GELB), st, aus); if (nah) { f.kugel((d[0] + e[0]) / 2, 3.9, (d[2] + e[2]) / 2, 0.13, 6, F('#ffe2a0'), S.leucht); f.stab(a, m, 0.05, F(GELB), st); } }
    f.zyl(0, 0, 7, 7.9, 0.12, 0.04, 6, F(GELB), st); f.kugel(0, 7.1, 0, 0.35, 6, F(GELB), st); f.zyl(0, 0, 0.5, 4.4, 1.1, 1.1, 8, F('#f4d9a8'), nah ? S.leucht : LEUCHT); for (const y of [0.55, 4]) f.zyl(0, 0, y, y + 0.35, 1.25, 1.25, 8, F(ROT), st);
  });
}
// the twelve horses on their poles: a mesh of its own, because it turns (karussell.js)
export function pferde(f) {
    for (let i = 0; i < 12; i++) { const r = i % 2 ? 4.9 : 3.2, w = i / 12 * 2 * PI, x = Math.cos(w) * r, z = Math.sin(w) * r, y = 0.95 + (i * 7 % 5) * 0.14; f.zyl(x, z, 0.5, 4.45, 0.04, 0.04, 5, F('#e8b85a'), S.metall, '');
      f.in(x, y, z, -w - PI / 2, () => { const c = F(['#fff4e4', '#f2b8a0', '#8fc7d8', '#e8c36a'][i % 4]), s = F([ROT, TK, '#7a4fa8'][i % 3]); f.k(-0.62, 0.55, 0.3, 0.78, -0.2, 0.2, c, S.lack, '', 0.14); f.stab([0.45, 0.6, 0], [0.82, 1.2, 0], 0.26, c, S.lack, 0.18); f.k(0.7, 1.18, 1.06, 1.32, -0.1, 0.1, c, S.lack, '', 0.07); f.stab([-0.6, 0.65, 0], [-0.9, 0.2, 0], 0.13, F('#5a3a3a'), S.lack, 0.03); f.k(-0.25, 0.2, 0.74, 0.86, -0.22, 0.22, s, S.lack, '', 0.05); f.stab([0.42, 0.85, 0], [0.74, 1.4, 0], 0.09, F('#5a3a3a'), S.lack); for (const [u, v, a] of [[0.42, 0.12, 0.3], [0.42, -0.12, 0.1], [-0.48, 0.12, -0.28], [-0.48, -0.12, -0.05]]) f.stab([u, 0.36, v], [u + a, -0.28, v], 0.13, c, S.lack, 0.08); }); }
}
function nah(f, { schilder }) {
  const g = ['#7d9a3c', '#8aa544', '#74923a'];
  for (const [a, b] of STREIFEN) { const xa = uferX(a), xb = uferX(b), i = a / 2; f.quad([UX0, B, b], [xb - PROM, B, b], [xa - PROM, B, a], [UX0, B, a], U('#7f9b40', B), S.gras, [0, 1, 0]);
    for (let q = 0; q < 2; q++) { const r = [0.03, 2.4, 4.68], p0 = r[q], p1 = r[q + 1]; f.quad([xb - PROM + p0 + 0.03, B + 0.012, b - 0.04], [xb - PROM + p1, B + 0.012, b - 0.04], [xa - PROM + p1, B + 0.012, a], [xa - PROM + p0 + 0.03, B + 0.012, a], U([STEIN, '#e6cdaa', '#cbb096'][Math.abs(i * 2 + q * 5 + (i % 3)) % 3], B), S.stein, [0, 1, 0]); } f.quad([xb - PROM - 0.25, B + 0.008, b], [xb, B + 0.008, b], [xa, B + 0.008, a], [xa - PROM - 0.25, B + 0.008, a], U('#a08c80', B), S.stein, [0, 1, 0]); }
  kante(f, S.stein); for (const [L, w] of WEGE) weg(f, L, w, B + 0.02);
  for (let i = 0; i + 1 < RAND.length; i++) { const p = [RAND[i][0] - 0.3, RAND[i][1]], q = [RAND[i + 1][0] - 0.3, RAND[i + 1][1]], o = PIER.z + PIER.b, u = PIER.z - PIER.b; if (q[1] <= u || p[1] >= o) gelaender(f, p, q, B); else { if (p[1] < u) gelaender(f, p, [uferX(u) - 0.3, u], B); if (q[1] > o) gelaender(f, [uferX(o) - 0.3, o], q, B); } }
  holz(f, S.holz); const R = pierRand(); R.forEach((p, i) => { if (R[i + 1]) gelaender(f, p, R[i + 1], B); });
  for (const [x, z] of LAMPEN) lampe(f, x, z, B, 0); for (const [x, z] of BAENKE) bank(f, x, z, B, PI / 2);
  karussell(f, true);
  { const { x1, z } = PIER, x = x1 - 8.5; f.k(x - 2.1, x + 2.1, B, 2.9, z - 1.6, z + 1.6, F('#3f8f9a'), S.holz, 'u', 0.04); f.k(x - 0.9, x + 0.9, 1.1, 2.2, z + 1.6, z + 1.7, F('#ffd890'), S.leucht); f.k(x - 1.1, x + 1.1, 0.95, 1.1, z + 1.5, z + 2, F(CREME), S.lack); for (const s of [-1, 1]) f.quad([x - 2.5, 2.7, z + s * 2.1], [x + 2.5, 2.7, z + s * 2.1], [x + 2.5, 3.7, z], [x - 2.5, 3.7, z], F(KORALLE), S.lack, [0, 1, s]); for (const s of [-1, 1]) f.dreieck([x + s * 2.1, 2.9, z - 1.6], [x + s * 2.1, 2.9, z + 1.6], [x + s * 2.1, 3.65, z], F('#3f8f9a'), S.holz, [s, 0, 0]);
    for (const [u, v] of [[-13, 6.6], [-5, 7.2], [-1, -4], [-1, 4]]) { f.stab([x1 + u, B, z + v], [x1 + u + (u > -2 ? 1.6 : 0.2), 2.6, z + v + (u > -2 ? 0 : 1.2)], 0.05, F(HOLZ), S.holz, 0.02); f.zyl(x1 + u - 0.6, z + v - 0.6, B, B + 0.4, 0.2, 0.24, 8, F(TK), S.lack); } for (const [x, z, g] of PIERBAENKE) bank(f, x, z, B, g); }
  // green: shrubs along the houses, tufts and flowers, leaves
  for (let z = 48, i = 0; z < 124; z += 1.5, i++) busch(f, 58.5 + (i % 3) * 0.35, B, z, 0.75 + (i * 7 % 5) * 0.07, i);
  for (let i = 0; i < 420; i++) { const z = UZ0 + 1 + (i * 37.7) % 206, w = uferX(z) - PROM - UX0 - 1.5, x = UX0 + 1 + ((i * 0.618) % 1) * w; if (nahWeg(x, z, 1.9) || Math.hypot(x - KAR[0], z - KAR[1]) < 7) continue; if (i % 5) bueschel(f, x, z, B, 1.1); else bluete(f, x, B, z, 0.1, [GELB, KORALLE, WEISS, TKH][i % 4]); }
  for (let z = -78; z < 120; z += 18) laub(f, UX0 + 1, uferX(z + 9) - 2, z, z + 18, B + 0.03, 46);
}
function fern(f) {
  for (let i = 0; i + 1 < RAND.length; i++) { const [ax, a] = RAND[i], [bx, b] = RAND[i + 1]; f.quad([UX0, B, b], [bx - PROM, B, b], [ax - PROM, B, a], [UX0, B, a], F('#93a758'), GLATT, [0, 1, 0]); f.quad([bx - PROM, B, b], [bx, B, b], [ax, B, a], [ax - PROM, B, a], F('#e2cdb2'), GLATT, [0, 1, 0]); f.quad([bx - 0.3, B, b], [ax - 0.3, B, a], [ax - 0.3, B + 1, a], [bx - 0.3, B + 1, b], F(TK), GLATT, [1, 0, 0]); }
  kante(f, GLATT); holz(f, GLATT); karussell(f, false); for (const [L] of WEGE) for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (b[1] - a[1]) / l * 1.3, v = -(b[0] - a[0]) / l * 1.3; f.quad([a[0] + u, B + 0.03, a[1] + v], [b[0] + u, B + 0.03, b[1] + v], [b[0] - u, B + 0.03, b[1] - v], [a[0] - u, B + 0.03, a[1] - v], F('#d9c09c'), GLATT, [0, 1, 0]); }
  { const { x1, z } = PIER, x = x1 - 8.5; f.k(x - 2.1, x + 2.1, B, 2.9, z - 1.6, z + 1.6, F('#3f8f9a'), WAND, 'u'); f.k(x - 2.4, x + 2.4, 2.9, 3.4, z - 1.9, z + 1.9, F(KORALLE), GLATT, 'u'); }
}
export const UFER = [{ id: 'ufer', x0: UX0, x1: PIER.x1, z0: UZ0, z1: UZ1, h: 9, plan, nah, fern }];
