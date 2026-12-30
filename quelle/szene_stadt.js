// 01 · The City That Broke (doku/zwischensequenzen.md; script: doku/story/drehbuch-erste-zehn-minuten.md). An ordinary morning in Brooklyn
// on two comic pages, a third on which 08:42 stops, the page cracks, the sky breaks: seven seconds of nothing at all. Then the blast wave,
// and the broken city stands behind it. Cut to the music of the same name: 0:12 the train, 0:25 the café, 0:40 Jonas, 0:55 the clock,
// 1:09 the sky, 1:16 black (the music waits), 1:25 silence, 1:26 the name.
import * as THREE from 'three';
import { blick, blinzeln, klemm, puls, weich, zwischen } from './szene.js';
import { kasten } from './szenencomic.js';
import { alsUrl, logoSvg, LOGO_MASS } from './logo.js';
import { zufall as rng } from './zufall.js';
import { F, S, Form } from './brooklynform.js';
import { BORD, HB, mitte, ZEICHEN_B } from './brooklynplan.js';
import { auto, aufLinie, ballast, blaetter, boden, chalk, fernseher, funke, kabine, kueche, mensch, netz, patch, rauch, setze, sonnenbild, steine, tasse, voegel, zug } from './szenenteile.js';

const M = { zug: 12, jonas: 25, gesicht: 40, still: 55, platzt: 67, bruch: 69, visier: 71.4, schweben: 76, stille: 85, logo: 86, augen: 89.4 };
const PI = Math.PI, BANK = [53, 51.3], TISCH = 0.9, KORB = [-34.9, -69.55], AUTOMAT = [25.6, 28.1], WAND = [29.8, 1.95, 69], STEIG = 8.2, CAFE = [-9.98, 22.9], CAFE_W = 1.2747;

// ---- Mia's drawing: Papa and his train, in crayon. k 0..1: how much of it is on the paper
const STRICHE = (() => {
  const L = [], r = rng(8), z = (f, b, ...p) => L.push([f, b, p]), kreis = (f, b, x, y, R, w = 0) => z(f, b, ...Array.from({ length: 15 }, (_, i) => [x + Math.cos(i / 14 * 6.4 + w) * R * (0.95 + r() * 0.1), y + Math.sin(i / 14 * 6.4 + w) * R * (0.95 + r() * 0.1)]));
  const fuell = (f, b, x0, y0, x1, y1, n) => z(f, b, ...Array.from({ length: n * 2 }, (_, i) => [i % 4 < 2 ? x0 + r() * 0.02 : x1 - r() * 0.02, y0 + (y1 - y0) * i / (n * 2) + r() * 0.012]).map((p, i) => (i % 2 ? [p[0], p[1]] : p)));
  fuell('#7fc4ee', 0.026, 0.03, 0.05, 0.97, 0.3, 7); kreis('#ffb52e', 0.03, 0.86, 0.17, 0.07); for (let i = 0; i < 8; i++) { const w = i * 0.785; z('#ffb52e', 0.016, [0.86 + Math.cos(w) * 0.1, 0.17 + Math.sin(w) * 0.1], [0.86 + Math.cos(w) * 0.15, 0.17 + Math.sin(w) * 0.15]); }
  z('#1f8a86', 0.03, [0.02, 0.86], [0.98, 0.84]); for (const x of [0.12, 0.38, 0.66, 0.9]) z('#1f8a86', 0.024, [x, 0.86], [x + 0.01, 0.99]);
  fuell('#c9ced2', 0.03, 0.1, 0.54, 0.66, 0.78, 6); z('#2b3350', 0.014, [0.09, 0.52], [0.67, 0.51], [0.68, 0.79], [0.09, 0.8], [0.09, 0.52]); z('#d8382c', 0.028, [0.1, 0.71], [0.67, 0.7]); for (const x of [0.16, 0.29, 0.42]) z('#2b3350', 0.013, [x, 0.57], [x + 0.08, 0.57], [x + 0.08, 0.65], [x, 0.65], [x, 0.57]); for (const x of [0.18, 0.3, 0.48, 0.6]) kreis('#2b3350', 0.016, x, 0.82, 0.026);
  fuell('#2f6fb8', 0.03, 0.762, 0.53, 0.865, 0.72, 8); kreis('#f0b98a', 0.04, 0.81, 0.45, 0.045); kreis('#6a4028', 0.013, 0.81, 0.45, 0.068); z('#2f6fb8', 0.032, [0.74, 0.39], [0.88, 0.39]); z('#2f6fb8', 0.03, [0.76, 0.37], [0.85, 0.36]); z('#6a4028', 0.012, [0.785, 0.47], [0.81, 0.488], [0.838, 0.466]); for (const x of [0.79, 0.832]) kreis('#2b3350', 0.008, x, 0.438, 0.006);
  z('#f0b98a', 0.024, [0.76, 0.58], [0.69, 0.5], [0.66, 0.43]); z('#f0b98a', 0.024, [0.865, 0.58], [0.93, 0.66]); z('#2b3350', 0.028, [0.785, 0.73], [0.78, 0.84]); z('#2b3350', 0.028, [0.845, 0.73], [0.85, 0.84]);
  kreis('#ff6a8a', 0.014, 0.945, 0.6, 0.028); z('#d8382c', 0.016, [0.2, 0.38], [0.2, 0.46]); z('#d8382c', 0.016, [0.2, 0.38], [0.24, 0.4], [0.2, 0.425]); z('#e9932a', 0.016, [0.27, 0.46], [0.295, 0.385], [0.32, 0.46]); z('#e9932a', 0.013, [0.28, 0.43], [0.31, 0.43]); z('#2f9a4a', 0.016, [0.35, 0.46], [0.35, 0.385], [0.39, 0.4], [0.35, 0.425]); z('#2f6fb8', 0.016, [0.42, 0.46], [0.445, 0.385], [0.47, 0.46]); z('#2f6fb8', 0.013, [0.43, 0.43], [0.46, 0.43]);
  return L;
})();
function buntstift(x, b, h, k) {
  x.save(); x.fillStyle = '#fffdf4'; x.fillRect(-1, -1, b + 2, h + 2); x.strokeStyle = 'rgba(120,160,210,0.25)'; x.lineWidth = 0.012; for (let y = 0.3; y < h; y += 0.32) { x.beginPath(); x.moveTo(0, y); x.lineTo(b, y); x.stroke(); }
  x.lineCap = x.lineJoin = 'round'; const n = k * STRICHE.length; let spitze = null, farbe = '#fff';
  STRICHE.forEach(([f, w, p], i) => {
    const teil = klemm(n - i) * (p.length - 1); if (teil <= 0) return;
    for (const [o, a] of [[0, 0.62], [0.35, 0.4], [-0.35, 0.4]]) { x.globalAlpha = a; x.strokeStyle = f; x.lineWidth = w * h * (o ? 0.5 : 0.85); x.beginPath(); for (let j = 0; j <= Math.ceil(teil); j++) { const u = Math.min(1, teil - j + 1), q = j ? p[j - 1] : p[0], e = p[j], X = (q[0] + (e[0] - q[0]) * u) * b + o * w * h, Y = (q[1] + (e[1] - q[1]) * u) * h + Math.sin(j * 9 + i + o * 5) * 0.008; j ? x.lineTo(X, Y) : x.moveTo(X, Y); if (!o) spitze = [X, Y]; } x.stroke(); }
    farbe = f;
  });
  if (spitze && k < 1) { x.globalAlpha = 1; x.translate(...spitze); x.rotate(-0.75); x.fillStyle = farbe; x.strokeStyle = '#171130'; x.lineWidth = 0.035; x.beginPath(); x.moveTo(0, 0); x.lineTo(0.32, -0.13); x.lineTo(2.4, -0.13); x.lineTo(2.4, 0.13); x.lineTo(0.32, 0.13); x.closePath(); x.fill(); x.stroke(); }
  x.restore();
}
// the name out of golden splinters: auf 0..1 they gather, lock into the letters and take their colours; weg 0..1 they blow past the eye
function goldname(logo) {
  const W = 1200, H = Math.round(W * LOGO_MASS[1] / LOGO_MASS[0]), neu = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, echt = neu(), gold = neu(), r = rng(41); echt.getContext('2d').drawImage(logo, 0, 0, W, H);
  { const x = gold.getContext('2d'); x.drawImage(logo, 0, 0, W, H); x.globalCompositeOperation = 'source-in'; const g = x.createLinearGradient(0, 0, W * 0.12, H); g.addColorStop(0.1, '#fff6d2'); g.addColorStop(0.5, '#ffd257'); g.addColorStop(0.95, '#f0952a'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  const n = 22, z = 5, E = Array.from({ length: (n + 1) * (z + 1) }, (_, i) => { const a = i % (n + 1), b = Math.floor(i / (n + 1)); return [(a + (a % n ? (r() - 0.5) * 0.8 : 0)) / n * W, (b + (b % z ? (r() - 0.5) * 0.7 : 0)) / z * H]; }), T = [];
  for (let b = 0; b < z; b++) for (let a = 0; a < n; a++) { const i = b * (n + 1) + a; for (const e of [[i, i + 1, i + n + 1], [i + 1, i + n + 2, i + n + 1]]) { const p = e.map((q) => E[q]), m = [0, 1].map((k) => (p[0][k] + p[1][k] + p[2][k]) / 3), w = r() * 6.283, d = 500 + r() * 900; T.push({ p, m, von: [Math.cos(w) * d, Math.sin(w) * d * 0.7 + 120], ab: Math.abs(m[0] / W - 0.5) * 0.5 + r() * 0.22, w: (r() - 0.5) * 9, z: 0.4 + r() * 2.2 }); } }
  return (x, mx, my, b, auf, farbe, weg = 0) => {
    const s = b / W; if (auf >= 1 && weg <= 0) { x.save(); x.translate(mx - b / 2, my - H * s / 2); x.scale(s, s); x.drawImage(echt, 0, 0); if (farbe < 1) { x.globalAlpha = 1 - farbe; x.drawImage(gold, 0, 0); } x.restore(); return H * s; }
    x.save(); x.translate(mx - b / 2, my - H * s / 2); x.scale(s, s);
    for (const q of T) { const k = 1 - (1 - klemm((auf - q.ab * 0.75) / 0.42)) ** 3, f = 1 - k + weg * weg * 1.4, a = Math.min(1, auf * 5) * klemm(1.5 - weg * 1.6); if (a <= 0) continue; const o = f * (weg > 0 ? 1 : 1), g = 1 + (q.z - 1) * f * (weg > 0 ? 2 : 0.8), kipp = Math.cos(q.w * f); x.save(); x.globalAlpha = a; x.translate(q.m[0] + q.von[0] * o, q.m[1] + q.von[1] * o); x.rotate(q.w * f * 0.5); x.scale(g * (0.15 + 0.85 * Math.abs(kipp)), g); x.translate(-q.m[0], -q.m[1]); x.beginPath(); q.p.forEach((e, i) => (i ? x.lineTo(...e) : x.moveTo(...e))); x.closePath(); if (f > 0.03) { x.fillStyle = kipp > 0.4 ? '#ffdc82' : '#d98a2a'; x.globalAlpha = a * klemm(f * 1.4); x.fill(); x.globalAlpha = a; } x.clip(); x.drawImage(weg > 0 ? echt : gold, 0, 0); x.restore(); }
    x.restore(); return H * s;
  };
}

// what the narrator reads aloud: [when, text]. Every text stands in a box on the page, so there are no subtitles (doku/erzaehler.md)
const TV = 'Today, HELIOS will present what it calls the greatest technological breakthrough in human history.';
const LIEST = [
  [4.5, 'Brooklyn. A Tuesday in October.'], [7.9, 'Nothing special. The best kind of day.'], [16.6, 'Gabe walks Mia to her train. As always.'], [26.4, 'First coffee of the day.'],
  [33.2, 'Chalk finds an empty wall.'], [36.9, 'Patch fixes the ticket machine. Again.'], [41, 'Jonas Keller, Engine 9.'], [55.9, '8:42 a.m.'], [63, 'And everything stops.'],
];

export const STADT = {
  id: 'stadt', dauer: 93, marken: M, musik: 'thema', comic: true, schwarz: [{ t: 75.6, d: 7 }],   // seven seconds: no picture, no sound (szenenregie.js)
  kamera: [
    { t: 0, d: 11, p: [-21, 22.5, 84], q: [1, 16.6, 63], b: [10, 12.5, 18], c: [15, 10.6, -4], f: 46, g: 48 },
    { t: 11, d: 4.6, p: [8.5, 9.6, 62], q: [7.2, 9.3, 57], b: [13.5, 8.9, 74], c: [13.5, 9.6, 66], f: 50, g: 44 },
    { t: 15.6, d: 4.4, p: [21.1, 9.1, 35.0], q: [20.8, 9.2, 35.3], b: [18.5, 9.5, 39.4], c: [18.2, 9.45, 39.2], f: 46, hand: 0.4 },
    { t: 20, d: 5, p: [0, 0, 0], b: [0, 0, 1], f: 40 },           // in the car, see kamera() below
    { t: 25, d: 4, p: [-5.4, 1.45, 25.5], q: [-6.0, 1.5, 25.0], b: [-10, 1.75, 22.7], c: [-10, 1.6, 22.8], f: 52, hand: 0.5 },
    { t: 29, d: 3.7, p: [-37.2, 1.0, -63.6], q: [-36.9, 1.05, -64.1], b: [-34.6, 1.9, -68.4], c: [-34.7, 2.2, -69], f: 52, hand: 0.6 },
    { t: 32.7, d: 3.7, p: [25.2, 1.2, 66.4], q: [25.3, 1.35, 67.0], b: [29.4, 1.65, 68.7], c: [29.6, 1.75, 69.1], f: 54, hand: 0.4 },
    { t: 36.4, d: 3.6, p: [28.6, 1.0, 29.3], q: [28.2, 1.05, 28.7], b: [25.9, 1.2, 28.0], c: [25.9, 1.15, 28.0], f: 44, hand: 0.4 },
    { t: 40, d: 4.6, p: [54.3, 1.0, 49.4], q: [54.1, 1.35, 49.35], b: [53.1, 0.95, 51.0], c: [53, 1.3, 51.15], f: 40, hand: 0.4 },
    { t: 44.6, d: 5.8, p: [54.05, 1.3, 49.7], q: [53.75, 1.34, 49.95], b: [53.03, 1.34, 51.2], c: [52.99, 1.42, 51.2], f: 34, g: 28, hand: 0.5 },
    { t: 50.4, d: 4.6, p: [52.3, 1.62, 52.3], q: [52.75, 1.6, 51.9], b: [54.7, 1.3, 49.9], c: [55, 1.36, 49.7], f: 44, g: 32, hand: 0.5 },
    { t: 55, d: 4, p: [54.05, 1.42, 50.6], q: [54.3, 1.4, 50.35], b: [55.1, 1.42, 49.7], f: 42, art: 'raus' },
    { t: 59, d: 2.8, p: [-33.3, 1.5, -66.2], q: [-33.5, 1.6, -66.4], b: [-34.7, 3.3, -69.5], f: 48 },
    { t: 61.8, d: 3.4, p: [53.95, 1.12, 49.95], q: [53.75, 1.3, 50.1], b: [53.2, 1.0, 50.75], c: [53.2, 1.27, 50.75], f: 36, g: 32, art: 'weich' },
    { t: 65.2, d: 6.2, p: [53.4, 1.4, 50.2], q: [53.1, 1.7, 50.55], b: [53.0, 1.5, 51.28], c: [53.08, 1.6, 51.15], f: 38, g: 22 },
    { t: 71.4, d: 4.2, p: [45.6, 0.9, 43.1], q: [45.9, 0.85, 42.6], b: [45.9, 4.2, 34], c: [45.6, 6.6, 34], f: 58, g: 66, art: 'raus', hand: 0.6 },
    { t: 75.6, d: 4.9, p: [-0.4, 1.5, 47], q: [0.4, 3.2, 41], b: [3.4, 4.6, 10], c: [4.6, 7.2, 8], f: 60, hand: 0.8 },
    { t: 80.5, d: 4.5, p: [1.0, 1.0, 31], q: [0.2, 1.5, 28.5], b: [9.5, 9.5, 12], c: [8.2, 9.8, 8], f: 60, g: 54, hand: 0.8 },
    { t: 85, d: 8, p: [1.7, 0.28, 53.4], q: [-0.55, 0.4, 52.6], b: [0.45, 2.55, 45], c: [0.2, 2.6, 45], f: 50 },
  ],
  worte: [], liest: LIEST, tv: TV,
  seiten: [
    { t: 2.6, bis: 25, ein: 2.6, nr: 0, laub: { n: 12 }, blick: [{ t: 0, auf: 0 }, { t: 9.6, d: 1.4, auf: 'seite' }, { t: 23.2, d: 1.8, auf: 4 }], felder: [
      { form: kasten(0.45, 0.45, 15.05, 4.15, 0, -0.45, 0.04, 0.09), t: 2.6, bis: 11, sofort: true },
      { form: kasten(0.45, 5.0, 5.0, 3.55, 0.05, -0.55, -0.05, -0.03), t: 11, bis: 15.6, raus: { gross: 0.1, weit: [0.1, 0.55, 0.42, 0.1] } },
      { form: kasten(5.2, 5.02, 5.2, 3.5, 0.5, -0.5, 0.05, 0.06), t: 15.6, bis: 20 },
      { form: kasten(10.2, 4.95, 5.3, 3.6, 0.5, 0.05, -0.05, 0), t: 20, bis: 22.2 },
      { form: kasten(10.95, 5.2, 4.45, 3.2, 0.05, -0.04, 0.03, 0.04), t: 22, bis: 99, mal: (x, b, h, u) => buntstift(x, b, h, klemm(u / 1.9)) },
    ], kaesten: [{ t: 4.4, x: 4.75, y: 0.74, zeilen: ['Brooklyn. A Tuesday in October.', 'Nothing special. The best kind of day.'] }, { t: 16.6, x: 5.5, y: 8.0, gross: 0.27, zeilen: ['Gabe walks Mia to her train. As always.'], dreh: 0.012 }],
      vorn: (x, t, zug) => { for (const [i, y] of [5.62, 6.5, 7.35].entries()) zug(x, [[0.15, y + 0.5], [1.6, y + 0.16], [3.3, y - 0.05]], zwischen(12.0 + i * 0.12, 12.7 + i * 0.12, t), zwischen(14.4 + i * 0.1, 15.4 + i * 0.1, t), 0.06, '#fffaf0'); } },
    { t: 25, bis: 55, nr: 1, ton: ['#ffb52e', '#2f7d98'], laub: { n: 12 }, blick: [{ t: 25, auf: 0 }, { t: 27.6, d: 1.4, auf: 'seite' }, { t: 45.4, d: 1.8, auf: 4 }], felder: [
      { form: kasten(0.45, 0.45, 5.45, 3.4, 0.05, -0.45, 0.05, 0.05), t: 25, bis: 29, sofort: true, raus: { gross: 0.16, weit: [0.25, 0.4, 0.42, 0] } },
      { form: kasten(5.75, 0.42, 5.0, 3.45, 0.45, -0.45, -0.04, -0.06), t: 29, bis: 32.7, raus: { gross: 0.34, weit: [0.3, 0.38, 0.4, 0] } },
      { form: kasten(10.6, 0.45, 4.95, 3.4, 0.45, 0, 0.04, 0.04), t: 32.7, bis: 36.4, raus: { gross: 0.42, weit: [0.6, 0.42, 0.4, 0.1] } },
      { form: kasten(0.45, 4.3, 6.0, 4.2, 0.02, 0.35, 0.05, -0.05), t: 36.4, bis: 40, raus: { gross: 0.34, weit: [0.4, 0.8, 0.5, 0] } },
      { form: kasten(7.15, 4.2, 8.35, 4.3, -0.35, 0, -0.04, 0.05), t: 40, bis: 55 },
    ], kaesten: [{ t: 26.4, bis: 99, x: 0.72, y: 0.62, gross: 0.27, zeilen: ['First coffee of the day.'] }, { t: 33.2, x: 10.95, y: 3.45, gross: 0.27, zeilen: ['Chalk finds an empty wall.'], dreh: 0.02 }, { t: 36.9, x: 0.72, y: 8.0, gross: 0.27, zeilen: ['Patch fixes the ticket machine.', 'Again.'] }, { t: 41, bis: 46, x: 7.3, y: 7.75, gross: 0.33, zeilen: ['Jonas Keller, Engine 9.'] }, { t: 50.8, bis: 55, x: 8.3, y: 7.2, gross: 0.26, zeilen: ['METRO 9 MORNING: Today, HELIOS will present', 'what it calls the greatest technological', 'breakthrough in human history.'] }],
      vorn: (x, t, zug) => { for (const [i, y] of [1.75, 2.35, 2.95].entries()) zug(x, [[10.75, y + 0.18], [11.6, y - 0.02], [12.7, y + 0.06]], zwischen(33.2 + i * 0.1, 33.7 + i * 0.1, t), zwischen(37, 38, t), 0.055, '#fffaf0'); for (const [i, r] of [0.55, 0.8].entries()) zug(x, [0, 1, 2, 3].map((k) => [8.9 + Math.cos(-0.7 + k * 0.45) * r, 1.0 + Math.sin(-0.7 + k * 0.45) * r]), zwischen(29.6 + i * 0.15, 29.9 + i * 0.15, t), zwischen(31.4, 32, t), 0.05, '#fffaf0'); } },
    { t: 55, bis: M.bruch, nr: 2, ton: ['#9c52e8', '#ffb52e'], laub: { n: 16, still: 55.6 }, platzt: M.platzt, risse: [65.4, 67], blick: [{ t: 55, auf: 0 }, { t: 57.4, d: 1.5, auf: 'seite' }, { t: 61.9, d: 0.35, auf: 2 }, { t: 64.6, d: 0.6, auf: 'seite' }, { t: 66.75, d: 1.75, auf: 3 }], felder: [
      { form: kasten(0.45, 0.45, 8.75, 4.35, 0, -0.55, 0.05, 0.06), t: 55, bis: 59, sofort: true },
      { form: kasten(9.0, 0.42, 6.5, 4.4, 0.6, 0, -0.04, -0.07), t: 59, bis: 61.8, raus: { gross: 0.3, weit: [0.6, 0.42, 0.4, 0.05] } },
      { form: kasten(0.45, 5.25, 4.9, 3.3, 0, -0.4, 0.03, 0.04), t: 61.8, bis: 65.2, raus: { gross: 0.35, weit: [0.2, 0.4, 0.4, 0.35] } },
      { form: kasten(5.25, 5.2, 10.2, 3.35, 0.4, 0, -0.04, 0.05), t: 65.2, bis: M.bruch },
    ], kaesten: [{ t: 55.9, x: 1.35, y: 0.75, zeilen: ['8:42 a.m.'] }, { t: 63.0, x: 0.85, y: 7.35, gross: 0.3, zeilen: ['And everything stops.'], dreh: 0.015 }] },
  ],
  taten: [
    ...LIEST.map(([t, text]) => ({ t, tu: (c) => c.stimme.sag('erzaehler', text, 'jetzt') })), { t: 50.3, tu: (c) => c.stimme.sag('reyes', TV, 'jetzt') },
    { t: 33, tu: (c) => c.klang.zischen(9) }, { t: 34.4, tu: (c) => c.klang.zischen(9) },
    { t: 38.4, tu: (c) => c.klang._folge([[880, 0, 0.05], [1180, 260, 0.05], [990, 700, 0.05]], 'square', 0.025) },
    { t: 55, tu: (c) => c.klang.klirr(0.35) },
    { t: 57.2, tu: (c) => c.klang.blitzsprung() },
    { t: 57.6, tu: (c) => { c.regie.stadtton = false; } },
    { t: 65.4, tu: (c) => c.klang.klirr(0.6) }, { t: 'platzt', tu: (c) => { c.klang.klirr(1.2); c.klang.schwung(true); } },
    { t: 'bruch', tu: (c) => { c.klang.donner(true); c.klang.klirr(1.4); c.himmel.setzePhase('invasion', 1.7); c.riss.pulse(); } },
    { t: 70.6, tu: (c) => c.klang.donner(true) },
    { t: 'schweben', tu: (c) => { c.klang.erdstoss(true); c.riss.pulse(); } }, { t: 75.65, tu: (c) => { c.klang.explosion(6, 2); c.klang.donner(true); c.klang.klirr(1.4); } }, { t: 77.2, tu: (c) => c.klang.blech(8, true) },
    { t: 80.9, tu: (c) => { c.klang.bruellen(20, true); c.klang.blech(10, true); c.riss.pulse(); } },
    { t: 'logo', tu: (c) => { c.klang.erdstoss(true); c.klang.klirr(0.8); c.riss.pulse(); } }, { t: 'stille', tu: (c) => { c.himmel.setzePhase('finale', 1.4); c.klang.klirr(0.3); } }, { t: 'augen', tu: (c) => { c.klang.klirr(0.7); c.klang.schwung(true); } },
  ],

  async baue(c) {
    const r = rng(12), g = c.gruppe, logo = new Image(); logo.src = alsUrl(logoSvg('sz')); await logo.decode().catch(() => {});
    const J = funke(c), B = ballast(c), P = patch(c), CH = chalk(c), T = tasse(c), Z = zug(c, 3), K = kabine(c);
    const mia = mensch(c, 1, 0xe85a5a, 0.62), kinder = [mensch(c, 0, 0x3f8fd0, 0.66), mensch(c, 3, 0xf0b23a, 0.6), mensch(c, 4, 0x4fae6a, 0.7), mensch(c, 5, 0xd0587a, 0.63)], wirtin = mensch(c, 1, 0x2f7a6a), gast = mensch(c, 2, 0x7a5a9a), lehrer = mensch(c, 3, 0x9a4a3a);
    const zeichnung = document.createElement('canvas'); zeichnung.width = 420; zeichnung.height = 300; const zx = zeichnung.getContext('2d'); zx.scale(75, 75); buntstift(zx, 5.6, 4, 0.55); const zt = new THREE.CanvasTexture(zeichnung); zt.colorSpace = THREE.SRGBColorSpace; const blatt = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.36), new THREE.MeshStandardMaterial({ map: zt, side: THREE.DoubleSide, roughness: 0.9 })); g.add(blatt);
    // the two leaves of the café door, Patch's crate, his sparks
    const tueren = [0, 1].map((s) => { const f = new Form(), x0 = s ? -0.84 : 0, x1 = s ? 0 : 0.84; f.k(x0, x1, 0, 0.75, -0.03, 0.03, F('#7a3f26'), S.holz, '', 0.02); f.k(x0, x1, 2.35, 2.55, -0.03, 0.03, F('#7a3f26'), S.holz, '', 0.02); f.k(x0, x0 + 0.1, 0.75, 2.35, -0.03, 0.03, F('#7a3f26'), S.holz); f.k(x1 - 0.1, x1, 0.75, 2.35, -0.03, 0.03, F('#7a3f26'), S.holz); f.k(s ? -0.8 : 0.72, s ? -0.72 : 0.8, 1.0, 1.35, 0.03, 0.09, F('#e0ad49'), S.metall); const m = netz(c, f), a = CAFE_W, u = s ? 0.86 : -0.86; m.position.set(CAFE[0] + Math.cos(a) * u - Math.sin(a) * 0.12, BORD, CAFE[1] - Math.sin(a) * u - Math.cos(a) * 0.12); m.rotation.y = a; return m; });
    const kue = kueche(c, BANK, TISCH), tv = fernseher(c), mauer = sonnenbild(c), V = voegel(c, 4), ball = new THREE.Mesh(new THREE.SphereGeometry(0.12, 18, 12), new THREE.MeshStandardMaterial({ color: 0xe8752a, roughness: 0.75 })); g.add(ball); tv.o.position.set(55.15, BORD + 0.98, 49.7); tv.o.rotation.y = -0.93; mauer.o.position.set(...WAND); mauer.o.rotation.y = -PI / 2;
    
    const wagenL = [auto(c, '#eda60c', true), auto(c, '#2f7d98'), auto(c, '#c9462f'), auto(c, '#4f9a78')], AO = [[-3.0, 27, 1.5], [3.0, 20, -1.6], [2.4, 34, 1.5], [6.4, 14, -1.3]];
    const LA = blaetter(c, 90), ST = steine(c, 130), tropfen = rauch(c, 0, ['#fff']), FU = rauch(c, 14, ['#ffd27a', '#fff2c0'], true), DU = rauch(c, 30, ['#e6b6b0', '#c79ac8', '#f0c4b8', '#a884c0'], false, true);
    const la = Array.from({ length: 90 }, () => [r(), r(), r(), r(), r()]), st = Array.from({ length: 130 }, () => [r(), r(), r(), r(), r()]), bohnen = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshStandardMaterial({ color: 0x4a2412, roughness: 0.15 })), kaffee = Array.from({ length: 7 }, () => { const m = bohnen.clone(); g.add(m); return m; });
    // his goggles as a mirror: what he sees is drawn into them (rendered from his eyes while the shot lasts)
    const spiegel = new THREE.WebGLRenderTarget(768, 320, { type: THREE.HalfFloatType }), sk = new THREE.PerspectiveCamera(50, 2.4, 0.3, 900), glaeser = J.teil.kopf && J.teil.kopf.children.filter((m) => m.isMesh && ((b) => b.min.y > 0.2 && b.max.y < 0.33 && b.min.x < -0.1 && b.max.x < 0.1 && b.min.z > 0.05)((m.geometry.computeBoundingBox(), m.geometry.boundingBox))).sort((a, b) => a.geometry.attributes.position.count - b.geometry.attributes.position.count)[0];
    const visier = new THREE.Mesh(glaeser ? glaeser.geometry.clone() : new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ map: spiegel.texture, toneMapped: false })); if (glaeser) { const q = visier.geometry.attributes.position, b = glaeser.geometry.boundingBox, u = new Float32Array(q.count * 2); for (let i = 0; i < q.count; i++) { u[i * 2] = 1 - (q.getX(i) - b.min.x) / (b.max.x - b.min.x); u[i * 2 + 1] = (q.getY(i) - b.min.y) / (b.max.y - b.min.y); } visier.geometry.setAttribute('uv', new THREE.BufferAttribute(u, 2)); visier.scale.setScalar(1.004); }
    if (J.teil.kopf) { visier.visible = false; J.teil.kopf.add(visier); }
    const licht = new THREE.Sprite(new THREE.SpriteMaterial({ map: FU.L[0].material.map, color: '#ffd98a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); licht.position.set(AUTOMAT[0] + 0.5, BORD + 1.45, AUTOMAT[1] + 0.2); g.add(licht);
    const spaeter = []; c.scene.traverse((o) => { if (/^(b_bewegt|b_dunst|flaechenrisse|b_aether)$/.test(o.name) || (o.parent && o.parent.name === 'b_zeichen' && Math.hypot(o.position.x - ZEICHEN_B.tassen[0], o.position.z - ZEICHEN_B.tassen[1]) < 0.1) || (o.parent && o.parent.name === 'b_zeichen' && Math.hypot(o.position.x - ZEICHEN_B.wolke[0], o.position.z - ZEICHEN_B.wolke[1]) < 0.1)) spaeter.push(o); });   // the rift's traces: not there yet
    const _w = new THREE.Vector3(), _x = new THREE.Vector3(), name = goldname(logo), _v = new THREE.Vector3(), _m = new THREE.Matrix4(), an = (o, da) => { o.visible = da; }, zeit = (t) => (t < M.still ? t : t < M.bruch ? M.still : M.still + (t - M.bruch));

    // Jonas on the bench: hips on the seat, both boots on the ground; trinkt 0..1 lifts the cup
    const sitzt = (t, { trinkt = 0, schaut = 0, hoch = 0, tasseDa = true }) => {
      trinkt *= 0.45;   // he wears the mask (Justin, 30 Dec, 19:51): the cup warms his hands, it does not go to his mouth
      J.neu(); setze(J.o, BANK[0], BANK[1] - 0.12, PI, -0.13); const atem = Math.sin(t * 1.7) * 0.008;
      J.dreh('rumpf', 0.06 - hoch * 0.16 + atem, 0, 0).dreh('kopf', -0.04 - trinkt * 0.16 - hoch * 0.42 + (1 - trinkt) * 0.05, schaut * 0.5, schaut * 0.05);
      J.bein('l', [0.17, 0.35, 0.46], 1, [0.3, 1.6, 3]).bein('r', [-0.2, 0.35, 0.36], 1, [-0.34, 1.6, 3]);
      J.arm('r', [-0.1 + trinkt * 0.07, 0.17 + trinkt * 0.36, 0.36 - trinkt * 0.05], 1, [-0.9, -0.2, 0]).arm('l', [0.24, -0.02, 0.38], 1, [0.8, 0, -0.2]);
      if (tasseDa) { J.o.updateMatrixWorld(true); J.hand('r', _v); T.position.copy(_v).add({ x: 0.02, y: 0.0, z: -0.07 }); T.position.y = Math.max(T.position.y, TISCH); T.rotation.set(trinkt * 0.75, PI / 2 + 0.4, 0); }
    };
    const nurFahrer = (q) => { for (const n of ['rad_1', 'rad_2', 'rad_3']) if (q[n]) q[n].visible = false; };   // no lifting gear on the way to school
    const steht = (x, z, gier, arm) => { J.neu(); setze(J.o, x, z, gier); J.arm('l', [0.34, -0.2 + arm * 0.1, 0.12], 1).arm('r', [-0.36, -0.2, 0.1], 1); };
    const lauf = (o, t, k) => o.userData.gehe && o.userData.gehe(Math.sin(t * k) * 0.62);
    const zeigeNur = (L) => { for (const o of [J.o, B, P.o, CH.o, T, tv.o, kue, mauer.o, ball, K.o, mia, blatt, ...kinder, wirtin, gast, lehrer, ...tueren, licht, ...wagenL, ...Z.L, ...kaffee, LA.im, ST.im]) o.visible = L.includes(o); FU.stelle(() => [0, 0, 0, 1, 0]); DU.stelle(() => [0, 0, 0, 1, 0]); V.sichtbar(false); };
    const s0 = (() => { const q = {}; let s = 40; while (s < 400 && aufLinie(s, q).z > 66) s += 1; return s; })();

    return {
      vorne: (t) => (t < 15.6 ? Z.L : t < 25 ? [B, mia] : t < 29 ? [wirtin] : t < 32.7 ? [...kinder] : t < 36.4 ? [CH.o] : t < 40 ? [P.o] : t < 61.8 ? [ball, ...kinder] : [T, ...kaffee]),
      anfang() { c.himmel.setzePhase('prolog', 0); c.regie.riss = 0; c.regie.truemmer = false; c.regie.adern = 0; c.regie.stadtton = true; for (const o of spaeter) c.M.setze(o, 'visible', false); c.riss.netz.visible = false; },
      beben: (t) => puls(t, M.bruch, 74, 0.1, 3) * 0.9 + puls(t, M.schweben, 80, 0.2, 2) * 0.7 + puls(t, 80.5, 84.6, 0.2, 2) * 0.9 + puls(t, M.logo, M.logo + 0.7, 0.02, 0.6) * 0.5,
      kamera(t, K3, E) {
        if (visier.visible && t > M.platzt && t < M.visier) {
          const r = c.bild.r, alt = [r.getRenderTarget(), r.shadowMap.autoUpdate], da = J.o.visible; J.o.updateMatrixWorld(true); sk.position.set(48.5, 2.6, 40); _v.copy(c.riss.dir).multiplyScalar(100).add(sk.position); _v.y += 13; sk.lookAt(_v); sk.updateMatrixWorld(); an(J.o, false); an(LA.im, false); r.shadowMap.autoUpdate = false; const kp = c.himmel.kuppel.position.clone(); c.himmel.kuppel.position.copy(sk.position); c.himmel.kuppel.updateMatrixWorld(true); r.setRenderTarget(spiegel); r.clear(); r.render(c.scene, sk); r.setRenderTarget(alt[0]); r.shadowMap.autoUpdate = alt[1]; c.himmel.kuppel.position.copy(kp); an(J.o, da); an(LA.im, true);
        }
        if (t >= M.augen) {   // past his shoulder as he turns, into his eyes, towards the rift
          const k = zwischen(M.augen, 92.1, t), u = weich(k); _v.copy(K3.position); const P1 = _w.set(-1.2, 1.5, 51.6), P2 = _x.set(0.15, boden(0, 48) + 1.62, 49.5), a = (1 - u) * (1 - u), b = 2 * u * (1 - u), e = u * u; K3.position.set(_v.x * a + P1.x * b + P2.x * e, _v.y * a + P1.y * b + P2.y * e, _v.z * a + P1.z * b + P2.z * e); const h = weich(u * 1.2); K3.lookAt(_v.set(0.2 + 1.6 * h, 2.6 + 1.6 * h, 45 - 25 * h)); K3.fov = 50 + 24 * u; K3.updateProjectionMatrix();
        }
        if (t >= 20 && t < 25) { K.o.updateMatrixWorld(true); const w = zwischen(20, 25, t), p = [-0.62 + w * 0.15, 1.35, -4.35 - w * 0.1], b = [0.9, 0.86, -5.0]; K3.position.set(...p).applyMatrix4(K.o.matrixWorld); _v.set(...b).applyMatrix4(K.o.matrixWorld); K3.up.set(0, 1, 0); K3.lookAt(_v); K3.position.y += Math.sin(t * 11) * 0.006; }
      },
      schritt(t, dt) {
        const w = c.bild.wirkung, wt = zeit(t); w.zeichnung = t < 67.1 ? 1 : 1 - zwischen(67.1, 68.9, t); w.weich = 0;
        c.regie.riss = t < M.bruch ? 0 : weich(zwischen(M.bruch - 0.1, 71.6, t)); c.regie.truemmer = false; c.regie.fuell = t > M.platzt && t < M.visier ? 1.35 : 1; c.regie.adern = weich(zwischen(M.bruch + 1, 80, t)) * 0.9; w.tempo = puls(t, 80.5, 84.9, 1.5, 0.3) * 0.5 + puls(t, 90.9, 92.3, 0.4, 0.5) * 0.6;
        if (t < 11) { zeigeNur(Z.L); Z.stelle(s0 + (t - 11) * 13 + 30); c.regie.boden = null; }
        else if (t < 15.6) { zeigeNur([...Z.L]); Z.stelle(s0 - 46 + (t - 11) * 15); }
        else if (t < 20) {
          // the platform: she waves, he bends down to her, then she runs for the door
          const lauft = weich(zwischen(18.7, 20.2, t)), beugt = puls(t, 16, 18.9, 0.6, 0.6); zeigeNur([...Z.L, B, mia]); Z.stelle(196); setze(B, 18.75, 39.7, PI - 0.75, STEIG); const q = B.teil; q.kopf.rotation.set(0.28 * beugt + 0.1, -0.1, 0); q.rumpf.rotation.x = 0.16 * beugt; nurFahrer(q); if (q.arm_r) { q.arm_r.rotation.set(-0.25 - 0.5 * beugt, 0, -0.1); q.arm_l.rotation.set(0.05, 0, 0.12); if (q.unterarm_r) { q.unterarm_r.rotation.x = -0.9 * beugt - 0.3; q.unterarm_l.rotation.x = -0.35; } }
          setze(mia, 19.45 - lauft * 1.9, 37.75 - lauft * 0.2, -0.45 - 1.2 * lauft, STEIG); mia.position.y += Math.abs(Math.sin(t * 7)) * (0.03 + 0.05 * lauft); lauf(mia, t, lauft > 0 ? 11 : 0); { const m = mia.children[0].teil; if (m) { m.rumpf.rotation.x = -0.1 * (1 - lauft); m.arm_r.rotation.x = (-2.7 + Math.sin(t * 9) * 0.25) * (1 - lauft * 0.4); } }
        } else if (t < 25) {
          zeigeNur([K.o, mia, blatt]); K.stelle(s0 + 6 + (t - 15.6) * 9); const m = K.o; m.updateMatrixWorld(true);
          const hin = (o, x, y, z, a) => { o.position.set(x, y, z).applyMatrix4(m.matrixWorld); o.rotation.set(0, m.rotation.y + a, 0); };
          hin(mia, 1.08, -0.02, -5.0, -PI / 2 + 0.35); { const q = mia.children[0].teil; if (q) { q.bein_l.rotation.x = q.bein_r.rotation.x = 1.45 + Math.sin(t * 3) * 0.05; q.arm_l.rotation.x = 0.85; q.arm_r.rotation.x = 0.95 + Math.sin(t * 13) * 0.05; q.arm_r.rotation.z = Math.sin(t * 9) * 0.06; q.rumpf.rotation.x = -0.12; } } hin(blatt, 0.62, 0.68, -5.0, 0); blatt.rotation.set(-1.15, m.rotation.y - PI / 2 + PI, 0, 'YXZ');
        }
        else if (t < 29) { const k = weich(zwischen(25.3, 27.2, t)); zeigeNur([wirtin, gast, ...tueren, LA.im]); tueren.forEach((m, s) => { m.rotation.y = CAFE_W + (s ? 1 : -1) * k * -1.85; }); const v = 0.55 * k - 0.35; setze(wirtin, CAFE[0] + Math.sin(CAFE_W) * v, CAFE[1] + Math.cos(CAFE_W) * v, CAFE_W + 0.25 * k); lauf(wirtin, t, k < 1 ? 7 : 0); if (wirtin.children[0].teil) wirtin.children[0].teil.arm_r.rotation.x = -2.6 * weich(zwischen(27, 27.5, t)) + Math.sin(t * 11) * 0.2 * zwischen(27.2, 27.6, t); setze(gast, -7.0, 20.4 + (t - 25) * 0.5, -0.3); lauf(gast, t, 6); LA.stelle((i) => flug(i, wt, [-7, 2.2, 24], [6, 4, 8], 0.35)); }
        else if (t < 32.7 || (t >= 59 && t < 61.8)) {
          // the court: one throws, the others jump. At 08:42 the ball hangs over the ring and the pigeons hang in the air
          const steht0 = t >= 59, tb = steht0 ? 30.86 : t, u = zwischen(29.7, 31, tb), v = Math.max(0, tb - 31), H = [-32.9, -65.9]; zeigeNur([...kinder, lehrer, ball]);
          const RB = BORD * 0 + 3.19; if (v > 0) ball.position.set(KORB[0], Math.max(0.12, RB - 2.2 * v - 3 * v * v + (v > 0.75 ? Math.abs(Math.sin((v - 0.75) * 5)) * 0.6 : 0)), KORB[1] + v * 0.3); else ball.position.set(H[0] + (KORB[0] - H[0]) * u, 1.25 + (RB - 1.25) * u + 5.2 * u * (1 - u), H[1] + (KORB[1] - H[1]) * u); ball.rotation.set(-tb * 7, 0.3, 0);
          [[...H, -2.6, 0.25], [-34.2, -67.4, -2.8, 0.5], [-35.9, -67.1, 2.6, 0.38], [-33.6, -68.2, -2.2, 0.3]].forEach(([x, z, a, h], i) => { const o = kinder[i], k = puls(tb, 30.2 + i * 0.08, 31.0 + i * 0.08, 0.35, 0.35); setze(o, x, z, a, 0.02); o.position.y += h * k; lauf(o, tb + i * 0.4, 6); const m = o.children[0].teil; if (m) { const w = i ? k : puls(tb, 29.2, 30.6, 0.3, 0.6); m.arm_l.rotation.x = m.arm_r.rotation.x = -2.8 * w; } });
          setze(lehrer, -31.2, -68.4, -2.2, 0.02); lauf(lehrer, 0, 0);
          if (steht0) { V.sichtbar(true); V.stelle((i) => [[-34.1, 2.75, -67.7, 2.2, 0.7, 1.15], [-35.7, 3.35, -68.3, 2.5, -0.35, 1.1], [-36.4, 3.0, -67.2, 2.0, 0.9, 1.1], [-33.2, 3.9, -69.2, 2.6, 0.1, 1.1]][i]); }
        } else if (t < 36.4) {
          const u = zwischen(32.9, 36.3, t), w = u * 7.5, y = Math.sin(w * 1.9) * 0.45, zug = -1.2 + u * 2.5; zeigeNur([CH.o, mauer.o]); mauer.male(0.3 + 0.7 * u); setze(CH.o, WAND[0] - 0.95, WAND[2] + zug - 0.25, PI / 2 + 0.15); CH.stelle(dt, WAND[0] - 0.3, WAND[1] - 0.35 + y, WAND[2] + zug);
          DU.stelle((i) => { if (i > 5) return [0, 0, 0, 1, 0]; const k = (t * 1.8 + i / 6) % 1; return [WAND[0] - 0.12 - k * 0.35, WAND[1] - 0.35 + y + k * 0.3, WAND[2] + zug + Math.sin(i * 5) * k * 0.3, 0.2 + k * 0.6, 0.5 * (1 - k)]; });
        } else if (t < 40) {
          const F0 = klemm((t - 38.6) * 3), hand = Math.sin(t * 13) * 0.12 * (1 - F0); zeigeNur([P.o, licht]); setze(P.o, AUTOMAT[0] + 0.98, AUTOMAT[1] - 0.2, -1.3 + F0 * 1.5); const a = P.teil;
          if (a.arm_r) a.arm_r.rotation.set(-1.0 - hand - F0 * 1.2, 0, 0); if (a.arm_l) a.arm_l.rotation.set(-0.8 + hand * 0.6 - F0 * 1.3, 0, F0 * 0.4); a.kopf.rotation.set(-0.1, Math.sin(t * 2) * 0.12 * (1 - F0), 0); P.o.position.y += F0 * Math.abs(Math.sin((t - 38.6) * 9)) * 0.06;
          P.d.zeige(F0 > 0 ? 'freude' : 'fokus', t, dt, 0.4); licht.material.opacity = t < 38.5 ? (Math.sin(t * 40) > 0.75 ? 0.4 : 0) : 0.55; licht.scale.setScalar(1.3);
          if (t < 38.5) FU.stelle((i) => { const u = (t * 2.3 + i * 0.37) % 1; return [AUTOMAT[0] + 0.5 + Math.abs(Math.sin(i * 7)) * u * 0.6, BORD + 0.95 + u * 0.5 - u * u * 1.4, AUTOMAT[1] + 0.05 + Math.cos(i * 5) * u * 0.5, 0.09 * (1 - u), (1 - u) * (Math.sin(t * 9) > -0.2 ? 1 : 0)]; });
        } else if (t < 59) {
          // breakfast in the fire house. The clock on the television goes to 8:42 and stays there
          const tr = puls(t, 46.4, 49.4, 0.9, 0.9), zu = Math.max(puls(t, 47.1, 48.9, 0.4, 0.5), blinzeln(t - 40, 1)), bl = blick(t - 40, 1, 1 - tr), hin = weich(zwischen(49.6, 50.8, t)); zeigeNur([J.o, T, tv.o, kue]);
          tv.male(t, t > 54.4, t > 56.4); sitzt(Math.min(t, 57), { trinkt: tr, schaut: (Math.sin((t - 40) * 0.5) * 0.3 + bl.x * 0.1) * (1 - tr) * (1 - hin) - hin * 1.35 });
          J.gesicht.zeige({ laecheln: 0.35 + 0.65 * puls(t, 48.8, 50.6, 0.6, 0.5), lid: zu, brauen: 0.15 + 0.3 * tr, x: bl.x, y: bl.y - tr * 0.3 });
        } else if (t < 65.2) {
          // the cup leaves the table and stops in front of his eyes. Not one drop falls
          zeigeNur([J.o, T, tv.o, kue, ...kaffee]); tv.male(t, true, true); sitzt(M.still, { tasseDa: false, schaut: -0.3 }); const u = weich(zwischen(61.9, 64.4, t)), auf = u * 0.36; T.position.set(53.2, TISCH + auf, 50.72); T.rotation.set(-0.42 * u, 0.5, 0.5 * u);
          kaffee.forEach((m, i) => { const k = weich(zwischen(62.5 + i * 0.12, 64.2 + i * 0.12, t)), e = Math.sin(t * 5 + i) * 0.1; m.position.set(53.2 - k * (0.03 + 0.03 * i) + Math.sin(i * 2.4) * 0.04 * k, TISCH + auf + 0.09 + k * (0.03 + i * 0.017), 50.7 - k * 0.03 * Math.cos(i * 1.7)); const s = (i < 2 ? 0.019 : 0.011 - i * 0.0006) * k; m.scale.set(s * (1 + e), s * (1.35 - e), s); });
        } else if (t < M.visier) {
          // he looks up, the paper tears, and the same shot goes on into his goggles: there the sky breaks
          const k = weich(zwischen(65.8, 67.4, t)), schreck = weich(zwischen(M.bruch, 69.4, t)); zeigeNur([J.o, tv.o, kue, T]); tv.male(t, true, true); T.position.set(53.2, TISCH + 0.36, 50.72); sitzt(t < M.bruch ? M.still + zwischen(M.platzt, M.bruch, t) : M.still + t - M.bruch + 1, { hoch: k, tasseDa: false }); J.gesicht.zeige({ brauen: k * 0.7 + 0.3 * schreck, lid: blinzeln(t - 63.4, 3) * (1 - schreck), x: 0.1 + blick(t, 4, 0.25).x, y: 0.3 + 0.7 * k, mund: 0.3 * weich(zwischen(66.8, 67.6, t)) + 0.35 * schreck }); visier.visible = t > M.platzt;
        } else if (t < 75.6) {
          zeigeNur([J.o, LA.im, ST.im]); steht(45.5, 39.8 - weich(zwischen(69.5, 72, t)) * 0.5, PI + 0.05, zwischen(70, 72, t)); J.dreh('kopf', -0.45, 0, 0).dreh('rumpf', -0.1, 0, 0); LA.stelle((i) => flug(i, wt, [45, 2.4, 36], [16, 5, 10], 0.35, false, weich(zwischen(69, 74, t)) * 5)); ST.stelle((i) => hebt(i, t - 70.5, [44, 0, 24], [24, 26]));
        } else if (t < M.stille) {
          const t1 = Math.min(t, M.stille), s = zwischen(M.schweben, 90, t1); zeigeNur([...wagenL, ...Z.L, LA.im, ST.im, kinder[0], lehrer, gast]); wagenL.forEach((m, i) => { const [x, z, a] = AO[i], _ = an(m, t1 < 80.5 || i === 3), k = Math.max(0, t1 - 75.75 - (z - 14) * 0.035), h = 1 - Math.exp(-2.4 * k), d = Math.sin(i * 3 + 1); m.position.set(x + d * 1.6 * h + 0.05 * k, boden(x, z) + (1.7 + 1.5 * ((i * 0.37) % 1)) * h + 0.06 * k, z + 3.4 * h); m.rotation.set(-0.75 * h * (i % 2 ? 1 : -0.6) - 0.03 * k, a + 0.5 * d * h + 0.03 * k, 0.9 * h * (i % 2 ? -1 : 0.7) + 0.02 * k); });
          // the blast wave rolls down the avenue
          DU.stelle((i) => { const k = (t1 - 75.6) * 26 - (i % 5) * 1.6, z = -4 + k, x = ((i * 0.618) % 1 - 0.5) * 26 + 1, a = klemm(k / 6) * klemm((60 - z) / 14) * klemm((79.4 - t1) / 1.2); return [x, 1.6 + (i % 3) * 2.2 + k * 0.05, z, 7 + (i % 4) * 1.6 + k * 0.06, a * 0.8, 0.85]; });
          // the train comes round the curve too fast, its first car leaves the rails and hangs over the crossing
          { const u = 1 - (1 - zwischen(78.6, 81.8, t1)) ** 2, e = weich(zwischen(81, 83.4, t1)), nick = 0.02 * Math.max(0, t1 - 83); Z.stelle(s0 + 61 - 46 * (1 - u)); Z.L.forEach((m, i) => { const k = [1, 0.32, 0.05][i] * e; m.rotation.order = 'YXZ'; m.position.x -= 6.4 * k; m.position.y += 1.2 * Math.sin(k * PI) - 0.6 * k; m.position.z += 3 * k; m.rotation.y += 0.95 * k; m.rotation.x += 0.3 * k + nick * k; m.rotation.z += 0.42 * k; }); if (t1 > 80.8) FU.stelle((i) => { const w = (t1 * 2.6 + i * 0.37) % 1; return [12.5 + Math.sin(i * 7) * w * 2.4, HB.deck + 0.8 + w * 1.4 - w * w * 4, 8 + (i % 7) * 2 + Math.cos(i * 5) * w, 0.5 * (1 - w), (1 - w) * klemm((84 - t1) / 1.5)]; }); }
          [kinder[0], lehrer, gast].forEach((o, i) => { const k = Math.max(0, t1 - 76.6 - i * 0.2); setze(o, [-1.6, -4.6, 1.2][i], [37, 35, 31][i], [0.6, 2.4, 4][i]); o.position.y += 0.16 * k * k; o.rotation.x = 0.1 * k; o.rotation.z = (i - 1) * 0.12 * k; lauf(o, t1, 7); }); LA.stelle((i) => flug(i, M.still + t1 - M.bruch, [2, 4, 32], [18, 9, 26], 0.35, false, 2 + s * 8)); ST.stelle((i) => hebt(i, t1 - 74.6, [3, 0, 20], [16, 34]));
        } else {
          // the three of them. Time crawls until the name locks, then it breathes again; at last he turns to the rift
          const lang = t < M.logo ? (t - M.stille) * 0.12 : 0.12 + (t - M.logo) * 0.6, um = weich(zwischen(M.augen - 0.1, 90.7, t)), d = wagenL[3]; zeigeNur([...(t < 91 || Math.hypot(c.kamera.position.x - 0.15, c.kamera.position.z - 49.6) > 0.85 ? [J.o] : []), B, P.o, d, LA.im, ST.im]); c.regie.fuell = 1.55; steht(0.15, 49.6, 0.05 + um * PI, 0.4); J.waffe(true); J.dreh('kopf', -0.08 + Math.sin(lang * 2) * 0.01, 0.25 * puls(t, M.augen - 0.4, 90.3, 0.35, 0.5), 0).dreh('rumpf', 0.02 + Math.sin(lang * 2) * 0.012, -0.12, 0); { const bl = blick(t - 84, 6, 0.3); J.gesicht.zeige({ zorn: 0.6, brauen: -0.15, lid: blinzeln(t - 84, 6), x: bl.x, y: bl.y }); }
          setze(B, -2.35, 46.8, 0.2 + um * 2.6); const q = B.teil; q.arm_l.visible = q.arm_r.visible = true; q.kopf.rotation.set(-0.05, 0.1, 0); q.rumpf.rotation.x = Math.sin(lang * 1.6) * 0.012; q.arm_l.rotation.set(0.05, 0, 0.24); q.arm_r.rotation.set(0.05, 0, -0.24); if (q.unterarm_l) q.unterarm_l.rotation.x = q.unterarm_r.rotation.x = -0.75; for (const n of ['rad_1', 'rad_2', 'rad_3']) if (q[n]) { q[n].visible = true; q[n].rotation.z = lang * 6; }
          d.rotation.set(0, 0, 0); setze(d, 3.9, 45.7, 1.15); setze(P.o, 3.3, 45.9, -0.3 - um * 2.4, boden(3, 46) + 1.42 + Math.sin(lang * 3) * 0.05); P.teil.kopf.rotation.set(-0.1, 0, 0); if (P.teil.arm_r) P.teil.arm_r.rotation.set(-0.2, 0, 0.1); if (P.teil.arm_l) P.teil.arm_l.rotation.set(-0.2, 0, -0.1); P.d.zeige('fokus', t, dt, 0); LA.stelle((i) => flug(i, M.still + 16 + lang, [0.4, 2.0, 48], [9, 3.6, 7], 0.6, false, 0.6)); ST.stelle((i) => hebt(i, 7 + lang, [2, 0, 24], [18, 24]));
        }
        if (t < M.platzt || t >= M.visier) visier.visible = false; c.riss.netz.visible = c.regie.riss > 0; J.maske(true); J.rueckenaxt(t >= M.stille); if (t < M.stille) J.waffe(false); for (const o of spaeter) o.visible = t > M.schweben; schattenVon(t);
      },
      male(t, comic) {
        const x = comic.x, W = comic.c.width, H = comic.c.height;
        if (t < 2.7) { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#05060c'; x.fillRect(0, 0, W, H); }
        if (t >= 75.6 && t < 76.6) { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = `rgba(255,244,214,${(1 - (t - 75.6)) ** 2})`; x.fillRect(0, 0, W, H); }   // out of the black: light
        if (t >= M.stille && t < 91.6) {   // golden splinters gather in the silence, lock on the beat, and blow past the eye when it moves on
          const auf = zwischen(M.stille - 0.25, M.logo, t), nach = t - M.logo, weg = zwischen(M.augen - 0.1, 91.2, t), z = 1 + 0.07 * puls(t, M.logo - 0.03, M.logo + 0.35, 0.03, 0.3) + Math.max(0, nach) * 0.006, b = Math.min(W * 0.62, H * 1.15) * z, y = H * 0.25; x.setTransform(1, 0, 0, 1, 0, 0); const h = name(x, W / 2, y, b, auf, weich(zwischen(M.logo + 0.05, M.logo + 0.7, t)), weg); x.globalAlpha = 1;
          if (nach > -0.02 && nach < 0.5) { const g = x.createRadialGradient(W / 2, y, 0, W / 2, y, W * 0.6); g.addColorStop(0, `rgba(255,238,190,${0.85 * (1 - nach / 0.5)})`); g.addColorStop(1, 'rgba(255,210,120,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
          const u = weich(zwischen(M.logo + 0.9, M.logo + 1.6, t)) * (1 - klemm(weg * 4)); x.globalAlpha = u; x.fillStyle = '#fffaf0'; x.strokeStyle = 'rgba(23,17,48,0.85)'; x.lineJoin = 'round'; x.lineWidth = H * 0.008; x.textAlign = 'center'; x.font = `italic 700 ${H * 0.034}px "Barlow Condensed", sans-serif`; x.strokeText('THE CITY THAT BROKE', W / 2, y + h * 0.76); x.fillText('THE CITY THAT BROKE', W / 2, y + h * 0.76); x.globalAlpha = 1; x.textAlign = 'left';
        }
        c.regie.schwarz(weich(zwischen(92.45, 92.95, t)));
      },
    };
    // one leaf at time t in a box round m; still: it hangs, and only the eye moves; auf: it is drawn up
    function flug(i, t, m, b, tempo, still = false, auf = 0) {
      const [a, e, d, f, h] = la[i], u = (a + t * tempo * (0.12 + e * 0.1)) % 1, wd = t * (1 + f * 2) + d * 30; return [m[0] + (0.5 - u) * b[0] + Math.sin(wd * 0.7) * 0.1, Math.max(0.2, m[1] + (0.5 - (e + t * tempo * 0.09) % 1) * b[1] + Math.sin(wd) * 0.06) + auf * (0.4 + f), m[2] + (d - 0.5) * b[2], wd, wd * 0.6, h * 6, 0.075 + h * 0.055];
    }
    // one stone on its way up from the street
    function hebt(i, k, m, b) { const [a, e, d, f, h] = st[i], u = Math.max(0, k - e * 2.2), g1 = 0.1 + h * h * 0.75; return [m[0] + (a - 0.5) * b[0], m[1] + 0.15 * u * u * (0.5 + f) + (u > 0 ? 0 : -2), m[2] + (d - 0.5) * b[1], u * (f - 0.5), u * 0.4, u * (h - 0.5), g1]; }
    function schattenVon(t) { c.regie.boden = (Bo) => { for (const [o, R] of [[J.o, 0.5], [CH.o, 0.45], [B, 0.8], [P.o, 0.45], ...kinder.map((q) => [q, 0.32]), [wirtin, 0.4], [gast, 0.4], [lehrer, 0.4], ...wagenL.map((q) => [q, 1.9])]) if (o.visible && !K.o.visible && !(t > 15 && t < 25)) { const h = boden(o.position.x, o.position.z); Bo.setze(o.position.x, h, o.position.z, R, Math.max(0, o.position.y - h )); } }; }
  },
};
