// The signs of the open world, drawn by hand on a canvas: one shape per kind (never by colour alone), a small picture per person.
// Used on the city map, the minimap, the compass, the card of a mission and as a sprite over somebody's head.
import { SYMBOLE } from './offenplan.js';
const NAVY = '#111525', TINTE = '#191724', IVORY = '#f5e9d3';

const pfad = (x, P, zu = true) => { x.beginPath(); P.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); if (zu) x.closePath(); };
const FORM = {   // outlines in a box of −1..1, slightly uneven like cut by hand
  raute: [[0.02, -1], [0.98, 0.04], [-0.03, 1], [-1, -0.03]], sechs: [[-0.52, -0.9], [0.56, -0.86], [1, 0.02], [0.5, 0.9], [-0.55, 0.86], [-1, -0.04]],
  schild: [[-0.86, -0.82], [0.88, -0.88], [0.8, 0.3], [0.02, 1], [-0.82, 0.28]], haus: [[0, -1], [0.98, -0.1], [0.78, -0.08], [0.74, 0.88], [-0.76, 0.86], [-0.76, -0.1], [-0.98, -0.12]],
  riss: [[-0.2, -1], [0.62, -0.72], [0.34, -0.2], [0.98, 0.1], [0.2, 0.98], [0.02, 0.34], [-0.92, 0.62], [-0.5, -0.06], [-0.94, -0.42]],
};
const GRUND = { haupt: 'raute', neben: 'sechs', unbekannt: 'sechs', anomalie: 'riss', rettung: 'sechs', elite: 'schild', held: 'sechs', sport: 'kreis', fund: 'raute', sicher: 'haus' };
const form = (x, n) => { if (n === 'kreis') { x.beginPath(); x.ellipse(0, 0, 0.92, 0.96, 0.2, 0, 6.2832); } else pfad(x, FORM[n]); };

// what is drawn inside, in the dark colour of the ground
const INNEN = {
  haupt(x) { pfad(x, [[-0.6, -0.34], [-0.05, -0.22], [-0.05, 0.46], [-0.6, 0.32]]); x.fill(); pfad(x, [[0.6, -0.34], [0.05, -0.22], [0.05, 0.46], [0.6, 0.32]]); x.fill(); },
  neben(x) { pfad(x, [[-0.17, -0.58], [0.19, -0.6], [0.1, 0.16], [-0.09, 0.16]]); x.fill(); x.beginPath(); x.arc(0.01, 0.45, 0.15, 0, 7); x.fill(); },
  unbekannt(x) { x.lineWidth = 0.2; x.beginPath(); x.arc(0, -0.24, 0.29, 3.5, 7.4); x.quadraticCurveTo(0, 0.1, 0, 0.22); x.stroke(); x.beginPath(); x.arc(0, 0.52, 0.13, 0, 7); x.fill(); },
  anomalie(x) { pfad(x, [[0.16, -0.62], [-0.34, 0.08], [-0.02, 0.06], [-0.16, 0.6], [0.36, -0.12], [0.04, -0.1]]); x.fill(); },
  rettung(x) { pfad(x, [[-0.17, -0.55], [0.18, -0.56], [0.17, -0.17], [0.56, -0.18], [0.55, 0.18], [0.17, 0.17], [0.17, 0.56], [-0.18, 0.55], [-0.17, 0.17], [-0.56, 0.17], [-0.55, -0.18], [-0.17, -0.17]]); x.fill(); },
  elite(x) { x.beginPath(); x.ellipse(0, -0.18, 0.44, 0.4, 0, 0, 7); x.fill(); x.fillRect(-0.24, 0.1, 0.48, 0.32); x.fillStyle = SYMBOLE.elite.farbe; x.beginPath(); x.ellipse(-0.18, -0.14, 0.12, 0.14, 0.3, 0, 7); x.ellipse(0.18, -0.14, 0.12, 0.14, -0.3, 0, 7); x.fill(); x.fillRect(-0.1, 0.2, 0.05, 0.22); x.fillRect(0.05, 0.2, 0.05, 0.22); },
  held(x) { pfad(x, Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.26 : 0.62, a = i * 0.6283 - 1.5708; return [Math.cos(a) * r, Math.sin(a) * r]; })); x.fill(); },
  sport(x) { x.fillRect(-0.5, -0.52, 0.11, 1.1); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) x.fillRect(-0.36 + i * 0.23, -0.52 + j * 0.23, 0.23, 0.23); x.lineWidth = 0.07; x.strokeRect(-0.36, -0.52, 0.92, 0.69); },
  fund(x) { x.lineWidth = 0.16; pfad(x, [[0, -0.44], [0.42, 0], [0, 0.44], [-0.42, 0]]); x.stroke(); },
  sicher(x) { pfad(x, [[-0.16, 0.86], [-0.16, 0.3], [0.17, 0.28], [0.17, 0.86]]); x.fill(); x.beginPath(); x.arc(0.01, -0.28, 0.16, 0, 7); x.fill(); },
};
// somebody's own sign; G: the colour of the picture, D: the dark one
const PERSON = {
  ruiz(x, G, D) { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-0.52, 0.2); x.quadraticCurveTo(-0.5, -0.56, 0.04, -0.58); x.quadraticCurveTo(0.52, -0.52, 0.54, 0.18); x.closePath(); x.fill(); pfad(x, [[-0.78, 0.2], [0.74, 0.14], [0.6, 0.38], [-0.66, 0.42]]); x.fill(); x.fillStyle = '#a3423d'; pfad(x, [[-0.17, -0.34], [0.2, -0.36], [0.18, 0.02], [0.01, 0.16], [-0.16, 0.02]]); x.fill(); x.fillStyle = '#fff'; x.font = '900 0.36px sans-serif'; x.textAlign = 'center'; x.fillText('9', 0.01, 0); },
  funke(x) { x.fillStyle = '#f06b38'; x.beginPath(); x.moveTo(0.05, -0.72); x.bezierCurveTo(0.2, -0.3, 0.62, -0.12, 0.5, 0.34); x.bezierCurveTo(0.4, 0.76, -0.4, 0.78, -0.5, 0.3); x.bezierCurveTo(-0.56, 0.04, -0.3, -0.06, -0.26, -0.3); x.bezierCurveTo(-0.1, -0.2, 0, -0.4, 0.05, -0.72); x.fill(); x.fillStyle = '#ffbc48'; x.beginPath(); x.ellipse(0.02, 0.32, 0.2, 0.28, 0, 0, 7); x.fill(); },
  ballast(x, G, D) { x.strokeStyle = '#ffd23a'; x.lineWidth = 0.18; x.beginPath(); x.arc(0, 0, 0.54, 0, 7); x.stroke(); x.lineWidth = 0.1; for (let i = 0; i < 6; i++) { const a = i * 1.0472; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 0.5, Math.sin(a) * 0.5); x.stroke(); } x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(0, 0, 0.18, 0, 7); x.fill(); },
  patch(x) { x.save(); x.rotate(0.7); x.fillStyle = '#42dccb'; x.fillRect(-0.11, -0.3, 0.22, 0.9); x.beginPath(); x.arc(0, -0.42, 0.3, 0, 7); x.fill(); x.fillStyle = NAVY; x.fillRect(-0.1, -0.78, 0.2, 0.36); x.restore(); },
  chalk(x) { x.save(); x.rotate(-0.25); x.fillStyle = '#42dccb'; x.fillRect(-0.24, -0.26, 0.48, 0.86); x.fillStyle = '#f5e9d3'; x.fillRect(-0.2, -0.42, 0.4, 0.14); x.fillStyle = '#e048ac'; x.fillRect(-0.09, -0.62, 0.18, 0.2); x.fillRect(-0.24, 0.02, 0.48, 0.24); x.fillStyle = '#ffd23a'; for (const [a, b] of [[0.3, -0.62], [0.48, -0.74], [0.5, -0.5]]) { x.beginPath(); x.arc(a, b, 0.07, 0, 7); x.fill(); } x.restore(); },
  ori(x) { x.fillStyle = IVORY; pfad(x, [[-0.72, -0.3], [-0.12, 0.04], [0.1, -0.62], [0.26, 0.06], [0.76, -0.24], [0.3, 0.38], [-0.24, 0.42]]); x.fill(); x.fillStyle = '#d8432f'; pfad(x, [[-0.12, 0.04], [0.1, -0.62], [0.26, 0.06], [0.04, 0.4]]); x.fill(); },
  button(x) { x.fillStyle = '#b07a4a'; x.beginPath(); x.arc(0, 0, 0.58, 0, 7); x.fill(); x.strokeStyle = IVORY; x.lineWidth = 0.08; x.beginPath(); x.arc(0, 0, 0.44, 0, 7); x.stroke(); x.fillStyle = NAVY; for (const [a, b] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) { x.beginPath(); x.arc(a, b, 0.08, 0, 7); x.fill(); } },
  wick(x) { x.fillStyle = IVORY; pfad(x, [[-0.24, -0.02], [0.26, -0.06], [0.28, 0.66], [-0.26, 0.66]]); x.fill(); x.fillStyle = '#ffbc48'; x.beginPath(); x.moveTo(0.02, -0.74); x.quadraticCurveTo(0.32, -0.3, 0, -0.12); x.quadraticCurveTo(-0.28, -0.32, 0.02, -0.74); x.fill(); },
  glitch(x) { const f = ['#813bdb', '#42dccb', '#e048ac']; [[-0.5, -0.5, 0.5, 0.2], [0.06, -0.44, 0.44, 0.2], [-0.36, -0.2, 0.8, 0.22], [-0.58, 0.08, 0.44, 0.2], [0, 0.1, 0.56, 0.18], [-0.3, 0.34, 0.5, 0.2]].forEach(([a, b, c, d], i) => { x.fillStyle = f[i % 3]; x.fillRect(a, b, c, d); }); },
  mensch(x) { x.fillStyle = IVORY; x.beginPath(); x.arc(0, -0.28, 0.24, 0, 7); x.fill(); x.beginPath(); x.moveTo(-0.46, 0.58); x.quadraticCurveTo(-0.4, 0.04, 0, 0.04); x.quadraticCurveTo(0.42, 0.04, 0.46, 0.58); x.closePath(); x.fill(); },
};

// one sign, middle x|y, half height r (px). o: { leise: only the outline (seen, not open), wer: put the person's picture into a dark ground }
export function zeichne(c, art, x, y, r, o = {}) {
  const S = SYMBOLE[art]; if (!S) return; c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = 'round';
  form(c, GRUND[art]); c.strokeStyle = TINTE; c.lineWidth = 0.42; c.stroke();
  c.fillStyle = o.leise ? 'rgba(17, 21, 37, 0.85)' : o.wer ? NAVY : S.farbe; c.fill(); if (o.leise || o.wer) { c.strokeStyle = S.farbe; c.globalAlpha = o.leise ? 0.6 : 1; c.lineWidth = 0.16; c.stroke(); }
  if (!o.leise && !o.wer) {   // a brush of light over the upper half
    c.save(); form(c, GRUND[art]); c.clip(); c.fillStyle = 'rgba(255, 250, 235, 0.28)'; pfad(c, [[-1, -1], [1, -1], [1, -0.32], [-1, 0.02]]); c.fill(); c.restore();
  }
  c.fillStyle = c.strokeStyle = o.leise ? S.farbe : NAVY; if (o.wer && PERSON[o.wer]) { c.scale(0.74, 0.74); PERSON[o.wer](c); } else INNEN[art](c);
  c.restore();
}
const _bild = {};
export function alsUrl(art, wer = null, gross = 96) { const k = art + wer + gross; if (_bild[k]) return _bild[k]; const e = document.createElement('canvas'); e.width = e.height = gross; zeichne(e.getContext('2d'), art, gross / 2, gross / 2, gross * 0.4, { wer }); return (_bild[k] = e.toDataURL()); }

// The sign in the world (Justin 31.12.): the shape, the word for the kind under it, and close by the name and the key.
// nah: null or { name, info, taste, tun }. Canvas 512 × 384.
export const WORT = { haupt: 'STORY', neben: 'SIDE JOB', unbekannt: 'UNKNOWN', anomalie: 'ANOMALY', rettung: 'RESCUE', elite: 'ELITE', held: 'HERO STORY', sport: 'RACE' };
const SCHRIFT = '"Barlow Condensed", "Arial Narrow", sans-serif';
const platte = (c, b, y, h, rand) => { c.fillStyle = 'rgba(17, 21, 37, 1)'; pfad(c, [[256 - b / 2 + 10, y], [256 + b / 2, y], [256 + b / 2 - 10, y + h], [256 - b / 2, y + h]]); c.fill(); c.fillStyle = rand; c.fillRect(256 - b / 2 + 2, y + h - 6, b - 14, 6); };
const wort = (c, text, x, y, gross, farbe, max) => { c.font = `italic 900 ${gross}px ${SCHRIFT}`; c.fillStyle = farbe; c.fillText(text, x, y, max); };
export function zeichneSchild(c, art, wer, nah = null) {
  const farbe = SYMBOLE[art].farbe; c.clearRect(0, 0, 512, 384); c.textAlign = 'center'; c.textBaseline = 'middle';
  zeichne(c, art, 256, 82, 68, { wer });
  c.font = `italic 900 54px ${SCHRIFT}`; platte(c, c.measureText(WORT[art]).width + 52, 160, 64, farbe); wort(c, WORT[art], 256, 190, 54, farbe);
  if (!nah) return;
  platte(c, 500, 232, 150, farbe); wort(c, nah.name.toUpperCase(), 256, 262, 46, IVORY, 468); wort(c, nah.info, 256, 303, 28, 'rgba(245, 233, 211, 0.82)', 468);
  if (!nah.tun) return;
  c.font = `italic 900 34px ${SCHRIFT}`; const k = Math.max(40, c.measureText(nah.taste).width + 20), t = c.measureText(nah.tun).width, x = 256 - (k + 14 + t) / 2;
  c.fillStyle = IVORY; c.fillRect(x, 324, k, 40); wort(c, nah.taste, x + k / 2, 345, 34, NAVY); c.textAlign = 'left'; wort(c, nah.tun, x + k + 14, 345, 34, IVORY);
}
// The board after a race: time, best, medal. Canvas 768 × 420.
const METALL = { gold: '#ffc857', silver: '#d8dee8', bronze: '#d08a52' };
export function zeichneErfolg(c, e) {
  c.clearRect(0, 0, 768, 420); c.textAlign = 'center'; c.textBaseline = 'middle';
  const farbe = e.medaille ? METALL[e.medaille] : '#ff565f';
  c.fillStyle = 'rgba(17, 21, 37, 1)'; pfad(c, [[40, 20], [748, 6], [728, 400], [20, 414]]); c.fill(); c.strokeStyle = farbe; c.lineWidth = 10; c.stroke();
  wort(c, e.kopf, 384, 74, 82, farbe, 660); wort(c, e.titel.toUpperCase(), 384, 134, 34, IVORY, 660);
  if (e.medaille) {
    c.fillStyle = farbe; c.beginPath(); c.arc(160, 268, 82, 0, 7); c.fill(); c.strokeStyle = TINTE; c.lineWidth = 9; c.beginPath(); c.arc(160, 268, 62, 0, 7); c.stroke();
    wort(c, e.medaille.toUpperCase(), 160, 270, 38, NAVY, 110);
  }
  const mitte = e.medaille ? 490 : 384;
  wort(c, e.zeit, mitte, 238, 128, IVORY, 440); wort(c, e.unten, mitte, 340, 40, e.neu ? '#4ee07a' : 'rgba(245, 233, 211, 0.85)', 440);
}
