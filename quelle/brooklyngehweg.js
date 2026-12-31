// Brooklyn: traces of daily life on road and pavements. What lies flat on the ground is a picture of the shared sheet,
// everything else goes into the cells. The marks in the asphalt itself are in brooklynstrasse.js.
import * as THREE from 'three';
import { S, F, lcg } from './brooklynform.js';
import { BORD, HAEUSER, RAD_P, ZEITUNG_P, lage, biege } from './brooklynplan.js';
import { text, kreis, eck, HAND } from './brooklynbilder.js';

// ---- pictures of this module on the shared sheet: [x, y, w, h, draw(x, w, h)]; this module owns x 400..799, y 2048..3071
const KREIDE = ['#fff6ea', '#ffc81e', '#ff4f98', '#25bfe6', '#6fd13c', '#ff7a24'];
// chalk: every line twice, a little beside itself, then rubbed so the stone shows through
const strich = (x, P, f, b = 8) => { x.strokeStyle = f; x.lineCap = x.lineJoin = 'round'; for (const [o, w, a] of [[0, b, 0.9], [b * 0.35, b * 0.5, 0.65]]) { x.globalAlpha = a; x.lineWidth = w; x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(p[0] + o, p[1] - o * 0.7) : x.moveTo(p[0] + o, p[1] - o * 0.7))); x.stroke(); } x.globalAlpha = 1; };
const bogen = (x, cx, cy, r, f, b, a0 = 0, a1 = 6.4) => strich(x, Array.from({ length: 25 }, (_, i) => { const a = a0 + (a1 - a0) * i / 24, k = r * (1 + 0.035 * Math.sin(a * 3 + 1)); return [cx + Math.cos(a) * k, cy + Math.sin(a) * k]; }), f, b);
const schraffe = (x, x0, x1, y0, y1, f, d = 13) => { for (let y = y0; y < y1; y += d) strich(x, [[x0, y + d * 0.6], [x1, y]], f, d * 0.55); };
const reiben = (x, w, h, saat) => { const r = lcg(saat); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < w * h / 48; i++) { x.globalAlpha = 0.3 + r() * 0.6; const s = 0.7 + r() * r() * 2.4; x.fillRect(r() * w, r() * h, s * 1.8, s); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; };
// under it a soft dark smear of many hands, so that light chalk reads on light stone
const kreide = (saat, fn) => (x, w, h) => { x.clearRect(0, 0, w, h); fn(x, w, h); reiben(x, w, h, saat); x.globalCompositeOperation = 'destination-over'; x.save(); x.scale(w / 100, h / 100); const g = x.createRadialGradient(50, 50, 18, 50, 50, 50); g.addColorStop(0, 'rgba(74,44,96,.5)'); g.addColorStop(0.7, 'rgba(74,44,96,.4)'); g.addColorStop(1, 'rgba(74,44,96,0)'); x.fillStyle = g; x.fillRect(0, 0, 100, 100); x.restore(); x.globalCompositeOperation = 'source-over'; };
const bruecke = (x, c, b) => { x.strokeStyle = c; x.lineWidth = b; x.lineCap = 'round'; x.beginPath(); x.moveTo(-62, 26); x.lineTo(62, 26); x.moveTo(-34, 40); x.lineTo(-34, -36); x.moveTo(34, 40); x.lineTo(34, -36); x.moveTo(-34, -32); x.quadraticCurveTo(0, 30, 34, -32); x.moveTo(-34, -32); x.quadraticCurveTo(-46, 8, -64, 20); x.moveTo(34, -32); x.quadraticCurveTo(46, 8, 64, 20); x.stroke(); };

export const BILDER_GEHWEG = {
  gw_deckel: [400, 2048, 224, 224, (x) => {   // manhole cover: bridge with a nine over the river
    x.clearRect(0, 0, 224, 224); kreis(x, 112, 112, 110, '#14142a'); kreis(x, 112, 112, 103, '#7c83a0'); kreis(x, 112, 110, 96, '#2a2c48'); kreis(x, 112, 113, 92, '#565c7c');
    for (let i = 0; i < 36; i++) { const a = i / 36 * 6.2832; x.save(); x.translate(112 + Math.cos(a) * 80, 112 + Math.sin(a) * 80); x.rotate(a); x.fillStyle = '#23253f'; x.fillRect(-8, -3.4, 16, 6.8); x.fillStyle = '#8f96b4'; x.fillRect(-8, 2.4, 16, 2); x.restore(); }
    kreis(x, 112, 111, 68, '#23253f'); kreis(x, 112, 113, 65, '#666d8e'); x.save(); x.beginPath(); x.arc(112, 113, 65, 0, 7); x.clip(); x.translate(112, 116); for (const [o, c] of [[4, '#23253f'], [0, '#b4bad2']]) { x.save(); x.translate(o * 0.5, o); bruecke(x, c, 8); x.restore(); }
    x.strokeStyle = '#2c2f4e'; x.lineWidth = 5; for (const y of [44, 56]) { x.beginPath(); for (let i = 0; i < 9; i++) x.quadraticCurveTo(-64 + i * 16, y + (i % 2 ? 7 : -7), -56 + i * 16, y); x.stroke(); } x.restore();
    kreis(x, 112, 76, 25, '#23253f'); kreis(x, 112, 74, 22, '#c79a4a'); text(x, '9', 112, 77, 40, '#23253f'); for (const q of [-1, 1]) kreis(x, 112 + q * 80, 112, 7, '#0d0d1c'); }],
  gw_gully: [624, 2048, 176, 112, (x, w, h) => { x.fillStyle = '#14142a'; x.fillRect(0, 0, w, h); x.fillStyle = '#6d7492'; x.fillRect(5, 5, w - 10, h - 10); for (let i = 0; i < 8; i++) { x.fillStyle = '#0d0b1c'; x.fillRect(15 + i * 19, 15, 11, h - 30); x.fillStyle = '#9aa1bd'; x.fillRect(12.5 + i * 19, 15, 2.5, h - 30); } x.fillStyle = '#6d7492'; x.fillRect(12, h / 2 - 5, w - 24, 10); }],
  gw_front: [624, 2160, 176, 112, (x, w, h) => { x.fillStyle = '#f3ecd9'; x.fillRect(0, 0, w, h); text(x, 'THE DAILY PULSE', w / 2, 17, 26, '#2a2230', { max: w - 12 }); x.fillStyle = '#2a2230'; x.fillRect(6, 30, w - 12, 2.5); text(x, 'SKY OPENS!', w / 2, 49, 36, '#c4322c', { max: w - 12 }); x.fillStyle = '#5a3aa0'; x.fillRect(8, 66, 92, 40); eck(x, [[34, 66], [60, 78], [52, 90], [74, 106], [40, 94], [48, 80]], '#ffd86a'); x.fillStyle = '#8a8290'; for (let i = 0; i < 5; i++) x.fillRect(108, 68 + i * 8, 58 - (i % 3) * 9, 3.5); }],
  gw_huepf: [400, 2272, 144, 460, kreide(3, (x) => {   // hopscotch, one to nine; the home stone is a cloud
    const Z = [[1, 48, 400], [2, 48, 350], [3, 48, 300], [4, 24, 250], [5, 72, 250], [6, 48, 200], [7, 24, 150], [8, 72, 150], [9, 48, 100]]; Z.forEach(([n, a, b], i) => { const f = KREIDE[i % 6]; if (i % 3 === 1) schraffe(x, a + 5, a + 43, b + 4, b + 44, f, 14); strich(x, [[a, b], [a + 47, b + 1], [a + 48, b + 48], [a - 1, b + 47], [a, b]], f, 6); text(x, String(n), a + 24, b + 27, 36, '#fff6ea', { art: HAND }); });
    bogen(x, 72, 62, 34, '#fff6ea', 7, 2.7, 6.8); bogen(x, 40, 74, 22, '#fff6ea', 7, 1.4, 4.9); bogen(x, 106, 74, 22, '#fff6ea', 7, 4.6, 8); strich(x, [[40, 95], [106, 95]], '#fff6ea', 7); text(x, 'HOME', 72, 72, 28, '#25bfe6', { art: HAND, max: 66 }); })],
  gw_sonne: [544, 2272, 256, 216, kreide(5, (x) => { schraffe(x, 84, 172, 66, 152, '#ffc81e', 13); bogen(x, 128, 108, 52, '#ffc81e', 9); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.2832; strich(x, [[128 + Math.cos(a) * 66, 108 + Math.sin(a) * 66], [128 + Math.cos(a) * (i % 2 ? 98 : 88), 108 + Math.sin(a) * (i % 2 ? 98 : 88)]], i % 2 ? '#ff7a24' : '#ffc81e', 9); } for (const q of [-18, 18]) kreis(x, 128 + q, 98, 6, '#ff4f98'); bogen(x, 128, 108, 27, '#ff4f98', 8, 0.4, 2.7); })],
  gw_held: [544, 2488, 256, 256, kreide(7, (x) => {   // a small hero with a very big axe
    const R = '#ff4636', G = '#ffc81e', W = '#fff6ea'; schraffe(x, 82, 134, 104, 174, R, 12); strich(x, [[80, 102], [138, 102], [132, 176], [86, 176], [80, 102]], R, 7); bogen(x, 109, 72, 27, W, 7); eck(x, [[76, 62], [142, 62], [132, 42], [86, 42]], R); strich(x, [[70, 63], [150, 63]], G, 8); kreis(x, 100, 76, 4, W); kreis(x, 119, 76, 4, W); bogen(x, 109, 78, 13, W, 5, 0.3, 2.8);
    strich(x, [[96, 178], [88, 226], [74, 228]], W, 9); strich(x, [[122, 178], [132, 226], [146, 228]], W, 9); strich(x, [[80, 108], [50, 140], [40, 116]], W, 9); strich(x, [[138, 108], [172, 122]], W, 9); strich(x, [[158, 214], [192, 44]], '#ff7a24', 10); schraffe(x, 194, 236, 36, 92, '#25bfe6', 12); strich(x, [[190, 40], [236, 22], [244, 66], [226, 104], [182, 86]], '#25bfe6', 8); strich(x, [[60, 104], [34, 176], [70, 168]], '#ff4f98', 7); text(x, '9', 109, 142, 50, G, { art: HAND }); for (const [a, b] of [[26, 40], [40, 60], [220, 150], [214, 196]]) { strich(x, [[a - 9, b], [a + 9, b]], G, 5); strich(x, [[a, b - 9], [a, b + 9]], G, 5); } })],
  gw_haus: [400, 2744, 200, 200, kreide(9, (x) => { strich(x, [[40, 176], [40, 92], [132, 90], [134, 176], [40, 176]], '#ff4f98', 7); strich(x, [[28, 96], [86, 42], [146, 94]], '#ff7a24', 8); strich(x, [[74, 176], [74, 130], [100, 130], [100, 176]], '#25bfe6', 6); strich(x, [[108, 108], [124, 108], [124, 124], [108, 124], [108, 108]], '#ffc81e', 5); strich(x, [[168, 178], [168, 118]], '#6fd13c', 7); for (let i = 0; i < 6; i++) bogen(x, 168 + Math.cos(i * 1.047) * 13, 102 + Math.sin(i * 1.047) * 13, 7, '#ff4f98', 6); kreis(x, 168, 102, 7, '#ffc81e'); bogen(x, 120, 34, 9, '#fff6ea', 5, 0, 5); bogen(x, 136, 20, 12, '#fff6ea', 5, 0, 5); })],
  gw_paket: [600, 2744, 200, 120, (x, w, h) => { x.fillStyle = '#f6f0e2'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff6a1f'; x.fillRect(0, 0, w, 40); text(x, 'RUSH', 52, 21, 38, '#fff', { kursiv: true }); text(x, 'DELIVERED', 140, 21, 24, '#2a1a2a', { max: 104 }); for (let i = 0; i < 24; i++) { x.fillStyle = '#2a2230'; x.fillRect(12 + i * 4.4, 52, 1 + (i * 7 % 3), 42); } x.fillStyle = '#8a8290'; for (let i = 0; i < 4; i++) x.fillRect(128, 54 + i * 12, 60 - (i % 2) * 16, 5); }],
  gw_blatt: [600, 2864, 200, 207, (x, w, h) => { x.fillStyle = '#ebe3cf'; x.fillRect(0, 0, w, h); text(x, 'THE DAILY PULSE', w / 2, 17, 30, '#2a2230', { max: w - 16 }); x.fillStyle = '#2a2230'; x.fillRect(8, 33, w - 16, 2); text(x, 'EXPO ENDS IN LIGHT', w / 2, 50, 28, '#2a2230', { max: w - 16 }); x.fillStyle = '#4a3a86'; x.fillRect(10, 68, 112, 74); eck(x, [[40, 68], [74, 90], [66, 108], [98, 142], [52, 116], [60, 94]], '#ffd86a'); x.fillStyle = '#a39a98'; for (let i = 0; i < 9; i++) x.fillRect(130, 70 + i * 8.4, 60 - (i % 4) * 6, 4); for (let c = 0; c < 3; c++) for (let i = 0; i < 6; i++) x.fillRect(10 + c * 62, 150 + i * 8.6, 54 - (i % 3) * 7, 4); }],
  gw_worte: [400, 2944, 200, 127, kreide(11, (x) => { text(x, 'WE LIVE', 100, 36, 48, '#25bfe6', { art: HAND, max: 180 }); text(x, 'HERE', 78, 88, 54, '#ffc81e', { art: HAND, max: 130 }); strich(x, [[162, 106], [142, 84], [146, 70], [156, 70], [162, 78], [168, 70], [179, 70], [182, 84], [162, 106]], '#ff4f98', 7); })],
};

// ---- things
const M4 = (x, y, z, a = 0, b = 0, c = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(b, a, c, 'YXZ')).setPosition(x, y, z);
const SCHWARZ = '#20222b', CHROM = '#b9bfc8';
// thin ring in the plane z = 0: tread and the side away from the wall
function reif(f, x, y, r, d, b, n, c, st) { const p = (i, R, z) => { const a = i / n * 6.2832; return [x + Math.cos(a) * R, y + Math.sin(a) * R, z]; }; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 6.2832; f.quad(p(i, r, -b), p(i + 1, r, -b), p(i + 1, r, b), p(i, r, b), c, st, [Math.cos(a), Math.sin(a), 0]); f.quad(p(i, r - d, b), p(i + 1, r - d, b), p(i + 1, r, b), p(i, r, b), c, st, [0, 0, 1]); } }
export function fahrrad(f, farbe, korb) {   // city bicycle, front to +x, leans on the wall behind it (-z)
  const c = F(farbe), G = F(SCHWARZ), C = F(CHROM), H = [-0.54, 0.34], V = [0.56, 0.34], T = [-0.08, 0.31], Sa = [-0.24, 0.84], L = [0.4, 0.86], s = (a, b, d, q = c, st = S.lack, z0 = 0, z1 = z0) => f.stab([...a, z0], [...b, z1], d, q, st);
  for (const [x, y] of [H, V]) { reif(f, x, y, 0.34, 0.045, 0.022, 14, G, S.stoff); for (let i = 0; i < 4; i++) { const a = i * 0.785 + 0.3; s([x - Math.cos(a) * 0.3, y - Math.sin(a) * 0.3], [x + Math.cos(a) * 0.3, y + Math.sin(a) * 0.3], 0.01, C, S.metall); } f.k(x - 0.03, x + 0.03, y - 0.03, y + 0.03, -0.06, 0.06, C, S.metall); }
  s(H, T, 0.03); s(T, Sa, 0.045); s(H, [-0.2, 0.74], 0.028); s([-0.2, 0.74], [0.42, 0.76], 0.045); s(T, [0.45, 0.66], 0.05); s([0.4, 0.9], [0.47, 0.6], 0.05); for (const q of [-0.04, 0.04]) s([0.47, 0.6], V, 0.025, c, S.lack, q); s(Sa, [-0.27, 0.93], 0.03, C, S.metall);
  f.k(-0.42, -0.13, 0.92, 0.98, -0.07, 0.07, F('#7a4326'), S.stoff, '', 0.03); s([0.4, 0.9], [0.37, 1.02], 0.03, C, S.metall); f.stab([0.37, 1.02, -0.27], [0.37, 1.02, 0.27], 0.03, C, S.metall); for (const q of [-1, 1]) f.stab([0.37, 1.02, q * 0.27], [0.25, 1.0, q * 0.3], 0.04, F('#7a4326'), S.stoff);
  f.mit(M4(T[0], T[1], 0.05), () => { reif(f, 0, 0, 0.1, 0.05, 0.01, 10, C, S.metall); }); s(T, [0.04, 0.19], 0.025, C, S.metall, 0.07); f.k(-0.02, 0.09, 0.17, 0.2, 0.07, 0.16, G, S.stoff);
  for (let i = 0; i < 5; i++) { const p = (k) => [H[0] + Math.cos(0.5 + k * 0.46) * 0.38, H[1] + Math.sin(0.5 + k * 0.46) * 0.38]; const a = p(i), b = p(i + 1); f.quad([...a, -0.035], [...b, -0.035], [...b, 0.035], [...a, 0.035], c, S.lack, [a[0] - H[0], a[1] - H[1], 0]); }
  if (korb) { f.k(0.46, 0.76, 0.72, 0.96, -0.17, 0.17, F('#c98f4e'), S.holz, 'o'); f.quad([0.47, 0.88, 0.16], [0.75, 0.88, 0.16], [0.75, 0.88, -0.16], [0.47, 0.88, -0.16], F('#5a3a28'), S.stoff, [0, 1, 0]); for (const [u, v, q] of [[0.54, 0.06, '#e4572e'], [0.66, -0.05, '#f5d04a'], [0.6, 0.02, '#4f9a4a']]) f.kugel(u, 0.92, v, 0.065, 6, F(q), S.stoff); }
  else { f.k(-0.72, -0.4, 0.72, 0.74, -0.07, 0.07, C, S.metall); s([-0.68, 0.72], H, 0.018, C, S.metall, 0.07); f.k(0.47, 0.54, 0.8, 0.88, -0.04, 0.04, F('#fff0c8'), S.leucht); }
}
function kasten(f, bilder, farbe, i) {   // newspaper box on a foot, the front page behind its window
  const c = F(farbe), h = F(farbe, 1.35); f.k(-0.17, 0.17, 0, 0.05, -0.15, 0.15, F(SCHWARZ), S.metall, 'u'); f.k(-0.05, 0.05, 0.05, 0.36, -0.05, 0.05, F(SCHWARZ), S.metall, 'uo'); f.k(-0.25, 0.25, 0.34, 1.02, -0.2, 0.2, c, S.lack, '', 0.02); f.k(-0.25, 0.25, 1.0, 1.13, -0.2, 0.08, h, S.lack, 'u', 0.02);
  f.k(-0.21, 0.21, 0.62, 0.95, 0.195, 0.225, F(SCHWARZ), S.lack, 'h', 0.012); if (i !== 1) bilder.push({ name: 'gw_front', m: f.m.clone(), x: 0, y: 0.785, z: 0.23, b: 0.38, h: 0.29 }); else f.k(-0.16, 0.16, 0.66, 0.7, 0.225, 0.23, F('#f3ecd9'), S.stoff, 'h');   // the middle one is sold out
  f.k(-0.1, 0.1, 0.54, 0.58, 0.2, 0.24, F(CHROM), S.metall, 'h'); f.k(0.09, 0.17, 1.02, 1.12, 0.08, 0.11, F(CHROM), S.metall);
}
function stuhl(f, farbe, a) {   // folded café chair, leans with its back on the wall
  f.mit(M4(0, 0, 0.3, a, -0.27), () => { const c = F(farbe), st = F('#30343f'); for (const s of [-0.2, 0.2]) { f.stab([s, 0, 0], [s, 0.94, 0], 0.028, st, S.metall); f.stab([s * 0.86, 0.02, 0.06], [s * 0.86, 0.78, 0.03], 0.024, st, S.metall); } for (const y of [0.7, 0.8, 0.9]) f.k(-0.2, 0.2, y - 0.035, y + 0.035, -0.012, 0.018, c, S.holz, 'hlr'); for (let i = 0; i < 4; i++) f.k(-0.17, 0.17, 0.22 + i * 0.1, 0.3 + i * 0.1, 0.05, 0.075, c, S.holz, 'hlr'); f.stab([-0.17, 0.1, 0.06], [0.17, 0.1, 0.06], 0.02, st, S.metall); });
}
function paket(f, bilder, x, z, a, w, h, d, rush, y = 0) {
  f.in(x, y, z, a, () => { f.k(-w / 2, w / 2, 0, h, -d / 2, d / 2, F(rush ? '#c98f55' : '#b57d48'), S.stoff, 'u', 0.012); f.k(-0.035, 0.035, h, h + 0.004, -d / 2, d / 2, F(rush ? '#ff7a2c' : '#ead9b0'), S.stoff, 'u'); f.k(-0.035, 0.035, h * 0.6, h, d / 2, d / 2 + 0.004, F(rush ? '#ff7a2c' : '#ead9b0'), S.stoff, 'h'); if (rush) bilder.push({ name: 'gw_paket', m: f.m.clone(), x: -w * 0.24, y: h * 0.46, z: d / 2 + 0.006, b: w * 0.42, h: w * 0.25 }); });
}

export function baueGehweg({ zelle, bilder }) {
  const r = lcg(23), hoch = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
  // a picture lying on the ground: a turns it (0: its top points north)
  const flach = (name, x, z, b, h, a = 0, y = BORD + 0.012) => bilder.push({ name, m: M4(x, y, z, a).multiply(hoch), x: 0, y: 0, z: 0, b, h });
  const vor = (id, u, v, fn, a = 0) => { const h = HAEUSER.find((q) => q.id === id); if (!h) return; const l = lage(h), p = l.welt(u, v); zelle(p.x, p.z).in(p.x, BORD, p.z, l.a + a, fn); };

  // covers and gullies in the road
  for (const [x, z, a] of [[1.6, 61.6, 0.3], [-1.1, 29.6, 1.2], [2.6, 17.2, 2.2], [-1.9, -3.6, 0.8], [1.9, -27.2, 0.1], [-6.4, -39.0, 1.6], [12.4, -41.2, 0.5], [-37, -40.8, 0.9], [2.4, -53, 0]]) flach('gw_deckel', biege(x, z), z, 0.96, 0.96, a, 0.016);
  for (const [x, z] of [[-5.68, 53.2], [5.68, 44.4], [-5.68, 24.4], [5.68, 3.8], [-5.68, -11.4], [5.68, -25.4]]) flach('gw_gully', biege(x, z), z, 0.86, 0.5, Math.PI / 2, 0.016);
  // children's chalk: by the bodega, the houses, the yard gate
  flach('gw_huepf', -8.5, 64.6, 1.15, 3.6, 0.05); flach('gw_sonne', -7.4, 61.2, 1.5, 1.25, 0.5); flach('gw_held', -9.2, 57.6, 1.7, 1.7, Math.PI / 2 - 0.12); flach('gw_haus', biege(-9.6, 33.6), 33.6, 1.5, 1.5, Math.PI / 2 + 0.2); flach('gw_worte', -8.9, 47.0, 1.9, 1.2, 0.3);
  flach('gw_sonne', biege(-9.6, 5.6), 5.6, 1.4, 1.2, Math.PI / 2); flach('gw_huepf', -19.5, -31.5, 1.1, 3.4, Math.PI / 2); flach('gw_held', -36.6, -49, 1.5, 1.5, 0.1); flach('gw_haus', 21, -48.6, 1.4, 1.4, -0.1);
  // a few newspaper sheets
  for (const [x, z, a] of [[-7.2, 42.2, 0.5], [biege(-9.8, 16.6), 16.6, 2.1], [-9.4, -26.6, 1.1], [8.4, 51.4, 2.6], [-24, -48, 0.4]]) flach('gw_blatt', x, z, 0.46, 0.48, a, BORD + 0.014);

  RAD_P.forEach(([x, z, a], i) => zelle(x, z).mit(M4(x, BORD, z, a), (f) => f.mit(M4(0, 0, 0.06, 0, i === 6 ? 0.15 : -0.15), () => fahrrad(f, ['#2f9fa8', '#e2574a', '#f0b02e', '#5b7fd0', '#4f9a6a', '#e2574a', '#2f9fa8'][i], i % 3 === 0))));
  ZEITUNG_P.forEach(([x, z, a, n], j) => zelle(x, z).in(x, BORD, z, a, (f) => { for (let i = 0; i < n; i++) f.in((i - (n - 1) / 2) * 0.55, 0, 0, (r() - 0.5) * 0.12, () => kasten(f, bilder, ['#d9432c', '#2f6fb0', '#f0b02e'][(i + j) % 3], i)); }));
  // folded chairs at the coffee houses
  for (const [id, u, n, c] of [['schmal', 0.95, 4, '#d9563a'], ['n1', 10.2, 3, '#2f8f92'], ['o2', 10.4, 4, '#e0a63a'], ['q2', 10.4, 3, '#d9563a']]) for (let i = 0; i < n; i++) vor(id, u + i * 0.47, 0.14, (f) => stuhl(f, c, (r() - 0.5) * 0.1));
  // parcels beside the house doors
  for (const id of ['eck', 'buch', 'musik', 'eckhaus', 'o1', 'e1']) { const w = HAEUSER.find((h) => h.id === id)?.w, k = r(); vor(id, w - 2.95, 0.36, (f) => { paket(f, bilder, 0, 0, 0.1 - k * 0.2, 0.5, 0.36, 0.38, true); paket(f, bilder, 0.03, -0.02, 0.35, 0.34, 0.2, 0.27, false, 0.364); if (k > 0.3) paket(f, bilder, -0.46, 0.08, -0.3, 0.32, 0.26, 0.28, k > 0.6); }); }

  // plants in the joints: at the foot of the fronts and along the kerb
  const buschel = (x, z, s, bluete) => { const f = zelle(x, z), n = 5; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + r(), h = s * (0.7 + r() * 0.6), o = s * (0.35 + r() * 0.4), c = Math.cos(a), q = Math.sin(a), b = s * 0.13, m = [x + c * o * 0.5, BORD + h * 0.75, z + q * o * 0.5], g = F(['#5f9a3c', '#86b545', '#3f7f3f'][i % 3]); f.dreieck([x - q * b, BORD, z + c * b], [x + q * b, BORD, z - c * b], m, g, S.stoff, [0, 1, 0]); f.dreieck([m[0] - q * b, m[1], m[2] + c * b], [m[0] + q * b, m[1], m[2] - c * b], [x + c * o, BORD + h * 0.55, z + q * o], g, S.stoff, [0, 1, 0]); if (bluete && i < 2) f.k(m[0] - 0.026, m[0] + 0.026, m[1], m[1] + 0.05, m[2] - 0.026, m[2] + 0.026, F('#ffd23a'), S.stoff, 'u'); } };
  for (const h of HAEUSER) if (!h.kulisse) { const l = lage(h), d = h.offen || h.durch ? null : [h.w * 0.44 - 0.3, h.w * 0.44 + 2]; for (let i = 0; i < 6; i++) { const u = 0.3 + r() * (h.w - 0.6); if (d && u > d[0] && u < d[1]) continue; const p = l.welt(u, 0.24 + r() * 0.12); buschel(p.x, p.z, 0.13 + r() * 0.12, r() < 0.3); } }
  for (let i = 0; i < 26; i++) { const z = -28 + r() * 100, x = (r() < 0.5 ? -1 : 1) * (6.34 + r() * 0.05); buschel(biege(x, z), z, 0.1 + r() * 0.08, r() < 0.4); }

  // drifts of leaves in the corners: a flat heap of single leaves, higher towards the wall
  const TON = ['#e9a52c', '#cf6a22', '#f0c04a', '#a8421e', '#d98a2c'].map((c) => F(c));
  const wehe = (x, z, a, w, t, n) => zelle(x, z).in(x, BORD, z, a, (f) => { for (let i = 0; i < n; i++) { const v = r() * r(), u = (r() + r() - 1) * w * (1 - v * 0.5), y = 0.012 + (1 - v) * 0.13 * (1 - Math.abs(u) / w) * r(), e = r() * 6.28, s = 0.075 + r() * 0.05, c = Math.cos(e) * s, q = Math.sin(e) * s, k = (r() - 0.5) * 0.07, o = v * t; f.quad([u - c, y, o - q], [u + q * 0.55, y + 0.012, o - c * 0.55], [u + c, y + k * 0.4 + 0.01, o + q], [u - q * 0.55, y + 0.012, o + c * 0.55], TON[i % 5], S.stoff, [0, 1, 0]); } });
  const anWand = (id, u, w = 0.8, n = 28) => { const h = HAEUSER.find((q) => q.id === id); if (!h) return; const l = lage(h), p = l.welt(u, 0.12); wehe(p.x, p.z, l.a, w, 0.85, n); };
  for (const [id, u, w, n] of [['eck', 0.7], ['bodega', 13.4, 0.6], ['buch', 0.8], ['buch', 8.9, 0.7], ['schmal', 11, 0.9, 34], ['musik', 0.8, 0.9, 34], ['musik', 11.8], ['friseur', 0.6, 0.9, 34], ['eckhaus', 0.6], ['eckhaus', 16.2, 0.7], ['n1', 15.2], ['q1', 13], ['o1', 0.8], ['o1', 8.4], ['e1', 0.7]]) anWand(id, u, w, n);
}
