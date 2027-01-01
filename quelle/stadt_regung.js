// What moves (Justin, 31.12., section 2): one wind over the city, animals, small works of the houses. All subtle.
// Most of it is moved by the graphics card (Bewegt of brooklynriss.js); only the animals are stepped here.
import { AYDIN } from './stadt_s9raeume.js';
import * as THREE from 'three';
import { Bewegt, Dunst, B } from './brooklynriss.js';
import { Form, F, S, lcg } from './brooklynform.js';
import { WIND } from './material.js';
import { beimBlick, jedesBild } from './sicht.js';
import { stadtplan, hoeheBei, ARTEN } from './stadtplan.js';
import { SCHAUKEL } from './stadt_heightshoefe.js';
import { UFER_BAEUME, pierRand, B as UFER_B } from './stadt_ufer.js';
import { HAUS_GA } from './stadt_grandavenue.js';
import { SPUREN } from './stadt_spuren_plan.js';
import { MASTEN_L, boden } from './stadt_spuren.js';
import { sonderHaus, fensterMitte } from './stadt_geschichten.js';
import { WAESCHE, waescheP, KUECHE, TROPF } from './stadt_hof.js';
import { wunderBewegt } from './stadt_wunder.js';

const FELD = 90, WEIT = { kartoffel: 30, niedrig: 45, mittel: 70, hoch: 110 };
const LAUBF = ['#e9a52c', '#cf7a22', '#f0c04a', '#a8501e', '#c4602a'], EISEN = '#26333a', PETROL = '#1f5a5e';
// a leaf with an outline and a curled tip, not a square card (audit F7)
const blatt = (f, x, y, z, s, c) => { const p = (u, v, h = 0) => [x + u * s * 0.75, y + h * s, z + v * s * 0.75]; for (const n of [1, -1]) f.quad(p(-1, 0), p(-0.45, 0.6 * n, 0.14), p(0.35, 0.42 * n, 0.14), p(1.15, 0, 0.22), F(c, n > 0 ? 1 : 0.86), S.stoff, [0, 1, 0]); };

// ---- what the wind does
function baeume(dazu) {   // single leaves falling from the crowns, more where the tree is red or gold
  const P = stadtplan(), B_ = [...P.dinge.filter((d) => d.art === 'baum').map((d) => [d.x, d.y, d.z])];
  B_.forEach(([x, y, z], i) => { const r = lcg(900 + i); dazu(x, z, (f) => { for (let k = 0; k < 7; k++) { const p = [x + (r() - 0.5) * 3, y + 3.4 + r() * 1.6, z + (r() - 0.5) * 3]; f.weg(B.blatt, r(), 0.07 + r() * 0.05, p[1] - y - 0.05, p, () => blatt(f, ...p, 0.09 + r() * 0.05, LAUBF[r() * 5 | 0])); } }); });
}
const WEHEN = [[-92.5, -96], [-87.5, -66], [-177.5, -90], [-60, -38], [-130, 34], [-145, -52], [-117, -90], [-92, 70], [-140, 112], [3, -100], [68, -20], [66, 40]];
function laubwehen(dazu) {
  WEHEN.forEach(([x, z], i) => { const r = lcg(40 + i); dazu(x, z, (f) => { for (let k = 0; k < 14; k++) { const px = x + (r() - 0.5) * 3.5, pz = z + (r() - 0.5) * 3.5, p = [px, Math.max(hoeheBei(px, pz), x > 57 ? 0.18 : 0) + 0.04, pz]; f.weg(B.wehen, r(), 0, 3 + r() * 3, p, () => blatt(f, ...p, 0.08 + r() * 0.06, LAUBF[r() * 5 | 0])); }
    // a sheet of newspaper goes with the leaves here and there
    if (i % 2 === 0) { const p = [x + 0.6, Math.max(hoeheBei(x + 0.6, z - 0.4), x > 57 ? 0.18 : 0) + 0.06, z - 0.4]; f.weg(B.wehen, r(), 0, 4 + r() * 2, p, () => { const [u, v, w] = p; f.quad([u - 0.2, v, w - 0.14], [u + 0.2, v + 0.03, w - 0.14], [u + 0.2, v, w + 0.14], [u - 0.2, v + 0.05, w + 0.14], F('#e9e2cf'), S.stoff, [0, 1, 0]); for (let j = -1; j < 2; j++) f.quad([u - 0.16, v + 0.045, w + j * 0.07], [u + 0.13, v + 0.045, w + j * 0.07], [u + 0.13, v + 0.045, w + j * 0.07 + 0.018], [u - 0.16, v + 0.045, w + j * 0.07 + 0.018], F('#5a5660'), S.stoff, [0, 1, 0]); }); } }); });
}

// ---- things that hang, flap and swing
function haengendes(dazu) {
  // the swing on the playground that is still swinging
  { const [a, , z] = SCHAUKEL, x = a + 3.8, y = 3.5; dazu(x, z, (f) => f.weg(B.pendel, 0, 0.32, 1.9, [x, y, z], () => { for (const u of [-0.3, 0.3]) f.stab([x + u, y, z], [x + u, y - 2.85, z], 0.03, F('#c4ccd4'), S.metall); f.k(x - 0.36, x + 0.36, y - 2.9, y - 2.82, z - 0.14, z + 0.14, F('#4fc3e8'), S.stoff, '', 0.02); })); }
  // bulbs over the neighbours' corner
  for (const [art, x, z, a] of SPUREN) if (art === 'lichter') { const y = boden(x, z), c = Math.cos(a), s = Math.sin(a); dazu(x, z, (f) => {
    for (const [u, v] of MASTEN_L) { const P = Array.from({ length: 11 }, (_, i) => { const t = i / 10, lu = u * t, lv = v * t; return [x + lu * c + lv * s, y + 3.0 - 0.2 * t - Math.sin(t * 3.1416) * 0.42, z - lu * s + lv * c]; }); for (let i = 0; i < 10; i++) { const p = P[i], q = P[i + 1]; f.stab(p, q, 0.012, F('#1d1f24'), S.stoff); if (i) f.weg(B.hang, i * 0.7, 0.5, 0, p, () => f.kugel(p[0], p[1] - 0.09, p[2], 0.055, 6, F(['#ffe2a0', '#ffc07a', '#ffd394'][i % 3]), S.leucht)); } } }); }
  // washing under the second floor of some brownstones
  stadtplan().haeuser.filter((h) => ARTEN[h.art].art === 'braun').forEach((h, i) => { if (i % 6 !== 2) return; const A = ARTEN[h.art], s = h.s || 1, r = lcg(61 + i), a = 2.4 * s, b = (A.w - 0.9) * s; dazu(h.x, h.z, (f) => f.in(h.x, h.y, h.z, h.a, () => {
    const y = 5.0; f.stab([a, y, 0.45], [b, y, 0.45], 0.012, F(EISEN), S.stoff); for (const u of [a, b]) f.stab([u, y, 0], [u, y, 0.45], 0.03, F(EISEN), S.metall);
    for (let u = a + 0.15; u < b - 0.55; u += 0.62) { const w = 0.28 + r() * 0.25, hh = 0.35 + r() * 0.35, c = F(['#f4ead2', '#2f6f9a', '#d8663c', '#8fae5a', '#e86a9a'][r() * 5 | 0]); f.weg(B.hang, r() * 6, 0.55, 0, [u + w / 2, y, 0.45], () => { for (const n of [1, -1]) f.quad([u, y - hh, 0.45 + n * 0.006], [u + w, y - hh, 0.45 + n * 0.006], [u + w, y, 0.45 + n * 0.006], [u, y, 0.45 + n * 0.006], c, S.stoff, [0, 0, n]); }); }
  })); });
  // the balloon at the carousel and the buoys round the pier
  for (const [art, x, z] of SPUREN) {
    if (art === 'ballon') { const y = boden(x, z); dazu(x, z, (f) => f.weg(B.hang, 2, 0.22, 0, [x, y + 1.05, z], () => { f.stab([x, y + 1.05, z], [x + 0.12, y + 2.25, z + 0.05], 0.008, F('#f4ead2'), S.stoff); f.kugel(x + 0.13, y + 2.52, z + 0.05, 0.25, 10, F('#d8372c'), S.lack, 1.18); })); }
    if (art === 'boje') dazu(x, z, (f) => f.weg(B.schweben, x, 0, 0.09, [x, -2.45, z], () => { const y = -2.45; f.zyl(x, z, y - 0.35, y + 0.05, 0.3, 0.4, 10, F('#d8372c'), S.lack); f.zyl(x, z, y + 0.05, y + 0.3, 0.4, 0.22, 10, F('#f4ead2'), S.lack); f.zyl(x, z, y + 0.3, y + 0.75, 0.05, 0.03, 6, F(EISEN), S.metall); f.kugel(x, y + 0.8, z, 0.08, 6, F('#ffc63e'), S.leucht); }));
  }
  // flags and hanging shop signs
  for (const [x, y, z, c] of [[-10.8, 4.9, -123, '#d8372c', 0], [-164, 5.2, 108.3, '#2f8f6a', 0], [112, 4.2, 20.5, '#ffc63e', 0]]) dazu(x, z, (f) => { const by = x > 57 ? UFER_B : boden(x, z); f.zyl(x, z, by, by + y - 0.1, 0.035, 0.03, 6, F('#c4ccd4'), S.metall); f.weg(B.fahne, x, 0.16, 4.5, [x, by + y - 0.4, z], () => { for (let i = 0; i < 6; i++) for (const n of [1, -1]) f.quad([x + i * 0.22, by + y - 0.7, z + n * 0.004], [x + (i + 1) * 0.22, by + y - 0.7, z + n * 0.004], [x + (i + 1) * 0.22, by + y, z + n * 0.004], [x + i * 0.22, by + y, z + n * 0.004], F(i % 2 ? '#f4ead2' : c), S.stoff, [0, 0, n]); }); });
}

// ---- the yard behind the kiosk: washing, the kitchen curtain, the leaking pipe
function hof(dazu) {
  WAESCHE.forEach(([a, b], n) => { for (let i = 1; i < 9; i += 2) { const v = waescheP(a, b, i / 10), q = waescheP(a, b, (i + 1) / 10), c = F(['#e0452f', '#fff0d2', '#2f8fd0', '#ffc63e', '#7a4fc0'][(i + n * 2) % 5]); dazu(v[0], v[2], (f) => f.weg(B.hang, i * 1.3 + n * 2, 0.5, 0, v, () => { for (const s of [1, -1]) f.quad([v[0], v[1], v[2]], [q[0], q[1], q[2]], [q[0], q[1] - 0.7, q[2]], [v[0], v[1] - 0.7, v[2]], c, S.tuch, [0, 0, s]); })); } });
  const [x, y0, y1] = KUECHE, z = 16.9;
  dazu(x, z, (f) => f.weg(B.hang, 2.7, 0.3, 0, [x + 0.45, y1, z], () => { for (let i = 0; i < 5; i++) { const u = x + 0.6 - i * 0.11, t = i % 2 * 0.05; for (const s of [1, -1]) f.quad([u - 0.11, y0 + 0.1, z - t], [u, y0 + 0.1, z - 0.05 + t], [u, y1, z - 0.05 + t], [u - 0.11, y1, z - t], F('#e86a9a', i % 2 ? 1 : 0.85), S.stoff, [0, 0, s]); } }));
  const [tx, ty, tz] = TROPF; for (let j = 0; j < 2; j++) dazu(tx, tz, (f) => f.weg(B.tropfen, j * 0.5, 0.55, ty - 0.2, [tx, ty, tz], () => f.kugel(tx, ty, tz, 0.022, 5, F('#bfe8ff'), S.lack, 1.6)));
}

// ---- the works of the houses: fans, dripping air conditioners, one steaming manhole, lamps that are not quite right
function technik(dazu, dunst) {
  // on the brownstones, where the windows are known: a fan between two of them, a window air conditioner that drips, a lamp that flickers
  stadtplan().haeuser.filter((h) => ARTEN[h.art].art === 'braun').forEach((h, i) => {
    const A = ARTEN[h.art], k = h.s || 1, n = A.w > 8.2 ? 3 : 2, br = (A.w - 2.66) / n, mitte = (j) => 2.36 + (j + 0.5) * br, c = Math.cos(h.a), s = Math.sin(h.a), welt = (u, t) => [h.x + u * c + t * s, h.z - u * s + t * c];
    if (i % 5 === 2) { const u = (2.36 + br) * k, [x, z] = welt(u, 0.18), y = h.y + 3.0; dazu(h.x, h.z, (f) => { f.in(h.x, h.y, h.z, h.a, () => { f.k(u - 0.32, u + 0.32, 2.68, 3.32, 0, 0.14, F('#8c97a3'), S.metall, 'h', 0.03); f.k(u - 0.26, u + 0.26, 2.74, 3.26, 0.14, 0.15, F('#1d1f24'), S.stoff, 'h'); }); f.weg(B.rotor, i, 1.6, h.a, [x, y, z], () => f.in(x, y, z, h.a, () => { for (let j = 0; j < 4; j++) f.stab([0, 0, 0], [Math.cos(j * 1.571) * 0.23, Math.sin(j * 1.571) * 0.23, 0], 0.09, F('#c4ccd4'), S.metall, 0.015); })); }); }
    if (i % 4 === 1 && !sonderHaus(i)) { const u = mitte((i >> 2) % n) * k; dazu(h.x, h.z, (f) => { f.in(h.x, h.y, h.z, h.a, () => { f.k(u - 0.42, u + 0.42, 2.12, 2.56, -0.25, 0.3, F('#d8d4cc'), S.metall, 'h', 0.04); f.k(u - 0.32, u + 0.32, 2.19, 2.49, 0.3, 0.31, F('#8c97a3'), S.metall, 'h'); }); const [x, z] = welt(u - 0.3, 0.27), y = h.y + 2.1; for (let j = 0; j < 2; j++) f.weg(B.tropfen, i * 0.37 + j * 0.5, 0.6, 1.95, [x, y, z], () => f.kugel(x, y, z, 0.022, 5, F('#bfe8ff'), S.lack, 1.6)); }); }
    if (sonderHaus(i) === 'fernseher') { const u = fensterMitte(A, k, 0), [x, z] = welt(u, -0.25), y = h.y + 2.9; dazu(h.x, h.z, (f) => f.weg(B.blinken, i, 0.9, 1, [x, y, z], () => f.in(h.x, h.y, h.z, h.a, () => f.quad([u - 0.34, 2.45, -0.25], [u + 0.34, 2.45, -0.25], [u + 0.34, 2.95, -0.25], [u - 0.34, 2.95, -0.25], F('#7fb8ff'), S.leucht, [0, 0, 1])))); }
    if (i % 13 === 5 && !sonderHaus(i)) { const u = mitte(n - 1) * k, [x, z] = welt(u, -0.27), y = h.y + 3.4; dazu(h.x, h.z, (f) => f.weg(B.blinken, i, 0.23, 1, [x, y, z], () => f.in(h.x, h.y, h.z, h.a, () => f.quad([u - 0.5, 3.08, -0.27], [u + 0.5, 3.08, -0.27], [u + 0.5, 3.95, -0.27], [u - 0.5, 3.95, -0.27], F('#ffdf9f'), S.leucht, [0, 0, 1])))); }
  });
  dunst.dampf(-160.02, AYDIN.y + 1.3, -79.85, 0.09, 0.55, 5, '#e8e0e4');   // Frau Aydin's teapot
  // one manhole on Water Street steams
  dazu(-106, -38, (f) => f.zyl(-106, -38, 0.005, 0.02, 0.45, 0.45, 12, F('#3a3f48'), S.metall)); dunst.dampf(-106, 0.05, -38, 0.5, 2.4, 6);
  // light (section 7): warm on the pavement before some shop windows, cooler violet in the shaded back yards
  for (const [x, z] of [[-96.4, -12], [-96.4, 8], [-96.4, 22], [66.5, 17]]) dunst.schein(x, 0.7, z, 2.0, '#6a4214');
  for (const [x, z] of [[-60, 18], [-47, -66], [-142, -92]]) dunst.schein(x, 0.3, z, 3.2, '#1a0e3a');
  // running lights round the cinema's canopy
  { const k = HAUS_GA.kino, t = k.S[0]; for (let i = 0; i <= 30; i++) { const u = 1.4 + i * (t.l - 2.8) / 30, x = t.a[0] + t.dx * u + t.nx * 2.86, z = t.a[1] + t.dz * u + t.nz * 2.86; dunst.schein(x, k.y + 4.86, z, 0.17, '#fff0b8', 1.5, (i % 4) / 4); } }
}

// ---- animals
const netz = (f, stoff, welt, name) => { const me = new THREE.Mesh(f.geometrie(), stoff); me.name = name; me.receiveShadow = true; welt.add(me); return me; };
function katze(f) {
  const fell = '#c9772e', hell = '#f0d8b0';
  f.kugel(0, 0.17, -0.04, 0.17, 8, F(fell), S.stoff, 1.05); f.kugel(0, 0.14, 0.08, 0.11, 7, F(hell), S.stoff, 1.2); f.kugel(0, 0.41, 0.07, 0.11, 8, F(fell), S.stoff, 0.95);
  for (const s of [-1, 1]) { f.dreieck([s * 0.03, 0.49, 0.08], [s * 0.1, 0.48, 0.07], [s * 0.085, 0.59, 0.07], F(fell), S.stoff, [0, 0, 1]); f.kugel(s * 0.042, 0.43, 0.165, 0.018, 5, F('#8fd04a'), S.leucht); f.zyl(s * 0.06, 0.13, 0, 0.14, 0.03, 0.035, 6, F(hell), S.stoff); }
  f.kugel(0, 0.385, 0.17, 0.02, 5, F('#e86a7a'), S.lack);
}
function moewe(koerper, fluegel) {
  koerper.kugel(0, 0.2, 0, 0.11, 8, F('#f4f2ec'), S.stoff, 0.85); koerper.kugel(0, 0.2, -0.1, 0.08, 7, F('#c4ccd4'), S.stoff, 0.7); koerper.kugel(0, 0.33, 0.1, 0.065, 7, F('#f4f2ec'), S.stoff); koerper.stab([0, 0.32, 0.15], [0, 0.31, 0.23], 0.03, F('#f0a828'), S.lack);
  for (const s of [-0.04, 0.04]) koerper.stab([s, 0, 0], [s, 0.14, 0], 0.014, F('#f0a828'), S.lack);
  for (const n of [1, -1]) { fluegel.quad([0, n * 0.004, 0.08], [0.34, n * 0.004, 0.0], [0.46, n * 0.004, -0.12], [0, n * 0.004, -0.1], F('#c4ccd4'), S.stoff, [0, n, 0]); }
}
function eichhorn(f) {
  const c = F('#d07830'), hell = F('#f4dcb4'), busch = F('#e8a050');
  for (const [y, z, d] of [[0.11, -0.05, 0.095], [0.13, 0.02, 0.09], [0.16, 0.08, 0.072]]) f.kugel(0, y, z, d, 8, c, S.stoff);
  f.kugel(0, 0.25, 0.13, 0.072, 8, c, S.stoff); f.kugel(0, 0.235, 0.19, 0.035, 6, hell, S.stoff); f.kugel(0, 0.1, 0.07, 0.062, 6, hell, S.stoff);
  for (const s of [-1, 1]) { f.stab([s * 0.04, 0.3, 0.12], [s * 0.05, 0.37, 0.11], 0.026, c, S.stoff, 0.008); f.kugel(s * 0.045, 0.27, 0.185, 0.012, 4, F('#141418'), S.lack); for (const z of [-0.06, 0.09]) f.stab([s * 0.055, 0.09, z], [s * 0.06, 0, z + 0.02], 0.028, c, S.stoff); }
  for (const [y, z, d] of [[0.11, -0.11, 0.05], [0.14, -0.15, 0.065], [0.18, -0.175, 0.078], [0.23, -0.19, 0.086], [0.28, -0.19, 0.09], [0.33, -0.175, 0.086], [0.37, -0.145, 0.072], [0.39, -0.105, 0.055]]) f.kugel(0, y, z, d, 10, busch, S.stoff);
}

// where the cat likes to sit: on fire escapes and on the steps before a house
function katzenPlaetze() {
  const L = [];
  for (const h of stadtplan().haeuser) { const A = ARTEN[h.art], s = h.s || 1, c = Math.cos(h.a), n = Math.sin(h.a), wo = (u, t, y) => L.push({ x: h.x + u * c + t * n, y: h.y + y, z: h.z - u * n + t * c, a: h.a });
    if (A.art === 'ziegel' && A.treppe) { const k = Math.max(1, Math.round(A.w / 3.1)), m = A.treppe === 1 ? 1 : Math.floor(k / 2); wo((m * A.w / k + 0.9) * s, 0.8, 4.92); }
    else if (A.art === 'braun') wo(1.15 * s, 0.65, 1.5); }
  return L.filter((p) => p.x > -186 && p.x < 0 && p.z > -122 && p.z < 118);
}

function tiere(welt, stoff) {
  let sicht = Infinity;
  const bau = (fn) => { const f = new Form(); fn(f); return f; };
  // the cat: moves on while nobody is near
  const P = katzenPlaetze(), k = netz(bau(katze), stoff, welt, 'st_katze'), rk = lcg(77);
  const schwanz = netz(bau((f) => { let a = [0, 0, 0]; for (const b of [[0.02, -0.04, -0.12], [0.08, -0.14, -0.15], [0.12, -0.26, -0.13]]) { f.stab(a, b, 0.045, F('#c9772e'), S.stoff); a = b; } }), stoff, welt, 'st_katzenschwanz'); k.add(schwanz); schwanz.position.set(0, 0.1, -0.18);
  const setze = (p) => { k.position.set(p.x, p.y, p.z); k.rotation.y = p.a; };
  if (P.length) setze(P[P.length * 0.3 | 0]); else k.visible = false;
  // gulls on the railing of the pier
  const R = pierRand(), auf = [[3, 0.2], [3, 0.75], [4, 0.5], [6, 0.12], [6, 0.4]].map(([i, t], n) => { const a = R[i], b = R[i + 1], x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return { x, z, y: UFER_B + 1.1, a: n * 2.1, flug: 0 }; });
  const gk = new Form(), gf = new Form(); moewe(gk, gf); const moewen = auf.map((o) => { const m = netz(gk, stoff, welt, 'st_moewe'), l = netz(gf, stoff, m, 'st_fluegel'), r = netz(gf, stoff, m, 'st_fluegel'); l.position.set(0.07, 0.24, 0); r.position.set(-0.07, 0.24, 0); r.rotation.y = Math.PI; return { ...o, m, l, r }; });
  // a squirrel: over the grass to a tree, up the trunk, and down again
  const baum = UFER_BAEUME.filter(([x, z]) => x < 70 && z < 0).slice(-1)[0] || UFER_BAEUME[0], e = netz(bau(eichhorn), stoff, welt, 'st_eichhorn'); e.scale.setScalar(1.4); e.rotation.order = 'YXZ';
  let zeit = WIND.value, ort = { x: 0, y: 0, z: 0 }, eu = 0;
  beimBlick((o) => { ort = o; });
  jedesBild(() => {
    const t = WIND.value, dt = Math.min(0.1, Math.max(0, t - zeit)); zeit = t;
    if (P.length) { const d = Math.hypot(k.position.x - ort.x, k.position.z - ort.z); if (d > 45 && rk() < dt * 0.05) setze(P[rk() * P.length | 0]); k.visible = d < 60; schwanz.rotation.y = Math.sin(t * 1.3) * 0.5 * Math.max(0, Math.sin(t * 0.37)) ; }
    for (const g of moewen) {
      if (!g.flug && Math.hypot(g.x - ort.x, g.z - ort.z) < 6 && ort.y < g.y + 6) g.flug = 0.001;
      if (g.flug) { g.flug += dt; if (g.flug > 14 && Math.hypot(g.x - ort.x, g.z - ort.z) > 8) g.flug = 0; }
      const u = g.flug, hoch = u ? Math.min(1, u / 3) * Math.min(1, Math.max(0, (14 - u) / 3)) : 0, w = u * 0.9 + g.a;
      g.m.visible = Math.hypot(g.x - ort.x, g.z - ort.z) < sicht;   // three draw calls each
      g.m.position.set(g.x + Math.sin(w) * 6 * hoch, g.y + 4.5 * hoch, g.z + Math.cos(w) * 6 * hoch);
      g.m.rotation.y = hoch ? w + Math.PI / 2 : g.a + Math.sin(t * 0.4 + g.a) * 0.3;
      const s = hoch ? Math.sin(t * 9 + g.a) * 0.6 : -1.35; g.l.rotation.z = s; g.r.rotation.z = s; g.l.scale.x = g.r.scale.x = hoch ? 1 : 0.45;
    }
    { eu = (eu + dt * (Math.hypot(baum[0] - ort.x, baum[1] - ort.z) < 7 && eu % 18 < 6 ? 4 : 1)) % 18;
      const [bx, bz] = baum, y0 = UFER_B + 0.01;
      if (eu < 6) { const q = 1 - Math.min(1, eu < 2 ? eu / 4 : eu < 4 ? 0.5 : (eu - 2) / 4); e.position.set(bx - 0.25 - q * 3, y0 + (eu < 2 || eu > 4 ? Math.abs(Math.sin(eu * 11)) * 0.12 : 0), bz); e.rotation.set(0, Math.PI / 2, 0); e.visible = true; }
      else if (eu < 8.5) { e.position.set(bx - 0.22, y0 + (eu - 6) * 1.3, bz); e.rotation.set(-Math.PI / 2, Math.PI / 2, 0); e.visible = true; }
      else { e.visible = eu > 15.5; e.position.set(bx - 0.22, y0 + (18 - eu) * 1.3, bz); e.rotation.set(Math.PI / 2, Math.PI / 2, 0); } }
  });
  return (s) => { sicht = { mittel: 120, niedrig: 60, kartoffel: 35 }[s] || Infinity; };
}

export function baueRegung(welt, stoff) {
  const felder = new Map(), dazu = (x, z, fn) => { const k = Math.floor(x / FELD) + ',' + Math.floor(z / FELD); let f = felder.get(k); if (!f) felder.set(k, f = new Bewegt()); fn(f); };
  const dunst = new Dunst();
  baeume(dazu); laubwehen(dazu); haengendes(dazu); technik(dazu, dunst); hof(dazu); wunderBewegt(dazu, B);
  let mat = null; const meshes = [...felder].map(([k, f]) => { const me = f.netz(); if (mat) me.material = mat; else mat = me.material; me.name = 'st_regung_' + k; me.geometry.computeBoundingSphere(); me.geometry.boundingSphere.radius += 6; me.geometry.computeBoundingBox(); me.frustumCulled = true; me.visible = false; welt.add(me); return me; });
  welt.add(dunst.netz());
  // a few birds far above the roofs, gulls over the river
  { const f = new Bewegt(), r = lcg(8); for (const [cx, cy, cz, n, rad] of [[-90, 40, -20, 3, 9], [112, 9, 40, 5, 4]]) for (let i = 0; i < n; i++) { const p = [cx, cy, cz]; f.weg(B.vogel, i * 0.9 + r(), cy > 20 ? 0.16 : 0.24, rad, p, () => { const g = cy > 20 ? 1.0 : 0.45; for (const s of [-1, 1]) f.dreieck([cx, cy, cz - 0.15], [cx + s * g, cy, cz], [cx, cy, cz + 0.2], F(cy > 20 ? '#3a3448' : '#f4f2ec'), S.stoff, [0, 1, 0]); }); }
    const me = f.netz(); me.material = mat || me.material; me.name = 'st_voegel'; welt.add(me); }
  const tierSicht = tiere(welt, stoff);
  let weit = WEIT.hoch; beimBlick((o) => { for (const me of meshes) { const b = me.geometry.boundingBox; me.visible = Math.hypot(Math.max(b.min.x - o.x, 0, o.x - b.max.x), Math.max(b.min.z - o.z, 0, o.z - b.max.z)) < weit; } });
  return { setzeStufe(s) { weit = WEIT[s] || WEIT.hoch; tierSicht(s); } };
}
