// SENBAZURU: der Drache aus tausend Kranichen. Zwei Netze (Kopf, Leib) aus gefalteten Flächen; der Leib biegt sich im Eckenshader entlang
// einer Pfadtextur, Schuppen, Mähne, Beine, Kiefer und Bänder bewegt dasselbe Programm. Farben und Ablauf: Justin, 30.12. 10:54. Liest nur Zustände.
import * as THREE from 'three';
import { ORI } from './ori.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); }, misch = (a, b, f) => a + (b - a) * f;
export const FARBEN = { elfenbein: 0xf4e8d0, creme: 0xe2cfae, zinnober: 0xc63832, wein: 0x781d27, gold: 0xd9a441, glanz: 0xffe39a, tusche: 0x24202e, violett: 0x8d7a9c };
const F = FARBEN, KOPF = 3, LANG = ORI.drache.lang, LG = LANG + 8, PN = 112;
const saat = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const _c = new THREE.Color(), _u = V(), _v = V(), _n = V(), _m = V();
// Bewegungsarten: 1 Schuppe hebt sich, 2 Mähne weht, 3 Bein, 4 Kiefer, 5 Band, 6 Energie (leuchtet), 7 Auge, 8 Zahn
class Falz {
  constructor(zufall) { this.z = zufall; this.p = []; this.c = []; this.g = []; this.w = []; this.k = []; this.f = []; this.stand = {}; }
  // drei Ecken. o: farbe, art, gelenk, w (Zug je Ecke), kante [ab, bc, ca] sichtbar, gold (Kantenfarbe), mitte (Fläche zeigt von dort weg)
  drei(a, b, c, o = {}) {
    o = { ...this.stand, ...o }; let w = o.w || [0, 0, 0], kante = o.kante || [1, 1, 1];
    if (o.mitte) { _u.fromArray(b).sub(_v.fromArray(a)); _n.fromArray(c).sub(_v).cross(_u).negate(); _m.set((a[0] + b[0] + c[0]) / 3 - o.mitte[0], (a[1] + b[1] + c[1]) / 3 - o.mitte[1], (a[2] + b[2] + c[2]) / 3 - o.mitte[2]); if (_n.dot(_m) < 0) { [b, c] = [c, b]; w = [w[0], w[2], w[1]]; kante = [kante[2], kante[1], kante[0]]; } }
    const P = [a, b, c], ab = _u.fromArray(b).sub(_v.fromArray(a)).length(), ca = _m.fromArray(c).sub(_v), fl = _n.copy(_u).cross(ca).length(), lb = _v.fromArray(c).distanceTo(_n.fromArray(b)), lc = ca.length(), e = _u.divideScalar(ab || 1), x2 = ca.dot(e), y2 = fl / (ab || 1);
    // Abstand jeder Ecke zu den drei Kanten in Metern; unsichtbare Kanten weit weg
    const D = [[fl / (ab || 1), 0], [fl / (lb || 1), 1], [fl / (lc || 1), 2]], h = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; h[2][0] = D[0][0]; h[0][1] = D[1][0]; h[1][2] = D[2][0]; for (const q of h) for (let i = 0; i < 3; i++) if (!kante[i]) q[i] = 9;
    const nr = this.z(), g = o.gelenk || a; _c.set(o.farbe ?? F.elfenbein); const ton = o.ton ?? 1; const UV = [[0, 0], [ab, 0], [x2, y2]];
    for (let i = 0; i < 3; i++) { this.p.push(...P[i]); this.c.push(_c.r * ton, _c.g * ton, _c.b * ton); this.g.push(g[0], g[1], g[2], o.art || 0); this.w.push(w[i], o.phase ?? 0); this.k.push(...h[i]); this.f.push(UV[i][0], UV[i][1], nr, o.gold ? 1 : 0); }
    return this;
  }
  vier(a, b, c, d, o = {}) { const w = o.w || this.stand.w || [0, 0, 0, 0], k = o.kante || [1, 1, 1, 1]; return this.drei(a, b, c, { ...o, w: [w[0], w[1], w[2]], kante: [k[0], k[1], 0] }).drei(a, c, d, { ...o, w: [w[0], w[2], w[3]], kante: [0, k[2], k[3]] }); }
  // an x = 0 gespiegelt
  paar(n, ecken, o = {}) { const s = (q) => [-q[0], q[1], q[2]], O = { ...o }; this[n](...ecken, O); if (O.gelenk) O.gelenk = s(O.gelenk); if (O.mitte) O.mitte = s(O.mitte); const q = ecken.map(s); if (!O.mitte) { q.reverse(); if (O.w) O.w = [...O.w].reverse(); if (O.kante) { const k = O.kante; O.kante = n === 'drei' ? [k[1], k[0], k[2]] : [k[2], k[1], k[0], k[3]]; } } if (O.phase !== undefined) O.phase += 1.3; return this[n](...q, O); }
  // gefaltetes Papierblatt: Wurzel h, Richtung d (Länge drin), quer q (halbe Breite drin), Falz hebt sich um n
  feder(h, d, q, n, o = {}) {
    const P = (u, s, hoch) => [h[0] + d[0] * u + q[0] * s + n[0] * hoch, h[1] + d[1] * u + q[1] * s + n[1] * hoch, h[2] + d[2] * u + q[2] * s + n[2] * hoch], b = o.bauch ?? 0.38, O = { ...o, gelenk: o.gelenk || h };
    const W = P(0, 0, 0), M = P(b, 0, 1), S = P(1, o.krumm || 0, 0.15), l = P(b, -1, 0), r = P(b, 1, 0);
    const mw = b * 0.9; this.drei(W, M, l, { ...O, w: [0, mw, mw], kante: [0, 0, 1] }).drei(W, r, M, { ...O, w: [0, mw, mw], kante: [1, 0, 0], ton: (O.ton ?? 1) * 0.93 }).drei(M, S, l, { ...O, w: [mw, 1, mw], kante: [1, 1, 0] }).drei(M, r, S, { ...O, w: [mw, mw, 1], kante: [0, 1, 1], ton: (O.ton ?? 1) * 0.93 }); return this;
  }
  // lange Mähnenflamme: zwei Knicke, die Spitze schwingt um b (Bogen) aus; Falz in der Mitte
  flamme(h, d, q, n, bg, o = {}) {
    const O = { ...o, gelenk: h }, P = (u, s, hoch) => [0, 1, 2].map((k) => h[k] + d[k] * u + bg[k] * u * u + q[k] * s + n[k] * hoch), W = P(0, 0, 0), S = P(1, o.krumm || 0, 0), l = P(0.26, -1, 0), r = P(0.26, 1, 0), m = P(0.26, 0, 1), l2 = P(0.63, -0.62 + (o.krumm || 0) * 0.3, 0.1), r2 = P(0.63, 0.62 + (o.krumm || 0) * 0.3, 0.1), m2 = P(0.63, (o.krumm || 0) * 0.3, 0.8), t = O.ton ?? 1;
    for (const [L, M2, ton, um] of [[l, l2, t, 0], [r, r2, t * 0.9, 1]]) { const f = (x, y, z, w, k) => (um ? this.drei(x, y, z, { ...O, ton, w, kante: k }) : this.drei(x, z, y, { ...O, ton, w: [w[0], w[2], w[1]], kante: [k[2], k[1], k[0]] })); f(W, m, L, [0, 0.24, 0.24], [0, 0, 1]); f(m, m2, L, [0.24, 0.62, 0.24], [0, 0, 0]); f(L, m2, M2, [0.24, 0.62, 0.62], [0, 0, 1]); f(m2, S, M2, [0.62, 1, 0.62], [0, 1, 0]); } return this;
  }
  fertig() {
    const g = new THREE.BufferGeometry(), A = (n, a, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); A('position', this.p, 3); A('color', this.c, 3); A('gelenk', this.g, 4); A('zug', this.w, 2); A('kante', this.k, 3); A('falz', this.f, 4); g.computeVertexNormals(); return g;
  }
}
// Rohr mit wenigen Seiten entlang einer Kurve (Hörner, Beine, Krallen)
function rohr(b, punkte, radien, seiten, o, oben = V(0, 1, 0)) {
  const R = punkte.map((p, i) => { const v = V(...(punkte[i + 1] || p)).sub(V(...(punkte[i - 1] || p))).normalize(), r = V().crossVectors(v, oben).normalize(), u = V().crossVectors(r, v); return Array.from({ length: seiten }, (_, k) => { const w = (k + (i % 2) * (o.dreh ? 0.5 : 0)) / seiten * Math.PI * 2; return V(...p).addScaledVector(r, Math.cos(w) * radien[i]).addScaledVector(u, Math.sin(w) * radien[i]).toArray(); }); });
  for (let i = 0; i + 1 < R.length; i++) { const m = punkte[i].map((x, k) => (x + punkte[i + 1][k]) / 2), f = Array.isArray(o.farbe) ? o.farbe[i % o.farbe.length] : o.farbe; for (let k = 0; k < seiten; k++) { const n = (k + 1) % seiten; if (radien[i + 1] < 1e-3) b.drei(R[i][k], R[i][n], punkte[i + 1], { ...o, farbe: f, mitte: m }); else if (o.dreh) b.drei(R[i][k], R[i][n], R[i + 1][k], { ...o, farbe: f, mitte: m }).drei(R[i][n], R[i + 1][n], R[i + 1][k], { ...o, farbe: f, mitte: m, ton: 0.88 }); else b.vier(R[i][k], R[i][n], R[i + 1][n], R[i + 1][k], { ...o, farbe: f, mitte: m }); } }
}

// ---------- Kopf: blickt nach −z, 1 = drei Meter
export function baueKopf(fein = true) {
  const Z = saat(77), b = new Falz(Z), E = F.elfenbein, C = F.creme, R = F.zinnober, W = F.wein, G = F.gold;
  // Schnauze und Schädel: Querschnitte von vorn nach hinten (First, Oberkante, Wange, Lippe)
  const Q = [[-1.5, [0, 0.1], [0.12, 0.11], [0.17, 0.0], [0.12, -0.09]], [-1.36, [0, 0.27], [0.19, 0.29], [0.28, 0.07], [0.2, -0.1]], [-1.08, [0, 0.21], [0.14, 0.2], [0.27, 0.02], [0.24, -0.1]], [-0.68, [0, 0.27], [0.17, 0.24], [0.36, 0.02], [0.31, -0.13]], [-0.32, [0, 0.4], [0.25, 0.33], [0.45, 0.05], [0.4, -0.14]], [0.02, [0, 0.62], [0.36, 0.5], [0.5, 0.13], [0.47, -0.12]], [0.45, [0, 0.68], [0.42, 0.55], [0.62, 0.1], [0.5, -0.22]], [0.95, [0, 0.55], [0.34, 0.42], [0.46, 0.04], [0.36, -0.28]]];
  const P = (i, j) => [Q[i][j + 1][0], Q[i][j + 1][1], Q[i][0]], M = [0, 0.05, 0];
  for (let i = 0; i + 1 < Q.length; i++) for (let j = 0; j < 3; j++) { const m = [0, 0.05, (Q[i][0] + Q[i + 1][0]) / 2], f = j === 2 ? (i < 5 ? R : E) : j === 1 ? E : i === 1 ? R : (i + j) % 3 ? E : C, d = (i + j) % 2; const [a, c, e, g] = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)]; if (d) b.paar('drei', [a, c, e], { mitte: m, farbe: f, gold: j === 0 }).paar('drei', [a, e, g], { mitte: m, farbe: f === R ? W : C, gold: j === 0 }); else b.paar('drei', [a, c, g], { mitte: m, farbe: f, gold: j === 1 && i > 3 }).paar('drei', [c, e, g], { mitte: m, farbe: f === R ? W : C, gold: 0 }); }
  b.paar('drei', [P(0, 0), P(0, 1), P(0, 2)], { mitte: M, farbe: E }).paar('vier', [P(0, 0), P(0, 2), P(0, 3), [0, -0.03, -1.52]], { mitte: M, farbe: W, gold: 1 }).drei(P(7, 0), [0.4, 0, 1], [-0.4, 0, 1], { mitte: M, farbe: W });
  // Gaumen, Rachen, Energie im Schlund
  for (let i = 0; i < 6; i++) b.paar('vier', [[0, -0.02, Q[i][0]], [P(i, 3)[0] * 0.92, -0.085, Q[i][0]], [P(i + 1, 3)[0] * 0.92, -0.1, Q[i + 1][0]], [0, -0.02, Q[i + 1][0]]], { farbe: i % 2 ? W : 0x5a1420, mitte: [0, 1, 0] });
  b.paar('drei', [[0, 0.06, 0.12], [0.36, -0.12, 0.05], [0, -0.42, 0.16]], { farbe: F.glanz, art: 6, kante: [0, 0, 0], mitte: [0, 0, 2] }).paar('drei', [[0, 0.0, -0.25], [0.2, -0.09, -0.1], [0, -0.09, 0.05]], { farbe: F.glanz, art: 6, kante: [0, 0, 0], mitte: [0, 2, 0] });
  // Nüstern, Nasenhöcker
  b.paar('drei', [[0.1, 0.285, -1.4], [0.2, 0.29, -1.34], [0.17, 0.4, -1.2]], { farbe: R, gold: 1 }).paar('drei', [[0.2, 0.29, -1.34], [0.27, 0.12, -1.33], [0.17, 0.4, -1.2]], { farbe: W, gold: 1 }).paar('drei', [[0.215, 0.2, -1.375], [0.255, 0.1, -1.37], [0.245, 0.17, -1.26]], { farbe: F.tusche, mitte: M });
  for (const [z, h, y] of [[-0.95, 0.12, 0.23], [-0.7, 0.16, 0.28], [-0.45, 0.2, 0.35]]) b.paar('drei', [[0, y - 0.02, z - 0.12], [0.09, y - 0.03, z + 0.06], [0, y + h, z + 0.2]], { farbe: R, gold: 1, mitte: [0, y, z] }).paar('drei', [[0.09, y - 0.03, z + 0.06], [0, y, z + 0.14], [0, y + h, z + 0.2]], { farbe: W, mitte: [0, y, z] });
  // Augen: dunkle Höhle, Glut, geschlitzte rote Pupille; darüber schwere Brauenplatten
  const ag = (q, a = 0) => [q[0] + a + 0.02, 0.235 + (q[1] - 0.225) * 1.3, -0.24 + (q[2] + 0.24) * 1.3], au = (x, y, z) => ag([x, y, z], 0.012); b.paar('vier', [ag([0.37, 0.13, -0.42]), ag([0.475, 0.16, -0.1]), ag([0.46, 0.33, -0.02]), ag([0.34, 0.3, -0.26])], { farbe: F.tusche, mitte: M });
  b.paar('drei', [au(0.4, 0.17, -0.37), au(0.475, 0.19, -0.13), au(0.435, 0.29, -0.16)], { farbe: F.glanz, art: 7, mitte: M, w: [0, 1, 1], kante: [0, 0, 0] }).paar('drei', [au(0.4, 0.17, -0.37), au(0.435, 0.29, -0.16), au(0.385, 0.265, -0.28)], { farbe: F.glanz, art: 7, mitte: M, w: [0, 1, 0.5], kante: [0, 0, 0] });
  b.paar('drei', [ag([0.452, 0.165, -0.285]), ag([0.482, 0.185, -0.215]), ag([0.436, 0.295, -0.225])], { farbe: 0xc01810, art: 7, mitte: M, w: [2, 2, 2], kante: [0, 0, 0] });
  b.paar('drei', [[0.29, 0.31, -0.58], [0.52, 0.3, -0.12], [0.36, 0.46, -0.2]], { farbe: E, gold: 1, mitte: M }).paar('drei', [[0.36, 0.46, -0.2], [0.52, 0.3, -0.12], [0.62, 0.66, 0.38]], { farbe: R, gold: 1, mitte: M }).paar('drei', [[0.36, 0.46, -0.2], [0.62, 0.66, 0.38], [0.4, 0.6, 0.12]], { farbe: E, gold: 1, mitte: M }).paar('drei', [[0.29, 0.31, -0.58], [0.4, 0.25, -0.3], [0.52, 0.3, -0.12]], { farbe: W, mitte: [0, 1, 0] });
  // Kranich auf der Stirn, leuchtend
  { const N = V(0, 0.55, -1).normalize(), o = V(0, 0.5, -0.27), hoch = V(0, 0.8, 0.85).normalize(), p = (x, y) => [x * 1.25, o.y + hoch.y * y * 1.1 + 0.05, o.z + hoch.z * y * 1.1 - 0.04], L = { farbe: F.glanz, art: 6, kante: [0, 0, 0], mitte: [0, -3, 3] }; b.paar('vier', [p(0, -0.3), p(0.17, -0.1), p(0.25, 0.24), p(0, 0.36)].map(([x, y, z]) => [x, y - 0.035, z + 0.03]), { farbe: 0x4a0f1c, mitte: [0, -3, 3], gold: 1, kante: [1, 1, 1, 0] });
    b.paar('drei', [p(0.03, -0.1), p(0.215, 0.2), p(0.035, 0.09)], L).paar('drei', [p(0, -0.2), p(0.05, 0.0), p(0, 0.07)], L).drei(p(-0.018, 0.05), p(0.018, 0.05), p(0.012, 0.27), L).drei(p(0.0, 0.29), p(0.02, 0.24), p(-0.075, 0.19), L); }
  // Zähne: außen groß, innen klein, vorn Fänge
  const zahn = (x, y, z, h, d, o = {}) => b.paar('drei', [[x + 0.03, y, z - d], [x + 0.03, y, z + d], [x, y + h, z]], { farbe: 0xfff6e2, art: 8, mitte: [0, y, z], ...o }).paar('drei', [[x - 0.03, y, z], [x + 0.03, y, z - d], [x, y + h, z]], { farbe: 0xe9d6b4, art: 8, mitte: [x, y, z + 0.1], ...o });
  zahn(0.17, -0.07, -1.36, -0.34, 0.045); zahn(0.07, -0.07, -1.44, -0.14, 0.035); for (let i = 0; i < 7; i++) { const z = -1.2 + i * 0.16, x = 0.225 + i * 0.027; zahn(x, -0.09, z, -(i === 1 ? 0.22 : 0.13 + (i % 2) * 0.035), 0.05); if (fein) zahn(x - 0.075, -0.07, z + 0.07, -0.08, 0.035); }
  // Unterkiefer mit eigener Zahnreihe, Zunge und Bart
  const K = { art: 4, gelenk: [0, -0.1, 0.42] }, U = [[-1.36, [0.12, -0.2], [0.09, -0.3], [0, -0.31]], [-1.0, [0.2, -0.19], [0.16, -0.36], [0, -0.38]], [-0.5, [0.29, -0.19], [0.23, -0.43], [0, -0.46]], [0.05, [0.42, -0.14], [0.34, -0.47], [0, -0.5]], [0.5, [0.46, -0.05], [0.36, -0.4], [0, -0.46]]], up = (i, j) => [U[i][j + 1][0], U[i][j + 1][1], U[i][0]];
  for (let i = 0; i < 4; i++) { const m = [0, -0.25, (U[i][0] + U[i + 1][0]) / 2]; b.paar('drei', [up(i, 0), up(i, 1), up(i + 1, 0)], { ...K, farbe: i % 2 ? R : E, mitte: m, gold: 1 }).paar('drei', [up(i, 1), up(i + 1, 1), up(i + 1, 0)], { ...K, farbe: i % 2 ? W : C, mitte: m }).paar('vier', [up(i, 1), up(i, 2), up(i + 1, 2), up(i + 1, 1)], { ...K, farbe: W, mitte: m }).paar('vier', [[0, U[i][1][1] - 0.05, U[i][0]], up(i, 0), up(i + 1, 0), [0, U[i + 1][1][1] - 0.05, U[i + 1][0]]], { ...K, farbe: 0x5a1420, mitte: [0, -3, 0] }); }
  b.paar('drei', [up(0, 0), up(0, 1), up(0, 2)], { ...K, farbe: C, mitte: [0, -0.2, 0], kante: [1, 1, 0] }).paar('drei', [up(0, 0), up(0, 2), [0, -0.2, -1.36]], { ...K, farbe: C, mitte: [0, -0.2, 0], kante: [0, 0, 1] });
  zahn(0.125, -0.2, -1.27, 0.25, 0.045, K); for (let i = 0; i < 6; i++) { const z = -1.08 + i * 0.16; zahn(0.175 + i * 0.026, -0.2, z, 0.11 + (i % 2) * 0.04, 0.042, K); if (fein) zahn(0.12 + i * 0.024, -0.23, z + 0.06, 0.08, 0.03, K); }
  b.paar('drei', [[0, -0.2, 0.1], [0.12, -0.17, -0.5], [0, -0.13, -0.6]], { ...K, farbe: R, mitte: [0, -1, 0] }).paar('drei', [[0, -0.13, -0.6], [0.12, -0.17, -0.5], [0.0, 0.02, -1.12]], { ...K, farbe: 0xe0483a, mitte: [0, -1, 0] });
  for (let i = 0; i < (fein ? 9 : 4); i++) { const u = i / (fein ? 8 : 3), x = (u - 0.5) * 0.4; b.feder([x, -0.38, -0.95 + Math.abs(x) * 1.4], [x * 0.9, -0.42 - 0.35 * (1 - Math.abs(u - 0.5) * 2), 0.5], [0.07, 0, 0], [0, 0, -0.05], { farbe: i % 3 === 1 ? R : E, art: 4, gelenk: K.gelenk, gold: i % 2 }); }
  // Wangenplatten: vier große Stufen, die nach hinten ausstellen
  for (const [y, z, l, dx, dy, f] of [[0.18, -0.02, 0.85, 0.62, 0.16, E], [0.02, 0.0, 0.95, 0.7, -0.08, R], [-0.14, 0.04, 0.82, 0.58, -0.34, E], [-0.26, 0.12, 0.6, 0.4, -0.5, C]]) { b.paar('drei', [[0.47, y + 0.09, z], [0.53, y - 0.02, z + 0.3], [0.47 + dx, y + dy, z + l]], { farbe: f, gold: 1, mitte: [0, y - 0.3, 0.2] }).paar('drei', [[0.47, y + 0.09, z], [0.47 + dx, y + dy, z + l], [0.45, y + 0.16, z + 0.55]], { farbe: f === R ? W : C, gold: 1, mitte: [0, y - 0.6, 0.2] }).paar('drei', [[0.47, y + 0.09, z], [0.45, y - 0.13, z + 0.12], [0.53, y - 0.02, z + 0.3]], { farbe: W, mitte: [0, y, 0.2] }).paar('drei', [[0.45, y - 0.13, z + 0.12], [0.47 + dx, y + dy, z + l], [0.53, y - 0.02, z + 0.3]], { farbe: f === R ? W : C, mitte: [0, y + 0.5, 0.2] }); }
  // Ohren: drei Lagen
  for (const [k, f] of [[1, E], [0.76, R], [0.5, G]]) { const v = (1 - k) * 0.12, h = [0.47, 0.42 - v * 0.2, 0.42 - v]; b.feder(h, [0.92 * k, 0.4 * k, 0.62 * k], [0.05, 0.2 * k, -0.18 * k], [0.05, -0.02, -0.12 * k], { farbe: f, gold: 1, art: 2, phase: 1 + k }).feder([-h[0], h[1], h[2]], [-0.92 * k, 0.4 * k, 0.62 * k], [0.05, -0.2 * k, 0.18 * k], [-0.05, -0.02, -0.12 * k], { farbe: f, gold: 1, art: 2, phase: 2 + k }); }
  // Hörner: große goldene Bögen nach hinten, mit Nebenspitze
  for (const s of [1, -1]) { const H = { farbe: [0xe6b04c, 0xf4cb70, 0xcf9236], gold: 0, dreh: 1, art: 0 }, p = [[0.27, 0.54, 0.16], [0.46, 1.0, 0.32], [0.76, 1.42, 0.66], [1.02, 1.64, 1.16], [1.12, 1.7, 1.72], [1.0, 2.02, 2.36]].map((q) => [q[0] * s, q[1], q[2]]); rohr(b, p, [0.19, 0.17, 0.145, 0.115, 0.075, 0], 5, H); rohr(b, [p[2], [0.98 * s, 1.72, 0.7], [1.06 * s, 2.12, 0.92]], [0.085, 0.055, 0], 4, H); rohr(b, [p[1], [0.42 * s, 1.3, 0.22], [0.5 * s, 1.62, 0.2]], [0.07, 0.04, 0], 4, H); }
  // Schnurrhaare: zwei lange rote, zwei kurze goldene
  for (const s of [1, -1]) for (const [x, y, z, l, br, f, bg] of [[0.26, 0.06, -1.3, 2.6, 0.045, R, 1], [0.3, -0.05, -1.0, 1.3, 0.03, G, 0.6]]) { const n = fein ? 14 : 8, p = (i) => { const u = i / n; return [s * (x + bg * (0.95 * Math.sin(u * 2.5) + 0.15 * u)), y + bg * (0.55 * Math.sin(u * 3.6) - 0.35 * u), z - 0.28 * Math.sin(u * 3.1) + l * Math.pow(u, 1.35)]; }; for (let i = 0; i < n; i++) { const a = p(i), c = p(i + 1), u = i / n, v = (i + 1) / n, A = br * (1 - u * 0.85), B = br * (1 - v * 0.85), o = { farbe: f, art: 5, gelenk: [s * x, y, z], phase: s + bg, w: [u, u, v, v], kante: [0, 0, 0, 0] }; b.vier([a[0], a[1] - A, a[2]], [a[0], a[1] + A, a[2]], [c[0], c[1] + B, c[2]], [c[0], c[1] - B, c[2]], o).vier([a[0] - A, a[1], a[2]], [a[0] + A, a[1], a[2]], [c[0] + B, c[1], c[2]], [c[0] - B, c[1], c[2]], o); } }
  // Mähne rund um den Hinterkopf
  maehne(b, fein ? 4 : 2, fein ? 34 : 13, (lage, w) => { const r = 0.44 + lage * 0.02, z = 0.42 + lage * 0.2; return { h: [Math.sin(w) * r * 1.1, 0.12 + Math.cos(w) * r, z], aus: 0.56 - lage * 0.05, l: 0.86 + lage * 0.18 }; }, Z);
  return b.fertig();
}
// Kranz aus Papierflammen: unten offen, oben am längsten; zwischen den langen sitzen kurze
function maehne(b, lagen, n, ort, Z) {
  for (let g = 0; g < lagen; g++) for (let i = 0; i < n; i++) {
    const w = ((i + (g % 2) * 0.5) / n - 0.5) * 5.1 + (Z() - 0.5) * 0.14, o = ort(g, w), lang = (i + g) % 3 === 0, l = o.l * (lang ? 0.95 + Z() * 0.45 : 0.42 + Z() * 0.35) * (0.72 + 0.4 * Math.cos(w * 0.6)), a = o.aus * (0.75 + Z() * 0.5), sx = Math.sin(w), cy = Math.cos(w), br = 0.1 + l * (0.075 + Z() * 0.04), z = Z(), dreh = (Z() - 0.5) * 0.9, bo = l * (0.1 + Z() * 0.24), co = Math.cos(dreh), si = Math.sin(dreh);
    b.flamme(o.h, [sx * l * a, cy * l * a, l * Math.sqrt(Math.max(0.2, 1 - a * a))], [(cy * co + sx * si) * br, (-sx * co + cy * si) * br, 0], [sx * br * 0.7, cy * br * 0.7, 0], [sx * bo * 0.6, cy * bo * 0.6 + bo * 0.7, 0], { farbe: z < 0.66 ? F.elfenbein : z < 0.86 ? F.zinnober : z < 0.93 ? F.wein : z < 0.96 ? F.violett : F.gold, gold: Z() < 0.55 ? 1 : 0, art: 2, phase: w * 1.4 + g * 1.9, krumm: (Z() - 0.5) * 1.8 });
  }
}

// ---------- Leib in gestreckter Lage: z = Meter hinter dem Kopf
export const radius = (s) => (s < 3.4 ? misch(0.85, 1.22, weich(s / 3.4)) : misch(1.22, 0.14, Math.pow(klemm((s - 3.4) / (LANG - 2.9)), 1.5)));
export function baueLeib(fein = true, lang = LANG, N = fein ? 40 : 20) {
  const Z = saat(4711), b = new Falz(Z), l = lang / N, reihen = fein ? 5 : 3, teil = fein ? 2 : 1, P = (s, w, r) => [Math.sin(w) * r * 0.94, Math.cos(w) * r * 1.04, s];
  for (let i = 0; i < N; i++) {
    const s = 0.6 + i * l, r = radius(s), r2 = radius(s + l), hals = s < 4.2;
    // Kern: dunkles Rot, dazwischen läuft die goldene Energie
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832, c = (k + 1) / 8 * 6.2832; b.vier(P(s, a, r * 0.8), P(s, c, r * 0.8), P(s + l, c, r2 * 0.8), P(s + l, a, r2 * 0.8), { farbe: k % 2 ? F.glanz : 0xffc860, art: 6, gelenk: [0, 0, s], mitte: [0, 0, s + l / 2], kante: [0, 0, 0, 0] }); }
    // Flanken: überlappende Schuppen, am Hals größer und in zwei Lagen
    for (let t = 0; t < teil; t++) for (let k = 0; k < reihen; k++) for (const seite of [1, -1]) {
      const zs = s + (t + (k % 2) * 0.5) * l / teil, q = radius(zs), w = seite * (0.44 + (k + 0.5) / reihen * 1.72), br = 1.0 / reihen * (hals ? 1.35 : 1.12), L = (l / teil) * (hals ? 2.5 : 2.0) + 0.1, z = Z(), hebt = 1.13 + Z() * 0.08 + (hals ? 0.1 : 0);
      const h = P(zs, w, q * 0.9), spitze = P(zs + L, w + (Z() - 0.5) * 0.08, radius(zs + L) * hebt + 0.05), m = P(zs + L * 0.45, w, q * 1.08 + 0.02), A = P(zs + L * 0.42, w - br, q * 0.99), B = P(zs + L * 0.42, w + br, q * 0.99), f = z < 0.72 ? F.elfenbein : z < 0.86 ? F.zinnober : z < 0.92 ? F.violett : F.creme, o = { farbe: f, gold: Z() < (hals ? 0.8 : 0.34) ? 1 : 0, art: 1, gelenk: h, phase: zs, mitte: [0, 0, zs + L * 0.4] };
      b.drei(h, A, m, { ...o, w: [0, 0.4, 0.45], kante: [1, 0, 0] }).drei(h, m, B, { ...o, w: [0, 0.45, 0.4], kante: [0, 0, 1], ton: 0.92 }).drei(A, spitze, m, { ...o, w: [0.4, 1, 0.45], kante: [1, 1, 0] }).drei(m, spitze, B, { ...o, w: [0.45, 1, 0.4], kante: [1, 1, 0], ton: 0.92 });
    }
    // Rücken: unregelmäßige rote Kristallfaltungen
    for (let t = 0; t < teil; t++) { const zs = s + t * l / teil, q = radius(zs), h = q * (0.32 + Z() * 0.5) + 0.05, L = l / teil * (1.1 + Z() * 0.7), x = (Z() - 0.5) * 0.2 * q, S = [x, q * 1.02 + h, zs + L * (0.9 + Z() * 0.6)], a = P(zs - 0.05, 0, q * 0.9), li = P(zs + L * 0.4, -0.5, q * 1.0), re = P(zs + L * 0.4, 0.5, q * 1.0), hi = P(zs + L, 0, q * 0.95), g = [0, q * 0.9, zs + L * 0.3], o = { gelenk: a, mitte: g, art: 1, phase: zs, gold: 1 }, f = Z() < 0.7 ? F.zinnober : F.wein; b.drei(a, re, S, { ...o, farbe: f, w: [0, 0.2, 1] }).drei(a, li, S, { ...o, farbe: f, ton: 0.85, w: [0, 0.2, 1] }).drei(re, hi, S, { ...o, farbe: F.wein, w: [0.2, 0.3, 1] }).drei(li, hi, S, { ...o, farbe: F.wein, ton: 0.85, w: [0.2, 0.3, 1] }); }
    // Bauch: breite dunkelrote Platten
    { const a = P(s, 2.25, r * 0.94), c = P(s, 2.75, r * 0.97), u = P(s, 3.1416, r * 1.0), q = radius(s + l * 1.35) * 1.08, z = s + l * 1.35, a2 = P(z, 2.25, q), c2 = P(z, 2.75, q), u2 = P(z + l * 0.2, 3.1416, q), o = { farbe: i % 3 ? F.wein : 0x8f2630, gold: 1, art: 1, gelenk: [0, -r * 0.9, s], phase: s, mitte: [0, 0, s + l / 2], w: [0, 0, 0.6, 0.6] }; b.paar('vier', [a, c, c2, a2], o).paar('vier', [c, u, u2, c2], o); }
  }
  // Mähne den Nacken hinab, wird nach hinten kürzer
  maehne(b, fein ? 9 : 3, fein ? 28 : 12, (g, w) => { const s = 0.4 + g * (fein ? 0.62 : 1.45), r = radius(s) * 0.98; return { h: P(s, w, r), aus: 0.5 - g * (fein ? 0.03 : 0.08), l: 3.1 - g * (fein ? 0.24 : 0.6) }; }, Z);
  // einzelne erkennbare Kraniche in der Mähne
  for (let i = 0; i < (fein ? 12 : 4); i++) { const w = (Z() - 0.5) * 3.6, s = 0.8 + Z() * 5, r = radius(s) * (1.7 + Z() * 0.5), c = P(s, w, r), k = 0.55 + Z() * 0.25, o = { art: 2, gelenk: P(s - 0.8, w, r * 0.6), phase: i, w: [0.5, 0.7, 0.6], gold: 1 }, q = (x, y, z) => [c[0] + x * k, c[1] + y * k, c[2] + z * k], f = i % 4 ? 0xfff4e0 : F.zinnober; for (const x of [1, -1]) b.drei(q(0, 0, -0.2), q(x * 0.75, 0.32, 0.1), q(0, 0, 0.25), { ...o, farbe: f }); b.drei(q(0, 0, -0.15), q(0.04, 0.02, 0), q(0, 0.36, -0.5), { ...o, farbe: f }).drei(q(0, 0.02, 0.15), q(0.04, 0, 0.1), q(0, 0.32, 0.6), { ...o, farbe: f }); }
  // vier angewinkelte Beine mit goldenen Krallen
  for (const [s, vorn] of [[5, 1], [11.2, 0]]) for (const x of [1, -1]) {
    const r = radius(s), g = [x * r * 0.72, -r * 0.34, s], k = (s < 8 ? 1 : 0.84) * 1.08, p = (a, y, z) => [g[0] + x * a * k, g[1] + y * k, g[2] + z * k], O = { art: 3, gelenk: g, phase: vorn ? 0 : 1, gold: 1 };
    rohr(b, [p(-0.15, 0.2, 0), p(0.38, -0.12, 0.3), p(0.6, -0.55, 0.62)], [0.5 * k, 0.4 * k, 0.2 * k], 6, { ...O, farbe: [F.elfenbein, F.creme], dreh: 1 });
    rohr(b, [p(0.6, -0.5, 0.66), p(0.66, -0.78, 0.2), p(0.66, -1.05, -0.22)], [0.24 * k, 0.17 * k, 0.12 * k], 5, { ...O, farbe: [F.zinnober, F.elfenbein], dreh: 1 });
    for (const [a, l2, u] of [[-0.42, 0.55, 0], [0, 0.66, 0], [0.42, 0.55, 0], [2.7, 0.36, 0.05]]) { const dx = Math.sin(a), dz = -Math.cos(a), h = p(0.66, -1.05, -0.22), q = (w, y) => [h[0] + dx * w * k, h[1] + y * k, h[2] + dz * w * k]; rohr(b, [q(0, u), q(l2 * 0.5, 0.06), q(l2, -0.12)], [0.11 * k, 0.085 * k, 0.06 * k], 4, { ...O, farbe: F.wein }); rohr(b, [q(l2 * 0.95, -0.11), q(l2 * 1.35, -0.2), q(l2 * 1.55, -0.5)], [0.075 * k, 0.055 * k, 0], 4, { ...O, farbe: [F.gold, 0xefc66e] }); }
    for (let i = 0; i < (fein ? 7 : 3); i++) { const y = -0.1 - i * 0.09, l2 = 0.95 - i * 0.06; b.feder(p(0.5 + i * 0.03, y * 0.6 - 0.2, 0.45 + i * 0.03), [x * (0.35 + 0.1 * (i % 3)), 0.25 - i * 0.12, l2], [0, 0.12, 0.03], [x * 0.06, 0, 0], { farbe: [F.elfenbein, F.zinnober, F.elfenbein, F.wein][i % 4], art: 3, gelenk: g, phase: vorn ? 0 : 1, gold: 1 }); }
  }
  // Schwanz: lange Papierbänder, die auseinanderlaufen
  const B = fein ? 7 : 4, nb = fein ? 16 : 8; for (let j = 0; j < B; j++) { const w = (j / (B - 1) - 0.5) * 2.5, L = 6.2 - Math.abs(w) * 1.3, br = 0.3 - Math.abs(w) * 0.05, f = [F.elfenbein, F.zinnober, F.elfenbein, F.wein][j % 4], p = (i, q) => { const u = i / nb, aus = 0.06 + Math.pow(u, 0.8) * 1.5, h = br * Math.sin(Math.PI * Math.min(1, 0.14 + u * 0.9)) * (i === nb ? 0 : 1); return [Math.sin(w) * aus + Math.cos(w) * h * q, Math.cos(w) * aus * 0.75 - Math.sin(w) * h * q + (i % 2 ? 0.05 : -0.05), lang - 0.7 + u * L]; }; for (let i = 0; i < nb; i++) { const u = i / nb, v = (i + 1) / nb; for (const q of [-1, 1]) b.vier(p(i, 0), p(i, q), p(i + 1, q), p(i + 1, 0), { farbe: f, ton: q < 0 ? 0.9 : 1, art: 5, gelenk: [0, 0, lang - 0.7 + u * L], phase: j, w: [u, u, v, v], gold: 1, kante: [0, 1, 0, 0] }); } }
  return b.fertig();
}

// ---------- Stoff
const ECKE = `
attribute vec4 gelenk; attribute vec2 zug; attribute vec3 kante; attribute vec4 falz;
uniform float uT, uKiefer, uOffen, uSicht, uForm, uAufloesen; uniform vec2 uBein; varying vec3 vKante; varying vec4 vFalz; varying vec3 vArt; varying vec3 vDC; varying float vLage;
#ifdef LEIB
uniform highp sampler2D uPfad; const float SP = ${((PN - 1) / LG).toFixed(5)};
vec3 pf( float s, int r ) { float x = clamp( s * SP, 0.0, ${PN - 2}.0 ), f = floor( x ); return mix( texelFetch( uPfad, ivec2( int( f ), r ), 0 ).xyz, texelFetch( uPfad, ivec2( int( f ) + 1, r ), 0 ).xyz, x - f ); }
#endif
vec3 dreheX( vec3 p, vec3 g, float a ) { float c = cos( a ), s = sin( a ); p -= g; return g + vec3( p.x, p.y * c - p.z * s, p.y * s + p.z * c ); }
vec3 faltDrache( vec3 p ) {
  float art = gelenk.w, w = zug.x, ph = zug.y;
  #ifdef LEIB
  float M = 1.0;
  #else
  float M = 0.36;
  #endif
  if ( art < 1.5 && art > 0.5 ) { vec2 n = normalize( p.xy + 1e-4 ); p.xy += n * w * uOffen * ( 0.5 + 0.5 * sin( uT * 3.4 - ph * 0.9 ) ) * 0.17; }
  else if ( art < 2.5 && art > 1.5 ) { float a = w * w * M; p += vec3( sin( uT * 4.6 + ph - w * 1.7 ), cos( uT * 3.9 + ph * 1.7 - w * 1.4 ), 0.35 * sin( uT * 5.3 + ph ) ) * a * 0.34; }
  else if ( art < 3.5 && art > 2.5 ) p = dreheX( p, gelenk.xyz, ( ph < 0.5 ? uBein.x : uBein.y ) + 0.2 * sin( uT * 2.7 + ph * 2.0 + sign( p.x ) * 0.9 ) );
  else if ( art < 4.5 && art > 3.5 ) p = dreheX( p, gelenk.xyz, uKiefer );
  else if ( art < 5.5 && art > 4.5 ) { float a = w * M; p += vec3( sin( uT * 3.6 + ph * 1.1 - w * 5.5 ), cos( uT * 3.1 + ph * 1.9 - w * 4.6 ), 0.0 ) * a * 0.75; }
  return p;
}
vec3 stelleDrache( vec3 p ) {
  #ifdef LEIB
  float s0 = gelenk.z, da = smoothstep( uSicht, uSicht - 1.8, s0 + falz.z * 0.8 );
  vec3 g = gelenk.xyz; p = g + ( p - g ) * da; float s = p.z;
  vec3 r = pf( s, 1 ), u = pf( s, 2 ), q = pf( s, 0 );
  if ( s < 0.0 ) q += ( pf( 0.0, 0 ) - pf( 0.3, 0 ) ) / 0.3 * -s;
  q += r * p.x + u * p.y;
  q += uAufloesen * ( 1.0 - da ) * vec3( sin( falz.z * 40.0 ) * 1.2, 1.6 + falz.z * 2.0, cos( falz.z * 57.0 ) * 1.2 );
  return q;
  #else
  float da = smoothstep( falz.z * 0.6, falz.z * 0.6 + 0.4, uForm ); vec3 g = gelenk.xyz;
  return mix( g * ( 1.6 - 0.6 * uForm ) + ( p - g ) * da, p, step( 0.999, uForm ) );
  #endif
}`;
const FARBKOPF = `
varying vec3 vKante; varying vec4 vFalz; varying vec3 vArt; varying vec3 vDC; varying float vLage; uniform float uT, uGlut, uGold, uWelle, uTusche, uAuge;
float dH( vec2 p ) { p = fract( p * vec2( 123.34, 345.45 ) ); p += dot( p, p + 34.345 ); return fract( p.x * p.y ); }
float dN( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f *= f * ( 3.0 - 2.0 * f ); return mix( mix( dH( i ), dH( i + vec2( 1, 0 ) ), f.x ), mix( dH( i + vec2( 0, 1 ) ), dH( i + 1.0 ), f.x ), f.y ); }
float welle( vec2 p ) { p *= 3.4; float m = 1.0; for ( int k = 0; k < 2; k ++ ) { vec2 q = p + vec2( float( k ) * 0.5, float( k ) * 0.5 ); vec2 c = fract( vec2( q.x, q.y ) ) - vec2( 0.5, 0.0 ); float r = length( c ); if ( r < 0.5 ) m = min( m, abs( fract( r * 6.0 ) - 0.5 ) * 2.0 ); } return 1.0 - smoothstep( 0.15, 0.5, m ); }
vec3 dLeucht = vec3( 0.0 );
`;
const FARBE = `
{
  float art = vArt.x, w = vArt.y, id = vFalz.z; vec2 p = vFalz.xy KOPFMASS; bool hinten = ! gl_FrontFacing; if ( length( vViewPosition ) < 5.0 && dN( gl_FragCoord.xy * 0.09 ) * 0.7 + 0.3 * dH( floor( gl_FragCoord.xy * 0.5 ) ) > smoothstep( 1.5, 5.0, length( vViewPosition ) ) ) discard;
  float gold = uGold * ( 0.22 + 1.5 * exp( -pow( ( vLage - uWelle ) * 0.4, 2.0 ) ) ); vec3 f = vDC; float hell = dot( f, vec3( 0.33 ) ), weite = length( vViewPosition ), fern = smoothstep( 14.0, 40.0, weite );
  if ( art > 6.5 && art < 7.5 ) { float gl = uAuge; if ( w > 1.5 ) { f = vec3( 0.35, 0.02, 0.01 ); dLeucht = vec3( 0.75, 0.0, 0.0 ) * gl; } else { dLeucht = mix( vec3( 1.2, 0.36, 0.02 ), vec3( 1.5, 0.8, 0.1 ), w ) * gl; } }
  else if ( art > 5.5 && art < 6.5 ) { float n = dN( vec2( p.x * 3.0, p.y * 3.0 - uT * 2.6 ) + id * 7.0 ) , a = dN( p * 9.0 + vec2( uT * 1.7, 0.0 ) ); f = mix( vec3( 0.2, 0.02, 0.03 ), vec3( 0.9, 0.42, 0.08 ), n ); dLeucht = mix( vec3( 0.5, 0.05, 0.02 ), vec3( 1.7, 0.8, 0.17 ), smoothstep( 0.35, 0.85, n * 0.7 + a * 0.4 ) ) * ( uGlut * KERN + gold * 2.0 ); }
  else {
    bool haut = art < 1.5 || art < 3.5; if ( hinten && ( art > 0.5 && art < 2.5 || art > 4.5 ) ) f = mix( mix( vec3( 0.2, 0.012, 0.022 ), vec3( 0.6, 0.04, 0.03 ), w * 1.6 ), f, art < 2.5 && art > 1.5 ? smoothstep( 0.42, 0.66, w ) : 0.12 );   // Papierrückseite weinrot
    // Papierfasern, trockener Pinsel
    float fa = dN( p * vec2( 60.0, 9.0 ) + id * 31.0 ), pi = dN( p * vec2( 3.1, 1.2 ) + id * 17.0 ) * 0.6 + dN( p.yx * vec2( 2.2, 11.0 ) + id * 5.0 ) * 0.4;
    f *= 1.0 + ( fa - 0.5 ) * 0.16 * ( 1.0 - fern ) + ( pi - 0.5 ) * 0.34;
    // gemalter Schatten: an der Wurzel jeder Lage violett, Raster im Übergang
    float tief = art > 0.5 && art < 2.5 ? 1.0 - smoothstep( 0.05, 0.62, w + ( pi - 0.5 ) * 0.35 ) : 0.35 * smoothstep( 0.62, 0.3, pi );
    vec3 vio = mix( f * vec3( 0.42, 0.3, 0.52 ), vec3( 0.085, 0.045, 0.12 ), 0.25 ); f = mix( f, vio, tief * 0.7 );
    float gr = 0.055; vec2 q = mat2( 0.8, -0.6, 0.6, 0.8 ) * p / gr; float ton = smoothstep( 0.0, 0.25, tief ) * smoothstep( 0.75, 0.3, tief ); f = mix( f, f * vec3( 0.6, 0.45, 0.66 ), ( 1.0 - smoothstep( 0.3, 0.42, length( fract( q ) - 0.5 ) / ( 0.6 + ton * 0.5 ) ) ) * ton * 0.75 * ( 1.0 - fern ) );
    // Tuschezeichnung auf einzelnen Flächen: Wellen, Schraffur, goldene Brüche
    float nr = fract( id * 97.0 ); if ( nr < 0.13 && art < 3.5 ) { float m = welle( p * 1.15 ) * ( 0.55 + 0.45 * pi ); f = mix( f, hell > 0.45 ? vec3( 0.42, 0.045, 0.04 ) : vec3( 0.75, 0.42, 0.1 ), m * 0.75 * ( 1.0 - 0.6 * fern ) ); }
    else if ( nr < 0.42 ) { float st = abs( fract( ( p.x + p.y * 0.35 ) * 9.0 + pi * 0.6 ) - 0.5 ) * 2.0; f = mix( f, vec3( 0.03, 0.018, 0.045 ), ( 1.0 - smoothstep( 0.1, 0.32, st ) ) * smoothstep( 0.55, 0.75, dN( p * 1.9 + id * 60.0 ) ) * 0.7 * ( 1.0 - fern ) ); }
    else if ( nr < 0.54 ) { float r = abs( dN( p * 2.6 + id * 90.0 ) - 0.5 ); float ri = 1.0 - smoothstep( 0.008, 0.03, r ); f = mix( f, vec3( 0.75, 0.42, 0.1 ), ri ); dLeucht += vec3( 1.5, 0.75, 0.16 ) * ri * ( 0.35 + gold ); }
    // Kanten: ungleich dick, Gold oder Tusche; nie überall gleich
    float d = min( vKante.x, min( vKante.y, vKante.z ) ) KOPFMASS, dick = 0.008 + 0.026 * dN( p * 1.7 + id * 40.0 ), px = max( fwidth( d ), 1e-4 ), li = ( 1.0 - smoothstep( max( dick, px * 0.6 ), max( dick, px * 0.6 ) + px * 1.2, d ) ) * clamp( dick / px, 0.0, 1.0 ) * ( 1.0 - 0.45 * fern );
    if ( vFalz.w > 0.5 ) { f = mix( f, vec3( 0.72, 0.4, 0.1 ) * ( 0.7 + 0.6 * pi ), li ); dLeucht += vec3( 1.0, 0.55, 0.14 ) * li * ( 0.16 + gold ); } else f = mix( f, vec3( 0.03, 0.016, 0.045 ), li * smoothstep( 0.3, 0.55, dN( p * 0.8 + id * 23.0 ) ) * 0.9 );
    if ( f.r > 0.45 && f.b < 0.2 && f.g > 0.25 ) dLeucht += f * 0.16; dLeucht += f * ( hinten ? 0.06 : 0.2 ) * vec3( 1.12, 1.0, 0.8 ) + vec3( 1.3, 0.62, 0.14 ) * gold * ( 0.25 + 0.5 * fa );
  }
  diffuseColor.rgb = max( f, 0.0 );
}`;
const TINTE = `
if ( uTusche > 0.0 ) { vec3 b = vDC; float l = dot( normalize( normal ), normalize( vec3( -0.45, 0.75, 0.5 ) ) ); vec3 z = l > 0.12 ? b * 1.15 : ( b.r > b.g * 2.0 ? vec3( 0.16, 0.0, 0.012 ) : vec3( 0.012, 0.006, 0.02 ) ); float st = step( 0.5, fract( ( gl_FragCoord.x + gl_FragCoord.y ) / 9.0 ) ); if ( l > 0.12 && l < 0.34 && b.g > 0.3 ) z *= mix( 1.0, 0.25, st ); if ( vArt.x > 5.5 && vArt.x < 7.5 ) z = vec3( 2.0, 1.1, 0.2 ); float d = min( vKante.x, min( vKante.y, vKante.z ) ); if ( d < min( fwidth( d ) * 1.6, 0.05 ) ) z = vFalz.w > 0.5 ? vec3( 1.2, 0.62, 0.12 ) : vec3( 0.01 ); gl_FragColor.rgb = mix( gl_FragColor.rgb, z, uTusche ); }
`;
function drachenStoff(U, leib) {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, flatShading: true, roughness: 0.82, metalness: 0 }); m.defines = { ...m.defines, COMIC_FIGUR: 1, ...(leib ? { LEIB: 1 } : {}) };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 color;' + ECKE).replace('#include <begin_vertex>', 'vec3 transformed = stelleDrache( faltDrache( position ) ); vKante = kante; vFalz = falz; vArt = vec3( gelenk.w, zug ); vDC = color;\n#ifdef LEIB\nvLage = gelenk.z;\n#else\nvLage = 0.0;\n#endif\n');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FARBKOPF).replace('#include <color_fragment>', FARBE.replaceAll('KOPFMASS', leib ? '' : '* 3.0').replace('KERN', leib ? '0.45' : '1.2')).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += dLeucht;').replace('#include <tonemapping_fragment>', TINTE + '#include <tonemapping_fragment>');
  };
  m.customProgramCacheKey = () => 'senbazuru' + leib; return m;
}
function schattenStoff(U, leib) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); if (leib) m.defines = { LEIB: 1 };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + ECKE).replace('#include <begin_vertex>', 'vec3 transformed = stelleDrache( faltDrache( position ) );'); }; m.customProgramCacheKey = () => 'senbazuru-schatten' + leib; return m;
}

// ---------- der ganze Drache: legt den Pfad, bewegt beide Netze. Liest den Spielzustand, ändert ihn nie
const PLATZ = PN * 4, _r = V(), _o = V(), _t = V(), _mx = new THREE.Matrix4(), _qz = new THREE.Quaternion(), _qd = new THREE.Quaternion(), _eu = new THREE.Euler(), OBEN = V(0, 1, 0), SCHRITT = LG / (PN - 1);
export class Senbazuru {
  constructor(eltern, detail = 1) {
    this.detail = detail; const fein = detail > 0.4, daten = this.daten = new Float32Array(PLATZ * 3), tex = this.tex = new THREE.DataTexture(daten, PN, 3, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false;
    const U = this.U = Object.fromEntries(Object.entries({ uT: 0, uKiefer: 0.3, uOffen: 1, uSicht: LG, uForm: 1, uAufloesen: 0, uGlut: 1, uGold: 0, uWelle: -2, uTusche: 0, uAuge: 1 }).map(([k, value]) => [k, { value }])); U.uBein = { value: new THREE.Vector2() }; U.uPfad = { value: tex };
    this.pos = Array.from({ length: PN }, () => V()); this.G = new THREE.Group(); eltern.add(this.G);
    const netz = (geo, leib) => { const m = new THREE.Mesh(geo, drachenStoff(U, leib)); m.customDepthMaterial = schattenStoff(U, leib); m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; this.G.add(m); return m; };
    this.kopf = netz(baueKopf(fein), false); this.leib = netz(baueLeib(fein, LANG, Math.round(20 + 20 * klemm((detail - 0.2) / 0.8))), true); this.kopf.scale.setScalar(KOPF); this.gross = KOPF; this.G.visible = false; this.blick = V(0, 0, -1);
  }
  get dreiecke() { return (this.kopf.geometry.attributes.position.count + this.leib.geometry.attributes.position.count) / 3; }
  // p: Kopf, spur: ältere Orte (neueste zuerst), wellen 0..1: eigene S-Kurve über der Spur
  lege(p, spur, t, wellen = 1) {
    const L = this.pos; let i = 0, v = p, rest = 0; L[0].set(p.x, p.y, p.z); i = 1;
    for (const q of spur) { let dx = q.x - v.x, dy = q.y - v.y, dz = q.z - v.z; const l = Math.hypot(dx, dy, dz); if (l < 1e-5) continue; while (i < PN && rest + l >= i * SCHRITT) { const f = (i * SCHRITT - rest) / l; L[i++].set(v.x + dx * f, v.y + dy * f, v.z + dz * f); } rest += l; v = q; if (i >= PN) break; }
    while (i < PN) { if (i > 3) _t.copy(L[i - 1]).sub(L[i - 3]); else _t.set(0, 1, 0); L[i].copy(L[i - 1]).addScaledVector(_t.lengthSq() > 1e-8 ? _t.normalize() : _t.set(0, 1, 0), SCHRITT); i++; }
    for (let k = 0; k < 3; k++) { let ax = L[0].x, ay = L[0].y, az = L[0].z; for (let j = 1; j < PN - 1; j++) { const q = L[j], n = L[j + 1], x = q.x, y = q.y, z = q.z; q.set((ax + 2 * x + n.x) / 4, (ay + 2 * y + n.y) / 4, (az + 2 * z + n.z) / 4); ax = x; ay = y; az = z; } }
    // Rahmen entlang der Spur, dann die Welle quer dazu: läuft nach hinten, hinten größer
    const D = this.daten; _r.set(0, 0, 0); for (let j = 0; j < PN; j++) {
      _t.copy(L[Math.min(PN - 1, j + 1)]).sub(L[Math.max(0, j - 1)]).normalize(); _u.crossVectors(OBEN, _t); const flach = _u.length(); if (j === 0) { if (flach < 0.05) _u.set(1, 0, 0); _r.copy(_u.normalize()); } else { _r.addScaledVector(_t, -_r.dot(_t)).normalize(); if (flach > 0.05) _r.lerp(_u.normalize(), 0.2 * klemm(flach * 2)).normalize(); }
      _r.addScaledVector(_t, -_r.dot(_t)).normalize(); _o.crossVectors(_t, _r); const s = j * SCHRITT, a = wellen * weich((s - 0.8) / 7), w = Math.sin(t * 3.1 - s * 0.62) * 1.05 * a, h = Math.sin(t * 2.3 - s * 0.47 + 1) * 0.6 * a; D.set([_r.x, _r.y, _r.z, 0], PLATZ + j * 4); D.set([_o.x, _o.y, _o.z, 0], PLATZ * 2 + j * 4); D[j * 4] = L[j].x + _r.x * w + _o.x * h; D[j * 4 + 1] = L[j].y + _r.y * w + _o.y * h; D[j * 4 + 2] = L[j].z + _r.z * w + _o.z * h;
    }
    // Rahmen der gebogenen Linie, leicht um die Längsachse gedreht
    for (let j = 0; j < PN; j++) {
      const a = Math.min(PN - 1, j + 1) * 4, c = Math.max(0, j - 1) * 4, R = PLATZ + j * 4, O = PLATZ * 2 + j * 4, s = j * SCHRITT; _t.set(D[a] - D[c], D[a + 1] - D[c + 1], D[a + 2] - D[c + 2]).normalize(); _r.set(D[R], D[R + 1], D[R + 2]); _r.addScaledVector(_t, -_r.dot(_t)).normalize(); _o.crossVectors(_t, _r);
      const w = wellen * weich(s / 4) * 0.42 * Math.sin(t * 2.6 - s * 0.5), co = Math.cos(w), si = Math.sin(w); for (let k = 0; k < 3; k++) { const x = _r.getComponent(k), y = _o.getComponent(k); D[R + k] = x * co + y * si; D[O + k] = y * co - x * si; }
    }
    this.tex.needsUpdate = true;
  }
  // Ort neben dem Leib: s Meter hinter dem Kopf (negativ: davor), x zur Seite, y nach oben; v: Flugrichtung dort
  ort(s, x, y, aus, v) { const D = this.daten, j = Math.round(klemm(Math.max(0, s) / SCHRITT, 0, PN - 2)), a = j * 4, R = PLATZ + a, O = PLATZ * 2 + a, vor = Math.min(0, s); v.set(D[a] - D[a + 4], D[a + 1] - D[a + 5], D[a + 2] - D[a + 6]).normalize(); return aus.set(D[a] + D[R] * x + D[O] * y - v.x * vor, D[a + 1] + D[R + 1] * x + D[O + 1] * y - v.y * vor, D[a + 2] + D[R + 2] * x + D[O + 2] * y - v.z * vor); }
  // Kopf am Anfang der Linie. d: Flugrichtung, nick/dreh/roll: Kopfbewegung dazu
  richteKopf(dt, d, { nick = 0, dreh = 0, roll = 0, sofort = false } = {}) {
    this.blick.set(d.x, d.y, d.z).normalize(); _mx.lookAt(V(), this.blick, OBEN); _qz.setFromRotationMatrix(_mx).multiply(_qd.setFromEuler(_eu.set(nick, dreh, roll, 'YXZ'))); this.kopf.quaternion.slerp(_qz, sofort ? 1 : 1 - Math.exp(-9 * dt)); this.kopf.position.set(this.daten[0], this.daten[1], this.daten[2]);
  }
}
