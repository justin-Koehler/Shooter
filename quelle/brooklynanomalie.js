// Brooklyn: small wrong things near the rift (each readable in two seconds) and the wind that keeps the street moving.
// Moving parts go into the one moving mesh (bewegt, brooklynriss.js); the four stages of the rift are in brooklynstufen.js.
import * as THREE from 'three';
import { S, F, Form, lcg } from './brooklynform.js';
import { B, BS, EISEN, eul } from './brooklynriss.js';
import { ANOMALIEN, BORD, H0, HS, HAEUSER, AUTOS_B, SEDAN, KABEL_B, LAEDEN_H, LADEN_H, anLinie, biege, lage, mitte } from './brooklynplan.js';
import { TANKS } from './brooklynhaus.js';
import { limousine } from './brooklynplatz.js';
import { baueStufen } from './brooklynstufen.js';

// pictures of this module on the shared sheet: [x, y, w, h, draw(x, w, h)]; this module owns x 1600..2047, y 2048..3071
export const BILDER_ANOMALIE = {};

export const haus = (id) => { const h = HAEUSER.find((q) => q.id === id); return { h, a: lage(h).a, m: eul(h.x, 0, h.z, lage(h).a) }; };
const GOLD = '#ffe58b', WEISS = '#f4ecdc', PAPIER = '#f1e8d6';

// the floating cab stands on its wheels until the street breaks (stage 2); brooklyngeschichte.js built it lifted and tilted
const _a = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();
export function taxiSteht(m, v) {
  const k = 1 - Math.min(1, Math.max(0, (v - 0.6) / 0.3)), { x, y, z, a } = ANOMALIEN[0]; m.rotation.set(0, m.rotation.y, 0); m.position.set(x, m.position.y, z); if (k === 0) return;
  _a.copy(eul(0, 1.15, 0, a, 0.2, 0.16)).invert().premultiply(eul(0, 0, 0, a)).decompose(_p, _q, _s); m.quaternion.slerp(_q, k); m.position.lerp(_s.set(x, y, z).add(_p), k);
}

// --- a car cut exactly in the middle; the rear half stands a little beside and above the front half
function schnittauto(zelle) {
  const [, x, z, a] = AUTOS_B.find(([t, q]) => t === 'limo' && q < 0), g = new Form(); limousine(g, SEDAN.limo);
  const ecke = (i) => ({ p: g.p.slice(i * 3, i * 3 + 3), n: g.n.slice(i * 3, i * 3 + 3), c: g.c.slice(i * 3, i * 3 + 3), s: g.s[i] }), misch = (a, b, u) => { const m = (k) => a[k].map((q, i) => q + (b[k][i] - q) * u); return { p: m('p'), n: m('n'), c: m('c'), s: a.s }; };
  zelle(x, z).in(x, 0, z, a, (f) => { for (const s of [1, -1]) f.mit(eul(s * 0.13, s > 0 ? 0 : 0.36, s * 0.34), () => {
    const naht = []; for (let i = 0; i < g.i.length; i += 3) {
      const T = [0, 1, 2].map((k) => ecke(g.i[i + k])), V = [], K = []; for (let k = 0; k < 3; k++) { const A = T[k], E = T[(k + 1) % 3], da = A.p[0] * s, de = E.p[0] * s; if (da >= 0) V.push(A); if ((da >= 0) !== (de >= 0)) { const M = misch(A, E, da / (da - de)); V.push(M); K.push(M.p); } }
      if (V.length < 3) continue; const n = V.map((v) => f._ecke(v.p, v.n, v.c, v.s)); for (let k = 1; k + 1 < n.length; k++) f.i.push(n[0], n[k], n[k + 1]); if (K.length === 2) naht.push(K);
    }
    for (const [p, q] of naht) { if (Math.hypot(p[1] - q[1], p[2] - q[2]) < 0.004) continue; f.dreieck([0, 0.7, 0], p, q, F('#3a1a78'), S.stoff, [-s, 0, 0]); f.stab(p, q, 0.045, F(GOLD), S.leucht, 0.03); }
    f.k(s > 0 ? -0.012 : 0.002, s > 0 ? -0.002 : 0.012, 0.5, 0.82, -0.7, 0.7, F('#8a4fe0'), S.leucht);   // what shines out of the cut
  }); });
}

// --- water that runs up the side wall of the record shop and gathers under the cornice
function wasserwand(b) {
  const { h, m } = haus('musik'), r = lcg(8); b.mit(m.clone().multiply(eul(0, 0, 0, -Math.PI / 2)), () => b.weg(0, 0, 0, 0, [-1.65, BORD, 0], () => {   // plane z = 0: the wall that looks south; x runs along it from the back to the front
    const X = -1.75, st = (x0, x1, y0, y1, u0, u1, z) => b.quad([x0, y0, z], [x1, y0, z], [u1, y1, z], [u0, y1, z], F('#ffffff'), BS.wasser, [0, 0, 1]);
    for (const [dx, w, y1] of [[-0.62, 0.2, 3.1], [-0.28, 0.34, 3.75], [0.12, 0.42, 4.1], [0.5, 0.24, 3.5], [0.8, 0.13, 2.6]]) { let v = [X + dx - w * 0.9, X + dx + w * 0.9]; for (let i = 0; i < 7; i++) { const u = (i + 1) / 7, k = w * (0.5 + 0.18 * Math.sin(i * 2.1 + dx * 9)) * (i === 6 ? 0.45 : 1), o = X + dx + 0.07 * Math.sin(i * 1.7 + dx * 5), q = [o - k, o + k]; st(v[0], v[1], BORD + (y1 - BORD) * i / 7, BORD + (y1 - BORD) * u, q[0], q[1], 0.03 + w * 0.04); v = q; } b.kugel(X + dx + 0.05, y1 + 0.02, 0.09, w * 0.42, 10, F('#a9e6fb'), S.lack, 1.1); }
    const n = 14, P = Array.from({ length: n }, (_, i) => { const e = i / n * 6.2832, k = 0.85 + r() * 0.3; return [X + 0.1 + Math.cos(e) * 1.25 * k, BORD + 0.025, 0.5 + Math.sin(e) * 0.55 * k]; }); for (let i = 0; i < n; i++) b.dreieck([X + 0.1, BORD + 0.025, 0.5], P[i], P[(i + 1) % n], F('#2f86c8'), S.lack, [0, 1, 0]);
    for (let i = 0; i < 26; i++) { const u = X - 0.75 + r() * 1.7, s = 0.03 + r() * 0.045; b.weg(B.steigen, r(), 0.16 + r() * 0.12, 3.4 + r() * 0.9, [u, BORD + 0.1, 0.12 + r() * 0.35], () => { const c = F(i % 3 ? '#9fe4ff' : '#eafcff'); b.zyl(u, 0.3, BORD + 0.1 - s, BORD + 0.1 + s * 0.4, 0.004, s, 5, c, S.leucht, ''); b.zyl(u, 0.3, BORD + 0.1 + s * 0.4, BORD + 0.1 + s * 1.3, s, 0.004, 5, c, S.leucht, ''); }); }
  }));
}

// --- one window where it is a winter night
function nachtfenster(b, d, id, i, saat) {
  const { h, m } = haus(id), n = Math.round(h.w / 3.1), u = (i + 0.5) * h.w / n, x0 = u - 0.625, x1 = u + 0.625, y0 = H0 + 0.95, y1 = y0 + 1.9, r = lcg(saat), SCHNEE = F('#eef6ff');
  b.mit(m, () => {
    const z = -0.2, e = [[x0 + 0.12, y0 + 0.12, 0, 0], [x1 - 0.12, y0 + 0.12, 1, 0], [x1 - 0.12, y1 - 0.12, 1, 1], [x0 + 0.12, y1 - 0.12, 0, 1]].map(([x, y, a, c]) => b._ecke([x, y, z], [0, 0, 1], [a, c, 0], BS.nacht)); b.i.push(e[0], e[1], e[2], e[0], e[2], e[3]);
    for (const [a, c, o, q] of [[x0, x0 + 0.13, y0, y1], [x1 - 0.13, x1, y0, y1], [x0, x1, y1 - 0.13, y1], [x0, x1, y0, y0 + 0.13], [u - 0.03, u + 0.03, y0, y1], [x0, x1, y0 + 0.97, y0 + 1.03]]) b.k(a, c, o, q, z, z + 0.05, F('#cfe2ff'), S.lack, 'h', 0.01);
    b.k(x0 - 0.17, x1 + 0.17, y0 - 0.02, y0 + 0.13, -0.08, 0.36, SCHNEE, S.stoff, '', 0.06); for (let k = 0; k < 4; k++) b.kugel(x0 + 0.1 + k * 0.35, y0 + 0.13, 0.12, 0.13 + r() * 0.06, 7, SCHNEE, S.stoff, 0.55);
    for (let k = 0; k < 8; k++) { const x = x0 - 0.08 + k * 0.2, l = 0.14 + r() * 0.26; for (const s of [-1, 1]) b.dreieck([x - 0.045, y0 - 0.02, 0.34], [x + 0.045, y0 - 0.02, 0.34], [x, y0 - 0.02 - l, 0.34 + s * 0.02], F('#a9d8ff'), S.lack, [s, 0, 1]); }
    for (let k = 0; k < 10; k++) { const x = x0 + r() * 1.25; b.weg(B.tropfen, r(), 0.16 + r() * 0.08, 1.6, [x, y0 + 0.4, 0.3 + r() * 0.35], () => b.k(x - 0.022, x + 0.022, y0 + 0.38, y0 + 0.42, 0.4, 0.44, SCHNEE, S.leucht)); }
  });
  const p = new THREE.Vector3(u, y0 + 0.9, 0.3).applyMatrix4(m); d.schein(p.x, p.y, p.z, 1.7, '#1c3f8a');
}

// --- a cup tipped over in the air; its coffee hangs still, not one drop falls
function kaffeebecher(b, x, y, z) {
  b.weg(0, 0, 0, 0, [x, y, z], () => b.mit(eul(x, y, z, 0.35).scale(new THREE.Vector3(2.2, 2.2, 2.2)), () => {
    b.mit(eul(0, 0, 0, 0, 0, 1.95), () => { b.zyl(0, 0, -0.13, 0.14, 0.062, 0.088, 16, F('#fbf3e2'), S.stoff, 'u'); b.zyl(0, 0, -0.06, 0.07, 0.074, 0.086, 16, F('#c9774a'), S.stoff, ''); b.zyl(0, 0, 0.132, 0.137, 0.08, 0.08, 16, F('#3c1c10'), S.lack); });
    const K = F('#a8622e'), G = []; for (let i = 0; i <= 14; i++) { const u = i / 14, q = [-0.1 - u * 0.4, -0.04 + 0.2 * Math.sin(u * 2.7) - 0.14 * u, 0.04 * Math.sin(u * 5)], w = (0.078 * (1 - u) + 0.02 + 0.016 * Math.sin(u * 13)) * (i === 14 ? 0.1 : 1), t = u * 2.4 - 1.2; G.push(Array.from({ length: 11 }, (_, k) => { const e = k / 10 * 6.2832; return [q[0] + Math.sin(e) * w * Math.sin(-t), q[1] + Math.sin(e) * w * Math.cos(t), q[2] + Math.cos(e) * w]; })); } b.haut(G, (i, k) => (k > 1 && k < 4 ? F('#e0a060') : K), S.stoff, 1, true);
    for (const [dx, dy, dz, s] of [[-0.55, -0.02, 0.03, 0.034], [-0.6, -0.14, -0.05, 0.022], [-0.5, -0.2, 0.06, 0.028], [-0.36, 0.2, 0.05, 0.022], [-0.2, 0.22, -0.05, 0.028], [-0.64, 0.07, 0.02, 0.018], [-0.4, -0.27, 0, 0.02]]) b.kugel(dx, dy, dz, s, 8, K, S.stoff);
  }));
}

// --- the shadow of a sign walks round its foot, the sign does not
function schildschatten(b, d, x, z) {
  b.weg(0, 0, 0, 0, [x, 0, z], () => { b.k(x - 0.16, x + 0.16, 1.13, 1.22, z - 0.14, z + 0.14, F(EISEN), S.metall, 'u', 0.02); b.stab([x, 1.2, z], [x, 2.7, z], 0.07, F('#b9bfc2'), S.metall);
    b.mit(eul(x, 2.62, z, 0, 0, Math.PI / 4), () => { b.k(-0.36, 0.36, -0.36, 0.36, 0.035, 0.065, F('#2b2350'), S.lack, '', 0.012); b.k(-0.32, 0.32, -0.32, 0.32, 0.065, 0.072, F('#ffc93a', 1.1), S.lack, 'h'); b.k(-0.36, 0.36, -0.36, 0.36, -0.02, 0.035, F('#8b8fae'), S.lack, '', 0.01); });
    const o = (px, py) => [x + px, 2.62 + py, z + 0.076], K = F('#2b2350'); b.quad(o(-0.045, -0.26), o(0.045, -0.26), o(0.045, 0.08), o(-0.045, 0.08), K, S.lack, [0, 0, 1]); b.dreieck(o(-0.17, 0.06), o(0.17, 0.06), o(0, 0.29), K, S.lack, [0, 0, 1]); });
  d.ab(4, () => d.zeiger(x, 0.034, z + 0.42, 2.7));
}

// --- a newspaper caught in a loop of time: every five seconds the same short flight, three echoes behind it
function zeitungsschleife(b, x, z) {
  [[0, 1, PAPIER], [-0.035, 0.86, '#c9a8ff'], [-0.07, 0.7, '#9a62ff'], [-0.105, 0.52, '#6a34d8']].forEach(([ph, g, farbe], n) => b.weg(B.schleife, 0.2 + ph, 0.2, 3, [x, 0.35, z], () => b.in(x, 0.35, z, 0.5, () => {
    const w = 0.5 * g, l = 0.68 * g, c = F(farbe); for (const s of [1, -1]) for (const e of [-1, 1]) for (const [u, v] of n ? [[0, 1]] : [[0, 0.5], [0.5, 1]]) b.quad([e * w * u, 0, -l], [e * w * v, 0, -l], [e * w * v, 0, l], [e * w * u, 0, l], c, n ? S.leucht : S.stoff, [0, s, 0]);
    if (!n) for (const s of [0.012, -0.012]) for (const e of [-1, 1]) for (const [v0, v1, k] of [[-0.88, -0.66, '#2b2350'], [-0.52, -0.42, '#6a6488'], [-0.32, -0.22, '#6a6488'], [-0.08, 0.46, e > 0 ? '#c9583f' : '#4f7fa8'], [0.6, 0.7, '#6a6488']]) b.quad([e * 0.06, s, v0 * l], [e * w * 0.88, s, v0 * l], [e * w * 0.88, s, v1 * l], [e * 0.06, s, v1 * l], F(k), S.stoff, [0, s, 0]);
  })));
}

// --- wind and small machines -------------------------------------------------------------------------------------------
// a line from A to E that sags and swings, still at both ends; n bulbs hang on it, each seventh has a loose contact
function leine(b, A, E, sag, n, dick, farben, ph, weit) {
  const L = E.map((q, i) => q - A[i]), l2 = L[0] ** 2 + L[2] ** 2, l = Math.sqrt(l2), q = [-L[2] / l, L[0] / l], ort = (u, d = 0) => [A[0] + L[0] * u, A[1] + L[1] * u - Math.sin(u * Math.PI) * sag - d, A[2] + L[2] * u], wie = (x, y, z) => { const s = weit * Math.sin(Math.PI * Math.min(1, Math.max(0, ((x - A[0]) * L[0] + (z - A[2]) * L[2]) / l2))); return [q[0] * s, s * 0.18, q[1] * s]; };
  b.zug(B.seil, ph, 1.05, 0, wie, () => { const N = 14; farben.forEach((c, k) => { for (let i = 0; i < N; i++) { const o = (j) => (k ? 0.09 * Math.sin(j * 1.9) : 0); b.stab(ort(i / N, o(i)), ort((i + 1) / N, o(i + 1)), dick, F(c), S.stoff); } }); });
  for (let i = 1; i <= n; i++) b.zug(B.seil, ph, 1.05, i % 7 === 3 ? 0.3 + i * 0.37 : 0, wie, () => { const [x, y, z] = ort(n === 1 ? 0.5 : i / (n + 1)), g = n === 1 ? 1.5 : 1; if (n === 1) b.k(x - 0.1, x + 0.1, y - 0.5, y - 0.05, z - 0.1, z + 0.1, F(EISEN), S.lack); const o = y - (n === 1 ? 0.45 : 0.02); b.zyl(x, z, o - 0.09 * g, o, 0.09 * g, 0.045 * g, 6, F('#ffd890'), S.leucht, ''); b.zyl(x, z, o - 0.19 * g, o - 0.09 * g, 0.03 * g, 0.09 * g, 6, F('#ffd890'), S.leucht, ''); });
}
function ventilator(f, b, m, x, y, z, a, R, tempo) {   // condenser on a wall (local plane z = 0): box, dark round mouth, turning blades behind a cross
  f.mit(m, () => { const q = R + 0.12; f.k(x - q - 0.12, x + q + 0.12, y - q, y + q, z, z + 0.4, F('#d9d6c8'), S.lack, 'h', 0.05); f.mit(eul(x, y, z + 0.4, 0, Math.PI / 2), () => { f.zyl(0, 0, 0, 0.012, R + 0.05, R + 0.05, 18, F('#8f97a8'), S.metall); f.zyl(0, 0, 0.012, 0.016, R, R, 18, F('#1c1a30'), S.stoff); }); for (const s of [-1, 1]) f.stab([x + s * q * 0.7, y - q - 0.3, z], [x + s * q * 0.7, y - q, z + 0.34], 0.05, F(EISEN), S.metall); });
  b.mit(m, () => b.weg(B.rotor, x, tempo, a, [x, y, z], () => { for (let i = 0; i < 4; i++) { const e = i * 1.5708, p = (w, r, o) => [x + Math.cos(w) * r, y + Math.sin(w) * r, z + 0.44 + o]; b.quad(p(e, 0.06, 0), p(e + 0.1, R * 0.94, 0.02), p(e + 0.85, R * 0.94, -0.015), p(e + 1.1, 0.07, 0), F(i ? '#7fb8c4' : '#ffb52a'), S.lack, [0, 0, 1]); } b.k(x - 0.06, x + 0.06, y - 0.06, y + 0.06, z + 0.43, z + 0.47, F(EISEN), S.metall, 'h'); }));
}
function wind(zelle, b) {
  const r = lcg(50);
  // lamp strings and the emergency cables over the road
  [[[-11, 5.2, 47], [6, 6, 44]], [[-11, 5, 28], [6, 5.9, 31]], [[-11, 5.2, 14], [6, 5.9, 11]], [[-11, 5.6, -4], [6, 6, -7]]].forEach((q, i) => leine(b, ...q.map(([x, y, z]) => [x + mitte(z), y, z]), 0.9, 15, 0.035, [EISEN], i * 1.7, 0.2));
  KABEL_B.forEach(([p, q], i) => leine(b, p, q, 1.3, 1, 0.05, [EISEN, '#d9641e'], 0.8 + i * 2.1, 0.28));
  // fans: on walls that face the walker, on the kiosks and on every flat roof
  { const { a, m } = haus('buch'); const w = m.clone().multiply(eul(0, 0, 0, -Math.PI / 2)); for (const [x, y, R, t] of [[-3, 2.7, 0.42, 4], [-4.7, 3.1, 0.34, -5.5]]) ventilator(zelle(-13, 44.5), b, w, x, y, 0, a - Math.PI / 2, R, t); }
  for (const L of LAEDEN_H) { const o = anLinie(L.z), f = zelle(o.x, o.z), m = eul(o.x, BORD + LADEN_H.h, o.z, o.a); f.mit(m, () => { f.k(1.6, 2.9, 0, 0.55, 0.5, 1.8, F('#a9aeb0'), S.metall, 'u', 0.05); f.zyl(2.25, 1.15, 0.55, 0.6, 0.5, 0.5, 16, F('#1c1a30'), S.stoff); }); b.mit(m, () => dachrotor(b, 2.25, 0.63, 1.15)); }
  for (const h of HAEUSER) if (!h.kulisse && !h.terrasse) b.mit(eul(h.x, 0, h.z, lage(h).a), () => dachrotor(b, h.w * 0.72, H0 + h.n * HS + 0.6 + 1.14, -h.d * 0.62));
  // water towers drip now and then
  for (const [x, y, z] of TANKS) if (Math.abs(z) < 60 && x > -40) for (let i = 0; i < 2; i++) { const w = r() * 6.28, px = x + Math.cos(w) * 1.5, pz = z + Math.sin(w) * 1.5; b.weg(B.tropfen, r(), 0.17 + r() * 0.1, 3, [px, y + 3.05, pz], () => { b.zyl(px, pz, y + 2.97, y + 3.05, 0.07, 0.05, 5, F('#bfeaff'), S.leucht, 'u'); b.zyl(px, pz, y + 3.05, y + 3.22, 0.05, 0.005, 5, F('#bfeaff'), S.leucht, ''); }); }
  // litter along the kerbs
  [[-5.4, 63.5, 0], [-5.5, 50, 1], [5.3, 48.6, 2], [5.4, 40.5, 1], [-5.3, 25.4, 0], [5.4, 8, 2], [-5.4, 7.2, 1], [5.2, -21, 0]].forEach(([q, z, art], i) => { const x = biege(q, z), y = 0.1; b.weg(B.treiben, i * 0.31, 0.055 + (i % 3) * 0.012, 1.6 + (i % 2), [x, y, z], () => {
    if (art === 0) b.kugel(x, y, z, 0.11, 5, F(WEISS), S.stoff, 0.85); else if (art === 1) b.mit(eul(x, y, z, 0.4, 0, Math.PI / 2 - 0.1), () => { b.zyl(0, 0, -0.13, 0.13, 0.06, 0.088, 9, F(i % 4 > 1 ? '#19c7c9' : '#fbf3e2'), S.stoff, 'u'); b.zyl(0, 0, -0.05, 0.06, 0.074, 0.086, 9, F(i % 4 > 1 ? '#ff3d8f' : '#c9774a'), S.stoff, ''); }); else { b.k(x - 0.16, x + 0.16, y - 0.05, y + 0.05, z - 0.13, z + 0.13, F('#d98a3a'), S.stoff, '', 0.02); b.k(x - 0.15, x + 0.15, y + 0.05, y + 0.06, z - 0.03, z + 0.03, F('#d9432c'), S.stoff); } }); });
}
function dachrotor(b, x, y, z) { b.weg(B.rotor, x, 3.4, 9, [x, y, z], () => { for (let i = 0; i < 4; i++) { const e = i * 1.5708, p = (w, r) => [x + Math.cos(w) * r, y, z + Math.sin(w) * r]; b.quad(p(e, 0.05), p(e + 0.1, 0.46), p(e + 0.8, 0.46), p(e + 1.1, 0.06), F('#8fc0cc'), S.lack, [0, 1, 0]); } }); }

export function baueAnomalie({ zelle, bewegt: b, dunst: d }) {
  schnittauto(zelle); schildschatten(b, d, biege(-3.4, 22), 22); wind(zelle, b);
  // none of these in the prologue, when the world is still whole
  const nacht = (id, i, saat) => { const { h, m } = haus(id); b.ab(4, () => d.ab(4, () => nachtfenster(b, d, id, i, saat)), new THREE.Vector3((i + 0.5) * h.w / Math.round(h.w / 3.1), H0 + 1.9, -0.2).applyMatrix4(m).toArray()); };
  nacht('bodega', 3, 4); nacht('buch', 0, 9); b.ab(4, () => { kaffeebecher(b, biege(3.2, 22), 1.72, 22); zeitungsschleife(b, -5, 60.4); wasserwand(b); });
  baueStufen(b, d);
}
