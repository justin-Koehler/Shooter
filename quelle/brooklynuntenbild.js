// The picture sheet of the way below (512 px): mosaic, boards, notes. The shared sheet of the street is full of other things;
// this one is only used while the rooms are drawn.
import * as THREE from 'three';
import { BILDER, text, kreis, spruehen, mensch, HAND } from './brooklynbilder.js';

// [x, y, w, h] on the sheet
export const TAFEL = {
  mosaik: [0, 0, 512, 104], sicher: [0, 106, 256, 84], fund: [258, 106, 252, 60], karten: [258, 168, 124, 24], pfeil: [384, 168, 126, 24], linien: [0, 194, 190, 126],
  ausgang: [192, 194, 200, 34], dunkel: [192, 230, 200, 40], regeln: [394, 194, 116, 126], kinder: [192, 272, 200, 48],
  v0: [0, 322, 62, 93], v1: [64, 322, 62, 93], v2: [128, 322, 62, 93], v3: [192, 322, 62, 93], z0: [256, 322, 62, 62], z1: [320, 322, 62, 62], z2: [384, 322, 62, 62], z3: [448, 322, 62, 62],
  neun: [256, 386, 124, 124], foto0: [0, 418, 60, 72], foto1: [62, 418, 60, 72], foto2: [124, 418, 60, 72], foto3: [186, 418, 60, 72], zahlen: [384, 386, 126, 60], anker: [384, 450, 126, 60],
};
const zettel = (x, w, h, f, L, tinte = '#3a2a4e') => { x.fillStyle = f; x.fillRect(0, 0, w, h); x.fillStyle = '#c4322c'; x.fillRect(w / 2 - 3, 2, 6, 6); L.forEach((t, i) => text(x, t, w / 2, h * (i + 1) / (L.length + 0.7), 17, tinte, { art: HAND, max: w - 8 })); };
const gesicht = (x, w, h, haut, haar, hemd) => { x.fillStyle = '#fbf4e4'; x.fillRect(0, 0, w, h); x.save(); x.beginPath(); x.rect(5, 5, w - 10, h - 20); x.clip(); x.fillStyle = '#7fb6c4'; x.fillRect(0, 0, w, h); x.translate(w / 2, h / 2 - 4); x.scale(0.36, 0.36); mensch(x, 0, 0, haut, haar, hemd); x.restore(); };
const schild = (x, w, h, g, v, t) => { x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = v; x.lineWidth = 2; x.strokeRect(3, 3, w - 6, h - 6); text(x, t, w / 2, h * 0.54, h * 0.78, v, { max: w - 16 }); };
const vomBogen = (n) => (x, w, h) => { const [, , W, H, malen] = BILDER[n]; x.scale(w / W, h / H); malen(x, W, H); };
const MALEN = {
  mosaik(x, w, h) {   // drawn small, then every dot becomes a stone with a joint
    const n = 4, c = document.createElement('canvas'); c.width = w / n; c.height = h / n; const y = c.getContext('2d'), W = c.width, H = c.height; y.fillStyle = '#efdfbe'; y.fillRect(0, 0, W, H); y.fillStyle = '#176a70'; y.fillRect(0, 0, W, 3); y.fillRect(0, H - 3, W, 3); y.fillStyle = '#d98a2c'; for (let i = 0; i < W; i += 4) { y.fillRect(i, 1, 2, 1); y.fillRect(i, H - 2, 2, 1); }
    text(y, 'STATION', 45, H / 2 + 0.5, 21, '#1b3f5c', { dick: 900, max: 82 }); kreis(y, 108, H / 2, 9.6, '#d98a2c'); kreis(y, 108, H / 2, 8, '#176a70'); text(y, '9', 108, H / 2 + 0.6, 16, '#fff4dc', { dick: 900 });
    const d = y.getImageData(0, 0, W, H).data; x.fillStyle = '#7a6a72'; x.fillRect(0, 0, w, h); let s = 7; const z = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const o = (j * W + i) * 4, k = 0.86 + z() * 0.24, weg = z() > 0.985 || Math.hypot(i - 76, (j - 22) * 1.6) < 6 + z() * 3 || Math.hypot(i - 4, j - 3) < 5 + z() * 3; x.fillStyle = weg ? '#8a7480' : `rgb(${d[o] * k},${d[o + 1] * k},${d[o + 2] * k})`; x.fillRect(i * n, j * n, n - 0.7, n - 0.7); }
  },
  sicher(x, w, h) { x.fillStyle = '#c79a62'; x.fillRect(0, 0, w, h); x.fillStyle = '#b5854f'; for (let i = 0; i < w; i += 9) x.fillRect(i, 0, 2, h); spruehen(x, () => text(x, 'SAFE BELOW', w / 2, h * 0.5, 62, '#fff6dc', { art: HAND, max: w - 22 }), 'rgba(255,246,220,.8)'); },
  fund(x, w, h) { schild(x, w, h, '#16505c', '#ffd98a', 'LOST & FOUND'); }, karten(x, w, h) { schild(x, w, h, '#16505c', '#fff0d0', 'TICKETS'); }, pfeil(x, w, h) { schild(x, w, h, '#283d54', '#ffd98a', 'TRAINS  →'); },
  ausgang(x, w, h) { schild(x, w, h, '#283d54', '#ffcd48', 'EXIT · COURTYARD →'); }, linien: vomBogen('linien'),
  dunkel(x, w, h) { x.clearRect(0, 0, w, h); spruehen(x, () => text(x, 'WE WAIT FOR YOU', w / 2, h / 2, 30, '#e0522f', { art: HAND, max: w - 12 }), 'rgba(224,82,47,.5)'); },
  regeln(x, w, h) { x.fillStyle = '#f3ecd9'; x.fillRect(0, 0, w, h); text(x, 'CAMP RULES', w / 2, 15, 22, '#a82a22', { max: w - 10 }); ['1 SHARE WATER', '2 LIGHTS OUT AT 10', '3 NOBODY GOES ALONE', '4 NO TRAIN JOKES', '5 KNOCK 3 TIMES'].forEach((t, i) => text(x, t, 8, 38 + i * 19, 15, '#2c2350', { an: 'left', art: HAND, max: w - 14 })); },
  kinder(x, w, h) { x.fillStyle = '#e8f0ee'; x.fillRect(0, 0, w, h); ['#d9583f', '#1f8f92', '#f0a21c', '#7a4fc0'].forEach((c, i) => { kreis(x, 26 + i * 40, 16, 8, c); x.strokeStyle = c; x.lineWidth = 4; x.beginPath(); x.moveTo(26 + i * 40, 24); x.lineTo(26 + i * 40, 38); x.moveTo(14 + i * 40, 30); x.lineTo(38 + i * 40, 30); x.stroke(); }); kreis(x, 184, 12, 9, '#ffcd48'); },
  v0: vomBogen('mann'), v1: vomBogen('frau'), v2: vomBogen('pickles'), v3: vomBogen('festival'),
  z0(x, w, h) { zettel(x, w, h, '#ffe27a', ['MAYA,', 'WE ARE', 'BELOW']); }, z1(x, w, h) { zettel(x, w, h, '#ffb0c8', ['MOM?', 'TRACK 9', '♥']); }, z2(x, w, h) { zettel(x, w, h, '#a8e4dc', ['LEO IS', 'SAFE!', 'OCT 21']); }, z3(x, w, h) { zettel(x, w, h, '#f4ecd8', ['SEEN HIM?', 'RED CAP']); },
  neun: vomBogen('neun'), zahlen(x, w, h) { x.fillStyle = '#d8b070'; x.fillRect(0, 0, w, h); text(x, 'FOUND: 412', w / 2, 20, 24, '#2c2350', { max: w - 8 }); text(x, 'CLAIMED: 38', w / 2, 44, 24, '#a82a22', { max: w - 8 }); }, anker(x, w, h) { schild(x, w, h, '#e0a93a', '#2a2140', 'PUMP ROOM'); },
  foto0(x, w, h) { gesicht(x, w, h, '#8a5638', '#241a1c', '#d9583f'); }, foto1(x, w, h) { gesicht(x, w, h, '#d99a6c', '#5a2a22', '#3f7f92'); }, foto2(x, w, h) { gesicht(x, w, h, '#f0c8a0', '#d9a03a', '#7a4fc0'); }, foto3(x, w, h) { gesicht(x, w, h, '#b97a50', '#8d8d98', '#2f8f6a'); },
};
export function tafelBild() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  for (const [n, [a, b, w, h]] of Object.entries(TAFEL)) { x.save(); x.translate(a, b); x.beginPath(); x.rect(0, 0, w, h); x.clip(); MALEN[n](x, w, h); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
