// Sprayed hints at the heroes still to come (Button, Wick, GL!TCH): a sign and a few words, no faces, no names.
// Pictures on the shared sheet (brooklynbilder.js); this module owns x 0..1151, y 3072..3583.
import { lcg } from './brooklynform.js';
import { kreis } from './brooklynbilder.js';

const DUNKEL = '#33164f', HELL = '#fff1d6';
// letters as hand strokes on a 4 x 6 grid, one digit pair per point, strokes split by spaces
const ABC = { A: '062046 1333', B: '0600 003041423303 0333 34454606', C: '41301001051636 3645', E: '400006 46 0333 0646', G: '41301001051636454323', I: '2026 1030 1636', L: '000646', M: '0600234046', N: '06004640', O: '103041453616050110', R: '06003041423303 2346', S: '413010010213334445361605', T: '0040 2026', U: '000516364540', V: '002640', Y: '002340 2326' };

function schrift(x, wort, mx, my, hoch, farbe, r) {
  const e = hoch / 6, schritt = e * 5.9, x0 = mx - (wort.length * schritt - e * 1.9) / 2, striche = [];
  [...wort].forEach((c, i) => { const dy = (r() - 0.5) * e; for (const s of (ABC[c] || '').split(' ')) if (s) striche.push(s.match(/../g).map(([a, b]) => [x0 + i * schritt + a * e + (6 - b) * e * 0.22 + (r() - 0.5) * e * 0.5, my - hoch / 2 + b * e + dy - i * e * 0.1])); });
  for (const [f, w] of [[DUNKEL, e * 2.4], [farbe, e * 1.15]]) for (const p of striche) for (let i = 1; i < p.length; i++) { x.strokeStyle = f; x.lineWidth = w * (0.8 + (i % 3) * 0.2); x.beginPath(); x.moveTo(...p[i - 1]); x.lineTo(...p[i]); x.stroke(); }
}
// spray mist around, light ground, violet rim of changing width, then the colour
function nebel(x, mx, my, rx, ry, farbe, r) { for (let i = 0; i < 700; i++) { const a = r() * 6.2832, d = 0.7 + r() * r() * 0.55; x.globalAlpha = 0.25 + r() * 0.4; kreis(x, mx + Math.cos(a) * rx * d, my + Math.sin(a) * ry * d, 1 + r() * 3, farbe); } x.globalAlpha = 1; }
function stueck(x, pfad, farbe, r) {
  for (const [f, w] of [[HELL, 46], [DUNKEL, 24]]) { x.strokeStyle = f; x.lineWidth = w; x.beginPath(); pfad(x); x.stroke(); }
  x.fillStyle = farbe; x.beginPath(); pfad(x); x.fill();
  x.save(); x.translate(3 + r() * 3, 5); x.strokeStyle = DUNKEL; x.lineWidth = 6; x.beginPath(); pfad(x); x.stroke(); x.restore();
}
function tropfen(x, farbe, liste) { for (const [u, v, l] of liste) { x.fillStyle = farbe; x.fillRect(u - 4, v, 8, l); kreis(x, u, v + l, 7, farbe); } }
const kurve = (x, a, b, c, d, e, f) => x.bezierCurveTo(a, b, c, d, e, f);

const bild = (i, fn) => [i * 384, 3072, 384, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.save(); x.lineCap = x.lineJoin = 'round'; fn(x, lcg(71 + i)); x.restore(); }];
export const BILDER_TEASER = {
  // a bear's paw with a sewn button on the pad
  t_button: bild(0, (x, r) => { nebel(x, 192, 200, 165, 175, '#ff9a2e', r);
    for (const [u, v, a, b] of [[60, 150, 36, 46], [139, 80, 38, 50], [245, 80, 38, 50], [324, 150, 36, 46]]) stueck(x, (c) => c.ellipse(u, v, a, b, (u - 192) / 300, 0, 7), '#ff9a2e', r);
    stueck(x, (c) => c.ellipse(192, 270, 130, 104, 0, 0, 7), '#ff9a2e', r);
    stueck(x, (c) => c.arc(192, 272, 62, 0, 7), '#ffd27a', r);
    x.strokeStyle = DUNKEL; x.lineWidth = 17; x.beginPath(); x.moveTo(166, 246); x.lineTo(218, 298); x.moveTo(218, 248); x.lineTo(166, 296); x.stroke();
    tropfen(x, '#ff9a2e', [[118, 362, 26], [250, 368, 44]]); schrift(x, 'STAY', 192, 402, 52, HELL, r); schrift(x, 'CLOSE', 192, 462, 50, '#ffd27a', r); }),
  // a candle that keeps burning
  t_wick: bild(1, (x, r) => { nebel(x, 192, 190, 140, 185, '#ffc22e', r);
    stueck(x, (c) => { c.moveTo(130, 385); c.lineTo(134, 200); kurve(c, 150, 178, 172, 190, 176, 220); kurve(c, 190, 188, 220, 186, 254, 204); c.lineTo(250, 385); c.closePath(); }, '#ff6a3a', r);
    stueck(x, (c) => { c.moveTo(200, 26); kurve(c, 290, 110, 262, 180, 192, 180); kurve(c, 116, 180, 114, 106, 200, 26); }, '#ffc22e', r);
    x.fillStyle = HELL; x.beginPath(); x.moveTo(194, 90); kurve(x, 232, 130, 222, 160, 192, 160); kurve(x, 162, 160, 160, 128, 194, 90); x.fill();
    tropfen(x, '#ffc22e', [[156, 386, 22]]); tropfen(x, '#ff6a3a', [[232, 386, 34]]); schrift(x, 'STILL', 192, 416, 44, HELL, r); schrift(x, 'BURNING', 192, 472, 42, '#ffc22e', r); }),
  // a little pixel figure of its own, torn in the middle
  t_glitch: bild(2, (x, r) => { nebel(x, 192, 195, 170, 165, '#35e0d8', r);
    const raster = ['......XX', '.....X..', '.XXXXX..', 'XXXXXXX.', 'XX..XXXX', 'XX..XXX.', '.XXXXXX.', '.X....XX'];
    const bloecke = (rand, f, dx) => { x.fillStyle = f; raster.forEach((z, j) => [...z].forEach((c, i) => { if (c === 'X') x.fillRect(38 + i * 37 + dx + (j === 3 || j === 4 ? 22 : 0) - rand, 40 + j * 39 - rand, 37 + 2 * rand, 39 + 2 * rand); })); };
    bloecke(20, HELL, 0); bloecke(11, DUNKEL, 0); bloecke(0, '#ff3d8f', -9); bloecke(0, '#35e0d8', 4);
    tropfen(x, '#35e0d8', [[90, 348, 30], [300, 348, 18]]); schrift(x, 'NOT GAME', 192, 402, 40, HELL, r); schrift(x, 'OVER', 192, 466, 46, '#35e0d8', r); }),
};
