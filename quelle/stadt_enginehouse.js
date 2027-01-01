// The picture of Engine House 09 (data, rules and what one bumps into: wohnung.js): the closed fire house on Station Street with
// its two red bay doors, the hall, the bunk room and the roof. The house is part of the city (stadtteile.js), bought or not; what
// changes (windows, sale board, what a hero leaves) is built with the other flats (wohnung_bild.js). Light: raumlicht.js.
// Frame: x along the front, z < 0 inwards, y 0 = hall floor.
import * as THREE from 'three';
import { Form, S, F } from './brooklynform.js';
import { WAND, GLATT } from './stadtfern.js';
import { schrift } from './schrift.js';
import { ohne } from './kollision.js';
import { TAFELN, satz, grund, tafelNetz } from './stadt_ga_tafeln.js';
import { WOHNUNGEN, planEngine, treppen } from './wohnung.js';

const PI = Math.PI, EISEN = '#23262b', HOLZ = '#5a3a28', HELL = '#a9764a', CREME = '#e8ddc0', ROHR = '#aeb2ac', GOLD = '#d8a648', ROT = '#a83428', ZIEGEL = '#9a4230', PUTZ = '#b9ad98', SPIND = '#7a3a30';
const W = () => WOHNUNGEN.engine;
// a place in the world of a place in the frame of the house
const welt = (x, z) => { const s = W().s; return [s.a[0] + s.dx * x + s.nx * z, s.a[1] + s.dz * x + s.nz * z]; };
const tafel = (T, f, name, x, y, z, b, h) => T.push({ name, m: f.m.clone(), x, y, z, b, h });

Object.assign(TAFELN, {
  e_name: [768, 96, (x, w, h) => { grund(x, w, h, '#e8ddc0', '#7a2520'); satz(x, 'ENGINE HOUSE  09', w * 0.94, h, { c: '#7a2520', gr: 66, dick: 900 }); }],
  e_karte: [512, 320, (x, w, h) => {   // the old dispatch map: yellowed, the district's streets, pins and crossed-out calls
    grund(x, w, h, '#d8c48c', '#5a3a20'); x.strokeStyle = '#8a6a48'; for (let i = 1; i < 6; i++) { x.lineWidth = i % 2 ? 9 : 4; x.beginPath(); x.moveTo(i * w / 6, 52); x.lineTo(i * w / 6 + (i % 3) * 14 - 14, h - 14); x.moveTo(14, 52 + i * 44); x.lineTo(w - 14, 40 + i * 46); x.stroke(); }
    ['#c8302c', '#c8302c', '#1f5a78', '#c8302c', '#e8a03a', '#1f5a78', '#c8302c'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(56 + (i * 149) % 400, 80 + (i * 97) % 210, 8, 0, 7); x.fill(); });
    satz(x, 'ENGINE 9 · FIRST DUE AREA', w, 40, { y: 28, c: '#4a2a18', gr: 30 }); }],
  e_ehre: [256, 192, (x, w, h) => { grund(x, w, h, '#3a2a22', '#d8a648'); satz(x, 'OUR CREW', w, 30, { y: 24, c: '#e8ddc0', gr: 24 }); for (let i = 0; i < 6; i++) { const a = 20 + (i % 3) * 76, b = 46 + Math.floor(i / 3) * 70; x.fillStyle = '#c9b488'; x.fillRect(a, b, 64, 58); x.fillStyle = '#5a4636'; x.beginPath(); x.arc(a + 32, b + 24, 13, 0, 7); x.fill(); x.fillRect(a + 14, b + 38, 36, 20); } }],
});

// ---- outside
function aussen(f, T) {
  const w = W(), D = w.dach2, ziegel = F(ZIEGEL), stein = F('#c9bda4');
  const wand = (ax, az, bx, bz, loecher = []) => { const l = Math.hypot(bx - ax, bz - az); f.in(ax, 0, az, Math.atan2(-(bz - az), bx - ax), () => { f.wand(l, -w.boden, D, loecher, ziegel, S.ziegel); for (const q of loecher) f.laibung(q, 0.3, stein, S.stein); }); };
  const vorn = [...w.luken.map(([a, b, u, o]) => [a, b, u + w.oben, o + w.oben]), w.lukeUnten];
  wand(0, 0, 14, 0, vorn); wand(14, 0, 14, -10); wand(14, -10, 0, -10); wand(0, -10, 0, 0);
  // cornice, the band between the floors, the parapet
  f.k(-0.2, 14.2, D - 0.05, D + 0.02, 0, 0.22, stein, S.stein); f.k(-0.1, 14.1, w.oben - 0.25, w.oben, 0, 0.1, stein, S.stein, 'h');
  for (const [a, b, c, d] of [[0, 14, -0.15, 0.02], [0, 14, -10.02, -9.85], [-0.02, 0.15, -9.85, -0.15], [13.85, 14.02, -9.85, -0.15]]) { f.k(a, b, D, D + 0.95, c, d, ziegel, S.ziegel, 'u'); f.k(a - 0.04, b + 0.04, D + 0.95, D + 1.05, c - 0.04, d + 0.04, stein, S.stein, 'u'); }
  // two red roller doors: paint gone to rust at the foot, one dented slat, a stone frame each
  for (const [x, t] of [[0.7, 0], [4.3, 1]]) {
    f.k(x - 0.18, x + 3.18, 3.4, 3.7, 0, 0.14, stein, S.stein, 'h', 0.02); for (const u of [x - 0.18, x + 3]) f.k(u, u + 0.18, -w.boden, 3.4, 0, 0.12, stein, S.stein, 'hu', 0.02);
    for (let i = 0; i < 9; i++) f.k(x, x + 3, -w.boden + 0.02 + i * 0.39, -w.boden + 0.39 + i * 0.39, 0, 0.06 + (t && i === 2 ? 0.03 : 0), F(i === 0 ? '#6a3a26' : ROT, 0.86 + ((i * 5 + t) % 4) * 0.07), S.lack, 'h', 0.015);
    for (let i = 0; i < 4; i++) f.k(x + 0.3 + i * 0.68, x + 0.8 + i * 0.68, 2.45, 2.75, 0.06, 0.075, F('#2a3a4a'), S.lack, 'h');
    f.k(x + 1.35, x + 1.65, 0.9, 1.0, 0.06, 0.13, F(ROHR), S.metall);
  }
  // the side door with its little roof, a red lamp, the call bell, the sign over the bays
  const [tx] = w.tuer;
  f.k(tx - 0.58, tx + 0.58, -w.boden, 2.3, 0, 0.07, F('#3a4a3a'), S.lack, 'h', 0.02); f.kugel(tx - 0.4, 1.0, 0.11, 0.045, 7, F(GOLD), S.metall); f.k(tx - 0.8, tx + 0.8, 2.45, 2.55, 0, 0.6, F(EISEN), S.metall, '', 0.02);
  f.zyl(tx + 0.85, 0.16, 2.1, 2.34, 0.09, 0.07, 9, F('#ff5a3a'), S.leucht); f.kugel(tx - 0.95, 2.05, 0.12, 0.16, 10, F('#b8892f'), S.metall);
  f.k(1.9, 6.1, 3.76, 4.02, 0, 0.1, F(HOLZ), S.holz, 'h'); tafel(T, f, 'e_name', 4.0, 3.9, 0.11, 4.0, 0.46);
  // rain pipes, a cracked patch of render, weeds at the foot
  for (const x of [0.25, 13.75]) f.stab([x, -w.boden, 0.14], [x, D, 0.14], 0.1, F('#5f6668'), S.metall);
  for (const [x, y, b, h] of [[8.1, 0.2, 1.1, 0.7], [9.2, 3.2, 0.8, 0.5], [13.2, 6.9, 0.5, 0.4]]) f.k(x, x + b, y, y + h, 0, 0.012, F(PUTZ, 0.85), S.putz, 'h');
  for (let i = 0; i < 16; i++) { const x = 0.2 + (i * 2.71) % 13.6; if (x > 10.2 && x < 11.8) continue; f.kugel(x, -w.boden + 0.06, 0.14 + (i % 3) * 0.05, 0.05 + (i % 3) * 0.025, 6, F(i % 2 ? '#5a7a34' : '#7a8a3a'), S.gras, 0.8); }
  // the flag pole bracket, empty
  f.stab([9.3, 4.6, 0], [9.3, 5.2, 1.1], 0.05, F(ROHR), S.metall);
}

// a locker with its door ajar (open) or shut
function spind(f, x0, x1, z0, z1, h, auf) {
  f.k(x0, x1, 0, h, z0, z0 + 0.05, F(SPIND, 0.6), S.metall, 'u'); for (const x of [x0, x1 - 0.03]) f.k(x, x + 0.03, 0, h, z0, z1, F(SPIND), S.lack, 'u'); f.k(x0, x1, h - 0.04, h, z0, z1, F(SPIND), S.lack); f.k(x0, x1, 1.55, 1.58, z0, z1 - 0.04, F(SPIND, 0.8), S.metall);
  f.in(x0 + 0.02, 0, z1, auf ? -1.9 : 0, () => { f.k(0, x1 - x0 - 0.05, 0.08, h - 0.08, 0, 0.025, F(SPIND, 1.12), S.lack, '', 0.008); for (let i = 0; i < 3; i++) f.k(0.14, x1 - x0 - 0.2, h - 0.36 + i * 0.07, h - 0.33 + i * 0.07, 0.025, 0.03, F(EISEN), S.metall); });
}

// ---- the hall
function halle(f, T) {
  const w = W(), M = w.moebel, [x0, x1, z0, z1] = w.raum, D = w.decke;
  // concrete floor in slabs, the two bays painted on it, oil
  for (let x = x0, i = 0; x < x1 - 0.01; x += 1.675, i++) for (let z = z0, j = 0; z < z1 - 0.01; z += 1.88, j++) f.k(x, Math.min(x + 1.665, x1), -0.05, 0.002, z, Math.min(z + 1.87, z1), F('#8a867e', 0.86 + ((i * 3 + j * 5) % 5) * 0.06), S.stein, 'u');
  for (const x of [0.6, 3.85, 4.15, 7.4]) f.k(x, x + 0.09, 0.002, 0.006, -7.6, -0.6, F('#d8b43a'), S.lack, 'u');
  for (const [x, z, R] of [[2.1, -3.4, 0.5], [2.5, -4.3, 0.22], [5.9, -2.6, 0.36]]) f.zyl(x, z, 0.002, 0.008, R, R, 11, F('#3a3438'), S.lack);
  for (const x of [1.2, 2.9, 4.8, 6.5]) f.k(x, x + 0.3, 0, 0.14, -7.5, -7.25, F('#2a2a30'), S.stoff, 'u', 0.05);   // wheel chocks
  // walls inside (old cream over a red dado) and the ceiling with its beams
  const wand = (ax, az, bx, bz, loecher = []) => { const l = Math.hypot(bx - ax, bz - az); f.in(ax, 0, az, Math.atan2(-(bz - az), bx - ax), () => { f.wand(l, 0, 1.3, loecher, F('#8a3a30'), S.lack); f.wand(l, 1.3, D, loecher, F(PUTZ), S.putz); f.k(0, l, 1.28, 1.34, 0, 0.03, F(HOLZ), S.holz, 'h'); }); };
  const [a, b, u, o] = w.lukeUnten;
  wand(x0, z0, x1, z0); wand(x1, z0, x1, z1); wand(x1, z1, x0, z1, [[x1 - b, x1 - a, u, o]]); wand(x0, z1, x0, z0);
  for (const q of ohne(w.raum, [w.lochPfahl, w.lochUnten])) f.k(q[0], q[1], D - 0.02, D, q[2], q[3], F('#8a8070'), S.putz, 'o');
  for (const x of [2.4, 4.8, 9.6, 12.0]) f.k(x, x + 0.22, D - 0.26, D - 0.02, -7.4, z1, F(HOLZ, 0.8), S.holz, 'o');
  // the bay doors seen from inside, their rails
  for (const x of [0.7, 4.3]) { for (let i = 0; i < 9; i++) f.k(x, x + 3, i * 0.37, 0.355 + i * 0.37, z1 - 0.06, z1, F('#7a3226', 0.85 + (i % 3) * 0.08), S.metall, 'v', 0.01); for (const q of [x - 0.06, x + 3.02]) { f.k(q, q + 0.05, 0, 3.4, z1 - 0.1, z1, F('#4a5058'), S.metall); f.stab([q, 3.4, z1 - 0.08], [q, 3.7, -2.6], 0.05, F('#4a5058'), S.metall); } }
  // side door inside
  const [tx] = w.innen; f.k(tx - 0.56, tx + 0.56, 0, 2.3, z1 - 0.05, z1, F('#3a4a3a'), S.lack, 'v', 0.02); f.kugel(tx + 0.4, 1.0, z1 - 0.09, 0.045, 7, F(GOLD), S.metall);
  // the lockers, most doors open, nothing in them but one forgotten helmet and a pair of boots
  { const [a0, a1, c, d, h] = M.spinde, n = 7, br = (a1 - a0) / n; for (let i = 0; i < n; i++) spind(f, a0 + i * br + 0.01, a0 + (i + 1) * br - 0.01, c, d, h, [1, 2, 4].includes(i));
    f.kugel(a0 + br * 1.5, 1.7, c + 0.3, 0.17, 10, F('#c4322c'), S.lack, 0.11); f.k(a0 + br * 1.5 - 0.22, a0 + br * 1.5 + 0.22, 1.58, 1.62, c + 0.1, c + 0.52, F('#8a2a22'), S.lack);
    for (const x of [0.12, 0.34]) f.k(a0 + br * 4 + x, a0 + br * 4 + x + 0.15, 0, 0.34, c + 0.1, c + 0.42, F('#2a241e'), S.stoff, 'u', 0.05); }
  // the dispatch maps and the crew's pictures
  f.k(0.6, 3.8, 2.3, 3.5, z0, z0 + 0.04, F(HOLZ), S.holz, 'h', 0.02); tafel(T, f, 'e_karte', 2.2, 2.9, z0 + 0.045, 3.0, 1.1);
  f.in(x1 - 0.02, 0, -8.0, -PI / 2, () => tafel(T, f, 'e_ehre', 0, 2.2, 0.02, 1.4, 1.05));
  // the workbench with its board of tools, a vice, a red tool chest
  { const [a0, a1, c, d, h] = M.werkbank; f.k(a0, a1, h - 0.09, h, c, d, F(HELL), S.holz, '', 0.015); for (const x of [a0 + 0.04, a1 - 0.12]) for (const z of [c + 0.04, d - 0.12]) f.k(x, x + 0.08, 0, h - 0.09, z, z + 0.08, F(EISEN), S.metall, 'u'); f.k(a0, a1, 1.2, 2.2, c, c + 0.04, F('#9a7a4a'), S.holz, 'h');
    for (let i = 0; i < 8; i++) { const x = a0 + 0.18 + i * 0.29; f.stab([x, 2.0, c + 0.07], [x, 1.5 + (i % 3) * 0.12, c + 0.07], 0.035, F(i % 3 ? ROHR : ROT), S.metall); f.k(x - 0.05, x + 0.05, 1.98, 2.08, c + 0.04, c + 0.08, F(EISEN), S.metall); }
    f.k(a0 + 0.2, a0 + 0.42, h, h + 0.2, d - 0.24, d - 0.04, F('#3a5a6a'), S.metall, '', 0.03); f.k(a1 - 0.75, a1 - 0.15, h, h + 0.3, c + 0.1, c + 0.45, F(ROT), S.lack, '', 0.03); }
  // the common kitchen: counter, stove, an enormous pot, the long table with two benches
  { const [a0, a1, c, d, h] = M.kueche; f.k(a0 + 0.05, a1, 0, h - 0.06, c, d, F('#5a6a62'), S.lack, 'u', 0.02); f.k(a0, a1, h - 0.06, h, c, d, F(ROHR), S.metall, '', 0.01); for (let i = 0; i < 4; i++) { const z = c + 0.1 + i * 0.82; f.k(a0 + 0.02, a0 + 0.05, 0.12, h - 0.16, z, z + 0.7, F('#6a7a70'), S.lack, 'r', 0.008); f.k(a0 - 0.01, a0 + 0.02, 0.6, 0.64, z + 0.24, z + 0.46, F(GOLD), S.metall); }
    f.zyl(a0 + 0.32, c + 0.55, h, h + 0.34, 0.22, 0.22, 12, F('#8a8f9a'), S.metall); for (let i = 0; i < 3; i++) f.zyl(a0 + 0.3, c + 1.5 + i * 0.26, h, h + 0.11, 0.05, 0.05, 8, F([CREME, ROT, '#2f6a7a'][i]), S.lack);
    for (const y of [1.75, 2.2]) { f.k(x1 - 0.3, x1, y - 0.04, y, c, d, F(HOLZ), S.holz, 'r'); for (let i = 0; i < 9; i++) f.zyl(x1 - 0.16, c + 0.2 + i * 0.36, y, y + 0.14 + (i % 3) * 0.04, 0.07, 0.07, 8, F(['#8a7a5a', '#5a6a62', '#7a3a30'][i % 3]), S.lack); } }
  { const [a0, a1, c, d, h] = M.kuehlschrank; f.k(a0 + 0.04, a1, 0.04, h, c, d, F('#cfc8b0'), S.lack, '', 0.09); f.k(a0 + 0.01, a0 + 0.05, 0.9, 1.45, c + 0.08, c + 0.13, F(ROHR), S.metall); }
  { const [a0, a1, c, d, h] = M.tisch; f.k(a0, a1, h - 0.08, h, c, d, F(HELL), S.holz, '', 0.02); for (const z of [c + 0.2, d - 0.32]) f.k(a0 + 0.15, a1 - 0.15, 0, h - 0.08, z, z + 0.12, F(HOLZ), S.holz, 'u');
    for (const x of [a0 - 0.42, a1 + 0.14]) { f.k(x, x + 0.28, 0.42, 0.48, c + 0.1, d - 0.1, F(HOLZ), S.holz, '', 0.015); for (const z of [c + 0.25, d - 0.33]) f.k(x + 0.04, x + 0.24, 0, 0.42, z, z + 0.08, F(EISEN), S.metall, 'u'); }
    f.zyl((a0 + a1) / 2, (c + d) / 2, h, h + 0.12, 0.09, 0.11, 10, F('#3a5a6a'), S.lack); }
  { const [a0, a1, c, d, h] = M.regal; for (let j = 0; j < 4; j++) { const y = 0.1 + j * 0.46; f.k(a0, a1, y, y + 0.04, c, d, F(HOLZ), S.holz); for (let i = 0; i < 3 - (j % 2); i++) f.zyl(a0 + 0.2, c + 0.25 + i * 0.45, y + 0.04, y + 0.2, 0.15, 0.15, 10, F(j % 2 ? '#d8c04a' : '#c9b488'), S.stoff); } for (const z of [c, d - 0.05]) f.k(a0, a1, 0, h, z, z + 0.05, F(EISEN), S.metall, 'u'); }
  // hose reel on the left wall, a coat rail with one jacket
  for (let i = 0; i < 3; i++) f.in(x0 + 0.05 + i * 0.07, 0, -6.4, 0, () => { for (let j = 0; j < 14; j++) { const p = j / 14 * PI * 2, q = (j + 1) / 14 * PI * 2, R = 0.48 - i * 0.07; f.stab([0.05, 1.7 + Math.sin(p) * R, Math.cos(p) * R], [0.05, 1.7 + Math.sin(q) * R, Math.cos(q) * R], 0.07, F(i % 2 ? '#c9b488' : '#b8a070'), S.stoff); } });
  f.k(x0, x0 + 0.08, 1.85, 1.9, -4.6, -3.0, F(EISEN), S.metall); f.k(x0 + 0.02, x0 + 0.18, 0.95, 1.86, -4.2, -3.7, F('#2a2e38'), S.tuch, '', 0.05); for (const y of [1.1, 1.4]) f.k(x0 + 0.18, x0 + 0.19, y, y + 0.06, -4.2, -3.7, F('#d8d24a'), S.lack);
  // lamps over the hall and the table
  for (const [x, z] of [[2.2, -4.2], [5.8, -4.2], [11.1, -4.8]]) { f.stab([x, D, z], [x, 3.3, z], 0.02, F(EISEN), S.metall); f.zyl(x, z, 3.05, 3.3, 0.32, 0.08, 12, F('#2f4a3a'), S.lack, 'o'); f.kugel(x, 3.08, z, 0.08, 8, F('#ffe2a8'), S.leucht); }
}
// ---- the bunk room
function oben(f) {
  const w = W(), M = w.oben_moebel, [x0, x1, z0, z1] = w.raum, D = w.deckeOben;
  f.in(0, w.oben, 0, 0, () => {
    for (const q of ohne(w.raum, [w.lochPfahl, w.lochUnten])) for (let z = q[2]; z < q[3] - 0.01; z += 0.3) f.k(q[0], q[1], -0.04, 0.002, z, Math.min(z + 0.29, q[3]), F('#7a5236', 0.8 + ((Math.round(z * 10) * 7) % 5) * 0.08), S.holz, 'u');
    for (const q of ohne(w.raum, [w.lochDach])) f.k(q[0], q[1], D - 0.02, D, q[2], q[3], F(CREME, 0.85), S.putz, 'o');
    const wand = (ax, az, bx, bz, loecher = []) => { const l = Math.hypot(bx - ax, bz - az); f.in(ax, 0, az, Math.atan2(-(bz - az), bx - ax), () => { f.wand(l, 0, D, loecher, F(PUTZ), S.putz); for (const q of loecher) f.k(q[0] - 0.08, q[1] + 0.08, q[2] - 0.07, q[2], 0, 0.14, F(HOLZ), S.holz, 'h'); }); };
    wand(x0, z0, x1, z0); wand(x1, z0, x1, z1); wand(x1, z1, x0, z1, w.luken.map(([a, b, u, o]) => [x1 - b, x1 - a, u, o])); wand(x0, z1, x0, z0);
    // three bunks, iron frames, army blankets; a footlocker at each
    for (const k of ['bett', 'bett2', 'bett3']) { const [a, b, c, d] = M[k]; f.k(a, b, 0.28, 0.36, c, d, F(EISEN), S.metall, '', 0.02); for (const x of [a + 0.02, b - 0.07]) for (const z of [c + 0.02, d - 0.07]) f.k(x, x + 0.05, 0, 1.0, z, z + 0.05, F(EISEN), S.metall, 'u');
      f.k(a + 0.06, b - 0.06, 0.36, 0.54, c + 0.06, d - 0.06, F(CREME), S.stoff, '', 0.07); f.k(a + 0.04, b - 0.04, 0.45, 0.59, c + 0.75, d - 0.04, F(k === 'bett' ? '#7a2a30' : '#4a5a3a'), S.tuch, '', 0.04); f.k(a + 0.4, b - 0.4, 0.54, 0.68, c + 0.14, c + 0.55, F('#f2ecde'), S.stoff, '', 0.08); }
    for (const [x, z] of [[2.35, -9.3], [2.35, -5.5]]) f.k(x, x + 0.5, 0, 0.36, z, z + 0.8, F('#4a5a3a'), S.metall, 'u', 0.04);
    // the wall between bunks and lounge
    { const [a, b, c, d, h] = M.trennwand; f.k(a, b, 0, h, c, d, F(PUTZ, 0.95), S.putz, 'u'); f.k(a - 0.03, b + 0.03, 0, h, d - 0.08, d, F(HOLZ), S.holz, 'u'); }
    { const [a, b, c, d, h] = M.spind, br = (d - c) / 4; for (let i = 0; i < 4; i++) f.in(a, 0, d - i * br, PI / 2, () => spind(f, 0.01, br - 0.01, 0, b - a, h, i === 1)); }
    // the lounge: a sagging sofa, a crate table, the television, a radio
    { const [a, b, c, d] = M.sofa, p = F('#6a4a2c'), q = F('#6a4a2c', 0.82); f.k(a, b, 0.1, 0.34, c, d, q, S.stoff, '', 0.07); for (let i = 0; i < 3; i++) f.k(a + 0.2 + i * (b - a - 0.4) / 3, a + 0.18 + (i + 1) * (b - a - 0.4) / 3, 0.34, 0.48 - (i === 1 ? 0.04 : 0), c + 0.22, d + 0.02, p, S.stoff, '', 0.08); f.k(a, b, 0.34, 0.95, c, c + 0.26, p, S.stoff, '', 0.11); for (const x of [a, b - 0.2]) f.k(x, x + 0.2, 0.1, 0.66, c + 0.05, d + 0.02, q, S.stoff, '', 0.08); }
    { const [a, b, c, d, h] = M.tisch; f.k(a, b, 0, h, c, d, F('#8a6a42'), S.holz, 'u', 0.02); f.zyl(a + 0.3, c + 0.3, h, h + 0.11, 0.045, 0.05, 8, F(CREME), S.lack); f.k(b - 0.4, b - 0.1, h, h + 0.03, c + 0.2, c + 0.5, F('#d8cfb8'), S.stoff, 'u'); }
    f.k(4.6, 8.0, 0.002, 0.02, -8.5, -6.2, F('#5a2a2a'), S.tuch, 'u');
    { const [a, b, c, d] = M.fernseher; f.k(a, b, 0.05, 0.42, c, d, F(HOLZ), S.holz, '', 0.02); f.k(a + 0.2, b - 0.2, 0.46, 1.1, c + 0.12, d - 0.05, F('#2a2c32'), S.lack, '', 0.05); f.k(a + 0.28, b - 0.28, 0.54, 1.02, c + 0.11, c + 0.12, F('#3a5a7a'), S.leucht, 'h'); }
    // a bucket under the leak, the stain above it
    f.zyl(10.4, -5.6, 0, 0.3, 0.16, 0.2, 12, F('#8a8f9a'), S.metall, ''); f.zyl(10.4, -5.6, 0.2, 0.22, 0.17, 0.17, 12, F('#5a7a8a'), S.lack); f.zyl(10.62, -5.3, 0.002, 0.008, 0.26, 0.26, 11, F('#4a3a30'), S.lack); f.zyl(10.4, -5.6, D - 0.028, D - 0.022, 0.22, 0.22, 9, F('#8a7048'), S.putz, 'u'); f.zyl(10.55, -5.5, D - 0.03, D - 0.024, 0.13, 0.13, 7, F('#7a6040'), S.putz, 'u');
    for (const [x, z] of [[2.0, -6.4], [6.3, -5.8], [11.6, -5.6]]) { f.stab([x, D, z], [x, 2.45, z], 0.015, F(EISEN), S.metall); f.zyl(x, z, 2.2, 2.45, 0.24, 0.07, 10, F('#a8582c'), S.lack, 'o'); f.kugel(x, 2.23, z, 0.07, 8, F('#ffe2a8'), S.leucht); }
  });
}

// ---- stairs, pole, rails, the roof
function wege(f) {
  const w = W(), o = w.oben, D = w.dach2, stahl = F('#4a5058');
  for (const [a, b, c, d, y] of treppen(w)) { f.k(a, b + 0.01, y - 0.07, y, c + 0.03, d - 0.03, stahl, S.metall); f.k(a, a + 0.04, y - 0.005, y + 0.006, c + 0.03, d - 0.03, F('#d8b43a'), S.lack); }
  for (const [p, q, z] of [[[8.2, 0.36], [12.76, o], -8.62], [[12.6, o + 0.34], [8.8, D], -7.52]]) { for (const h of [-0.12, 0.95]) f.stab([p[0], p[1] + h, z], [q[0], q[1] + h, z], h > 0 ? 0.05 : 0.09, F(EISEN), S.metall); for (const t of [0.05, 0.35, 0.65, 0.95]) { const x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t; f.stab([x, y, z], [x, y + 0.95, z], 0.03, F(EISEN), S.metall); } }
  const gitter = (x0, z0, x1, z1, y) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 0.6)); for (const h of [0.55, 1.0]) f.stab([x0, y + h, z0], [x1, y + h, z1], 0.045, F(EISEN), S.metall); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; f.stab([x, y, z], [x, y + 1.0, z], 0.03, F(EISEN), S.metall); } };
  const [p0, p1, q0, q1] = w.lochPfahl; gitter(p0, q0, p1, q0, o); gitter(p0, q1, p1, q1, o); gitter(p1, q0, p1, q1, o); gitter(8.2, -9.68, 8.2, -8.6, o);
  const [r0, r1, s0, s1] = w.lochDach; gitter(r0, s0, r1, s0, D); gitter(r0, s1, r1, s1, D); gitter(r1, s0, r1, s1, D);
  // the edges of the holes, the brass pole with its ring and mat
  for (const [a, b, c, d] of [w.lochPfahl, w.lochUnten]) for (const q of [[a, b, c - 0.05, c], [a, b, d, d + 0.05], [a - 0.05, a, c, d], [b, b + 0.05, c, d]]) f.k(q[0], q[1], w.decke - 0.01, o + 0.003, q[2], q[3], F(HOLZ), S.holz);
  const [x, z] = w.pfahl; f.zyl(x, z, 0, o + w.deckeOben, 0.06, 0.06, 10, F(GOLD), S.metall, ''); f.zyl(x, z, 0, 0.06, 0.5, 0.5, 14, F('#2a2a30'), S.stoff);
  // the roof: tar, the stair hole's edge, two old chairs, a crate, a water tank, a string of bulbs
  for (const q of ohne([0.15, 13.85, -9.85, -0.15], [w.lochDach])) f.k(q[0], q[1], D - 0.04, D + 0.004, q[2], q[3], F('#4a4450'), S.dach, 'u');
  for (const [cx, cz, g] of [[2.6, -2.2, 0.5], [4.2, -2.0, -0.4]]) f.in(cx, D, cz, g, () => { f.k(-0.32, 0.32, 0.3, 0.36, -0.3, 0.3, F('#2f6a58'), S.holz, '', 0.02); f.k(-0.32, 0.32, 0.36, 0.95, -0.36, -0.28, F('#2f6a58'), S.holz, '', 0.02); for (const a of [-0.3, 0.24]) for (const b of [-0.28, 0.22]) f.k(a, a + 0.06, 0, 0.3, b, b + 0.06, F(HOLZ), S.holz, 'u'); });
  f.k(3.15, 3.65, D, D + 0.4, -2.3, -1.85, F('#8a6a42'), S.holz, 'u', 0.02);
  for (const a of [1.3, 2.7]) for (const b of [-8.7, -7.5]) f.stab([a, D, b], [a, D + 1.2, b], 0.09, F(EISEN), S.metall); f.zyl(2.0, -8.1, D + 1.2, D + 2.6, 0.95, 0.95, 14, F('#8a5a38'), S.holz, 'u'); f.zyl(2.0, -8.1, D + 2.6, D + 3.1, 1.05, 0.05, 14, F('#4a4450'), S.dach, '');
  for (const a of [0.2, 7.0]) f.stab([a, D + 1.0, -0.2], [a, D + 2.3, -0.2], 0.05, F(EISEN), S.metall); for (let i = 0; i < 14; i++) { const y = D + 2.3 - Math.sin(i / 13 * PI) * 0.35, x = 0.2 + i * 6.8 / 13; if (i < 13) f.stab([x, y, -0.2], [x + 6.8 / 13, D + 2.3 - Math.sin((i + 1) / 13 * PI) * 0.35, -0.2], 0.012, F(EISEN), S.metall); f.kugel(x, y - 0.05, -0.2, 0.045, 6, F('#ffd86a'), S.leucht); }
}

function fern(f) {
  const [x0, z0] = welt(0, 0), [x1, z1] = welt(14, -10), H = W().boden + W().dach2 + 1;
  f.k(Math.min(x0, x1), Math.max(x0, x1), 0, H, Math.min(z0, z1), Math.max(z0, z1), F(ZIEGEL), WAND, 'u');
  for (const [a, b] of [[0.7, 3.7], [4.3, 7.3]]) { const [, p] = welt(a, 0), [, q] = welt(b, 0); f.k(x0 - 0.1, x0 - 0.02, 0, 3.5, p, q, F(ROT), GLATT, 'u'); }
}

export const ENGINEHAUS = {
  id: 'enginehouse', x0: -80.3, x1: -69.8, z0: 76.8, z1: 91.2, h: 11,
  plan: ({ k }) => planEngine(W(), (a, b, c, d, u, v, e) => { const [p, q] = welt(a, c), [r, s] = welt(b, d); k(Math.min(p, r), Math.max(p, r), Math.min(q, s), Math.max(q, s), W().boden + u, W().boden + v, e); }),
  nah: (f) => {
    const T = [], s = W().s;
    f.in(s.a[0], W().boden, s.a[1], s.w, () => { aussen(f, T); halle(f, T); oben(f); wege(f); });
    return [tafelNetz(T)];
  },
  fern,
};

// what a hero leaves in the hall (as in the other homes)
const HELD = {
  funke(f, w) {
    const [tx] = w.innen;   // the axe by the door, the station jacket over a chair
    f.stab([tx + 0.85, 0, -0.55], [tx + 0.85, 0.98, -0.34], 0.04, F(HELL), S.holz); f.k(tx + 0.78, tx + 0.92, 0.84, 1.04, -0.44, -0.32, F('#c4322c'), S.lack, '', 0.02); f.k(tx + 0.8, tx + 0.9, 0.86, 1.02, -0.52, -0.44, F('#c9d0da'), S.metall);
    f.k(9.95, 10.3, 0.48, 0.62, -5.4, -4.7, F('#2f3a4a'), S.tuch, '', 0.05); f.zyl(13.35, -4.6, 0.95, 1.13, 0.14, 0.14, 12, F('#8a8f9a'), S.metall);
  },
  chalk(f, w) {
    const z = w.raum[3] - 0.012, y = w.oben, zug = (P, c) => { for (let i = 1; i < P.length; i++) f.stab([P[i - 1][0], y + P[i - 1][1], z], [P[i][0], y + P[i][1], z], 0.025, F(c), S.leucht); };
    zug([[5.6, 1.0], [5.7, 1.5], [5.85, 1.2], [6.0, 1.5], [6.1, 1.0]], '#ffd23e'); zug([[5.55, 0.95], [6.15, 0.95]], '#4ae0e8');   // a crown between the windows
    ['#e8468a', '#4ae0e8', '#ffd23e'].forEach((c, i) => f.stab([6.0 + i * 0.09, y + 0.44, -7.3], [6.14 + i * 0.09, y + 0.44, -7.22], 0.022, F(c), S.lack));
  },
  ori(f, w) {
    const y = w.oben, D = y + w.deckeOben;
    ['#f6f2e8', '#e8a0a0', '#9fd0e8', '#ffe27a', '#f6f2e8'].forEach((c, i) => { const x = 4.4 + i * 0.4, z = -5.6 - (i % 2) * 0.35, h = y + 2.25 - (i % 3) * 0.18, k = F(c), P = (a, b, d) => [x + a, h + b, z + d]; f.stab([x, D, z], [x, h, z], 0.004, F(CREME), S.stoff);
      for (const e of [-1, 1]) f.dreieck(P(0, 0, -0.05), P(0, 0, 0.05), P(e * 0.14, 0.08, 0), k, S.stoff, [0, 1, 0]); f.dreieck(P(0, 0, 0.04), P(0, 0.02, 0.14), P(0, -0.02, 0.04), k, S.stoff, [1, 0, 0]); f.dreieck(P(0, 0, -0.04), P(0, 0.09, -0.12), P(0, -0.02, -0.04), k, S.stoff, [1, 0, 0]); });
  },
};

// → the same shape as bauKeller: the changing parts only
export function bauEngine(o, w, bauStoff) {
  const s = w.s, netz = (male) => { const f = new Form(); f.in(s.a[0], w.boden, s.a[1], s.w, () => male(f)); const m = new THREE.Mesh(f.geometrie(), bauStoff()); m.receiveShadow = true; o.add(m); return m; };
  const helden = Object.fromEntries(Object.entries(HELD).map(([id, male]) => { const m = netz((f) => male(f, w)); m.visible = false; return [id, m]; }));
  const schild = netz((f) => { const x = w.tuer[0] + 1.9, u = -w.boden; for (const e of [-0.4, 0.4]) f.stab([x + e, u, 0.9], [x + e, u + 1.1, 0.9], 0.05, F(EISEN), S.metall); f.k(x - 0.6, x + 0.6, u + 0.4, u + 1.1, 0.89, 0.95, F('#c4322c'), S.lack, '', 0.02); schrift(f, 'FOR SALE', x, u + 0.8, 0.96, 0.022, F(CREME), S.leucht, 0.01); schrift(f, 'ENGINE HOUSE', x, u + 0.55, 0.96, 0.015, F('#ffe9a8'), S.leucht, 0.01); });
  // closed: frame and cross in each window; open: the casements swung into the room
  const fluegel = (offen) => (f) => { for (const [a, b, u, ob] of [...w.luken.map(([a, b, u, ob]) => [a, b, u + w.oben, ob + w.oben]), w.lukeUnten]) f.in((a + b) / 2, u, -0.18, 0, () => { const h = ob - u, l = (b - a) / 2, c = F('#3a4a3a');
    const rahmen = (p, q) => { for (const [i, j] of [[[p, 0], [q, 0]], [[p, h], [q, h]], [[p, 0], [p, h]], [[q, 0], [q, h]], [[p, h * 0.62], [q, h * 0.62]]]) f.stab([i[0], i[1], 0], [j[0], j[1], 0], 0.05, c, S.holz); };
    if (!offen) { rahmen(-l, 0); rahmen(0, l); } else for (const e of [-1, 1]) f.in(e * l, 0, -0.15, -e * 1.9, () => rahmen(e < 0 ? 0 : -l, e < 0 ? l : 0)); }); };
  const fenster = netz(fluegel(false)), offen = netz(fluegel(true)); offen.visible = false;
  return { stufen: [], helden, schild, fenster, offen };
}
