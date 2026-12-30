// Brooklyn: what stages 3 (distorted) and 4 (collapse) of the rift add to the street. Everything is scenery without collision, beside
// the walking lanes or above 3 m, part of the one moving mesh, and not even sent to the graphics card below its stage (brooklynriss.js).
// Stages 1 and 2 are the pieces of brooklynriss.js: small floating things first, then cracks, slabs and the lifted cab.
import * as THREE from 'three';
import { S, F, lcg } from './brooklynform.js';
import { B, BS, eul, scholle } from './brooklynriss.js';
import { BORD, H0, HS, HAEUSER, biege, lage } from './brooklynplan.js';

const GOLD = '#ffe58b', ASPHALT = '#6b7192', STEIN = '#ecd0b4', NACHT = '#4a3a9a', TIEF = '#2b1f66', CYAN = '#5ff0e4';
const haus = (id) => { const h = HAEUSER.find((q) => q.id === id); return { h, m: eul(h.x, 0, h.z, lage(h).a) }; };

// --- stage 3 ------------------------------------------------------------------------------------------------------------
// two bays of one storey slide out of the front like a drawer; gold where they were cut
function lade(b, id, i, s, weit, ph) {
  const { h, m } = haus(id), n = Math.max(1, Math.round(h.w / 3.1)), br = h.w / n, x0 = Math.max(0.1, i * br + 0.12), x1 = Math.min(h.w - 0.1, (i + 2) * br - 0.12), y0 = H0 + s * HS + 0.36, y1 = y0 + HS - 0.12, e = m.elements, w = [e[8] * weit, 0.12, e[10] * weit], c = F(h.farbe);
  b.ab(2, () => {
    b.mit(m, () => b.weg(0, 0, 0, 0, [(x0 + x1) / 2, (y0 + y1) / 2, 0.35], () => { b.quad([x0 + 0.05, y0 + 0.05, 0.05], [x1 - 0.05, y0 + 0.05, 0.05], [x1 - 0.05, y1 - 0.05, 0.05], [x0 + 0.05, y1 - 0.05, 0.05], F('#1f1240'), S.stoff, [0, 0, 1]); for (const [p, q] of [[[x0, y0], [x1, y0]], [[x1, y0], [x1, y1]], [[x1, y1], [x0, y1]], [[x0, y1], [x0, y0]]]) b.stab([...p, 0.07], [...q, 0.07], 0.09, F(GOLD), S.leucht); }));
    b.zug(B.schub, ph, 0, 0, () => w, () => b.mit(m, () => {
      const T = weit + 0.06, v = T - weit * 0.8; b.k(x0, x1, y0, y1, v, T, c, S.ziegel, '', 0.06); b.k(x0 - 0.05, x1 + 0.05, y1 - 0.02, y1 + 0.14, v, T + 0.1, F(STEIN), S.stein, '', 0.04); b.k(x0 - 0.05, x1 + 0.05, y0 - 0.12, y0 + 0.04, v, T + 0.08, F(STEIN, 0.8), S.stein, '', 0.04);
      for (const o of [y0 - 0.14, y1 + 0.15]) b.k(x0, x1, o - 0.012, o + 0.012, v - 0.03, v + 0.03, F(GOLD), S.leucht); for (const o of [x0, x1]) b.k(o - 0.02, o + 0.02, y0, y1, v - 0.03, v + 0.03, F(GOLD), S.leucht);
      for (const k of [i, i + 1]) { const u = (k + 0.5) * br, a = H0 + s * HS + 0.95; b.k(u - 0.72, u + 0.72, a - 0.08, a + 1.98, T, T + 0.06, F(h.sims, 1.4), S.lack, 'h'); b.k(u - 0.58, u + 0.58, a + 0.06, a + 0.9, T + 0.06, T + 0.075, F('#7a4fd0'), S.glas, 'h'); b.k(u - 0.58, u + 0.58, a + 1.02, a + 1.84, T + 0.06, T + 0.075, F('#4f8fa8'), S.glas, 'h'); b.k(u - 0.82, u + 0.82, a - 0.3, a - 0.08, T, T + 0.3, F(STEIN), S.stein, 'h', 0.05); b.k(u - 0.8, u + 0.8, a + 1.98, a + 2.26, T, T + 0.16, F(STEIN), S.stein, 'h'); }
    }));
  });
}
// a piece of a roof edge with cornice hangs over the street
function dachstueck(b, id, u, hoch, vor, dreh, lang, ph) {
  const { h, m } = haus(id), y = H0 + h.n * HS + hoch; b.ab(2, () => b.mit(m, () => b.weg(B.schweben, ph, 0, 0.16, [u, y, vor], () => b.mit(eul(u, y, vor, ...dreh), () => {
    const l = lang / 2; b.k(-l, l, -1.5, 0.3, -0.45, 0, F(h.farbe), S.ziegel, '', 0.07); b.k(-l - 0.05, l + 0.05, 0.12, 0.46, -0.5, 0.5, F(h.sims, 1.1), S.lack, '', 0.06); b.k(-l - 0.1, l + 0.1, 0.46, 0.58, -0.5, 0.62, F(h.sims, 1.5), S.lack, '', 0.04); for (let i = 0; i < 6; i++) { const x = -l + 0.25 + i * (lang - 0.5) / 5; b.k(x - 0.08, x + 0.08, -0.4, 0.12, 0, 0.36, F(h.sims, 1.4), S.lack, 'ho'); }
    for (const e of [-1, 1]) for (let i = 0; i < 4; i++) { const v = -1.4 + i * 0.42, t = 0.18 + (i * 5 % 3) * 0.14; b.k(e > 0 ? l : -l - t, e > 0 ? l + t : -l, v, v + 0.34, -0.43, -0.03, F(h.farbe, 0.9 + i * 0.07), S.ziegel, e > 0 ? 'l' : 'r'); } b.k(-l + 0.05, l - 0.05, -1.56, -1.5, -0.42, -0.04, F(GOLD), S.leucht, 'o');
  }))));
}
function platten(b, d, r) {   // the road goes on in the air: large slabs high over the carriageway, a few low ones along the kerbs
  const eine = (x, y, z, w, l, a, k, q, i) => b.weg(B.schweben, i * 1.7, (i % 2 ? 1 : -1) * 0.035, 0.1, [x, y, z], () => b.mit(eul(x, y, z, a, k, q), () => { const h = 0.2 + w * 0.09; scholle(b, w, l, h, r, ASPHALT, S.beton); if (i % 3 < 2) b.k(-0.08 * w, 0.08 * w, h, h + 0.014, -l * 0.4, l * 0.4, F(i % 3 ? '#f2ead8' : '#f5b731'), S.putz, 'u'); }));
  [[-3.6, 4.6, 53, 2.2, 3.2], [2.2, 6.2, 47, 2.6, 3.6], [-4.4, 7.4, 43, 2, 2.6], [4.6, 5.2, 41, 1.7, 2.4], [-1.4, 8.8, 36, 3, 4.2], [3.4, 7.6, 31, 2.2, 3], [-3.8, 5.6, 27, 2.4, 3.2], [1, 10.5, 24, 3.2, 4.4], [-2.6, 7.2, 14, 2.6, 3.6], [3.6, 5.4, 8, 2, 3], [-4, 6.4, 1, 2.4, 3], [2.4, 8.6, -4, 3, 4], [-2.8, 5, -12, 2, 2.8], [3.4, 6.6, -19, 2.4, 3.4]].forEach(([q, y, z, w, l], i) => eine(biege(q, z), y, z, w, l, r() * 6, (r() - 0.5) * 1.1, (r() - 0.5) * 1.1, i));
  [[-5.5, 0.5, 63.6, 1.2, 1.7], [-5.6, 0.95, 61.6, 1, 1.4], [5.5, 1.8, 63.8, 1.3, 1.8], [5.7, 2.5, 57.4, 1.1, 1.6], [5.4, 0.6, 18.6, 1.3, 1.8], [5.5, 1.2, 16.4, 1.1, 1.5], [-5.6, 0.7, 6.2, 1.1, 1.6], [5.5, 0.8, -8, 1.3, 1.9], [5.6, 1.5, -10.4, 1, 1.5]].forEach(([q, y, z, w, l], i) => { const x = biege(q, z); eine(x, y, z, w, l, r() * 0.6, 0.15 + r() * 0.3, (r() - 0.5) * 0.6, i + 20); d.schatten(x, 0.032, z, w * 0.75); });
}

// --- stage 4 ------------------------------------------------------------------------------------------------------------
// the road torn open along the kerb: a jagged trench with real depth (material BS.tiefe), broken rim, gold edge
function graben(b, d, q, z0, z1, breit, r) {
  const n = Math.round((z0 - z1) / 0.8), R = []; for (let i = 0; i <= n; i++) { const u = i / n, z = z0 + (z1 - z0) * u + (i && i < n ? (r() - 0.5) * 0.35 : 0), k = breit * Math.sqrt(Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, u)))) * (0.75 + r() * 0.5), x = biege(q, z) + (r() - 0.5) * 0.35; R.push([x - k / 2, x + k / 2, z]); }
  const Y = 0.028; b.ab(3, () => { for (let i = 0; i < n; i++) {
    const A = R[i], E = R[i + 1], mx = (A[0] + A[1] + E[0] + E[1]) / 4, mz = (A[2] + E[2]) / 2;
    b.weg(0, 0, 0, 0, [mx, Y, mz], () => {
      const t = [[A[0], A[2], 0, A], [A[1], A[2], 1, A], [E[1], E[2], 1, E], [E[0], E[2], 0, E]].map(([x, z, u, K]) => b._ecke([x, Y, z], [0, 1, 0], [u, (K[1] - K[0]) / 4, 0], BS.tiefe)); b.i.push(t[0], t[1], t[2], t[0], t[2], t[3]);
      for (const s of [0, 1]) { const p = A[s], e = E[s], v = s ? 1 : -1, w = 0.16 + r() * 0.3, w2 = 0.16 + r() * 0.3, hh = 0.05 + r() * 0.13; b.quad([p, Y + hh, A[2]], [e, Y + hh, E[2]], [e + v * w2, 0.012, E[2]], [p + v * w, 0.012, A[2]], F(i % 2 ? '#7c82a4' : '#646a8c'), S.beton, [0, 1, 0]); b.quad([p, Y, A[2]], [e, Y, E[2]], [e, Y + hh, E[2]], [p, Y + hh, A[2]], F('#4a3a5a'), S.beton, [-v, 0, 0]); b.stab([p, Y + hh, A[2]], [e, Y + hh, E[2]], 0.05, F(GOLD), S.leucht, 0.03); }
    });
    if (i % 3 === 1) d.ab(3, () => d.schein(mx, 0.35, mz, breit * 0.7, '#3a1480', 0, i));
  }
    for (let i = 0; i < n * 1.2; i++) { const K = R[1 + (r() * (n - 1) | 0)], s = 0.05 + r() * 0.16, x = K[0] + (K[1] - K[0]) * r(), y = 0.3 + r() * r() * 3.2, z = K[2]; b.weg(B.schweben, r() * 6, r() - 0.5, 0.12, [x, y, z], () => b.mit(eul(x, y, z, r() * 6, r() * 6), () => b.k(-s, s, -s * 0.6, s * 0.6, -s * 0.8, s * 0.8, F(i % 4 ? ASPHALT : '#a344ff', 0.8 + r() * 0.5), i % 4 ? S.beton : S.leucht, ''))); }
  });
}
// a patch of the front shows the same house in another world: night, stepped gold ribs, tall lit windows
function andereWand(b, d, id, x, y, R, Q, r) {
  const { h, m } = haus(id), n = 16, z = 0.4, P = Array.from({ length: n }, (_, i) => { const w = i / n * 6.2832, k = 0.8 + r() * 0.34; return [Math.min(h.w - 0.05, Math.max(0.05, x + Math.cos(w) * R * k)), y + Math.sin(w) * Q * k]; });
  const drin = (u) => { let o = -1e9, t = 1e9; for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; if ((p[0] - u) * (q[0] - u) > 0 || p[0] === q[0]) continue; const v = p[1] + (q[1] - p[1]) * (u - p[0]) / (q[0] - p[0]); o = Math.max(o, v); t = Math.min(t, v); } return [t, o]; };
  b.mit(m, () => b.ab(3, () => {
    for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; b.dreieck([x, y, z], [...p, z], [...q, z], F(TIEF), S.stoff, [0, 0, 1]); b.quad([...p, 0], [...q, 0], [...q, z], [...p, z], F('#7a4fd0'), S.lack, [p[0] + q[0] - 2 * x, p[1] + q[1] - 2 * y, 0]); b.stab([...p, z], [...q, z], 0.11, F(GOLD), S.leucht); }
    for (let i = -6; i <= 6; i++) { const u = x + i * 0.62, a = drin(u - 0.2), c = drin(u + 0.2), t = Math.max(a[0], c[0]) + 0.12, o = Math.min(a[1], c[1]) - 0.12; if (o - t < 0.5) continue; if (i % 2 === 0) { b.k(u - 0.13, u + 0.13, t, o, z, z + 0.2, F(NACHT, 1.3), S.lack, 'hou'); b.k(u - 0.025, u + 0.025, t, o, z + 0.2, z + 0.22, F('#ffc24a'), S.leucht, 'houlr'); }
      else for (let v = Math.ceil(t / 1.5) * 1.5; v + 1.15 < o; v += 1.5) { const c = F((i * 3 + v * 2 | 0) % 5 ? CYAN : '#ffd27a', 0.75); b.quad([u - 0.17, v, z + 0.02], [u + 0.17, v, z + 0.02], [u + 0.17, v + 0.95, z + 0.02], [u - 0.17, v + 0.95, z + 0.02], c, S.leucht, [0, 0, 1]); b.dreieck([u - 0.17, v + 0.95, z + 0.02], [u + 0.17, v + 0.95, z + 0.02], [u, v + 1.2, z + 0.02], c, S.leucht, [0, 0, 1]); } }
  }, [x, y, 0.2]));
  const p = new THREE.Vector3(x, y, 1).applyMatrix4(m); d.ab(3, () => d.schein(p.x, p.y, p.z, R * 1.6, '#2a1a78'));
}
// a tower of the other city hangs head down out of the sky
function turm(b, x, y, z, w, hoch, a, ph) {
  b.ab(3, () => b.weg(B.schweben, ph, 0, 0.35, [x, y + hoch, z], () => b.mit(eul(x, y, z, a, 0.05, 0.07), () => {
    b.stab([0, -4, 0], [0, 0, 0], 0.14, F('#ffc24a'), S.leucht); const T = [[0, 0.1, 0.22], [0.1, 0.26, 0.42], [0.26, 0.5, 0.7], [0.5, 1, 1]];
    for (const [u, v, k] of T) { const q = w * k / 2, y0 = u * hoch, y1 = v * hoch; b.k(-q, q, y0, y1, -q, q, F(NACHT), S.lack, 'o', 0.12); b.k(-q - 0.08, q + 0.08, y0 - 0.06, y0 + 0.16, -q - 0.08, q + 0.08, F('#e8a83a', 1.2), S.lack, 'o');
      const m = Math.max(1, Math.round(q * 1.5)); for (let s = 0; s < 4; s++) b.in(0, 0, 0, s * Math.PI / 2, () => { for (let i = 0; i < m; i++) { const c = (i + 0.5) / m * 2 * q - q, e = q / m * 0.42; for (let o = y0 + 0.7; o < y1 - 1.2; o += 2.1) if ((i * 7 + o * 3 + s | 0) % 4) b.quad([c - e, o, q + 0.02], [c + e, o, q + 0.02], [c + e, o + 1.4, q + 0.02], [c - e, o + 1.4, q + 0.02], F((i + o | 0) % 5 ? CYAN : '#ffd27a', 0.62), S.leucht, [0, 0, 1]); } }); }
  })));
}

export function baueStufen(b, d) {
  const r = lcg(404);
  lade(b, 'bodega', 3, 1, 1.3, 0.3); lade(b, 'buch', 3, 1, 1.5, 1.1); lade(b, 'buch', 2, 3, 1.1, 2.4); lade(b, 'musik', 0, 2, 1.4, 3.2); lade(b, 'eckhaus', 3, 1, 1.4, 4.4);
  dachstueck(b, 'bodega', 8, 1.6, 1.8, [0.2, 0.18, -0.16], 4, 0.4); dachstueck(b, 'buch', 6, 1.2, 2.2, [-0.25, 0.3, 0.2], 4.6, 1.9); dachstueck(b, 'friseur', 9, 2.2, 1.8, [0.3, 0.1, 0.24], 3.8, 3.3); dachstueck(b, 'musik', 5, 1.4, 2.4, [0.2, 0.35, -0.2], 4.4, 5);
  b.ab(2, () => d.ab(2, () => platten(b, d, r)));
  graben(b, d, 4.3, 65.5, 50.2, 2.3, r); graben(b, d, -4.5, 65.8, 57.4, 1.6, r); graben(b, d, 4.7, 20.6, 15.2, 1.7, r); graben(b, d, 4.6, 5, -11, 2, r); graben(b, d, -4.7, -4.6, -20, 1.8, r);
  andereWand(b, d, 'bodega', 5, 9.4, 4.2, 3.6, r); andereWand(b, d, 'buch', 5.5, 12.6, 4, 5.4, r); andereWand(b, d, 'musik', 8.4, 13, 4.4, 6.4, r); andereWand(b, d, 'friseur', 6, 8, 4, 2.8, r); andereWand(b, d, 'eckhaus', 9, 10, 4.4, 5, r);
  turm(b, -5, 20, 22, 6, 34, 0.3, 0.5); turm(b, 6, 26, 4, 5, 30, 0.7, 2.2); turm(b, -13, 30, -24, 8, 40, 0.2, 3.6); turm(b, 24, 24, 26, 6, 32, 0.5, 4.9); turm(b, 4, 15, -34, 5, 30, 0.4, 1.3);
}
