// Where Brooklyn's posters, boards and graffiti hang, and what tells one shop from the next (pictures: brooklynbilder.js).
import * as THREE from 'three';
import { S, F, lcg } from './brooklynform.js';
import { HAEUSER, H0, HS, lage, LAMPEN, BORD, DEPOT, AUTOS_B, LAEDEN_H, LADEN_H, anLinie } from './brooklynplan.js';
import { plakate } from './brooklynbilder.js';

const NAVY = '#283d54', EISEN = '#23262b';
const rohr = (f, P, c, d = 0.045) => { for (let i = 0; i + 1 < P.length; i++) f.stab(P[i], P[i + 1], d, F(c), S.leucht); };   // neon tube
const kreis = (x, y, z, R, a = 0, b = 6.2832, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const w = a + (b - a) * i / n; return [x + Math.cos(w) * R, y + Math.sin(w) * R, z]; });

// sign sticking out over the pavement; paint(f) draws both faces in the plane z = ±0.1
function ausleger(f, x, y, b, h, farbe, malen) {
  for (const e of [y + 0.25, y + h - 0.25]) f.stab([x, e, 0], [x, e, 0.35], 0.05, F(EISEN), S.metall);
  f.in(x, y, 0.35 + b / 2, Math.PI / 2, () => { f.k(-b / 2, b / 2, 0, h, -0.09, 0.09, F(farbe), S.lack, '', 0.05); for (const s of [0, Math.PI]) f.in(0, 0, 0, s, () => f.in(0, h / 2, 0.1, 0, malen)); });
}
const LADENZEICHEN = {
  pizza(f, w) { ausleger(f, 0.7, 4.55, 1.3, 1.5, '#1f3a2c', () => { rohr(f, [[-0.42, 0.34, 0], [0.42, 0.34, 0], [0, -0.55, 0], [-0.42, 0.34, 0]], '#5cf08a'); rohr(f, kreis(0, 0.38, 0, 0.46, 0.35, 2.8, 8), '#5cf08a'); for (const [x, y] of [[-0.14, 0.14], [0.16, 0.1], [0, -0.18]]) rohr(f, kreis(x, y, 0, 0.08, 0, 6.29, 7), '#ff5a3a', 0.035); }); },
  wascherei(f, w) { ausleger(f, 0.7, 4.55, 1.3, 1.3, '#1f8f92', () => { f.zyl(0, 0, 0, 0, 0, 0, 3, F('#fff'), S.lack, ''); rohr(f, kreis(0, 0, 0, 0.42), '#dffcff', 0.06); for (const [x, y, R] of [[-0.12, -0.08, 0.15], [0.14, -0.14, 0.1], [0.06, 0.12, 0.12]]) rohr(f, kreis(x, y, 0, R, 0, 6.29, 9), '#7fe6f0', 0.03); }); },
  buch(f, w) { ausleger(f, 0.7, 4.5, 1.4, 1.4, '#c4322c', () => { const P = [[-0.5, 0.1], [-0.22, 0.2], [-0.1, 0.52], [0.08, 0.2], [0.5, 0.3], [0.24, 0], [0.42, -0.4], [0.04, -0.2], [-0.2, -0.52], [-0.22, -0.16]]; for (let i = 0; i < P.length; i++) f.dreieck([0, 0, 0.005], [...P[i], 0.005], [...P[(i + 1) % P.length], 0.005], F('#ffd23a'), S.lack, [0, 0, 1]); rohr(f, [...P, P[0]].map((q) => [...q, 0.02]), '#fff2b8', 0.03); }); },
  musik(f, w) { ausleger(f, 0.8, 4.6, 1.5, 1.5, '#22314f', () => { f.mit(new THREE.Matrix4().makeRotationX(Math.PI / 2), () => { f.zyl(0, 0, 0, 0.03, 0.62, 0.62, 28, F('#14141c'), S.lack, 'o'); f.zyl(0, 0, 0.03, 0.04, 0.24, 0.24, 18, F('#4aa8f0'), S.lack, 'o'); f.zyl(0, 0, 0.04, 0.05, 0.05, 0.05, 8, F('#f2e2b8'), S.lack, 'o'); }); }); },
  cafe(f, w) { ausleger(f, 0.8, 4.5, 1.1, 1.15, '#5a3420', () => { f.k(-0.28, 0.18, -0.3, 0.12, 0, 0.05, F('#fbe9c8'), S.lack, 'h', 0.03); rohr(f, kreis(0.2, -0.08, 0.03, 0.12, -1.5, 1.5, 7), '#fbe9c8', 0.04); for (const x of [-0.16, 0.06]) rohr(f, [[x, 0.2, 0.02], [x + 0.05, 0.28, 0.02], [x - 0.02, 0.36, 0.02], [x + 0.03, 0.45, 0.02]], '#ffd890', 0.03); }); },
  friseur(f, w) { for (const x of [w * 0.44 - 0.62]) { f.zyl(x, 0.3, 1.3, 2.7, 0.13, 0.13, 14, F('#f6f0e4'), S.lack, ''); for (let i = 0; i < 9; i++) { const y = 1.32 + i * 0.15; for (let j = 0; j < 10; j++) { const a = j / 10 * 6.2832, b = (j + 1) / 10 * 6.2832; f.stab([x + Math.cos(a) * 0.13, y + j * 0.015, 0.3 + Math.sin(a) * 0.13], [x + Math.cos(b) * 0.13, y + (j + 1) * 0.015, 0.3 + Math.sin(b) * 0.13], 0.03, F(i % 2 ? '#d6322c' : '#2f5fb0'), S.lack, 0.06); } } for (const y of [1.2, 2.7]) f.zyl(x, 0.3, y, y + 0.14, 0.17, 0.15, 14, F('#d8a83c'), S.metall, 'ou'); f.k(x - 0.05, x + 0.05, 2.7, 2.8, 0, 0.3, F(EISEN), S.metall); } },
  rad(f, w) { for (const [x, y] of [[w * 0.2, 5.1]]) { f.stab([x, y + 0.5, 0], [x, y + 0.5, 0.5], 0.05, F(EISEN), S.metall); f.in(x, y, 0.35, 0, () => { for (const u of [-0.55, 0.55]) { const K = kreis(u, 0, 0, 0.36); for (let i = 0; i < 16; i++) f.stab(K[i], K[i + 1], 0.05, F('#1d2126'), S.stoff); for (let i = 0; i < 8; i++) f.stab([u, 0, 0], K[i * 2], 0.015, F('#c9d0d4'), S.metall); } for (const [p, q] of [[[-0.55, 0, 0], [-0.1, 0, 0]], [[-0.1, 0, 0], [-0.22, 0.52, 0]], [[-0.55, 0, 0], [-0.2, 0.46, 0]], [[-0.1, 0, 0], [0.36, 0.5, 0]], [[-0.2, 0.46, 0], [0.36, 0.52, 0]], [[0.34, 0.62, 0], [0.55, 0, 0]]]) f.stab(p, q, 0.05, F('#f0a21c'), S.lack); }); } },
  fisch(f, w) { ausleger(f, 0.8, 4.55, 1.6, 1.0, '#1f4560', () => { const K = kreis(0.08, 0, 0, 0.3, 0, 6.2832, 14).map(([x, y]) => [0.08 + (x - 0.08) * 1.6, y, 0]); rohr(f, K, '#8fe6ff'); rohr(f, [[-0.38, 0, 0], [-0.62, 0.24, 0], [-0.62, -0.24, 0], [-0.38, 0, 0]], '#8fe6ff'); rohr(f, kreis(0.32, 0.08, 0, 0.04, 0, 6.29, 6), '#ffd890', 0.025); }); },
};
function dachtafel(f, bilder, name, b, h, y) {   // billboard on a steel frame, centre x = 0, face to +z
  for (const x of [-b * 0.42, -b * 0.14, b * 0.14, b * 0.42]) { f.stab([x, y, 0], [x, y + 1.4 + h, 0], 0.13, F(NAVY), S.metall); f.stab([x, y, -2.1], [x, y + h, -0.05], 0.09, F(NAVY), S.metall); } f.k(-b / 2 - 0.12, b / 2 + 0.12, y + 1.28, y + 1.52 + h, 0.02, 0.2, F(NAVY), S.lack, '', 0.05); f.k(-b / 2, b / 2, y + 1.0, y + 1.06, 0.2, 0.9, F('#5f6f7c'), S.metall);
  bilder.push({ name, m: f.m.clone(), x: 0, y: y + 1.4 + h / 2, z: 0.215, b, h }); for (let i = 0; i < 4; i++) { const x = -b * 0.38 + i * b * 0.253; f.stab([x, y + 1.05, 0.2], [x, y + 1.2, 0.95], 0.04, F(EISEN), S.metall); f.k(x - 0.2, x + 0.2, y + 1.14, y + 1.28, 0.86, 1.04, F('#ffe2ad'), S.leucht, '', 0.02); }
}

export function bauePlakate(zelle, bilder) {
  const am = (h, fn) => { const l = lage(h), f = zelle(h.x, h.z); f.in(h.x, 0, h.z, l.a, () => fn(f, l)); }, haus = (id) => HAEUSER.find((h) => h.id === id);
  for (const h of HAEUSER) if (!h.kulisse && LADENZEICHEN[h.laden]) am(h, (f) => LADENZEICHEN[h.laden](f, h.w));
  // boards on low roofs that everybody sees from the street
  am(haus('friseur'), (f) => f.in(haus('friseur').w * 0.52, 0, -5.4, 0, () => dachtafel(f, bilder, 'tafel_bean', 10, 5, H0 + 2 * HS + 0.4)));
  am(haus('o3'), (f) => f.in(7, 0, -5, 0, () => dachtafel(f, bilder, 'tafel_helios', 11, 5.5, H0 + HS + 2.6)));
  // posters: free side walls, between shop front and corner, fire station, ends of the shops under the railway
  const seite = (id, s, fn) => am(haus(id), (f) => { const h = haus(id); f.in(s > 0 ? h.w : 0, 0, s > 0 ? 0 : -h.d, s * Math.PI / 2, () => fn(f, h)); });
  seite('bodega', 1, (f) => { plakate(bilder, f.m, 1, 12, 1.75, 0.03, ['festival', 'fizz', 'rush', 'basket', 'frau'], 3, 0.95); plakate(bilder, f.m, 7.6, 12, 2.05, 0.034, ['iron', 'taube', 'bean'], 4, 0.9); });
  seite('buch', -1, (f) => plakate(bilder, f.m, 1.2, 12, 1.8, 0.03, ['iron', 'nimbus', 'pickles', 'bunny', 'rush', 'festival'], 5, 0.95));
  seite('eckhaus', 1, (f) => { bilder.push({ name: 'goetter', m: f.m.clone(), x: 8, y: 2.1, z: 0.03, b: 9, h: 2.25 }); });
  seite('n1', 1, (f) => plakate(bilder, f.m, 1.5, 12, 1.8, 0.03, ['fizz', 'helios2', 'basket', 'taube', 'mann'], 7, 1.05)); seite('o1', -1, (f) => plakate(bilder, f.m, 2, 12, 1.8, 0.03, ['bunny', 'festival', 'nimbus', 'rush'], 8, 1.05));
  seite('e1', -1, (f) => bilder.push({ name: 'nochda', m: f.m.clone(), x: 6, y: 1.9, z: 0.03, b: 4.4, h: 2.2 }));
  { const D = DEPOT, f = zelle(D.x0, D.z0); f.in(D.x0, BORD, D.z0, -Math.PI / 2, () => { plakate(bilder, f.m, 3.9, 8.6, 1.75, 0.03, ['helios', 'fizz', 'rush', 'mann', 'basket'], 9, 0.95); plakate(bilder, f.m, 17.4, 22.2, 1.75, 0.03, ['festival', 'taube', 'iron', 'basket'], 10, 1.0); bilder.push({ name: 'brawlers', m: f.m.clone(), x: 25.1, y: 1.85, z: 0.03, b: 3.9, h: 1.95 }, { name: 'auge', m: f.m.clone(), x: 1.7, y: 1.5, z: 0.23, b: 1.3, h: 1.3 }); }); }
  // hints at the next heroes (brooklynteaser.js): where the first missions lead past
  seite('e1', -1, (f) => bilder.push({ name: 't_wick', m: f.m.clone(), x: 1.9, y: 2, z: 0.04, b: 1.8, h: 3.2 }));
  seite('eckhaus', 1, (f) => bilder.push({ name: 't_glitch', m: f.m.clone(), x: 14.4, y: 2, z: 0.04, b: 1.8, h: 3.2 }));
  { const f = zelle(37, 13); f.in(37, BORD + 0.014, 13, Math.PI, () => bilder.push({ name: 't_button', m: f.m.clone().multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)), x: 0, y: 0, z: 0, b: 1.9, h: 3.4 })); }   // chalked on the plaza
  // Mr. Pickles is looked for on every second lamp
  LAMPEN.forEach(([x, z], i) => { if (i % 2) return; const f = zelle(x, z); f.in(x, BORD, z, i * 1.1 + 1.57, () => { bilder.push({ name: i % 4 ? 'frau' : 'pickles', m: f.m.clone(), x: 0, y: 1.62, z: 0.095, b: 0.36, h: 0.54, schief: (i % 3 - 1) * 0.06 }); f.k(-0.17, 0.17, 1.36, 1.88, 0.05, 0.09, F('#d8cdb4'), S.putz); }); });
  // delivery vans carry their firm
  AUTOS_B.forEach(([typ, x, z, a], i) => { if (typ !== 'transporter') return; const f = zelle(x, z); for (const s of [0, Math.PI]) f.in(x, 0, z, a + s, () => bilder.push({ name: i % 2 ? 'tafel_bean' : 'tafel_helios', m: f.m.clone(), x: s ? 0.75 : -0.75, y: 1.62, z: 1.06, b: 2.6, h: 1.3 })); });
}

// roofs are lived on: washing, panels, tents, aerials
export function dachleben(f, h, y, r, D = {}) {
  const w = h.w, d = h.d, art = (h.w * 5 + h.n * 3 + d | 0) % 4, z = -d * 0.5;
  if (art === 0) { for (const x of [1.4, w - 1.4]) { f.stab([x, y - 0.2, z], [x, y + 1.9, z], 0.08, F('#8a5a3a'), S.holz); f.stab([x, y + 1.8, z - 0.5], [x, y + 1.8, z + 0.5], 0.06, F('#8a5a3a'), S.holz); } for (const o of [-0.4, 0.4]) { f.stab([1.4, y + 1.8, z + o], [w - 1.4, y + 1.7, z + o], 0.02, F(EISEN), S.metall); for (let x = 2; x < w - 2.2; x += 0.9 + r() * 0.5) { const c = F(['#f3ead8', '#d9583f', '#2f7f9a', '#f0b23c', '#7fae9a'][r() * 5 | 0]), b = 0.55 + r() * 0.3, l = 0.7 + r() * 0.5; for (const s of [1, -1]) f.quad([x, y + 1.76, z + o], [x + b, y + 1.76, z + o], [x + b, y + 1.76 - l, z + o + 0.06], [x, y + 1.76 - l, z + o + 0.04], c, S.tuch, [0, 0, s]); } } }
  else if (art === 1) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) f.mit(new THREE.Matrix4().makeRotationX(0.5).setPosition((D.platten || 1.8) + i * 1.9, y + 0.35, z - 1 + j * 2), () => { f.k(-0.85, 0.85, 0, 0.07, -0.55, 0.55, F('#24406e'), S.glas, '', 0.02); for (const u of [-0.42, 0, 0.42]) f.k(u - 0.012, u + 0.012, 0.07, 0.08, -0.53, 0.53, F('#c9d0d4'), S.metall); });
  else if (art === 2) { const x = w * 0.4, c = F('#2f7fb0'), P = [[-1.6, 0], [0, 1.7], [1.6, 0]]; for (let i = 0; i < 2; i++) for (const s of [1, -1]) f.quad([x + P[i][0], y - 0.2 + P[i][1], z - 1.4], [x + P[i + 1][0], y - 0.2 + P[i + 1][1], z - 1.4], [x + P[i + 1][0], y - 0.2 + P[i + 1][1], z + 1.4], [x + P[i][0], y - 0.2 + P[i][1], z + 1.4], i ? c : F('#e0702a'), S.tuch, [(i ? 1 : -1) * s, s, 0]); for (let i = 0; i < 3; i++) f.k(x + 2 + i * 0.7, x + 2.6 + i * 0.7, y - 0.25, y + 0.25 + (i % 2) * 0.3, z - 0.3, z + 0.3, F(['#a8743f', '#3f6f8a', '#b9583a'][i]), S.holz, 'u', 0.03); }
  for (let i = 0; i < 2; i++) { const x = 1 + r() * (w - 2), q = -1.5 - r() * (d - 4), l = 1.4 + r() * 1.6; if (D.haube) continue; f.stab([x, y - 0.2, q], [x, y + l, q], 0.05, F(EISEN), S.metall); for (let j = 0; j < 3; j++) f.stab([x - 0.45 + j * 0.1, y + l - 0.1 - j * 0.28, q], [x + 0.45 - j * 0.1, y + l - 0.1 - j * 0.28, q], 0.03, F(EISEN), S.metall); }
}
