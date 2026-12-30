// Sprayed hints at the heroes still to come (Button, Wick, GL!TCH): a sign and a few words, no faces, no names.
// Pictures on the shared sheet (brooklynbilder.js); this module owns x 1608..2047, y 2560..2815.
import { spruehen, text, kreis, eck, HAND } from './brooklynbilder.js';

const bild = (i, fn) => [1608 + i * 147, 2560, 144, 256, (x, w, h) => { x.clearRect(0, 0, w, h); fn(x, w, h); }];
export const BILDER_TEASER = {
  // a bear's paw with a sewn button on the pad
  t_button: bild(0, (x) => { spruehen(x, () => { x.lineWidth = 11; x.beginPath(); x.ellipse(72, 118, 52, 46, 0, 0, 7); x.stroke(); for (const [u, v, r] of [[24, 66, 17], [55, 38, 18], [91, 38, 18], [122, 66, 17]]) kreis(x, u, v, r, '#e8a13a'); x.lineWidth = 7; x.beginPath(); x.arc(72, 120, 24, 0, 7); x.stroke(); x.beginPath(); x.moveTo(62, 110); x.lineTo(82, 130); x.moveTo(82, 110); x.lineTo(62, 130); x.stroke(); }, '#e8a13a'); text(x, 'STAY CLOSE', 72, 212, 36, '#6a3a1a', { art: HAND, max: 138 }); }),
  // a candle that keeps burning
  t_wick: bild(1, (x) => { spruehen(x, () => { x.lineWidth = 11; x.beginPath(); x.moveTo(46, 178); x.lineTo(46, 100); x.quadraticCurveTo(58, 92, 64, 108); x.quadraticCurveTo(72, 96, 98, 102); x.lineTo(98, 178); x.lineTo(30, 178); x.lineTo(116, 178); x.stroke(); }, '#f4f0e6'); spruehen(x, () => { x.beginPath(); x.moveTo(72, 14); x.bezierCurveTo(108, 52, 100, 84, 72, 84); x.bezierCurveTo(44, 84, 40, 52, 72, 14); x.fill(); }, '#ff9a2e'); kreis(x, 72, 64, 12, '#ffe27a'); text(x, 'STILL BURNING', 72, 212, 40, '#fff3dc', { art: HAND, max: 138 }); }),
  // a little pixel figure of its own, torn in the middle
  t_glitch: bild(2, (x) => { const raster = ['......XX', '.....X..', '.XXXXX..', 'XXXXXXX.', 'XX..XXXX', 'XX..XXX.', '.XXXXXX.', '.X....XX']; for (const [dx, f] of [[-5, '#ff3d8f'], [5, '#35e0d8'], [0, '#f4f0e6']]) raster.forEach((z, j) => [...z].forEach((c, i) => { if (c === 'X') { const v = j === 3 || j === 4 ? 9 : 0; eck(x, [[20 + i * 13 + dx + v, 40 + j * 15], [32 + i * 13 + dx + v, 40 + j * 15], [32 + i * 13 + dx + v, 53 + j * 15], [20 + i * 13 + dx + v, 53 + j * 15]], f); } })); text(x, 'NOT GAME OVER', 72, 212, 34, '#35e0d8', { dick: 900, max: 140 }); }),
};
