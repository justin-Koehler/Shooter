// Transit Depot as a picture: walls, gate, sheds, high way, cabin and crane stand on the numbers of brooklynarena.js; the loose things are in
// brooklynarenadinge.js. Everything goes into the map cells south of z = 80, so nothing of it is drawn from Fulton Avenue looking north.
import * as THREE from 'three';
import { S, F, lcg } from './brooklynform.js';
import { BORD } from './brooklynplan.js';
import { ARENA, TOR_A, BUEHNE, KABINE, KRAN, GLEISE_A, GRUBE, stufen } from './brooklynarena.js';
import { text, kreis, eck, HAND } from './brooklynbilder.js';
import { quer } from './brooklynhelden.js';
import { bug, wagenA, entgleist, container, dinge } from './brooklynarenadinge.js';

const PI = Math.PI, ZIEGEL = '#c95742', STEIN = '#ead6b6', PETROL = '#176064', GELB = '#f0a92a', DUNKEL = '#23262f', CREME = '#f7e9cb', ROT = '#c5352b', WARM = '#ffca86', STAHL = '#8d97a4';

// this module owns x 1824..2047, y 2048..2559 of the shared sheet
export const BILDER_ARENA = {
  ar_name: [1824, 2048, 128, 40, (x, w, h) => { x.fillStyle = '#f7e9cb'; x.fillRect(0, 0, w, h); text(x, 'MORENO', w / 2, h / 2 + 2, 36, '#23262f', { max: 116 }); }],
  ar_mia: [1824, 2090, 112, 140, (x, w, h) => {   // crayon: a train, a tall yellow man, a small girl with a comic
    x.fillStyle = '#fffaf0'; x.fillRect(0, 0, w, h); const l = (P, f, d) => { x.strokeStyle = f; x.lineWidth = d; x.lineCap = x.lineJoin = 'round'; x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); };
    kreis(x, 92, 20, 12, '#ffc42e'); x.fillStyle = '#d6322c'; x.fillRect(8, 40, 70, 30); for (const u of [14, 32, 50]) { x.fillStyle = '#bfe3f2'; x.fillRect(u, 46, 13, 12); } for (const u of [22, 62]) kreis(x, u, 73, 6, '#2a2733'); l([[4, 80], [108, 81]], '#8a8f98', 3);
    for (const [u, y, s, c] of [[42, 92, 1, '#f0a92a'], [76, 104, 0.6, '#8f3fa0']]) { l([[u, y], [u, y + 20 * s]], c, 11 * s); l([[u - 14 * s, y + 3], [u + 14 * s, y + 3]], c, 4); l([[u - 6 * s, y + 33 * s], [u, y + 20 * s], [u + 6 * s, y + 33 * s]], c, 4); kreis(x, u, y - 9 * s, 8 * s, '#b9764a'); } l([[56, 96], [68, 106]], '#b9764a', 3); text(x, 'PAPA + MIA', w / 2, 14, 20, '#2f7fc0', { art: HAND, max: 72 }); }],
  ar_helios: [1938, 2090, 108, 108, (x, w, h) => { x.fillStyle = '#16295f'; x.fillRect(0, 0, w, h); kreis(x, 54, 44, 17, '#ffd86a'); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.2832 - 1.57; kreis(x, 54 + Math.cos(a) * 28, 44 + Math.sin(a) * 28, 3.4, '#ffd86a'); } text(x, 'HELIOS', 54, 90, 28, '#fff4d8', { max: 96 }); }],
  ar_zettel: [1824, 2234, 112, 140, (x, w, h) => { x.fillStyle = '#ffe9a6'; x.fillRect(0, 0, w, h); ['Gabe –', 'your locker', 'stays yours.', 'Come back.', '– the crew'].forEach((t, i) => text(x, t, w / 2, 20 + i * 25, 22, i === 4 ? '#c4322c' : '#2a2233', { art: HAND, max: 100 })); }],
  ar_aegis: [1938, 2202, 108, 44, (x, w, h) => { x.fillStyle = '#c4322c'; x.fillRect(0, 0, w, h); text(x, 'AEGIS', w / 2, h / 2 + 2, 40, '#fff', { max: 98 }); }],
  ar_tonnen: [1938, 2250, 108, 60, (x, w, h) => { x.fillStyle = '#23262f'; x.fillRect(0, 0, w, h); text(x, '20 TONS', w / 2, h / 2 + 2, 48, '#f7b524', { max: 98 }); }],
  ar_grube: [1824, 2380, 222, 60, (x, w, h) => { x.clearRect(0, 0, w, h); text(x, 'PIT 2 CLOSED', w / 2, h / 2 + 2, 60, '#f7b524', { max: 214 }); }],
  ar_dienst: [1824, 2444, 112, 114, (x, w, h) => { x.fillStyle = '#f3ecd9'; x.fillRect(0, 0, w, h); x.fillStyle = '#176064'; x.fillRect(0, 0, w, 26); text(x, 'LAST SHIFT', w / 2, 15, 24, '#fff', { max: 100 }); ['ORTIZ  06:00', 'MORENO  18:42', 'PARK  22:00'].forEach((t, i) => text(x, t, w / 2, 44 + i * 24, 18, i === 1 ? '#c4322c' : '#2a2233', { max: 102 })); }],
};

const M4 = (x, y, z, a) => new THREE.Matrix4().makeRotationY(a).setPosition(x, y, z);
export const ring = (f, x, y, z, r = 0.26) => { for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI, e = (i + 1) / 8 * 2 * PI; f.stab([x + Math.cos(a) * r, y + Math.sin(a) * r, z], [x + Math.cos(e) * r, y + Math.sin(e) * r, z], 0.08, F('#f2b134'), S.metall); } f.k(x - 0.05, x + 0.05, y + r, y + r + 0.2, z - 0.05, z + 0.05, F('#f2b134'), S.metall); };
// window of small panes in a wall that looks to +z: warm (hell > 0) or dark glass, stone sill and lintel
function sprossen(f, a, b, u, o, nx, ny, hell, r) {
  const c = F('#24535a'), w = (b - a) / nx, h = (o - u) / ny;
  f.quad([a, u, 0.02], [b, u, 0.02], [b, o, 0.02], [a, o, 0.02], hell ? F(WARM, 0.55 * hell) : F('#4f7f98'), hell ? S.leucht : S.glas, [0, 0, 1]);
  if (hell) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const k = r(); if (k < 0.34) f.quad([a + i * w, u + j * h, 0.025], [a + (i + 1) * w, u + j * h, 0.025], [a + (i + 1) * w, u + (j + 1) * h, 0.025], [a + i * w, u + (j + 1) * h, 0.025], F(k < 0.1 ? '#3c4a6a' : '#ffe2ae', (k < 0.1 ? 0.35 : 0.72) * hell), S.leucht, [0, 0, 1]); }
  for (let i = 0; i <= nx; i++) f.k(a + i * w - 0.04, a + i * w + 0.04, u, o, 0.02, 0.09, c, S.lack, 'hou'); for (let j = 0; j <= ny; j++) f.k(a, b, u + j * h - 0.04, u + j * h + 0.04, 0.02, 0.1, c, S.lack, 'hlr');
  f.k(a - 0.2, b + 0.2, u - 0.24, u, 0, 0.26, F(STEIN), S.stein, 'h'); f.k(a - 0.25, b + 0.25, o, o + 0.38, 0, 0.18, F(STEIN, 1.04), S.stein, 'h');
}
function lampe(f, d, x, y, z = 0) { f.stab([x, y + 0.5, z], [x, y + 0.55, z + 0.8], 0.06, F(DUNKEL), S.metall); f.zyl(x, z + 0.8, y, y + 0.32, 0.42, 0.12, 12, F(ROT), S.lack, 'o'); f.zyl(x, z + 0.8, y + 0.02, y + 0.05, 0.37, 0.37, 12, F('#ffd28a'), S.leucht, 'u'); }
const lisene = (f, x, b, h, t = 0.2) => { f.k(x - b / 2, x + b / 2, 0, h, 0, t, F(ZIEGEL, 1.05), S.ziegel, 'hu'); f.k(x - b / 2 - 0.1, x + b / 2 + 0.1, 0, 1, 0, t + 0.1, F(STEIN, 0.9), S.stein, 'hu'); f.k(x - b / 2 - 0.08, x + b / 2 + 0.08, h - 0.5, h - 0.2, 0, t + 0.08, F(STEIN), S.stein, 'h'); };

function westwand(f, r, dunst, bilder) {   // looks at the morning side: the only wall in full sun
  const A = ARENA, L = A.z1 - A.z0, n = 8, w = L / n;
  f.in(A.x0, 0, A.z1, PI / 2, () => {
    f.quad([0, 0, 0], [L, 0, 0], [L, A.h, 0], [0, A.h, 0], F(ZIEGEL), S.ziegel, [0, 0, 1]); f.k(0, L, 0, 0.75, 0, 0.08, F(STEIN, 0.85), S.stein, 'hu');
    for (let i = 0; i <= n; i++) if (i !== 1) lisene(f, Math.min(L - 0.35, Math.max(0.35, i * w)), 0.7, A.h);
    for (let i = 2; i < n; i++) { const m = (i + 0.5) * w; if (i === 6 || i === 5) continue; sprossen(f, m - 1.8, m + 1.8, 1.75, 3.85, 5, 3, i % 3 === 1 ? 0 : 1, r); }
    f.k(-0.1, L + 0.1, A.h - 0.02, A.h + 0.24, -0.8, 0.26, F(STEIN, 1.06), S.stein, 'u', 0.06);
    for (const [i, n] of [[2, 'festival'], [4, 'helios2'], [7, 'second']]) bilder.push({ name: n, m: f.m.clone(), x: i * w, y: 2.2, z: 0.215, b: 0.6, h: 0.9, schief: 0.03 });
  });
  f.quad([17.95, 0, A.z0], [17.95, 0, A.z1], [17.95, A.h, A.z1], [17.95, A.h, A.z0], F(ZIEGEL, 0.9), S.ziegel, [-1, 0, 0]);
}

function tor(f, schilder) {
  const T = TOR_A, seiten = [[30, T.z0, PI, 30], [17.95, T.z1, 0, 17.95]];
  for (const [x, z, a, o] of seiten) f.in(x, 0, z, a, () => { const u = (q) => Math.abs(q - o), [a0, a1] = [u(T.x0), u(T.x1)].sort((p, q) => p - q), w = 30 - 17.95;
    for (const [p, q] of [[0, a0], [a1, w]]) { f.quad([p, 0, 0], [q, 0, 0], [q, T.oben, 0], [p, T.oben, 0], F(ZIEGEL), S.ziegel, [0, 0, 1]); f.k(p, q, 0, 1.1, 0, 0.14, F(STEIN, 0.9), S.stein, 'hu'); for (const y of [2.6, 4.3, 6]) f.k(p, q, y, y + 0.32, 0, 0.09, F(STEIN), S.stein, 'h'); }
    f.k(a0 - 0.3, a1 + 0.3, T.h, T.h + 0.22, -0.3, 0.3, F(PETROL, 1.5), S.lack, 'h'); f.k(a0 - 0.3, a1 + 0.3, T.oben - 0.3, T.oben - 0.08, -0.3, 0.3, F(PETROL, 1.5), S.lack, 'h'); f.k(a0 - 0.2, a1 + 0.2, T.h + 0.2, T.oben - 0.28, -0.3, 0.14, F(PETROL), S.lack, 'hou');
    schilder.push({ name: 'transit', m: f.m.clone(), x: (a0 + a1) / 2, y: (T.h + T.oben) / 2 - 0.02, z: 0.16, b: 7.9, h: 1.25, neig: 0 });
    for (const p of [a0 + 0.12, a1 - 0.12]) f.k(p - 0.14, p + 0.14, 0, T.h, -0.32, 0.06, F(PETROL, 1.2), S.lack, 'uo'); });
  for (const [x, s] of [[T.x0, 1], [T.x1, -1]]) f.quad([x, 0, T.z0], [x, 0, T.z1], [x, T.h, T.z1], [x, T.h, T.z0], F(ZIEGEL, 0.85), S.ziegel, [s, 0, 0]);
  f.k(17.8, T.x0 + 0.15, T.oben, T.oben + 0.3, T.z0 - 0.2, T.z1 + 0.2, F(STEIN, 1.06), S.stein, '', 0.07); f.k(T.x1 - 0.15, 30.1, T.oben, T.oben + 0.3, T.z0 - 0.2, T.z1 + 0.2, F(STEIN, 1.06), S.stein, '', 0.07);
  for (const x of [18.95, 29]) { f.zyl(x, 74.8, T.oben + 0.3, T.oben + 0.55, 0.22, 0.14, 10, F(DUNKEL), S.metall); f.kugel(x, T.oben + 0.86, 74.8, 0.36, 10, F('#ffdba0', 0.9), S.leucht); }
  // the shutter, rolled up behind the girder, its last slats still showing
  f.mit(new THREE.Matrix4().makeRotationZ(-PI / 2).setPosition(T.x0, 0, 0), () => f.zyl(-T.oben + 0.3, T.z1 + 0.62, 0.3, T.x1 - T.x0 - 0.3, 0.5, 0.5, 14, F(STAHL), S.lack, 'ou')); ring(f, 24, 6, 75.6);
  f.quad([29.4, 0, 72], [29.4, 0, T.z0], [29.4, T.oben, T.z0], [29.4, T.oben, 72], F(ZIEGEL), S.ziegel, [-1, 0, 0]); f.quad([30, 0, 72], [30, 0, T.z1], [30, T.oben, T.z1], [30, T.oben, 72], F(ZIEGEL), S.ziegel, [1, 0, 0]); f.k(29.3, 30.12, T.oben, T.oben + 0.2, 72, 74.3, F(STEIN), S.stein, 'u');
}

function hallen(f, r, dunst, schilder) {   // three gates, one with a train nosing out; saw-tooth roof with a lit window in every tooth
  const A = ARENA, X = 56.4, L = X - 17.95, h = A.halle, b = 2.6, n = 6, z = L / n, tore = GLEISE_A.map(([x]) => X - x).sort((p, q) => p - q);
  f.in(X, 0, A.z1, PI, () => {
    f.wand(L, 0, h, tore.map((m) => [m - b, m + b, 0, 5]), F(ZIEGEL), S.ziegel); let v = 0; for (const m of [...tore, L + b + 0.6]) { f.k(v, m - b - 0.55, 0, 0.9, 0, 0.12, F(STEIN, 0.88), S.stein, 'hu'); v = m + b + 0.55; }
    for (const [m, o] of [[0.45, h], [(tore[0] + tore[1]) / 2, 5.72], [(tore[1] + tore[2]) / 2, 5.72], [L - 0.45, h]]) lisene(f, m, 0.8, o, 0.26);   // the inner ones end below the sign
    f.k(0, L, 5.72, 5.98, 0, 0.24, F(STEIN), S.stein, 'h'); f.k(-0.1, L + 0.1, h - 0.22, h + 0.06, 0, 0.42, F(STEIN, 1.05), S.stein, 'h', 0.06);
    tore.forEach((m, i) => {
      for (const s of [-1, 1]) f.k(m + s * (b + 0.24) - 0.24, m + s * (b + 0.24) + 0.24, 0, 5, -0.3, 0.18, F(STEIN, 0.97), S.stein, 'hu'); f.k(m - b - 0.6, m + b + 0.6, 5, 5.5, -0.3, 0.24, F(STEIN, 1.04), S.stein, 'h', 0.07);
      if (i === 0) {   // the open one
        f.quad([m - b, 0, -1.4], [m + b, 0, -1.4], [m + b, 5, -1.4], [m - b, 5, -1.4], F('#5a3550', 0.3), S.leucht, [0, 0, 1]); for (const s of [-1, 1]) f.quad([m + s * b, 0, 0], [m + s * b, 0, -1.4], [m + s * b, 5, -1.4], [m + s * b, 5, 0], F('#7a4438'), S.ziegel, [-s, 0, 0]); f.quad([m - b, 5, 0], [m + b, 5, 0], [m + b, 5, -1.4], [m - b, 5, -1.4], F(DUNKEL), S.lack, [0, -1, 0]);
        f.in(m, BORD, -0.02, 0, () => bug(f, 0.5, ROT)); return;
      }
      for (let j = 0; j < 10; j++) { const y = j * 0.5, w = 2 * b / 7; f.k(m - b, m + b, y + 0.02, y + 0.5, -0.2, -0.1, F(PETROL, j % 2 ? 1.25 : 1.4), S.lack, 'hlr'); if (j === 4 || j === 5) for (let q = 0; q < 7; q++) f.k(m - b + q * w + 0.1, m - b + (q + 1) * w - 0.1, y + 0.07, y + 0.45, -0.1, -0.08, F(r() < 0.25 ? '#4a5678' : WARM, 0.75), S.leucht, 'hlrou'); }
      f.k(m - b, m + b, 0, 0.2, -0.2, -0.04, F(GELB), S.lack, 'h');
    });
    schilder.push({ name: 'transit', m: f.m.clone(), x: L / 2 + 0.6, y: 7.18, z: 0.2, b: 15.6, h: 1.95, neig: 0 }); { const m = L / 2 + 0.6; f.k(m - 8, m + 8, 6.08, 8.28, 0, 0.18, F(CREME), S.lack, 'h'); }
    for (const m of [tore[0], tore[2]]) { f.mit(quer(m, 7.15, 0), () => { f.zyl(0, 0, 0, 0.14, 0.86, 0.82, 20, F(STEIN), S.stein); f.zyl(0, 0, 0.14, 0.16, 0.62, 0.62, 20, F(CREME), S.lack); }); f.k(m - 0.03, m + 0.03, 7.15, 7.6, 0.17, 0.19, F(DUNKEL), S.lack); f.stab([m, 7.15, 0.18], [m + (m < 20 ? 0.32 : -0.3), 7.0, 0.18], 0.06, F(DUNKEL), S.lack); }   // two clocks that disagree
    for (let i = 0; i < n; i++) { const a = i * z, e = a + z, o = h + 3.3;   // steep glass looks to the river, the slope to the railway
      f.dreieck([a, h, 0], [e, h, 0], [a, o, 0], F(ZIEGEL), S.ziegel, [0, 0, 1]); f.quad([a, o, 0.12], [a, o, -14], [e, h, -14], [e, h, 0.12], F('#5a5a78'), S.dach, [0.4, 1, 0]); f.quad([a, h, 0], [a, h, -14], [a, o, -14], [a, o, 0], F('#9fc4d2'), S.glas, [-1, 0, 0]); f.stab([a + 0.05, o + 0.05, 0.12], [e, h + 0.12, 0.12], 0.3, F(STEIN, 1.05), S.stein); f.k(a - 0.14, a + 0.14, h, o + 0.16, -0.1, 0.3, F(STEIN), S.stein, 'hu');
      f.mit(quer(a + 1.75, h + 1.05, 0.0), () => { f.zyl(0, 0, 0, 0.1, 0.78, 0.74, 16, F(STEIN), S.stein); f.zyl(0, 0, 0.1, 0.11, 0.58, 0.58, 16, F(i % 3 === 1 ? '#5d6fa0' : WARM, i % 3 === 1 ? 0.4 : 0.8), S.leucht); }); f.k(a + 1.71, a + 1.79, h + 0.47, h + 1.63, 0.11, 0.15, F('#24535a'), S.lack, 'hou'); f.k(a + 1.17, a + 2.33, h + 1.01, h + 1.09, 0.11, 0.15, F('#24535a'), S.lack, 'hlr'); }
    for (const x of [13.4, 25]) { ring(f, X - (x < 20 ? 43 : 31.4), 6, 0.6); } for (const m of [(tore[0] + tore[1]) / 2, (tore[1] + tore[2]) / 2]) lampe(f, dunst, m, 4.6, 0.26);
  });
  for (const [x, y] of [[22, 17], [51.5, 15]]) { f.k(x - 0.9, x + 0.9, h, y, 133, 134.8, F(ZIEGEL, 0.95), S.ziegel, 'u'); f.k(x - 1.1, x + 1.1, y, y + 0.5, 132.8, 135, F(STEIN), S.stein, '', 0.08); }
}

function flussseite(f) {   // low parapet with an iron fence: the low sun from the river throws its bars across the yard
  const A = ARENA, L = A.z1 - 72, c = F(PETROL, 1.15);
  f.in(A.x1, 0, 72, -PI / 2, () => {
    f.k(0, L, 0, 1.05, -0.4, 0, F(ZIEGEL), S.ziegel, 'u'); f.k(0, L, 1.05, 1.22, -0.46, 0.06, F(STEIN, 1.05), S.stein, 'u'); for (const y of [1.5, 2.75]) f.k(0, L, y, y + 0.08, -0.24, -0.16, c, S.lack);
    for (let x = 0.6; x < L; x += 0.8) f.k(x - 0.045, x + 0.045, 1.22, 3, -0.245, -0.155, c, S.lack, 'u'); for (let x = 0.3; x <= L; x += (L - 0.6) / 9) { f.k(x - 0.3, x + 0.3, 0, 2.95, -0.42, 0.0, F(ZIEGEL, 1.05), S.ziegel, 'u'); f.k(x - 0.38, x + 0.38, 2.95, 3.15, -0.5, 0.08, F(STEIN, 1.06), S.stein, ''); }
  });
}

function gelaender(f, a, b, y) {   // yellow handrail on petrol posts: yellow means "you can walk here"
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2)); f.in(a[0], y, a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]), () => { f.k(0, l, 0.93, 1.02, -0.05, 0.05, F(GELB), S.lack, ''); f.k(0, l, 0.5, 0.55, -0.025, 0.025, F(PETROL, 1.3), S.lack, 'lr'); f.k(0, l, 0, 0.14, -0.03, 0.03, F(PETROL, 1.3), S.lack, 'ulr'); for (let i = 0; i <= n; i++) { const x = Math.min(l - 0.04, Math.max(0.04, i * l / n)); f.k(x - 0.04, x + 0.04, 0, 0.95, -0.04, 0.04, F(PETROL, 1.3), S.lack, 'uo'); } });
}
function treppe(f, [x0, x1], z, sz, n, tief, h) {
  const g = x0 > 40 ? x0 - 0.05 : x1 + 0.05, l = (n - 1) * tief, u = z + sz * l, P = stufen(n, tief, h);
  P.forEach(({ y, weg }) => { const a = z + sz * weg, b = a - sz * tief, z0 = Math.min(a, b), z1 = Math.max(a, b); f.k(x0, x1, 0, y, z0, z1, F(PETROL, 0.9), S.lack, 'uo'); f.k(x0, x1, y - 0.05, y, z0, z1, F(STAHL), S.metall, 'u'); f.k(x0, x1, y - 0.07, y + 0.006, sz > 0 ? z1 - 0.07 : z0 - 0.01, sz > 0 ? z1 + 0.01 : z0 + 0.07, F(GELB), S.lack, 'u'); });
  const p = (t, o) => [g, P[0].y + (h - P[0].y) * t + o, u + (z - u) * t]; f.stab(p(0, 1), p(1, 1), 0.1, F(GELB), S.lack); f.stab(p(0, 0.5), p(1, 0.5), 0.05, F(PETROL, 1.3), S.lack); f.stab(p(0, -0.1), p(1, -0.1), 0.1, F(PETROL, 1.3), S.lack, 0.34); for (const t of [0, 0.33, 0.66, 1]) f.stab(p(t, 0), p(t, 1), 0.08, F(PETROL, 1.3), S.lack);
}
function steg(f, d, { x0, x1, z0, z1 }, h, dick) { f.k(x0, x1, h - dick, h - 0.06, z0, z1, F(PETROL, 1.2), S.lack, ''); for (let z = z0, i = 0; z < z1 - 0.01; z += 0.5, i++) f.k(x0, x1, h - 0.06, h, z + 0.015, Math.min(z1, z + 0.485), F('#c08a52', 0.85 + (i * 7 % 5) * 0.07), S.holz, 'u'); }

function hochweg(f) {
  const B = BUEHNE, H = B.h, D = H - B.dick, c = F(PETROL, 1.3);
  for (const [x0, z0, z1] of [[B.x0, B.za, B.zb], [B.xs, B.zb, B.zc], [B.x0, B.zc, B.zd]]) steg(f, 0, { x0, x1: B.x1, z0, z1 }, H, B.dick);
  treppe(f, B.treppe, B.za, -1, B.n, B.tief, H); treppe(f, B.treppe, B.zd, 1, B.n, B.tief, H);
  for (const [z0, z1, [l0, l1]] of [[B.za, B.zb, B.luecke[0]], [B.zc, B.zd, B.luecke[1]]]) { gelaender(f, [B.x0 + 0.04, z0], [B.x0 + 0.04, l0], H); gelaender(f, [B.x0 + 0.04, l1], [B.x0 + 0.04, z1], H); for (const z of [z0 + 0.15, z1 - 0.15]) { f.k(B.x0, B.x0 + 0.26, BORD, D, z - 0.13, z + 0.13, c, S.lack, 'uo'); f.k(B.x0 - 0.1, B.x0 + 0.36, BORD, BORD + 0.16, z - 0.23, z + 0.23, F('#b3a99c'), S.beton, 'u'); } f.stab([B.x0 + 0.13, D - 0.9, z0 + 0.2], [B.x0 + 0.13, D, z0 + 1.1], 0.12, c, S.lack); f.stab([B.x0 + 0.13, D - 0.9, z1 - 0.2], [B.x0 + 0.13, D, z1 - 1.1], 0.12, c, S.lack); }
  for (const [z, x1] of [[B.za + 0.04, B.treppe[0]], [B.zb - 0.04, B.xs], [B.zc + 0.04, B.xs], [B.zd - 0.04, B.treppe[0]]]) gelaender(f, [B.x0, z], [x1, z], H);
  gelaender(f, [B.xs + 0.04, B.zb], [B.xs + 0.04, B.zc], H); gelaender(f, [B.x1 - 0.04, B.za], [B.x1 - 0.04, B.zd], H); for (const z of [94, 98, 102]) { f.k(B.xs, B.xs + 0.22, BORD, D, z - 0.11, z + 0.11, c, S.lack, 'uo'); for (const s of [-1, 1]) f.stab([B.xs + 0.11, D - 0.8, z], [B.xs + 0.11, D, z + s * 0.8], 0.1, c, S.lack); } ring(f, B.x0 - 0.2, 5.2, 98);
  f.stab([B.xs + 0.1, D, 98], [B.xs + 0.1, 5.5, 98], 0.12, c, S.lack); f.stab([B.xs + 0.1, 5.5, 98], [B.x0 - 0.2, 5.5, 98], 0.12, c, S.lack);
}

function kabine(f, d, schilder) {
  const K = KABINE, H = K.h, r = K.x1, c = F(ROT), k = F(CREME), p = F(PETROL, 1.3), x0 = K.treppe[1]; steg(f, d, K, H, K.dick); treppe(f, K.treppe, K.z0, -1, K.n, K.tief, H); treppe(f, K.treppe, K.z1, 1, K.n, K.tief, H);
  for (const z of [K.z0 + 0.2, K.z1 - 0.2]) { f.k(r - 0.4, r, BORD, H - K.dick, z - 0.2, z + 0.2, p, S.lack, 'uo'); f.k(r - 0.55, r + 0.1, BORD, BORD + 0.3, z - 0.35, z + 0.35, F('#b3a99c'), S.beton, 'u', 0.06); f.k(x0, r, 2.7, 3, z - 0.1, z + 0.1, p, S.lack, 'l'); f.stab([r - 0.2, 3, z], [x0 + 0.2, H - K.dick, z], 0.1, p, S.lack); }
  f.k(r - 0.3, r - 0.1, 2.7, 3, K.z0, K.z1, p, S.lack, 'hv'); f.stab([r - 0.2, 3, K.z0 + 0.4], [r - 0.2, H - K.dick, 115.7], 0.1, p, S.lack); f.stab([r - 0.2, 3, K.z1 - 0.4], [r - 0.2, H - K.dick, 115.7], 0.1, p, S.lack);
  // red panels with a cream band, open windows, broad roof
  const blech = (a, b, u, v) => { f.k(a, b, H, H + 1.05, u, v, c, S.lack, 'u'); f.k(a - 0.03, b + 0.03, H + 0.98, H + 1.1, u - 0.05, v + 0.05, k, S.lack, ''); f.k(a - 0.012, b + 0.012, H + 0.12, H + 0.3, u - 0.012, v + 0.012, k, S.lack); };
  blech(x0, r, K.z0, K.z0 + 0.12); blech(x0, r, K.z1 - 0.12, K.z1); blech(r - 0.12, r, K.z0, K.z1); for (const [x, z] of [[r - 0.08, K.z0 + 0.08], [r - 0.08, K.z1 - 0.08], [x0 + 0.06, K.z0 + 0.06], [x0 + 0.06, K.z1 - 0.06], [r - 0.08, 115.7]]) f.k(x - 0.07, x + 0.07, H + 1.05, K.dach, z - 0.07, z + 0.07, k, S.lack, 'uo');
  f.k(K.x0 + 0.02, r + 0.5, K.dach, K.dach + 0.16, K.z0 - 0.45, K.z1 + 0.45, k, S.lack, ''); f.k(K.x0 + 0.02, r + 0.25, K.dach + 0.16, K.dach + 0.3, K.z0 - 0.2, K.z1 + 0.2, F(PETROL), S.lack, 'u', 0.06); f.k(20.6, 22, K.dach + 0.3, K.dach + 0.75, 115, 116.4, F(STAHL), S.lack, 'u'); f.stab([22.8, K.dach + 0.3, 117.4], [22.8, K.dach + 2.6, 117.4], 0.05, F(DUNKEL), S.metall); f.kugel(22.8, K.dach + 2.65, 117.4, 0.1, 8, F('#ff4a34'), S.leucht);
  f.k(20.6, 22.4, K.dach - 0.1, K.dach - 0.02, 115.5, 115.9, F('#ffe0a8'), S.leucht, 'o'); d.schein(21.6, K.dach - 0.5, 115.7, 1.4, '#8a5a20');
  schilder.push({ name: 'yard', m: M4(r + 0.012, 0, 115.7, PI / 2), x: 0, y: H + 0.64, z: 0, b: 3.6, h: 0.52, neig: 0 }, { name: 'yard', m: M4((x0 + r) / 2, 0, K.z0 - 0.012, PI), x: 0, y: H + 0.64, z: 0, b: 2.9, h: 0.5, neig: 0 });
  // desk with levers, three lit screens, chair, radio
  const [a, b, u, v] = K.pult; f.k(a, b, H, H + 0.8, u, v, F(PETROL, 1.2), S.lack, 'u'); f.quad([a - 0.03, H + 0.78, u], [a - 0.03, H + 0.78, v], [b, H + 0.95, v], [b, H + 0.95, u], F(STAHL), S.metall, [-0.2, 1, 0]); for (let i = 0; i < 7; i++) { const z = u + 0.3 + i * 0.38; f.stab([a + 0.2, H + 0.82, z], [a + 0.12 + (i % 3) * 0.08, H + 1.1, z], 0.035, F(DUNKEL), S.metall); f.kugel(a + 0.12 + (i % 3) * 0.08, H + 1.13, z, 0.05, 4, F(i % 2 ? GELB : ROT), S.lack); }
  for (const [z, q] of [[114.7, '#42e8da'], [115.7, '#ffb84a'], [116.7, '#42e8da']]) { f.k(b - 0.24, b - 0.06, H + 0.95, H + 1.38, z - 0.32, z + 0.32, F(DUNKEL), S.lack, 'u'); f.quad([b - 0.245, H + 1.0, z - 0.27], [b - 0.245, H + 1.0, z + 0.27], [b - 0.245, H + 1.33, z + 0.27], [b - 0.245, H + 1.33, z - 0.27], F(q, 0.7), S.leucht, [-1, 0, 0]); } ring(f, K.x1 + 0.3, 6.5, 115.7, 0.2);
}

function kran(f, d, bilder) {
  const R = KRAN, c = F(GELB), c2 = F(GELB, 1.15), u = R.unten, o = R.oben, D = F(DUNKEL);
  for (const x of R.x) { const p = (s, t, dx = 0) => [x + dx, 0.7 + (u - 0.7) * t, R.z + s * (R.fuss + (R.kopf - R.fuss) * t)];
    for (const s of [-1, 1]) { f.k(x - 0.35, x + 0.35, BORD, 0.75, R.z + s * R.fuss - 0.45, R.z + s * R.fuss + 0.45, D, S.lack, 'u', 0.06); f.stab(p(s, -0.02), p(s, 1), 0.6, c, S.lack, 0.6); for (let i = 0; i < 3; i++) f.stab(p(s, 0.05 + i * 0.07), p(s, 0.085 + i * 0.07), 0.615, D, S.lack, 0.615); }
    for (const t of [0.42, 0.72]) f.stab(p(-1, t), p(1, t), 0.3, c2, S.lack); f.stab(p(-1, 0.42), p(1, 0.72), 0.16, c, S.lack); f.stab(p(1, 0.42), p(-1, 0.72), 0.16, c, S.lack); f.k(x - 0.45, x + 0.45, u - 0.35, u, R.z - 1.9, R.z + 1.9, c2, S.lack, ''); }
  for (const s of [-1, 1]) { const z = R.z + s * 1.25; f.k(R.von, R.bis, u, o, z - 0.35, z + 0.35, c, S.lack, '', 0.06); f.k(R.von, R.bis, o - 0.02, o + 0.1, z - 0.45, z + 0.45, c2, S.lack, ''); for (let x = R.von + 1.2; x < R.bis; x += 2.4) f.k(x - 0.05, x + 0.05, u + 0.05, o - 0.05, z + s * 0.35 - (s < 0 ? 0.07 : 0), z + s * 0.35 + (s > 0 ? 0.07 : 0), c2, S.lack, 'uo'); bilder.push({ name: 'ar_tonnen', m: M4(37.6, 0, z + s * 0.43, s > 0 ? 0 : PI), x: 0, y: (u + o) / 2, z: 0, b: 1.9, h: 1.05 }); }
  for (const x of [R.von + 0.2, R.bis - 0.2]) f.k(x - 0.2, x + 0.2, u + 0.1, o, R.z - 1.2, R.z + 1.2, c2, S.lack, '');
  const x = R.katze; f.k(x - 1.2, x + 1.2, o + 0.1, o + 0.45, R.z - 1.6, R.z + 1.6, D, S.lack, ''); f.mit(quer(x, o + 0.95, R.z - 0.9), () => f.zyl(0, 0, 0, 1.8, 0.5, 0.5, 12, F(STAHL), S.metall, 'ou')); f.k(x + 0.6, x + 1.15, o + 0.45, o + 1.2, R.z - 0.6, R.z + 0.6, F(ROT), S.lack, 'u');
  for (const q of [-0.22, 0.22]) f.stab([x + q, o + 0.4, R.z], [x + q, 8.35, R.z], 0.06, D, S.metall); f.k(x - 0.36, x + 0.36, 7.65, 8.4, R.z - 0.18, R.z + 0.18, c, S.lack, '', 0.06); f.k(x - 0.37, x + 0.37, 7.9, 8.05, R.z - 0.19, R.z + 0.19, D, S.lack); let v = null; for (let i = 0; i <= 9; i++) { const w = PI / 2 - i / 9 * 4.3, q = [x + Math.cos(w) * 0.34, 7.1 + Math.sin(w) * 0.34, R.z]; if (v) f.stab(v, q, 0.15, F(STAHL), S.metall); v = q; } f.stab([x, 7.42, R.z], [x, 7.7, R.z], 0.15, F(STAHL), S.metall);
  for (const q of [31, 37.4, 44]) { for (const s of [-1, 1]) f.stab([q, u + 0.05, R.z + s * 0.95], [q, u - 0.1, R.z], 0.08, D, S.metall); ring(f, q, u - 0.4, R.z, 0.32); }
}

function boden(f, r, bilder) {   // tracks and paint: flat, so the middle stays calm
  const y = BORD + 0.012, q = (a, b, c, d, col, h = 0, st = S.beton) => f.quad([a, y + h, c], [b, y + h, c], [b, y + h, d], [a, y + h, d], F(col), st, [0, 1, 0]);
  for (const [x, z0, z1] of GLEISE_A) { q(x - 1.25, x + 1.25, z0, z1, '#a3988c'); for (const s of [-0.72, 0.72]) { q(x + s - 0.13, x + s + 0.13, z0, z1, '#4a4258', 0.004); f.k(x + s - 0.045, x + s + 0.045, y, y + 0.03, z0, z1, F('#c3cbd6'), S.metall, 'u'); } for (let z = z0 + 0.5; z < z1 - 0.2; z += 2.4) q(x - 1.25, x + 1.25, z, z + 0.05, '#7d7380', 0.002); }
  { const [a, b, c, d] = GRUBE, g = '#f2b134', w = 0.16; q(a, b, c, d, '#655c70', 0.006); for (let z = c + 0.5; z < d; z += 1.0) q(a, b, z, z + 0.06, '#8a8092', 0.008, S.stoff); for (const [i, j, k, l] of [[a - w, a, c - w, d + w], [b, b + w, c - w, d + w], [a, b, c - w, c], [a, b, d, d + w]]) q(i, j, k, l, g, 0.01, S.putz); bilder.push({ name: 'ar_grube', m: M4((a + b) / 2, y + 0.016, d + 0.85, 0).multiply(new THREE.Matrix4().makeRotationX(-PI / 2)), x: 0, y: 0, z: 0, b: 3.4, h: 0.92 }); }
  for (const [x, a, b] of [[29.0, 78, 84.6], [19.6, 78, 81]]) for (let z = a; z < b; z += 1.1) q(x, x + 0.14, z, z + 0.7, '#e8b64a', 0, S.putz);
}

export function baueArena({ zelle, schilder, bilder, bewegt, dunst }) {
  const r = lcg(909), W = zelle(24, 100), O = zelle(50, 100); const SO = zelle(50, 130);
  westwand(W, r, dunst, bilder); tor(W, schilder); hallen(SO, r, dunst, schilder); flussseite(O); hochweg(O); kabine(W, dunst, schilder); kran(W, dunst, bilder); boden(W, r, bilder);
  bilder.push({ name: 'nochda', m: M4(33, 0, 85.79, PI), x: 0, y: 1.5, z: 0, b: 4.2, h: 2.1 });
  wagenA(W, dunst, bilder); entgleist(O, dunst); container(O, W, bilder); dinge(W, O, dunst, bilder, bewegt);
  dunst.dampf(20.1, BORD, 105.5, 0.35, 2.2, 5);
}
