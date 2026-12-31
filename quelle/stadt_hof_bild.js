// The picture of the yard behind Nora's kiosk (data: stadt_hof.js): van, roller gate, gangway, garages, Chalk's arrows.
import { Matrix4 } from 'three';
import { S, F, lcg } from './brooklynform.js';
import { schrift } from './schrift.js';
import { TAFELN, satz, kreis, eck } from './stadt_ga_tafeln.js';
import { stuhl } from './stadt_ga_bild.js';
import { HAUS_GA } from './stadt_grandavenue.js';
import { HOF_Y as Y, HINTERTUER, STEG, MARKISE_HOF, TRITT_HOF, TOR, KISTEN_HOF, WAGEN_HOF, PALETTEN, HOF_DINGE, WAESCHE, waescheP, KUECHE, TROPF, stufenHof } from './stadt_hof.js';

const PI = Math.PI, EISEN = '#23262b', ROST = '#2f4a4c', ROST2 = '#8f979a', HOLZ = '#9a6238', TUERKIS = '#42dccb', PINK = '#e048ac', GELB = '#ffd86a';

function steg(f) {
  const c = F(ROST), g = F(ROST2), St = STEG, z0 = St.z0;
  const gelaender = (a, b, y, z) => { f.stab([a, y + 1.02, z], [b, y + 1.02, z], 0.05, c, S.lack); const n = Math.max(1, Math.round(Math.abs(b - a) / 0.9)); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; f.stab([x, y, z], [x, y + 1.02, z], 0.035, c, S.lack); } };
  for (const [a, b, y] of stufenHof()) { f.k(a, b, y - 0.07, y, z0, St.z1, g, S.metall); f.stab([b, y, z0 + 0.04], [b, y + 1.0, z0 + 0.04], 0.03, c, S.lack); }
  f.stab([St.fuss, Y + 1.3, z0 + 0.04], [St.fuss - St.stufen * St.lauf, St.y + 1.0, z0 + 0.04], 0.05, c, S.lack);
  for (const [a, b] of St.teile) { f.k(a, b, St.y - 0.1, St.y, z0, St.z1, g, S.metall); f.k(a, b, St.y - 0.2, St.y - 0.1, z0, z0 + 0.08, c, S.lack); for (const x of [a + 0.3, b - 0.3]) f.stab([x, St.y - 0.2, z0], [x, St.y - 1.3, St.z1], 0.07, c, S.lack); }
  for (const x of [-122.6, -124.8]) f.k(x - 0.06, x + 0.06, St.y - 0.04, St.y + 0.012, z0, St.z1, F(GELB), S.lack);   // the gap is marked
  const [a, b, v] = St.balkon; f.k(a, b, St.y - 0.1, St.y, v, z0, g, S.metall); for (let x = a + 0.12; x < b - 0.05; x += 0.16) f.k(x, x + 0.035, St.y, St.y + 0.004, v + 0.06, z0 - 0.03, c, S.lack, 'u'); gelaender(a, b, St.y, v); for (const x of [a, b]) { f.stab([x, St.y + 1.02, v], [x, St.y + 1.02, z0], 0.05, c, S.lack); f.stab([x, St.y - 0.1, v], [x, St.y - 1.2, St.z1], 0.06, c, S.lack); }
  for (const [x, i] of [[a + 0.24, 0], [b - 0.24, 1]]) { f.k(x - 0.13, x + 0.13, St.y, St.y + 0.24, v + 0.06, v + 0.32, F('#b5603a'), S.stein, 'u', 0.02); for (let k = 0; k < 5; k++) f.kugel(x + Math.cos(k * 2.4) * 0.09, St.y + 0.32 + (k % 3) * 0.05, v + 0.19 + Math.sin(k * 2.4) * 0.09, 0.09, 6, F(k % 2 === i ? '#4f7a35' : '#6f9a3a'), S.gras); }
  gelaender(...St.teile[0], St.y, z0); gelaender(St.teile[1][0], St.balkon[0], St.y, z0); gelaender(St.balkon[1], St.teile[1][1], St.y, z0);
  // a fire escape as the houses have them: stringers, plates bolted to the wall, rust where the joints are
  for (const dz of [0.04, St.z1 - z0 - 0.04]) f.stab([St.fuss, Y + 0.05, z0 + dz], [St.fuss - St.stufen * St.lauf, St.y - 0.1, z0 + dz], 0.07, c, S.lack, 0.16);
  const rost = F('#9a5430'), r = lcg(7);
  for (const x of [-113.2, -117.2, -119.8, -122.4, -125, -127.4, -128.8]) {
    const y = x > St.fuss - St.stufen * St.lauf ? Y + (St.fuss - x) / (St.stufen * St.lauf) * (St.y - Y) : St.y;
    f.k(x - 0.11, x + 0.11, y - 0.3, y - 0.02, St.z1 - 0.04, St.z1, c, S.metall); for (const [u, v] of [[-0.07, -0.07], [0.07, -0.07], [-0.07, -0.25], [0.07, -0.25]]) f.kugel(x + u, y + v, St.z1 - 0.045, 0.018, 5, F(ROST2), S.metall);
    for (let i = 0; i < 3; i++) f.kugel(x + (r() - 0.5) * 0.3, y - 0.06 - r() * 0.5, St.z1 - 0.005, 0.025 + r() * 0.04, 6, rost, S.stoff, 1.4);
  }
  // down again: a striped awning and a bin
  const [m0, m1, mh] = MARKISE_HOF; for (let i = 0; i < 5; i++) f.k(m0 + i * (m1 - m0) / 5, m0 + (i + 1) * (m1 - m0) / 5, mh - 0.1, mh, z0, St.z1, F(i % 2 ? '#f6ecd8' : '#c4522c'), S.tuch); f.k(m0, m1, mh - 0.3, mh - 0.1, z0, z0 + 0.04, F('#c4522c'), S.tuch);
  const [t0, t1, th] = TRITT_HOF; f.k(t0, t1, Y, th - 0.08, z0 + 0.2, St.z1, F('#3a5a4a'), S.lack, 'u', 0.05); f.k(t0 - 0.04, t1 + 0.04, th - 0.08, th, z0 + 0.15, St.z1, F('#2f4a3c'), S.lack, '', 0.03);
}
function rolltor(f, T) {
  const { x, z0, auf0, auf1, z1, h, spalt } = TOR, holz = F('#b98a5a');
  // two wooden walls the kids built to skate and climb on: planks, a steel coping on top, painted on both faces
  for (const [a, b] of [[z0, auf0], [auf1, z1]]) {
    f.k(x - 0.15, x + 0.15, Y - 0.1, h, a, b, holz, S.holz, 'u', 0.02); f.stab([x, h + 0.04, a], [x, h + 0.04, b], 0.12, F('#c4ccd4'), S.metall);
    for (const s of [1, -1]) f.in(x + s * 0.165, 0, (a + b) / 2, s * PI / 2, () => tafel(T, f, s > 0 ? 'rampe9' : 'rampe', 0, (Y + h) / 2, 0, b - a - 0.08, h - Y - 0.1));
  }
  for (let y = spalt, i = 0; y < h - 0.01; y += 0.15, i++) f.k(x - 0.05, x + 0.05, y, Math.min(h, y + 0.14), auf0, auf1, F(i % 2 ? '#8a9298' : '#a4acb2'), S.metall);
  f.k(x - 0.09, x + 0.09, spalt - 0.08, spalt, auf0, auf1, F(GELB), S.lack);
  for (const z of [auf0 + 0.06, auf1 - 0.06]) f.k(x - 0.11, x + 0.11, Y, h, z - 0.06, z + 0.06, F(EISEN), S.metall);
}
function kisten(f) {   // old travel crates on castors: slats, iron corners, stickers
  KISTEN_HOF.forEach(([a, b, c, d, h], i) => {
    const e = F(EISEN), u = Y + 0.12, o = Y + h;
    f.k(a, b, u, o, c, d, F(i ? '#8a5a3c' : '#a86a3a'), S.holz, '', 0.035);
    for (const x of [a + 0.1, b - 0.1]) for (const z of [c + 0.12, d - 0.12]) { f.stab([x, Y + 0.14, z], [x, Y + 0.06, z], 0.05, e, S.metall); f.kugel(x, Y + 0.055, z, 0.055, 7, e, S.stoff); }
    for (const x of [a, b]) for (const z of [c, d]) f.k(x - 0.05, x + 0.05, u - 0.01, o + 0.012, z - 0.05, z + 0.05, F('#8f979a'), S.metall, 'u', 0.012);
    for (const y of [u + (o - u) * 0.34, u + (o - u) * 0.67]) { for (const z of [c - 0.008, d + 0.008]) f.k(a + 0.05, b - 0.05, y - 0.008, y + 0.008, z - 0.004, z + 0.004, e, S.stoff); for (const x of [a - 0.008, b + 0.008]) f.k(x - 0.004, x + 0.004, y - 0.008, y + 0.008, c + 0.05, d - 0.05, e, S.stoff); }
    for (const [x, s, z, y, col] of [[a - 0.014, -1, c + 0.35, 0.36, PINK], [a - 0.014, -1, d - 0.4, 0.48, TUERKIS], [b + 0.014, 1, c + 0.5, 0.42, GELB]]) f.in(x, Y + y, z, s * PI / 2, () => { f.k(-0.13, 0.13, -0.09, 0.09, -0.004, 0.002, F('#fff0d2'), S.lack, 'h'); f.k(-0.09, 0.09, -0.05, 0.05, 0.002, 0.006, F(col), S.lack, 'h'); });
  });
}
function lieferwagen(f) {   // cab towards the gate, back doors to the kiosk
  const [x0, x1, z0, z1] = WAGEN_HOF, weiss = F('#e8e2d4'), rot = F('#c4522c'), glas = F('#4a6a7a');
  f.k(x0 + 1.3, x1, 0.62, 2.35, z0, z1, weiss, S.lack, '', 0.12); f.k(x0, x0 + 1.3, 0.62, 1.45, z0, z1, rot, S.lack, '', 0.1); f.k(x0 + 0.35, x0 + 1.3, 1.45, 2.05, z0 + 0.06, z1 - 0.06, rot, S.lack, '', 0.16); f.k(x0 + 0.34, x0 + 0.37, 1.55, 1.95, z0 + 0.2, z1 - 0.2, glas, S.glas);
  for (const z of [z0 - 0.005, z1 + 0.005]) { f.k(x0 + 0.55, x0 + 1.15, 1.55, 1.95, z - 0.005, z + 0.005, glas, S.glas); f.k(x0 + 1.5, x1 - 0.15, 1.15, 1.4, z - 0.005, z + 0.005, rot, S.lack); }
  f.k(x0, x1, 0.42, 0.62, z0 + 0.1, z1 - 0.1, F(EISEN), S.metall); f.k(x1 - 0.02, x1 + 0.02, 0.7, 2.25, (z0 + z1) / 2 - 0.02, (z0 + z1) / 2 + 0.02, F(EISEN), S.metall);
  for (const x of [x0 + 0.75, x1 - 0.8]) for (const [z, a] of [[z0 + 0.12, PI], [z1 - 0.12, 0]]) f.in(x, 0.5, z, a, () => { for (let i = 0; i < 12; i++) { const u = i / 12 * 2 * PI, v = (i + 1) / 12 * 2 * PI; f.stab([Math.cos(u) * 0.27, Math.sin(u) * 0.27, 0.08], [Math.cos(v) * 0.27, Math.sin(v) * 0.27, 0.08], 0.18, F('#1c1c22'), S.stoff); } f.kugel(0, 0, 0.14, 0.09, 6, F(ROST2), S.metall); });
  f.k(x0 - 0.05, x0, 0.75, 0.95, z0 + 0.15, z0 + 0.4, F('#ffe9a8'), S.leucht); f.k(x0 - 0.05, x0, 0.75, 0.95, z1 - 0.4, z1 - 0.15, F('#ffe9a8'), S.leucht);
  f.in((x0 + 1.3 + x1) / 2, 0, z1 + 0.02, 0, () => schrift(f, 'NORA', 0, 1.65, 0, 0.065, F('#24503c'), S.lack, 0.01));
}
function garagen(f) {   // three doors in the back wall of the pharmacy and the junk shop
  for (const [i, [a, b, c]] of [[-14.6, -12.2, '#3f7a8a'], [-11.7, -9.3, '#8a5a3c'], [-8.9, -6.6, '#4a6a58']].entries()) {
    f.k(-112.12, -112, Y, 2.5, a - 0.14, b + 0.14, F('#d8c8b0'), S.stein, 'u', 0.02); for (let y = Y; y < 2.3; y += 0.3) f.k(-112.16, -112.1, y, y + 0.27, a, b, F(c, 0.95 + (Math.round(y * 10) % 2) * 0.1), S.metall);
    f.k(-112.2, -112.15, 1.05, 1.15, (a + b) / 2 - 0.2, (a + b) / 2 + 0.2, F(EISEN), S.metall); f.in(-112.2, 0, (a + b) / 2, -PI / 2, () => schrift(f, String(i + 1), 0, 1.75, 0, 0.06, F('#fff0d2'), S.lack, 0.01));
  }
}
// ---- painted pictures of the yard (one atlas with the signs of the avenue; clear parts are cut away)
const spray = (x, c, b, P) => { x.strokeStyle = c; x.lineWidth = b; x.lineCap = x.lineJoin = 'round'; x.beginPath(); P.forEach(([a, e], i) => (i ? x.lineTo(a, e) : x.moveTo(a, e))); x.stroke(); };
const klecks = (x, a, b, r, c, seed, n = 14) => { const z = lcg(seed); kreis(x, a, b, r, c); for (let i = 0; i < n; i++) { const w = z() * 7, l = r * (1 + z() * 1.1); kreis(x, a + Math.cos(w) * l, b + Math.sin(w) * l, r * (0.05 + z() * 0.16), c); } };
const holzbild = (x, w, h) => { const z = lcg(w); for (let i = 0; i * 64 < w; i++) { x.fillStyle = ['#b98a5a', '#a8784a', '#c49668'][i % 3]; x.fillRect(i * 64, 0, 62, h); x.fillStyle = '#5a3420'; x.fillRect(i * 64 + 62, 0, 2, h); for (const y of [14, h / 2, h - 16]) kreis(x, i * 64 + 31, y, 4, '#4a4248'); } x.strokeStyle = 'rgba(60,30,16,.25)'; x.lineWidth = 2; for (let i = 0; i < 60; i++) { const a = z() * w, b = z() * h; x.beginPath(); x.moveTo(a, b); x.lineTo(a + z() * 6 - 3, b + 20 + z() * 50); x.stroke(); } };
const rampe = (neun) => [256, 448, (x, w, h) => {
  holzbild(x, w, h);
  x.fillStyle = neun ? '#e048ac' : '#2f8f9a'; x.beginPath(); x.moveTo(0, h * 0.42); x.quadraticCurveTo(w * 0.12, h * 0.9, w, h * 0.93); x.lineTo(w, h); x.lineTo(0, h); x.fill();   // the curve of a ramp, painted
  spray(x, neun ? '#42dccb' : '#ffd86a', 12, [[0, h * 0.4], [30, h * 0.66], [74, h * 0.81], [140, h * 0.89], [w, h * 0.915]]);
  if (neun) { klecks(x, 128, 140, 70, '#2b2350', 9); satz(x, '9', w, 190, { y: 146, c: '#ffd86a', gr: 190, dick: 900 }); }
  else { klecks(x, 90, 120, 34, '#42dccb', 4); klecks(x, 180, 190, 26, '#ffd86a', 5); satz(x, 'SKATE', w * 0.9, 90, { y: 250, c: '#fff0d2', gr: 76, dick: 900, kippe: 'italic' }); }
}];
const pfeil = (c) => [128, 256, (x, w) => { spray(x, c, 22, [[62, 236], [66, 150], [62, 44]]); spray(x, c, 22, [[24, 92], [62, 30], [106, 86]]); for (const [a, b, l] of [[62, 232, 20], [30, 92, 34], [100, 88, 22]]) spray(x, c, 6, [[a, b], [a, b + l]]); const z = lcg(c.length + c.charCodeAt(1)); for (let i = 0; i < 90; i++) kreis(x, 20 + z() * 90, 26 + z() * 220, 0.8 + z() * 1.8, c); }];
Object.assign(TAFELN, {
  rampe9: rampe(true), rampe: rampe(false), pfeil_t: pfeil(TUERKIS), pfeil_p: pfeil(PINK), pfeil_g: pfeil(GELB),
  // Chalk's wall: the crown, the elevated line, the 9, over pieces that older hands left
  chalkwand: [1536, 704, (x, w, h) => {
    x.globalAlpha = 0.55; for (const [t, a, b, c, k] of [['VEGA', 90, 120, '#7a9a6a', -0.08], ['HEIGHTS', 1330, 90, '#8a6a9a', 0.06], ['K-RO 88', 140, 600, '#5a7aa8', 0.04], ['LUZ', 1420, 590, '#b8704a', -0.1]]) { x.save(); x.translate(a, b); x.rotate(k); x.font = 'italic 900 88px Impact, sans-serif'; x.textAlign = 'center'; x.fillStyle = c; x.fillText(t, 0, 0); x.restore(); } x.globalAlpha = 1;
    for (const [a, b, r, c, s] of [[380, 380, 200, '#2b2350', 1], [760, 340, 270, '#2b2350', 2], [1140, 390, 210, '#2b2350', 3], [250, 260, 90, '#42dccb', 4], [1300, 250, 100, '#e048ac', 5], [560, 560, 90, '#e048ac', 6], [1010, 560, 80, '#42dccb', 7]]) klecks(x, a, b, r, c, s, 22);
    for (let i = 0; i < 16; i++) { const a = -2.9 + i * 0.175; spray(x, i % 2 ? '#ffd86a' : '#ff9a5a', 16, [[768 + Math.cos(a) * 250, 380 + Math.sin(a) * 250], [768 + Math.cos(a) * 330, 380 + Math.sin(a) * 330]]); }
    // the skyline and the elevated train
    x.fillStyle = '#4a3a86'; const z = lcg(12); for (let a = 190; a < 1340; a += 62) { const t = 60 + z() * 140; x.fillRect(a, 520 - t, 54, t); x.fillStyle = '#ffd86a'; for (let i = 0; i < 4; i++) x.fillRect(a + 10 + (i % 2) * 24, 534 - t + (i >> 1) * 26, 9, 12); x.fillStyle = '#4a3a86'; }
    x.fillStyle = '#140a28'; x.fillRect(150, 520, 1240, 22); for (let a = 180; a < 1380; a += 150) { x.fillRect(a, 540, 16, 110); spray(x, '#140a28', 10, [[a + 8, 590], [a + 60, 542]]); }
    for (let i = 0; i < 3; i++) { const a = 200 + i * 222; x.fillStyle = '#42dccb'; x.beginPath(); x.roundRect(a, 446, 214, 74, 18); x.fill(); x.fillStyle = '#fff0d2'; for (let k = 0; k < 4; k++) x.fillRect(a + 18 + k * 48, 462, 34, 28); x.fillStyle = '#e048ac'; x.fillRect(a, 500, 214, 8); }
    // the 9 and the crown
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 400px Impact, "Arial Black", sans-serif'; x.lineWidth = 34; x.strokeStyle = '#140a28'; x.strokeText('9', 1070, 280); x.fillStyle = '#e048ac'; x.fillText('9', 1070, 280); x.lineWidth = 8; x.strokeStyle = '#fff0d2'; x.strokeText('9', 1070, 280);
    const K = [[450, 360], [410, 130], [540, 240], [640, 70], [740, 240], [870, 130], [830, 360]]; spray(x, '#140a28', 44, [...K, K[0]]); eck(x, '#ffd86a', ...K); spray(x, '#fff0d2', 9, [[470, 330], [446, 172], [540, 270], [640, 120]]); for (const [a, b] of [[410, 130], [640, 70], [870, 130]]) { kreis(x, a, b, 26, '#140a28'); kreis(x, a, b, 18, '#42dccb'); }
    for (const [a, c] of [[540, '#e048ac'], [640, '#42dccb'], [740, '#e048ac']]) { kreis(x, a, 322, 20, '#140a28'); kreis(x, a, 322, 13, c); }
    // drips and signatures
    const r = lcg(31); for (let i = 0; i < 26; i++) { const a = 200 + r() * 1140, b = 540 + r() * 60; spray(x, ['#42dccb', '#e048ac', '#ffd86a', '#2b2350'][i % 4], 7, [[a, b], [a, b + 20 + r() * 80]]); }
    satz(x, 'marisol ✦', 260, 70, { y: 650, c: '#fff0d2', gr: 56, kippe: 'italic' }); x.save(); x.translate(1120, 620); satz(x, 'CHALK', 300, 90, { y: 30, c: '#42dccb', gr: 72, dick: 900 }); x.restore();
  }],
  huepfen: [192, 512, (x, w) => { const z = lcg(3); x.strokeStyle = '#f6f0dc'; x.lineWidth = 7; [[64, 440, 1], [64, 376, 2], [64, 312, 3], [30, 248, 4], [98, 248, 5], [64, 184, 6], [30, 120, 7], [98, 120, 8]].forEach(([a, b, n]) => { x.strokeRect(a + z() * 3, b + z() * 3, 64, 62); x.font = '700 40px "Comic Sans MS", cursive'; x.textAlign = 'center'; x.fillStyle = ['#8fd8ff', '#ff9ac0', '#ffe27a'][n % 3]; x.fillText(String(n), a + 32, b + 45); }); x.beginPath(); x.arc(w / 2, 114, 66, Math.PI, 0); x.stroke(); }],
  kinderbild: [384, 320, (x) => {   // a child's drawing: a hero with a helmet, a paper bird, a big sun
    spray(x, '#ff9ac0', 8, [[120, 130], [120, 220], [86, 290]]); spray(x, '#ff9ac0', 8, [[120, 220], [156, 290]]); spray(x, '#ff9ac0', 8, [[70, 190], [120, 160], [180, 120]]); spray(x, '#f6f0dc', 8, Array.from({ length: 17 }, (_, i) => [120 + Math.cos(i / 16 * 7) * 34, 96 + Math.sin(i / 16 * 7) * 34])); spray(x, '#ff6a4a', 14, [[80, 74], [96, 44], [144, 44], [160, 74], [80, 74]]);
    spray(x, '#ffe27a', 9, Array.from({ length: 17 }, (_, i) => [308 + Math.cos(i / 16 * 7) * 30, 66 + Math.sin(i / 16 * 7) * 30])); for (let i = 0; i < 9; i++) spray(x, '#ffe27a', 7, [[308 + Math.cos(i * 0.7) * 42, 66 + Math.sin(i * 0.7) * 42], [308 + Math.cos(i * 0.7) * 58, 66 + Math.sin(i * 0.7) * 58]]);
    spray(x, '#8fd8ff', 7, [[220, 170], [268, 190], [310, 150], [290, 214], [246, 214], [220, 170]]); satz(x, 'FUNKE!', 384, 50, { y: 300, c: '#b8e08a', gr: 40, f: '"Comic Sans MS", cursive' });
  }],
});
const tafel = (T, f, name, x, y, z, b, h) => T.push({ name, m: f.m.clone(), x, y, z, b, h });
const LIEGT = new Matrix4().makeRotationX(-PI / 2);
const amBoden = (T, f, name, x, z, a, b, h, y = 0.172) => f.in(x, y, z, a, () => f.mit(LIEGT, () => tafel(T, f, name, 0, 0, 0, b, h)));

// inside the yard: the two slanted walls on the west side and the crown's house cut the corners off
const imHof = (x, z) => x < -112.15 && z < 16.95 && z > -13.8 && x > (z < -5.6 ? -123.3 + Math.max(0, z + 13.9) * -0.57 : z < 3 ? -130 : -130.9 - (z - 3.3) * 0.55);
function boden(f, T) {
  // concrete slabs poured at different times, joints between them, mended patches, cracks with weeds
  const r = lcg(211), TON = ['#b7a69a', '#a89890', '#c2b0a0', '#9d9092', '#b09c8c'];
  for (let z = -13.8; z < 16.9; z += 2.2) for (let x = -112.2 - (Math.round(z / 2.2) % 2) * 1.1; x > -137; x -= 2.6) {
    const x0 = x - 2.56, z1 = z + 2.16; if (![[x, z], [x0, z], [x, z1], [x0, z1]].every(([a, b]) => imHof(Math.min(a, -112.2), Math.min(b, 16.9)))) continue;
    const a = x0, b = Math.min(x, -112.2), d = Math.min(z1, 16.92), y = 0.155; f.quad([a, y, d], [b, y, d], [b, y, z], [a, y, z], F(TON[r() * TON.length | 0], 0.93 + r() * 0.1), S.beton, [0, 1, 0]);
  }
  for (const [x, z] of [[-116.5, 3], [-124.8, 7], [-119, 14], [-127.5, -1.5], [-115, -9], [-131.5, 8.5], [-121, 6.2]]) {
    let px = x, pz = z; for (let i = 0; i < 6; i++) { const qx = px + 0.18 + r() * 0.2, qz = pz + (r() - 0.5) * 0.45; f.stab([px, 0.158, pz], [qx, 0.158, qz], 0.022, F('#4a4048'), S.stoff, 0.006); if (i % 2) for (let k = 0; k < 7; k++) { const a = r() * 7, l = r() * 0.07; f.stab([qx + Math.cos(a) * l, 0.155, qz + Math.sin(a) * l], [qx + Math.cos(a) * (l + 0.05), 0.19 + r() * 0.1, qz + Math.sin(a) * (l + 0.05)], 0.018, F(k % 3 ? '#5f8a3a' : '#8aa84a'), S.gras); } px = qx; pz = qz; }
  }
  // the puddle under the leaking pipe, a drain
  const [tx, ty, tz] = TROPF; f.stab([-112.08, 0.9, tz + 0.5], [-112.08, 4.4, tz + 0.5], 0.14, F('#6a6e72'), S.metall); f.stab([-112.08, ty + 0.12, tz + 0.5], [tx, ty + 0.06, tz], 0.08, F('#6a6e72'), S.metall); f.kugel(-112.09, ty, tz + 0.5, 0.11, 7, F('#9a5430'), S.metall, 0.7);
  for (const [x, z, q] of [[tx - 0.15, tz, 0.55], [tx - 0.55, tz + 0.25, 0.34], [tx - 0.2, tz - 0.45, 0.22]]) f.zyl(x, z, 0.155, 0.16 + q * 0.004, q, q, 18, F('#6f86a8'), S.glas, 'o');
  f.k(-114.0, -113.2, 0.155, 0.17, 11.4, 12.2, F(EISEN), S.metall, 'u'); for (let i = 0; i < 6; i++) f.k(-113.92 + i * 0.12, -113.86 + i * 0.12, 0.17, 0.175, 11.46, 12.14, F('#8f979a'), S.metall, 'u');
  // children were here; Chalk's colours dripped
  amBoden(T, f, 'huepfen', -117.6, -3.4, 0.25, 1.35, 3.6); amBoden(T, f, 'kinderbild', -123.2, 6.3, 1.9, 2.0, 1.66);
  for (const [x, z, c] of [[-133.6, 9.6, PINK], [-134.2, 8.9, TUERKIS], [-132.9, 12.9, GELB], [-133.9, 14.2, TUERKIS], [-133.2, 7.4, GELB], [-132.4, 10.9, PINK]]) for (let i = 0; i < 5; i++) f.zyl(x + (r() - 0.5) * 0.7, z + (r() - 0.5) * 0.7, 0.155, 0.17, 0.03 + r() * 0.09, 0.02, 7, F(c), S.lack, 'o');
  for (let i = 0; i < 90; i++) { const x = -135 + r() * 22, z = -13 + r() * 29.5, rand = i % 3 ? 16.6 - r() * 0.9 : z, a = r() * 7, s = 0.05 + r() * 0.07; if (!imHof(x, rand)) continue; f.quad([x - Math.cos(a) * s, 0.168, rand - Math.sin(a) * s], [x + Math.sin(a) * s * 0.6, 0.18, rand - Math.cos(a) * s * 0.6], [x + Math.cos(a) * s, 0.168, rand + Math.sin(a) * s], [x - Math.sin(a) * s * 0.6, 0.168, rand + Math.cos(a) * s * 0.6], F(['#e9a52c', '#cf7a22', '#8aa84a', '#ece4d0'][i % 4]), S.stoff, [0, 1, 0]); }
}
// each loose thing on its own
const DING = {
  getraenkekiste(f) { const c = F('#c4322c'); f.k(-0.3, 0.3, 0, 0.05, -0.22, 0.22, c, S.lack, 'u'); for (const [a, b] of [[-0.3, -0.25], [0.25, 0.3]]) f.k(a, b, 0.05, 0.27, -0.22, 0.22, c, S.lack); for (const [a, b] of [[-0.22, -0.18], [0.18, 0.22]]) f.k(-0.25, 0.25, 0.05, 0.27, a, b, c, S.lack); f.k(-0.34, 0.34, 0.28, 0.33, -0.26, 0.26, F('#b98a5a'), S.holz, '', 0.015); },
  lautsprecher(f) { f.k(-0.28, 0.28, 0, 0.3, -0.11, 0.11, F('#e048ac'), S.lack, 'u', 0.05); for (const x of [-0.15, 0.15]) { f.in(x, 0.14, 0.112, 0, () => { for (const [q, c] of [[0.1, EISEN], [0.06, '#42dccb'], [0.025, EISEN]]) for (let i = 0; i < 12; i++) f.dreieck([0, 0, 0.012 - q * 0.08], [Math.cos(i / 6 * PI) * q, Math.sin(i / 6 * PI) * q, 0.012 - q * 0.08], [Math.cos((i + 1) / 6 * PI) * q, Math.sin((i + 1) / 6 * PI) * q, 0.012 - q * 0.08], F(c), S.lack, [0, 0, 1]); }); } f.stab([-0.2, 0.3, 0], [-0.2, 0.38, 0], 0.025, F('#ffd86a'), S.lack); f.stab([0.2, 0.3, 0], [0.2, 0.38, 0], 0.025, F('#ffd86a'), S.lack); f.stab([-0.2, 0.38, 0], [0.2, 0.38, 0], 0.03, F('#ffd86a'), S.lack); },
  spraydose(f) { f.zyl(0, 0, 0, 0.21, 0.042, 0.042, 10, F('#c9d0da'), S.metall); f.zyl(0, 0, 0.05, 0.15, 0.044, 0.044, 10, F('#42dccb'), S.lack, ''); f.zyl(0, 0, 0.21, 0.245, 0.02, 0.016, 8, F('#e048ac'), S.lack); },
  skizzenbuch(f) { f.k(-0.16, 0.16, 0, 0.035, -0.12, 0.12, F('#2b2350'), S.stoff, 'u'); f.k(-0.14, 0.15, 0.035, 0.045, -0.11, 0.11, F('#f6f0dc'), S.stoff, 'u'); f.stab([-0.08, 0.055, -0.05], [0.04, 0.055, 0.03], 0.012, F(PINK), S.lack); f.stab([0.02, 0.05, -0.06], [0.1, 0.05, 0.05], 0.014, F('#ffd86a'), S.lack); },
  basketball(f) { f.kugel(0, 0.14, 0, 0.14, 14, F('#e8742c'), S.stoff); for (const [u, v] of [[0, 1], [1, 0]]) for (let i = 0; i < 16; i++) { const P = (k) => [Math.cos(k / 8 * PI) * 0.141 * u, 0.14 + Math.sin(k / 8 * PI) * 0.141, Math.cos(k / 8 * PI) * 0.141 * v]; f.stab(P(i), P(i + 1), 0.009, F(EISEN), S.stoff); } },
  stuhl(f) { stuhl(f, '#8a5a3c'); },
  ascher(f) { f.zyl(0, 0, 0, 0.035, 0.07, 0.085, 10, F('#6f8f8a'), S.glas); for (const a of [0.4, 2.2]) f.stab([0, 0.04, 0], [Math.cos(a) * 0.08, 0.055, Math.sin(a) * 0.08], 0.014, F('#f4efe2'), S.stoff); },
  tasse(f) { f.zyl(0, 0, 0, 0.11, 0.042, 0.05, 10, F('#f4efe2'), S.lack); f.zyl(0, 0, 0.1, 0.112, 0.04, 0.04, 10, F('#4a2a1c'), S.lack); f.stab([0.05, 0.085, 0], [0.085, 0.06, 0], 0.016, F('#f4efe2'), S.lack); f.stab([0.085, 0.06, 0], [0.048, 0.03, 0], 0.016, F('#f4efe2'), S.lack); },
};
function treffpunkt(f, T) {
  // the wall across from the kiosk's back door (the cinema's blind side) is Chalk's
  const k = HAUS_GA.kino.S[2]; f.in(k.a[0], Y, k.a[1], k.w, () => { tafel(T, f, 'chalkwand', k.l / 2 - 0.3, 2.7, 0.05, 11.9, 5.45); for (const x of [2.2, 9.4]) { f.stab([x, 5.6, 0.02], [x, 5.75, 0.55], 0.05, F(EISEN), S.metall); f.zyl(x, 0.6, 5.62, 5.78, 0.16, 0.06, 10, F('#2f4a4c'), S.lack, ''); f.kugel(x, 5.62, 0.6, 0.07, 7, F('#ffe2a0'), S.leucht); } });
  // the seat of stacked pallets with cushions
  const [x0, x1, z0, z1, h] = PALETTEN, holz = F('#b98a5a');
  for (let i = 0; i < 3; i++) { const y = Y + i * h / 3; for (const z of [z0 + 0.04, (z0 + z1) / 2, z1 - 0.04]) f.k(x0 + 0.03, x1 - 0.03, y, y + 0.08, z - 0.04, z + 0.04, F('#9a6238'), S.holz, 'u'); for (let j = 0; j < 5; j++) f.k(x0 + j * 0.19, x0 + j * 0.19 + 0.14, y + 0.08, y + h / 3, z0, z1, holz, S.holz, '', 0.008); }
  [['#e048ac', z0 + 0.4], ['#42dccb', z0 + 1.15], ['#ffd86a', z0 + 1.85]].forEach(([c, z], i) => f.k(x0 + 0.08 + i * 0.04, x1 - 0.16, Y + h, Y + h + 0.13, z - 0.32, z + 0.3, F(c), S.tuch, 'u', 0.06));
  for (const [art, x, y, z, a] of HOF_DINGE) f.in(x, y, z, a, () => DING[art](f));
}
// the flats on the yard side: an open kitchen window over the landing, herbs on the sill, another window under the gangway
function fenster(f) {
  const rahmen = F('#2f6a58'), stein = F('#d8c8b0');
  const eins = (x, y0, y1, z, offen) => f.in(x, 0, z, PI, () => {
    f.k(-0.62, 0.62, y0, y1, 0, 0.03, F('#ffcf7a'), S.leucht, 'h'); for (const [a, b, c, d] of [[-0.72, -0.62, y0, y1], [0.62, 0.72, y0, y1], [-0.72, 0.72, y1, y1 + 0.12]]) f.k(a, b, c, d, 0, 0.12, rahmen, S.holz, 'h', 0.015); f.k(-0.8, 0.8, y0 - 0.1, y0, 0, 0.26, stein, S.stein, 'h', 0.02); f.k(-0.025, 0.025, y0, y1, 0.03, 0.06, rahmen, S.holz, 'h');
    f.k(-0.45, -0.15, y0 + 0.55, y0 + 0.62, 0.03, 0.05, F('#8a5a3c'), S.holz, 'h'); for (const u of [-0.4, -0.25]) f.zyl(u, 0.07, y0 + 0.62, y0 + 0.76, 0.05, 0.05, 8, F(u < -0.3 ? '#c4522c' : '#2f8fd0'), S.lack);
    if (offen) { f.stab([0.62, y0 + 0.04, 0.1], [1.12, y0 + 0.04, 0.42], 0.06, rahmen, S.holz); f.stab([0.62, y1 - 0.04, 0.1], [1.12, y1 - 0.04, 0.42], 0.06, rahmen, S.holz); f.stab([1.12, y0, 0.42], [1.12, y1, 0.42], 0.06, rahmen, S.holz); f.quad([0.64, y0 + 0.08, 0.11], [1.09, y0 + 0.08, 0.4], [1.09, y1 - 0.08, 0.4], [0.64, y1 - 0.08, 0.11], F('#7fa8c8'), S.glas, [-0.5, 0, 0.8]); }
    for (let i = 0; i < 3; i++) { const u = -0.5 + i * 0.42; f.zyl(u, 0.16, y0, y0 + 0.16, 0.07, 0.095, 9, F(['#b5603a', '#c9d0da', '#2f8fd0'][i]), S.stein); for (let j = 0; j < 4; j++) f.kugel(u + Math.cos(j * 1.7) * 0.06, y0 + 0.2 + j * 0.03, 0.16 + Math.sin(j * 1.7) * 0.05, 0.06, 6, F(j % 2 ? '#4f7a35' : '#8aa84a'), S.gras); }
  });
  eins(KUECHE[0], KUECHE[1], KUECHE[2], STEG.z1, true); eins(-119.6, 1.25, 2.3, STEG.z1, false);
}
// the way out to the avenue: brick piers and an arch, a lamp, old cables and mended places
function durchfahrt(f) {
  const A = [-131.9, -0.9], B = [-130.8, 3.3], l = Math.hypot(B[0] - A[0], B[1] - A[1]), w = Math.atan2(A[1] - B[1], B[0] - A[0]), ziegel = F('#a8503f'), stein = F('#d8c8b0'), r = lcg(77);
  f.in(A[0], 0, A[1], w, () => {
    for (const x of [0.02, l - 0.36]) { f.k(x, x + 0.34, Y, 3.5, -0.1, 0.26, ziegel, S.ziegel, 'u', 0.02); f.k(x - 0.05, x + 0.39, Y, 0.55, -0.1, 0.31, stein, S.stein, 'u', 0.03); f.k(x - 0.04, x + 0.38, 3.5, 3.66, -0.1, 0.3, stein, S.stein, '', 0.02); }
    for (let i = 0; i < 17; i++) { const u = i / 17, v = (i + 1) / 17, P = (t) => [t * l, 3.62 + Math.sin(t * PI) * 0.55, 0.09]; f.stab(P(u), P(v), 0.34, F(i % 2 ? '#a8503f' : '#8f3f36'), S.ziegel, 0.34); }
    f.k(l / 2 - 0.14, l / 2 + 0.14, 3.98, 4.42, -0.08, 0.3, stein, S.stein, '', 0.03); f.k(-0.05, l + 0.05, 4.4, 4.62, -0.1, 0.24, ziegel, S.ziegel, '', 0.02);
    f.stab([l / 2, 3.98, 0.1], [l / 2, 3.6, 0.1], 0.025, F(EISEN), S.metall); f.zyl(l / 2, 0.1, 3.42, 3.6, 0.19, 0.05, 10, F('#2f4a4c'), S.lack, ''); f.kugel(l / 2, 3.42, 0.1, 0.08, 8, F('#ffe2a0'), S.leucht);
    for (const [y, d] of [[4.75, 0.18], [4.9, 0.34]]) for (let i = 0; i < 10; i++) { const P = (t) => [t * l, y - Math.sin(t * PI) * d, 0.3]; f.stab(P(i / 10), P((i + 1) / 10), 0.02, F(EISEN), S.stoff); }
    for (const x of [0.02, l - 0.36]) for (let i = 0; i < 4; i++) { const y = 0.7 + r() * 2.4, u = x + r() * 0.16; f.k(u, u + 0.16, y, y + 0.075, 0.26, 0.268, F(i % 2 ? '#c8745a' : '#7a3a34'), S.ziegel, 'h'); }
  });
}
function kleinkram(f, T) {
  const [hx, hz] = HINTERTUER, gelb = F(GELB);
  // the delivery zone before the back door, a pallet with boxes, a lamp over the door
  for (const [a, b, c, d] of [[-115.6, -112.4, hz - 2.2, hz - 2.1], [-115.6, -112.4, hz + 2.1, hz + 2.2], [-115.6, -115.5, hz - 2.1, hz + 2.1]]) f.k(a, b, Y, Y + 0.012, c, d, gelb, S.lack);
  f.k(-114, -112.6, Y, Y + 0.14, 4.2, 5.4, F(HOLZ), S.holz, 'u'); for (const [x, y, z] of [[-113.6, 0.14, 4.6], [-113, 0.14, 5], [-113.3, 0.6, 4.75]]) f.k(x - 0.3, x + 0.3, Y + y, Y + y + 0.45, z - 0.3, z + 0.3, F('#c89a64'), S.stoff, 'u', 0.02);
  f.k(-112.35, -112, 3.2, 3.32, hz - 0.2, hz + 0.2, F(EISEN), S.metall); f.k(-112.3, -112.1, 3.08, 3.2, hz - 0.12, hz + 0.12, F('#ffe2a0'), S.leucht);
  // the hoop on the back wall of the bakery row, a painted court under it
  f.in(-134, 0, 16.98, PI, () => f.mit(new Matrix4().makeRotationZ(0.09).setPosition(0.3, -0.02, 0), () => { f.k(-0.6, 0.6, 2.9, 3.7, 0, 0.06, F('#f4ead6'), S.lack, 'h'); f.k(-0.2, 0.2, 3.05, 3.4, 0.06, 0.07, F('#c4522c'), S.lack, 'h'); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI, b = (i + 1) / 10 * 2 * PI, P = (u, y, r) => [Math.cos(u) * r, y, 0.32 + Math.sin(u) * r]; f.stab(P(a, 3.05, 0.23), P(b, 3.05, 0.23), 0.03, F('#ff7a2a'), S.lack); f.stab(P(a, 3.05, 0.23), P(a + 0.2, 2.65, 0.14), 0.012, F('#f4ead6'), S.stoff); } }));
  for (let i = 0; i < 12; i++) { const a = PI + i / 12 * PI, b = PI + (i + 1) / 12 * PI; f.stab([-134 + Math.cos(a) * 2, Y + 0.008, 16.9 + Math.sin(a) * 2], [-134 + Math.cos(b) * 2, Y + 0.008, 16.9 + Math.sin(b) * 2], 0.07, F('#efe6d2'), S.lack, 0.012); }
  // the iron gate to the passage stands open
  for (const [x, z, a] of [[-130.2, 0.3, 0.25], [-131.6, 2.75, -0.95]]) f.in(x, 0, z, a, () => { for (let i = 0; i <= 6; i++) f.stab([i * 0.22, Y, 0], [i * 0.22, 2.1 + (i % 2) * 0.12, 0], 0.035, F(EISEN), S.metall); for (const y of [0.45, 1.85]) f.stab([0, y, 0], [1.32, y, 0], 0.06, F(EISEN), S.metall); });
  // the washing lines over the yard (the cloths move: stadt_regung.js)
  for (const [a, b] of WAESCHE) { let v = a; for (let i = 1; i <= 10; i++) { const q = waescheP(a, b, i / 10); f.stab(v, q, 0.015, F(EISEN), S.stoff); v = q; } }
  // Chalk's arrows, sprayed by hand, one colour for every way
  for (const [n, P] of [['pfeil_t', [[-118, 5.6], [-123, 4.2], [-128, 2.6]]], ['pfeil_p', [[-114.6, 11.4], [-119.5, 11.8], [-124.4, 10.6]]], ['pfeil_g', [[-113.6, 13.6]]]]) P.forEach(([x, z], i) => { const q = P[i + 1] || (P.length === 1 ? [x - 1, z + 2] : [2 * x - P[i - 1][0], 2 * z - P[i - 1][1]]); amBoden(T, f, n, x, z, Math.atan2(q[0] - x, q[1] - z) + PI, 0.75, 1.5); });
  f.in(-121.5, 0, 16.955, PI, () => tafel(T, f, 'pfeil_g', 0, 1.6, 0, 0.8, 1.6));   // up here
}
export function hofBild(f, T) { boden(f, T); steg(f); rolltor(f, T); kisten(f); lieferwagen(f); garagen(f); treffpunkt(f, T); fenster(f); durchfahrt(f); kleinkram(f, T); }
