// Small stories in the Brooklyn block: broken bus, AEGIS barriers, fallen bicycles, bags, emergency cables, places where things float,
// and high above the street the torn train and pieces of houses round the golden rift.
import * as THREE from 'three';
import { F, S, Form, lcg } from './brooklynform.js';
import { BORD, BUS_B, AEGIS_B, ANOMALIEN, RAEDER_B, TUETEN_B, KABEL_B, mitte } from './brooklynplan.js';
import { limousine } from './brooklynplatz.js';
import { flaechenrisse } from './goldriss.js';

const EISEN = '#23262b', DUNKEL = '#1c2a36';
const dreh = (x, y, z, a = 0, b = 0, c = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(b, a, c, 'YXZ')).setPosition(x, y, z);

function rad(f, x, z, r, y = r) { f.mit(dreh(x, y, z, 0, Math.PI / 2), () => { f.zyl(0, 0, -0.14, 0.14, r, r, 16, F('#1b1d20'), S.stoff, 'ou'); f.zyl(0, 0, -0.15, 0.15, r * 0.55, r * 0.5, 12, F('#a9afb2'), S.metall, 'ou'); }); }
function bus(f) {   // city bus, 11 m along x, one side torn open by the blast, a flat tyre
  const L = 5.5, B = 1.25, WEISS = F('#d9d8cf'), BLAU = F('#2b5d92'), GLAS = F(DUNKEL);
  f.k(-L, L, 0.42, 1.25, -B, B, BLAU, S.lack, 'o', 0.06); f.k(-L, L, 1.25, 2.95, -B + 0.03, B - 0.03, F('#2a2c2e'), S.putz, 'ou'); f.k(-L, L, 2.75, 3.1, -B, B, WEISS, S.lack, '', 0.12); f.k(-L + 1.5, L - 3, 3.1, 3.35, -0.9, 0.9, F('#b9bab4'), S.lack, 'u', 0.06);
  for (const s of [1, -1]) {
    for (let i = 0; i <= 8; i++) { const x = -L + i * (2 * L) / 8; f.k(Math.max(-L, x - 0.09), Math.min(L, x + 0.09), 1.2, 2.8, s > 0 ? B - 0.05 : -B, s > 0 ? B : -B + 0.05, WEISS, S.lack); }
    for (let i = 0; i < 8; i++) { const x = -L + i * (2 * L) / 8, heil = !(s > 0 && (i === 3 || i === 4 || i === 6)) && !(s < 0 && i === 2); if (heil) f.k(x + 0.09, x + 1.28, 1.3, 2.7, s > 0 ? B - 0.03 : -B, s > 0 ? B : -B + 0.03, GLAS, S.glas); else for (const [a, b, c] of [[0.09, 0.5, 0.35], [0.7, 1.28, 0.5], [0.95, 1.28, 0.9]]) f.dreieck([x + a, 1.3, s * (B - 0.02)], [x + b, 1.3, s * (B - 0.02)], [x + (a > 0.5 ? b : a), 1.3 + c, s * (B - 0.02)], GLAS, S.glas, [0, 0, s]); }
    f.k(-L, L, 0.72, 0.86, s > 0 ? B : -B - 0.02, s > 0 ? B + 0.02 : -B, F('#e3a21f'), S.lack); for (const x of [-3.6, 3.4]) { f.k(x - 0.62, x + 0.62, 0.3, 1.05, s > 0 ? B - 0.05 : -B - 0.015, s > 0 ? B + 0.015 : -B + 0.05, F('#141517'), S.stoff); rad(f, x, s * (B - 0.1), 0.48, x > 0 && s > 0 ? 0.36 : 0.48); }
  }
  f.k(-1.1, 0.7, 0.5, 1.24, B - 0.01, B + 0.05, F('#17181a'), S.stoff, 'h', 0.02); for (const [x, y, a] of [[-1.2, 1, 0.5], [0.7, 0.8, -0.4], [-0.3, 1.15, 0.1]]) f.mit(dreh(x, y, B + 0.12, 0.3, 0.4, a), () => f.k(-0.5, 0.5, -0.05, 0.05, -0.3, 0.2, BLAU, S.lack));
  f.k(L - 0.02, L + 0.03, 1.3, 2.75, -B + 0.12, B - 0.12, GLAS, S.glas); f.k(L, L + 0.05, 2.78, 3.02, -0.85, 0.85, F('#191a1c'), S.lack); f.k(L + 0.05, L + 0.06, 2.83, 2.97, -0.6, 0.6, F('#ffb44a'), S.leucht); f.k(L, L + 0.08, 0.42, 0.62, -B, B, F('#2d2f31'), S.lack, '', 0.03);
  for (const s of [1, -1]) { f.k(L, L + 0.05, 0.75, 0.98, s * 0.85 - 0.2, s * 0.85 + 0.2, F('#fff0cc'), S.leucht); f.k(-L - 0.04, -L, 0.8, 1.05, s * 0.95 - 0.12, s * 0.95 + 0.12, F('#c8281e'), S.leucht); }
  for (let i = 0; i < 7; i++) for (const s of [1, -1]) f.k(-4.2 + i * 1.25, -3.75 + i * 1.25, 1.25, 1.95, s > 0 ? 0.35 : -1.1, s > 0 ? 1.1 : -0.35, F('#c06a2c'), S.stoff, 'u', 0.05);
}
function aegis(f) {   // AEGIS road block: white shield plates on a dark frame, red warning lamps
  f.k(-1.5, 1.5, 0, 0.28, -0.42, 0.42, F('#2b3038'), S.lack, 'u', 0.05); for (const s of [1, -1]) f.quad([-1.5, 0.28, s * 0.4], [1.5, 0.28, s * 0.4], [1.42, 1.28, s * 0.12], [-1.42, 1.28, s * 0.12], F('#d9dcdf'), S.lack, [0, 0.3, s]);
  for (const s of [1, -1]) { for (const u of [-0.75, 0.25]) f.quad([u, 0.45, s * 0.36], [u + 0.28, 0.45, s * 0.36], [u + 0.68, 1.12, s * 0.17], [u + 0.4, 1.12, s * 0.17], F('#b3261e'), S.lack, [0, 0.3, s]); f.k(s * 1.46 - 0.06, s * 1.46 + 0.06, 0.2, 1.36, -0.3, 0.3, F('#2b3038'), S.lack, '', 0.03); f.zyl(s * 1.46, 0, 1.36, 1.44, 0.09, 0.09, 10, F('#191b1f'), S.metall); f.kugel(s * 1.46, 1.52, 0, 0.1, 10, F('#ff2a1c'), S.leucht); }
  f.k(-1.4, 1.4, 1.26, 1.32, -0.14, 0.14, F('#2b3038'), S.lack);
}
function fahrrad(f, farbe) {   // lies on its side, wheel in the air
  const c = F(farbe), G = F('#1c1e20'), P = { h: [-0.52, 0.34, 0], v: [0.55, 0.34, 0], t: [-0.05, 0.3, 0], s: [-0.2, 0.86, 0], l: [0.4, 0.84, 0] };
  for (const [a, b] of [['h', 't'], ['t', 's'], ['h', 's'], ['s', 'l'], ['t', 'l'], ['l', 'v']]) f.stab(P[a], P[b], 0.045, c, S.lack); f.stab(P.l, [0.36, 1, 0], 0.04, G, S.metall); f.stab([0.36, 1, -0.25], [0.36, 1, 0.25], 0.035, G, S.metall); f.k(-0.36, -0.08, 0.92, 0.97, -0.08, 0.08, G, S.stoff, '', 0.02); f.stab(P.s, [-0.22, 0.93, 0], 0.035, G, S.metall);
  for (const m of [P.h, P.v]) for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832, b = (i + 1) / 14 * 6.2832, p = (w) => [m[0] + Math.cos(w) * 0.33, m[1] + Math.sin(w) * 0.33, 0]; f.stab(p(a), p(b), 0.045, G, S.stoff); if (i % 2) f.stab(m, p(a), 0.012, F('#a9afb2'), S.metall); }
}
function tuete(f, r) { const c = F(['#d8b98a', '#e6e0d0', '#5f9a72'][r() * 3 | 0]); f.k(-0.17, 0.17, 0, 0.42, -0.11, 0.11, c, S.stoff, 'o'); for (const s of [1, -1]) f.stab([-0.07, 0.42, s * 0.1], [0.07, 0.52, s * 0.1], 0.02, F('#7a5a3a'), S.stoff); f.kugel(0.05, 0.42, 0, 0.09, 7, F('#5f8a3a'), S.stoff); for (let i = 0; i < 3; i++) f.kugel(0.3 + r() * 0.5, 0.055, (r() - 0.5) * 0.7, 0.055, 7, F(['#e4572e', '#f0a21c', '#7aa03a'][i]), S.stoff); }

export function baueGeschichten(zelle) {
  const r = lcg(41); zelle(BUS_B[0], BUS_B[1]).mit(dreh(BUS_B[0], 0.02, BUS_B[1], BUS_B[2], 0.025, 0.012), bus);
  for (const [x, z, a] of AEGIS_B) zelle(x, z).in(x, Math.abs(x - mitte(z)) < 6 || (z < -34 && z > -46) ? 0 : BORD, z, -a, aegis);
  RAEDER_B.forEach(([x, z, a], i) => zelle(x, z).mit(dreh(x, BORD + 0.06, z, a, Math.PI / 2 - 0.12), (f) => fahrrad(f, ['#c8452c', '#2f7f8a', '#d9a21f'][i % 3])));
  for (const [x, z] of TUETEN_B) zelle(x, z).in(x, BORD, z, r() * 6, (f) => tuete(f, r));
  // emergency power cables across the street, orange, with a lamp in the middle
  for (const [a, b] of KABEL_B) { const f = zelle(a[0], a[2]); let v = null; for (let i = 0; i <= 16; i++) { const u = i / 16, p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 1.3, a[2] + (b[2] - a[2]) * u]; if (v) for (const d of [0, 0.09]) f.stab([v[0], v[1] - d * Math.sin(i * 1.7), v[2] + d], [p[0], p[1] - d * Math.sin(i * 1.7 + 1.7), p[2] + d], 0.045, F(d ? '#d9641e' : EISEN), S.stoff); v = p; if (i === 8) { f.k(p[0] - 0.1, p[0] + 0.1, p[1] - 0.5, p[1] - 0.05, p[2] - 0.1, p[2] + 0.1, F(EISEN), S.lack); f.kugel(p[0], p[1] - 0.58, p[2], 0.13, 10, F('#ffd890'), S.leucht); } } }
}

// things that hang in the air over golden cracks in the ground; one mesh per place, it bobs slowly
export function baueAnomalien(stoff) {
  const g = new THREE.Group(); g.name = 'b_anomalien';
  for (const [i, A] of ANOMALIEN.entries()) {
    const f = new Form(), r = lcg(90 + i);
    if (A.taxi) f.mit(dreh(0, 1.15, 0, A.a, 0.2, 0.16), () => limousine(f, '#eda60c', true));
    else { f.mit(dreh(0.4, 1.5, 0.2, 0.6, 0.5, 0.4), () => f.k(-0.4, 0.4, -0.4, 0.4, -0.4, 0.4, F('#a8743f'), S.holz, '', 0.05)); f.mit(dreh(-0.8, 2.1, -0.4, 2, 0.8, 0.6), () => fahrrad(f, '#2f7f8a')); f.mit(dreh(0.2, 2.9, -0.5, 1, 0.4, 2), () => { f.zyl(0, 0, -0.35, 0.35, 0.24, 0.27, 12, F('#2f6b55'), S.lack, 'ou'); }); }
    for (let j = 0; j < 16; j++) { const w = r() * 6.28, R = (A.taxi ? 1.6 : 0.6) + r() * 1.7, s = 0.05 + r() * r() * 0.22; f.mit(dreh(Math.cos(w) * R, 0.4 + r() * 3, Math.sin(w) * R, r() * 6, r() * 6), () => f.k(-s, s, -s * 0.6, s * 0.6, -s * 0.8, s * 0.8, F(j % 3 ? '#7d756c' : '#a8503a'), S.putz)); }
    const me = new THREE.Mesh(f.geometrie(), stoff); me.position.set(A.x, A.y, A.z); me.castShadow = me.receiveShadow = true; me.name = 'b_anomalie'; g.add(me);
  }
  g.add(flaechenrisse(ANOMALIEN.map((A, i) => ({ x: A.x, y: A.y + 0.015, z: A.z, normal: [0, 1, 0], r: A.taxi ? 3.4 : 2.4, seed: 3 + i }))));
  return g;
}

// one car of the train; bruch: torn off at the rear, floor and seats hang out
function wagen(w, kopf, bruch) {
  const SILBER = F('#d3d6d8'), D = F(DUNKEL), ROT = F('#c9382a'), L = 9.2, h = bruch ? -L + 5.2 : -L;
  w.k(-1.5, 1.5, 0, 2.9, h, L, SILBER, S.putz, bruch ? 'h' : '', bruch ? 0 : 0.12); w.k(-1.3, 1.3, 2.9, 3.25, h + 0.1, L - 0.1, F('#bcc0c3'), S.putz, 'u', 0.2); w.k(-1.2, 1.2, -0.7, 0, h + 0.4, L - 1, F('#3a3d42'), S.putz);
  if (bruch) { const r = lcg(5); w.k(-1.42, 1.42, 0.08, 2.82, h, h + 0.4, F('#2a2622'), S.putz, 'h'); w.k(-1.35, 1.35, 0.05, 0.16, h - 1.6, h, F('#6f6a60'), S.putz); for (let i = 0; i < 26; i++) { const e = i / 26 * 6.2832, x = Math.max(-1.5, Math.min(1.5, Math.cos(e) * 2.2)), y = 1.45 + Math.max(-1.45, Math.min(1.45, Math.sin(e) * 2.2)), t = 0.3 + r() * 1.5; w.dreieck([x * 0.98, y, h], [x * 0.98 + (Math.abs(x) < 1.45 ? 0.5 : 0), y + (Math.abs(x) < 1.45 ? 0 : 0.5), h], [x * (0.9 + r() * 0.25), y + (r() - 0.5) * 0.5, h - t], SILBER, S.putz); } for (let i = 0; i < 5; i++) w.stab([-1 + i * 0.5, 0.3 + r() * 2, h], [-1 + i * 0.5 + r() * 0.6, 0.1 + r() * 2, h - 1.4 - r()], 0.06, F(EISEN), S.metall); for (const s of [-1, 1]) w.k(s > 0 ? 0.7 : -1.3, s > 0 ? 1.3 : -0.7, 0.5, 1.1, h - 1.1, h, F('#d98a2a'), S.stoff, '', 0.04); }
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? 1.5 : -1.53, x1 = s > 0 ? 1.53 : -1.5; w.k(x0, x1, 0.55, 0.72, h + 0.1, L - 0.1, ROT, S.putz);
    for (let i = 0; i < 14; i++) { const u = -L + 0.7 + i * 1.29, t = i % 4 === 2; if (u < h + 0.1) continue; w.k(x0 + s * 0.01, x1 + s * 0.01, t ? 0.1 : 1.3, 2.4, u, u + 0.95, t ? F('#a3a9ad') : D, t ? S.putz : S.glas); if (t) w.k(x0 + s * 0.02, x1 + s * 0.02, 1.3, 2.3, u + 0.15, u + 0.8, D, S.glas); }
    for (const g of [-L + 2.6, L - 2.6]) if (g > h) for (const o of [-0.9, 0.9]) w.mit(dreh(s, -0.8, g + o, 0, 0, Math.PI / 2), () => w.zyl(0, 0, -0.1, 0.1, 0.45, 0.45, 10, F('#4a4038'), S.metall, 'ou'));
  }
  if (kopf) { for (const s of [-1, 1]) { w.k(s > 0 ? 0.45 : -1.2, s > 0 ? 1.2 : -0.45, 1.3, 2.4, L, L + 0.03, D, S.glas); w.k(s - 0.16, s + 0.16, 0.75, 1.0, L, L + 0.05, F('#fff0c8'), S.leucht); } w.k(-0.38, 0.38, 0.1, 2.4, L, L + 0.03, F('#a3a9ad'), S.putz); w.k(-1.45, 1.45, 0.5, 0.72, L, L + 0.02, ROT, S.putz); w.k(-0.5, 0.5, 2.5, 2.8, L, L + 0.04, F('#ffb44a'), S.leucht); }
}
// a corner of a brick house ripped out: walls with windows, floors sticking out, broken edges
function hausteil(f, r, w, n, farbe) {
  const d = w * 0.7, H = 3.2, c = F(farbe), st = F('#d9c3a0');
  for (let s = 0; s < n; s++) {
    const y = s * H, a = -w / 2 + r() * w * 0.16 * (s + 0.3), b = w / 2 - r() * w * 0.2 * (n - s); f.k(a, b, y, y + H, d / 2 - 0.4, d / 2, c, S.ziegel); f.k(a, a + 0.4, y, y + H, -d / 2 + r() * d * 0.4, d / 2, c, S.ziegel); f.k(a, b + 0.5 + r(), y - 0.18, y + 0.08, -d / 2 + r() * d * 0.3, d / 2 - 0.2, F('#8d7f6c'), S.putz);
    const m = Math.max(1, Math.round((b - a) / 2.8)); for (let i = 0; i < m; i++) { const x = a + (i + 0.5) * (b - a) / m; f.k(x - 0.6, x + 0.6, y + 0.9, y + 2.6, d / 2, d / 2 + 0.03, F('#4f7f98'), S.glas); f.k(x - 0.75, x + 0.75, y + 0.7, y + 0.9, d / 2, d / 2 + 0.16, st, S.stein); f.k(x - 0.75, x + 0.75, y + 2.6, y + 2.9, d / 2, d / 2 + 0.1, st, S.stein); }
    for (let i = 0; i < 7; i++) { const e = 0.25 + r() * 0.5, Y = y + r() * H; f.k(b - 0.1, b + e, Y, Y + 0.3 + r() * 0.5, d / 2 - 0.38, d / 2 - 0.02, c, S.ziegel); f.k(a, a + 0.36, Y, Y + 0.3 + r() * 0.6, -d / 2 - e + r(), -d / 2 + d * 0.4, c, S.ziegel); }
  }
  for (let i = 0; i < 8; i++) { const x = -w / 2 + r() * w * 0.8, h = 0.3 + r() * 1.4; f.k(x, x + 0.4 + r(), n * H, n * H + h, d / 2 - 0.4, d / 2, c, S.ziegel); const x2 = -w / 2 + r() * w * 0.8; f.k(x2, x2 + 0.4 + r(), -0.3 - r() * 1.3, 0, d / 2 - 0.4, d / 2, c, S.ziegel); }
}
// Everything lies along the direction of the rift (goldriss.js: az 172, el 33) but in the world, so it shifts when you walk.
export function baueSchwebendes(stoff) {
  const g = new THREE.Group(), r = lcg(8); g.name = 'b_zug';
  const w = new Form();
  for (const [kopf, bruch, x, y, z, a, k, q] of [[1, 0, 44, 74, -84, 2.0, 0.02, 0.14], [0, 0, 25, 72.5, -92, 1.78, 0.14, 0.08], [0, 1, 7, 66, -98, 1.6, 0.42, -0.1], [0, 1, -20, 50, -112, -1.9, -0.35, 0.4]]) w.mit(dreh(x, y, z, a, k, q), () => wagen(w, kopf, bruch));
  // couplings and torn rails trailing behind
  for (const [a, b] of [[[1, 64, -99], [-9, 57, -104]], [[0, 65, -97.5], [-7, 55, -102]]]) { let v = null; for (let i = 0; i <= 8; i++) { const u = i / 8, p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * 5) * 1.2, a[2] + (b[2] - a[2]) * u]; if (v) w.stab(v, p, 0.16, F('#8a6f5c'), S.metall); v = p; } }
  const m = new THREE.Mesh(w.geometrie(), stoff); m.name = 'b_wagen'; g.add(m);
  const f = new Form(), farben = ['#a8452f', '#b86a48', '#8f3f30', '#c79a6c'];
  [[-34, 62, -96, 8, 3, 0.5, 0.3, 0.35], [-14, 84, -120, 9, 3, 2.6, -0.4, 0.2], [62, 58, -104, 7, 2, -0.6, 0.5, -0.5], [20, 50, -118, 6, 2, 1, 0.9, 0.4], [-50, 78, -130, 10, 4, 0.2, 0.2, -0.4], [78, 84, -130, 9, 3, -0.9, -0.3, 0.5], [2, 96, -110, 6, 2, 0.8, 2.6, 0.3]].forEach(([x, y, z, b, n, a, k, q], i) => f.mit(dreh(x, y, z, a, k, q), () => hausteil(f, r, b, n, farben[i % 4])));
  f.mit(dreh(38, 47, -110, 0.4, 0.5, 0.7), () => { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832; f.in(Math.cos(a) * 1.7, 0, Math.sin(a) * 1.7, -a, () => f.k(-0.06, 0.06, 0, 3, -0.38, 0.38, F('#9a6a42', 0.8 + (i % 4) * 0.1), S.holz)); } f.zyl(0, 0, 3, 4.3, 2, 0.1, 14, F('#6f5138'), S.dach, 'u'); });
  for (let i = 0; i < 90; i++) { const u = r(), s = 0.25 + r() * r() * 1.7; f.mit(dreh(-50 + u * 120 + (r() - 0.5) * 14, 44 + r() * 48, -92 - r() * 34, r() * 6, r() * 6), () => f.k(-s, s, -s * 0.6, s * 0.6, -s * 0.8, s * 0.8, F(i % 3 ? '#8a8078' : '#a8503a', 0.7 + r() * 0.5), S.putz)); }
  const t = new THREE.Mesh(f.geometrie(), stoff); t.name = 'b_truemmer'; g.add(t);
  return g;
}
