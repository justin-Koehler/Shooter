// Station 9 below ground, the things on top (Justin, 31 Dec: every room as good as Nora's Kiosk): what the camp in the hall
// lives with, and what three months without trains left on the platform. World coordinates, as brooklynuntending.js; its own
// mesh, drawn only with the camera below ground. Nothing here is in the way: flat, high up or flush with a wall.
import { S, F, lcg } from './brooklynform.js';
import { schrift } from './schrift.js';
import { RAEUME, TIEF, GLEIS } from './brooklynuntenplan.js';

const NAVY = '#283d54', GRUEN = '#1f7f86', GOLD = '#e2ac3c', HOLZ = '#a9713f', CREME = '#f4ead2', WARM = '#ffc36e';
const BUNT = ['#d9583f', '#1f8f92', '#f0a21c', '#7a4fc0', '#4aa3c8', '#e8d8b8', '#5f9a4a', '#c9507a'];
const Y = TIEF;
const blatt = (f, x, z, w, d, a, c, y = Y + 0.008, st = S.stoff) => f.in(x, y, z, a, () => f.quad([-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, 0, -d / 2], [-w / 2, 0, -d / 2], F(c), st, [0, 1, 0]));
const kerze = (f, x, y, z, h) => { f.zyl(x, z, y, y + h, 0.035, 0.035, 6, F(CREME), S.stoff); f.kugel(x, y + h + 0.035, z, 0.022, 5, F('#ffc060'), S.leucht, 1.8); };
const dose = (f, x, y, z, c, h = 0.13, R = 0.045) => f.zyl(x, z, y, y + h, R, R, 8, F(c), S.metall);
// a steel girder under the ceiling from a to b along x, in pieces so that the painted light has corners; rivets on its face
function traeger(f, x0, x1, oben, z) {
  const n = Math.ceil((x1 - x0) / 1.9); for (let i = 0; i < n; i++) { const a = x0 + i * (x1 - x0) / n, b = x0 + (i + 1) * (x1 - x0) / n;
    f.k(a, b, oben - 0.07, oben, z - 0.13, z + 0.13, F(GRUEN), S.lack, 'o'); f.k(a, b, oben - 0.2, oben - 0.07, z - 0.035, z + 0.035, F('#16505c'), S.lack, 'ou'); f.k(a, b, oben - 0.25, oben - 0.2, z - 0.11, z + 0.11, F(GRUEN), S.lack, 'o');
    for (let j = 0; j < 3; j++) for (const s of [-1, 1]) f.k(a + 0.2 + j * 0.6, a + 0.26 + j * 0.6, oben - 0.16, oben - 0.11, z + s * 0.035, z + s * 0.055, F(GOLD), S.metall); }
}
const kabel = (f, a, b, durch, c = '#1b2436', d = 0.025) => { let v = a; for (let i = 1; i <= 8; i++) { const u = i / 8, p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * durch, a[2] + (b[2] - a[2]) * u]; f.stab(v, p, d, F(c), S.stoff); v = p; } };

function halle(f, r) {
  const H = RAEUME.halle, o = H.oben;
  for (const z of [4.6, 9.2, 11.9]) traeger(f, H.x0, H.x1, o, z);
  for (const [z, d, c] of [[H.z0 + 0.14, 0.09, '#c98a5a'], [H.z0 + 0.32, 0.05, NAVY]]) for (let x = H.x0; x < H.x1 - 0.1; x += 1.9) f.stab([x, o - 0.34, z], [Math.min(H.x1, x + 1.9), o - 0.34, z], d, F(c), S.metall);
  // the camp kitchen against the north wall: stove on a crate, the pot, cups, water
  f.k(31.55, 32.45, Y, Y + 0.5, 2.05, 2.6, F(HOLZ), S.holz, 'u', 0.02); f.k(31.7, 32.15, Y + 0.5, Y + 0.6, 2.15, 2.5, F('#d9583f'), S.lack, 'u', 0.02); f.zyl(31.92, 2.32, Y + 0.6, Y + 0.64, 0.09, 0.09, 8, F('#5ab4ff'), S.leucht);
  f.zyl(31.92, 2.32, Y + 0.64, Y + 0.88, 0.17, 0.17, 12, F('#aeb6c4'), S.metall); f.zyl(31.92, 2.32, Y + 0.88, Y + 0.9, 0.18, 0.17, 12, F('#c9ced8'), S.metall); f.kugel(31.92, Y + 0.93, 2.32, 0.03, 6, F(NAVY), S.lack);
  for (const [dx, dy, s] of [[0, 1.05, 0.05], [0.06, 1.18, 0.07], [0.01, 1.34, 0.09]]) f.kugel(31.92 + dx, Y + dy, 2.32, s, 6, F('#cfc6e0'), S.stoff);   // steam
  for (let i = 0; i < 4; i++) dose(f, 31.62 + i * 0.07 + (i % 2) * 0.35, Y + 0.5, 2.52 - (i % 2) * 0.28, BUNT[i], 0.09, 0.04);
  for (const [x, c] of [[32.75, '#1f8f92'], [33.1, '#d9583f'], [33.45, '#5f9a4a']]) { f.k(x - 0.14, x + 0.14, Y, Y + 0.44, 2.07, 2.27, F(c), S.lack, 'u', 0.04); f.k(x - 0.07, x + 0.07, Y + 0.44, Y + 0.49, 2.13, 2.21, F(NAVY), S.lack, 'u'); }
  f.k(31.5, 33.6, Y + 1.5, Y + 1.54, 2.0, 2.2, F(HOLZ), S.holz, 'h'); for (let i = 0; i < 11; i++) dose(f, 31.62 + i * 0.18, Y + 1.54, 2.1, BUNT[(i * 3) % 8], 0.1 + (i % 3) * 0.05, 0.06);
  // the rug under the table, stools, the radio, a game left standing
  blatt(f, 33.4, 9.9, 2.9, 2.1, 0.3, '#8a2f3a'); blatt(f, 33.4, 9.9, 2.6, 1.8, 0.3, '#d99a3c', Y + 0.01); blatt(f, 33.4, 9.9, 2.3, 1.5, 0.3, '#8a2f3a', Y + 0.012); for (let i = 0; i < 5; i++) blatt(f, 32.6 + i * 0.4, 9.65 + i * 0.12, 0.22, 0.22, 1.08, '#f0dcae', Y + 0.014);
  for (const [x, z, c] of [[32.5, 9.2, '#1f8f92'], [34.5, 10.4, '#d9583f'], [33.0, 10.9, '#f0a21c']]) { f.zyl(x, z, Y, Y + 0.4, 0.13, 0.11, 8, F(NAVY), S.metall); f.zyl(x, z, Y + 0.4, Y + 0.47, 0.19, 0.19, 10, F(c), S.stoff); }
  f.in(33.05, Y + 0.8, 10.02, 0.5, () => { f.k(-0.17, 0.17, 0, 0.2, -0.07, 0.07, F('#c98a4a'), S.holz, 'u', 0.02); f.k(-0.13, 0.01, 0.05, 0.15, 0.07, 0.078, F(NAVY), S.stoff, 'h'); f.k(0.05, 0.13, 0.08, 0.14, 0.07, 0.078, F(WARM), S.leucht, 'h'); f.stab([0.12, 0.2, -0.04], [0.28, 0.62, -0.04], 0.012, F('#c9ced8'), S.metall); });
  for (let i = 0; i < 7; i++) blatt(f, 33.55 + (r() - 0.5) * 0.5, 9.75 + (r() - 0.5) * 0.25, 0.07, 0.1, r() * 6, CREME, Y + 0.806);
  // the line with washing, over the foot of the beds
  kabel(f, [32.6, Y + 2.35, 13.72], [36.95, Y + 2.35, 13.72], 0.12, '#e8d8b8', 0.012);
  [['#4aa3c8', 0.42, 0.55], ['#e8d8b8', 0.3, 0.72], ['#d9583f', 0.46, 0.5], ['#5f9a4a', 0.28, 0.4], ['#7a4fc0', 0.5, 0.62], ['#f0a21c', 0.22, 0.3]].forEach(([c, w, h], i) => { const x = 33 + i * 0.66, y = Y + 2.35 - Math.sin((x - 32.6) / 4.35 * Math.PI) * 0.12; f.k(x, x + w, y - h, y, 13.715, 13.73, F(c), S.tuch, ''); for (const u of [x + 0.03, x + w - 0.06]) f.k(u, u + 0.03, y - 0.03, y + 0.05, 13.71, 13.735, F(HOLZ), S.holz); });
  // beside the beds: rolled mats, shoes, lanterns, a pack
  for (const [x, z, c] of [[36.55, 10.05, '#5f9a4a'], [36.6, 7.4, '#4aa3c8'], [36.6, 13.55, '#c9507a']]) { f.stab([x - 0.28, Y + 0.14, z], [x + 0.28, Y + 0.14, z], 0.27, F(c), S.stoff, 0.27); for (const u of [-0.16, 0.16]) f.k(x + u - 0.025, x + u + 0.025, Y, Y + 0.29, z - 0.145, z + 0.145, F(NAVY), S.stoff, 'u'); }
  for (const [x, z, a] of [[34.75, 12.5, 0.2], [34.8, 10.75, -0.4], [35.6, 8.0, 1.5]]) f.in(x, Y, z, a, () => { for (const s of [-0.09, 0.09]) { f.k(-0.14, 0.12, 0, 0.09, s - 0.055, s + 0.055, F('#5a3a2a'), S.stoff, 'u', 0.03); f.k(-0.14, -0.02, 0.09, 0.17, s - 0.05, s + 0.05, F('#5a3a2a'), S.stoff, 'u', 0.02); } });
  for (const [x, z] of [[34.65, 13.2], [35.1, 9.55]]) { f.zyl(x, z, Y, Y + 0.05, 0.09, 0.09, 8, F(NAVY), S.metall); f.zyl(x, z, Y + 0.05, Y + 0.24, 0.065, 0.065, 8, F(WARM), S.leucht); f.zyl(x, z, Y + 0.24, Y + 0.31, 0.09, 0.03, 8, F(NAVY), S.metall); }
  // the children's corner: chalk on the floor, blocks, a bear, paper boats
  for (let i = 0; i < 6; i++) { const x = 25.9 + (i % 3 === 2 ? 0.22 : 0), z = 3.3 + i * 0.46; for (const u of i % 3 === 2 ? [-0.44, 0] : [0]) { blatt(f, x + u, z, 0.42, 0.42, 0, ['#7ad8d0', '#ff9ac0', '#ffe27a'][i % 3]); blatt(f, x + u, z, 0.34, 0.34, 0, '#a08f86', Y + 0.01, S.stein); } }
  for (let i = 0; i < 5; i++) blatt(f, 24.5 + Math.cos(i * 1.26) * 0.22, 4.4 + Math.sin(i * 1.26) * 0.22, 0.3, 0.07, -i * 1.26, '#ffe27a'); blatt(f, 24.5, 4.4, 0.18, 0.18, 0.8, '#ff9ac0', Y + 0.011);
  for (let i = 0; i < 6; i++) f.in(23.6 + (i % 3) * 0.16 + r() * 0.05, Y + (i > 3 ? 0.13 : 0), 3.4 + (i % 3) * 0.08, r() * 2, () => f.k(-0.065, 0.065, 0, 0.13, -0.065, 0.065, F(BUNT[i]), S.holz, 'u', 0.012));
  f.in(23.1, Y, 4.1, 0.8, () => { f.kugel(0, 0.13, 0, 0.13, 8, F('#b98350'), S.stoff); f.kugel(0, 0.31, 0.02, 0.09, 8, F('#c99a60'), S.stoff); for (const s of [-1, 1]) { f.kugel(s * 0.07, 0.39, 0, 0.035, 5, F('#b98350'), S.stoff); f.kugel(s * 0.1, 0.06, 0.12, 0.06, 6, F('#b98350'), S.stoff); } f.kugel(0, 0.3, 0.1, 0.035, 5, F(CREME), S.stoff); });
  // candles and flowers for the missing, under their pictures
  for (let i = 0; i < 12; i++) kerze(f, 22.4 + (i % 6) * 0.2 + r() * 0.08, Y, 2.08 + (i > 5 ? 0.16 : 0) + r() * 0.05, 0.06 + r() * 0.16);
  for (let i = 0; i < 5; i++) { const x = 22.45 + i * 0.27; f.stab([x, Y + 0.02, 2.5], [x + 0.06, Y + 0.05, 2.32], 0.012, F('#3f6a3a'), S.stoff); f.kugel(x + 0.07, Y + 0.06, 2.3, 0.045, 5, F(BUNT[(i * 3) % 8]), S.stoff); }
  // the leak: a bucket under it and the puddle beside
  blatt(f, 27.15, 5.55, 1.1, 0.75, 0.4, '#4a4468', Y + 0.009, S.metall); blatt(f, 27.5, 5.85, 0.5, 0.4, -0.5, '#4a4468', Y + 0.01, S.metall); f.zyl(27.0, 5.3, Y, Y + 0.3, 0.13, 0.17, 12, F('#8f9ab0'), S.metall, ''); f.zyl(27.0, 5.3, Y + 0.24, Y + 0.25, 0.16, 0.16, 12, F('#46c7c0'), S.metall); f.stab([27.0, Y + 0.7, 5.3], [27.0, Y + 0.78, 5.3], 0.014, F('#a8e4f0'), S.leucht);
}

function steig(f, r) {
  const B = RAEUME.steig, G = RAEUME.gleis, o = B.oben, x = B.x1;
  for (const z of [-5.4, -1.2, 3, 7.2, 11.4, 15.6]) traeger(f, G.x0, B.x1, o, z);
  for (const [dx, c] of [[0.55, '#e0702a'], [0.75, NAVY]]) for (let z = B.z0; z < B.z1 - 1; z += 4.2) kabel(f, [x - dx, o - 0.28, z], [x - dx, o - 0.28, Math.min(B.z1, z + 4.2)], 0.22, c, 0.035);
  // framed posters and a map along the east wall, benches between them
  for (const [z, n] of [[-6.4, 'v3'], [-5.1, 'v2'], [-0.4, 'v1'], [3.4, 'v3'], [10.4, 'v0'], [11.7, 'v2'], [16.4, 'v3'], [17.7, 'v1']]) f.in(x - 0.001, Y, z, -Math.PI / 2, () => { f.k(-0.47, 0.47, 0.85, 2.19, 0, 0.035, F(NAVY), S.lack, 'h', 0.015); f.k(-0.43, 0.43, 0.89, 2.15, 0.035, 0.04, F(GOLD), S.metall, 'h'); f.bild(n, 0, 1.52, 0.045, 0.78, 1.17, (r() - 0.5) * 0.02); f.k(-0.12, 0.12, 2.24, 2.3, 0.02, 0.12, F(NAVY), S.metall); f.k(-0.1, 0.1, 2.22, 2.24, 0.04, 0.1, F('#ffe6b0'), S.leucht, 'o'); });
  // waste baskets, a newsstand's paper everywhere, someone's luggage
  for (const z of [2.2, 10.9]) { f.zyl(x - 0.35, z, Y, Y + 0.86, 0.24, 0.27, 12, F(GRUEN), S.lack, ''); f.zyl(x - 0.35, z, Y + 0.84, Y + 0.9, 0.29, 0.29, 12, F(GOLD), S.metall, 'u'); for (let i = 0; i < 4; i++) f.in(x - 0.35 + (r() - 0.5) * 0.2, Y + 0.86, z + (r() - 0.5) * 0.2, r() * 6, () => f.k(-0.07, 0.07, 0, 0.06 + r() * 0.07, -0.05, 0.05, F(BUNT[i]), S.stoff, 'u')); }
  for (let i = 0; i < 38; i++) { const z = B.z0 + 1 + r() * 26, px = i % 3 ? x - 0.2 - r() * 1.6 : 7 + r() * 2.5; blatt(f, px, z, 0.14 + r() * 0.2, 0.1 + r() * 0.14, r() * 6, ['#f4ecd8', '#d8d0bc', '#c9b890', '#ffe27a'][i % 4], Y + 0.008 + (i % 5) * 0.0005); }
  for (const [y, w, c] of [[0, 0.62, '#a8452f'], [0.3, 0.5, '#2f6f7a']]) { f.k(x - 0.42, x - 0.04, Y + y, Y + y + 0.29, -2.4 - w / 2, -2.4 + w / 2, F(c), S.lack, 'u', 0.05); for (const u of [-w * 0.28, w * 0.28]) f.k(x - 0.43, x - 0.04, Y + y, Y + y + 0.3, -2.4 + u - 0.025, -2.4 + u + 0.025, F(NAVY), S.stoff, 'u'); }
  // the clock that stopped, and the board that has nothing to announce
  for (const s of [1, -1]) f.in(9.9, o - 0.95, 9.2, s > 0 ? 0 : Math.PI, () => { for (let i = 0; i < 16; i++) { const p = (k, R, zz) => [Math.cos(k / 16 * 6.2832) * R, Math.sin(k / 16 * 6.2832) * R, zz]; f.dreieck([0, 0, 0.09], p(i, 0.3, 0.09), p(i + 1, 0.3, 0.09), F(CREME), S.lack, [0, 0, 1]); f.stab(p(i, 0.33, 0.06), p(i + 1, 0.33, 0.06), 0.06, F(NAVY), S.metall); } for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; f.stab([Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.095], [Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0.095], 0.012, F(NAVY), S.stoff); } f.stab([0, 0, 0.1], [0.13, 0.08, 0.1], 0.022, F(NAVY), S.stoff); f.stab([0, 0, 0.105], [-0.05, -0.23, 0.105], 0.016, F(NAVY), S.stoff); });
  f.stab([9.9, o, 9.2], [9.9, o - 0.62, 9.2], 0.05, F(NAVY), S.metall);
  for (const s of [1, -1]) f.in(10.3, o - 0.92, 1.0, s > 0 ? 0 : Math.PI, () => { f.k(-1.05, 1.05, -0.28, 0.3, 0, 0.09, F('#14121f'), S.lack, '', 0.03); schrift(f, 'NO SERVICE', 0, 0.02, 0.095, 0.036, F('#ffb43e'), S.leucht, 0.012); schrift(f, 'LINE NINE', 0, -0.2, 0.095, 0.022, F('#46c7c0'), S.leucht, 0.01); });
  for (const u of [9.45, 11.15]) f.stab([u, o, 1.0], [u, o - 0.62, 1.0], 0.04, F(NAVY), S.metall);
  // on the bench a blanket and a flask somebody left
  f.k(12.4, 12.86, Y + 0.5, Y + 0.56, 0.35, 1.05, F('#8a2f3a'), S.stoff, 'u', 0.025); f.k(12.35, 12.4, Y + 0.18, Y + 0.56, 0.35, 1.05, F('#8a2f3a'), S.tuch, ''); dose(f, 12.65, Y + 0.5, 1.75, '#c9ced8', 0.28, 0.05);
  // the track bed: the live rail under its cover, water standing, litter between the sleepers
  for (let z = G.z0 + 2; z < 11.8; z += 1.9) { f.k(0.95, 1.12, GLEIS + 0.09, GLEIS + 0.14, z, Math.min(11.8, z + 1.86), F(HOLZ), S.holz, 'u'); f.k(1.0, 1.07, GLEIS, GLEIS + 0.09, z + 0.9, z + 0.98, F(NAVY), S.metall, 'u'); }
  for (const [px, z, w, d] of [[5.35, 2.4, 0.8, 2.2], [3.2, -2.2, 1.3, 1.5], [3.4, 6.9, 1.5, 1.9]]) blatt(f, px, z, w, d, 0, '#3f4468', GLEIS + 0.056, S.metall);
  for (let i = 0; i < 16; i++) f.in(1.4 + r() * 4, GLEIS + 0.055, G.z0 + 2 + r() * 17, r() * 6, () => (i % 3 ? blatt(f, 0, 0, 0.2, 0.14, 0, '#c9b890', 0) : dose(f, 0, 0, 0, BUNT[i % 8], 0.08, 0.035)));
}

export function ubahnDinge(f) { const r = lcg(1937); halle(f, r); steig(f, r); }
