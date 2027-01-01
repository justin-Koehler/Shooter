// The kinds of buildings of the big city (ARTEN in stadtplan.js): each once in detail for the streets nearby and once as a
// simple block for everything further away. Local space like brooklynhaus.js: front at z = 0 looking to +z, x along it.
import { S, F, lcg } from './brooklynform.js';
import { baueHaus, stockwerke, gesims, dach } from './brooklynhaus.js';
import { scheibe } from './brooklynzimmer.js';
import { tank, schuessel, WAND, GLATT, LEUCHT } from './brooklynferndaecher.js';
import { BORD_S } from './stadtplan.js';

const HS = 3.35, STEIN = '#ecd0b4', EISEN = '#23262b';
const saat = (id) => [...id].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) + 9;

// brownstone: high stoop, cellar windows behind a railing, double door, stone round the windows
function braun(f, A, id) {
  const r = lcg(saat(id)), w = A.w, d = A.d, V = A.stil, c = F(A.farbe), st = V ? F(V.stein) : F(A.farbe, 1.28), n = w > 8.2 ? 3 : 2, tuer = 1.35, y0 = 1.5, o = { n: A.n - 1, farbe: A.farbe, sims: A.sims, rahmen: ['#1f3f5a', '#f4e4cc', '#7a2f3a'][r() * 3 | 0], sturz: [0, 3, 1][saat(id) % 3], familie: 0, extra: true, auf: false };
  if (V) Object.assign(o, V, { sims: A.sims });
  const fe = Array.from({ length: n }, (_, i) => { const m = tuer * 1.75 + (i + 0.5) * (w - tuer * 1.75 - 0.3) / n; return [m - 0.55, m + 0.55]; });
  f.wand(w, 0, 4.3, [[0.5, 0.5 + tuer, y0, 4.0], ...fe.map(([a, b]) => [a, b, 2.1, 4.0]), ...fe.map(([a, b]) => [a, b, 0.35, 1.2])], c, S.ziegel);
  for (const [a, b] of fe) for (const [u, v] of [[2.1, 4.0], [0.35, 1.2]]) { f.laibung([a, b, u, v], 0.3, F(A.farbe, 0.8), S.ziegel); scheibe(f, [a, u, -0.3], [b, u, -0.3], [b, v, -0.3], [a, v, -0.3], b - a); f.k(a, b, (u + v) / 2 - 0.04, (u + v) / 2 + 0.04, -0.3, -0.18, F(o.rahmen), S.lack, 'hlr'); f.k(a - 0.12, b + 0.12, u - 0.2, u, -0.02, 0.2, st, S.stein, 'h', 0.04); f.k(a - 0.16, b + 0.16, v, v + 0.34, -0.02, 0.16, st, S.stein, 'h', 0.05); }
  f.laibung([0.5, 0.5 + tuer, y0, 4.0], 0.45, st, S.stein); f.k(0.5, 0.5 + tuer, y0, 3.4, -0.5, -0.42, F(A.tuer), S.lack, 'h'); for (const u of [0.6, 0.5 + tuer / 2 + 0.05]) f.k(u, u + tuer / 2 - 0.16, y0 + 1.0, 3.2, -0.42, -0.4, F('#ffd394'), S.leucht, 'h'); f.k(0.5, 0.5 + tuer, 3.45, 3.98, -0.46, -0.42, F('#ffe2b0'), S.leucht, 'h');
  for (const u of [0.2, 0.5 + tuer]) f.k(u, u + 0.3, y0, 4.1, 0, 0.18, st, S.stein, 'h', 0.04); f.k(0.05, 0.95 + tuer, 4.1, 4.42, 0, 0.42, st, S.stein, 'h', 0.06);
  for (let i = 0; i < 7; i++) { const y = y0 - i * 0.2; f.k(0.35, 0.65 + tuer, 0, y, i * 0.3 + (i ? 0.5 : 0), 0.8 + i * 0.3, F(STEIN, 0.86 + (i % 2) * 0.06), S.stein, 'hu'); }   // the stoop
  for (const u of [0.35, 0.65 + tuer]) { f.stab([u, y0 + 0.95, 0.1], [u, 1.15, 2.6], 0.07, F(EISEN), S.metall); for (let i = 0; i < 6; i++) f.stab([u, y0 - i * 0.25, 0.3 + i * 0.44], [u, y0 + 0.9 - i * 0.16, 0.3 + i * 0.44], 0.035, F(EISEN), S.metall); f.k(u - 0.1, u + 0.1, 0, 1.25, 2.5, 2.7, F(EISEN), S.metall, 'u'); }
  f.k(0.95 + tuer, w - 0.1, 0.95, 1.0, 1.75, 1.8, F(EISEN), S.metall); for (let u = 1.05 + tuer; u < w - 0.1; u += 0.2) f.k(u - 0.015, u + 0.015, BORD_S, 1.1, 1.76, 1.79, F(EISEN), S.metall, 'uh');
  for (let i = 0; i < 5; i++) f.kugel(1.6 + tuer + r() * (w - 2.6 - tuer), 0.3 + r() * 0.2, 0.5 + r() * 0.8, 0.28 + r() * 0.14, 7, F(['#5f9a3a', '#7fae3f', '#d98a2f'][i % 3]), S.gras, 0.9);
  if (V) for (const [u, v, t] of [[0, 0.28, 0.14], [1.28, 1.5, 0.22]]) f.k(0, w, u, v, 0, t, F(V.stein, 0.92), S.stein, 'h', 0.04);   // the quarter's plinth
  stockwerke(f, w, o, r); f.k(-0.01, w + 0.01, 4.42, 4.6, 0, 0.12, st, S.stein, 'h', 0.03);
  const top = 4.3 + o.n * HS + 0.6; gesims(f, w, top, o, false, false);
  for (const [x, z, a, b] of [[w, 0, Math.PI / 2, d], [0, -d, -Math.PI / 2, d], [w, -d, Math.PI, w]]) f.in(x, 0, z, a, () => { f.wand(b, 0, 4.3, [], F(A.farbe, 0.9), S.brand); if (b === w) stockwerke(f, w, { ...o, extra: false, sturz: 1 }, r, 0.8); else f.wand(b, 4.3, top, [], F(A.farbe, 0.9), S.brand); });
  dach(f, { id, n: o.n, w, d, kulisse: true, terrasse: false, tank: false }, o, r);
}

// high-rise: tall lobby, piers and floors in front of dark glass, stepped top
function turm(f, A, id, schilder, fern) {
  const r = lcg(saat(id)), { w, d, n, h, glas, stil } = A, c = F(A.farbe), hell = F(A.farbe, 1.2), dunkel = F(glas ? '#2f4a66' : '#33344e'), rahmen = glas ? F('#dfe8ee') : hell, st = fern ? GLATT : glas ? S.lack : S.stein;
  const seite = (b, y0, y1, zurueck, tuer) => {   // one side, x 0..b, plane z = 0
    const m = Math.round(b / (glas ? 2.6 : 3.4)), e = (y1 - y0) / Math.max(1, Math.round((y1 - y0) / 3.6));
    f.quad([0, y0, -0.35], [b, y0, -0.35], [b, y1, -0.35], [0, y1, -0.35], dunkel, S.glas, [0, 0, 1]);
    for (let i = 0; i <= m; i++) { const u = i * b / m, t = glas ? 0.08 : 0.42; f.k(Math.max(0, u - t), Math.min(b, u + t), y0, y1, -0.35, glas ? 0.04 : 0.1, i % 2 && !glas ? c : hell, st, 'huo'); }
    for (let y = y0; y < y1 - 0.1; y += e) f.k(0, b, y, y + (glas ? 0.55 : 1.15), -0.35, glas ? 0 : 0, glas ? rahmen : c, st, 'hlr');
    if (stil === 2) for (let y = y0 + e; y < y1 - 0.1; y += e * 2) f.k(b * 0.3, b * 0.7, y, y + 0.9, 0, 1.0, F('#e8dccb'), S.stein, 'h');
  };
  const rund = (x0, x1, z0, z1, y0, y1) => { if (fern) { f.k(x0, x1, y0, y1, z0, z1, glas ? F('#7f9fc0') : c, glas ? 3 : WAND, 'uo'); return; } f.in(x0, 0, z1, 0, () => seite(x1 - x0, y0, y1)); f.in(x1, 0, z1, Math.PI / 2, () => seite(z1 - z0, y0, y1)); f.in(x1, 0, z0, Math.PI, () => seite(x1 - x0, y0, y1)); f.in(x0, 0, z0, -Math.PI / 2, () => seite(z1 - z0, y0, y1)); };
  const deckel = (x0, x1, z0, z1, y) => { f.k(x0 - 0.15, x1 + 0.15, y, y + 0.5, z0 - 0.15, z1 + 0.15, rahmen, st); };
  // lobby
  if (fern) f.k(0, w, 0, 5.5, -d, 0, F('#5a5470'), GLATT, 'uo'); else {
    f.k(0.4, w - 0.4, 0, 5.2, -d + 0.4, -0.6, F('#3a3f5a'), S.glas, 'uo'); for (let i = 0; i < 5; i++) scheibe(f, [1 + i * (w - 2) / 5, 0.3, -0.55], [0.7 + (i + 1) * (w - 2) / 5, 0.3, -0.55], [0.7 + (i + 1) * (w - 2) / 5, 4.4, -0.55], [1 + i * (w - 2) / 5, 4.4, -0.55], (w - 2) / 5);
    const m = Math.round(w / 6); for (let i = 0; i <= m; i++) { const u = 0.5 + i * (w - 1) / m; for (const z of [-0.5, -d + 0.5]) f.k(u - 0.5, u + 0.5, 0, 5.2, z - 0.5, z + 0.5, hell, S.stein, 'uo', 0.08); }
    for (let i = 1; i < 4; i++) for (const u of [0.5, w - 0.5]) f.k(u - 0.5, u + 0.5, 0, 5.2, -i * d / 4 - 0.5, -i * d / 4 + 0.5, hell, S.stein, 'uo', 0.08);
    f.k(w / 2 - 4, w / 2 + 4, 3.5, 3.8, -0.5, 2.4, F('#2f3350'), S.lack, 'h', 0.05); f.k(w / 2 - 3.8, w / 2 + 3.8, 3.42, 3.5, 0, 2.2, F('#ffe2b0'), S.leucht); }
  deckel(0, w, -d, 0, 5.2);
  if (stil === 1 || stil === 3) { const a = 5.7 + (h - 5.7) * 0.42, b = 5.7 + (h - 5.7) * 0.78, q = w * 0.12; rund(0, w, -d, 0, 5.7, a); deckel(0, w, -d, 0, a); rund(q, w - q, -d + q, -q, a + 0.5, b); deckel(q, w - q, -d + q, -q, b); rund(q * 2, w - q * 2, -d + q * 2, -q * 2, b + 0.5, h); deckel(q * 2, w - q * 2, -d + q * 2, -q * 2, h); f.stab([w / 2, h, -d / 2], [w / 2, h + 16, -d / 2], 0.5, F('#c9ced8'), st); if (fern) f.k(w / 2 - 0.3, w / 2 + 0.3, h + 16, h + 16.8, -d / 2 - 0.3, -d / 2 + 0.3, F('#ff5a3a'), LEUCHT); }
  else { rund(0, w, -d, 0, 5.7, h); deckel(0, w, -d, 0, h); f.k(w * 0.2, w * 0.7, h + 0.5, h + 4, -d * 0.75, -d * 0.3, F('#8d8fa0'), st, 'u'); if (!fern) for (let i = 0; i < 4; i++) f.k(w * 0.1 + i * w * 0.2, w * 0.1 + i * w * 0.2 + 2, h + 0.5, h + 2, -d * 0.2, -d * 0.1, F('#b4bfc8'), S.metall, 'u', 0.05); if (fern && n < 15) tank(f, w * 0.8, h, -d * 0.5, 1.1); }
}

// factory hall: brick bays, big gate, saw-tooth roof with glass, chimney
function fabrik(f, A, id, schilder, fern) {
  const { w, d, h } = A, c = F(A.farbe), blech = A.farbe[1] === '8' || A.farbe[1] === '5', s = fern ? GLATT : blech ? S.lack : S.ziegel, n = Math.round(w / 5), st = fern ? GLATT : S.stein;
  if (fern) f.k(0, w, 0, h, -d, 0, c, blech ? GLATT : WAND, 'u'); else {
    const lo = Array.from({ length: n }, (_, i) => { const m = (i + 0.5) * w / n, tor = i === (n >> 1); return tor ? [m - 2, m + 2, 0, 4.6] : [m - 1.6, m + 1.6, 2.2, h - 2]; });
    const wand = (b, L) => { f.wand(b, 0, h, L, c, s); for (const [a, e, u, v] of L) { f.laibung([a, e, u, v], 0.35, F(A.farbe, 0.75), s); if (u === 0) { for (let y = 0.05; y < v - 0.1; y += 0.3) f.k(a, e, y, y + 0.27, -0.35, -0.28, F('#8f9a94'), S.lack, 'hlr'); f.k(a - 0.3, e + 0.3, v, v + 0.4, -0.02, 0.2, F('#ffc63e'), S.lack, 'h', 0.04); continue; } f.quad([a, u, -0.3], [e, u, -0.3], [e, v, -0.3], [a, v, -0.3], F('#4a6078'), S.glas, [0, 0, 1]); for (let q = 1; q < 4; q++) f.k(a + (e - a) * q / 4 - 0.05, a + (e - a) * q / 4 + 0.05, u, v, -0.3, -0.2, F(EISEN), S.metall, 'hou'); for (let y = u + 1; y < v - 0.2; y += 1) f.k(a, e, y - 0.04, y + 0.04, -0.3, -0.2, F(EISEN), S.metall, 'hlr'); f.k(a - 0.2, e + 0.2, u - 0.25, u, -0.02, 0.22, F(STEIN), S.stein, 'h', 0.04); } for (let i = 0; i <= Math.round(b / 5); i++) { const u = i * b / Math.round(b / 5); f.k(Math.max(0, u - 0.35), Math.min(b, u + 0.35), 0, h - 0.5, 0, 0.22, F(A.farbe, 1.12), s, 'hu', 0.04); } f.k(0, b, h - 0.5, h + 0.3, -0.3, 0.35, F(STEIN, 0.9), S.stein, 'h', 0.05); };
    const m = Math.round(d / 5), L2 = Array.from({ length: m }, (_, i) => { const q = (i + 0.5) * d / m; return [q - 1.5, q + 1.5, 2.2, h - 2]; });
    wand(w, lo); f.in(w, 0, 0, Math.PI / 2, () => wand(d, L2)); f.in(w, 0, -d, Math.PI, () => wand(w, lo.map(([a, b, u, v]) => [w - b, w - a, u, v]).reverse())); f.in(0, 0, -d, -Math.PI / 2, () => wand(d, L2)); }
  const z = Math.max(3, Math.round(w / 8)), b = w / z, G = fern ? F('#a9c4d8') : F('#5f7f98'); f.quad([0, h, 0], [w, h, 0], [w, h, -d], [0, h, -d], F('#6d6874'), fern ? GLATT : S.dach, [0, 1, 0]);
  for (let i = 0; i < z; i++) { const x = i * b, y = h + 0.1, o = h + 3; f.quad([x, y, -0.4], [x, o, -0.4], [x, o, -d + 0.4], [x, y, -d + 0.4], G, fern ? GLATT : S.glas, [-1, 0, 0]); f.quad([x, o, -0.4], [x + b, y, -0.4], [x + b, y, -d + 0.4], [x, o, -d + 0.4], F('#7f6f7a'), fern ? GLATT : S.dach, [1, 1, 0]); for (const [q, a] of [[-0.4, 1], [-d + 0.4, -1]]) f.dreieck([x, y, q], [x + b, y, q], [x, o, q], c, s, [0, 0, a]); if (!fern) for (let k = 1; k < 5; k++) f.k(x - 0.08, x, y, o, -k * d / 5 - 0.05, -k * d / 5 + 0.05, F(EISEN), S.metall, 'r'); }
  if (A.schlot) { f.zyl(w - 3, -d + 3, h - 1, h + 17, 1.5, 1.05, fern ? 8 : 14, F('#b8604a'), fern ? GLATT : S.ziegel, ''); for (const y of [h + 12, h + 15]) f.zyl(w - 3, -d + 3, y, y + 0.9, 1.3, 1.28, fern ? 8 : 14, F('#f4e4cc'), st, ''); }
}

export function baueNah(f, A, id, glas, schilder) {
  if (A.art !== 'turm' && A.art !== 'fabrik') f.k(0, A.w, -9, 0.01, -A.d, 0, F(A.farbe, 0.6), S.ziegel, 'uo');   // on a slope the cellar wall shows
  if (A.art === 'ziegel') baueHaus(f, { ...A, id: 'S' + id, x: 0, z: 0, vorn: 's', kulisse: true }, glas, schilder); else if (A.art === 'braun') braun(f, A, id); else if (A.art === 'turm') turm(f, A, id, schilder, false); else fabrik(f, A, id, schilder, false);
}
const DACH = F('#8d7484'), DUNKEL = F('#4a3f58');
export function baueFern(f, A, id) {
  if (A.art === 'turm') { turm(f, A, id, null, true); return; } if (A.art === 'fabrik') { fabrik(f, A, id, null, true); return; }
  const r = lcg(saat(id)), { w, d, h } = A, c = F(A.farbe), y = h - 0.25;
  f.k(0, w, -9, 0, -d, 0, F(A.farbe, 0.6), GLATT, 'uo'); f.k(0, w, 0, h, -d, 0, c, WAND, 'uo'); f.quad([0, y, 0], [w, y, 0], [w, y, -d], [0, y, -d], DACH, GLATT, [0, 1, 0]); for (const [a, b, p, q] of [[0, w, -d, -d + 0.3], [0, 0.3, -d, 0], [w - 0.3, w, -d, 0]]) f.k(a, b, y, h + 0.4, p, q, F('#d9b49c'), GLATT, 'u');
  if (!A.ohneSims) f.k(-0.1, w + 0.1, h - 0.5, h + 0.5, -0.4, 0.5, F(A.sims, 1.5), GLATT);
  if (A.art === 'ziegel') { f.k(0.3, w - 0.3, 3.1, 3.6, 0, 1.1, F(['#c4322c', '#2f8f9a', '#e09a2c', '#2f8a4a'][saat(id) % 4]), GLATT, 'h'); f.k(0.4, w - 0.4, 0.2, 3.1, 0, 0.05, F('#3f3658'), GLATT, 'h'); } else for (let i = 0; i < 3; i++) f.k(0.35, 2, 0, 1.5 - i * 0.5, i * 0.9, 0.9 + i * 0.9, F('#d9b49c'), GLATT, 'hu');
  if (A.wohnung) return;   // a flat stands there (wohnung.js)
  const x = w * 0.3; f.k(x, x + 2.4, y, y + 2.5, -d + 1, -d + 3.6, c, GLATT, 'u'); f.k(w - 1.5, w - 0.7, y, y + 1.7, -d * 0.5, -d * 0.5 + 0.8, F('#a54a36'), GLATT, 'u'); if (A.tank) tank(f, w * 0.5, y, -d * 0.42); else if (r() < 0.5) schuessel(f, w * 0.7, y, -2, r()); if (r() < 0.5) f.k(w * 0.6, w * 0.6 + 1.6, y, y + 1, -d * 0.75, -d * 0.65, F('#c4c0c8'), GLATT, 'u');
  for (let i = 0; i < 2; i++) f.stab([w * 0.2 + i * 0.6, y, -d * 0.6], [w * 0.2 + i * 0.6, y + 2.4, -d * 0.6], 0.07, DUNKEL, GLATT);
}
