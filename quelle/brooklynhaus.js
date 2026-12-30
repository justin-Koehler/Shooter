// A Brooklyn brick house: deep windows with stone sills and lintels, shop front with awning, fire escape, heavy cornice,
// water tank. Local space: front in the plane z = 0 looking to +z, x along the front, y up, the house reaches back to -d.
import { S, F, lcg } from './brooklynform.js';
import { H0, HS, BODEGA } from './brooklynplan.js';

const STEIN = '#d9c3a0', EISEN = '#23262b';
const RAHMEN = ['#26302e', '#e9dcc0', '#2f4a44', '#5a2b22'], WARE = ['#e0452f', '#f2b134', '#3f9d58', '#2f7fc0', '#f3e6c8', '#e07a2c', '#8f3fa0', '#d8d23c'];
export const LADEN = {   // awning colours (null: none), paint of the shop front, sign (schilder.js name)
  bodega: { markise: ['#b81f26', '#d9ceb4'], lack: '#4a2a20', schild: 'bodega' }, buch: { markise: ['#2f6f5a', '#f0e6cf'], lack: '#1f3f38', schild: 'buch' }, cafe: { markise: ['#e09a2c', '#f6ecd8'], lack: '#5a3420', schild: 'cafe' },
  musik: { markise: ['#2f5f9a', '#e9e4d8'], lack: '#22314f', schild: 'musik' }, friseur: { markise: null, lack: '#7a2520', schild: 'friseur' }, pizza: { markise: ['#2f8a4a', '#f4ead6'], lack: '#7a2a20', schild: 'pizza' },
  fisch: { markise: ['#2a5f8a', '#efe8d6'], lack: '#1f4560', schild: 'fisch' }, rad: { markise: ['#c96a24', '#f2e6cc'], lack: '#8a4a1c', schild: 'rad' },
  wascherei: { markise: ['#2f8f9a', '#eef0e4'], lack: '#1f4a55', schild: 'wascherei' }, lager: { markise: null, lack: '#3f4a44', schild: 'lager' },
};

function fenster(f, l, o, r) {
  const [x0, x1, y0, y1] = l, t = 0.26, rf = F(o.rahmen), m = (x0 + x1) / 2, my = (y0 + y1) / 2 + 0.05;
  f.laibung(l, t, F(o.farbe, 0.8), S.ziegel);
  f.quad([x0, y0, -t], [x1, y0, -t], [x1, y1, -t], [x0, y1, -t], F('#4f7f98'), S.glas);
  const b = 0.085, z0 = -t, z1 = -t + 0.1;
  f.k(x0, x0 + b, y0, y1, z0, z1, rf, S.lack, 'hlou'); f.k(x1 - b, x1, y0, y1, z0, z1, rf, S.lack, 'hrou'); f.k(x0, x1, y1 - b, y1, z0, z1, rf, S.lack, 'hlro'); f.k(x0, x1, y0, y0 + b, z0, z1, rf, S.lack, 'hlru');
  f.k(x0, x1, my - 0.05, my + 0.05, z0, z1 + 0.05, rf, S.lack, 'hlr'); f.k(m - 0.03, m + 0.03, my, y1, z0, z1 - 0.03, rf, S.lack, 'hou');
  f.k(x0 - 0.14, x1 + 0.14, y0 - 0.2, y0, -0.05, 0.17, F(STEIN, 0.95), S.stein, 'h', 0.035);
  if (o.sturz === 0) { f.k(x0 - 0.16, x1 + 0.16, y1, y1 + 0.34, -0.05, 0.1, F(STEIN), S.stein, 'h', 0.035); f.k(m - 0.14, m + 0.14, y1 - 0.02, y1 + 0.42, -0.05, 0.17, F(STEIN, 1.08), S.stein, 'h', 0.035); }
  else for (let i = 0; i < 7; i++) { const u = (i - 3) / 3.5, w = (x1 - x0) / 7 * 1.08, cx = m + (i - 3) * w; f.k(cx - w / 2 + 0.012, cx + w / 2 - 0.012, y1 + 0.02 - u * u * 0.04, y1 + 0.36 - u * u * 0.1, -0.05, 0.07, F(i === 3 ? STEIN : o.farbe, i === 3 ? 1.08 : 1.18), i === 3 ? S.stein : S.putz, 'h', 0.02); }
  if (o.extra && r() < 0.24) {   // air conditioner
    f.k(m - 0.36, m + 0.36, y0 + 0.02, y0 + 0.48, -0.1, 0.42, F('#d9d6c8'), S.lack, 'h', 0.03); for (let i = 0; i < 5; i++) f.k(m - 0.3, m + 0.3, y0 + 0.1 + i * 0.07, y0 + 0.13 + i * 0.07, 0.42, 0.435, F('#8b8a80'), S.lack, 'hlrou');
    f.stab([m - 0.25, y0 - 0.25, 0], [m - 0.25, y0, 0.35], 0.04, F(EISEN), S.metall); f.stab([m + 0.25, y0 - 0.25, 0], [m + 0.25, y0, 0.35], 0.04, F(EISEN), S.metall);
  } else if (o.extra && r() < 0.24) {   // flower box
    f.k(x0, x1, y0 + 0.0, y0 + 0.26, 0.05, 0.36, F('#7a4128'), S.holz, 'h', 0.03);
    for (let i = 0; i < 16; i++) f.kugel(x0 + 0.1 + r() * (x1 - x0 - 0.2), y0 + 0.3 + r() * 0.16, 0.1 + r() * 0.24, 0.07 + r() * 0.06, 6, F(i % 3 ? '#4f8a35' : ['#e8483a', '#f7c33c', '#f2f0e4'][i % 9 / 3 | 0]), S.stoff);
  }
}

// one wall with a grid of windows above the ground floor
function stockwerke(f, w, o, r, licht = 1) {
  const n = Math.max(1, Math.round(w / 3.1)), b = 1.25, lo = [];
  for (let s = 0; s < o.n; s++) for (let i = 0; i < n; i++) { if (licht < 1 && r() > licht) continue; const m = (i + 0.5) * w / n; lo.push([m - b / 2, m + b / 2, H0 + s * HS + 0.95, H0 + s * HS + 2.85]); }
  f.wand(w, H0, H0 + o.n * HS + 0.6, lo, F(o.farbe), S.ziegel);
  for (const l of lo) fenster(f, l, o, r);
  return { n, breit: w / n };
}

function gesims(f, w, y, o, l, re) {   // stepped cornice with brackets, returned at the free corners
  const c = F(o.sims), a = l ? -1 : 0, e = re ? 1 : 0;
  for (const [y0, y1, t, k] of [[-0.62, -0.5, 0.12, 1.1], [-0.5, 0.12, 0.07, 0.95], [0.12, 0.3, 0.42, 1], [0.3, 0.46, 0.55, 1.12], [0.46, 0.56, 0.62, 1.25]]) f.k(a * t, w + e * t, y + y0, y + y1, l || re ? -0.6 : -0.1, t, F(o.sims, k), S.lack, 'h');
  const n = Math.round(w / 0.85);
  for (let i = 0; i <= n; i++) { const x = 0.12 + i * (w - 0.24) / n, d = i % 4 === 0 ? 0.13 : 0.075, u = i % 4 === 0 ? -0.78 : -0.36; f.k(x - d, x + d, y + u, y + 0.12, 0, 0.34, F(o.sims, 1.2), S.lack, 'ho', 0.03); if (i < n && i % 2 === 0) { const x2 = x + (w - 0.24) / n / 2; f.k(x2 - 0.13, x2 + 0.13, y - 0.34, y - 0.06, 0.07, 0.11, F(o.sims, 1.25), S.lack, 'h'); } }
  f.quad([0, y + 0.56, -0.6], [w, y + 0.56, -0.6], [w, y + 0.56, 0], [0, y + 0.56, 0], c, S.lack, [0, 1, 0]);
}

function feuertreppe(f, x, w, o) {   // platforms per storey, zigzag stairs, drop ladder
  const c = F(EISEN), t = 1.15, dick = 0.035;
  for (let s = 0; s < o.n; s++) {
    const y = H0 + s * HS + 0.62, x1 = x + w;
    f.k(x, x1, y - 0.1, y - 0.04, 0, 0.06, c, S.metall, 'h'); f.k(x, x1, y - 0.14, y, t - 0.06, t, c, S.metall);
    for (let i = 0; i <= 16; i++) { const q = x + i * w / 16; f.k(q - 0.05, q + 0.05, y - 0.05, y, 0, t, c, S.metall, 'hv'); }
    for (const q of [x + 0.05, x1 - 0.05, x + w / 2]) { f.stab([q, y - 0.95, 0.02], [q, y - 0.08, t - 0.08], 0.05, c, S.metall); f.k(q - 0.03, q + 0.03, y - 1.0, y, 0, 0.04, c, S.metall, 'h'); }
    for (const h of [0.95, 0.5]) { f.stab([x, y + h, t - 0.03], [x1, y + h, t - 0.03], 0.045, c, S.metall); for (const q of [x + 0.02, x1 - 0.02]) f.stab([q, y + h, 0], [q, y + h, t - 0.03], 0.045, c, S.metall); }
    for (let i = 0; i <= o.stab; i++) { const q = x + 0.02 + i * (w - 0.04) / o.stab; f.k(q - dick / 2, q + dick / 2, y, y + 0.95, t - 0.045, t - 0.015, c, S.metall, i % 11 ? 'ouh' : 'ou'); }
    for (const q of [x + 0.02, x1 - 0.02]) for (let i = 1; i < 6; i++) f.k(q - 0.015, q + 0.015, y, y + 0.95, i * t / 6 - 0.015, i * t / 6 + 0.015, c, S.metall, 'ou');
    if (s < o.n - 1) {
      const hin = s % 2 ? -1 : 1, a = hin > 0 ? x + 0.5 : x1 - 0.5, e = a + hin * (w - 1.3);
      for (const z of [0.42, 0.92]) { f.stab([a, y, z], [e, y + HS, z], 0.045, c, S.metall, 0.15); f.stab([a, y + 0.85, z], [e, y + HS + 0.85, z], 0.04, c, S.metall); for (let i = 1; i < 5; i++) { const q = i / 5; f.stab([a + (e - a) * q, y + HS * q, z], [a + (e - a) * q, y + HS * q + 0.85, z], 0.03, c, S.metall); } }
      for (let i = 1; i < 12; i++) { const q = i / 12, m = a + (e - a) * q; f.k(m - 0.12, m + 0.12, y + HS * q - 0.02, y + HS * q + 0.02, 0.42, 0.92, c, S.metall, 'vh'); }
    }
  }
  const yl = H0 + 0.62, lx = x + 0.5;   // ladder hangs down over the pavement
  for (const q of [lx - 0.22, lx + 0.22]) f.stab([q, 2.9, t + 0.05], [q, yl + 1, t + 0.05], 0.045, c, S.metall);
  for (let i = 0; i < 9; i++) f.stab([lx - 0.22, 3.0 + i * 0.3, t + 0.05], [lx + 0.22, 3.0 + i * 0.3, t + 0.05], 0.03, c, S.metall);
}

// striped awning with scalloped edge; returns the slanted face for the sign
export function markise(f, x0, x1, y, farben, t = 1.75, h = 1.05) {
  const n = Math.max(3, Math.round((x1 - x0) / 0.42)) | 1, b = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const c = F(farben[i % 2]), a = x0 + i * b, e = a + b;
    f.quad([a, y, 0.04], [e, y, 0.04], [e, y - h, t], [a, y - h, t], c, S.stoff, [0, 1, 1]); f.quad([a, y - 0.04, 0.04], [e, y - 0.04, 0.04], [e, y - h - 0.04, t], [a, y - h - 0.04, t], F(farben[i % 2], 0.55), S.stoff, [0, -1, -1]);
    for (const [u, v, tief] of [[0, 0.25, 0.2], [0.25, 0.5, 0.3], [0.5, 0.75, 0.3], [0.75, 1, 0.2]]) { const p = a + u * b, q = a + v * b; for (const s of [1, -1]) f.quad([p, y - h, t], [q, y - h, t], [q, y - h - (v === 1 ? 0.2 : 0.3), t], [p, y - h - (u === 0 ? 0.2 : 0.3), t], c, S.stoff, [0, 0, s]); }
  }
  for (const x of [x0, x1]) for (const s of [1, -1]) f.dreieck([x, y, 0.04], [x, y - h, t], [x, y - h, 0.04], F(farben[0], 0.85), S.stoff, [s, 0, 0]);
  for (const x of [x0 + 0.06, x1 - 0.06]) f.stab([x, y - h - 0.05, 0], [x, y - h - 0.05, t], 0.04, F(EISEN), S.metall);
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
  const B = h.offen ? BODEGA : { tuer: [w * 0.44, w * 0.44 + 1.7], fenster: [[0.9, w * 0.44 - 0.7], [w * 0.44 + 2.4, w - 0.9]] };
  const lo = [[...B.tuer, 0, 2.8], ...B.fenster.map((q) => [...q, 0.65, 3.05])];
  f.wand(w, 0, H0, lo, F(o.farbe, lager ? 1 : 0.92), S.ziegel);
  lo.forEach((l, i) => {
    f.laibung(l, 0.4, lack, S.lack);
    const [x0, x1, y0, y1] = l, b = 0.11;
    for (const [p, q, u, v] of [[x0, x0 + b, y0, y1], [x1 - b, x1, y0, y1], [x0, x1, y1 - b, y1], [x0, x1, y0, y0 + b]]) if (i || v - u > 0.2 || u > 1) f.k(p, q, u, v, -0.3, 0.05, lack, S.lack, 'h', 0.02);
    if (lager) { for (let y = y0 + 0.1; y < y1 - 0.1; y += 0.16) f.k(x0 + b, x1 - b, y, y + 0.13, -0.24, -0.16, F('#8f9a94'), S.lack, 'hlr'); return; }
    if (i) {
      const n = Math.max(1, Math.round((x1 - x0) / 1.5)); for (let q = 1; q < n; q++) { const x = x0 + (x1 - x0) * q / n; f.k(x - 0.04, x + 0.04, y0, y1, -0.24, -0.02, lack, S.lack, 'hou'); }
      f.k(x0, x1, y1 - 0.62, y1 - 0.54, -0.24, -0.02, lack, S.lack, 'hlr');
      f.k(x0 - 0.12, x1 + 0.12, 0.05, y0, 0, 0.12, F(L.lack, 1.15), S.lack, 'h', 0.03); for (let q = 0; q < n * 2; q++) { const u = x0 + (q + 0.12) * (x1 - x0) / n / 2, v = x0 + (q + 0.88) * (x1 - x0) / n / 2; f.k(u, v, 0.17, y0 - 0.12, 0.12, 0.15, F(L.lack, 1.5), S.lack, 'h', 0.02); }
      glas.quad([x0, y0, -0.12], [x1, y0, -0.12], [x1, y1, -0.12], [x0, y1, -0.12], F('#cfe6ea'), 0);
      if (!h.offen) { f.k(x0, x1, y0, y1, -1.5, -0.4, F('#e8c48a'), S.holz, 'v'); f.k(x0 + 0.1, x1 - 0.1, y1 - 0.08, y1 - 0.05, -1.3, -0.6, F('#ffdca0'), S.leucht); f.quad([x0, y0, -1.45], [x1, y0, -1.45], [x1, y1, -1.45], [x0, y1, -1.45], F('#c98f58'), S.holz); f.quad([x0, y0 + 0.01, -1.5], [x1, y0 + 0.01, -1.5], [x1, y0 + 0.01, -0.3], [x0, y0 + 0.01, -0.3], F('#8a5a38'), S.holz, [0, 1, 0]); waren(f, x0 + 0.15, x1 - 0.15, y0 + 0.05, y1 - 0.5, -1.4, h.kulisse ? null : r); }
    } else if (!h.offen) {
      f.quad([x0, 0, -0.4], [x1, 0, -0.4], [x1, y1, -0.4], [x0, y1, -0.4], F(L.lack, 1.3), S.lack); f.k(x0 + 0.25, x1 - 0.25, 1.0, y1 - 0.35, -0.42, -0.36, F('#ffcf8a'), S.leucht, 'h'); f.k(x0 + 0.25, x1 - 0.25, 0.25, 0.8, -0.4, -0.35, lack, S.lack, 'h', 0.02); f.k(x1 - 0.3, x1 - 0.24, 0.95, 1.4, -0.35, -0.25, F('#d8a83c'), S.metall);
    }
  });
  // pilasters, sign board, moulding
  for (const x of [0.02, w - 0.47, ...B.tuer.map((q, i) => (i ? q + 0.08 : q - 0.38))]) { const b = x < 0.1 || x > w - 0.6 ? 0.45 : 0.3; f.k(x, x + b, 0, 3.3, 0, 0.14, lack, S.lack, 'h', 0.03); f.k(x - 0.05, x + b + 0.05, 0, 0.42, 0, 0.2, F(L.lack, 1.25), S.lack, 'h', 0.03); f.k(x - 0.05, x + b + 0.05, 3.12, 3.32, 0, 0.21, F(L.lack, 1.35), S.lack, 'h', 0.03); }
  f.k(0, w, 3.32, 4.02, 0, 0.17, F(L.lack, 1.1), S.lack, 'h', 0.03); f.k(-0.06, w + 0.06, 4.02, 4.2, 0, 0.36, F(L.lack, 1.5), S.lack, 'h', 0.04);
  schilder.push({ name: L.schild, m: f.m.clone(), x: w / 2, y: 3.67, z: 0.185, b: Math.min(w - 1.4, 5.4), h: 0.62, neig: 0 });
  if (L.markise) for (const [a, b] of h.offen ? [[0.4, 13.3]] : B.fenster) markise(f, a - 0.15, b + 0.15, h.offen ? 3.95 : 3.3, L.markise, h.offen ? 2.1 : 1.5, h.offen ? 1.25 : 0.75);
  if (h.offen) schilder.push({ name: 'bodega_gross', m: f.m.clone(), x: 6.85, y: 3.95 - 0.68, z: 1.17, b: 5.6, h: 1.25, neig: Math.atan2(2.06, 1.25) });
}

function dach(f, h, o, r) {
  const y = H0 + h.n * HS + 0.6, w = h.w, d = h.d, c = F(o.farbe, 0.9);
  f.quad([0, y - 0.25, 0], [w, y - 0.25, 0], [w, y - 0.25, -d], [0, y - 0.25, -d], F('#5d5a58'), S.dach, [0, 1, 0]);
  for (const [x0, x1, z0, z1] of [[0, 0.32, -d, 0], [w - 0.32, w, -d, 0], [0, w, -d, -d + 0.32]]) { f.k(x0, x1, y - 0.3, y + 0.55, z0, z1, c, S.ziegel, 'u'); f.k(x0 - 0.05, x1 + 0.05, y + 0.55, y + 0.68, z0 - 0.05, z1 + 0.05, F(STEIN, 0.9), S.stein, 'u', 0.03); }
  const hx = w * (0.2 + 0.4 * r()); f.k(hx, hx + 2.6, y - 0.25, y + 2.3, -d + 1, -d + 4, F(o.farbe, 0.85), S.ziegel, 'u'); f.k(hx - 0.15, hx + 2.75, y + 2.3, y + 2.45, -d + 0.85, -d + 4.15, F('#4a4a4a'), S.dach); f.k(hx + 0.8, hx + 1.7, y - 0.2, y + 1.8, -d + 4, -d + 4.06, F('#5a6a60'), S.lack);
  for (let i = 0; i < 3; i++) { const x = 1 + r() * (w - 2), z = -2 - r() * (d - 4); if (i) f.zyl(x, z, y - 0.3, y + 0.9 + r() * 0.5, 0.14, 0.14, 8, F('#8d8f8c'), S.metall); else { f.k(x - 0.5, x + 0.5, y - 0.3, y + 1.7, z - 0.4, z + 0.4, c, S.ziegel, 'u'); f.k(x - 0.6, x + 0.6, y + 1.7, y + 1.88, z - 0.5, z + 0.5, F(STEIN), S.stein); f.zyl(x, z, y + 1.88, y + 2.3, 0.16, 0.13, 8, F('#b5653f'), S.stein); } }
  if (h.tank) wassertank(f, w * 0.5 + (r() - 0.5) * w * 0.3, y - 0.25, -d * 0.42);
}
export function wassertank(f, x, y, z) {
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
  const o = { n: h.n, farbe: h.farbe, sims: h.sims, rahmen: RAHMEN[r() * RAHMEN.length | 0], sturz: r() < 0.55 ? 0 : 1, extra: !h.kulisse, stab: h.kulisse && h.id[0] !== 'h' ? 9 : 22 }, top = H0 + h.n * HS + 0.6;
  ladenfront(f, h, o, r, glas, schilder);
  const g = stockwerke(f, h.w, o, r);
  f.k(-0.01, h.w + 0.01, H0 - 0.02, H0 + 0.2, 0, 0.1, F(STEIN), S.stein, 'h', 0.03);
  for (const x of [0, h.w - 0.4]) for (let y = H0 + 0.3, i = 0; y < top - 0.9; y += 0.42, i++) { const b = i % 2 ? 0.62 : 0.4; f.k(x ? h.w - b : 0, x ? h.w : b, y, y + 0.38, 0, 0.045, F(o.farbe, 1.22), S.putz, 'h', 0.015); }
  gesims(f, h.w, top, o, true, true);
  if (h.treppe) for (let i = 0; i < 1; i++) { const m = h.treppe === 1 ? 1 : Math.floor(g.n / 2); feuertreppe(f, (m - 0.0) * g.breit + 0.1 - g.breit * 0.0, Math.min(g.breit * 1.55, h.w - m * g.breit - 0.2), o); }
  const oo = { ...o, extra: false, sturz: 1 };
  const seite = (x, z, a, w, zeigt) => f.in(x, 0, z, a, () => { f.wand(w, 0, H0, [], F(o.farbe, 0.92), S.ziegel); if (zeigt) stockwerke(f, w, oo, r, 0.75); else f.wand(w, H0, top, [], F(o.farbe, 0.92), S.ziegel); });
  seite(h.w, 0, Math.PI / 2, h.d, sicht.includes('r')); seite(0, -h.d, -Math.PI / 2, h.d, sicht.includes('l'));
  if (h.offen) f.in(h.w, 0, -h.d, Math.PI, () => {   // bodega: the back door to the yard
    const [a, b] = BODEGA.hinten, l = [h.w - b, h.w - a, 0, 2.6]; f.wand(h.w, 0, H0, [l], F(o.farbe, 0.92), S.ziegel); f.laibung(l, 0.4, F('#4a2a20'), S.lack); stockwerke(f, h.w, oo, r, 0.75);
    f.k(l[0] - 0.2, l[1] + 0.2, 2.6, 2.95, 0, 0.1, F(STEIN), S.stein, 'h', 0.03); f.in(l[0], 0, 0.02, 1.9, () => f.k(-1.55, 0, 0.05, 2.55, -0.06, 0, F('#7a2a22'), S.lack));
  }); else seite(h.w, -h.d, Math.PI, h.w, !h.kulisse || sicht.includes('h'));
  if (sicht.includes('h')) f.in(h.w, 0, -h.d, Math.PI, () => feuertreppe(f, h.w * 0.35, 4.2, o));
  dach(f, h, o, r);
  if (h.offen) bodegaInnen(f, h, r);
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
