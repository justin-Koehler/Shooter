// Brooklyn: what the shops tell, their opening states, and HELIOS in the street.
import * as THREE from 'three';
import { S, F, lcg } from './brooklynform.js';
import { B, GOLD, EISEN, eul } from './brooklynriss.js';
import { BORD, HAEUSER, LADEN_D, LADEN_H, LAEDEN_H, anLinie, cafe, lage } from './brooklynplan.js';
import { WARE } from './brooklynzimmer.js';
import { ZUSTAND, DING, auslage, oeffnungen } from './brooklynauslage.js';
import { text, kreis, eck, strahlen, sonne11, spruehen, HAND } from './brooklynbilder.js';

// pictures of this module on the shared sheet: [x, y, w, h, draw(x, w, h)]; this module owns x 1200..1599, y 2048..3071
const blatt = (x, w, h, f) => { x.fillStyle = f; x.fillRect(0, 0, w, h); };
const zeilen = (x, x0, y0, b, n, d, f) => { x.fillStyle = f; for (let i = 0; i < n; i++) x.fillRect(x0, y0 + i * d, b * (0.7 + 0.3 * ((i * 7) % 4) / 3), d * 0.42); };
export const BILDER_LADEN = {
  l_evak: [1200, 2048, 200, 230, (x, w, h) => { blatt(x, w, h, '#f5b731'); for (let i = -2; i < 10; i++) for (const y of [0, h - 26]) eck(x, [[i * 30, y + 26], [i * 30 + 15, y + 26], [i * 30 + 35, y], [i * 30 + 20, y]], '#22202e'); text(x, 'AEGIS', 100, 56, 52, '#22202e', { dick: 900 }); x.fillStyle = '#c9282d'; x.fillRect(0, 84, w, 54); text(x, 'EVACUATED', 100, 113, 48, '#fff', { max: 184 }); text(x, 'ZONE 9 · DO NOT ENTER', 100, 160, 24, '#22202e', { max: 184 }); text(x, 'OCT 17 · 19:05', 100, 186, 22, '#22202e', { dick: 600 }); }],
  l_zu: [1400, 2048, 200, 90, (x, w, h) => { blatt(x, w, h, '#fff4dc'); x.fillStyle = '#c9282d'; x.fillRect(6, 6, w - 12, h - 12); text(x, 'CLOSED', 100, 47, 66, '#fff4dc', { max: 172 }); }],
  l_auf: [1400, 2140, 200, 90, (x, w, h) => { blatt(x, w, h, '#fff4dc'); x.fillStyle = '#14705a'; x.fillRect(6, 6, w - 12, h - 12); text(x, 'OPEN', 100, 40, 62, '#fff4dc'); text(x, 'YES, STILL.', 100, 72, 20, '#ffd86a'); }],
  l_zeitung: [1200, 2280, 200, 90, (x, w, h) => { blatt(x, w, h, '#e9dfc8'); text(x, 'THE DAILY PULSE', 100, 14, 22, '#2a2230'); x.fillStyle = '#8f8a92'; x.fillRect(70, 28, 60, 40); zeilen(x, 8, 30, 54, 7, 8, '#8a8288'); zeilen(x, 138, 30, 54, 7, 8, '#8a8288'); }],
  l_konzert: [1200, 2372, 200, 220, (x, w, h) => { strahlen(x, w, h, 100, 130, '#1c2f6b', '#28438c', 14); kreis(x, 100, 116, 62, '#ff8a3c'); kreis(x, 100, 116, 18, '#1c2f6b'); eck(x, [[92, 66], [150, 24], [156, 34], [108, 78]], '#ffe07a'); text(x, 'THE LATE TRAINS', 100, 192, 32, '#ffe07a', { max: 184 }); text(x, 'LIVE IN THE BASEMENT', 100, 212, 17, '#fff', { max: 180 }); text(x, 'FRI', 34, 28, 34, '#fff'); }],
  l_warnung: [1200, 2594, 200, 220, (x, w, h) => {   // HELIOS poster pasted over an older warning; the lower corner has come off
    blatt(x, w, h, '#f5c72c'); eck(x, [[40, 200], [92, 116], [144, 200]], '#22202e'); text(x, '!', 92, 176, 56, '#f5c72c'); text(x, 'RADIATION', 118, 214, 22, '#c9282d'); text(x, 'TEST SITE', 160, 176, 22, '#c9282d', { max: 70 });
    x.save(); x.beginPath(); [[0, 0], [w, 0], [w, 142], [158, 134], [128, 152], [96, 118], [58, 164], [22, 158], [0, 186]].forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.closePath(); x.clip(); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1b2f6b'); g.addColorStop(1, '#ffb86a'); blatt(x, w, h, g); sonne11(x, 100, 86, 48, '#ffd86a'); text(x, 'HELIOS', 100, 24, 36, '#fff4d8'); text(x, 'PERFECTLY SAFE.', 100, 142, 26, '#1b2550'); x.restore();
    eck(x, [[128, 152], [158, 134], [176, 160], [146, 170]], '#fff4e4'); }],
  l_socke: [1200, 2816, 200, 86, (x, w, h) => { blatt(x, w, h, '#fff8e4'); text(x, 'LOST', 58, 26, 40, '#c9282d', { art: HAND }); text(x, 'ONE SOCK.', 62, 54, 22, '#2a2230', { art: HAND, max: 104 }); text(x, 'IT KNOWS WHY.', 62, 74, 16, '#2a2230', { art: HAND, max: 108 }); eck(x, [[140, 10], [166, 10], [166, 44], [190, 58], [184, 74], [150, 70], [140, 54]], '#d9432c'); for (const y of [16, 30, 44]) { x.fillStyle = '#fff'; x.fillRect(140, y, 26, 6); } }],
  l_lesung: [1400, 2232, 200, 220, (x, w, h) => { blatt(x, w, h, '#2b2350'); eck(x, [[100, 18], [122, 48], [168, 36], [150, 76], [190, 104], [146, 116], [154, 156], [112, 136], [86, 164], [74, 128], [22, 138], [50, 100], [12, 68], [62, 64]], '#ffd23a'); text(x, 'COMIC', 100, 78, 46, '#d9432c', { kursiv: true, rand: '#fff' }); text(x, 'NIGHT', 100, 114, 40, '#2b2350', { kursiv: true }); text(x, 'FRIDAY 7 PM', 100, 184, 32, '#fff'); text(x, 'BRING YOUR OWN CAPE', 100, 208, 18, '#ffd23a', { max: 180 }); }],
  l_medizin: [1400, 2454, 200, 220, (x, w, h) => { blatt(x, w, h, '#eaf6f0'); kreis(x, 100, 100, 66, '#bfe8d6'); x.fillStyle = '#1fae78'; x.fillRect(82, 48, 36, 104); x.fillRect(48, 82, 104, 36); sonne11(x, 100, 100, 26, '#ffd86a'); text(x, 'HELIOS MED', 100, 24, 34, '#1b2f6b', { max: 180 }); text(x, 'HEALS WHILE', 100, 178, 28, '#1b2f6b'); text(x, 'YOU SLEEP.', 100, 204, 28, '#1b2f6b'); }],
  l_ausweis: [1400, 2676, 100, 110, (x, w, h) => { blatt(x, w, h, '#f6f8fb'); x.fillStyle = '#1b2f6b'; x.fillRect(0, 0, w, 30); text(x, 'HELIOS', 50, 17, 24, '#ffd86a'); kreis(x, 28, 56, 13, '#d99a6c'); eck(x, [[8, 90], [14, 70], [42, 70], [48, 90]], '#42c8c0'); zeilen(x, 56, 44, 36, 3, 12, '#5a6478'); text(x, 'LEVEL 4', 50, 100, 18, '#c9282d'); }],
  l_papier: [1500, 2676, 100, 110, (x, w, h) => { blatt(x, w, h, '#f8f4ea'); text(x, 'DELIVERY NOTE', 50, 11, 14, '#2a2230', { max: 90 }); zeilen(x, 10, 24, 78, 8, 9, '#8a8694'); x.save(); x.translate(50, 60); x.rotate(-0.35); x.strokeStyle = '#c9282d'; x.lineWidth = 3; x.strokeRect(-46, -11, 92, 22); text(x, 'CONFIDENTIAL', 0, 1, 18, '#c9282d', { max: 84 }); x.restore(); }],
  l_logo: [1400, 2788, 200, 114, (x, w, h) => { x.clearRect(0, 0, w, h); sonne11(x, 100, 42, 40, '#ffc93a'); text(x, 'HELIOS', 100, 97, 40, '#1b2f6b', { dick: 800 }); }],
  l_wussten: [1200, 2904, 400, 167, (x, w, h) => { x.clearRect(0, 0, w, h); spruehen(x, () => { text(x, 'THEY KNEW', w / 2, 72, 100, '#fff6e0', { art: HAND, max: 370 }); x.lineWidth = 9; x.beginPath(); x.moveTo(26, 134); x.bezierCurveTo(130, 118, 260, 146, 376, 126); x.stroke(); for (const [a, l] of [[70, 40], [170, 26], [292, 36]]) x.fillRect(a, 96, 5, l); }, '#fff6e0'); }],
};

// flat stroke facing +z, two triangles
const strich = (f, [x0, y0], [x1, y1], z, d, c, st = S.leucht) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1, u = -(y1 - y0) / l * d / 2, v = (x1 - x0) / l * d / 2; f.quad([x0 + u, y0 + v, z], [x1 + u, y1 + v, z], [x1 - u, y1 - v, z], [x0 - u, y0 - v, z], c, st, [0, 0, 1]); };
const haus = (id) => HAEUSER.find((h) => h.id === id), GLAS = -0.118;

// roller shutter with its box; unten: where it ends, schief: one side hangs lower
function rolltor(f, [x0, x1, y0, y1], unten, farbe, schief = 0) {
  const a = x0 + 0.09, b = x1 - 0.09, n = Math.max(2, Math.round((y1 - unten) / 0.2)), d = (y1 - 0.1 - unten) / n; f.k(x0, x1, y1 - 0.14, y1 + 0.12, 0, 0.2, F(farbe, 0.8), S.lack, 'h', 0.03);
  for (let i = 0; i < n; i++) { const y = unten + i * d, l = (q) => schief * (n - i - q) / n; f.quad([a, y - l(0), 0.05], [b, y, 0.05], [b, y + d * 0.72, 0.075], [a, y + d * 0.72 - l(0.72), 0.075], F(farbe, 1.06), S.lack, [0, 0, 1]); f.quad([a, y + d * 0.72 - l(0.72), 0.075], [b, y + d * 0.72, 0.075], [b, y + d, 0.05], [a, y + d - l(1), 0.05], F(farbe, 0.6), S.lack, [0, 0, 1]); }
  f.stab([a, unten - schief, 0.06], [b, unten, 0.06], 0.07, F(farbe, 0.6), S.metall); f.k((a + b) / 2 - 0.09, (a + b) / 2 + 0.09, unten + 0.02, unten + 0.12, 0.07, 0.12, F('#d8a83c'), S.metall, 'h');
}
// boards nailed across an opening
function bretter(f, x0, x1, y0, y1, r, n) {
  for (let i = 0; i < n; i++) { const y = y0 + (i + 0.5) * (y1 - y0) / n, s = (r() - 0.5) * 0.3, z = 0.07 + (i % 2) * 0.045, h = 0.13 + r() * 0.05, a = x0 - 0.12 - r() * 0.2, b = x1 + 0.12 + r() * 0.2; f.mit(eul((a + b) / 2, y, z, 0, 0, s / (b - a) * 2), () => { f.k(-(b - a) / 2, (b - a) / 2, -h, h, 0, 0.045, F(['#c08a52', '#a87440', '#d0a066'][i % 3]), S.stoff, 'h'); for (const q of [-1, 1]) strich(f, [q * ((b - a) / 2 - 0.13), 0], [q * ((b - a) / 2 - 0.09), 0], 0.047, 0.04, F(EISEN), S.metall); }); }
}
// golden cracks in a pane, running out from one hole that shows the violet behind it
function sprung(f, x, y, R, r, [x0, x1, y0, y1]) {
  const n = 9, G = F(GOLD, 1.1), P = []; const klem = (p) => [Math.min(x1 - 0.12, Math.max(x0 + 0.12, p[0])), Math.min(y1 - 0.12, Math.max(y0 + 0.14, p[1]))];
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + r() * 0.4, k = 0.24 + r() * 0.22, W = [[x + Math.cos(a) * k, y + Math.sin(a) * k]]; for (let j = 1; j < 4; j++) { const e = a + (r() - 0.5) * 0.7, q = k + (R - k) * j / 3 * (0.75 + r() * 0.4); W.push([x + Math.cos(e) * q * 1.25, y + Math.sin(e) * q]); } P.push(W.map(klem)); }
  for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], z = GLAS + 0.012; f.dreieck([x, y, z - 0.006], [...p[0], z - 0.006], [...q[0], z - 0.006], F('#4a16a8', 0.8), S.leucht, [0, 0, 1]); strich(f, p[0], q[0], z, 0.045, G); for (let j = 0; j < 3; j++) strich(f, p[j], p[j + 1], z, 0.036 - j * 0.009, G); if (i % 2) strich(f, p[1], q[1], z, 0.02, G); }
}

function zustaende(ort) {
  const { zelle, bilder, bewegt: b, dunst } = ort;
  for (const h of HAEUSER) {
    const z = ZUSTAND[h.id]; if (!z || h.kulisse) continue; const l = lage(h), f = zelle(h.x, h.z), r = lcg(h.id.charCodeAt(0) * 7 + h.id.length + h.w * 3 | 0), M = eul(h.x, 0, h.z, l.a);
    const bild = (name, x, y, b2, h2, schief = 0, z2 = GLAS) => bilder.push({ name, m: M.clone(), x, y, z: z2, b: b2, h: h2, schief }), { tuer: [t0, t1], fenster } = oeffnungen(h), tm = (t0 + t1) / 2, W = fenster.map(([a, c]) => [a, c, 0.65, 3.05]);
    if (h.offen || h.durch) continue;
    f.mit(M, () => b.mit(M, () => {
      auslage(f, b, h, r);
      if (z === 'offen' && h.laden !== 'helios') bild('l_auf', tm - 0.1, 2.0, 0.62, 0.28, 0.05, -0.345);
      if (z === 'geschlossen' && h.laden !== 'lager') { W.forEach((q, i) => rolltor(f, q, 0.71, i ? '#7f8aa8' : '#8a93b4')); bild('l_zu', tm, 1.95, 0.8, 0.36, -0.06, -0.345); }
      if (z === 'halb') { rolltor(f, W[0], 1.75, '#7f8fa8', 0.22); rolltor(f, W[1], 0.7, '#8a93a8'); bild('l_zu', tm, 1.95, 0.8, 0.36, 0.08, -0.345); }
      if (z === 'verlassen') { W.forEach(([a, c]) => { for (let x = a + 0.55, i = 0; x < c - 0.4; x += 0.75 + r() * 0.5, i++) if (r() < 0.8) bild('l_zeitung', x, 1.2 + r() * 1.1, 0.85 + r() * 0.35, 0.62 + r() * 0.2, (r() - 0.5) * 0.5, GLAS + 0.002 * i); }); bild('l_zeitung', tm, 1.5, 1.0, 0.8, 0.1, -0.345); bild('l_zu', tm, 2.15, 0.7, 0.32, -0.12, -0.34); for (let i = 0; i < 5; i++) f.in(t0 - 1 + i * 0.7 + r() * 0.4, BORD + 0.012, 0.3 + r() * 0.5, r() * 6, () => f.quad([-0.16, 0, -0.11], [0.16, 0.02, -0.11], [0.16, 0, 0.11], [-0.16, 0.015, 0.11], F('#e6dcc4'), S.stoff, [0, 1, 0])); }
      if (z === 'barrikadiert') { W.forEach(([a, c]) => bretter(f, a, c, 0.8, 2.95, r, 6)); bretter(f, t0, t1, 0.5, 2.6, r, 5); f.k(tm - 0.8, tm + 0.8, 1.35, 1.95, 0.17, 0.2, F('#e8c890'), S.stoff, 'h'); bild('l_zu', tm, 1.65, 1.2, 0.46, 0.04, 0.205); f.in(W[0][1] - 0.4, BORD, 0.75, 0.4, () => { for (let i = 0; i < 4; i++) f.in(0, i * 0.055, 0, (i % 2) * 0.12, () => f.k(-0.9, 0.9, 0, 0.05, -0.13, 0.13, F(i % 2 ? '#c08a52' : '#a87440'), S.stoff, 'u')); }); }
      if (z === 'evakuiert') {   // things dropped on the way out
        bild('l_evak', t1 + 0.35, 1.75, 0.52, 0.6, 0.03, 0.155); bild('l_evak', (W[0][0] + W[0][1]) / 2 + 0.6, 1.95, 0.6, 0.69, -0.06); f.quad([t0 - 0.35, 1.0, 0.2], [t1 + 0.3, 0.82, 0.24], [t1 + 0.3, 0.92, 0.24], [t0 - 0.35, 1.1, 0.2], F('#f5b731'), S.stoff, [0, 0, 1]); for (let i = 0; i < 6; i++) { const p = (k, e) => [t0 - 0.35 + k * 2.35, 1.0 - k * 0.18 + e, 0.206 + k * 0.04]; f.quad(p(i / 6 + 0.02, 0), p(i / 6 + 0.08, 0), p(i / 6 + 0.11, 0.1), p(i / 6 + 0.05, 0.1), F(EISEN), S.stoff, [0, 0, 1]); }   // AEGIS tape
        const T = { friseur: [['tuecher', 3], ['tiegel'], ['dose', PETROL]], apotheke: [['packung', ROT], ['packung', PETROL], ['packung', '#2f5fb0'], ['glas']], cafe: [['tasse'], ['tuete', '#5f8a6a'], ['croissant']] }[h.laden] || [];
        T.forEach(([n, e], i) => f.mit(eul(tm - 0.6 + i * 0.55, BORD + 0.07 + (i % 2) * 0.03, 0.55 + (i * 0.37 % 0.8), i * 1.3, 0, i % 2 ? 1.5 : 0.1), () => DING[n](f, S.stoff, r, e))); for (let i = 0; i < 5; i++) f.in(tm - 1.2 + r() * 2.6, BORD + 0.012 + i * 0.002, 0.2 + r() * 1.3, r() * 6, () => f.quad([-0.15, 0, -0.1], [0.15, 0.02, -0.1], [0.15, 0, 0.1], [-0.15, 0.015, 0.1], F('#f2ead8'), S.stoff, [0, 1, 0]));
      }
      if (z === 'riss') {
        W.forEach((q, i) => { const x = q[0] + (q[1] - q[0]) * (i ? 0.32 : 0.62), y = i ? 1.6 : 1.8; sprung(f, x, y, 1.75, r, q); const p = new THREE.Vector3(x, y, 0.25).applyMatrix4(M); dunst.schein(p.x, p.y, p.z, 2.1, '#6a2cc8'); dunst.schein(p.x, 0.4, p.z + 0.4, 1.7, '#4a1c9a');
          for (let j = 0; j < 9; j++) { const u = x + (r() - 0.5) * 1.8, v = y + (r() - 0.5) * 1.3, t = 0.15 + r() * r() * 1.1, s = 0.06 + r() * 0.11; b.weg(B.schweben, j * 1.3 + i, (r() - 0.5) * 0.8, 0.06, [u, v, t], () => b.mit(eul(u, v, t, r() * 6, r() * 2, r() * 6), () => { for (const e of [1, -1]) b.dreieck([-s, -s * 0.7, 0], [s * 1.1, -s * 0.3, 0], [0.02, s * 1.3, 0], F(e > 0 ? '#bfe8f4' : '#8a6af0'), S.lack, [0, 0, e]); strich(b, [-s, -s * 0.7], [s * 1.1, -s * 0.3], 0.004, 0.018, F(GOLD)); strich(b, [s * 1.1, -s * 0.3], [0.02, s * 1.3], 0.004, 0.018, F(GOLD)); })); } });
      }
    }));
    // notices of single shops
    if (h.id === 'buch') { bild('l_lesung', W[1][1] - 0.42, 2.0, 0.6, 0.66, 0.03); bild('l_lesung', tm - 0.1, 1.5, 0.5, 0.55, -0.04, -0.345); }
    if (h.id === 'musik') { bild('l_konzert', W[0][0] + 0.45, 2.0, 0.62, 0.68, -0.03); bild('l_konzert', W[1][1] - 0.45, 1.95, 0.62, 0.68, 0.04); }
    if (h.id === 'eck') { bild('l_socke', tm - 0.05, 1.5, 0.8, 0.35, -0.05, -0.345); f.in(h.x + 0.9, BORD + 0.02, h.z - tm + 1.1, 0.7, () => f.mit(eul(0, 0, 0, 0.4, -Math.PI / 2), () => DING.socke(f, S.stoff, r))); }
    if (h.id === 'q1') { bild('l_medizin', W[0][0] + 0.5, 1.9, 0.75, 0.82, 0.03); bild('l_medizin', W[1][1] - 0.6, 1.9, 0.75, 0.82, -0.04); f.mit(M, () => { for (const y of [4.8, 5.7]) f.stab([0.7, y, 0], [0.7, y, 0.4], 0.05, F(EISEN), S.metall); f.in(0.7, 4.55, 0.95, Math.PI / 2, () => { f.k(-0.22, 0.22, 0, 1.3, -0.08, 0.08, F('#14574a'), S.lack, '', 0.04); f.k(-0.62, 0.62, 0.43, 0.87, -0.075, 0.075, F('#14574a'), S.lack, '', 0.04); for (const s of [0, Math.PI]) f.in(0, 0, 0, s, () => { f.k(-0.1, 0.1, 0.12, 1.18, 0.08, 0.1, F('#2fe08f'), S.leucht, 'h'); f.k(-0.5, 0.5, 0.55, 0.75, 0.08, 0.1, F('#2fe08f'), S.leucht, 'h'); }); }); }); }
    if (h.id === 'n1') f.mit(M, () => { for (const y of [4.9, 5.9]) f.stab([0.8, y, 0], [0.8, y, 0.4], 0.05, F(EISEN), S.metall); f.in(0.8, 5.4, 1.05, Math.PI / 2, () => { f.k(-0.65, 0.65, -0.75, 0.75, -0.09, 0.09, F('#33246a'), S.lack, '', 0.08); for (const s of [0, Math.PI]) f.in(0, 0, 0.1, s, () => f.in(0, 0, s ? 0.2 : 0, 0, () => eule(f))); }); });   // the violet owl
    if (h.id === 'e2') f.mit(M, () => { f.in(t1 + 0.55, BORD, 0.42, 0, () => DING.reifen(f, S.stoff, r, 6)); });
  }
}
const ROT = '#d9432c', PETROL = '#1f8f92';
function eule(f) { f.mit(eul(0, 0, 0, 0, Math.PI / 2), () => { f.zyl(0, 0, 0, 0.02, 0.46, 0.46, 16, F('#8a5ae0'), S.lack); for (const s of [-1, 1]) { f.zyl(s * 0.19, -0.1, 0.02, 0.05, 0.18, 0.18, 12, F('#f5e663'), S.leucht); f.zyl(s * 0.17, -0.1, 0.05, 0.06, 0.08, 0.08, 8, F('#1a1030'), S.lack); } }); for (const s of [-1, 1]) f.dreieck([s * 0.42, 0.62, 0.01], [s * 0.12, 0.42, 0.01], [s * 0.45, 0.2, 0.01], F('#8a5ae0'), S.lack, [0, 0, 1]); f.dreieck([-0.07, 0.02, 0.05], [0.07, 0.02, 0.05], [0, -0.14, 0.05], F('#f28a1e'), S.lack, [0, 0, 1]); }

// ---- things on the pavement, built round their own place (LADEN_D in brooklynplan.js)
const GROSS = {
  roller(f, b, d, p, bild) {   // delivery scooter of the pizzeria
    const R = F(ROT), D = F('#24222e'), rad = (x) => f.mit(eul(x, 0.21, 0, 0, Math.PI / 2), () => { f.zyl(0, 0, -0.06, 0.06, 0.21, 0.21, 12, D, S.stoff, 'ou'); f.zyl(0, 0, -0.07, 0.07, 0.11, 0.11, 7, F('#c9d0da'), S.metall, 'ou'); });
    rad(-0.55); rad(0.62); f.k(-0.8, -0.1, 0.32, 0.66, -0.17, 0.17, R, S.lack, '', 0.1); f.k(-0.2, 0.45, 0.2, 0.3, -0.16, 0.16, R, S.lack); f.mit(eul(0.45, 0.24, 0, 0, 0, 0.22), () => { f.k(-0.05, 0.05, 0, 0.72, -0.2, 0.2, R, S.lack, '', 0.04); f.k(0.05, 0.06, 0.1, 0.4, -0.09, 0.09, F('#fff0d2'), S.lack); }); f.k(0.42, 0.82, 0.38, 0.46, -0.09, 0.09, R, S.lack);
    f.stab([0.31, 0.94, -0.3], [0.31, 0.94, 0.3], 0.04, D, S.metall); f.kugel(0.37, 0.88, 0, 0.1, 6, F('#ffe9b0'), S.leucht); f.k(-0.72, -0.12, 0.66, 0.76, -0.14, 0.14, D, S.stoff); f.stab([-0.1, 0.24, 0.1], [-0.16, 0, 0.28], 0.03, D, S.metall);
    f.k(-0.95, -0.45, 0.78, 1.26, -0.25, 0.25, F('#fff0d2'), S.lack, '', 0.04); f.k(-0.96, -0.44, 1.14, 1.2, -0.26, 0.26, F('#2f8a4a'), S.lack); for (const s of [0, Math.PI]) f.in(-0.7, 0.96, 0, s, () => { f.dreieck([-0.13, 0.11, 0.254], [0.13, 0.11, 0.254], [0, -0.14, 0.254], F('#ffbf42'), S.lack, [0, 0, 1]); f.k(-0.14, 0.14, 0.09, 0.14, 0.25, 0.262, F('#c9782c'), S.lack, 'h'); for (const [x, y] of [[-0.05, 0.05], [0.05, 0.03], [0, -0.05]]) f.k(x - 0.02, x + 0.02, y - 0.02, y + 0.02, 0.254, 0.262, F(ROT), S.lack, 'h'); });
    f.in(-1.15, 0, 0.5, 0.5, () => { f.k(-0.22, 0.22, 0, 0.055, -0.22, 0.22, F('#e8c890'), S.stoff, 'u'); }); f.kugel(0.3, 1.05, 0.28, 0.13, 7, F('#ffd23a'), S.lack, 0.85);   // helmet on the handlebar
  },
  tafel(f, b, d, p) {   // chalk board of Brick & Bean
    for (const s of [0, Math.PI]) f.in(0, 0, 0, s, () => f.mit(eul(0, 0, 0.24, 0, -0.22), () => { f.k(-0.32, 0.32, 0.04, 1.02, -0.02, 0.02, F('#8a5230'), S.holz); f.quad([-0.27, 0.12, 0.022], [0.27, 0.12, 0.022], [0.27, 0.96, 0.022], [-0.27, 0.96, 0.022], F('#1f2c30'), S.putz, [0, 0, 1]); const W = F('#fff4dc'), st = (P, c = W, q = 0.018) => { for (let i = 0; i + 1 < P.length; i++) strich(f, P[i], P[i + 1], 0.026, q, c); };
      st([[-0.1, 0.72], [-0.07, 0.56], [0.06, 0.56], [0.09, 0.72], [-0.1, 0.72]]); st([[0.09, 0.69], [0.15, 0.66], [0.07, 0.6]]); for (const x of [-0.05, 0.04]) st([[x, 0.77], [x + 0.025, 0.81], [x - 0.01, 0.85], [x + 0.02, 0.9]], F('#ffc63e')); for (const [y, l] of [[0.46, 0.2], [0.37, 0.15], [0.28, 0.18]]) { st([[-0.21, y], [-0.21 + l, y]], W, 0.026); st([[0.12, y], [0.2, y]], F('#ffc63e'), 0.03); } st([[-0.2, 0.19], [0.2, 0.19]], F('#ff8a8a')); })); },
  kuehl(f, b, d, p, bild, schild) {   // drinks fridge of the bodega
    f.k(-0.95, 0.95, 0, 2.2, -0.36, 0.3, F('#24304e'), S.lack, 'uh', 0.04); f.quad([-0.88, 0.14, 0.302], [0.88, 0.14, 0.302], [0.88, 1.86, 0.302], [-0.88, 1.86, 0.302], F('#8fd8f0', 0.5), S.leucht, [0, 0, 1]); f.k(-0.9, 0.9, 1.92, 2.14, 0.3, 0.33, F('#ff5a9a', 0.9), S.leucht, 'h'); schild('fizzy', 0, 2.03, 0.336, 1.76, 0.2);
    for (let j = 0; j < 4; j++) { const y = 0.16 + j * 0.43; f.k(-0.88, 0.88, y - 0.03, y, 0.3, 0.34, F('#dfe8f0'), S.lack, 'h'); for (let i = 0; i < 9; i++) { if ((i * 5 + j * 3) % 7 === 0) continue; const x = -0.78 + i * 0.195, c = ['#ff5a3a', '#ffc63e', '#3fc88a', '#5a8af0', '#ff7ab8'][(i / 2 + j * 2 | 0) % 5], h = j % 2 ? 0.2 : 0.29; f.k(x - 0.055, x + 0.055, y, y + h, 0.305, 0.34, F(c, 0.8), S.leucht, 'hulr'); if (h > 0.25) f.k(x - 0.02, x + 0.02, y + h, y + h + 0.07, 0.305, 0.335, F('#fff0d2', 0.8), S.leucht, 'hulro'); } }
    for (const x of [-0.92, 0, 0.92]) f.k(x - 0.035, x + 0.035, 0.1, 1.9, 0.3, 0.38, F('#3a4a70'), S.lack, 'h'); for (const x of [-0.08, 0.08]) f.k(x - 0.015, x + 0.015, 0.8, 1.3, 0.38, 0.42, F('#e6ecf4'), S.metall); },
  generator(f, b, d, p, bild) {
    const w = F('#eef3f8'), n = F('#1b2f6b'), G = F('#ffc93a'); f.k(-1, 1, 0.1, 1.22, -0.45, 0.45, w, S.lack, 'u', 0.13); for (const x of [-0.75, 0.75]) f.k(x - 0.14, x + 0.14, 0, 0.12, -0.4, 0.4, n, S.lack, 'u'); f.k(-1.01, 1.01, 0.22, 0.36, -0.46, 0.46, n, S.lack); f.k(-0.94, 0.94, 1.22, 1.27, -0.3, 0.3, n, S.lack, 'u', 0.03);
    for (let i = 0; i < 5; i++) f.k(0.42, 0.86, 0.5 + i * 0.11, 0.55 + i * 0.11, 0.45, 0.462, n, S.lack, 'h'); f.k(0.42, 0.86, 1.06, 1.11, 0.45, 0.465, F('#42e8da'), S.leucht, 'h'); f.k(-0.6, -0.1, 1.27, 1.4, -0.12, 0.12, n, S.lack, 'u', 0.04); bild('l_logo', -0.28, 0.78, 0.456, 1.1, 0.63);
    f.in(0, 0, 0, Math.PI, () => bild('l_logo', 0, 0.78, 0.456, 1.1, 0.63)); let v = [0.98, 0.2, 0.1]; for (const q of [[1.12, 0.05, 0.16], [1.45, 0.03, 0.24], [1.9, 0.03, -0.1], [2.6, 0.03, -0.5], [3.1, 0.05, -0.82]]) { f.stab(v, q, 0.045, G, S.stoff); v = q; }
    b.in(0, 0, 0, 0, () => b.weg(B.blinken, 0.2, 0.8, 0, [0, 0, 0], () => b.k(-0.9, -0.78, 1.0, 1.08, 0.45, 0.47, F('#6aff9a'), S.leucht, 'h'))); },
  plan(f, b, d, p, bild) {   // digital city map
    const n = F('#1b2f6b'), H = (c, k = 1) => F(c, k), q = (x0, x1, y0, y1, c, z = 0.105) => f.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], c, S.leucht, [0, 0, 1]); f.k(-0.52, 0.52, 0, 2.2, -0.1, 0.09, n, S.lack, 'u', 0.05); f.k(-0.6, 0.6, 0, 0.12, -0.18, 0.18, F('#eef3f8'), S.lack, 'u', 0.03); f.k(-0.52, 0.52, 0.14, 0.62, 0.09, 0.105, F('#eef3f8'), S.lack, 'h'); bild('l_logo', 0, 0.38, 0.11, 0.72, 0.41);
    q(-0.45, 0.45, 0.68, 2.08, H('#12406a', 0.9), 0.095); q(0.27, 0.45, 0.68, 1.86, H('#1f8fc0', 0.9), 0.098); q(-0.45, 0.45, 1.9, 2.08, H('#ffc93a', 0.95), 0.1);
    for (const [x0, x1, y0, y1] of [[-0.02, 0.05, 0.68, 1.88], [-0.45, 0.27, 1.5, 1.56], [-0.45, 0.2, 1.05, 1.1], [-0.28, -0.23, 0.68, 1.88]]) q(x0, x1, y0, y1, H('#7fd8f0', 0.75), 0.101); for (const [x, y, w, h] of [[-0.42, 1.6, 0.11, 0.2], [-0.2, 1.62, 0.15, 0.16], [-0.42, 1.16, 0.12, 0.26], [-0.2, 1.14, 0.14, 0.1], [0.08, 1.16, 0.12, 0.28], [-0.2, 0.76, 0.15, 0.2], [0.08, 0.74, 0.14, 0.24]]) q(x, x + w, y, y + h, H('#2f74a8', 0.85), 0.1);
    for (const [x, y] of [[0.13, 0.9], [-0.35, 1.7]]) q(x - 0.03, x + 0.03, y - 0.03, y + 0.03, H('#ffc93a'), 0.108); b.weg(B.blinken, 0, 0.7, 0, [0, 0, 0], () => { b.k(-0.035, 0.065, 1.27, 1.37, 0.1, 0.112, F('#ff4a3a'), S.leucht, 'h'); }); const e = new THREE.Vector3(0, 1.4, 0.5).applyMatrix4(p); d.schein(e.x, e.y, e.z, 1.2, '#1f5a86'); },
  behaelter(f, b, d, p, bild) {   // transport container, one corner burst from the inside
    const w = F('#e6ecf2'), n = F('#1b2f6b'); f.k(-1.1, 1.1, 0.1, 1.2, -0.6, 0.6, w, S.lack, 'u', 0.09); for (const x of [-1, -0.35, 0.35]) f.k(x - 0.05, x + 0.05, 0.08, 1.24, -0.64, 0.64, n, S.lack, 'u', 0.02); for (const x of [-0.8, 0.8]) f.k(x - 0.2, x + 0.2, 0, 0.12, -0.55, 0.55, F(EISEN), S.metall, 'u'); bild('l_logo', 0, 0.72, 0.606, 0.62, 0.36);
    const z = 0.608, P = [[0.5, 0.62], [0.62, 1.02], [0.72, 0.82], [0.92, 1.16], [0.95, 0.8], [1.06, 0.66], [0.9, 0.52], [0.96, 0.3], [0.74, 0.46], [0.6, 0.3]], M = [0.78, 0.7]; for (let i = 0; i < P.length; i++) { const a = P[i], e = P[(i + 1) % P.length]; f.dreieck([...M, z], [...a, z], [...e, z], F('#7a34e0', 0.9), S.leucht, [0, 0, 1]); f.stab([...a, z + 0.006], [...e, z + 0.006], 0.03, F(GOLD), S.leucht, 0.012); const o = [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2], g = [o[0] + (o[0] - M[0]) * 0.55, o[1] + (o[1] - M[1]) * 0.55, z + 0.16]; if (i % 2) for (const s of [1, -1]) f.dreieck([...a, z + 0.01], [...e, z + 0.01], g, s > 0 ? w : F('#8a94a8'), S.lack, [0, 0, s]); }
    const q = (x, y, v) => new THREE.Vector3(x, y, v).applyMatrix4(p), e = q(0.8, 0.7, 0.9); d.schein(e.x, e.y, e.z, 1.9, '#7a34d8'); d.schein(e.x, 0.3, e.z, 1.3, '#4a1c9a'); f.k(-1.0, -0.4, 1.24, 1.3, -0.3, 0.3, F('#f5b731'), S.lack, 'u');
    f.in(-0.3, 0.012, 1.35, 0.4, () => papier(f, bild, 'l_papier', 0.42, 0.46)); f.in(0.25, 0.016, 1.7, -0.7, () => papier(f, bild, 'l_papier', 0.42, 0.46)); f.in(-0.85, 0.02, 1.1, 1.3, () => papier(f, bild, 'l_papier', 0.42, 0.46)); },
};
// a sheet lying on the ground, print upwards
const papier = (f, bild, name, b, h) => f.mit(eul(0, 0, 0, 0, -Math.PI / 2), () => bild(name, 0, 0, 0.004, b, h));

function helios(ort) {
  const { zelle, schilder, bilder, bewegt: b, dunst } = ort, am = (id, fn) => { const h = haus(id); if (!h) return; const f = zelle(h.x, h.z), m = eul(h.x, 0, h.z, lage(h).a); f.mit(m, () => b.mit(m, () => fn(f, h))); };
  // cameras: they look along the street, a red eye blinks
  const kamera = (f, x, y, dreh) => { f.k(x - 0.09, x + 0.09, y - 0.12, y + 0.12, 0, 0.05, F('#1b2f6b'), S.lack, 'h'); f.stab([x, y, 0.03], [x, y + 0.02, 0.36], 0.05, F('#c9d0da'), S.metall); const m = eul(x, y + 0.04, 0.4, dreh, 0.22); f.mit(m, () => { f.k(-0.1, 0.1, -0.09, 0.1, -0.2, 0.3, F('#f2f6fa'), S.lack); f.k(-0.13, 0.13, 0.1, 0.125, -0.2, 0.4, F('#1b2f6b'), S.lack); f.mit(eul(0, 0, 0.3, 0, Math.PI / 2), () => f.zyl(0, 0, 0, 0.03, 0.075, 0.075, 7, F('#14121c'), S.lack)); }); b.mit(m, () => b.weg(B.blinken, x, 0.55, 0, [0, 0, 0], () => b.k(-0.09, -0.05, 0.05, 0.085, 0.3, 0.315, F('#ff3b2a'), S.leucht, 'h'))); };
  for (const [id, x, a] of [['eck', 0.35, 0.8], ['buch', 13.9, -0.8], ['eckhaus', 17, -0.6], ['q1', 0.3, 0.7], ['n1', 15.7, -0.7], ['o1', 0.3, 0.8], ['o3', 13.7, -0.6]]) am(id, (f) => kamera(f, x, 3.72, a));
  am('o3', (f, h) => {   // staff entrance: sign, card reader; the badge lies where it was lost
    const [t0, t1] = oeffnungen(h).tuer; schilder.push({ name: 'personal', m: f.m.clone(), x: (t0 + t1) / 2, y: 2.62, z: -0.05, b: 1.45, h: 0.2, neig: 0 }); f.k(t1 + 0.13, t1 + 0.33, 1.15, 1.5, 0.13, 0.2, F('#1b2f6b'), S.lack, 'h', 0.02); f.k(t1 + 0.16, t1 + 0.3, 1.38, 1.44, 0.2, 0.206, F('#42e8da'), S.leucht, 'h');
    const bild = (name, x, y, z, b2, h2) => bilder.push({ name, m: f.m.clone(), x, y, z, b: b2, h: h2 }); f.in(t1 + 1.1, BORD + 0.006, 1.7, 0.6, () => { papier(f, bild, 'l_ausweis', 0.26, 0.29); let v = [0, 0.006, -0.14]; for (const q of [[0.1, 0.006, -0.3], [0.32, 0.006, -0.34], [0.42, 0.006, -0.14], [0.28, 0.006, 0.02], [0.14, 0.006, -0.1]]) { f.stab(v, q, 0.022, F('#42c8c0'), S.stoff, 0.006); v = q; } });
  });
  // what they pasted over, and who noticed
  am('eckhaus', (f, h) => f.in(h.w, 0, 0, Math.PI / 2, () => bilder.push({ name: 'l_warnung', m: f.m.clone(), x: 1.7, y: 1.75, z: 0.03, b: 1.15, h: 1.26, schief: -0.03 })));
  am('q1', (f, h) => { f.in(h.w, 0, -h.d, Math.PI, () => { bilder.push({ name: 'l_wussten', m: f.m.clone(), x: 3.7, y: 2.5, z: 0.03, b: 5, h: 2.1, schief: 0.03 }); }); f.in(0, 0, -h.d, -Math.PI / 2, () => bilder.push({ name: 'l_warnung', m: f.m.clone(), x: 10.6, y: 1.75, z: 0.03, b: 1.1, h: 1.21, schief: 0.05 })); });
  // the sponsor's banner on the corner house, over the posters, readable from the avenue
  am('n1', (f, h) => f.in(h.w, 0, 0, Math.PI / 2, () => { const a = 2.2, e = 12.2, y0 = 2.98, y1 = 4.12, G = F('#ffc93a'), q = (x0, x1, u, v, c, z) => f.quad([x0, u, z], [x1, u, z], [x1, v, z], [x0, v, z], c, S.stoff, [0, 0, 1]); q(a, e, y0, y1, F('#1b2f6b'), 0.05); q(a, e, y0, y0 + 0.07, G, 0.055); q(a, e, y1 - 0.07, y1, G, 0.055); for (const x of [a, e]) f.stab([x, y0 - 0.1, 0.05], [x, y1 + 0.12, 0.05], 0.07, F(EISEN), S.metall); schilder.push({ name: 'sponsor', m: f.m.clone(), x: (a + e) / 2, y: (y0 + y1) / 2, z: 0.062, b: e - a - 0.3, h: 0.94, neig: 0 }); }));
}

function markt(ort) {   // El Market under the railway: fruit on the counters, a scale, strings of peppers, prices in chalk
  const L = LAEDEN_H.find((q) => q.art === 'halle'), V = LADEN_H, o = anLinie(L.z), f = ort.zelle(o.x, o.z), r = lcg(23), y = 1.05;
  f.in(o.x, BORD, o.z, o.a, () => { for (const [q, a, T] of [[V.q0, Math.PI, [['kiste', -3.35, '#f28a1e', 0.1], ['kiste', -2.5, '#d9432c', -0.12], ['waage', -1.75], ['kiste', 2.2, '#8fb83a', 0.06], ['kiste', 3.3, '#ffc63e', -0.1]]], [V.q1, 0, [['kiste', -2.9, '#7a4fc0', 0.1], ['kiste', 2.1, '#f28a1e', -0.1], ['kiste', 3, '#8fb83a', 0.15]]]]) f.in(0, 0, q, a, () => {
    for (const [n, x, c, w = 0] of T) f.in(x, y, -0.18, w, () => { if (n === 'kiste') { DING.kiste(f, WARE, r, c); f.k(-0.13, 0.13, 0.2, 0.38, 0.215, 0.23, F('#1f2c30'), S.putz, 'h'); strich(f, [-0.07, 0.29], [0.07, 0.29], 0.232, 0.05, F('#fff4dc')); return; } f.k(-0.14, 0.14, 0, 0.3, -0.1, 0.1, F('#c9d0da'), S.lack, 'u', 0.03); f.k(-0.1, 0.1, 0.13, 0.27, 0.1, 0.11, F('#fff0d2'), S.leucht, 'h'); strich(f, [0, 0.16], [0.05, 0.25], 0.112, 0.016, F('#d9432c')); f.zyl(0, 0, 0.32, 0.37, 0.12, 0.22, 9, F('#c9d0da'), S.metall); });
    if (!a) return; for (const x of [-3.7, -2.9, 2.7, 3.6]) { f.k(x - 0.01, x + 0.01, 2.2, 3.0, -0.26, -0.24, F('#c08a52'), S.stoff, 'uo'); for (let i = 0; i < 5; i++) f.in(x, 2.72 - i * 0.13, -0.25, i * 1.3, () => f.k(-0.06, 0.06, 0, 0.12, -0.05, 0.05, F(x < 0 ? ['#d9301c', '#f0582c'][i % 2] : '#f4e6c8'), WARE, 'uh')); } }); });
}
function innen(ort) {   // the two shops one can walk through
  const { zelle, dunst, bewegt: b } = ort, r = lcg(12);
  { const h = haus('bodega'), f = zelle(h.x, h.z), M = eul(h.x, 0, h.z, lage(h).a); f.mit(M, () => {   // old till with its drawer open, the shop cat beside it
    f.in(3.0, 1.15, -3.95, 0, () => { const m = F('#a86a34'), g = F('#e0b04a'); f.k(-0.28, 0.28, 0, 0.16, -0.24, 0.24, m, S.lack, '', 0.02); f.k(-0.25, 0.25, 0.03, 0.12, 0.24, 0.42, F('#7a4a24'), S.lack); f.mit(eul(0, 0.16, 0, 0, -0.45), () => { f.k(-0.25, 0.25, 0, 0.3, -0.2, 0.08, m, S.lack, '', 0.03); for (let i = 0; i < 12; i++) f.k(-0.2 + (i % 4) * 0.11, -0.13 + (i % 4) * 0.11, 0.04 + (i >> 2) * 0.085, 0.09 + (i >> 2) * 0.085, 0.08, 0.115, F(i % 5 ? '#fff0d2' : ROT), S.lack, 'hulr'); }); f.k(-0.27, 0.27, 0.42, 0.62, -0.24, -0.1, g, S.metall, '', 0.04); f.k(-0.18, 0.18, 0.46, 0.57, -0.1, -0.09, F('#ffe9b0'), S.leucht, 'h'); });
    f.in(4.45, 1.15, -3.9, -0.7, () => f.mit(new THREE.Matrix4().makeScale(1.25, 1.25, 1.25), () => DING.katze(f, S.stoff))); }); }
  { const h = haus('schmal'), C = cafe(h), M = eul(h.x, 0, h.z, lage(h).a), f = zelle(h.x, h.z), T = 0.91; f.mit(M, () => { const [a, , c] = C.tische; f.in(a[0] - 0.14, T, a[1] + 0.1, 0.4, () => DING.laptop(f, S.stoff)); f.in(c[0] - 0.12, T, c[1] + 0.14, 0.5, () => DING.croissant(f, S.stoff)); f.in(c[0] + 0.1, T, c[1] - 0.24, 2, () => DING.tasse(f, S.stoff)); });
    for (const [x, z] of [C.tische[0], C.tische[2]]) { const p = new THREE.Vector3(x + 0.12, 1.02, z).applyMatrix4(M); dunst.dampf(p.x, p.y, p.z, 0.13, 0.7, 4); } const p = new THREE.Vector3(1.8, 1.7, -9).applyMatrix4(M); dunst.dampf(p.x, p.y, p.z, 0.25, 1.1, 5); }
}

export function baueLaden(ort) {
  const { zelle, bilder, bewegt: b, dunst } = ort;
  zustaende(ort);
  for (const [art, id, x, z, a] of LADEN_D) { const h = haus(id), m = eul(h.x, 0, h.z, lage(h).a).multiply(eul(x, BORD, z, a)), f = zelle(m.elements[12], m.elements[14]), bild = (name, px, py, pz, w, hh) => bilder.push({ name, m: f.m.clone(), x: px, y: py, z: pz, b: w, h: hh }); f.mit(m, () => b.mit(m, () => GROSS[art](f, b, dunst, m, bild, (name, px, py, pz, w, hh) => ort.schilder.push({ name, m: f.m.clone(), x: px, y: py, z: pz, b: w, h: hh, neig: 0 })))); }
  helios(ort); markt(ort); innen(ort);
}
