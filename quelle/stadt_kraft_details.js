// Power station: the story painted and bolted on the two cooling towers, and the machines in the yard.
import { S, F, lcg } from './brooklynform.js';

const STAHL = F('#3a4258'), ROST = F('#a0623c'), HELLG = F('#c9d3dc'), KABEL = F('#171a24'), ROT = F('#d9583f'), GELB = F('#ffc63e'), PETROL = F('#176064'), WEISS = F('#e8edf2'), DRECK = F('#6f6258'), LICHT = F('#ff3b30'), GRUEN = F('#6dff8a'), VIOLETT = F('#a344ff');

const ABC = { C: ['4616000', '000040'], H: ['0006', '4046', '0343'], E: ['40000646', '0333'], L: ['060040'], I: ['2026', '1030', '1636'], O: ['0006464000'], S: ['460603434000'], 0: ['0006464000'], 1: ['1526', '2620', '1030'], 2: ['064643030040'], '-': ['0333'] };

// the towers: cx, cz, weit(y) = radius at height y; nr 0 or 1. The signs face the street (-z).
export function turmDetails(f, cx, cz, weit, oben, nr) {
  const pt = (a, v, o) => { const r = weit(v) + o; return [cx + Math.cos(a) * r, v, cz + Math.sin(a) * r]; };
  const auf = (u, v, o) => pt(-Math.PI / 2 - u / weit(v), v, o);
  const strich = (u0, v0, u1, v1, w, c, o = 0.34, st = S.putz) => {   // a painted stroke bent onto the shell
    const l = Math.hypot(u1 - u0, v1 - v0) || 1, du = (u1 - u0) / l * w / 2, dv = (v1 - v0) / l * w / 2, n = Math.max(1, Math.ceil(l / 1.2));
    for (let i = 0; i < n; i++) { const t = (j) => [u0 - du + (u1 - u0 + 2 * du) * j / n, v0 - dv + (v1 - v0 + 2 * dv) * j / n], [a, b] = t(i), [d, e] = t(i + 1), mid = auf((a + d) / 2, (b + e) / 2, 0), nx = mid[0] - cx, nz = mid[2] - cz;
      f.quad(auf(a + dv, b - du, o), auf(d + dv, e - du, o), auf(d - dv, e + du, o), auf(a - dv, b + du, o), c, st, [nx, 0, nz]); }
  };
  const wort = (text, u, v, s, dick, c) => [...text].forEach((ch, i) => { const x0 = u + (i - text.length / 2) * 5.6 * s; (ABC[ch] || []).forEach((z, k) => { for (let j = 0; j + 3 < z.length; j += 2) strich(x0 + z[j] * s, v + z[j + 1] * s, x0 + z[j + 2] * s, v + z[j + 3] * s, dick, c); }); });
  const r = lcg(91 + nr);
  // HELIOS sun and name, faded and flaking
  const BLASS = F('#e5bd86'), BLASS2 = F('#7fa3a2');
  for (let i = 0; i < 16; i++) { if (i === 5 || i === 11) continue; const a = i / 16 * 6.28319, b = a + 0.33; strich(Math.cos(a) * 3.4, 39 + Math.sin(a) * 3.4, Math.cos(b) * 3.4, 39 + Math.sin(b) * 3.4, 0.9, BLASS); if (i % 2 === 0) strich(Math.cos(a) * 4.6, 39 + Math.sin(a) * 4.6, Math.cos(a) * (i % 4 ? 5.6 : 6.6), 39 + Math.sin(a) * (i % 4 ? 5.6 : 6.6), 0.7, BLASS); }
  wort('HELIOS', 0, 23.4, 0.46, 0.55, BLASS2);
  // the big number
  wort(nr ? 'C-02' : 'C-01', 0, 14, 0.95, 1.5, PETROL);
  // red warning stripes over the legs
  for (let i = 0; i < 36; i++) { const u = (i - 18) * 2.1; strich(u, 7.4, u + 1.3, 9.4, 0.75, i % 2 ? ROT : GELB); }
  // water streaks under the rim and the platforms
  for (let i = 0; i < 46; i++) { const a = r() * 6.28319, top = [oben - 1, 45.6, 29.4][i % 3], l = 2.5 + r() * r() * 11, b = 0.2 + r() * 0.45; for (let k = 0; k < 4; k++) { const y0 = top - l * k / 4, y1 = top - l * (k + 1) / 4, q = b * (1 - k / 5); f.quad(pt(a - q / weit(y0), y0, 0.2), pt(a + q / weit(y0), y0, 0.2), pt(a + q * 0.7 / weit(y1), y1, 0.2), pt(a - q * 0.7 / weit(y1), y1, 0.2), F(k % 2 ? '#d5bdb2' : '#cbb3ac'), S.putz, [Math.cos(a), 0, Math.sin(a)]); } }
  // old cracks, patched
  for (const [u, v] of nr ? [[-11, 33], [9, 48], [13, 20]] : [[10, 34], [-9, 22], [-13, 50]]) { let a = u, b = v; for (let i = 0; i < 6; i++) { const c = a + (r() - 0.45) * 1.8, d = b - 0.7 - r(); strich(a, b, c, d, 0.14, DRECK); if (i % 2) strich(c - 0.6, d, c + 0.6, d + 0.3, 0.45, F('#b9aaa6'), 0.3); a = c; b = d; } }
  // two maintenance walkways with rails
  for (const y of [30, 46]) { const n = 40, rr = weit(y);
    for (let i = 0; i < n; i++) { const a = i / n * 6.28319, b = (i + 1) / n * 6.28319, P = (w, q, h) => [cx + Math.cos(w) * q, h, cz + Math.sin(w) * q];
      for (const s of [1, -1]) f.quad(P(a, rr, y), P(b, rr, y), P(b, rr + 1.5, y), P(a, rr + 1.5, y), STAHL, S.metall, [0, s, 0]);
      f.stab(P(a, rr + 1.45, y), P(a, rr + 1.45, y + 1.1), 0.08, GELB, S.lack); f.stab(P(a, rr + 1.45, y + 1.1), P(b, rr + 1.45, y + 1.1), 0.09, GELB, S.lack); f.stab(P(a, rr + 1.45, y - 0.05), P(b, rr + 1.45, y - 0.05), 0.16, STAHL, S.metall); } }
  // ladder in its cage, from the basin to the rim
  const al = -Math.PI / 2 + 0.85, seit = [-Math.sin(al), 0, Math.cos(al)], L = (y, o, s) => { const p = pt(al, y, o); return [p[0] + seit[0] * s, y, p[2] + seit[2] * s]; };
  for (let y = 6; y < oben; y += 1.4) { const y1 = Math.min(oben, y + 1.4); for (const s of [-0.35, 0.35]) f.stab(L(y, 0.45, s), L(y1, 0.45, s), 0.1, STAHL, S.metall); for (let k = 0; k < 3; k++) f.stab(L(y + k * 0.46, 0.45, -0.35), L(y + k * 0.46, 0.45, 0.35), 0.06, STAHL, S.metall);
    const K = [[0.45, -0.5], [1.2, -0.45], [1.35, 0], [1.2, 0.45], [0.45, 0.5]]; if (y > 8) { for (let k = 0; k < 4; k++) f.stab(L(y, ...K[k]), L(y, ...K[k + 1]), 0.07, ROST, S.metall); f.stab(L(y, 1.35, 0), L(y1, 1.35, 0), 0.05, ROST, S.metall); } }
  // red lamps round the rim, instrument boxes on the shell
  for (let i = 0; i < 8; i++) { const p = pt(i / 8 * 6.28319 + 0.4, oben + 0.2, 0.35); f.stab(p, [p[0], p[1] + 0.8, p[2]], 0.1, STAHL, S.metall); f.kugel(p[0], p[1] + 1, p[2], 0.35, 8, LICHT, S.leucht); }
  for (const [u, v] of [[-14, 9.5], [6.5, 31.2], [15, 10.5]]) { const a = -Math.PI / 2 - u / weit(v), p = pt(a, v, 0.5); f.in(p[0], v, p[2], -a - Math.PI / 2, () => { f.k(-0.8, 0.8, 0, 1.3, -0.3, 0.3, HELLG, S.lack, '', 0.06); f.k(-0.55, -0.05, 0.7, 1.1, -0.34, -0.3, KABEL, S.lack); f.kugel(0.35, 0.9, -0.34, 0.11, 6, GRUEN, S.leucht); f.k(0.15, 0.55, 0.2, 0.55, -0.33, -0.3, GELB, S.lack); }); }
  if (!nr) return;
  // tower C-02 is broken open near the top: violet light from inside, bent steel, pieces that never fell
  const M = [-8, 55.5], R = [[3.8, 0.3], [2.2, 2.6], [0.4, 1.8], [-2.4, 3], [-3.2, 0.2], [-4.6, -1.6], [-1.4, -2.2], [-0.6, -4.8], [1.4, -2.4], [3.2, -2.8], [2.4, -0.8]];
  for (const [q, o, c, st] of [[1.18, 0.45, VIOLETT, S.leucht], [1, 0.55, F('#2a1458'), S.stein]]) for (let i = 0; i < R.length; i++) { const A = R[i], B = R[(i + 1) % R.length]; f.dreieck(auf(M[0], M[1], o), auf(M[0] + A[0] * q, M[1] + A[1] * q, o), auf(M[0] + B[0] * q, M[1] + B[1] * q, o), c, st, [auf(M[0], M[1], 0)[0] - cx, 0, auf(M[0], M[1], 0)[2] - cz]); }
  for (const [u, v] of R) { strich(M[0] + u, M[1] + v, M[0] + u * 1.7 + (r() - 0.5) * 2, M[1] + v * 1.7 + (r() - 0.5) * 2, 0.16, VIOLETT, 0.6, S.leucht); f.stab(auf(M[0] + u * 0.9, M[1] + v * 0.9, 0.5), auf(M[0] + u * 0.6, M[1] + v * 0.6, 1.4 + r() * 1.6), 0.12, ROST, S.metall); }
  for (let i = 0; i < 14; i++) { const p = auf(M[0] + (r() - 0.5) * 9, M[1] + (r() - 0.3) * 8, 2 + r() * 5), g = 0.25 + r() * r(); f.k(p[0] - g, p[0] + g, p[1] - g * 0.6, p[1] + g * 0.6, p[2] - g * 0.7, p[2] + g * 0.7, i % 3 ? F('#f1dccb') : VIOLETT, i % 3 ? S.beton : S.leucht, '', 0.08); }
}

// Five different machines on the footprint x -1.6..1.6, z -4..4, up to about 3 m. rund/rohr/isolator come from stadt_kraft.
export function maschine(f, art, { rund, rohr, isolator }) {
  const r = lcg(40 + art);
  const niete = (x, y0, y1, z0, z1) => { for (let z = z0; z <= z1 + 0.01; z += 0.7) for (const y of [y0, y1]) f.k(x - 0.03, x + 0.03, y - 0.04, y + 0.04, z - 0.04, z + 0.04, STAHL, S.metall); };
  const warn = (x, y, z, s) => { f.dreieck([x, y, z - 0.3], [x, y, z + 0.3], [x, y + 0.5, z], GELB, S.lack, [s, 0, 0]); f.k(x - 0.012, x + 0.012, y + 0.1, y + 0.3, z - 0.035, z + 0.035, KABEL, S.lack); };
  const lampe = (x, y, z, c) => f.kugel(x, y, z, 0.09, 6, c, S.leucht);
  const gitter = (x, y0, y1, z0, z1) => { f.k(x - 0.03, x + 0.03, y0, y1, z0, z1, KABEL, S.lack); for (let y = y0 + 0.1; y < y1; y += 0.17) f.k(x - 0.08, x + 0.08, y, y + 0.05, z0 + 0.05, z1 - 0.05, HELLG, S.metall); };
  const dreck = (x, y, z0, z1, s) => { for (let i = 0; i < 9; i++) { const z = z0 + r() * (z1 - z0), h = 0.2 + r() * 0.9, b = 0.04 + r() * 0.1; f.quad([x, y - h, z - b * 0.4], [x, y - h, z + b * 0.4], [x, y, z + b], [x, y, z - b], i % 3 ? DRECK : ROST, S.putz, [s, 0, 0]); } };
  const sockel = (z0, z1) => { for (const x of [-1.35, 1.35]) f.k(x - 0.2, x + 0.2, 0, 0.3, z0, z1, STAHL, S.metall); f.k(-1.6, 1.6, 0.22, 0.34, z0, z1, STAHL, S.metall, 'u'); };
  if (art === 0) {   // cooler with two fans on top
    sockel(-4, 4); f.k(-1.5, 1.5, 0.34, 2.3, -3.8, 3.8, F('#5c8f94'), S.lack, 'u', 0.12);
    for (const z of [-1.9, 1.9]) { f.zyl(0, z, 2.3, 2.75, 1.35, 1.35, 18, HELLG, S.metall, ''); f.zyl(0, z, 2.31, 2.34, 1.3, 1.3, 18, KABEL, S.lack, 'u'); for (let i = 0; i < 6; i++) f.in(0, 2.45, z, i * 1.047, () => f.quad([0.2, 0, -0.1], [1.2, 0.12, -0.35], [1.2, 0.12, 0.15], [0.2, 0, 0.1], STAHL, S.metall, [0, 1, 0])); f.zyl(0, z, 2.35, 2.6, 0.22, 0.22, 10, GELB, S.lack); for (let i = 0; i < 5; i++) f.stab([-1.35, 2.76, z - 1 + i * 0.5], [1.35, 2.76, z - 1 + i * 0.5], 0.05, STAHL, S.metall); }
    for (const s of [-1, 1]) { for (const z of [-2.7, -0.5, 1.7]) gitter(s * 1.52, 0.6, 2, z, z + 1.2); niete(s * 1.52, 0.45, 2.18, -3.6, 3.6); warn(s * 1.53, 1.1, 3.2, s); dreck(s * 1.525, 2.28, -3.7, 3.7, s); }
    lampe(1.55, 2, -3.3, GRUEN);
  } else if (art === 1) {   // transformer with radiator fins and three bushings
    sockel(-3, 3); f.k(-1, 1, 0.34, 2.4, -2.6, 2.6, F('#8a9a5e'), S.lack, 'u', 0.14); f.k(-1.12, 1.12, 2.4, 2.55, -2.72, 2.72, F('#77864e'), S.lack, '', 0.05);
    for (const s of [-1, 1]) for (let i = 0; i < 11; i++) f.k(s * 1.05, s * 1.55, 0.6, 2.15, -2.2 + i * 0.42, -2.08 + i * 0.42, F('#6f7f4a'), S.lack);
    for (const z of [-1.6, 0, 1.6]) { isolator(f, [0, 2.55, z], [0, 3.7, z], 0.26, 6, '#8a4a3a'); f.kugel(0, 3.8, z, 0.14, 6, GELB, S.metall); }
    rund(f, [-0.8, 2.95, 2.9], [0.8, 2.95, 2.9], 0.36, 0.36, 12, F('#8a9a5e'), S.lack); f.stab([0, 2.5, 2.9], [0, 2.95, 2.9], 0.15, STAHL, S.metall);
    for (const s of [-1, 1]) { warn(s * 1.01, 1.2, 2.45, s); dreck(s * 1.008, 0.95, -2.5, 2.5, s); }
    f.k(-0.5, 0.5, 1, 2, -2.66, -2.6, HELLG, S.lack); lampe(-0.25, 1.75, -2.7, GELB); lampe(0.25, 1.75, -2.7, GRUEN);
  } else if (art === 2) {   // cabinet left open for repair: coils, cables, the door leaning against it
    sockel(-3.6, 3.6); f.k(-1.4, -0.2, 0.34, 3, -3.4, 3.4, F('#d98a3c'), S.lack, 'u', 0.1); f.k(-0.2, 1.3, 0.34, 0.6, -3.4, 3.4, F('#d98a3c'), S.lack, 'u'); f.k(-0.2, 1.3, 2.75, 3, -3.4, 3.4, F('#d98a3c'), S.lack, '', 0.06);
    for (const z of [-3.4, -1.2, 1.1, 3.2]) f.k(-0.2, 1.3, 0.6, 2.75, z, z + 0.2, F('#c87a30'), S.lack);
    for (const z of [-2.2, -0.05]) for (const y of [1, 1.9]) { rund(f, [0.5, y - 0.3, z], [0.5, y + 0.3, z], 0.4, 0.4, 10, F('#b87340'), S.metall); for (let i = 0; i < 4; i++) rund(f, [0.5, y - 0.24 + i * 0.16, z], [0.5, y - 0.18 + i * 0.16, z], 0.45, 0.45, 10, KABEL, S.lack, false); }
    for (let i = 0; i < 9; i++) { const z = 1.45 + i * 0.19, c = [ROT, GELB, F('#3f9dff'), KABEL][i % 4]; let p = [0, 2.7, z]; for (let k = 1; k <= 4; k++) { const q = [0.3 + r() * 0.9, 2.7 - k * 0.5, z + (r() - 0.5) * 0.5]; f.stab(p, q, 0.06, c, S.lack); p = q; } }
    f.mit(new f.m.constructor().makeRotationZ(0.3).setPosition(2.05, 0, 0), () => { f.k(-0.06, 0.06, 0, 2.3, -3.2, -1.3, F('#e79a4c'), S.lack, '', 0.02); warn(0.07, 1.3, -2.25, 1); });
    f.k(1.5, 2.1, 0, 0.35, 0.4, 1.2, ROT, S.lack, 'u', 0.05); f.stab([1.55, 0.4, 1.8], [2.2, 0.06, 2.6], 0.08, HELLG, S.metall); lampe(0, 2.9, 3.45, LICHT);
  } else if (art === 3) {   // pump set: motor, coupling, pump housing, wheel and pipes
    sockel(-4, 4); rund(f, [0, 1.5, -3.5], [0, 1.5, -0.8], 1.05, 1.05, 16, F('#c8553f'), S.lack); for (let i = 0; i < 9; i++) rund(f, [0, 1.5, -3.2 + i * 0.26], [0, 1.5, -3.1 + i * 0.26], 1.18, 1.18, 16, F('#93402f'), S.lack, false);
    f.k(-0.7, 0.7, 0.34, 0.9, -3, -1.2, STAHL, S.metall); rund(f, [0, 1.5, -0.8], [0, 1.5, 0.3], 0.35, 0.35, 10, HELLG, S.metall); f.k(-0.5, 0.5, 1.45, 2.15, -0.7, 0.2, GELB, S.lack, 'u', 0.08);
    rund(f, [0, 1.5, 0.3], [0, 1.5, 1.5], 1.25, 1.25, 18, PETROL, S.lack); rund(f, [0, 1.5, 1.5], [0, 1.5, 1.75], 1.4, 1.4, 18, STAHL, S.metall); f.k(-0.6, 0.6, 0.34, 0.6, 0.4, 1.5, STAHL, S.metall);
    rohr(f, [[0, 2.6, 0.9], [0, 3.3, 0.9], [0, 3.3, 3], [0, 0.2, 3]], 0.38, '#2f9a98', 10); rohr(f, [[0, 1.5, 1.7], [0, 1.5, 2.3], [1.3, 1.5, 2.3], [1.3, 0.2, 2.3]], 0.3, '#ffc63e', 10);
    for (let i = 0; i < 8; i++) { const a = i * 0.785; f.stab([0.45, 3.3, 1.9], [0.45, 3.3 + Math.sin(a) * 0.55, 1.9 + Math.cos(a) * 0.55], 0.06, ROT, S.lack); f.stab([0.45, 3.3 + Math.sin(a) * 0.55, 1.9 + Math.cos(a) * 0.55], [0.45, 3.3 + Math.sin(a + 0.785) * 0.55, 1.9 + Math.cos(a + 0.785) * 0.55], 0.09, ROT, S.lack); }
    for (let i = 0; i < 6; i++) f.kugel((r() - 0.5) * 0.5, 3.8 + i * 0.35, 3 + (r() - 0.5) * 0.4, 0.18 + i * 0.05, 6, F('#fbf0ea'), S.stoff, 0.8);
    warn(1.07, 1.3, -2.2, 1); warn(-1.07, 1.3, -2.2, -1);
  } else {   // two pressure vessels and a control desk
    sockel(-4, 4); for (const [z, h] of [[-2.5, 3], [-0.2, 2.5]]) { f.zyl(0, z, 0.34, h, 1.05, 1.05, 16, WEISS, S.lack, 'u'); f.kugel(0, h, z, 1.05, 14, WEISS, S.lack, 0.45); for (const y of [0.9, h - 0.5]) f.zyl(0, z, y, y + 0.14, 1.09, 1.09, 16, ROT, S.lack, ''); f.zyl(0, z, h + 0.4, h + 0.75, 0.14, 0.14, 8, STAHL, S.metall); for (const s of [-1, 1]) f.kugel(s * 1.1, 1.8, z, 0.2, 8, KABEL, S.lack); warn(1.08, 1.05, z, 1); dreck(1.07, h - 0.6, z - 0.5, z + 0.5, 1); }
    rohr(f, [[0, 3.6, -2.5], [0, 3.6, -0.2], [0, 3.1, -0.2]], 0.16, '#d98a3c', 8); rohr(f, [[0, 1.2, 0.8], [0, 1.2, 1.8], [0, 0.34, 1.8]], 0.28, '#2f9a98', 8);
    f.k(-1.2, 1.2, 0.34, 1.8, 2.2, 3.8, F('#4a6a88'), S.lack, 'u', 0.1); for (const s of [-1, 1]) { f.k(s * 1.2, s * 1.23, 1, 1.6, 2.4, 3.6, KABEL, S.lack); for (let i = 0; i < 5; i++) lampe(s * 1.25, 1.45, 2.6 + i * 0.22, [GRUEN, GRUEN, GELB, LICHT, GRUEN][i]); gitter(s * 1.22, 0.5, 0.85, 2.5, 3.5); niete(s * 1.21, 0.42, 1.72, 2.3, 3.7); }
  }
}
