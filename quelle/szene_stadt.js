// 01 · The City That Broke (doku/zwischensequenzen.md). Two comic pages of an ordinary October afternoon in Brooklyn, a third on which
// everything stops, then the page itself cracks and bursts, and the living city stands behind it. Cut to the music of the same name:
// 0:12 the train, 0:25 Jonas, 0:40 his face, 0:55 the first leaf stops, 1:09 the sky breaks, 1:25 silence, 1:26 the name.
import * as THREE from 'three';
import { klemm, puls, weich, zwischen } from './szene.js';
import { kasten } from './szenencomic.js';
import { alsUrl, logoSvg, LOGO_MASS } from './logo.js';
import { zufall as rng } from './zufall.js';
import { F, S, Form } from './brooklynform.js';
import { BORD, HB, mitte, ZEICHEN_B } from './brooklynplan.js';
import { auto, aufLinie, ballast, blaetter, boden, funke, kabine, mensch, netz, patch, rauch, setze, steine, tasse, zug } from './szenenteile.js';

const M = { zug: 12, jonas: 25, gesicht: 40, still: 55, bruch: 69, schweben: 76, stille: 85, logo: 86 };
const PI = Math.PI, BANK = [44.75, 43.72], CAFE = [-9.98, 22.9], CAFE_W = 1.2747, LAMPE = [-7.2, 47];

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
// a narrator's box on the page
const kaestchen = (zeilen) => ({ mal(x, b, h) { x.fillStyle = '#ffe08a'; x.fillRect(-1, -1, b + 2, h + 2); x.fillStyle = '#171130'; x.font = 'italic 700 0.27px "Barlow Condensed", sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'center'; zeilen.forEach((z, i) => x.fillText(z, b / 2, h / 2 + (i - (zeilen.length - 1) / 2) * 0.34 + 0.02)); } });

const ERZAEHLT = (t, d, text) => ({ t, d, wer: 'erzaehler', name: 'Narrator', text }), KASTEN = ['Brooklyn. A Thursday in October.', 'Nothing special. The best kind of day.'];

export const STADT = {
  id: 'stadt', dauer: 91, marken: M, musik: 'thema', comic: true,
  kamera: [
    { t: 0, d: 11, p: [-2, 30, 92], q: [0, 17, 66], b: [10, 11, 10], c: [15, 11, -4], f: 46, art: 'raus' },
    { t: 11, d: 4.6, p: [8.5, 9.6, 62], q: [7.2, 9.3, 57], b: [13.5, 8.9, 74], c: [13.5, 9.6, 66], f: 50, g: 44 },
    { t: 15.6, d: 4.4, p: [0, 0, 0], b: [0, 0, 1], f: 34 },           // in the cab, see kamera() below
    { t: 20, d: 5, p: [0, 0, 0], b: [0, 0, 1], f: 40 },
    { t: 25, d: 4, p: [38.5, 1.5, 33.5], q: [39.6, 1.45, 35], b: [43.6, 2.3, 44], c: [44, 1.9, 44], f: 46, hand: 0.5 },
    { t: 29, d: 3.7, p: [-4.2, 1.5, 26.2], q: [-5.4, 1.5, 25.4], b: [-10, 1.75, 22.7], c: [-10, 1.6, 22.8], f: 52, hand: 0.5 },
    { t: 32.7, d: 3.7, p: [-5.4, 0.75, 59.4], q: [3.4, 0.8, 59.2], b: [-7.4, 0.85, 55.9], c: [1.5, 0.85, 55.9], f: 42, art: 'linear' },
    { t: 36.4, d: 3.6, p: [-4.2, 2.6, 48.2], q: [-4.7, 3.1, 48.0], b: [-7.4, 3.3, 47.3], c: [-7.4, 3.55, 47.3], f: 44, hand: 0.4 },
    { t: 40, d: 4.6, p: [43.2, 0.5, 41.9], q: [43.5, 1.1, 41.9], b: [44.6, 0.45, 43.6], c: [44.7, 1.05, 43.6], f: 38, hand: 0.4 },
    { t: 44.6, d: 10.4, p: [43.7, 1.2, 42.1], q: [44.15, 1.28, 42.5], b: [44.72, 1.3, 43.6], c: [44.76, 1.42, 43.6], f: 34, g: 27, hand: 0.5 },
    { t: 55, d: 4, p: [41.3, 1.0, 40.6], q: [42.3, 1.25, 40.1], b: [43.4, 1.35, 43.6], c: [44, 1.25, 43.7], f: 40, art: 'raus' },
    { t: 59, d: 2.8, p: [-4.6, 3.2, 48.0], q: [-4.9, 3.3, 47.9], b: [-7.35, 3.6, 47.3], f: 40 },
    { t: 61.8, d: 3.4, p: [43.2, 0.62, 42.3], q: [43.5, 0.24, 42.65], b: [44.15, 0.52, 43.45], c: [44.18, 0.27, 43.38], f: 36, g: 30, art: 'weich' },
    { t: 65.2, d: 3.8, p: [44.35, 1.42, 42.72], q: [44.5, 1.24, 42.92], b: [44.78, 1.5, 43.7], c: [44.77, 1.56, 43.7], f: 36, g: 31 },
    { t: 69, d: 6.6, p: [45.6, 0.9, 43.1], q: [45.9, 0.85, 42.6], b: [45.9, 4.2, 34], c: [45.6, 6.6, 34], f: 58, g: 66, art: 'raus', hand: 0.6 },
    { t: 75.6, d: 4.9, p: [-0.4, 1.5, 47], q: [0.4, 3.2, 41], b: [3.4, 4.6, 10], c: [4.6, 7.2, 8], f: 60, hand: 0.8 },
    { t: 80.5, d: 5.5, p: [3.6, 1.0, 30], q: [2.2, 1.4, 27], b: [12.5, 11, 14], c: [12, 14, 6], f: 56, g: 50, hand: 0.8 },
    { t: 86, d: 5, p: [-0.6, 0.55, 53.4], q: [0.1, 0.62, 52.6], b: [0.2, 3.7, 40], c: [0.4, 3.75, 40], f: 54, art: 'raus' },
  ],
  // the narrator (doku/erzaehler.md). What stands in a box on the page is only heard (see taten), the rest has a subtitle.
  worte: [
    ERZAEHLT(17.2, 3.0, 'Gabe drives the 3:10. As always.'), ERZAEHLT(28.0, 3.1, 'Fire Station 9. Coffee break.'), ERZAEHLT(33.3, 1.8, 'School is out.'),
    ERZAEHLT(41, 3.0, 'Jonas Keller, Engine 9.'), ERZAEHLT(55.9, 2.2, '3:47 p.m.'), ERZAEHLT(63.0, 1.9, 'And everything stops.'),
  ],
  seiten: [
    { t: 2.6, bis: 25, ein: 2.6, blick: [{ t: 0, auf: 0 }, { t: 9.6, d: 1.4, auf: 'seite' }, { t: 23.2, d: 1.8, auf: 4 }], felder: [
      { form: kasten(0.35, 0.35, 15.3, 4.35, 0, -0.5), t: 2.6, bis: 11, sofort: true },
      { form: kasten(0.35, 4.95, 5.2, 3.7, 0, -0.55), t: 11, bis: 15.6 },
      { form: kasten(5.2, 4.95, 5.3, 3.7, 0.55, -0.55), t: 15.6, bis: 20 },
      { form: kasten(10.2, 4.95, 5.45, 3.7, 0.55, 0), t: 20, bis: 22.2 },
      { form: kasten(10.95, 5.2, 4.45, 3.2), t: 22, bis: 99, mal: (x, b, h, u) => buntstift(x, b, h, klemm(u / 1.9)) },
      { form: kasten(0.75, 0.62, 3.6, 0.95), t: 4.4, bis: 99, ...kaestchen(KASTEN) },
    ] },
    { t: 25, bis: 55, blick: [{ t: 25, auf: 0 }, { t: 27.6, d: 1.4, auf: 'seite' }, { t: 45.4, d: 1.8, auf: 4 }], felder: [
      { form: kasten(0.35, 0.35, 5.6, 3.5, 0, -0.45), t: 25, bis: 29, sofort: true },
      { form: kasten(5.75, 0.35, 5.0, 3.5, 0.45, -0.45), t: 29, bis: 32.7 },
      { form: kasten(10.55, 0.35, 5.1, 3.5, 0.45, 0), t: 32.7, bis: 36.4 },
      { form: kasten(0.35, 4.15, 6.1, 4.5, 0, 0.35), t: 36.4, bis: 40 },
      { form: kasten(7.1, 4.15, 8.55, 4.5, -0.35, 0), t: 40, bis: 55 },
    ] },
    { t: 55, bis: M.bruch, risse: [65.6, 69], blick: [{ t: 55, auf: 0 }, { t: 57.4, d: 1.5, auf: 'seite' }, { t: 61.9, d: 0.35, auf: 2 }, { t: 64.6, d: 0.6, auf: 'seite' }], felder: [
      { form: kasten(0.35, 0.35, 8.9, 4.5, 0, -0.6), t: 55, bis: 59, sofort: true },
      { form: kasten(9.0, 0.35, 6.65, 4.5, 0.6, 0), t: 59, bis: 61.8 },
      { form: kasten(0.35, 5.15, 5.0, 3.5, 0, -0.4), t: 61.8, bis: 65.2 },
      { form: kasten(5.25, 5.15, 10.4, 3.5, 0.4, 0), t: 65.2, bis: M.bruch },
    ].map((f) => f) },
  ],
  taten: [
    ...KASTEN.map((text, i) => ({ t: [4.5, 7.9][i], tu: (c) => c.stimme.sag('erzaehler', text, 'jetzt') })),
    { t: 36.6, tu: (c) => c.klang._folge([[880, 0, 0.05], [1180, 260, 0.05], [990, 700, 0.05]], 'square', 0.025) },
    { t: 55, tu: (c) => c.klang.klirr(0.35) },
    { t: 59.2, tu: (c) => c.klang.blitzsprung() },
    { t: 62.2, tu: (c) => { c.regie.stadtton = false; } },
    { t: 65.6, tu: (c) => c.klang.klirr(0.6) },
    { t: 'bruch', tu: (c) => { c.klang.donner(true); c.klang.klirr(1.4); c.himmel.setzePhase('risse', 3); c.riss.pulse(); c.bild.schlag(0.07); } },
    { t: 72, tu: (c) => { c.himmel.setzePhase('invasion', 7); c.klang.donner(true); } },
    { t: 'schweben', tu: (c) => { c.klang.erdstoss(true); c.riss.pulse(); } },
    { t: 80.6, tu: (c) => { c.klang.bruellen(20, true); c.riss.pulse(); } },
    { t: 'logo', tu: (c) => { c.bild.schlag(0.09); c.klang.erdstoss(true); c.riss.pulse(); c.himmel.setzePhase('finale', 2); } },
  ],

  async baue(c) {
    const r = rng(12), g = c.gruppe, logo = new Image(); logo.src = alsUrl(logoSvg('sz')); await logo.decode().catch(() => {});
    const J = funke(c), B = ballast(c), P = patch(c), T = tasse(c), T2 = tasse(c), Z = zug(c, 3), K = kabine(c);
    const mia = mensch(c, 1, 0xe85a5a, 0.62), kinder = [mensch(c, 0, 0x3f8fd0, 0.66), mensch(c, 3, 0xf0b23a, 0.6), mensch(c, 4, 0x4fae6a, 0.7), mensch(c, 5, 0xd0587a, 0.63)], wirtin = mensch(c, 1, 0x2f7a6a), gast = mensch(c, 2, 0x7a5a9a), lehrer = mensch(c, 3, 0x9a4a3a);
    const zeichnung = document.createElement('canvas'); zeichnung.width = 420; zeichnung.height = 300; const zx = zeichnung.getContext('2d'); zx.scale(75, 75); buntstift(zx, 5.6, 4, 0.55); const zt = new THREE.CanvasTexture(zeichnung); zt.colorSpace = THREE.SRGBColorSpace; const blatt = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.36), new THREE.MeshStandardMaterial({ map: zt, side: THREE.DoubleSide, roughness: 0.9 })); g.add(blatt);
    // the two leaves of the café door, Patch's crate, his sparks
    const tueren = [0, 1].map((s) => { const f = new Form(), x0 = s ? -0.84 : 0, x1 = s ? 0 : 0.84; f.k(x0, x1, 0, 0.75, -0.03, 0.03, F('#7a3f26'), S.holz, '', 0.02); f.k(x0, x1, 2.35, 2.55, -0.03, 0.03, F('#7a3f26'), S.holz, '', 0.02); f.k(x0, x0 + 0.1, 0.75, 2.35, -0.03, 0.03, F('#7a3f26'), S.holz); f.k(x1 - 0.1, x1, 0.75, 2.35, -0.03, 0.03, F('#7a3f26'), S.holz); f.k(s ? -0.8 : 0.72, s ? -0.72 : 0.8, 1.0, 1.35, 0.03, 0.09, F('#e0ad49'), S.metall); const m = netz(c, f), a = CAFE_W, u = s ? 0.86 : -0.86; m.position.set(CAFE[0] + Math.cos(a) * u - Math.sin(a) * 0.12, BORD, CAFE[1] - Math.sin(a) * u - Math.cos(a) * 0.12); m.rotation.y = a; return m; });
    const leiter = (() => { const f = new Form(); for (const s of [-1, 1]) for (const d of [-1, 1]) f.stab([s * 0.32, 0, d * 0.55], [s * 0.2, 2.32, d * 0.08], 0.045, F('#e0a63a'), S.metall); for (let i = 1; i < 7; i++) f.k(-0.29 + i * 0.013, 0.29 - i * 0.013, i * 0.33 - 0.02, i * 0.33 + 0.02, 0.5 - i * 0.068, 0.6 - i * 0.068, F('#c9ced2'), S.metall); f.k(-0.3, 0.3, 2.3, 2.36, -0.24, 0.24, F('#c9382a'), S.lack); return netz(c, f); })(); setze(leiter, LAMPE[0] - 0.42, LAMPE[1] + 0.62, 1.85);
    const wagenL = [auto(c, '#eda60c', true), auto(c, '#2f7d98'), auto(c, '#c9462f'), auto(c, '#4f9a78')], AO = [[-3.0, 27, 1.5], [3.0, 20, -1.6], [2.4, 34, 1.5], [6.4, 14, -1.3]];
    const LA = blaetter(c, 90), ST = steine(c, 130), tropfen = rauch(c, 0, ['#fff']), FU = rauch(c, 14, ['#ffd27a', '#fff2c0'], true), DU = rauch(c, 10, ['#cbb6d8', '#e8c8a8']);
    const la = Array.from({ length: 90 }, () => [r(), r(), r(), r(), r()]), st = Array.from({ length: 130 }, () => [r(), r(), r(), r(), r()]), bohnen = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshStandardMaterial({ color: 0x4a2412, roughness: 0.15 })), kaffee = Array.from({ length: 7 }, () => { const m = bohnen.clone(); g.add(m); return m; });
    const licht = new THREE.Sprite(new THREE.SpriteMaterial({ map: FU.L[0].material.map, color: '#ffd98a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); licht.position.set(LAMPE[0], 4.42, LAMPE[1]); g.add(licht);
    const spaeter = []; c.scene.traverse((o) => { if (/^(b_bewegt|b_dunst|flaechenrisse|b_aether)$/.test(o.name) || (o.parent && o.parent.name === 'b_zeichen' && Math.hypot(o.position.x - ZEICHEN_B.tassen[0], o.position.z - ZEICHEN_B.tassen[1]) < 0.1) || (o.parent && o.parent.name === 'b_zeichen' && Math.hypot(o.position.x - ZEICHEN_B.wolke[0], o.position.z - ZEICHEN_B.wolke[1]) < 0.1)) spaeter.push(o); });   // the rift's traces: not there yet
    const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), an = (o, da) => { o.visible = da; }, zeit = (t) => (t < M.still ? t : t < M.bruch ? M.still : M.still + (t - M.bruch));

    // Jonas on the bench: hips on the seat, both boots on the ground; trinkt 0..1 lifts the cup
    const sitzt = (t, { trinkt = 0, schaut = 0, hoch = 0, tasseDa = true }) => {
      J.neu(); setze(J.o, BANK[0], BANK[1] - 0.12, PI, -0.13); const atem = Math.sin(t * 1.7) * 0.008;
      J.dreh('rumpf', 0.06 - hoch * 0.16 + atem, 0, 0).dreh('kopf', -0.04 - trinkt * 0.16 - hoch * 0.42 + (1 - trinkt) * 0.05, schaut * 0.5, schaut * 0.05);
      J.bein('l', [0.17, 0.35, 0.46], 1, [0.3, 1.6, 3]).bein('r', [-0.2, 0.35, 0.36], 1, [-0.34, 1.6, 3]);
      J.arm('r', [-0.1 + trinkt * 0.07, 0.17 + trinkt * 0.36, 0.36 - trinkt * 0.05], 1, [-0.9, -0.2, 0]).arm('l', [0.24, -0.02, 0.38], 1, [0.8, 0, -0.2]);
      if (tasseDa) { J.o.updateMatrixWorld(true); J.hand('r', _v); T.position.copy(_v).add({ x: 0.02, y: 0.0, z: -0.07 }); T.rotation.set(trinkt * 0.75, PI / 2 + 0.4, 0); }
    };
    const steht = (x, z, gier, arm) => { J.neu(); setze(J.o, x, z, gier); J.arm('l', [0.34, -0.2 + arm * 0.1, 0.12], 1).arm('r', [-0.36, -0.2, 0.1], 1); };
    const lauf = (o, t, k) => o.userData.gehe && o.userData.gehe(Math.sin(t * k) * 0.62);
    const zeigeNur = (L) => { for (const o of [J.o, B, P.o, T, T2, K.o, mia, blatt, ...kinder, wirtin, gast, lehrer, ...tueren, leiter, licht, ...wagenL, ...Z.L, ...kaffee, LA.im, ST.im]) o.visible = L.includes(o); FU.stelle(() => [0, 0, 0, 1, 0]); DU.stelle(() => [0, 0, 0, 1, 0]); };
    const s0 = (() => { const q = {}; let s = 40; while (s < 400 && aufLinie(s, q).z > 66) s += 1; return s; })();

    return {
      anfang() { c.himmel.setzePhase('prolog', 0); c.regie.riss = 0; c.regie.truemmer = false; c.regie.adern = 0; c.regie.stadtton = true; for (const o of spaeter) c.M.setze(o, 'visible', false); c.riss.netz.visible = false; },
      beben: (t) => puls(t, M.bruch, 74, 0.1, 3) * 0.9 + puls(t, M.schweben, 80, 0.2, 2) * 0.7 + puls(t, 80.5, 84.6, 0.2, 2) * 0.9 + puls(t, M.logo, M.logo + 0.9, 0.02, 0.8) * 0.8,
      kamera(t, K3, E) {
        if (t >= 15.6 && t < 25) { K.o.updateMatrixWorld(true); const u = zwischen(15.6, 20, t), w = zwischen(20, 25, t), nah = t >= 20, p = nah ? [-0.62 + w * 0.15, 1.35, -4.35 - w * 0.1] : [-0.62 + u * 0.3, 1.95 + u * 0.03, 1.98 - u * 0.1], b = nah ? [0.9, 0.86, -5.0] : [0.16, 1.86, 0.3]; K3.position.set(...p).applyMatrix4(K.o.matrixWorld); _v.set(...b).applyMatrix4(K.o.matrixWorld); K3.up.set(0, 1, 0); K3.lookAt(_v); K3.position.y += Math.sin(t * 11) * 0.006; }
      },
      schritt(t, dt) {
        const w = c.bild.wirkung, wt = zeit(t); w.zeichnung = t < M.bruch ? 1 : t < M.stille ? 0 : t < M.logo ? 1 : klemm(1 - (t - M.logo) / 2.5) * 0.7; w.weich = 0;
        c.regie.riss = t < M.bruch ? 0 : weich(zwischen(M.bruch, 74, t)); c.regie.truemmer = false; c.regie.adern = weich(zwischen(M.bruch + 1, 80, t)) * 0.9; w.tempo = puls(t, 80.5, 84.9, 1.5, 0.3) * 0.5;
        if (t < 11) { zeigeNur(Z.L); Z.stelle(s0 + (t - 11) * 13 + 30); c.regie.boden = null; }
        else if (t < 15.6) { zeigeNur([...Z.L]); Z.stelle(s0 - 46 + (t - 11) * 15); }
        else if (t < 25) {
          zeigeNur([K.o, B, mia, blatt]); K.stelle(s0 + 6 + (t - 15.6) * 9); const m = K.o; m.updateMatrixWorld(true);
          const hin = (o, x, y, z, a) => { o.position.set(x, y, z).applyMatrix4(m.matrixWorld); o.rotation.set(0, m.rotation.y + a, 0); };
          hin(B, 0.1, -0.02 + Math.sin(t * 11) * 0.004, 0.32, 0); const q = B.teil; q.kopf.rotation.set(0.02 + Math.sin(t * 0.9) * 0.03, -0.1 + puls(t, 17.4, 19.4, 0.5, 0.5) * -0.65, 0); for (const n of ['arm_l', 'arm_r', 'rad_1', 'rad_2', 'rad_3']) if (q[n]) q[n].visible = false;   // the machine arms come later: today he is only a driver
         
          hin(mia, 1.08, -0.02, -5.0, -PI / 2 + 0.35); { const q = mia.children[0].teil; if (q) { q.bein_l.rotation.x = q.bein_r.rotation.x = 1.45 + Math.sin(t * 3) * 0.05; q.arm_l.rotation.x = 0.85; q.arm_r.rotation.x = 0.95 + Math.sin(t * 13) * 0.05; q.arm_r.rotation.z = Math.sin(t * 9) * 0.06; q.rumpf.rotation.x = -0.12; } } hin(blatt, 0.62, 0.68, -5.0, 0); blatt.rotation.set(-1.15, m.rotation.y - PI / 2 + PI, 0, 'YXZ');
        } else if (t < 29) { zeigeNur([J.o, T, LA.im, kinder[2], lehrer]); sitzt(t, { trinkt: puls(t, 27, 29.4, 0.7, 0.6), schaut: 0.35 }); LA.stelle((i) => flug(i, wt, [42, 2.4, 40], [12, 4.4, 8], 0.35)); setze(kinder[2], 39.8 + (t - 25) * 0.8, 39.4, PI / 2); lauf(kinder[2], t, 8); setze(lehrer, 38.6 + (t - 25) * 0.8, 38.8, PI / 2); lauf(lehrer, t, 6); }
        else if (t < 32.7) { const k = weich(zwischen(29.3, 31.2, t)); zeigeNur([wirtin, gast, ...tueren, LA.im]); tueren.forEach((m, s) => { m.rotation.y = CAFE_W + (s ? 1 : -1) * k * -1.85; }); const v = 0.55 * k - 0.35; setze(wirtin, CAFE[0] + Math.sin(CAFE_W) * v, CAFE[1] + Math.cos(CAFE_W) * v, CAFE_W + 0.25 * k); lauf(wirtin, t, k < 1 ? 7 : 0); if (wirtin.children[0].teil) wirtin.children[0].teil.arm_r.rotation.x = -2.6 * weich(zwischen(31, 31.5, t)) + Math.sin(t * 11) * 0.2 * zwischen(31.2, 31.6, t); setze(gast, -7.0, 20.4 + (t - 29) * 0.5, -0.3); lauf(gast, t, 6); LA.stelle((i) => flug(i, wt, [-7, 2.2, 24], [6, 4, 8], 0.35)); }
        else if (t < 36.4) { zeigeNur([...kinder, lehrer, LA.im]); kinder.forEach((o, i) => { const x = -6.8 + (t - 32.7) * (2.5 + i * 0.16) - i * 0.95; setze(o, x, 55.5 + (i % 2) * 1.05 + Math.sin(i * 4) * 0.2, PI / 2 + Math.sin(t * 3 + i) * 0.16); o.position.y += Math.abs(Math.sin(t * 5.5 + i)) * 0.09; lauf(o, t + i * 0.3, 11); }); setze(lehrer, -8.0 + (t - 32.7) * 1.7, 56.8, PI / 2); lauf(lehrer, t, 7); LA.stelle((i) => flug(i, wt, [0, 1.6, 56], [12, 3.2, 8], 0.5)); }
        else if (t < 40 || (t >= 59 && t < 61.8)) {
          const kaputt = t >= 59, F0 = kaputt ? 0 : klemm((t - 38.6) * 3), flack = kaputt ? (Math.sin(t * 47) * Math.sin(t * 31 + 1) > 0.1 ? 1.5 : 0.12) : t < 38.6 ? (Math.sin(t * 40) > 0.75 ? 0.5 : 0) : 0.9;
          zeigeNur([P.o, leiter, licht, LA.im]); setze(P.o, LAMPE[0] - 0.42, LAMPE[1] + 0.62, 1.85, BORD + 2.36); const a = P.teil, hand = Math.sin(t * 13) * 0.12 * (1 - F0) * (kaputt ? 0 : 1);
          if (a.arm_r) a.arm_r.rotation.set(-0.62 - hand + F0 * 0.3, 0, 0); if (a.arm_l) a.arm_l.rotation.set(kaputt ? -0.3 : -0.5 + hand * 0.6, 0, F0 * 0.5); a.kopf.rotation.set(-0.32 - (kaputt ? 0.1 : 0), kaputt ? 0.35 : Math.sin(t * 2) * 0.12, kaputt ? 0.18 : 0); P.o.position.y += F0 * Math.abs(Math.sin((t - 38.6) * 9)) * 0.05;
          P.d.zeige(kaputt ? 'verwirrt' : F0 > 0 ? 'freude' : 'fokus', t, dt, 0.4); licht.material.opacity = klemm(flack); licht.scale.setScalar(1.5 + flack * 1.1); LA.stelle((i) => flug(i, wt, [-6.5, 3.4, 47], [4, 3.6, 4], 0.35));
          if (!kaputt && t < 38.6) FU.stelle((i) => { const u = (t * 2.3 + i * 0.37) % 1; return [LAMPE[0] + 0.24 + Math.sin(i * 7) * u * 0.6, 3.95 + u * 0.5 - u * u * 1.7, LAMPE[1] + 0.16 + Math.cos(i * 5) * u * 0.6, 0.09 * (1 - u), (1 - u) * (Math.sin(t * 9) > -0.2 ? 1 : 0)]; });
        } else if (t < 55) {
          const tr = puls(t, 47.2, 50.4, 0.9, 0.9), zu = Math.max(puls(t, 47.9, 49.8, 0.4, 0.5), puls(t, 45.9, 46.06, 0.06, 0.08), puls(t, 51.9, 52.06, 0.06, 0.08), puls(t, 53.5, 53.64, 0.06, 0.08));
          zeigeNur([J.o, T, LA.im]); sitzt(t, { trinkt: tr, schaut: Math.sin((t - 40) * 0.5) * 0.35 * (1 - tr) }); J.gesicht.zeige({ laecheln: 0.35 + 0.65 * weich(zwischen(50.2, 51.4, t)), lid: zu, brauen: 0.15 + 0.3 * tr, x: 0.5 * Math.sin((t - 40) * 0.6), y: tr * -0.3 }); LA.stelle((i) => flug(i, wt, [44, 1.7, 42], [6, 2.8, 4], 0.35));
        } else if (t < 59) { zeigeNur([J.o, T, LA.im]); sitzt(M.still, { schaut: -0.25 * weich(zwischen(57, 58.2, t)) }); J.gesicht.zeige({ brauen: 0.6 * weich(zwischen(56.6, 57.4, t)), x: -0.8 * weich(zwischen(56.6, 57, t)) }); LA.stelle((i) => flug(i, wt, [43, 1.6, 41.8], [4.4, 2.6, 3], 0.35, true)); }
        else if (t < 65.2) {
          // the cup slides off the bench and stops a hand's breadth above the stones
          zeigeNur([J.o, T, LA.im, ...kaffee]); sitzt(M.still, { tasseDa: false, schaut: -0.3 }); const u = zwischen(61.9, 62.35, t), h = weich(zwischen(62.35, 62.55, t)), y0 = 0.64, y1 = BORD + 0.09, fall = u * u; T.position.set(44.17, y0 + (y1 - y0) * fall + h * 0.008 * Math.sin(t * 2), 43.42 - u * 0.02); T.rotation.set(-0.5 * u, 0.5, 0.75 * u);
          kaffee.forEach((m, i) => { const k = u * (0.5 + 0.5 * Math.sin(i * 3 + 1)), e = Math.sin(t * 6 + i) * 0.1; m.position.set(44.17 + Math.sin(i * 2.4) * 0.05 * u, T.position.y + 0.07 + k * 0.075 + i * 0.012 * u, 43.36 - u * 0.05 - i * 0.013 * u); const s = (i < 2 ? 0.017 : 0.009 - i * 0.0006) * u; m.scale.set(s * (1 + e), s * (1.5 - e), s); }); LA.stelle((i) => flug(i, wt, [44.9, 0.8, 44.6], [3, 1.5, 1.2], 0.35, true));
        } else if (t < M.bruch) {
          const k = weich(zwischen(65.8, 67.4, t)); zeigeNur([J.o, LA.im]); sitzt(M.still, { hoch: k, tasseDa: false }); J.gesicht.zeige({ brauen: k, x: 0.1, y: 0.3 + 0.7 * k, mund: 0.45 * weich(zwischen(66.8, 67.6, t)) }); LA.stelle((i) => flug(i, wt, [44, 1.6, 42.4], [3.4, 2, 2], 0.35, true));
        } else if (t < 75.6) {
          zeigeNur([J.o, LA.im, ST.im]); steht(45.5, 39.8 - weich(zwischen(69.5, 72, t)) * 0.5, PI + 0.05, zwischen(70, 72, t)); J.dreh('kopf', -0.45, 0, 0).dreh('rumpf', -0.1, 0, 0); LA.stelle((i) => flug(i, wt, [45, 2.4, 36], [16, 5, 10], 0.35, false, weich(zwischen(69, 74, t)) * 5)); ST.stelle((i) => hebt(i, t - 70.5, [44, 0, 24], [24, 26]));
        } else if (t < M.logo) {
          const t1 = Math.min(t, M.stille), s = zwischen(M.schweben, 90, t1); zeigeNur([...wagenL, ...Z.L, LA.im, ST.im, kinder[0], lehrer, gast]); wagenL.forEach((m, i) => { const [x, z, a] = AO[i], k = Math.max(0, t1 - 75.8 - i * 0.35), h = 0.32 * k * k * (0.8 + i * 0.07); m.position.set(x + Math.sin(i * 3) * 0.12 * k, boden(x, z) + Math.min(h, 2 + h * 0.3), z); m.rotation.set(Math.sin(i * 2 + 1) * 0.055 * k, a + 0.04 * k, Math.cos(i * 5) * 0.05 * k); });
          // the train: its first car is pulled off the rails and up towards the rift
          Z.stelle(s0 + 61); const e = Math.max(0, t1 - 80.2); Z.L.forEach((m, i) => { const k = Math.max(0, e - i * 0.75), h = k * k; m.position.y += h * 0.5; m.position.z -= h * 0.2; m.position.x -= h * 0.16; m.rotation.x -= 0.11 * k; m.rotation.z += 0.05 * k * (i % 2 ? -1 : 1); });
          [kinder[0], lehrer, gast].forEach((o, i) => { const k = Math.max(0, t1 - 76.4 - i * 0.3); setze(o, [-1.6, -4.6, 1.2][i], [37, 35, 31][i], [0.6, 2.4, 4][i]); o.position.y += 0.16 * k * k; o.rotation.x = 0.1 * k; o.rotation.z = (i - 1) * 0.12 * k; lauf(o, t1, 7); }); LA.stelle((i) => flug(i, M.still + t1 - M.bruch, [2, 4, 32], [18, 9, 26], 0.35, false, 2 + s * 8)); ST.stelle((i) => hebt(i, t1 - 74.6, [3, 0, 20], [16, 34]));
        } else {
          const k = weich(zwischen(M.logo, M.logo + 0.7, t)); zeigeNur([J.o, B, P.o, LA.im, ST.im]); steht(0.15, 48.6, 0.05, 0.4); J.waffe(true); J.dreh('kopf', -0.06, 0, 0).dreh('rumpf', 0.02, -0.12, 0); J.gesicht.zeige({ zorn: 0.7, brauen: -0.2 });
          setze(B, -1.75, 48.1 - (1 - k) * 0.6, 0.22); const q = B.teil; q.arm_l.visible = q.arm_r.visible = true; q.kopf.rotation.set(0, 0.1, 0); q.arm_l.rotation.set(0.05, 0, 0.24); q.arm_r.rotation.set(0.05, 0, -0.24); if (q.unterarm_l) q.unterarm_l.rotation.x = q.unterarm_r.rotation.x = -0.75; for (const n of ['rad_1', 'rad_2', 'rad_3']) if (q[n]) { q[n].visible = true; q[n].rotation.z = t * 5; }
          setze(P.o, 1.75, 49.3, -0.22); P.teil.kopf.rotation.set(-0.12, 0, 0); if (P.teil.arm_r) P.teil.arm_r.rotation.set(-0.2, 0, 0); if (P.teil.arm_l) P.teil.arm_l.rotation.set(-0.2, 0, 0); P.d.zeige('fokus', t, dt, 0); LA.stelle((i) => flug(i, t * 0.4, [0, 2.4, 47], [12, 5, 8], 0.2, false, 2)); ST.stelle((i) => hebt(i, 6 + (t - M.logo) * 0.5, [2, 0, 24], [18, 24]));
        }
        c.riss.netz.visible = c.regie.riss > 0; for (const o of spaeter) o.visible = t > M.schweben; schattenVon(t);
      },
      male(t, comic) {
        const x = comic.x, W = comic.c.width, H = comic.c.height;
        if (t < 2.7) { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#05060c'; x.fillRect(0, 0, W, H); }
        if (t > M.stille && t < M.logo + 0.35) { const k = t < M.logo ? 0 : 1 - (t - M.logo) / 0.35; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = `rgba(255,248,226,${k})`; x.fillRect(0, 0, W, H); }
        if (t >= M.logo) {   // the name, struck onto the picture like a stamp
          const k = zwischen(M.logo, M.logo + 0.22, t), z = 1 + (1 - weich(k)) * 1.6, b = Math.min(W * 0.62, H * 1.15) * z * (1 + (t - M.logo) * 0.006), h = b * LOGO_MASS[1] / LOGO_MASS[0], a = klemm(k * 2); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = a; x.drawImage(logo, W / 2 - b / 2, H * 0.27 - h / 2, b, h);
          x.globalAlpha = weich(zwischen(M.logo + 1, M.logo + 1.8, t)); x.fillStyle = '#fffaf0'; x.strokeStyle = 'rgba(23,17,48,0.85)'; x.lineJoin = 'round'; x.lineWidth = H * 0.008; x.textAlign = 'center'; x.font = `italic 700 ${H * 0.034}px "Barlow Condensed", sans-serif`; x.strokeText('THE CITY THAT BROKE', W / 2, H * 0.27 + h * 0.76); x.fillText('THE CITY THAT BROKE', W / 2, H * 0.27 + h * 0.76); x.globalAlpha = 1;
        }
        c.regie.schwarz(weich(zwischen(90.2, 90.95, t)));
      },
    };
    // one leaf at time t in a box round m; still: it hangs, and only the eye moves; auf: it is drawn up
    function flug(i, t, m, b, tempo, still = false, auf = 0) {
      const [a, e, d, f, h] = la[i], u = (a + t * tempo * (0.12 + e * 0.1)) % 1, wd = t * (1 + f * 2) + d * 30; return [m[0] + (0.5 - u) * b[0] + Math.sin(wd * 0.7) * 0.1, Math.max(0.2, m[1] + (0.5 - (e + t * tempo * 0.09) % 1) * b[1] + Math.sin(wd) * 0.06) + auf * (0.4 + f), m[2] + (d - 0.5) * b[2], wd, wd * 0.6, h * 6, 0.075 + h * 0.055];
    }
    // one stone on its way up from the street
    function hebt(i, k, m, b) { const [a, e, d, f, h] = st[i], u = Math.max(0, k - e * 2.2), g1 = 0.1 + h * h * 0.75; return [m[0] + (a - 0.5) * b[0], m[1] + 0.15 * u * u * (0.5 + f) + (u > 0 ? 0 : -2), m[2] + (d - 0.5) * b[1], u * (f - 0.5), u * 0.4, u * (h - 0.5), g1]; }
    function schattenVon() { c.regie.boden = (Bo) => { for (const [o, R] of [[J.o, 0.5], [B, 0.8], [P.o, 0.45], ...kinder.map((q) => [q, 0.32]), [wirtin, 0.4], [gast, 0.4], [lehrer, 0.4], ...wagenL.map((q) => [q, 1.9])]) if (o.visible && !K.o.visible) { const h = boden(o.position.x, o.position.z); Bo.setze(o.position.x, h, o.position.z, R, Math.max(0, o.position.y - h - (o === P.o && o.position.y > 2 ? 9 : 0))); } if (T.visible && T.position.y < 0.6) Bo.setze(T.position.x, BORD, T.position.z, 0.1, 0); }; }
  },
};
