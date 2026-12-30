// Buildings that follow their plot instead of a kind: flat-iron houses in the sharp corners and towers along the diagonals.
// e: { P: polygon, y, n or h, art: 'keil' | 'turm', farbe, sims, glas }. Also the walls and stairs between terraces.
import { S, F } from './brooklynform.js';
import { WAND, GLATT } from './stadtfern.js';
import { scheibe } from './brooklynzimmer.js';
import { seiten, versetzt } from './gelaende.js';

const H0 = 4.3, HS = 3.35, STEIN = '#ecd0b4', TIEF = 9;
const deckel = (f, P, y, c, st) => { for (let i = 1; i + 1 < P.length; i++) f.dreieck([P[0][0], y, P[0][1]], [P[i][0], y, P[i][1]], [P[i + 1][0], y, P[i + 1][1]], c, st, [0, 1, 0]); };
const jeSeite = (f, e, fn) => { for (const s of seiten(e.P)) f.in(s.a[0], e.y, s.a[1], s.w, () => fn(s.l, s)); };
function keil(f, e) {
  const c = F(e.farbe), st = F(STEIN), h = H0 + e.n * HS + 0.6, rahmen = F('#f4e4cc'), si = F(e.sims);
  jeSeite(f, e, (l) => {
    f.k(0, l, -TIEF, 0.02, -0.2, 0.06, F(e.farbe, 0.55), S.stein, 'ulrh'); if (l < 0.7) return; const n = Math.max(1, Math.round(l / 2.5)), w = l / n, b = Math.min(1.3, w * 0.55), O = [];
    for (let i = 0; i < n; i++) { const m = (i + 0.5) * w; O.push([m - Math.min(1, w * 0.4), m + Math.min(1, w * 0.4), 0.6, 3.1]); for (let k = 0; k < e.n; k++) O.push([m - b / 2, m + b / 2, H0 + k * HS + 0.7, H0 + k * HS + 2.6]); }
    f.wand(l, 0, h, O, c, S.ziegel);
    for (const [u, v, y0, y1] of O) { const laden = y0 < 1; f.laibung([u, v, y0, y1], 0.28, F(e.farbe, 0.78), S.ziegel); scheibe(f, [u, y0, -0.28], [v, y0, -0.28], [v, y1, -0.28], [u, y1, -0.28], v - u); f.k(u, v, (y0 + y1) / 2 - 0.04, (y0 + y1) / 2 + 0.04, -0.28, -0.18, laden ? si : rahmen, S.lack, 'hlr'); f.k(u - 0.12, v + 0.12, y0 - 0.18, y0, -0.02, 0.2, st, S.stein, 'h', 0.03);
      if (!laden) { f.dreieck([u - 0.1, y1 + 0.05, 0.05], [v + 0.1, y1 + 0.05, 0.05], [(u + v) / 2, y1 + 0.5, 0.05], st, S.stein, [0, 0, 1]); f.k(u - 0.12, v + 0.12, y1, y1 + 0.14, -0.02, 0.14, st, S.stein, 'h'); } }
    f.k(-0.04, l + 0.04, 3.45, 4.0, 0, 0.16, si, S.lack, 'h', 0.03); f.k(-0.06, l + 0.06, 4.0, 4.2, 0, 0.28, st, S.stein, 'h', 0.04); f.k(-0.03, l + 0.03, h - 0.5 - HS, h - 0.32 - HS, 0, 0.14, st, S.stein, 'h', 0.03);
    f.k(-0.1, l + 0.1, h - 0.9, h - 0.6, 0, 0.35, si, S.lack, 'h', 0.04); f.k(-0.2, l + 0.2, h - 0.25, h + 0.1, -0.1, 0.75, F(e.sims, 1.3), S.lack, '', 0.06); for (let i = 0; i <= n * 2; i++) f.k(i * (l - 0.3) / (n * 2), i * (l - 0.3) / (n * 2) + 0.24, h - 0.62, h - 0.25, 0, 0.55, si, S.lack, 'hu');
    f.k(0, l, h, h + 0.75, -0.3, 0, c, S.ziegel, 'u'); f.k(-0.02, l + 0.02, h + 0.75, h + 0.9, -0.36, 0.06, st, S.stein, 'u');
  });
  deckel(f, e.P, e.y + h, F('#6d6874'), S.dach);
}
function turm(f, e, fern) {
  const c = F(e.farbe), hell = F(e.farbe, 1.2), gold = F('#e8b85a'), G = e.glas, st = fern ? GLATT : G ? S.lack : S.stein, stufen = e.h > 55 ? [[0, e.h * 0.62, 0], [e.h * 0.62, e.h * 0.86, 2.6], [e.h * 0.86, e.h, 5.2]] : [[0, e.h, 0]];
  for (const [y0, y1, ein] of stufen) { const P = ein ? versetzt(e.P, () => -ein) : e.P; if (seiten(P).some((s) => s.l < 2.5)) continue; const Q = { P, y: e.y };
    jeSeite(f, Q, (l) => {
      if (fern) { f.quad([0, y0, 0], [l, y0, 0], [l, y1, 0], [0, y1, 0], G ? F('#6f93b8') : c, G ? GLATT : WAND, [0, 0, 1]); if (G) for (let y = y0 + 4; y < y1; y += 7.2) f.k(0, l, y, y + 0.8, 0, 0.05, F('#a9c4dc'), GLATT, 'hlr'); return; }
      const sockel = y0 ? 0 : 5.4, m = Math.max(1, Math.round(l / (G ? 2.4 : 3.2)));
      if (!y0) { f.k(0, l, 0, 0.5, -0.5, 0.12, F('#4a4660'), S.stein, 'ulr', 0.04); f.quad([0, 0.5, -0.5], [l, 0.5, -0.5], [l, 4.7, -0.5], [0, 4.7, -0.5], F('#2f3a58'), S.glas, [0, 0, 1]); const n = Math.max(1, Math.round(l / 5)); for (let i = 0; i < n; i++) scheibe(f, [i * l / n + 0.5, 0.6, -0.46], [(i + 1) * l / n - 0.5, 0.6, -0.46], [(i + 1) * l / n - 0.5, 4.4, -0.46], [i * l / n + 0.5, 4.4, -0.46], l / n - 1); for (let i = 0; i <= n; i++) f.k(Math.max(0, i * l / n - 0.4), Math.min(l, i * l / n + 0.4), 0, 5.4, -0.5, 0.15, hell, S.stein, 'uo', 0.06); f.k(0, l, 4.7, 5.4, -0.5, 0.4, G ? F('#2f4f78') : hell, S.stein, 'h', 0.06); f.k(0, l, 4.62, 4.7, -0.1, 0.36, F('#ffe2b0'), S.leucht, 'h'); }
      f.quad([0, y0 + sockel, -0.35], [l, y0 + sockel, -0.35], [l, y1, -0.35], [0, y1, -0.35], F(G ? '#2f4a66' : '#33344e'), S.glas, [0, 0, 1]);
      for (let i = 0; i <= m; i++) { const u = i * l / m, t = G ? 0.08 : 0.4; f.k(Math.max(0, u - t), Math.min(l, u + t), y0 + sockel, y1, -0.35, G ? 0.06 : 0.14, G ? (i % 4 ? hell : gold) : i % 2 ? c : hell, st, 'huo'); }
      for (let y = y0 + sockel; y < y1 - 0.1; y += 3.6) f.k(0, l, y, y + (G ? 0.5 : 1.1), -0.35, 0, G ? hell : c, st, 'hlr');
      f.k(-0.1, l + 0.1, y1, y1 + 0.9, -0.4, 0.35, G ? gold : hell, S.stein, '', 0.08);
    });
    deckel(f, P, e.y + y1 + (fern ? 0 : 0.05), F('#6d6874'), fern ? GLATT : S.dach); }
}
export const eigenNah = (f, e) => (e.art === 'turm' ? turm(f, e, false) : keil(f, e));
export function eigenFern(f, e) {
  if (e.art === 'turm') { turm(f, e, true); return; } const h = H0 + e.n * HS + 0.6, c = F(e.farbe);
  jeSeite(f, e, (l) => { f.quad([0, -TIEF, 0], [l, -TIEF, 0], [l, 0, 0], [0, 0, 0], F(e.farbe, 0.55), GLATT, [0, 0, 1]); f.quad([0, 0, 0], [l, 0, 0], [l, h, 0], [0, h, 0], c, WAND, [0, 0, 1]); f.k(-0.1, l + 0.1, h - 0.5, h + 0.5, -0.2, 0.5, F(e.sims, 1.4), GLATT, 'h'); f.k(0, l, 3.4, 4.1, 0, 0.2, F(STEIN), GLATT, 'h'); }); deckel(f, e.P, e.y + h, F('#8d7484'), GLATT);
}

// retaining walls of rough stone with a coping, iron railing where it is high; stairs at the gates
export function mauernNah(f, M, T) {
  for (const m of M) {
    const l = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]), w = Math.atan2(-(m.b[1] - m.a[1]), m.b[0] - m.a[0]), oa = Math.max(m.ya, m.hof), ob = Math.max(m.yb, m.hof), ua = Math.min(m.ya, m.hof) - 0.3, ub = Math.min(m.yb, m.hof) - 0.3;
    f.in(m.a[0], 0, m.a[1], w, () => {
      for (const [z, n] of [[0, 1], [-0.32, -1]]) f.quad([0, ua, z], [l, ub, z], [l, ob, z], [0, oa, z], F('#a88f86'), S.ziegel, [0, 0, n]);
      f.quad([0, oa + 0.14, 0.07], [l, ob + 0.14, 0.07], [l, ob + 0.14, -0.4], [0, oa + 0.14, -0.4], F(STEIN), S.stein, [0, 1, 0]); for (const [z, n] of [[0.07, 1], [-0.4, -1]]) f.quad([0, oa - 0.05, z], [l, ob - 0.05, z], [l, ob + 0.14, z], [0, oa + 0.14, z], F(STEIN), S.stein, [0, 0, n]);
      if (!m.gel) return; const c = F('#1f4a4c'); for (const y of [1.05, 0.25]) f.stab([0, oa + y, -0.16], [l, ob + y, -0.16], 0.05, c, S.lack); for (let i = 0; i < l / 0.24; i++) { const u = i * 0.24, y = oa + (ob - oa) * u / l; f.k(u - 0.014, u + 0.014, y + 0.14, y + 1.05, -0.175, -0.145, c, S.lack, 'uo'); } f.k(-0.05, 0.05, oa + 0.1, oa + 1.2, -0.21, -0.11, c, S.lack, 'u');
    });
  }
  for (const t of T) f.in(t.x, 0, t.z, t.w, () => {
    for (let k = 0; k < t.st - 1; k++) { const a = t.unten * k * t.tief, b = t.unten * (k + 1) * t.tief, y = t.oben - (k + 1) * t.ho; f.k(-1.6, 1.6, t.oben - t.st * t.ho - 0.2, y, Math.min(a, b), Math.max(a, b), F(STEIN, 0.88 + (k % 2) * 0.08), S.stein, 'u', 0.02); }
    for (const s of [-1.7, 1.7]) { const e = t.unten * t.st * t.tief, u = t.oben - t.st * t.ho; f.stab([s, t.oben + 1, 0], [s, u + 1, e], 0.06, F('#1f4a4c'), S.lack); for (let k = 0; k <= 4; k++) f.k(s - 0.03, s + 0.03, u - 0.1 + (t.oben - u) * (1 - k / 4), u + 1 + (t.oben - u) * (1 - k / 4), e * k / 4 - 0.03, e * k / 4 + 0.03, F('#1f4a4c'), S.lack, 'uo'); }
  });
}
export function mauernFern(f, M) { for (const m of M) for (const z of [0, -0.3]) f.quad([m.a[0] + m.nx * z, Math.min(m.ya, m.hof) - 0.3, m.a[1] + m.nz * z], [m.b[0] + m.nx * z, Math.min(m.yb, m.hof) - 0.3, m.b[1] + m.nz * z], [m.b[0] + m.nx * z, Math.max(m.yb, m.hof) + 0.1, m.b[1] + m.nz * z], [m.a[0] + m.nx * z, Math.max(m.ya, m.hof) + 0.1, m.a[1] + m.nz * z], F('#a88f9a'), GLATT, z ? [-m.nx, 0, -m.nz] : [m.nx, 0, m.nz]); }
