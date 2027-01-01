// A Brooklyn brick house: deep windows with stone sills and lintels, shop front with awning, fire escape, heavy cornice,
// water tank. Local space: front in the plane z = 0 looking to +z, x along the front, y up, the house reaches back to -d.
import { S, F, lcg } from './brooklynform.js';
import { dachleben } from './brooklynplakate.js';
import { scheibe, WARE as WARE_L } from './brooklynzimmer.js';
import { H0, HS, BODEGA, cafe } from './brooklynplan.js';
import { DACH } from './brooklynoben.js';
import { fensterEigen } from './bruchplan.js';
import { wahl } from './farben.js';
import { ZUSTAND, ZU, TIEFE, oeffnungen, nische } from './brooklynauslage.js';

const STEIN = '#ecd0b4', EISEN = '#23262b';
const RAHMEN = ['#1f3f5a', '#f4e4cc', '#14606a', '#7a2f3a'], WARE = ['#e0452f', '#f2b134', '#3f9d58', '#2f7fc0', '#f3e6c8', '#e07a2c', '#8f3fa0', '#d8d23c'];
export const LADEN = {   // awning colours (null: none), paint of the shop front, sign (schilder.js name)
  bodega: { markise: ['#b81f26', '#d9ceb4'], lack: '#4a2a20', schild: 'bodega' }, buch: { markise: ['#f0b52c', '#c4322c'], lack: '#2b2350', schild: 'buch' }, cafe: { markise: ['#e09a2c', '#f6ecd8'], lack: '#5a3420', schild: 'cafe' },
  musik: { markise: ['#2f5f9a', '#e9e4d8'], lack: '#22314f', schild: 'musik' }, friseur: { markise: null, lack: '#7a2520', schild: 'friseur' }, pizza: { markise: ['#2f8a4a', '#f4ead6'], lack: '#7a2a20', schild: 'pizza' },
  fisch: { markise: ['#2a5f8a', '#efe8d6'], lack: '#1f4560', schild: 'fisch' }, rad: { markise: ['#c96a24', '#f2e6cc'], lack: '#8a4a1c', schild: 'rad' },
  wascherei: { markise: ['#2f8f9a', '#eef0e4'], lack: '#1f4a55', schild: 'wascherei' }, lager: { markise: null, lack: '#3f4a44', schild: 'lager' },
  apotheke: { markise: null, lack: '#14574a', schild: 'apotheke' }, eule: { markise: ['#6a3fb5', '#f0dc5a'], lack: '#33246a', schild: 'eule' }, helios: { markise: null, lack: '#2a3a78', schild: 'helios' },
};

export function fenster(f, l, o, r) {
  const [x0, x1, y0, y1] = l, t = 0.34, rf = F(o.rahmen), m = (x0 + x1) / 2, my = (y0 + y1) / 2 + 0.05, ST = o.stein || STEIN;
  f.laibung(l, t, F(o.farbe, wahl(0.64, 0.8)), S.ziegel);   // contact shade painted into the reveal
  scheibe(f, [x0, y0, -t], [x1, y0, -t], [x1, y1, -t], [x0, y1, -t], x1 - x0);
  const b = 0.14, z0 = -t, z1 = -t + 0.13;
  f.k(x0, x0 + b, y0, y1, z0, z1, rf, S.lack, 'hlou'); f.k(x1 - b, x1, y0, y1, z0, z1, rf, S.lack, 'hrou'); f.k(x0, x1, y1 - b, y1, z0, z1, rf, S.lack, 'hlro'); f.k(x0, x1, y0, y0 + b, z0, z1, rf, S.lack, 'hlru');
  f.k(x0, x1, my - 0.07, my + 0.07, z0, z1 + 0.05, rf, S.lack, 'hlr'); f.k(m - 0.045, m + 0.045, my, y1, z0, z1 - 0.03, rf, S.lack, 'hou');
  if (o.sprossen) { const q = (a, c, u, v) => f.quad([a, u, z1 - 0.02], [c, u, z1 - 0.02], [c, v, z1 - 0.02], [a, v, z1 - 0.02], rf, S.lack, [0, 0, 1]); for (const k of [1 / 3, 2 / 3]) { const x = x0 + (x1 - x0) * k; q(x - 0.03, x + 0.03, y0, y1); } for (const k of [0.26, 0.76]) { const y = y0 + (y1 - y0) * k; q(x0, x1, y - 0.03, y + 0.03); } }   // works window: many small panes
  if (o.laeden) for (const [a, c] of [[x0 - 0.5, x0 - 0.08], [x1 + 0.08, x1 + 0.5]]) { f.k(a, c, y0, y1, 0, 0.07, F(o.sims, 1.1), S.lack, 'h', 0.02); for (const y of [y0 + 0.25, (y0 + y1) / 2, y1 - 0.25]) f.quad([a + 0.06, y - 0.05, 0.075], [c - 0.06, y - 0.05, 0.075], [c - 0.06, y + 0.05, 0.075], [a + 0.06, y + 0.05, 0.075], F(o.sims, 0.65), S.lack, [0, 0, 1]); }   // shutters
  f.k(x0 - 0.14, x1 + 0.14, y0 - 0.26, y0, -0.05, 0.3, F(ST, 0.95), S.stein, 'h', 0.07);
  { const n = [0, 0, 1], a = F(o.farbe, 0.42), c = F(o.farbe), i = f._ecke([x0 - 0.05, y0 - 0.72, 0.012], n, c, S.ziegel); f._ecke([x1 + 0.05, y0 - 0.72, 0.012], n, c, S.ziegel); f._ecke([x1 + 0.12, y0 - 0.26, 0.012], n, a, S.ziegel); f._ecke([x0 - 0.12, y0 - 0.26, 0.012], n, a, S.ziegel); f.i.push(i, i + 1, i + 2, i, i + 2, i + 3); }   // painted shade under the sill
  if (o.auf && r() < 0.12) {   // open: sash up, curtain blown out
    scheibe(f, [x0 + b, y0 + b, -t + 0.02], [x1 - b, y0 + b, -t + 0.02], [x1 - b, my, -t + 0.02], [x0 + b, my, -t + 0.02], x1 - x0, { u0: b, v0: b, offen: true }); const c = F(['#f4ead6', '#f0c86a', '#d98a8a'][r() * 3 | 0]), G = []; for (let i = 0; i <= 4; i++) G.push([0, 1, 2, 3, 4].map((j) => [x0 + b + j * 0.09 + i * 0.03, my - i * (my - y0 - 0.1) / 4, -t + 0.06 + Math.sin(i / 4 * 1.6) * 0.42 + (j % 2) * 0.05])); f.haut(G, () => c, S.tuch, -1); f.haut(G, () => F('#c9b8a8'), S.tuch, 1);
  }
  if (o.sturz === 2) { for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI, e = (i + 1) / 9 * Math.PI, R = (x1 - x0) / 2, P = (w, q, z) => [m - Math.cos(w) * q, y1 + Math.sin(w) * q * 0.62, z]; f.dreieck([m, y1, 0.02], P(a, R, 0.02), P(e, R, 0.02), F(o.sims, 1.5), S.lack, [0, 0, 1]); f.quad(P(a, R, 0.13), P(e, R, 0.13), P(e, R + 0.2, 0.13), P(a, R + 0.2, 0.13), F(ST, i === 4 ? 1.12 : 1), S.stein, [0, 0, 1]); f.quad(P(a, R + 0.2, 0), P(e, R + 0.2, 0), P(e, R + 0.2, 0.13), P(a, R + 0.2, 0.13), F(ST, 1.1), S.stein, [0, 1, 0]); f.quad(P(a, R, 0), P(e, R, 0), P(e, R, 0.13), P(a, R, 0.13), F(ST, 0.8), S.stein, [0, -1, 0]); } f.k(m - 0.1, m + 0.1, y1 + 0.32, y1 + 0.62, 0.1, 0.2, F(ST, 1.1), S.stein, 'h', 0.04); }
  else if (o.sturz === 3) { f.k(x0 - 0.2, x1 + 0.2, y1, y1 + 0.22, -0.05, 0.14, F(o.sims, 1.3), S.lack, 'h', 0.04); f.k(x0 - 0.3, x1 + 0.3, y1 + 0.22, y1 + 0.34, -0.05, 0.36, F(o.sims, 1.6), S.lack, 'h', 0.05); for (const x of [x0 - 0.12, x1 + 0.12]) f.k(x - 0.07, x + 0.07, y1 - 0.12, y1 + 0.22, 0.1, 0.28, F(o.sims, 1.1), S.lack, 'h', 0.03); }
  else if (o.sturz === 0) { f.k(x0 - 0.16, x1 + 0.16, y1, y1 + 0.4, -0.05, 0.15, F(ST), S.stein, 'h', 0.06); f.k(m - 0.14, m + 0.14, y1 - 0.02, y1 + 0.52, -0.05, 0.24, F(ST, 1.08), S.stein, 'h', 0.05); }
  else for (let i = 0; i < 7; i++) { const u = (i - 3) / 3.5, w = (x1 - x0) / 7 * 1.08, cx = m + (i - 3) * w; f.k(cx - w / 2 + 0.012, cx + w / 2 - 0.012, y1 + 0.02 - u * u * 0.04, y1 + 0.36 - u * u * 0.1, -0.05, 0.07, F(i === 3 ? ST : o.farbe, i === 3 ? 1.08 : 1.18), i === 3 ? S.stein : S.putz, 'h', 0.02); }
  if (o.extra && r() < 0.24) {   // air conditioner
    f.k(m - 0.36, m + 0.36, y0 + 0.02, y0 + 0.48, -0.1, 0.42, F('#d9d6c8'), S.lack, 'h', 0.03); for (let i = 0; i < 5; i++) f.k(m - 0.3, m + 0.3, y0 + 0.1 + i * 0.07, y0 + 0.13 + i * 0.07, 0.42, 0.435, F('#8b8a80'), S.lack, 'hlrou');
    f.stab([m - 0.25, y0 - 0.25, 0], [m - 0.25, y0, 0.35], 0.04, F(EISEN), S.metall); f.stab([m + 0.25, y0 - 0.25, 0], [m + 0.25, y0, 0.35], 0.04, F(EISEN), S.metall);
  } else if (o.extra && r() < 0.24) {   // flower box
    f.k(x0, x1, y0 + 0.0, y0 + 0.26, 0.05, 0.36, F('#7a4128'), S.holz, 'h', 0.03);
    for (let i = 0; i < 16; i++) f.kugel(x0 + 0.1 + r() * (x1 - x0 - 0.2), y0 + 0.3 + r() * 0.16, 0.1 + r() * 0.24, 0.07 + r() * 0.06, 6, F(i % 3 ? '#4f8a35' : ['#e8483a', '#f7c33c', '#f2f0e4'][i % 9 / 3 | 0]), S.stoff);
  }
}

// bay window through all storeys: painted panels, three panes per storey, little roof
export function erker(f, m, o) {
  const c = F(o.sims, 1.5), d = F(o.sims, 1.1), b = 1.25, t = 0.85, y0 = H0 + 0.35, y1 = H0 + o.n * HS - 0.35, e = 0.45; const P = [[-b, 0], [-b + e, t], [b - e, t], [b, 0]].map(([x, z]) => [m + x, z]);
  for (let i = 0; i < 3; i++) {
    const [p, q] = [P[i], P[i + 1]], aus = [i - 1, 0, i === 1 ? 1 : 0.5]; f.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], c, S.lack, aus);
    for (let s = 0; s < o.n; s++) { const u = H0 + s * HS + 0.95, v = u + 1.85, g = (k, y, z) => [p[0] + (q[0] - p[0]) * k + aus[0] * z, y, p[1] + (q[1] - p[1]) * k + (i === 1 ? z : z * 0.5)]; scheibe(f, g(0.12, u, 0.015), g(0.88, u, 0.015), g(0.88, v, 0.015), g(0.12, v, 0.015), Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.76); for (const k of [0.12, 0.88]) f.stab(g(k, u, 0.03), g(k, v, 0.03), 0.07, d, S.lack); for (const y of [u, (u + v) / 2, v]) f.stab(g(0.08, y, 0.03), g(0.92, y, 0.03), 0.08, d, S.lack); }
  }
  for (const [y, h, k] of [[y0 - 0.18, 0.2, 0.08], [y1, 0.22, 0.14]]) for (let i = 0; i < 3; i++) { const [p, q] = [P[i], P[i + 1]]; f.stab([p[0], y + h / 2, p[1] + k / 2], [q[0], y + h / 2, q[1] + k / 2], h, d, S.lack, 0.16); }
  f.quad([P[0][0], y0, 0], [P[1][0], y0, t], [P[2][0], y0, t], [P[3][0], y0, 0], d, S.lack, [0, -1, 0]); for (let i = 0; i < 3; i++) f.dreieck([P[i][0], y1 + 0.2, P[i][1]], [P[i + 1][0], y1 + 0.2, P[i + 1][1]], [m, y1 + 0.75, 0], F('#4f7a68'), S.dach, [i - 1, 1, 1]);
}
// residential entrance between shop and corner: recessed door, canopy, lamps, two steps
export function eingang(f, x, o, r) {
  const l = [x, x + 1.5, 0.3, 3.0], t = 0.55, c = F(o.sims, 1.3); f.laibung(l, t, F(STEIN, 0.85), S.stein); f.quad([l[0], 0.3, -t], [l[1], 0.3, -t], [l[1], 3, -t], [l[0], 3, -t], c, S.lack);
  for (const u of [l[0] + 0.08, l[0] + 0.79]) { f.k(u, u + 0.63, 0.35, 2.35, -t, -t + 0.07, F(o.sims, 1.7), S.lack, 'h', 0.03); f.k(u + 0.12, u + 0.51, 1.15, 2.2, -t + 0.07, -t + 0.08, F('#ffd394'), S.leucht); } f.k(l[0] + 0.08, l[1] - 0.08, 2.45, 2.92, -t, -t + 0.03, F('#ffd394'), S.leucht); f.kugel(l[0] + 0.7, 1.3, -t + 0.12, 0.05, 6, F('#d8a83c'), S.metall);
  for (const [a, b] of [[l[0] - 0.34, l[0]], [l[1], l[1] + 0.34]]) { f.k(a, b, 0, 3.05, 0, 0.16, F(STEIN), S.stein, 'h', 0.04); f.k(a + 0.09, b - 0.09, 2.05, 2.4, 0.16, 0.34, F('#ffdf9f'), S.leucht, '', 0.03); } f.k(l[0] - 0.45, l[1] + 0.45, 3.0, 3.25, 0, 0.3, F(STEIN, 1.08), S.stein, 'h', 0.05);
  f.k(l[0] - 0.25, l[1] + 0.25, 3.25, 3.36, 0, 1.25, c, S.lack, 'h', 0.03); for (const u of [l[0] - 0.15, l[1] + 0.15]) f.stab([u, 4.05, 0.02], [u, 3.36, 1.15], 0.035, F(EISEN), S.metall); f.k(l[0], l[1], 0.0, 0.3, -t, 0.02, F(STEIN, 0.9), S.stein, 'h'); f.k(l[0] - 0.2, l[1] + 0.2, 0, 0.2, 0, 0.34, F(STEIN, 0.95), S.stein, 'h', 0.03);
}

// one wall with a grid of windows above the ground floor
export function stockwerke(f, w, o, r, licht = 1) {
  const n = Math.max(1, Math.round(w / 3.1)), b = Math.min(o.fb || 1.25, w / n - (o.laeden ? 1.2 : 0.5)), lo = [], E = o.erker && o.erker < n ? o.erker : 0;
  for (let s = 0; s < o.n; s++) for (let i = 0; i < n; i++) { if (licht < 1 && r() > licht) continue; if (E && i === E) continue; const m = (i + 0.5) * w / n; lo.push([m - b / 2, m + b / 2, H0 + s * HS + (o.fu || 0.95), H0 + s * HS + (o.fo || 2.85)]); }
  f.wand(w, H0, H0 + o.n * HS + 0.6, lo, F(o.farbe), S.ziegel);
  for (const l of lo) fenster(f, l, o, r);
  const oben = H0 + o.n * HS - 0.1;
  if (o.familie === 1) for (let i = 0; i <= n; i++) { const m = Math.min(w - 0.24, Math.max(0.24, i * w / n)); if (E && Math.abs(m - (E + 0.5) * w / n) < 1.3) continue; f.k(m - 0.24, m + 0.24, H0 + 0.2, oben, 0, 0.14, F(o.farbe, 1.08), S.ziegel, 'hu', 0.04); f.k(m - 0.32, m + 0.32, oben, oben + 0.3, 0, 0.22, F(STEIN), S.stein, 'h', 0.05); f.k(m - 0.32, m + 0.32, H0 + 0.2, H0 + 0.55, 0, 0.2, F(STEIN), S.stein, 'h', 0.05); }
  if (o.familie === 2) for (let s = 1; s < o.n; s++) { const y = H0 + s * HS; f.k(0, w, y + 0.18, y + 0.36, 0, 0.12, F(STEIN), S.stein, 'h', 0.05); for (let q = 0.5; q < w - 0.4; q += 0.62) f.k(q, q + 0.3, y + 0.06, y + 0.18, 0, 0.08, F(o.farbe, 1.2), S.putz, 'h', 0.02); }
  if (o.familie === 3) for (let s = 0; s < o.n; s++) for (let i = 0; i < n; i++) { if (E && i === E) continue; const m = (i + 0.5) * w / n, y = H0 + s * HS; if (s) f.k(m - 0.62, m + 0.62, y + 0.02, y + 0.6, 0, 0.05, F(o.sims, 1.5), S.lack, 'h', 0.03); if (s) f.k(m - 0.42, m + 0.42, y + 0.16, y + 0.46, 0.05, 0.08, F(o.sims, 1.15), S.lack, 'h', 0.03); }
  if (E) erker(f, (E + 0.5) * w / n, o);
  return { n, breit: w / n };
}

// the other cornices (stadt_viertel.js): dentils in stone, a works parapet with merlons, a gable, a balustrade
function kranz(f, w, y, o, a, e, hinten) {
  const St = F(o.stein || STEIN), c = F(o.sims), B = F(o.farbe, 1.12);
  const band = (y0, y1, t, col, st) => f.k(a * t, w + e * t, y + y0, y + y1, hinten, t, col, st, 'h');
  const teile = (je, fn) => { const n = Math.max(1, Math.round(w / je)); for (let i = 0; i <= n; i++) fn(i * w / n, i, n); };
  if (o.kranz === 'zinne') {
    band(-0.55, -0.45, 0.09, F('#e5b325'), S.lack); band(-0.34, -0.17, 0.1, B, S.ziegel); band(-0.17, 0.02, 0.2, B, S.ziegel);
    f.k(0, w, y + 0.02, y + 0.7, -0.32, 0.1, F(o.farbe), S.ziegel, 'u'); band(0.7, 0.84, 0.17, c, S.metall);
    teile(3.6, (x) => { const m = Math.min(w - 0.34, Math.max(0.34, x)); f.k(m - 0.34, m + 0.34, y + 0.84, y + 1.4, -0.3, 0.14, B, S.ziegel, 'u'); f.k(m - 0.4, m + 0.4, y + 1.4, y + 1.52, -0.36, 0.2, c, S.metall, 'h'); });
  } else {
    band(-0.3, -0.08, 0.08, c, S.lack); band(0.12, 0.28, 0.34, St, S.stein); band(0.28, 0.48, 0.46, St, S.stein);
    if (o.kranz === 'zahn') teile(0.6, (x) => { const m = Math.min(w - 0.13, Math.max(0.13, x)); f.k(m - 0.13, m + 0.13, y - 0.08, y + 0.12, 0, 0.28, St, S.stein, 'ho'); });
    if (o.kranz === 'giebel') {
      const x0 = w * 0.18, x1 = w * 0.82, m = w / 2, u = y + 0.48, o1 = y + 0.48 + Math.min(1.7, w * 0.13);
      for (const [z, dz] of [[0.14, 1], [-0.14, -1]]) f.dreieck([x0, u, z], [x1, u, z], [m, o1, z], F(o.farbe), S.ziegel, [0, 0, dz]);
      for (const x of [x0, x1]) f.stab([x, u + 0.06, 0.06], [m, o1 + 0.06, 0.06], 0.18, St, S.stein, 0.34);
      f.k(m - 0.22, m + 0.22, u + 0.25, u + 0.69, 0.14, 0.2, St, S.stein, 'h'); for (const x of [0.22, w - 0.22]) f.k(x - 0.2, x + 0.2, u, u + 0.6, -0.25, 0.2, St, S.stein, 'u', 0.06);
    }
    if (o.kranz === 'attika') {
      teile(2.8, (x) => { const m = Math.min(w - 0.17, Math.max(0.17, x)); f.k(m - 0.17, m + 0.17, y + 0.48, y + 1.32, -0.14, 0.2, St, S.stein, 'u', 0.04); });
      teile(0.42, (x) => f.k(x - 0.06, x + 0.06, y + 0.48, y + 1.12, -0.02, 0.1, St, S.stein, 'huo')); f.k(0, w, y + 1.1, y + 1.24, -0.1, 0.16, St, S.stein, 'h');
    }
  }
  f.quad([0, y + 0.48, -0.6], [w, y + 0.48, -0.6], [w, y + 0.48, 0], [0, y + 0.48, 0], c, S.lack, [0, 1, 0]);
}

export function gesims(f, w, y, o, l, re) {   // stepped cornice with brackets, returned at the free corners
  const c = F(o.sims), a = l ? -1 : 0, e = re ? 1 : 0;
  if (o.kranz && o.kranz !== 'konsolen') return kranz(f, w, y, o, a, e, l || re ? -0.6 : -0.1);
  for (const [y0, y1, t, k] of [[-0.62, -0.5, 0.12, 1.1], [-0.5, 0.12, 0.07, 0.95], [0.12, 0.3, 0.42, 1], [0.3, 0.46, 0.55, 1.12], [0.46, 0.56, 0.62, 1.25]]) f.k(a * t, w + e * t, y + y0, y + y1, l || re ? -0.6 : -0.1, t, F(o.sims, k), S.lack, 'h');
  const n = Math.round(w / 0.85);
  for (let i = 0; i <= n; i++) { const x = 0.12 + i * (w - 0.24) / n, d = i % 4 === 0 ? 0.13 : 0.075, u = i % 4 === 0 ? -0.78 : -0.36; f.k(x - d, x + d, y + u, y + 0.12, 0, 0.34, F(o.sims, 1.2), S.lack, 'ho', 0.03); if (i < n && i % 2 === 0) { const x2 = x + (w - 0.24) / n / 2; f.k(x2 - 0.13, x2 + 0.13, y - 0.34, y - 0.06, 0.07, 0.11, F(o.sims, 1.25), S.lack, 'h'); } }
  f.quad([0, y + 0.56, -0.6], [w, y + 0.56, -0.6], [w, y + 0.56, 0], [0, y + 0.56, 0], c, S.lack, [0, 1, 0]);
}

export function feuertreppe(f, x, w, o) {   // platforms per storey, zigzag stairs, drop ladder
  const c = F(o.eisen || EISEN), t = 1.15, dick = 0.035;
  for (let s = 0; s < o.n; s++) {
    const y = H0 + s * HS + 0.62, x1 = x + w;
    f.k(x, x1, y - 0.1, y - 0.04, 0, 0.06, c, S.metall, 'h'); f.k(x, x1, y - 0.14, y, t - 0.06, t, c, S.metall);
    for (let i = 0; i <= 16; i++) { const q = x + i * w / 16; f.k(q - 0.05, q + 0.05, y - 0.05, y, 0, t, c, S.metall, 'hv'); }
    for (const q of [x + 0.05, x1 - 0.05, x + w / 2]) { f.stab([q, y - 0.95, 0.02], [q, y - 0.08, t - 0.08], 0.05, c, S.metall); f.k(q - 0.03, q + 0.03, y - 1.0, y, 0, 0.04, c, S.metall, 'h'); }
    for (const h of [0.95, 0.5]) { f.stab([x, y + h, t - 0.03], [x1, y + h, t - 0.03], 0.045, c, S.metall); for (const q of [x + 0.02, x1 - 0.02]) f.stab([q, y + h, 0], [q, y + h, t - 0.03], 0.045, c, S.metall); }
    for (let i = 0; i <= o.stab; i++) { const q = x + 0.02 + i * (w - 0.04) / o.stab; f.k(q - dick / 2, q + dick / 2, y, y + 0.95, t - 0.045, t - 0.015, c, S.metall, i % 11 ? 'ouh' : 'ou'); }
    for (const q of [x + 0.02, x1 - 0.02]) for (let i = 1; i < 6; i++) f.k(q - 0.015, q + 0.015, y, y + 0.95, i * t / 6 - 0.015, i * t / 6 + 0.015, c, S.metall, 'ou');
    if (s < o.n - 1 && o.leiter) {   // narrow kind: upright ladder through a hatch
      const q = x + (s % 2 ? 0.45 : w - 0.45); for (const u of [q - 0.2, q + 0.2]) f.stab([u, y, 0.3], [u, y + HS + 0.9, 0.3], 0.04, c, S.metall); for (let i = 1; i < 13; i++) f.stab([q - 0.2, y + i * 0.3, 0.3], [q + 0.2, y + i * 0.3, 0.3], 0.03, c, S.metall);
    } else if (s < o.n - 1) {
      const hin = s % 2 ? -1 : 1, a = hin > 0 ? x + 0.5 : x1 - 0.5, e = a + hin * (w - 1.3);
      for (const z of [0.42, 0.92]) { f.stab([a, y, z], [e, y + HS, z], 0.045, c, S.metall, 0.15); f.stab([a, y + 0.85, z], [e, y + HS + 0.85, z], 0.04, c, S.metall); for (let i = 1; i < 5; i++) { const q = i / 5; f.stab([a + (e - a) * q, y + HS * q, z], [a + (e - a) * q, y + HS * q + 0.85, z], 0.03, c, S.metall); } }
      for (let i = 1; i < 12; i++) { const q = i / 12, m = a + (e - a) * q; f.k(m - 0.12, m + 0.12, y + HS * q - 0.02, y + HS * q + 0.02, 0.42, 0.92, c, S.metall, 'vh'); }
    }
  }
  const yl = H0 + 0.62, lx = x + 0.5;   // ladder hangs down over the pavement
  for (const q of [lx - 0.22, lx + 0.22]) f.stab([q, 2.9, t + 0.05], [q, yl + 1, t + 0.05], 0.045, c, S.metall);
  for (let i = 0; i < 9; i++) f.stab([lx - 0.22, 3.0 + i * 0.3, t + 0.05], [lx + 0.22, 3.0 + i * 0.3, t + 0.05], 0.03, c, S.metall);
}

// awning: cloth stretched over ribs, sagging a little, with rounded tongues of different length; every shop has its own width of stripe
export function markise(f, x0, x1, y, farben, t = 1.75, h = 1.05, glatt = false) {
  const saat = lcg(Math.round(Math.abs(x0 * 71 + x1 * 37 + y * 13 + farben[0].charCodeAt(2) * 91 + farben[0].charCodeAt(4) * 17))), r = () => saat(); r();
  const n = Math.max(3, Math.round((x1 - x0) / (glatt ? 0.42 : 0.32 + r() * 0.3))) | 1, b = (x1 - x0) / n, sag = glatt ? 0 : 0.05 + r() * 0.06, K = 5; if (!glatt) { t *= 0.82 + r() * 0.3; h *= 0.85 + r() * 0.35; }
  const p = (u, q, d = 0) => { const s = Math.sin(u * Math.PI); return [y - h * u - s * sag - q * 0.035 * (0.3 + u) * (glatt ? 0.3 : 1) - d, 0.04 + (t - 0.04) * u]; };
  for (let i = 0; i < n; i++) {
    const c = F(farben[i % 2]), u2 = F(farben[i % 2], 0.6), a = x0 + i * b, G = [], D = [];
    for (let k = 0; k <= K; k++) { G.push([0, 0.5, 1].map((q) => { const [py, pz] = p(k / K, q === 0.5 ? 1 : 0); return [a + q * b, py, pz]; })); D.push([G[k][0], G[k][2]].map(([gx, gy, gz]) => [gx, gy - 0.06, gz])); }   // the underside is flat across a stripe
    f.haut(G, (k, q) => (q === 1 ? c : F(farben[i % 2], 0.9)), S.tuch, 1); f.haut(D, () => u2, S.tuch, -1);
    const l = glatt ? 0.3 : 0.24 + r() * 0.14, Z = [[], []]; for (let q = 0; q <= 6; q++) { const v = q / 6, tief = 0.12 + (l - 0.12) * Math.sqrt(Math.max(0, 1 - Math.pow(v * 2 - 1, 2))); Z[0].push([a + v * b, p(1, 1 - Math.abs(v * 2 - 1))[0], t]); Z[1].push([a + v * b, y - h - tief, t + 0.03 * Math.sin(v * Math.PI) + 0.02]); }
    f.haut(Z, (k) => (k ? c : F(farben[i % 2], 0.85)), S.tuch, -1); f.saum(Z[1].length); f.haut(Z, () => u2, S.tuch, 1); f.saum(Z[1].length);
  }
  for (const [x, s] of [[x0, -1], [x1, 1]]) for (let k = 0; k < K; k++) { const [a0, z0] = p(k / K, 0), [a1, z1] = p((k + 1) / K, 0); for (const o of [s, -s]) f.quad([x, y - h, z0], [x, y - h, z1], [x, a1, z1], [x, a0, z0], F(farben[0], 0.8), S.tuch, [o, 0, 0]); }
  for (const x of [x0 + 0.08, x1 - 0.08]) { f.stab([x, y - h - 0.05, 0], [x, y - h - 0.05, t], 0.05, F(EISEN), S.metall); f.k(x - 0.07, x + 0.07, y - h - 0.18, y - h + 0.08, 0, 0.07, F('#5f6f7c'), S.metall, 'h', 0.02); } f.stab([x0, y - h - 0.04, t - 0.02], [x1, y - h - 0.04, t - 0.02], 0.05, F('#5f6f7c'), S.metall); f.k(x0 - 0.05, x1 + 0.05, y - 0.06, y + 0.12, 0, 0.16, F(farben[0], 0.7), S.lack, 'h', 0.05);
}

export function waren(f, x0, x1, y0, y1, z, r, tief = 0.3) {   // shelves full of coloured goods
  if (!r) return;
  const n = Math.max(2, Math.round((y1 - y0) / 0.42));
  for (let j = 0; j < n; j++) {
    const y = y0 + j * (y1 - y0) / n; f.k(x0, x1, y - 0.03, y, z, z + tief, F('#7a5232'), S.holz, 'h');
    for (let x = x0 + 0.04; x < x1 - 0.1;) { const b = 0.1 + r() * 0.16, h = 0.14 + r() * 0.18, c = WARE[r() * WARE.length | 0], w = 1 + (r() * 3 | 0); for (let q = 0; q < w && x < x1 - b; q++, x += b + 0.015) f.k(x, x + b, y, y + h, z + 0.03, z + tief - 0.02 - r() * 0.05, F(c), S.stoff, 'hu'); }
  }
}

function ladenfront(f, h, o, r, glas, schilder) {
  const L = LADEN[h.laden], w = h.w, lack = F(L.lack), lager = h.laden === 'lager';
  const E = h.eingang, B = h.offen ? BODEGA : oeffnungen(h), zustand = ZUSTAND[h.id] || 'offen', zust = ZU[zustand] || 0, echt = !h.kulisse, auf = zustand === 'evakuiert';
  const lo = [[...B.tuer, 0, 2.8], ...B.fenster.map((q) => [...q, 0.65, 3.05])]; if (E) { lo.push([w - 2.35, w - 0.85, 0.3, 3.0]); eingang(f, w - 2.35, o, r); }
  f.wand(w, 0, H0, lo, F(o.farbe, lager ? 1 : 0.92), S.ziegel);
  lo.forEach((l, i) => {
    f.laibung(l, !lager && echt && !h.offen && !h.durch && (i === 1 || i === 2) ? 0.22 : 0.4, lack, S.lack);
    const [x0, x1, y0, y1] = l, b = 0.11;
    for (const [p, q, u, v] of [[x0, x0 + b, y0, y1], [x1 - b, x1, y0, y1], [x0, x1, y1 - b, y1], [x0, x1, y0, y0 + b]]) if (i || v - u > 0.2 || u > 1) f.k(p, q, u, v, -0.3, 0.05, lack, S.lack, 'h', 0.02);
    if (lager) { for (let y = y0 + 0.1; y < y1 - 0.1; y += 0.16) f.k(x0 + b, x1 - b, y, y + 0.13, -0.24, -0.16, F('#8f9a94'), S.lack, 'hlr'); return; }
    if (i) {
      const n = Math.max(1, Math.round((x1 - x0) / 1.5)), eigen = fensterEigen(h);   // eigen: bruchbild.js draws glass and bars, they break
      if (!eigen) for (let q = 1; q < n; q++) { const x = x0 + (x1 - x0) * q / n; f.k(x - 0.04, x + 0.04, y0, y1, -0.24, -0.02, lack, S.lack, 'hou'); }
      if (!eigen) f.k(x0, x1, y1 - 0.62, y1 - 0.54, -0.24, -0.02, lack, S.lack, 'hlr');
      f.k(x0 - 0.12, x1 + 0.12, 0.05, y0, 0, 0.12, F(L.lack, 1.15), S.lack, 'h', 0.03); for (let q = 0; q < n * 2; q++) { const u = x0 + (q + 0.12) * (x1 - x0) / n / 2, v = x0 + (q + 0.88) * (x1 - x0) / n / 2; f.k(u, v, 0.17, y0 - 0.12, 0.12, 0.15, F(L.lack, 1.5), S.lack, 'h', 0.02); }
      if (eigen) { /* bruchbild.js draws room, glass and bars */ } else if (h.offen || h.durch || i === 3) glas.quad([x0, y0, -0.12], [x1, y0, -0.12], [x1, y1, -0.12], [x0, y1, -0.12], F('#cfe6ea'), 0);
      else if (echt) {   // the painted room begins behind a real window board (goods: brooklynauslage.js), glass in front of it
        if (zustand === 'geschlossen') return; nische(f, l, h.laden, zust); scheibe(f, [x0, y0, -TIEFE], [x1, y0, -TIEFE], [x1, y1, -TIEFE], [x0, y1, -TIEFE], x1 - x0, { laden: h.laden, zust, echt });
        glas.quad([x0, y0, -0.13], [x1, y0, -0.13], [x1, y1, -0.13], [x0, y1, -0.13], F('#cfe6ea'), 0); for (const [u, b] of [[0.3, 0.34], [0.74, 0.09]]) { const a = x0 + 0.1 + (x1 - x0 - 1.7) * u, k = 1.5, e = Math.min(x1, a + k + b); if (a > x0) glas.quad([a, y0, -0.125], [a + b, y0, -0.125], [e, y1, -0.125], [Math.min(e - 0.01, a + k), y1, -0.125], F('#cfe6ea'), 0); }   // two painted glints
      } else scheibe(f, [x0, y0, -0.2], [x1, y0, -0.2], [x1, y1, -0.2], [x0, y1, -0.2], x1 - x0, { laden: h.laden, zust });
      if (!h.offen && !h.durch) waren({ k() {} }, x0 + 0.15, x1 - 0.15, y0 + 0.05, y1 - 0.5, 0, h.kulisse ? null : r);   // the shelves are painted now; counting them keeps the dice of the floors above
    } else if (auf && !h.offen && !h.durch) {   // left in a hurry: the leaf stands open, one looks right in
      const t = 1.25, I = F('#6a4a38'); f.quad([x0, 0.16, -t], [x1, 0.16, -t], [x1, 0.16, 0], [x0, 0.16, 0], F('#8a5c3a'), S.holz, [0, 1, 0]); for (const [x, n] of [[x0, 1], [x1, -1]]) f.quad([x, 0, -t], [x, 0, -0.38], [x, y1, -0.38], [x, y1, -t], I, WARE_L, [n, 0, 0]); f.quad([x0, y1, -t], [x1, y1, -t], [x1, y1, -0.38], [x0, y1, -0.38], I, WARE_L, [0, -1, 0]);
      scheibe(f, [x0, 0.16, -t], [x1, 0.16, -t], [x1, y1, -t], [x0, y1, -t], 1.7, { v0: 0.16, laden: h.laden, zust, offen: true, tuer: true });
      f.in(x0 + 0.12, 0, -0.32, 1.32, () => { const c = F(L.lack, 1.3), b2 = 1.45; f.k(0, b2, 0.18, 0.95, -0.03, 0.03, c, S.lack, 'u', 0.02); f.k(0, 0.2, 0.95, 2.55, -0.03, 0.03, c, S.lack, 'u'); f.k(b2 - 0.2, b2, 0.95, 2.55, -0.03, 0.03, c, S.lack, 'u'); f.k(0, b2, 2.45, 2.68, -0.03, 0.03, c, S.lack); f.k(b2 - 0.14, b2 - 0.08, 0.95, 1.4, 0.03, 0.12, F('#d8a83c'), S.metall); });
    } else if (!h.offen && !h.durch) {
      f.quad([x0, 0, -0.4], [x1, 0, -0.4], [x1, y1, -0.4], [x0, y1, -0.4], F(L.lack, 1.3), S.lack); scheibe(f, [x0 + 0.25, 1, -0.36], [x1 - 0.25, 1, -0.36], [x1 - 0.25, y1 - 0.35, -0.36], [x0 + 0.25, y1 - 0.35, -0.36], x1 - x0, { u0: 0.25, v0: 1, laden: h.laden, zust, tuer: true }); f.k(x0 + 0.25, x1 - 0.25, 0.25, 0.8, -0.4, -0.35, lack, S.lack, 'h', 0.02); f.k(x1 - 0.3, x1 - 0.24, 0.95, 1.4, -0.35, -0.25, F('#d8a83c'), S.metall);
    }
  });
  // pilasters, sign board, moulding
  for (const x of [0.02, w - 0.47, ...B.tuer.map((q, i) => (i ? q + 0.08 : q - 0.38))]) { const b = x < 0.1 || x > w - 0.6 ? 0.45 : 0.3; f.k(x, x + b, 0, 3.3, 0, 0.14, lack, S.lack, 'h', 0.03); f.k(x - 0.05, x + b + 0.05, 0, 0.42, 0, 0.2, F(L.lack, 1.25), S.lack, 'h', 0.03); f.k(x - 0.05, x + b + 0.05, 3.12, 3.32, 0, 0.21, F(L.lack, 1.35), S.lack, 'h', 0.03); }
  f.k(0, E ? w - 2.85 : w, 3.32, 4.02, 0, 0.17, F(L.lack, 1.1), S.lack, 'h', 0.03); f.k(-0.06, w + 0.06, 4.02, 4.2, 0, 0.36, F(L.lack, 1.5), S.lack, 'h', 0.04);
  schilder.push({ name: L.schild, m: f.m.clone(), x: E ? w / 2 - 1.4 : w / 2, y: 3.67, z: 0.185, b: Math.min(w - 1.4, 5.4), h: 0.62, neig: 0 });
  if (L.markise) for (const [a, b] of h.offen ? [[0.4, 13.3]] : B.fenster) markise(f, a - 0.15, b + 0.15, h.offen ? 3.95 : 3.3, L.markise, h.offen ? 2.1 : 1.5, h.offen ? 1.25 : 0.75, h.offen);
  if (h.offen) schilder.push({ name: 'bodega_gross', m: f.m.clone(), x: 6.85, y: 3.95 - 0.68, z: 1.17, b: 5.6, h: 1.25, neig: Math.atan2(2.06, 1.25) });
}

export function dach(f, h, o, r) {
  const y = H0 + h.n * HS + 0.6, w = h.w, d = h.d, c = F(o.farbe, 0.9), D = DACH[h.id] || {}, L = D.luecke || {};   // D: walkable roof, its things stand where the boxes are
  const mauer = (a, e, luecken, teil) => { let p = a; for (const [q, s] of [...(luecken || []), [e, e]]) { if (q - p > 0.05) teil(p, q); p = Math.max(p, s); } };
  f.quad([0, y - 0.25, 0], [w, y - 0.25, 0], [w, y - 0.25, -d], [0, y - 0.25, -d], F('#5d5a58'), S.dach, [0, 1, 0]);
  const P = []; mauer(-d, 0, L.l, (a, e) => P.push([0, 0.32, a, e])); mauer(-d, 0, L.r, (a, e) => P.push([w - 0.32, w, a, e])); mauer(0, w, L.h, (a, e) => P.push([a, e, -d, -d + 0.32]));
  for (const [x0, x1, z0, z1] of P) { f.k(x0, x1, y - 0.3, y + 0.55, z0, z1, c, S.ziegel, 'u'); f.k(x0 - 0.05, x1 + 0.05, y + 0.55, y + 0.68, z0 - 0.05, z1 + 0.05, F(STEIN, 0.9), S.stein, 'u', 0.03); }
  if (h.wohnung) return;   // a flat stands there (wohnung.js)
  const hw = w * (0.2 + 0.4 * r()), hx = D.haube || hw; f.k(hx, hx + 2.6, y - 0.25, y + 2.3, -d + 1, -d + 4, F(o.farbe, 0.85), S.ziegel, 'u'); f.k(hx - 0.15, hx + 2.75, y + 2.3, y + 2.45, -d + 0.85, -d + 4.15, F('#4a4a4a'), S.dach); f.k(hx + 0.8, hx + 1.7, y - 0.2, y + 1.8, -d + 4, -d + 4.06, F('#5a6a60'), S.lack);
  for (let i = 0; i < 3; i++) { const rx = 1 + r() * (w - 2), rz = -2 - r() * (d - 4), [x, z] = !D.haube ? [rx, rz] : i ? D.rohr[i - 1] : D.schlot; if (i) f.zyl(x, z, y - 0.3, y + 0.9 + r() * 0.5, 0.14, 0.14, 8, F('#8d8f8c'), S.metall); else { f.k(x - 0.5, x + 0.5, y - 0.3, y + 1.7, z - 0.4, z + 0.4, c, S.ziegel, 'u'); f.k(x - 0.6, x + 0.6, y + 1.7, y + 1.88, z - 0.5, z + 0.5, F(STEIN), S.stein); f.zyl(x, z, y + 1.88, y + 2.3, 0.16, 0.13, 8, F('#b5653f'), S.stein); } }
  if (h.terrasse) {   // roof terrace: deck, parasol, plants, string of lamps
    f.k(1, w - 1, y - 0.2, y - 0.12, -6.4, -1, F('#a9764a'), S.holz); for (let i = 0; i <= 6; i++) { if ((L.lichter || []).includes(i)) continue; const x = 1 + i * (w - 2) / 6; f.stab([x, y, -0.9], [x, y + 1.5, -0.9], 0.05, F(EISEN), S.metall); if (i < 6) { f.stab([x, y + 1.35, -0.9], [x + (w - 2) / 6, y + 1.35, -0.9], 0.04, F(EISEN), S.metall); f.kugel(x + (w - 2) / 12, y + 1.75, -0.9, 0.1, 8, F('#ffd890'), S.leucht); } }
    for (const [x, c1] of [[w * 0.3, '#d9582c'], [w * 0.68, '#2f7f8a']]) { f.zyl(x, -3.2, y - 0.1, y + 2.2, 0.03, 0.03, 6, F('#e6e0d0'), S.metall); f.zyl(x, -3.2, y + 1.95, y + 2.5, 1.5, 0.05, 8, F(c1), S.stoff, 'u'); f.zyl(x, -3.2, y + 0.6, y + 0.66, 0.5, 0.5, 12, F('#c99a62'), S.holz, 'ou'); } for (let i = 0; i < 5; i++) { const x = 1.4 + i * (w - 2.8) / 4; f.k(x - 0.4, x + 0.4, y - 0.1, y + 0.35, -1.6, -1.1, F('#7a4128'), S.holz, 'u', 0.03); f.kugel(x, y + 0.65, -1.35, 0.42, 8, F(i % 2 ? '#5f7d2c' : '#7a8f35'), S.gras); }
  } else { const x = w * 0.72, z = -d * 0.62; f.k(x - 0.9, x + 0.9, y - 0.25, y + 0.95, z - 0.6, z + 0.6, F('#a9aeb0'), S.metall, 'u', 0.05); f.zyl(x, z, y + 0.95, y + 1.1, 0.48, 0.48, 14, F('#5a6064'), S.metall); f.k(x + 0.9, x + 2.4, y + 0.1, y + 0.5, z - 0.2, z + 0.2, F('#989da0'), S.metall, 'u'); const [ax, az] = D.antenne || [w * 0.2, -d * 0.8]; f.stab([ax, y - 0.2, az], [ax, y + 4.2, az], 0.06, F(EISEN), S.metall); for (let i = 0; i < 4; i++) f.stab([ax - 0.7 + i * 0.1, y + 3 + i * 0.3, az], [ax + 0.7 - i * 0.1, y + 3 + i * 0.3, az], 0.035, F(EISEN), S.metall); }
  if (!h.kulisse && !h.terrasse) dachleben(f, h, y, r, D);
  if (h.tank) wassertank(f, D.tank || w * 0.5 + (r() - 0.5) * w * 0.3, y - 0.25, -d * 0.42);
}
export const TANKS = [];   // where they stand in the world, for the drops (brooklynanomalie.js)
export function wassertank(f, x, y, z) {
  { const e = f.m.elements; TANKS.push([e[0] * x + e[8] * z + e[12], y, e[2] * x + e[10] * z + e[14]]); }
  const c = F('#3a3e42'), R = 1.75, u = y + 3.1;
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) f.stab([x + i * 1.35, y, z + j * 1.35], [x + i * 1.15, u, z + j * 1.15], 0.16, c, S.metall);
  for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) { f.stab([x + a[0] * 1.35, y + 0.2, z + a[1] * 1.35], [x + b[0] * 1.17, u - 0.3, z + b[1] * 1.17], 0.06, c, S.metall); f.stab([x + b[0] * 1.35, y + 0.2, z + b[1] * 1.35], [x + a[0] * 1.17, u - 0.3, z + a[1] * 1.17], 0.06, c, S.metall); f.stab([x + a[0] * 1.24, y + 1.6, z + a[1] * 1.24], [x + b[0] * 1.24, y + 1.6, z + b[1] * 1.24], 0.09, c, S.metall); }
  f.k(x - 1.6, x + 1.6, u, u + 0.16, z - 1.6, z + 1.6, F('#4a3728'), S.holz);
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.2832; f.in(x + Math.cos(a) * R, u + 0.16, z + Math.sin(a) * R, -a, () => f.k(-0.06, 0.05, 0, 3.1, -0.2, 0.2, F('#9a6a42', 0.8 + (i * 7 % 5) * 0.09), S.holz, 'l')); }
  for (const q of [0.4, 1.1, 1.8, 2.6]) f.zyl(x, z, u + 0.16 + q, u + 0.22 + q, R + 0.09, R + 0.09, 26, c, S.metall, '');
  f.zyl(x, z, u + 3.2, u + 4.5, R + 0.3, 0.12, 18, F('#6f5138'), S.dach, 'u'); f.kugel(x, u + 4.55, z, 0.16, 8, c, S.metall);
}

// free: which sides show {l, r}: 'l' windows … ; glas: separate form for shop glass; schilder: list for the sign atlas
export function baueHaus(f, h, glas, schilder) {
  const r = lcg(h.id.split('').reduce((s, c) => s * 31 + c.charCodeAt(0), 7) + 9), sicht = h.seite || '';
  const o = { n: h.n, farbe: h.farbe, sims: h.sims, rahmen: RAHMEN[r() * RAHMEN.length | 0], sturz: (r(), [0, 1, 2, 3][(h.id.charCodeAt(0) + h.n * 3 + h.id.length) % 4]), familie: [0, 1, 2, 3][(h.id.charCodeAt(h.id.length - 1) + h.n) % 4], auf: !h.kulisse, extra: !h.kulisse, erker: h.erker, eisen: ['#23262b', '#2f4a3c', '#4a2f26'][(h.w * 7 + h.n | 0) % 3], leiter: h.n % 3 === 1, stab: h.kulisse && h.id[0] !== 'h' ? 9 : 22 }, top = H0 + h.n * HS + 0.6, V = h.stil;
  if (V) Object.assign(o, V, { sims: h.sims });
  ladenfront(f, h, o, r, glas, schilder);
  const g = stockwerke(f, h.w, o, r);
  f.k(-0.01, h.w + 0.01, H0 - 0.02, H0 + 0.2, 0, 0.1, F(o.stein || STEIN), S.stein, 'h', 0.03);
  if (!V || V.ecken) for (const x of [0, h.w - 0.4]) for (let y = H0 + 0.3, i = 0; y < top - 0.9; y += 0.42, i++) { const b = i % 2 ? 0.62 : 0.4; f.k(x ? h.w - b : 0, x ? h.w : b, y, y + 0.38, 0, 0.07, V ? F(V.stein, 0.94) : F(o.farbe, 1.18), S.putz, 'h', 0.03); }
  if (V) for (const x of [0, h.w - 0.55]) { f.k(x - 0.03, x + 0.58, 0, 0.6, 0, 0.27, F(V.stein, 0.9), S.stein, 'h', 0.05); if (V.sprossen) for (let i = 0; i < 3; i++) f.quad([x + 0.04 + i * 0.17, 0.06, 0.275], [x + 0.12 + i * 0.17, 0.06, 0.275], [x + 0.24 + i * 0.17, 0.54, 0.275], [x + 0.16 + i * 0.17, 0.54, 0.275], F('#e5b325'), S.lack, [0, 0, 1]); }   // plinth at the corners; works: warning stripes
  if (!h.ohneSims) gesims(f, h.w, top, o, true, true);
  if (h.treppe) for (let i = 0; i < 1; i++) { const m = h.treppe === 1 ? 1 : Math.floor(g.n / 2); feuertreppe(f, (m - 0.0) * g.breit + 0.1 - g.breit * 0.0, Math.min(g.breit * 1.55, h.w - m * g.breit - 0.2), o); }
  const oo = { ...o, erker: 0, extra: false, auf: false, familie: 0, sturz: 1 };
  const seite = (x, z, a, w, zeigt) => f.in(x, 0, z, a, () => { f.wand(w, 0, H0, [], F(o.farbe, 0.92), S.brand); if (zeigt) stockwerke(f, w, oo, r, 0.75); else f.wand(w, H0, top, [], F(o.farbe, 0.92), S.brand); });
  seite(h.w, 0, Math.PI / 2, h.d, sicht.includes('r')); seite(0, -h.d, -Math.PI / 2, h.d, sicht.includes('l'));
  if (h.durch) f.in(h.w, 0, -h.d, Math.PI, () => { const [a, b] = cafe(h).hinten, l = [h.w - b, h.w - a, 0, 2.6]; f.wand(h.w, 0, H0, [l], F(o.farbe, 0.92), S.ziegel); f.laibung(l, 0.4, F('#4a2a20'), S.lack); stockwerke(f, h.w, oo, r, 0.75); f.k(l[0] - 0.2, l[1] + 0.2, 2.6, 2.95, 0, 0.1, F(STEIN), S.stein, 'h', 0.03); f.in(l[0], 0, 0.02, 1.9, () => f.k(-1.55, 0, 0.05, 2.55, -0.06, 0, F('#2f5a50'), S.lack)); });
  else if (h.offen) f.in(h.w, 0, -h.d, Math.PI, () => {   // bodega: the back door to the yard
    const [a, b] = BODEGA.hinten, l = [h.w - b, h.w - a, 0, 2.6]; f.wand(h.w, 0, H0, [l], F(o.farbe, 0.92), S.ziegel); f.laibung(l, 0.4, F('#4a2a20'), S.lack); stockwerke(f, h.w, oo, r, 0.75);
    f.k(l[0] - 0.2, l[1] + 0.2, 2.6, 2.95, 0, 0.1, F(STEIN), S.stein, 'h', 0.03); f.in(l[0], 0, 0.02, 1.9, () => f.k(-1.55, 0, 0.05, 2.55, -0.06, 0, F('#7a2a22'), S.lack));
  }); else seite(h.w, -h.d, Math.PI, h.w, !h.kulisse || sicht.includes('h'));
  if (sicht.includes('h')) f.in(h.w, 0, -h.d, Math.PI, () => feuertreppe(f, h.w * 0.35, 4.2, o));
  dach(f, h, o, r);
  if (h.offen) bodegaInnen(f, h, r); if (h.durch && h.id !== 'musik') cafeInnen(f, h, r);   // the record shop: brooklynplatten.js
}

function cafeInnen(f, h, r) {
  const w = h.w, d = h.d, dk = H0 - 0.35, C = cafe(h), wand = F('#4f7a70'), oben = F('#ead9b4');
  f.quad([0.4, 0.155, -0.4], [w - 0.4, 0.155, -0.4], [w - 0.4, 0.155, -d + 0.4], [0.4, 0.155, -d + 0.4], F('#9a6a42'), S.holz, [0, 1, 0]); f.quad([0.4, dk, -0.4], [w - 0.4, dk, -0.4], [w - 0.4, dk, -d + 0.4], [0.4, dk, -d + 0.4], F('#f0e2c0'), S.putz, [0, -1, 0]);
  for (const [x, n] of [[0.4, 1], [w - 0.4, -1]]) { f.quad([x, 0, -d], [x, 0, 0], [x, 1.3, 0], [x, 1.3, -d], wand, S.lack, [n, 0, 0]); f.quad([x, 1.3, -d], [x, 1.3, 0], [x, dk, 0], [x, dk, -d], oben, S.putz, [n, 0, 0]); for (let z = -2; z > -d + 1.5; z -= 2.6) f.k(n > 0 ? x : x - 0.04, n > 0 ? x + 0.04 : x, 1.7, 2.6, z - 0.7, z, F(['#c8502e', '#e2a63a', '#3f8f92', '#8f3fa0'][r() * 4 | 0]), S.putz); }
  f.wand(w - 0.4, 0, dk, [[...C.hinten, 0, 2.6]], oben, S.putz, -d + 0.4, 0.4); f.in(w, 0, -0.4, Math.PI, () => f.wand(w, 0, dk, [[w - C.tuer[1], w - C.tuer[0], 0, 2.8], [0.9, w - (w * 0.44 + 2.4), 0.65, 3.05], [w - (w * 0.44 - 0.7), w - 0.9, 0.65, 3.05]], oben, S.putz));
  const [t0, t1, z0, z1] = C.theke; f.k(t0, t1, 0.15, 1.05, z0, z1, F('#6a3f28'), S.holz, '', 0.03); f.k(t0 - 0.08, t1 + 0.08, 1.05, 1.13, z0 - 0.08, z1 + 0.08, F('#e6dccb'), S.stein, '', 0.02); f.k(t0 + 0.4, t0 + 1.3, 1.13, 1.7, z0 + 0.1, z1 - 0.15, F('#b9bfc2'), S.metall, '', 0.06); f.k(t1 - 1.3, t1 - 0.1, 1.13, 1.5, z0 + 0.15, z1 - 0.1, F('#9fc4cc'), S.glas); waren(f, 0.6, 4.4, 1.2, 3.1, -d + 0.45, r, 0.4); f.k(0.8, 4.2, 2.5, 3.4, z1 - 0.1, z1 - 0.04, F('#22282a'), S.putz); for (let i = 0; i < 6; i++) f.k(1 + (i % 2) * 1.7, 2.3 + (i % 2) * 1.6, 2.65 + (i >> 1) * 0.24, 2.72 + (i >> 1) * 0.24, z1 - 0.04, z1 - 0.03, F('#efe6d2'), S.putz);
  for (const [x, z] of C.tische) { f.zyl(x, z, 0.15, 0.86, 0.05, 0.05, 8, F(EISEN), S.metall); f.zyl(x, z, 0.86, 0.91, 0.42, 0.42, 16, F('#c99a62'), S.holz, 'ou'); f.zyl(x + 0.12, z, 0.91, 1.0, 0.05, 0.06, 8, F('#f2ede0'), S.stoff); for (const s of [-1, 1]) { f.k(x + s * 0.75 - 0.2, x + s * 0.75 + 0.2, 0.58, 0.63, z - 0.2, z + 0.2, F('#b5402a'), S.stoff, '', 0.02); for (const u of [-0.16, 0.16]) for (const v of [-0.16, 0.16]) f.stab([x + s * 0.75 + u, 0.15, z + v], [x + s * 0.75 + u, 0.58, z + v], 0.03, F(EISEN), S.metall); } f.stab([x, dk, z], [x, 2.5, z], 0.02, F(EISEN), S.metall); f.zyl(x, z, 2.3, 2.52, 0.24, 0.05, 12, F('#d9a21f'), S.lack, ''); f.kugel(x, 2.33, z, 0.09, 8, F('#fff0cc'), S.leucht); }
}

function bodegaInnen(f, h, r) {
  const w = h.w, d = h.d, dk = H0 - 0.35, hell = F('#e9cf9c');
  f.quad([0.4, 0.155, -0.4], [w - 0.4, 0.155, -0.4], [w - 0.4, 0.155, -d + 0.4], [0.4, 0.155, -d + 0.4], F('#b98d5c'), S.holz, [0, 1, 0]);
  f.quad([0.4, dk, -0.4], [w - 0.4, dk, -0.4], [w - 0.4, dk, -d + 0.4], [0.4, dk, -d + 0.4], F('#f0e2c0'), S.putz, [0, -1, 0]);
  f.quad([0.4, 0, -d], [0.4, 0, 0], [0.4, dk, 0], [0.4, dk, -d], hell, S.putz, [1, 0, 0]); f.quad([w - 0.4, 0, -d], [w - 0.4, 0, 0], [w - 0.4, dk, 0], [w - 0.4, dk, -d], hell, S.putz, [-1, 0, 0]);
  const [a, b] = BODEGA.hinten; f.wand(w - 0.4, 0, dk, [[a, b, 0, 2.6]], hell, S.putz, -d + 0.4, 0.4);
  f.in(w, 0, -0.4, Math.PI, () => f.wand(w, 0, dk, [[w - 8, w - 6.2, 0, 2.8], [w - 5.6, w - 1, 0.65, 3.05], [1, 5.4, 0.65, 3.05]], hell, S.putz));
  for (const [x, z] of [[3.2, -2.5], [7, -2.5], [11, -5.4], [7, -8], [3.2, -7]]) { f.k(x - 0.9, x + 0.9, dk - 0.12, dk - 0.05, z - 0.12, z + 0.12, F('#fff0cc'), S.leucht); f.k(x - 1, x + 1, dk - 0.05, dk, z - 0.18, z + 0.18, F('#c9c9c0'), S.lack); }
  f.k(1.2, 5.2, 0.15, 1.05, -4.4, -3.6, F('#7a2f26'), S.lack, '', 0.03); f.k(1.1, 5.3, 1.05, 1.15, -4.5, -3.5, F('#d8b27a'), S.holz, '', 0.02); f.k(1.6, 2.1, 1.15, 1.5, -4.2, -3.8, F('#2c2f33'), S.lack, '', 0.03);
  waren(f, 1.0, 5.6, 0.3, 3.2, -d + 0.45, r, 0.4); waren(f, 1.2, 5.2, 0.2, 1.6, -9.0, r, 0.4); f.in(0, 0, -18, 0, () => 0);
  for (const z of [-4.2, -7.6]) { waren(f, 9.0, 12.6, 0.2, 1.6, z + 0.4, r, 0.4); f.k(9, 12.6, 0.15, 1.7, z + 0.36, z + 0.4, F('#7a5232'), S.holz); f.in(12.6, 0, z + 0.4, Math.PI, () => waren(f, 0, 3.6, 0.2, 1.6, 0, r, 0.4)); }
  waren(f, 1.05, 5.55, 0.66, 1.5, -0.95, r, 0.45); waren(f, 8.65, 12.95, 0.66, 1.5, -0.95, r, 0.45);
}
