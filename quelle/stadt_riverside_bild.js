// Building kit of the park on the river (stadt_riverside.js): lawns, winding paths, slabs, walls with a cap, turquoise railing,
// lamps, benches, hedges, flower beds, arches of masonry, hulls, letters of strokes. Everything draws into a Form.
import { S, F } from './brooklynform.js';

export const TK = '#1f8f90', TKH = '#42e8da', STEIN = '#dcc3a4', WARM = '#d2b090', DUNKEL = '#2b3048', HOLZ = '#b8763f', BACK = '#b8573f', WEISS = '#eef0ee', GELB = '#ffc63e', KORALLE = '#ff6f5a', VIOL = '#a344ff';
export const B = 0.17, P = 1.07;   // height of the path at the water and of the park above it
// the building material darkens everything near y = 0 towards violet: flat ground asks for a lighter colour
export const U = (hex, y = B, k = 1) => { const t = Math.min(1, Math.max(0, y / 1.1)), s = t * t * (3 - 2 * t), q = [0.5, 0.435, 0.775].map((a) => Math.pow(a + (1 - a) * s, 0.86)); return F(hex).map((c, i) => Math.min(1, c * k / q[i])); };
const hz = (x, z) => { const q = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return q - Math.floor(q); };
export const rausch = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hz(i, j) * (1 - a) + hz(i + 1, j) * a) * (1 - b) + (hz(i, j + 1) * (1 - a) + hz(i + 1, j + 1) * a) * b; };
const misch = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);

export function wiese(f, x0, x1, z0, z1, y, n = 3.2) {
  const a = Math.max(1, Math.round((x1 - x0) / n)), b = Math.max(1, Math.round((z1 - z0) / n)), G = [], T = [U('#4f9136', y), U('#86bb3e', y), U('#c9bd4a', y)];
  for (let i = 0; i <= a; i++) { G.push([]); for (let j = 0; j <= b; j++) G[i].push([x0 + (x1 - x0) * i / a, y, z0 + (z1 - z0) * j / b]); }
  f.haut(G, (i, j) => { const [x, , z] = G[i][j], r = rausch(x * 0.09, z * 0.09), w = rausch(x * 0.05 + 9, z * 0.05 + 4); return misch(misch(T[0], T[1], Math.min(1, Math.max(0, r * 1.7 - 0.35))), T[2], Math.max(0, w - 0.66) * 1.7); }, S.gras, -1);
}
// a leaf or blade that shows from both sides, lit along the normal n
const blatt = (f, a, b, c, n, col, st = S.gras) => { const i = f._ecke(a, n, col, st); f._ecke(b, n, col, st); f._ecke(c, n, col, st); f.i.push(i, i + 1, i + 2, i, i + 2, i + 1); };
export function bueschel(f, x, z, y, s = 1) { for (let i = 0; i < 5; i++) { const a = hz(x + i, z) * 6.28, h = (0.13 + hz(z, x + i) * 0.17) * s, c = Math.cos(a), t = Math.sin(a), u = x + c * 0.07 * s, v = z + t * 0.07 * s; blatt(f, [u - t * 0.035 * s, y, v + c * 0.035 * s], [u + t * 0.035 * s, y, v - c * 0.035 * s], [u + c * 0.13 * s, y + h, v + t * 0.13 * s], [c * 0.3, 1, t * 0.3], U(['#9ccb4a', '#7db63e', '#b9cf55'][i % 3], y + 0.15), S.gras); } }
// fallen leaves on paving and grass
export function laub(f, x0, x1, z0, z1, y, n) { for (let i = 0; i < n; i++) { const x = x0 + hz(i, x0 + 3) * (x1 - x0), z = z0 + hz(z0 + 5, i) * (z1 - z0), a = hz(i, 8) * 6.28, s = 0.09 + hz(i, 4) * 0.07, c = Math.cos(a) * s, t = Math.sin(a) * s; f.quad([x - c, y, z - t], [x + t * 0.5, y + 0.02, z - c * 0.5], [x + c, y, z + t], [x - t * 0.5, y + 0.03, z + c * 0.5], U(['#d8702c', '#f0a93a', '#b8442c', '#e88a3c'][i % 4], y), S.stoff, [0, 1, 0]); } }

// points of a smooth curve through P, about every d metres
export function kurve(L, d = 1.7) {
  const out = []; for (let i = 0; i + 1 < L.length; i++) { const p = [L[Math.max(0, i - 1)], L[i], L[i + 1], L[Math.min(L.length - 1, i + 2)]], n = Math.max(1, Math.round(Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]) / d)); for (let k = 0; k < n; k++) { const t = k / n; out.push([0, 1].map((q) => 0.5 * (2 * p[1][q] + (p[2][q] - p[0][q]) * t + (2 * p[0][q] - 5 * p[1][q] + 4 * p[2][q] - p[3][q]) * t * t + (3 * p[1][q] - p[0][q] - 3 * p[2][q] + p[3][q]) * t * t * t))); } }
  out.push(L[L.length - 1]); return out;
}
const quer = (K) => K.map((p, i) => { const a = K[Math.max(0, i - 1)], b = K[Math.min(K.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
export function weg(f, L, w, y, hex = '#e3c79f', { d = 1.7, st = S.stein, rand = true } = {}) {
  const K = kurve(L, d), N = quer(K), e = (i, q, h) => [K[i][0] + N[i][0] * q, h, K[i][1] + N[i][1] * q];
  for (let i = 0; i + 1 < K.length; i++) {
    f.quad(e(i, -w / 2, y), e(i + 1, -w / 2, y), e(i + 1, w / 2, y), e(i, w / 2, y), U(hex, y, 0.93 + hz(i, w) * 0.14), st, [0, 1, 0]); if (!rand) continue;
    for (const s of [-1, 1]) { const a = s * w / 2, b = s * (w / 2 + 0.26), c = U('#a98a7c', y, i % 2 ? 1 : 1.12); f.quad(e(i, a, y + 0.05), e(i + 1, a, y + 0.05), e(i + 1, b, y + 0.05), e(i, b, y + 0.05), c, S.stein, [0, 1, 0]); f.quad(e(i, b, y - 0.06), e(i + 1, b, y - 0.06), e(i + 1, b, y + 0.05), e(i, b, y + 0.05), c, S.stein, [N[i][0] * s, 0, N[i][1] * s]); }
  }
}
// slabs in rows of different lengths, single ones lighter or darker, dark joints
export function platten(f, x0, x1, z0, z1, y, hexe = [STEIN, '#e6cdaa', '#cbb096'], l = 2.2) {
  f.quad([x0, y - 0.022, z1], [x1, y - 0.022, z1], [x1, y - 0.022, z0], [x0, y - 0.022, z0], U('#7d6470', y), S.stein, [0, 1, 0]);
  const n = Math.max(1, Math.round((z1 - z0) / 1.6)), t = (z1 - z0) / n; for (let j = 0; j < n; j++) { let x = x0 - hz(j, x0) * l; for (let i = 0; x < x1 - 0.02; i++) { const b = l * (0.7 + hz(i, j + z0) * 0.7), a = Math.max(x0, x), e = Math.min(x1, x + b), q = hz(i + 7, j + x0); if (e - a > 0.12) f.quad([a + 0.03, y, z0 + (j + 1) * t - 0.03], [e - 0.03, y, z0 + (j + 1) * t - 0.03], [e - 0.03, y, z0 + j * t + 0.03], [a + 0.03, y, z0 + j * t + 0.03], U(hexe[q > 0.82 ? 1 : q < 0.18 ? 2 : 0], y, 0.95 + hz(j, i) * 0.1), S.stein, [0, 1, 0]); x += b; } }
}
// wall from a to b, seen from its left side (local +z) and from above
export function mauer(f, a, b, y0, y1, { d = 0.5, hex = BACK, st = S.ziegel, kappe = 0.14 } = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]); f.in(a[0], 0, a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
    f.k(0, l, y0, y1 - kappe, -d, 0, F(hex), st, 'uoh'); f.k(0, l, y0, y0 + 0.16, -d, 0.06, U('#b79c8c', y0 + 0.4), S.stein, 'uh'); f.k(-0.05, l + 0.05, y1 - kappe, y1 + 0.05, -d - 0.04, 0.1, F('#ead3b2'), S.stein, '', 0.04);
    const n = Math.round(l / 6.5); for (let i = 0; i <= n; i++) { const u = Math.min(l - 0.28, Math.max(0.28, i * l / Math.max(1, n))); f.k(u - 0.28, u + 0.28, y0, y1 - kappe, 0, 0.12, F(hex, 0.86), st, 'uho'); } });
}
export function gelaender(f, a, b, y, { eng = 0.3, hex = TK } = {}) {   // like the promenade of the hand-made block
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = F(hex, 1.05), n = Math.max(1, Math.round(l / 2.7)), m = Math.round(l / eng); f.in(a[0], y, a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
    f.k(0, l, 1.0, 1.1, -0.06, 0.06, F(hex, 1.35), S.lack, '', 0.02); f.k(0, l, 0.78, 0.83, -0.03, 0.03, c, S.lack, 'u'); f.k(0, l, 0.1, 0.17, -0.04, 0.04, c, S.lack, 'u');
    for (let i = 1; i < m; i++) f.k(i * l / m - 0.024, i * l / m + 0.024, 0.17, 0.78, -0.024, 0.024, c, S.lack, 'uo'); for (let i = 0; i <= n; i++) f.k(i * l / n - 0.08, i * l / n + 0.08, 0, 1.2, -0.08, 0.08, c, S.lack, 'u', 0.02); });
}
export function lampe(f, x, z, y, a = 0) {   // two warm globes on a curved arm
  const c = F('#1f6f74'); f.in(x, y, z, a, () => { f.zyl(0, 0, 0, 0.55, 0.2, 0.12, 8, c, S.metall, ''); f.zyl(0, 0, 0.55, 4.1, 0.07, 0.055, 6, c, S.metall, ''); f.k(-0.13, 0.13, 3.0, 3.12, -0.13, 0.13, F(GELB), S.lack);
    for (const s of [-1, 1]) { f.stab([0, 3.75, 0], [s * 0.36, 4.12, 0], 0.06, c, S.metall); f.stab([s * 0.36, 4.12, 0], [s * 0.62, 4.0, 0], 0.06, c, S.metall); f.k(s * 0.62 - 0.12, s * 0.62 + 0.12, 3.92, 4.02, -0.12, 0.12, c, S.metall, '', 0.03); f.kugel(s * 0.62, 3.74, 0, 0.2, 7, F('#ffdf9f'), S.leucht); } f.zyl(0, 0, 4.1, 4.42, 0.08, 0.01, 6, F(GELB), S.lack, ''); });
}
export function bank(f, x, z, y, a) {   // sits facing local +z
  const c = F(TK), h = F('#c98449'); f.in(x, y, z, a, () => { for (let i = 0; i < 4; i++) f.k(-1.1, 1.1, 0.44, 0.5, -0.2 + i * 0.14, -0.09 + i * 0.14, h, S.holz, 'u'); for (let i = 0; i < 3; i++) f.k(-1.1, 1.1, 0.62 + i * 0.15, 0.73 + i * 0.15, -0.31 - i * 0.03, -0.26 - i * 0.03, h, S.holz); for (const s of [-0.95, 0.95]) { f.k(s - 0.04, s + 0.04, 0, 0.44, 0.2, 0.28, c, S.lack, 'uo'); f.k(s - 0.04, s + 0.04, 0, 1.02, -0.4, -0.31, c, S.lack, 'u'); f.k(s - 0.04, s + 0.04, 0.68, 0.73, -0.36, 0.28, c, S.lack); f.k(s - 0.04, s + 0.04, 0.37, 0.44, -0.31, 0.28, c, S.lack); } });
}
// overlapping leaves like scales round a dark core: every tip points up and a little outwards
const schuppen = (f, x, y, z, r, sy, n, i0) => { for (let i = 0; i < n; i++) { const q = 1 - (i + 0.5) / n * 1.3, a = i * 2.4 + i0, w = Math.sqrt(1 - q * q), d = [w * Math.cos(a), q, w * Math.sin(a)], g = r * (0.62 + hz(i, i0) * 0.2), auf = [-d[1] * Math.cos(a), w, -d[1] * Math.sin(a)], k = hz(i0, i) - 0.5, t = [-Math.sin(a) * g * 0.36, 0, Math.cos(a) * g * 0.36], m = [x + d[0] * r * 0.8, y + d[1] * r * sy * 0.8, z + d[2] * r * 0.8]; blatt(f, [m[0] - t[0], m[1], m[2] - t[2]], [m[0] + t[0], m[1], m[2] + t[2]], [m[0] + auf[0] * g + d[0] * g * 0.36 + t[0] * k * 2, m[1] + auf[1] * g * 0.8 + d[1] * g * 0.36, m[2] + auf[2] * g + d[2] * g * 0.36 + t[2] * k * 2], [d[0], d[1] + 0.3, d[2]], F(HELLG[(i * 7 + i0) % 4]), S.gras); } };
const HELLG = ['#74ab40', '#639c39', '#86b848', '#548c35'];
export function busch(f, x, y, z, r, i = 0, sy = 0.82) { f.kugel(x, y + r * sy * 0.6, z, r * 0.84, 6, F('#3f7430'), S.gras, sy); schuppen(f, x, y + r * sy * 0.6, z, r, sy, 44, i); }
export function hecke(f, x0, x1, z0, z1, y, h) {   // clipped hedge, leaves stand out of its top and sides
  f.k(x0, x1, y, y + h, z0, z1, F('#639c39'), S.gras, 'u', 0.2); const l = Math.max(x1 - x0, z1 - z0), laengs = x1 - x0 > z1 - z0, b = Math.min(x1 - x0, z1 - z0), n = Math.round(l * 30);
  for (let i = 0; i < n; i++) { const t = 0.1 + hz(i, x0) * (l - 0.2), q = i % 5, s = q < 1 ? -1 : 1, oben = q > 1, v = oben ? (hz(z0, i) - 0.5) * b : s * b / 2, o = oben ? h : 0.22 + hz(i, z1) * (h - 0.3), g = 0.12 + hz(i, 5) * 0.1, w = (hz(i, 6) - 0.5) * 0.24, W = (u, e, c) => (laengs ? [x0 + u, y + e, (z0 + z1) / 2 + c] : [(x0 + x1) / 2 + c, y + e, z0 + u]), aus = oben ? 0 : s; blatt(f, W(t - g * 0.45, o + (oben ? -0.02 : g * 0.6), v + aus * 0.01), W(t + g * 0.45, o + (oben ? -0.02 : g * 0.6), v + aus * 0.01), W(t + w, o + (oben ? g * 0.45 : -g * 0.7), v + aus * g * 0.4 + (oben ? w * 0.6 : 0)), laengs ? [0, oben ? 1 : 0.5, aus] : [aus, oben ? 1 : 0.5, 0], F(HELLG[i % 4]), S.gras); }
}
const BLUETEN = ['#ff6f5a', '#ffc63e', '#ff7fb8', '#c77bff', '#fff0d8', '#ff9a3c'];
export function bluete(f, x, y, z, s, hex) {   // a round head of petals over two leaves
  const c = F(hex), d = F(hex, 0.78), h = y + s * 1.5, R = Array.from({ length: 5 }, (_, i) => [x + Math.cos(i * 1.2566 + x) * s, h, z + Math.sin(i * 1.2566 + x) * s]); R.forEach((a, i) => { const b = R[(i + 1) % 5], m = [(a[0] + b[0]) / 2 - x, s * 0.9, (a[2] + b[2]) / 2 - z]; f.dreieck(a, b, [x, h + s * 0.75, z], i % 2 ? c : F(hex, 0.92), S.stoff, m); f.dreieck(a, b, [x, h - s * 0.7, z], d, S.stoff, [m[0], -s, m[2]]); });
  for (const q of [0, 2.2]) blatt(f, [x - 0.03, y, z], [x + 0.03, y, z], [x + Math.cos(q + z) * s * 1.7, y + s * 1.3, z + Math.sin(q + z) * s * 1.7], [0, 1, 0.2], F('#7db63e'), S.gras);
}
export function beet(f, x0, x1, z0, z1, y, { h = 0.42, art = 0, dicht = 3.2, rand = '#e6cfae' } = {}) {   // raised bed in drifts of one colour
  for (const q of [[x0, x1, z0, z0 + 0.24], [x0, x1, z1 - 0.24, z1], [x0, x0 + 0.24, z0 + 0.24, z1 - 0.24], [x1 - 0.24, x1, z0 + 0.24, z1 - 0.24]]) f.k(q[0], q[1], y, y + h, q[2], q[3], F(rand), S.stein, 'u', 0.05);
  f.quad([x0, y + h - 0.08, z1], [x1, y + h - 0.08, z1], [x1, y + h - 0.08, z0], [x0, y + h - 0.08, z0], U('#4c7f34', y + h), S.gras, [0, 1, 0]); const n = Math.round((x1 - x0) * (z1 - z0) * dicht);
  for (let i = 0; i < n; i++) { const x = x0 + 0.45 + hz(i, x0) * (x1 - x0 - 0.9), z = z0 + 0.45 + hz(z0, i) * (z1 - z0 - 0.9), k = Math.floor(rausch(x * 0.55 + art * 7, z * 0.55) * 6.5) % 6; bluete(f, x, y + h - 0.08, z, 0.12 + hz(i, 3) * 0.08, BLUETEN[k]); }
  for (let i = 0; i < n / 14; i++) busch(f, x0 + 0.6 + hz(i, z1) * (x1 - x0 - 1.2), y + h - 0.12, z0 + 0.6 + hz(x1, i) * (z1 - z0 - 1.2), 0.32 + hz(i, 9) * 0.16, i);
}
// block of masonry with a round-headed passage through it (along z): width b, arch o wide, springing at hs, thickness t
export function bogen(f, b, y0, y1, o, hs, t, hex, { st = S.ziegel, seg = 9, saum = '#ead3b2' } = {}) {
  const r = o / 2, c = F(hex); for (const s of [1, -1]) { const z = s * t / 2, n = [0, 0, s], q = (a, e, u, v) => f.quad([a, u, z], [e, u, z], [e, v, z], [a, v, z], c, st, n); q(-b / 2, -r, y0, y1); q(r, b / 2, y0, y1);
    for (let i = 0; i < seg; i++) { const a = Math.PI * i / seg, e = Math.PI * (i + 1) / seg, A = [-Math.cos(a) * r, hs + Math.sin(a) * r], E = [-Math.cos(e) * r, hs + Math.sin(e) * r]; f.quad([A[0], A[1], z], [E[0], E[1], z], [E[0], y1, z], [A[0], y1, z], c, st, n); const g = 1.13, w = z + s * 0.1; f.quad([A[0], A[1], w], [E[0], E[1], w], [E[0] * g, hs + (E[1] - hs) * g, w], [A[0] * g, hs + (A[1] - hs) * g, w], F(saum, i % 2 ? 0.92 : 1.04), S.stein, n); if (s > 0) f.quad([A[0], A[1], t / 2 + 0.1], [E[0], E[1], t / 2 + 0.1], [E[0], E[1], -t / 2 - 0.1], [A[0], A[1], -t / 2 - 0.1], F(hex, 0.8), st, [-(A[0] + E[0]), -1, 0]); } }
  for (const s of [-1, 1]) { f.quad([s * b / 2, y0, t / 2], [s * b / 2, y0, -t / 2], [s * b / 2, y1, -t / 2], [s * b / 2, y1, t / 2], c, st, [s, 0, 0]); f.quad([s * r, y0, t / 2], [s * r, y0, -t / 2], [s * r, hs, -t / 2], [s * r, hs, t / 2], F(hex, 0.86), st, [-s, 0, 0]); f.k(s > 0 ? r : -b / 2 - 0.15, s > 0 ? b / 2 + 0.15 : -r, y0, y0 + 0.7, -t / 2 - 0.15, t / 2 + 0.15, F(saum, 0.85), S.stein, 'u', 0.08); f.k(s > 0 ? r - 0.06 : -b / 2 - 0.1, s > 0 ? b / 2 + 0.1 : -r + 0.06, hs - 0.3, hs, -t / 2 - 0.12, t / 2 + 0.12, F(saum), S.stein, '', 0.05); }
  f.quad([-b / 2, y1, t / 2], [b / 2, y1, t / 2], [b / 2, y1, -t / 2], [-b / 2, y1, -t / 2], F(saum), S.stein, [0, 1, 0]);
}
// hull along local x from -l to l: b half beam, deck at y1 (higher at the ends by sprung), foot at y0; flat stern at -x
export function rumpf(f, l, b, y0, y1, hex, { sprung = 0.6, streif = null, st = S.lack, n = 12, heck = 0.82 } = {}) {
  const T = Array.from({ length: n + 1 }, (_, i) => i / n), br = (t) => b * (t < 0.6 ? heck + (1 - heck) * Math.sin(Math.min(1, t / 0.35) * 1.571) : Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.6) / 0.4, 2.4)))), h = (t) => y1 + sprung * Math.pow(Math.max(0, t - 0.55) / 0.45, 2), X = (t, k) => -l + 2 * l * t - (1 - k) * 0.12 * l * Math.pow(t, 5);
  for (const s of [-1, 1]) f.haut(T.map((t) => [0, 0.45, 0.72, 0.86, 1].map((k) => [X(t, k), y0 + (h(t) - y0) * k, s * br(t) * (0.62 + 0.38 * Math.sqrt(k))])), (i, j) => F(j === 3 && streif ? streif : hex, 0.8 + j * 0.06), st, s);
  f.quad([-l, y0, -b * heck * 0.62], [-l, y0, b * heck * 0.62], [-l, y1, b * heck], [-l, y1, -b * heck], F(hex, 0.85), st, [-1, 0, 0]); return { br, h };
}
const O = [[1, 0, 3, 0], [3, 0, 4, 1], [4, 1, 4, 5], [4, 5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 5], [0, 5, 0, 1], [0, 1, 1, 0]], RR = [[0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 4, 5], [4, 5, 4, 4], [4, 4, 3, 3], [3, 3, 0, 3], [1.8, 3, 4, 0]];
const ZUG = { R: RR, I: [[1, 0, 3, 0], [2, 0, 2, 6], [1, 6, 3, 6]], N: [[0, 0, 0, 6], [0, 6, 4, 0], [4, 0, 4, 6]], U: [[0, 6, 0, 1], [0, 1, 1, 0], [1, 0, 3, 0], [3, 0, 4, 1], [4, 1, 4, 6]], P: [[0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 4, 5], [4, 5, 4, 4], [4, 4, 3, 3], [3, 3, 0, 3]], M: [[0, 0, 0, 6], [0, 6, 2, 3], [2, 3, 4, 6], [4, 6, 4, 0]], K: [[0, 0, 0, 6], [4, 6, 0, 2.5], [1.2, 3.4, 4, 0]], V: [[0, 6, 2, 0], [2, 0, 4, 6]], E: [[4, 0, 0, 0], [0, 0, 0, 6], [0, 6, 4, 6], [0, 3, 3, 3]], S: [[0, 0.6, 1, 0], [1, 0, 3, 0], [3, 0, 4, 1], [4, 1, 3.6, 2.6], [3.6, 2.6, 0.4, 3.6], [0.4, 3.6, 0, 5], [0, 5, 1, 6], [1, 6, 3, 6], [3, 6, 4, 5.4]], D: [[0, 0, 0, 6], [0, 6, 2.6, 6], [2.6, 6, 4, 4.6], [4, 4.6, 4, 1.4], [4, 1.4, 2.6, 0], [2.6, 0, 0, 0]], H: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]], L: [[0, 6, 0, 0], [0, 0, 4, 0]], O, B: [...RR.slice(0, 6), [3, 3, 4, 2], [4, 2, 4, 1], [4, 1, 3, 0], [3, 0, 0, 0]], T: [[0, 6, 4, 6], [2, 6, 2, 0]], A: [[0, 0, 2, 6], [2, 6, 4, 0], [0.8, 2.4, 3.2, 2.4]], C: [[4, 1, 3, 0], [3, 0, 1, 0], [1, 0, 0, 1], [0, 1, 0, 5], [0, 5, 1, 6], [1, 6, 3, 6], [3, 6, 4, 5]] };
export function schrift(f, wort, x, y, z, s, hex, st = S.lack, d = 0.9) { const b = wort.length * 5.6 * s; [...wort].forEach((l, i) => { for (const [a, c, e, g] of ZUG[l] || []) { const o = x - b / 2 + (i * 5.6 + 0.8) * s; f.stab([o + a * s, y + c * s, z], [o + e * s, y + g * s, z], d * s, F(hex), st, d * s * 0.7); } }); }
export function rad(f, x, z, y, a, hex) {   // a hire bike, seen from the side
  f.in(x, y, z, a, () => { const c = F(hex), g = F(DUNKEL), h = F('#c8ccd4'); for (const u of [-0.55, 0.55]) { for (let i = 0; i < 9; i++) { const p = i * 0.698, q = p + 0.698; f.stab([u + Math.cos(p) * 0.34, 0.36 + Math.sin(p) * 0.34, 0], [u + Math.cos(q) * 0.34, 0.36 + Math.sin(q) * 0.34, 0], 0.05, g, S.lack); } for (let i = 0; i < 3; i++) f.stab([u + Math.cos(i * 1.05) * 0.33, 0.36 + Math.sin(i * 1.05) * 0.33, 0], [u - Math.cos(i * 1.05) * 0.33, 0.36 - Math.sin(i * 1.05) * 0.33, 0], 0.012, h, S.metall); }
    for (const [p, q] of [[[-0.55, 0.36], [-0.15, 0.82]], [[-0.15, 0.82], [0.38, 0.86]], [[0.38, 0.86], [0, 0.34]], [[0, 0.34], [-0.15, 0.95]], [[-0.55, 0.36], [0, 0.34]], [[0.36, 1.02], [0.55, 0.36]]]) f.stab([...p, 0], [...q, 0], 0.055, c, S.lack); f.k(-0.3, 0, 0.94, 1.0, -0.07, 0.07, g, S.lack); f.stab([0.36, 1.02, -0.26], [0.36, 1.02, 0.26], 0.04, g, S.lack); f.k(0.42, 0.72, 0.8, 1.02, -0.16, 0.16, F('#d09a54'), S.holz); });
}
export function markise(f, x0, x1, y0, y1, z0, z1, a, b) { const n = Math.max(2, Math.round((x1 - x0) / 0.5)), w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const c = F(i % 2 ? a : b), u = x0 + i * w; f.quad([u, y0, z1], [u + w, y0, z1], [u + w, y1, z0], [u, y1, z0], c, S.tuch, [0, 1, 0.3]); f.quad([u, y0 - 0.02, z1], [u + w, y0 - 0.02, z1], [u + w, y1 - 0.02, z0], [u, y1 - 0.02, z0], F(i % 2 ? a : b, 0.6), S.tuch, [0, -1, 0]); f.quad([u, y0 - 0.25, z1], [u + w, y0 - 0.25, z1], [u + w, y0, z1], [u, y0, z1], c, S.tuch, [0, 0, 1]); } }
export function traverse(f, a, b, w, hex = '#c8d0da') {   // aluminium truss between two points, four chords and zigzag
  const t = a.map((q, i) => b[i] - q), l = Math.hypot(...t), hoch = Math.abs(t[1]) > l * 0.7, u = hoch ? [1, 0, 0] : [0, 1, 0], v = hoch ? [0, 0, 1] : [t[2] / l, 0, -t[0] / l], c = F(hex), p = (k, i, j) => a.map((q, m) => q + t[m] * k + (u[m] * i + v[m] * j) * w / 2), n = Math.max(1, Math.round(l / (w * 1.5)));
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) f.stab(p(0, i, j), p(1, i, j), 0.08, c, S.metall); for (let k = 0; k < n; k++) { const m = k % 2 ? 1 : -1; f.stab(p(k / n, -m, -1), p((k + 1) / n, m, -1), 0.045, c, S.metall); f.stab(p(k / n, -m, 1), p((k + 1) / n, m, 1), 0.045, c, S.metall); f.stab(p(k / n, -1, m), p((k + 1) / n, -1, -m), 0.045, c, S.metall); }
}
