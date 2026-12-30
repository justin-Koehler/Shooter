// Small scenes on Fulton Avenue and the plaza, each readable at a glance: what people were doing when the rift opened.
// What stands still goes into the cells (zelle), what moves into the one moving mesh b, steam and glow into d (brooklynriss.js).
import * as THREE from 'three';
import { S, F, lcg } from './brooklynform.js';
import { B, EISEN, eul, scholle } from './brooklynriss.js';
import { BORD, H0, HS, HAEUSER, AUTOS_B, SEDAN, SZENEN_B, WAGEN_B, lage } from './brooklynplan.js';

const ORANGE = '#f28a1e', WEISS = '#f4ecdc', PETROL = '#176064', ROT = '#d9432c', STAHL = '#b9bfc2', DUNKEL = '#1a1626';
const haus = (id) => { const h = HAEUSER.find((q) => q.id === id); return { h, m: eul(h.x, 0, h.z, lage(h).a) }; };
// letters as strokes on a grid 0..2 wide, 0..4 high
const ZUG = { A: [[0, 0, 0, 3, 1, 4, 2, 3, 2, 0], [0, 1.7, 2, 1.7]], E: [[2, 0, 0, 0, 0, 4, 2, 4], [0, 2, 1.6, 2]], H: [[0, 0, 0, 4], [2, 0, 2, 4], [0, 2, 2, 2]], J: [[2, 4, 2, 0.8, 1.2, 0, 0.6, 0, 0, 0.8]], N: [[0, 0, 0, 4, 2, 0, 2, 4]], O: [[0, 0.6, 0, 3.4, 0.6, 4, 1.4, 4, 2, 3.4, 2, 0.6, 1.4, 0, 0.6, 0, 0, 0.6]], P: [[0, 0, 0, 4, 1.4, 4, 2, 3.4, 2, 2.4, 1.4, 1.9, 0, 1.9]], Z: [[0, 4, 2, 4, 0, 0, 2, 0]], 3: [[0, 3.6, 0.6, 4, 1.4, 4, 2, 3.4, 2, 2.6, 1.2, 2.1, 2, 1.6, 2, 0.6, 1.4, 0, 0.6, 0, 0, 0.5]], 0: [[0, 0.8, 0, 3.2, 0.6, 4, 1.4, 4, 2, 3.2, 2, 0.8, 1.4, 0, 0.6, 0, 0, 0.8]] };
const zeichen = (f, t, x, y, z, h, d, farbe, st) => { for (const p of ZUG[t]) for (let i = 0; i + 3 < p.length; i += 2) f.stab([x + p[i] * h / 4, y + p[i + 1] * h / 4, z], [x + p[i + 2] * h / 4, y + p[i + 3] * h / 4, z], d, F(farbe), st); };
const rad = (f, x, y, z, r, b, farbe = '#202225') => f.mit(eul(x, y, z, 0, Math.PI / 2), () => { f.zyl(0, 0, -b, b, r, r, 14, F(farbe), S.stoff, 'ou'); f.zyl(0, 0, -b - 0.02, b + 0.02, r * 0.55, r * 0.55, 10, F(STAHL), S.metall, 'ou'); });
const kegel = (f, x, z) => { f.k(x - 0.2, x + 0.2, 0, 0.05, z - 0.2, z + 0.2, F(EISEN), S.stoff, 'u'); f.zyl(x, z, 0.05, 0.28, 0.15, 0.105, 12, F(ORANGE), S.lack, ''); f.zyl(x, z, 0.28, 0.42, 0.105, 0.075, 12, F(WEISS), S.lack, ''); f.zyl(x, z, 0.42, 0.62, 0.075, 0.03, 12, F(ORANGE), S.lack); };

// open car door in the space of limousine(): s side, x0..x1 opening, hinged at x1
function tuer(f, s, x0, x1, farbe, w) {
  const z = s * 0.968, a = (y0, y1, c, u0 = x0, u1 = x1, o = 0) => f.k(u0, u1, y0, y1, Math.min(z, z + s * (0.012 + o)), Math.max(z, z + s * (0.012 + o)), F(c), S.stoff);
  a(0.36, 0.92, DUNKEL); a(0.44, 0.62, '#7a3a3a', x0 + 0.05, x1 - 0.16, 0.01); a(0.62, 0.92, '#8f4a40', x0 + 0.05, x0 + 0.3, 0.01);
  f.mit(eul(x1, 0, z, s * (Math.PI + w)), () => { const l = x1 - x0, i = s; f.k(0, l, 0.32, 0.93, -0.04, 0.04, F(farbe), S.lack, '', 0.03); f.k(0.08, l - 0.06, 0.4, 0.86, i > 0 ? 0.04 : -0.06, i > 0 ? 0.06 : -0.04, F('#4a3444'), S.stoff); f.stab([0.04, 0.93, 0], [0.26, 1.38, 0], 0.045, F(farbe), S.lack); f.stab([0.26, 1.38, 0], [l - 0.06, 1.38, 0], 0.045, F(farbe), S.lack); f.stab([l - 0.06, 1.38, 0], [l - 0.02, 0.93, 0], 0.045, F(farbe), S.lack); f.quad([0.08, 0.94, 0], [l - 0.06, 0.94, 0], [l - 0.09, 1.36, 0], [0.27, 1.36, 0], F('#8fc0d0'), S.glas, [0, 0, 1]); f.quad([0.08, 0.94, 0], [l - 0.06, 0.94, 0], [l - 0.09, 1.36, 0], [0.27, 1.36, 0], F('#8fc0d0'), S.glas, [0, 0, -1]); });
}
function koffer(f, c, offen) {
  if (!offen) { f.k(-0.36, 0.36, 0.05, 0.6, -0.13, 0.13, F(c), S.lack, '', 0.05); for (const x of [-0.2, 0.2]) f.k(x - 0.035, x + 0.035, 0.045, 0.605, -0.14, 0.14, F('#f0c060'), S.stoff); f.stab([-0.1, 0.6, 0], [-0.1, 0.72, 0], 0.03, F(EISEN), S.metall); f.stab([0.1, 0.6, 0], [0.1, 0.72, 0], 0.03, F(EISEN), S.metall); f.stab([-0.115, 0.72, 0], [0.115, 0.72, 0], 0.035, F(EISEN), S.metall); return; }
  f.k(-0.42, 0.42, 0, 0.16, -0.3, 0.3, F(c), S.lack, '', 0.03); f.k(-0.37, 0.37, 0.16, 0.17, -0.25, 0.25, F('#5a3a4a'), S.stoff); f.mit(eul(0, 0.14, -0.31, 0, -1.9), () => f.k(-0.42, 0.42, 0, 0.12, 0, 0.58, F(c), S.lack, '', 0.03));
  for (const [x, z, a, q] of [[-0.18, 0, 0.3, '#42c8c0'], [0.2, 0.06, -0.4, '#f6e2b0'], [0.1, 0.55, 0.9, '#e86a8a'], [-0.5, 0.5, 2, '#f5b731'], [0.62, 0.3, 0.2, '#42c8c0']]) f.in(x, Math.hypot(x, z) < 0.3 ? 0.17 : 0.005, z, a, () => { f.k(-0.17, 0.17, 0, 0.07, -0.13, 0.13, F(q), S.stoff, 'u', 0.03); for (const s of [-1, 1]) f.k(s > 0 ? 0.13 : -0.27, s > 0 ? 0.27 : -0.13, 0, 0.05, -0.1, 0.02, F(q, 0.85), S.stoff, 'u', 0.02); });
}
function autos(zelle, b, d) {
  for (const [typ, x, z, a] of AUTOS_B) {
    if (typ === 'taxi' && z > 30) zelle(x, z).in(x, 0, z, a, (f) => { for (const s of [1, -1]) tuer(f, s, -1.02, -0.18, SEDAN.taxi, 1.1); f.in(-1.15, 0, 1.75, 0.5, () => koffer(f, '#2f7f8a')); f.in(-2.5, 0, 1.75, -0.5, () => koffer(f, ROT, true)); });
    if (typ !== 'polizei') continue;
    zelle(x, z).in(x, 0, z, a, (f) => { for (const s of [1, -1]) tuer(f, s, -0.16, 0.84, SEDAN.polizei, 1.15); kegel(f, -3.3, 0.6); kegel(f, -3.4, -0.7); f.in(0.7, 0, 1.9, 0.6, () => { f.zyl(0, 0, 0, 0.05, 0.17, 0.16, 12, F('#22304e'), S.stoff); f.zyl(0, 0, 0.05, 0.13, 0.13, 0.15, 12, F('#22304e'), S.stoff); f.k(-0.04, 0.04, 0.07, 0.12, 0.13, 0.16, F('#f0c060'), S.metall); }); });   // a cap left on the road
    b.in(x, 0, z, a, () => { for (const s of [-1, 1]) { b.weg(B.blinken, s > 0 ? 0 : 0.5, 1.1, 0, [0, 0, 0], () => b.k(-0.43, -0.19, 1.55, 1.74, s > 0 ? 0.08 : -0.54, s > 0 ? 0.54 : -0.08, F(s > 0 ? '#ff3326' : '#3b86ff'), S.leucht, 'u', 0.03)); } });
    const c = Math.cos(a), s = Math.sin(a); for (const e of [-1, 1]) d.schein(x - 0.31 * c + e * 0.31 * s, 1.66, z + 0.31 * s + e * 0.31 * c, 1.5, e > 0 ? '#ff3a2a' : '#3f7dff', 1.1, e > 0 ? 0 : 0.5);
  }
}
function telefon(zelle, b, d) {   // ringing phone box, the receiver hangs down and swings
  const [x, z, a] = SZENEN_B.telefon, m = eul(x, BORD, z, a), f = zelle(x, z), c = F(PETROL, 1.25), g = F('#b7d5da');
  f.mit(m, () => {
    f.k(-0.52, 0.52, 0, 0.1, -0.5, 0.5, F('#8c8aa6'), S.beton, 'u', 0.03); for (const u of [-0.46, 0.46]) for (const v of [-0.44, 0.44]) f.k(u - 0.05, u + 0.05, 0.1, 2.3, v - 0.05, v + 0.05, c, S.lack, 'uo', 0.015);
    f.k(-0.42, 0.42, 0.1, 2.3, -0.46, -0.41, F('#dfeef0'), S.lack, 'u'); for (const s of [-1, 1]) { f.k(s > 0 ? 0.44 : -0.48, s > 0 ? 0.48 : -0.44, 0.1, 0.72, -0.4, 0.4, c, S.lack, 'u'); f.k(s > 0 ? 0.44 : -0.48, s > 0 ? 0.48 : -0.44, 1.5, 1.56, -0.4, 0.4, c, S.lack); }
    f.k(-0.58, 0.58, 2.3, 2.72, -0.56, 0.56, c, S.lack, '', 0.06); for (const [q, w] of [[0, 0.565], [Math.PI / 2, 0.585], [-Math.PI / 2, 0.585]]) f.in(0, 0, 0, q, () => { f.k(-0.46, 0.46, 2.38, 2.65, w - 0.02, w, F('#ffedc0'), S.leucht, 'h', 0.01); 'PHONE'.split('').forEach((t, i) => zeichen(f, t, -0.385 + i * 0.165, 2.425, w + 0.004, 0.18, 0.026, '#2b2350', S.stoff)); });
    f.k(-0.4, 0.4, 2.24, 2.3, -0.4, 0.4, F('#fff0cc'), S.leucht); f.k(-0.4, 0.4, 0.86, 0.92, -0.41, -0.08, F(STAHL), S.metall, '', 0.02);
    // folding door pushed aside, blue enamel phone
    f.mit(eul(0.46, 0, 0.46, -1.9), () => { f.k(0, 0.42, 0.12, 0.75, -0.02, 0.02, c, S.lack); f.k(0, 0.05, 0.75, 2.2, -0.02, 0.02, c, S.lack); f.k(0.37, 0.42, 0.75, 2.2, -0.02, 0.02, c, S.lack); f.k(0, 0.42, 2.15, 2.22, -0.02, 0.02, c, S.lack); });
  });
  b.mit(m, () => {
    b.weg(B.klingel, 0, 0.05, 0, [0, 1.4, -0.3], () => { b.k(-0.2, 0.2, 1.08, 1.75, -0.41, -0.2, F('#22252f'), S.lack, '', 0.04); b.k(-0.13, 0.13, 1.18, 1.4, -0.2, -0.18, F(STAHL), S.metall); for (let i = 0; i < 9; i++) b.k(-0.1 + (i % 3) * 0.075, -0.05 + (i % 3) * 0.075, 1.2 + (i / 3 | 0) * 0.065, 1.24 + (i / 3 | 0) * 0.065, -0.18, -0.165, F('#22252f'), S.lack); b.k(-0.14, 0.14, 1.5, 1.68, -0.2, -0.185, F('#ffd23a'), S.leucht); b.k(-0.26, -0.2, 1.35, 1.7, -0.36, -0.26, F(STAHL), S.metall); });
    b.weg(B.pendel, 0.6, 0.75, 2.4, [-0.2, 1.25, -0.15], () => { let v = [-0.2, 1.25, -0.15]; for (let i = 1; i <= 8; i++) { const q = [-0.2 + Math.sin(i * 1.9) * 0.02, 1.25 - i * 0.075, -0.02 + i * 0.012]; b.stab(v, q, 0.028, F(STAHL), S.metall); v = q; } b.k(-0.235, -0.165, 0.3, 0.62, 0.05, 0.11, F('#22252f'), S.lack, '', 0.02); for (const y of [0.26, 0.56]) b.k(-0.25, -0.15, y, y + 0.1, 0.09, 0.17, F('#22252f'), S.lack, '', 0.03); });
    // painted rings of sound
    b.weg(B.blinken, 0.52, 0.4, 0, [0, 0, 0], () => { for (const s of [-1, 1]) for (const R of [0.24, 0.38, 0.52]) for (let i = 0; i < 6; i++) { const p = (k) => [s * (0.55 + Math.cos(-0.7 + k * 0.233) * R), 2.0 + Math.sin(-0.7 + k * 0.233) * R, 0.5]; b.stab(p(i), p(i + 1), 0.045, F('#ffd23a'), S.leucht); } });
  });
  d.schein(x + Math.sin(a) * 0.3, BORD + 1.7, z + Math.cos(a) * 0.3, 1.5, '#7a5a34');
}
function baustelle(zelle, b, d) {   // started roadworks: hole with a lamp, barriers, compressor, the city's striped steam pipe
  const { x, z, a, w, l } = SZENEN_B.baustelle, f = zelle(x, z), m = eul(x, 0, z, a), r = lcg(19);
  f.mit(m, () => {
    const n = 14, P = Array.from({ length: n }, (_, i) => { const e = i / n * 6.2832, k = 0.9 + r() * 0.25; return [Math.cos(e) * 0.85 * k, Math.sin(e) * 1.05 * k + 0.5]; });
    for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], M = [0, 0.5], k = (e, s, y) => [M[0] + (e[0] - M[0]) * s, y, M[1] + (e[1] - M[1]) * s]; f.quad(k(p, 1.14, 0.013), k(q, 1.14, 0.013), k(q, 1, 0.07), k(p, 1, 0.07), F('#8d86a8'), S.beton, [0, 1, 0]); f.quad(k(p, 1, 0.07), k(q, 1, 0.07), k(q, 0.8, 0.026), k(p, 0.8, 0.026), F('#7a4a34'), S.beton, [0, 1, 0]); f.quad(k(p, 0.8, 0.026), k(q, 0.8, 0.026), k(q, 0.6, 0.024), k(p, 0.6, 0.024), F('#4a2844'), S.stoff, [0, 1, 0]); f.dreieck([M[0], 0.022, M[1]], k(p, 0.6, 0.024), k(q, 0.6, 0.024), F('#1a0f30'), S.stoff, [0, 1, 0]); }
    for (const s of [-0.17, 0.17]) f.stab([0.3 + s, 0.02, 0.2], [0.62 + s, 1.25, 0.75], 0.05, F('#e8a93a'), S.holz); for (let i = 1; i < 5; i++) f.stab([0.13 + i * 0.07, i * 0.26, 0.2 + i * 0.116], [0.47 + i * 0.07, i * 0.26, 0.2 + i * 0.116], 0.04, F('#e8a93a'), S.holz);
    for (let i = 0; i < 11; i++) { const s = 0.13 + r() * 0.2; f.in(-0.95 + r() * 0.5, 0, -0.75 + r() * 0.6, r() * 6, () => scholle(f, s * 2, s * 2.2, s * 0.8, r, i % 3 ? '#8a5a40' : '#565b74', S.beton)); }
    // compressor on wheels, hose to the drill
    f.in(0.15, 0, -1.75, 0, () => { f.k(-0.85, 0.75, 0.38, 1.12, -0.42, 0.42, F('#f2ad1f'), S.lack, '', 0.14); f.k(-0.86, 0.76, 0.32, 0.42, -0.44, 0.44, F(EISEN), S.metall); for (let i = 0; i < 5; i++) f.k(-0.65 + i * 0.13, -0.58 + i * 0.13, 0.6, 0.95, 0.42, 0.435, F(DUNKEL), S.metall); f.k(0.2, 0.6, 0.62, 0.92, 0.42, 0.44, F(PETROL), S.lack); f.zyl(-0.5, 0, 1.12, 1.42, 0.06, 0.06, 8, F(EISEN), S.metall); for (const s of [-0.42, 0.42]) rad(f, -0.1, 0.26, s, 0.26, 0.08); f.stab([0.75, 0.42, 0], [1.05, 0.12, 0], 0.07, F(EISEN), S.metall); });
    let v = [-0.5, 0.5, -1.3]; for (const q of [[-0.7, 0.06, -1.1], [-0.35, 0.05, -0.85], [0.2, 0.05, -0.9], [0.55, 0.05, -0.65], [0.85, 0.3, -0.4]]) { f.stab(v, q, 0.06, F(ROT), S.stoff); v = q; }
    f.mit(eul(0.92, 0, -0.35, 0.4, 0, 0.16), () => { f.stab([0, 0, 0], [0, 0.42, 0], 0.05, F(STAHL), S.metall); f.k(-0.09, 0.09, 0.4, 0.95, -0.09, 0.09, F(PETROL, 1.3), S.lack, '', 0.03); f.k(-0.28, 0.28, 0.95, 1.02, -0.035, 0.035, F(EISEN), S.metall, '', 0.02); });
    // barriers on three sides
    const zaun = (u, v, q, len) => f.in(u, 0, v, q, () => { for (const s of [-1, 1]) for (const e of [-0.22, 0.22]) f.stab([s * (len / 2 - 0.12), 0, e], [s * (len / 2 - 0.12), 1.0, 0], 0.055, F(EISEN), S.metall); for (const y of [0.42, 0.78]) { f.k(-len / 2, len / 2, y, y + 0.22, -0.03, 0.03, F(WEISS), S.lack, '', 0.01); for (let i = 0; i < len / 0.36 - 0.5; i++) for (const s of [1, -1]) { const o = -len / 2 + 0.04 + i * 0.36; f.quad([o, y, s * 0.032], [o + 0.16, y, s * 0.032], [o + 0.28, y + 0.22, s * 0.032], [o + 0.12, y + 0.22, s * 0.032], F(ORANGE), S.lack, [0, 0, s]); } } });
    zaun(0, l / 2 - 0.2, 0.05, w - 0.3); zaun(-w / 2 + 0.12, 0.6, Math.PI / 2, 2.3); zaun(-w / 2 + 0.12, -1.7, Math.PI / 2 + 0.08, 1.8); kegel(f, -w / 2 - 0.25, l / 2 - 0.1); kegel(f, w / 2 - 0.1, l / 2 + 0.15); kegel(f, -w / 2 - 0.1, -l / 2 + 0.1); kegel(f, w / 2 - 0.2, -l / 2 + 0.2);
    f.in(0.85, 0, 1.85, 0.1, () => { f.zyl(0, 0, 0, 0.16, 0.36, 0.3, 14, F(EISEN), S.metall); for (let i = 0; i < 6; i++) f.zyl(0, 0, 0.16 + i * 0.36, 0.52 + i * 0.36, 0.23, 0.23, 16, F(i % 2 ? WEISS : ORANGE), S.lack, i === 5 ? 'o' : ''); f.zyl(0, 0, 2.3, 2.34, 0.26, 0.26, 16, F(ORANGE, 0.8), S.lack, 'u'); });
    // orange diamond: road work
    f.mit(eul(-0.55, 1.42, l / 2 - 0.2, 0, 0, Math.PI / 4), () => { f.k(-0.34, 0.34, -0.34, 0.34, -0.02, 0.02, F(ORANGE), S.lack, '', 0.01); f.k(-0.29, 0.29, -0.29, 0.29, 0.02, 0.025, F(ORANGE, 1.25), S.lack, 'h'); }); f.k(-0.6, -0.5, 1.28, 1.6, l / 2 - 0.175, l / 2 - 0.17, F(DUNKEL), S.stoff); f.k(-0.6, -0.5, 1.16, 1.22, l / 2 - 0.175, l / 2 - 0.17, F(DUNKEL), S.stoff);
    f.kugel(-0.15, 0.22, 0.95, 0.12, 10, F('#ffe2a0'), S.leucht); f.stab([-0.15, 0.34, 0.95], [-0.15, 0.42, 0.95], 0.05, F(EISEN), S.metall); f.zyl(-0.15, 0.95, 0.03, 0.12, 0.1, 0.1, 8, F(EISEN), S.metall);
  });
  const lampe = (u, v, ph) => b.mit(m, () => { b.weg(B.blinken, ph, 0.9, 2, [0, 0, 0], () => { b.k(u - 0.1, u + 0.1, 1.03, 1.2, v - 0.05, v + 0.05, F('#ffb01f', 1.1), S.leucht, '', 0.03); }); });
  lampe(w / 2 - 0.5, l / 2 - 0.2, 0); lampe(-w / 2 + 0.12, 1.5, 0.35); lampe(-w / 2 + 0.12, -1.1, 0.7);
  const q = (u, y, v) => new THREE.Vector3(u, y, v).applyMatrix4(m).toArray(); d.dampf(...q(0.85, 2.36, 1.85), 0.75, 4.2, 9); d.schein(...q(-0.15, 0.24, 0.95), 1.1, '#c87a2a'); d.schein(...q(0, 0.1, 0.5), 1.5, '#7a34d0');
}
function orangen(zelle, b, d) {   // a torn shopping bag; the oranges roll off and, further along, no longer touch the ground
  const [x, z] = SZENEN_B.tuete, f = zelle(x, z), r = lcg(5);
  for (const [dx, dz, a, c, liegt] of [[0, 0, 0.5, '#e0b078', 1], [-0.55, 0.35, 0.2, '#35a08f', 0], [-0.8, -0.15, -0.5, '#f0e2c4', 0]]) f.mit(liegt ? eul(x + dx, BORD + 0.17, z + dz, a, -Math.PI / 2 + 0.06) : eul(x + dx, BORD, z + dz, a), () => { f.k(-0.2, 0.2, 0, 0.5, -0.14, 0.14, F(c), S.stoff, 'o', 0.02); f.quad([-0.18, 0.44, 0.12], [0.18, 0.44, 0.12], [0.18, 0.44, -0.12], [-0.18, 0.44, -0.12], F('#5a3a28'), S.stoff, [0, 1, 0]); if (!liegt) { f.kugel(0.06, 0.48, 0, 0.11, 8, F('#6fa03a'), S.stoff); f.k(-0.13, -0.06, 0.4, 0.72, -0.04, 0.04, F('#d99a4a'), S.stoff, '', 0.03); for (const s of [1, -1]) { f.stab([-0.09, 0.5, s * 0.14], [0, 0.64, s * 0.14], 0.022, F(EISEN), S.stoff); f.stab([0, 0.64, s * 0.14], [0.09, 0.5, s * 0.14], 0.022, F(EISEN), S.stoff); } } });
  for (let i = 0; i < 16; i++) { const u = i / 15, px = x + 0.25 + u * 2.6 + (r() - 0.5) * 1.1, pz = z - 0.5 - u * u * 4.6 + (r() - 0.5) * 0.9, y = (px < -6 ? BORD : 0) + 0.085 + Math.max(0, u - 0.3) ** 1.6 * 3.4; b.weg(B.schweben, i * 1.3, 0.5 - r(), u < 0.3 ? 0 : 0.07, [px, y, pz], () => { b.kugel(px, y, pz, 0.095, 10, F('#ff9a1f'), S.stoff); b.k(px - 0.018, px + 0.018, y + 0.085, y + 0.11, pz - 0.018, pz + 0.018, F('#4f7a2c'), S.stoff); }); if (px > -6 && y < 1.4) d.schatten(px, 0.03, pz, 0.17); }
}
function kinderwagen(zelle, b) {   // next to the bench on the plaza, still rocking a little
  const [x, z, a] = SZENEN_B.kinderwagen, c = F('#2f8f9a'), G = F(EISEN); b.mit(eul(x, BORD, z, a), () => b.weg(B.pendel, 0, 0.09, 1.6, [0, 0, 0], () => {
    for (const u of [-0.36, 0.36]) for (const s of [-0.27, 0.27]) rad(b, u, 0.2, s, 0.2, 0.025); for (const s of [-0.24, 0.24]) { b.stab([-0.36, 0.2, s], [0.3, 0.62, s], 0.035, F(STAHL), S.metall); b.stab([0.36, 0.2, s], [-0.3, 0.62, s], 0.035, F(STAHL), S.metall); b.stab([0.42, 0.75, s], [0.78, 1.08, s], 0.035, F(STAHL), S.metall); } b.stab([0.78, 1.08, -0.26], [0.78, 1.08, 0.26], 0.05, G, S.stoff);
    b.k(-0.5, 0.46, 0.56, 0.92, -0.25, 0.25, c, S.stoff, 'o', 0.09); b.k(-0.1, 0.44, 0.8, 0.9, -0.22, 0.22, F('#f6e2b0'), S.stoff, 'u', 0.05); b.k(-0.4, -0.12, 0.78, 0.9, -0.17, 0.17, F('#ffffff'), S.stoff, 'u', 0.05);
    for (let i = 0; i < 5; i++) { const p = (k, s) => { const w = Math.PI * (0.98 - k * 0.115); return [-0.06 + Math.cos(w) * 0.46, 0.9 + Math.sin(w) * 0.44, s]; }, o = i % 2 ? F('#46b0b4') : c; for (const n of [1, -1]) b.quad(p(i, 0.27), p(i + 1, 0.27), p(i + 1, -0.27), p(i, -0.27), o, S.stoff, [-n, n, 0]); for (const s of [0.27, -0.27]) for (const n of [1, -1]) b.dreieck([-0.06, 0.9, s], p(i, s), p(i + 1, s), o, S.stoff, [0, 0, n]); }
  }));
  zelle(x, z).in(x - 1.5, BORD, z + 0.75, 0.3, (f) => { f.kugel(0, 0.09, 0, 0.09, 8, F('#c98a55'), S.stoff); f.kugel(0.13, 0.07, 0, 0.065, 8, F('#c98a55'), S.stoff); for (const s of [-1, 1]) { f.kugel(0.17, 0.12, s * 0.05, 0.028, 6, F('#8a5a38'), S.stoff); f.k(-0.12, -0.02, 0, 0.05, s * 0.09 - 0.025, s * 0.09 + 0.025, F('#c98a55'), S.stoff, '', 0.02); } });   // teddy bear
}
function imbiss(zelle, b, d) {   // hot dog cart: sausages, menu, steam, a dropped hot dog
  const [x, z, a] = WAGEN_B, m = eul(x, BORD, z, a), wurst = (f, u, y, v, w = 0) => f.in(u, y, v, w, () => { f.k(-0.14, 0.14, 0, 0.07, -0.055, 0.055, F('#e8b25e'), S.stoff, '', 0.03); f.k(-0.17, 0.17, 0.045, 0.1, -0.025, 0.025, F('#b5402a'), S.stoff, '', 0.02); f.k(-0.13, 0.13, 0.1, 0.108, -0.008, 0.008, F('#ffd23a'), S.stoff); });
  zelle(x, z).mit(m, (f) => { for (let i = 0; i < 4; i++) wurst(f, -0.75 + i * 0.24, 1.38, -0.18, 1.4); wurst(f, 0.35, 1.1, -0.2, 0.2); wurst(f, 1.35, 0, 0.75, 0.8); f.k(1.28, 1.44, 0, 0.004, 0.8, 1.0, F('#e8452c'), S.stoff);
    f.k(-1.02, -0.98, 1.1, 1.75, 0.0, 0.5, F('#2b2350'), S.lack); f.mit(eul(-0.35, 1.98, 0.42, 0, -0.1), () => { f.k(-0.55, 0.55, -0.2, 0.2, -0.03, 0.03, F('#d9432c'), S.lack, '', 0.03); f.k(-0.36, 0.36, -0.1, 0.06, 0.03, 0.05, F('#ffb84e', 0.9), S.leucht, '', 0.02); f.k(-0.43, 0.43, -0.02, 0.1, 0.045, 0.07, F('#d9432c', 0.8), S.leucht, '', 0.02); f.k(-0.36, 0.36, 0.03, 0.05, 0.07, 0.075, F('#ffe27a'), S.leucht); }); for (const u of [-0.8, 0.1]) f.stab([u, 1.1, 0.4], [u, 1.95, 0.4], 0.03, F(STAHL), S.metall); });
  d.dampf(...new THREE.Vector3(-0.4, 1.45, -0.18).applyMatrix4(m).toArray(), 0.42, 1.9, 7);
}
function fest(b, d) {   // birthday on the barber's roof: gold 30, balloons pulled towards the rift, bunting, cake
  const { h, m } = haus('friseur'), y = H0 + h.n * HS + 0.6, w = h.w, r = lcg(30), FARBEN = [ROT, '#ffc63e', '#42c8c0', '#e86aa0', '#7a5ae0'];
  b.mit(m, () => {
    b.weg(0, 0, 0, 0, [0, 0, 0], () => {
      b.k(w * 0.4, w * 0.6, y + 0.62, y + 0.72, -1.75, -1.0, F('#fff4e0'), S.stoff, '', 0.02); for (let i = 0; i < 9; i++) b.dreieck([w * 0.4 + i * w * 0.0222, y + 0.64, -0.98], [w * 0.4 + (i + 1) * w * 0.0222, y + 0.64, -0.98], [w * 0.4 + (i + 0.5) * w * 0.0222, y + 0.4, -0.98], F(FARBEN[i % 5]), S.stoff, [0, 0, 1]);
      b.zyl(w * 0.5, -1.4, y + 0.72, y + 0.98, 0.34, 0.34, 18, F('#ff9ab8'), S.stoff); b.zyl(w * 0.5, -1.4, y + 0.98, y + 1.2, 0.23, 0.23, 16, F('#fff4e0'), S.stoff); for (let i = 0; i < 6; i++) { const e = i * 1.047; b.k(w * 0.5 + Math.cos(e) * 0.15 - 0.015, w * 0.5 + Math.cos(e) * 0.15 + 0.015, y + 1.2, y + 1.34, -1.4 + Math.sin(e) * 0.15 - 0.015, -1.4 + Math.sin(e) * 0.15 + 0.015, F(FARBEN[i % 5]), S.stoff); b.kugel(w * 0.5 + Math.cos(e) * 0.15, y + 1.38, -1.4 + Math.sin(e) * 0.15, 0.03, 5, F('#ffd27a'), S.leucht); }
      for (const [u, c, s] of [[0.36, ROT, 0.28], [0.33, '#42c8c0', 0.2], [0.64, '#ffc63e', 0.3]]) { b.k(w * u - s, w * u + s, y, y + s * 2.2, -1.3 - s, -1.3 + s, F(c), S.stoff, 'u', 0.03); b.k(w * u - 0.04, w * u + 0.04, y, y + s * 2.2 + 0.01, -1.31 - s, -1.29 + s, F('#fff4e0'), S.stoff, 'u'); }
      for (const u of [1, w / 2, w - 1]) b.stab([u, y + 1, -0.85], [u, y + 3.3, -0.85], 0.06, F('#f4ecdc'), S.holz);
    });
    for (const [u0, u1] of [[1, w / 2], [w / 2, w - 1]]) for (let i = 0; i < 11; i++) { const p = (k) => [u0 + (u1 - u0) * k / 11, y + 3.25 - Math.sin(k / 11 * Math.PI) * 0.75, -0.85], q = p(i), e = p(i + 1), M = [(q[0] + e[0]) / 2, (q[1] + e[1]) / 2 - 0.46, -0.85]; b.weg(B.pendel, i * 0.4, 0.4, 1.7, [M[0], (q[1] + e[1]) / 2, -0.85], () => { b.stab(q, e, 0.025, F(WEISS), S.stoff); for (const s of [1, -1]) b.dreieck(q, e, M, F(FARBEN[i % 5]), S.stoff, [0, 0, s]); }); }
    for (const [t, u] of [['3', -1.35], ['0', 0.2]]) b.weg(B.pendel, u, 0.05, 0.9, [w * 0.5 + u + 0.35, y + 1.6, -0.6], () => zeichen(b, t, w * 0.5 + u, y + 1.75, -0.6, 2.1, 0.3, '#ffc63e', S.metall));
    [[1.1, 6], [w - 1.1, 7], [w * 0.3, 4]].forEach(([u, n], j) => { for (let i = 0; i < n; i++) { const e = i * 2.4, bx = u + Math.cos(e) * 0.6 * Math.sqrt(i) * 0.7 + 0.5, by = y + 3.0 + (i % 3) * 0.42 + r() * 0.3 - j * 0.1, bz = -0.7 + Math.sin(e) * 0.4, c = FARBEN[(i + j) % 5]; b.weg(B.pendel, j + i * 0.13, 0.16, 0.8, [u, y + 0.9, -0.85], () => { b.kugel(bx, by, bz, 0.42, 12, F(c, 1.1), S.lack, 1.18); b.k(bx - 0.03, bx + 0.03, by - 0.55, by - 0.48, bz - 0.03, bz + 0.03, F(c, 0.8), S.lack); b.kugel(bx + 0.12, by + 0.18, bz + 0.3, 0.09, 6, F('#ffffff'), S.lack); b.stab([bx, by - 0.5, bz], [u, y + 0.9, -0.85], 0.012, F(WEISS), S.stoff); }); } });
  });
  // three balloons have got away
  for (let i = 0; i < 4; i++) { const p = new THREE.Vector3(w * 0.7 + i, y + 5 + i * 2.6, 0.4).applyMatrix4(m); p.z -= i * 3; b.weg(B.schweben, i * 2, 0.2, 0.35, p.toArray(), () => { b.kugel(p.x, p.y, p.z, 0.3, 12, F(FARBEN[i], 1.1), S.lack, 1.18); b.stab([p.x, p.y - 0.36, p.z], [p.x + 0.1, p.y - 1.2, p.z + 0.12], 0.014, F(WEISS), S.stoff); }); }
}
function cafe(zelle, d) {   // the bicycle lies at the coffee shop (RAEDER_B); beside it the cup and what was in it
  const [x, z] = SZENEN_B.becher, f = zelle(x, z), r = lcg(4); f.mit(eul(x, BORD, z, 0.4).scale(new THREE.Vector3(1.5, 1.4, 1.5)), () => {
    f.mit(eul(0, 0.075, 0, 0, 0, Math.PI / 2 - 0.12), () => { f.zyl(0, 0, -0.14, 0.16, 0.06, 0.085, 14, F('#fbf3e2'), S.stoff, 'u'); f.zyl(0, 0, -0.05, 0.08, 0.075, 0.084, 14, F('#c9774a'), S.stoff, ''); f.zyl(0, 0, 0.155, 0.16, 0.08, 0.08, 14, F('#4a2818'), S.stoff); }); f.zyl(-0.5, 0.36, 0, 0.03, 0.095, 0.09, 14, F('#fbf3e2'), S.stoff);
    const n = 16; let P = Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, k = 0.75 + r() * 0.4; return [-0.62 + Math.cos(a) * 0.52 * k, 0.012, Math.sin(a) * 0.32 * k]; }); for (let i = 0; i < n; i++) f.dreieck([-0.62, 0.012, 0], P[i], P[(i + 1) % n], F('#6b3a22'), S.lack, [0, 1, 0]);
    f.k(-0.28, -0.06, 0.012, 0.014, -0.05, 0.05, F('#6b3a22'), S.lack);
    f.in(0.35, 0, -0.5, 0.7, () => { f.k(-0.18, 0.18, 0, 0.02, -0.14, 0.14, F('#e0b078'), S.stoff); f.mit(eul(0.02, 0.05, 0), () => { for (let i = 0; i < 9; i++) { const a = i * 0.5 - 2, R = 0.11; f.kugel(Math.cos(a) * R, 0.02, Math.sin(a) * R, 0.05, 7, F('#d98a3a'), S.stoff); } }); });
  }); d.dampf(x - 0.5, BORD + 0.05, z + 0.2, 0.2, 0.9, 5);
}
function lebendes(zelle, b, d) {   // flags that all point to the rift, steam from covers, neon
  const fahne = (x, y, z, w, h, T, ph) => { b.weg(0, 0, 0, 0, [0, 0, 0], () => { b.stab([x, y - 2.6 - h, z], [x, y + 0.2, z], 0.08, F('#e8dcc6'), S.metall); b.kugel(x, y + 0.26, z, 0.11, 8, F('#ffc63e'), S.metall); }); b.weg(B.fahne, ph, 0.1, 4.6, [x, y, z], () => { const n = 9, m = T.length; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const s of [1, -1]) { const p = (u, v) => [x + s * 0.006, y - v * h / m + u / n * 0.35, z - u * w / n]; b.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), F(T[j]), S.stoff, [s, 0, 0]); } }); };
  const dach = (id, u, v) => { const q = haus(id), p = new THREE.Vector3(u, H0 + q.h.n * HS + 0.4, v).applyMatrix4(q.m); return [p.x, p.y, p.z]; };
  { const [x, y, z] = dach('buch', 12.6, -0.8); fahne(x, y + 5, z, 3, 1.8, [ROT, WEISS, ROT, WEISS, ROT, WEISS], 0); } { const [x, y, z] = dach('eckhaus', 2, -0.8); fahne(x, y + 5, z, 3, 1.8, [PETROL, '#ffc63e', PETROL], 2); } { const [x, y, z] = dach('bodega', 13, -0.8); fahne(x, y + 4.4, z, 2.6, 1.6, ['#f28a1e', '#f28a1e', '#483a88', '#483a88'], 4); }
  for (const [x, z, k] of SZENEN_B.deckel) { const f = zelle(x, z); f.zyl(x, z, 0.012, 0.022, 0.4, 0.4, 18, F('#6d7290'), S.metall); f.zyl(x, z, 0.022, 0.026, 0.32, 0.32, 18, F('#3d4160'), S.metall); for (let i = 0; i < 5; i++) f.k(x - 0.2, x + 0.2, 0.026, 0.03, z - 0.2 + i * 0.09, z - 0.16 + i * 0.09, F('#161226'), S.stoff); d.dampf(x, 0.1, z, 0.7 * k, 3 * k, 8); }
  // JAZZ on a blade sign at the record shop; the first Z has a loose contact
  const { h, m } = haus('musik'); zelle(h.x, h.z).mit(m, (f) => { const u = 0.7, z0 = 0.35, z1 = 1.55; f.k(u - 0.12, u + 0.12, 6.9, 12.2, z0, z1, F('#2b2350'), S.lack, '', 0.06); for (const y of [7.5, 11.5]) f.k(u - 0.05, u + 0.05, y, y + 0.1, 0, z0, F(EISEN), S.metall); });
  b.mit(m, () => b.in(0.7, 0, 0.95, -Math.PI / 2, () => 'JAZZ'.split('').forEach((t, i) => { b.weg(i === 2 ? B.blinken : 0, 0.3, 0.23, 1, [0, 0, 0], () => { for (const s of [0, Math.PI]) b.in(0, 0, 0, s, () => { zeichen(b, t, -0.25, 11.05 - i * 1.22, 0.15, 0.95, 0.075, i % 2 ? '#ffd23a' : '#ff5a9a', S.leucht); }); }); })));
  const q = new THREE.Vector3(0.4, 9.5, 0.95).applyMatrix4(m); d.schein(q.x, q.y, q.z + 0.2, 2.8, '#6a2348');
}
export function baueSzenen(zelle, b, d) { autos(zelle, b, d); telefon(zelle, b, d); baustelle(zelle, b, d); orangen(zelle, b, d); kinderwagen(zelle, b); imbiss(zelle, b, d); fest(b, d); cafe(zelle, d); lebendes(zelle, b, d); }
