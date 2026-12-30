// Brooklyn: the forecourt of Fire Station 9: equipment, memories and personal things of the heroes.
// Groups instead of scatter: home (door), work (gates, hoses), loss (plaque at the tower), the broken truck, and the heroes' corner on the west side.
// Front space: u = 56 - x along the facade as seen from the plaza, v = 44 - z out of the wall.
import * as THREE from 'three';
import { S, F, lcg } from './brooklynform.js';
import { BORD, DEPOT, VORPLATZ_B } from './brooklynplan.js';
import { B, eul } from './brooklynriss.js';
import { text, kreis, eck, HAND } from './brooklynbilder.js';
import { strich, neun, helm } from './brooklynwache.js';
import { ROT, CREME, GOLD, CHROM, DUNKEL, GELB, quer, schlauch, brushtruck, motorrad, ladestation, korb, ball } from './brooklynhelden.js';

const NAVY = '#24407a', PI = Math.PI;
// --- pictures ---------------------------------------------------------------------------------------------------------
const pinsel = (x, t, px, py, gr, farben, max) => {   // hand-painted letters, each a little off
  do { x.font = `900 ${gr}px "Barlow Condensed", "Arial Narrow", "Liberation Sans Narrow", Arial, sans-serif`; gr -= 1; } while (x.measureText(t).width > max); let u = px - x.measureText(t).width / 2; x.textAlign = 'left'; x.textBaseline = 'middle';
  [...t].forEach((b, i) => { const w = x.measureText(b).width; x.save(); x.translate(u + w / 2, py + Math.sin(i * 2.7) * gr * 0.035); x.rotate(Math.sin(i * 1.9) * 0.045); x.fillStyle = farben[i % farben.length]; x.fillText(b, -w / 2, 0); x.restore(); u += w; });
};
const kind = (x, w, h, grund, fn) => { x.fillStyle = grund; x.fillRect(0, 0, w, h); x.lineCap = x.lineJoin = 'round'; fn((P, f, d = 5) => { x.strokeStyle = f; x.lineWidth = d; x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); }); };
const maennchen = (x, l, u, y, s, c, haut = '#d99a6c') => { l([[u, y], [u, y + 26 * s]], c, 11 * s); l([[u - 14 * s, y + 4 * s], [u, y + 9 * s], [u + 14 * s, y + 4 * s]], c, 5 * s); l([[u - 7 * s, y + 46 * s], [u, y + 26 * s], [u + 7 * s, y + 46 * s]], c, 5 * s); kreis(x, u, y - 11 * s, 9 * s, haut); };
// pictures of this module on the shared sheet: [x, y, w, h, draw(x, w, h)]; this module owns x 0..399, y 2048..3071
export const BILDER_VORPLATZ = {
  v_banner: [0, 2048, 398, 190, (x, w, h) => {   // a bed sheet between two lanterns: hangs through a little, folds run to the corners
    x.beginPath(); x.moveTo(4, 6); x.quadraticCurveTo(w / 2, 34, w - 4, 6); x.quadraticCurveTo(w - 14, h / 2, w - 6, h - 16); x.quadraticCurveTo(w / 2, h + 10, 6, h - 18); x.quadraticCurveTo(14, h / 2, 4, 6); x.closePath(); x.save(); x.clip(); x.fillStyle = '#fbf0d8'; x.fillRect(0, 0, w, h);
    for (const [a, b] of [[0, 90], [0, 150], [w, w - 90], [w, w - 150]]) eck(x, [[a, 0], [b, h], [b + (a ? -16 : 16), h]], 'rgba(150,120,170,.16)'); x.fillStyle = 'rgba(150,120,170,.2)'; x.fillRect(0, h - 26, w, 30);
    pinsel(x, 'BROOKLYN', w / 2, 68, 92, ['#c4322c', '#24407a', '#d8791c', '#1f7f7c'], 340); pinsel(x, 'STANDS TOGETHER', w / 2, 136, 60, ['#24407a'], 352); x.restore();
    for (const u of [22, w - 22]) { x.save(); x.translate(u, 104); x.scale(1, 1); x.fillStyle = '#c4322c'; x.beginPath(); x.moveTo(0, 9); x.bezierCurveTo(-18, -6, -7, -16, 0, -6); x.bezierCurveTo(7, -16, 18, -6, 0, 9); x.fill(); x.restore(); } }],
  v_gedenk: [0, 2240, 256, 160, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#f0c662'); g.addColorStop(0.5, '#c8923a'); g.addColorStop(1, '#e8b850'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = '#6a3f1c'; x.lineWidth = 4; x.strokeRect(8, 8, w - 16, h - 16); const c = '#4a2a18'; text(x, 'NEVER FORGOTTEN', w / 2, 36, 40, c, { max: 216 }); x.fillStyle = c; x.fillRect(48, 56, 160, 3); text(x, 'THEY WENT IN', w / 2, 80, 31, c, { max: 210 }); text(x, 'SO OTHERS COULD COME OUT.', w / 2, 108, 28, c, { max: 214 }); text(x, 'ENGINE 9 · EST. 1909', w / 2, 137, 21, c, { dick: 700 }); }],
  v_frei: [0, 2402, 398, 76, (x, w, h) => { x.clearRect(0, 0, w, h); text(x, 'KEEP CLEAR', w / 2, h / 2 + 3, 92, '#f7b524', { dick: 900, max: 384 }); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 34; i++) eck(x, [[i * 53 % w, i * 29 % h], [i * 53 % w + 9 + i % 11, i * 29 % h + 3], [i * 53 % w + 4, i * 29 % h + 5 + i % 6]], '#000'); x.globalCompositeOperation = 'source-over'; }],
  v_kind1: [0, 2482, 96, 124, (x, w, h) => kind(x, w, h, '#fffaf0', (l) => { l([[4, 112], [92, 110]], '#3f9d58', 9); kreis(x, 78, 18, 13, '#ffc42e'); eck(x, [[8, 98], [8, 62], [60, 62], [60, 74], [88, 74], [88, 98]], '#d6322c'); l([[14, 54], [70, 40]], '#8a8f98', 5); kreis(x, 26, 100, 10, '#2a2733'); kreis(x, 72, 100, 10, '#2a2733'); text(x, '9', 34, 82, 34, '#ffe9b8'); })],
  v_kind2: [98, 2482, 96, 124, (x, w, h) => kind(x, w, h, '#dff0f6', (l) => { l([[4, 114], [92, 114]], '#8a8f98', 6); maennchen(x, l, 32, 52, 1.25, '#f08a1c'); maennchen(x, l, 70, 76, 0.75, '#2f7fc0', '#8a5638'); l([[48, 62], [60, 82]], '#d99a6c', 4); eck(x, [[18, 36], [46, 36], [40, 24], [24, 24]], '#d6322c'); text(x, 'MY HERO', 48, 13, 22, '#d6322c', { art: HAND, max: 86 }); })],
  v_kind3: [196, 2482, 96, 124, (x, w, h) => kind(x, w, h, '#fff1c9', (l) => { kreis(x, 50, 62, 22, '#e8792a'); for (const q of [-1, 1]) { eck(x, [[50 + q * 20, 54], [50 + q * 18, 28], [50 + q * 4, 44]], '#e8792a'); kreis(x, 50 + q * 8, 60, 3.5, '#2a2733'); } l([[44, 72], [50, 76], [56, 72]], '#2a2733', 3); l([[30, 84], [66, 84], [82, 98], [86, 84]], '#e8792a', 12); text(x, 'COME HOME', 48, 112, 20, '#8f3fa0', { art: HAND, max: 88 }); })],
  v_kind4: [294, 2482, 96, 124, (x, w, h) => kind(x, w, h, '#fffaf0', (l) => { ['#d6322c', '#f08a1c', '#ffc42e', '#3f9d58', '#2f7fc0', '#8f3fa0'].forEach((c, i) => { x.strokeStyle = c; x.lineWidth = 6; x.beginPath(); x.arc(48, 92, 44 - i * 6, PI, 0); x.stroke(); }); for (const [u, c] of [[20, '#c4322c'], [40, '#d8791c'], [62, '#a84a4c'], [80, '#c4322c']]) eck(x, [[u - 9, 116], [u - 9, 92 + u % 7], [u + 9, 92 + u % 7], [u + 9, 116]], c); text(x, 'BKLYN', 48, 24, 26, '#2f7fc0', { art: HAND }); })],
  v_reifen: [0, 2612, 190, 256, (x, w, h) => {   // two tyre tracks that swing out of the gate
    x.clearRect(0, 0, w, h); for (const o of [0, 74]) for (let i = 0; i < 64; i++) { const t = i / 63, y = h - 2 - t * (h - 4), u = 22 + o + t * t * 66, a = Math.min(1, (1 - t) * 1.8) * 0.72 * (i % 13 === 5 ? 0.4 : 1), k = -t * 0.45; x.save(); x.translate(u, y); x.rotate(k); x.fillStyle = `rgba(52,40,70,${a})`; for (const q of [-9, -2, 5]) x.fillRect(q, -1.6 + (q === -2 ? 1.2 : 0), 6, 3.1); x.restore(); } }],
  v_laden: [194, 2612, 200, 108, (x, w, h) => { x.fillStyle = '#ffe0a8'; x.fillRect(0, 0, w, h); x.fillStyle = '#eec88a'; x.fillRect(0, 0, w, 6); x.fillRect(0, h - 8, w, 8); text(x, 'CHARGE HERE', w / 2, 38, 44, '#0f4a52', { art: HAND, max: 184 }); text(x, 'probably safe. – PATCH', w / 2, 80, 25, '#7a2a20', { art: HAND, max: 180, dick: 700 }); }],
  v_funke: [194, 2724, 128, 64, (x, w, h) => { x.fillStyle = '#ffcf3a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a2233'; x.lineWidth = 5; x.strokeRect(4, 4, w - 8, h - 8); text(x, 'FUNKE', w / 2, 35, 50, '#2a2233', { max: 108 }); }],
  v_ballast: [194, 2792, 200, 76, (x, w, h) => { x.clearRect(0, 0, w, h); text(x, 'HOLDS NOW.', w / 2, 26, 46, '#2a2233', { art: HAND, max: 190 }); text(x, '– BALLAST', w / 2 + 20, 60, 30, '#2a2233', { art: HAND, max: 150 }); }],
  v_platz: [0, 2872, 190, 80, (x, w, h) => { x.clearRect(0, 0, w, h); text(x, 'FUNKE ONLY', w / 2, 30, 50, '#ffa040', { dick: 900, max: 180 }); text(x, 'yes, you too, Patch', w / 2, 64, 24, '#fff3dc', { art: HAND, max: 170 }); }],
  v_foto: [194, 2872, 128, 104, (x, w, h) => {   // the three of them before all this, taped up beside the door
    x.fillStyle = '#fffaf0'; x.fillRect(0, 0, w, h); x.fillStyle = '#8fd0e0'; x.fillRect(7, 7, w - 14, 70); x.fillStyle = '#c95742'; x.fillRect(7, 50, w - 14, 27); for (const [u, y, k, c, a, haar] of [[34, 40, 1, '#f47a1c', '#d99a6c', '#7a2a20'], [66, 34, 1.35, '#e8b13a', '#8a5638', '#2a2233'], [98, 46, 0.85, '#1f7f86', '#f0c39a', '#42e8da']]) { x.fillStyle = c; x.fillRect(u - 13 * k, y + 8 * k, 26 * k, 77 - y - 8 * k); kreis(x, u, y - 3 * k, 11 * k, haar); kreis(x, u, y, 9.5 * k, a); } text(x, 'DAY ONE', w / 2, 91, 24, '#24407a', { art: HAND }); }],
  v_mass: [326, 2872, 60, 190, (x, w, h) => {   // who is how tall, in pencil and crayon on the door frame
    x.clearRect(0, 0, w, h); for (const [y, t, c] of [[12, 'BALLAST', '#8a5a10'], [66, 'FUNKE', '#d2501c'], [112, 'PATCH', '#14706e'], [128, '(+ hair)', '#14706e'], [172, 'PICKLES', '#7a3aa0']]) { if (t[0] !== '(') { x.fillStyle = c; x.fillRect(0, y + 9, w, 4); } text(x, t, w / 2, y, t[0] === '(' ? 13 : 19, c, { art: HAND, max: 56 }); } }],
};

const flach = (u, y, v, a = 0) => new THREE.Matrix4().makeRotationY(a).setPosition(u, y, v).multiply(new THREE.Matrix4().makeRotationX(-PI / 2));   // picture lying on the ground, read from the plaza
// letters of the display on a grid 0..2 x 0..4
const LED = { E: [[2, 0, 0, 0, 0, 4, 2, 4], [0, 2, 1.5, 2]], N: [[0, 0, 0, 4, 2, 0, 2, 4]], G: [[2, 3.2, 1.4, 4, 0.5, 4, 0, 3.4, 0, 0.6, 0.5, 0, 2, 0, 2, 1.8, 1.1, 1.8]], I: [[1, 0, 1, 4]], S: [[2, 3.6, 1.5, 4, 0.4, 4, 0, 3.5, 0, 2.5, 2, 1.6, 2, 0.5, 1.6, 0, 0.4, 0, 0, 0.4]], T: [[0, 4, 2, 4], [1, 4, 1, 0]], A: [[0, 0, 0, 3, 1, 4, 2, 3, 2, 0], [0, 1.6, 2, 1.6]], D: [[0, 0, 0, 4, 1.2, 4, 2, 3.2, 2, 0.8, 1.2, 0, 0, 0]], B: [[0, 0, 0, 4, 1.5, 4, 1.9, 3.2, 1.4, 2.1, 0, 2.1], [1.4, 2.1, 2, 1.2, 1.6, 0, 0, 0]], Y: [[0, 4, 1, 2, 2, 4], [1, 2, 1, 0]], 9: [[2, 2, 0, 2, 0, 4, 2, 4, 2, 0, 0, 0]] };
function schrift(f, t, x, y, h, z, d, c) { for (const b of t) { if (LED[b]) for (const p of LED[b]) strich(f, Array.from({ length: p.length / 2 }, (_, i) => [x + p[i * 2] * h / 4, y + p[i * 2 + 1] * h / 4]), d, z, z + 0.004, F(c), S.leucht); x += h * (b === ' ' ? 0.42 : 0.72); } return x; }
// Maltese cross of the fire service: four arms that widen, notched ends
function malteser(q, R, c) { for (let k = 0; k < 4; k++) { const w = k * PI / 2, p = (a, b) => [Math.cos(w) * a * R - Math.sin(w) * b * R, Math.sin(w) * a * R + Math.cos(w) * b * R]; q(p(0, 0), p(0.95, -0.52), p(0.8, 0), c); q(p(0, 0), p(0.8, 0), p(0.95, 0.52), c); } }

// lantern on a scroll arm: iron cage, warm glass, stepped roof
function wandlaterne(f, d, u, y) {
  const c = F('#2c3350'), g = F(GOLD), v = 0.52; f.k(u - 0.11, u + 0.11, y - 0.35, y + 0.35, 0, 0.06, c, S.metall, 'h', 0.03); f.kugel(u, y - 0.2, 0.08, 0.05, 6, g, S.metall);
  schlauch(f, [[u, y + 0.2, 0.05], [u, y + 0.48, 0.22], [u, y + 0.5, 0.44], [u, y + 0.36, v]], 0.035, c, S.metall, 5, 2); schlauch(f, [[u, y - 0.25, 0.05], [u, y - 0.05, 0.24], [u, y + 0.22, 0.26], [u, y + 0.3, 0.14]], 0.025, c, S.metall, 4, 2);
  const o = y + 0.28; f.zyl(u, v, o - 0.08, o + 0.06, 0.12, 0.05, 6, g, S.metall); f.zyl(u, v, o - 0.22, o - 0.08, 0.34, 0.13, 6, c, S.metall, 'u'); f.zyl(u, v, o - 0.28, o - 0.22, 0.31, 0.35, 6, g, S.metall, 'u'); f.zyl(u, v, o - 0.82, o - 0.28, 0.17, 0.265, 6, F('#ffcf7a'), S.leucht, ''); f.zyl(u, v, o - 0.92, o - 0.82, 0.13, 0.21, 6, c, S.metall, 'ou'); f.kugel(u, o - 0.96, v, 0.06, 6, g, S.metall);
  for (let i = 0; i < 6; i++) { const a = i * PI / 3, p = (r, h) => [u + Math.cos(a) * r, h, v + Math.sin(a) * r]; f.stab(p(0.18, o - 0.84), p(0.275, o - 0.26), 0.035, c, S.metall); }
}
function tasse(f, u, y, v, c) { f.zyl(u, v, y, y + 0.17, 0.062, 0.078, 8, F(c), S.lack, ''); f.zyl(u, v, y + 0.13, y + 0.135, 0.07, 0.07, 8, F('#4a2a1c'), S.stoff); schlauch(f, [[u + 0.07, y + 0.14, v], [u + 0.14, y + 0.1, v], [u + 0.065, y + 0.04, v]], 0.014, F(c), S.lack, 4, 2); }

function heim(f, d, bilder) {   // the middle: lanterns, banner, brass nine, two coffees
  for (const u of [10.62, 15.4]) wandlaterne(f, d, u, 4.75);
  f.k(11.2, 11.26, 5.66, 5.72, 0, 0.12, F(GOLD), S.metall); f.k(14.76, 14.82, 5.66, 5.72, 0, 0.12, F(GOLD), S.metall); bilder.push({ name: 'v_banner', m: f.m.clone(), x: 13.01, y: 4.86, z: 0.09, b: 3.62, h: 1.73, schief: -0.012 });
  neun(f, 13, 3.62, 0.37, 0.14, 0.3, F('#ffc85a'), S.metall); f.k(12.72, 13.28, 3.23, 3.29, 0.1, 0.32, F(GOLD, 0.8), S.metall, 'u', 0.02);
  bilder.push({ name: 'v_foto', m: f.m.clone(), x: 11.55, y: 3.12, z: 0.012, b: 0.72, h: 0.585, schief: -0.05 }, { name: 'v_mass', m: f.m.clone(), x: 13.69, y: 1.35, z: 0.176, b: 0.21, h: 1.6 });
  const y = BORD + 0.5; tasse(f, 11.48, y, 0.3, ROT); f.k(10.98, 11.3, y, y + 0.05, 0.14, 0.44, F('#f1e8d6'), S.stoff, 'u'); f.k(11.0, 11.28, y + 0.05, y + 0.054, 0.32, 0.41, F('#4a4468'), S.stoff, 'u');
}
function ballast(f, bilder) {   // the half-open gate: claw marks, and three plates of yellow steel over them
  const z = -0.29; for (const [a, b, e] of [[4.55, 4.6, 0], [4.9, 4.45, 0.3], [5.25, 4.3, 0.55]]) strich(f, [[a, b], [a + 0.75, b - 0.62], [a + 1.25, b - 1.35 + e]], 0.1, z - 0.02, z - 0.015, F('#2b1b30'), S.stoff);
  const platte = (u, y, b, h, w, c, dz, n = 2) => f.mit(eul(u, y, z + dz, 0, 0, w), () => { f.k(-b / 2, b / 2, -h / 2, h / 2, 0, 0.07, F(c), S.lack, 'h', 0.03); for (const sy of [-1, 1]) for (let i = 0; i < n + 1; i++) f.mit(quer(-b / 2 + 0.16 + i * (b - 0.32) / n, sy * (h / 2 - 0.15), 0.07), () => f.zyl(0, 0, 0, 0.07, 0.075, 0.065, 6, F(CHROM), S.metall)); });
  platte(7.95, 3.6, 1.7, 1.5, -0.07, '#e8a01c', 0); platte(5.75, 3.42, 2.3, 1.1, 0.06, GELB, 0.03, 3); platte(6.95, 4.42, 1.5, 0.75, 0.17, GELB, 0.08);
  f.mit(eul(7.95, 3.6, z + 0.076, 0, 0, -0.07), () => { for (let i = 0; i < 4; i++) { const a = -0.62 + i * 0.36; f.quad([a, -0.45, 0], [a + 0.18, -0.45, 0], [a + 0.36, -0.12, 0], [a + 0.18, -0.12, 0], F(DUNKEL), S.lack, [0, 0, 1]); } });
  f.mit(eul(5.75, 3.42, z + 0.03, 0, 0, 0.06), () => bilder.push({ name: 'v_ballast', m: f.m.clone(), x: 0.02, y: 0, z: 0.075, b: 1.5, h: 0.57 }));
  strich(f, [[8.3, 4.36], [8.55, 4.42], [8.8, 4.34], [9.05, 4.38]], 0.05, z - 0.02, z + 0.02, F('#6f6a78'), S.metall);
}
function anzeige(f) {   // display under the open gate
  const u0 = 17.25, u1 = 21.25, y0 = 3.72, y1 = 4.42, v = -0.2; for (const u of [17.7, 20.8]) f.stab([u, y1, v - 0.08], [u, 4.95, v - 0.08], 0.05, F(DUNKEL), S.metall); f.k(u0, u1, y0, y1, v - 0.16, v, F(DUNKEL), S.lack, '', 0.05); f.k(u0 + 0.09, u1 - 0.09, y0 + 0.09, y1 - 0.09, v, v + 0.005, F('#140f22'), S.stoff, 'h');
  const x = schrift(f, 'ENGINE 9', u0 + 0.22, y0 + 0.21, 0.29, v + 0.008, 0.042, '#ffb52e'); f.mit(quer(x + 0.06, y0 + 0.35, v + 0.006), () => f.zyl(0, 0, 0, 0.006, 0.045, 0.045, 10, F('#5fe08a'), S.leucht)); schrift(f, 'STANDBY', x + 0.24, y0 + 0.21, 0.29, v + 0.008, 0.042, '#5fe08a');
}
function gedenken(f, d, bilder) {   // plaque on the foot of the hose tower, the old chief's helmet, flowers, candles
  const u = 24.45, w = 0.2, st = F('#ead6b6'), r = lcg(9); f.k(u - 1.0, u + 1.0, 1.5, 2.72, w, w + 0.07, st, S.stein, 'h', 0.05); f.k(u - 0.87, u + 0.87, 1.62, 2.6, w + 0.07, w + 0.11, F(GOLD, 0.8), S.metall, 'h', 0.03); bilder.push({ name: 'v_gedenk', m: f.m.clone(), x: u, y: 2.11, z: w + 0.114, b: 1.6, h: 0.94 });
  f.k(u - 1.12, u + 1.12, 1.12, 1.24, w, w + 0.52, st, S.stein, '', 0.04); for (const s of [-0.8, 0.8]) f.k(u + s - 0.09, u + s + 0.09, 0.86, 1.12, w, w + 0.36, F('#ead6b6', 0.85), S.stein, 'h', 0.03);
  helm(f, u + 0.02, 1.28, w + 0.28, -PI / 2 - 0.25, '#4a4258', 1.35);
  const strauss = (x, y, z, n, T) => { f.zyl(x, z, y, y + 0.24, 0.06, 0.13, 8, F('#f4ead2'), S.stoff, ''); for (let i = 0; i < n; i++) { const a = i * 2.4, R = 0.05 + 0.028 * i; { const q = [x + Math.cos(a) * R, y + 0.3 + (i % 3) * 0.05 - R * 0.3, z + Math.sin(a) * R * 0.8]; f.zyl(q[0], q[2], q[1] - 0.02, q[1] + 0.045, 0.035, 0.088, 6, F(T[i % T.length], 0.9), S.stoff, ''); f.zyl(q[0], q[2], q[1] + 0.045, q[1] + 0.1, 0.088, 0.04, 6, F(T[i % T.length], 1.15), S.stoff); }; } for (let i = 0; i < 5; i++) { const a = i * 1.257; f.dreieck([x, y + 0.2, z], [x + Math.cos(a) * 0.28, y + 0.32, z + Math.sin(a) * 0.22], [x + Math.cos(a + 0.5) * 0.16, y + 0.26, z + Math.sin(a + 0.5) * 0.14], F('#4e994a'), S.gras, [0, 1, 0]); } };
  strauss(u - 0.72, 1.24, w + 0.26, 6, ['#e8483a', '#ff7f6a', '#fff2dc']); strauss(u + 0.76, 1.24, w + 0.26, 5, ['#ffc63e', '#fff2dc', '#f08a2c']);
  strauss(u - 0.45, BORD, w + 0.55, 6, ['#fff2dc', '#e86a9a', '#ffc63e']); strauss(u + 0.35, BORD, w + 0.62, 5, ['#e8483a', '#fff2dc']);
  for (const [x, z, h] of [[-0.05, 0.62, 0.2], [0.75, 0.5, 0.15], [0.9, 0.66, 0.22]]) { f.zyl(u + x, w + z, BORD, BORD + h, 0.055, 0.055, 7, F(r() < 0.5 ? CREME : '#d6432e'), S.stoff); f.zyl(u + x, w + z, BORD + h, BORD + h + 0.12, 0.032, 0.004, 5, F('#ffc060'), S.leucht, ''); }
}
function schlaeuche(f) {   // a coil at the right gate, its end runs in to the engine
  const y = BORD, gelb = F('#e8b13a'), P = []; for (let i = 0; i <= 29; i++) { const a = i / 13 * 2 * PI, R = 0.46 - i * 0.002; P.push([22.95 + Math.cos(a) * R, y + 0.06 + i / 29 * 0.25, 0.62 + Math.sin(a) * R]); }
  schlauch(f, P, 0.066, gelb, S.stoff, 5, 1); schlauch(f, [[23.41, y + 0.06, 0.62], [23.2, y + 0.05, 1.2], [22.3, y + 0.05, 1.5], [21.3, y + 0.05, 1.05], [20.9, y + 0.05, 0.1], [21.3, y + 0.05, -1.2], [21.0, y + 0.05, -3.2]], 0.055, gelb, S.stoff, 5, 2);
  f.mit(eul(22.72, y + 0.48, 0.7, 0.5, 0, PI / 2 - 0.1), () => { f.zyl(0, 0, -0.26, -0.06, 0.05, 0.07, 7, F(GOLD), S.metall, 'u'); f.zyl(0, 0, -0.06, 0.02, 0.09, 0.09, 7, F(ROT), S.lack, 'ou'); f.zyl(0, 0, 0.02, 0.26, 0.06, 0.04, 7, F(GOLD, 1.2), S.metall); });
  for (const [u, c, a] of [[16.0, CREME, 0.12], [15.98, ROT, -0.1]]) { const o = c === ROT ? 0.3 : 0; f.mit(eul(u, y + 0.25, 0.3 + o, a, -0.18).multiply(quer(0, 0, 0)), () => { for (const [q, s] of [[0.25, 1], [0.19, 0.78], [0.13, 1]]) f.zyl(0, 0, -0.07, 0.07, q, q, 10, F(c, s), S.stoff); f.zyl(0, 0, -0.085, 0.085, 0.055, 0.055, 6, F(GOLD), S.metall); }); }
}
function boden(f, bilder) {   // worn yellow paint and tyre marks before both gates
  const r = lcg(12), y = BORD + 0.012, c = F('#ffbe2a'), T = [[DEPOT.x1 - 52, DEPOT.x1 - 46.5], [DEPOT.x1 - 39.5, DEPOT.x1 - 34]];
  const linie = (a, b, w) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], p = (t, q) => [a[0] + e[0] * t - e[1] * q, y, a[1] + e[1] * t + e[0] * q]; let t = 0; while (t < l - 0.1) { const n = Math.min(l, t + 0.35 + r() * 0.9), k = () => (r() - 0.5) * 0.16, h = w / 2, o = r() < 0.25 ? h * (0.2 + r() * 0.5) : h; f.quad(p(t + k(), -h), p(n + k(), -h), p(n + k(), o), p(t + k(), o), c, S.putz, [0, 1, 0]); t = n + (r() < 0.45 ? 0.05 + r() * 0.16 : 0.012); } };
  T.forEach(([a, b], i) => {
    for (const u of [a + 0.12, b - 0.12]) linie([u, 0.55], [u, 4.1], 0.17); linie([a + 0.04, 4.1], [b - 0.04, 4.1], 0.17); linie([a + 0.2, 2.75], [b - 0.2, 2.75], 0.12);
    for (let u = a + 0.45; u < b - 1.3; u += 0.86) linie([u, 2.9], [u + 1.0, 3.95], 0.24);
    bilder.push({ name: 'v_reifen', m: f.m.clone().multiply(flach(i ? (a + b) / 2 - 0.5 : (a + b) / 2 + 0.4, y + 0.002, 2.9, i ? PI : 0)), x: 0, y: 0, z: 0, b: 4.2, h: 5.6 });
    bilder.push({ name: 'v_frei', m: f.m.clone().multiply(flach((a + b) / 2, y + 0.003, 1.95)), x: 0, y: 0, z: 0, b: 4.5, h: 0.95 });
  });
}
// the big flag at the tower corner. Every row of corners swings round its own point of the pole, so the cloth stays on it.
function flagge(f, b) {
  const O = [26.12, 9.1, 0.35], p = [0.5, 0.68, 0.45], L = 4.1, H = 2.5, W = 4.1, l = Math.hypot(...p), e = p.map((q) => q / l), am = (t) => O.map((q, i) => q + e[i] * t), m = 8;
  f.k(25.86, 26.24, 8.8, 9.4, 0.18, 0.3, F(GOLD), S.metall, 'h', 0.04); f.stab(am(-0.12), am(L), 0.1, F(CREME), S.lack); f.stab(am(0), am(0.5), 0.16, F(GOLD), S.metall); f.kugel(...am(L + 0.08), 0.14, 10, F(GOLD), S.metall); f.stab([26.1, 10.9, 0.1], am(2.2), 0.03, F(DUNKEL), S.metall);
  // cloth: s = 0 at the tip .. 1 along the pole, t = 0 at the pole .. 1 at the loose end; it falls more the further out
  const tuch = (s, t) => { const h = am(L - 0.12 - s * H), w = t * W; return [h[0] + w * (0.68 - 0.24 * t), h[1] - w * (0.42 + 0.36 * t) + 0.12 * Math.sin(t * 7 + s * 1.2), h[2] + w * 0.12 + 0.2 * Math.sin(t * 7.5 + s * 1.6) * t]; };
  const bahn = (s0, s1, t0, t1, n, c, aus, dn = 0) => { const N = (s, t) => { const a = tuch(s, t - 0.01), q = tuch(s, t + 0.01), g = tuch(s - 0.01, t), h = tuch(s + 0.01, t), x = q.map((v, i) => v - a[i]), z = h.map((v, i) => v - g[i]), k = [x[1] * z[2] - x[2] * z[1], x[2] * z[0] - x[0] * z[2], x[0] * z[1] - x[1] * z[0]], len = Math.hypot(...k); return k.map((v) => v / len); }, i0 = b.s.length;
    for (const s of [s0, s1]) for (let j = 0; j <= n; j++) { const t = t0 + (t1 - t0) * j / n, k = N(s, t), q = tuch(s, t).map((v, i) => v + k[i] * dn * aus); b.weg(B.fahne, 0.6, 0.085, 3.6, am(L - 0.12 - s * H), () => b._ecke(q, k.map((v) => v * aus), F(c), S.stoff)); }
    for (let j = 0; j < n; j++) { const a = i0 + j, d = a + n + 1; if (aus < 0) b.i.push(a, a + 1, d + 1, a, d + 1, d); else b.i.push(a, d + 1, a + 1, a, d, d + 1); } };
  const stern = (s, t, R, c, zacken, aus) => { const P = Array.from({ length: zacken * 2 }, (_, i) => { const a = i / zacken * PI, q = R * (i % 2 ? 0.42 : 1); return [s + Math.sin(a) * q / H, t + Math.cos(a) * q / W]; }); fleck([[s, t], ...P, P[0]], c, aus); };
  const fleck = (P, c, aus) => { const i0 = b.s.length; for (const [s, t] of P) { const q = tuch(s, t), g = tuch(s, t + 0.01), h = tuch(s + 0.01, t), x = g.map((v, i) => v - q[i]), z = h.map((v, i) => v - q[i]), k = [x[1] * z[2] - x[2] * z[1], x[2] * z[0] - x[0] * z[2], x[0] * z[1] - x[1] * z[0]], len = Math.hypot(...k); b.weg(B.fahne, 0.6, 0.085, 3.6, am(L - 0.12 - s * H), () => b._ecke(q.map((v, i) => v + k[i] / len * 0.035 * aus), k.map((v) => v / len * aus), F(c), S.stoff)); } for (let i = 1; i + 1 < P.length; i++) b.i.push(i0, i0 + i, i0 + i + 1, i0, i0 + i + 1, i0 + i); };
  b.mit(f.m, () => { for (const aus of [1, -1]) {
    for (let i = 0; i < 13; i++) for (const [t0, t1, n] of i < 7 ? [[0.42, 1, 5]] : [[0, 1, m]]) bahn(i / 13, (i + 1) / 13, t0, t1, n, i % 2 ? '#fff3dc' : '#d8372c', aus);
    bahn(0, 7 / 13, 0, 0.42, 4, NAVY, aus);   // blue field: Maltese cross in a ring of eleven stars, as on the station's nine
    malteser((u, v, w) => fleck([u, v, w].map(([x, y]) => [3.5 / 13 + y / H, 0.21 + x / W]), '#ffc63e', aus), 0.33, 0); if (aus < 0) for (let i = 0; i < 11; i++) { const a = i / 11 * 2 * PI; stern(3.5 / 13 + Math.sin(a) * 0.52 / H, 0.21 + Math.cos(a) * 0.68 / W, 0.1, '#fff3dc', 5, aus); }
  } });
}

export function baueVorplatz({ zelle, bilder, bewegt, dunst }) {
  const D = DEPOT, V = VORPLATZ_B, vorn = (x, fn, z = 43) => zelle(x, z).in(D.x1, 0, D.z0, PI, fn), west = (z, fn) => zelle(29, z).in(D.x0, BORD, D.z0, -PI / 2, fn), nach = (u, v) => [D.x1 - u, D.z0 - v];
  // what stands further out belongs to the plaza's cell: the house's own cell must not grow, or it is drawn from Fulton Avenue too
  vorn(50, (f) => boden(f, bilder), 39);
  vorn(50, (f) => { heim(f, dunst, bilder); ballast(f, bilder);
    // children's drawings, taped behind the panes of the ground floor window
    for (const [n, u, y, s] of [['v_kind2', 1.59, 2.98, 0.04], ['v_kind1', 2.21, 3.06, -0.05], ['v_kind4', 1.59, 4.0, -0.03], ['v_kind3', 2.21, 4.03, 0.03]]) bilder.push({ name: n, m: f.m.clone(), x: u, y, z: -0.305, b: 0.47, h: 0.61, schief: s }); });
  vorn(41, (f) => { anzeige(f); gedenken(f, dunst, bilder); schlaeuche(f); }); vorn(31, (f) => flagge(f, bewegt));
  for (const [u, y, v, g, c] of [[10.62, 4.5, 0.6, 1.0, '#a8622a'], [15.4, 4.5, 0.6, 1.0, '#a8622a'], [24.45, 1.4, 0.8, 1.1, '#6a3a18'], [19.3, 4.05, 0.1, 1.5, '#4a2c0c']]) { const [x, z] = nach(u, v); dunst.schein(x, y, z, g, c); }
  for (const u of [11.48, 11.77]) dunst.dampf(D.x1 - u, BORD + 0.7, D.z0 - 0.3, 0.09, 0.55, 4);
  { const [x, z, a] = V.brush; zelle(x, 39).in(x, BORD, z, a, (f) => { brushtruck(f, bilder); for (const [u, v] of [[-1.35, -1.6]]) { f.k(u - 0.2, u + 0.2, 0, 0.05, v - 0.2, v + 0.2, F(DUNKEL), S.stoff, 'u'); f.zyl(u, v, 0.05, 0.28, 0.15, 0.105, 8, F('#f28a1e'), S.lack, ''); f.zyl(u, v, 0.28, 0.42, 0.105, 0.075, 8, F('#f4ecdc'), S.lack, ''); f.zyl(u, v, 0.42, 0.62, 0.075, 0.03, 8, F('#f28a1e'), S.lack); } }); dunst.dampf(x - 0.2, BORD + 1.35, z - 1.3, 0.35, 1.6, 5); }
  { const [x, z, a] = V.motorrad; zelle(x, z).in(x, BORD, z, a, (f) => motorrad(f, bilder)); }
  { const [x, z, a] = V.laden; zelle(x, z).in(x, BORD, z, a, (f) => ladestation(f, bewegt, bilder)); dunst.schein(x - 0.55, BORD + 1.3, z + 0.74, 1.3, '#127a74'); dunst.schein(x - 0.7, BORD + 1.0, z, 0.8, '#0c4a48'); }
  west(50, (f) => bilder.push({ name: 'v_platz', m: f.m.clone().multiply(flach(6.4, 0.014, 1.75)), x: 0, y: 0, z: 0, b: 1.9, h: 0.8 }));
  west(56, (f) => f.in(13, 0, 0, 0, () => korb(f, 4.2, 0.9)));
  { const f = zelle(28, 53); ball(f, 28.6, BORD + 0.13, 52.6); }
}
