// Where the residents walk and where they want to go (Justin, 31 Dec: like in GTA). No graphics. The network is the sidewalk
// ring of every block (verkehrsnetz().gehwege), the hand-made paths below and the crossings between them; a goal is a bench, a shop,
// a place to stand at a hotspot, the subway or the platform of Line A. volk.js walks it.
import { mitte, BORD } from './brooklynplan.js';
import { STEIG, gleis, versetzt } from './brooklynoben.js';
import { ave, W_AVE, STRASSE_GA } from './stadt_grandavenue.js';
import { UFERBAENKE, WEGE, uferX } from './stadt_ufer.js';
import { SITZE } from './treffpunkte.js';

const PI = Math.PI, aufGA = (u, e) => ave(u, -e);
// sidewalks the blocks do not give: Fulton Avenue, Water Street, the station plaza, the front of Grand Avenue, the shore
const reihe = (a, b, punkt) => { const n = Math.max(1, Math.round(Math.abs(b - a) / 7)); return Array.from({ length: n + 1 }, (_, i) => punkt(a + (b - a) * i / n)); };
export const PFADE = () => [
  reihe(-100, 62, (z) => [-8.6 + mitte(z), z]), reihe(-100, 62, (z) => [8.6 + mitte(z), z]),
  reihe(-80, -10, (x) => [x, -48.6]), reihe(-80, -10, (x) => [x, -31.4]), reihe(10, 50, (x) => [x, -48.6]), reihe(10, 50, (x) => [x, -31.4]),
  [[8.6, 30], [18, 30], [26, 32], [34, 31], [41, 30], [48, 26], [53, 18], [57.8, 8], [61, 14]], [[41, 30], [38, 34], [44, 14], [48, 4]],
  reihe(0, 56, (u) => aufGA(u, 1.8)),
  ...WEGE.map(([L]) => L),
  reihe(-100, 110, (z) => [uferX(z) - 3, z]), reihe(uferX(14) - 1, 112, (x) => [x, 14]),
  reihe(-34, 66, (z) => [-83.4, z]),
];
// the stair tower of the platform (brooklynoben.js), from the pavement up; [x, z, y]
export const TREPPE_HOCH = (() => { const F = gleis(38.2), p = (u, v, y) => { const q = versetzt(F, u, v); return [q.x, q.z, y]; }, y4 = BORD + (STEIG - BORD) / 2; return [p(-3.2, 10.26, BORD), p(-2.2, 10.26, BORD), p(1.9, 10.26, y4), p(1.9, 8.8, y4), p(-2.6, 8.8, STEIG), p(-2.6, 6.6, STEIG)]; })();
const steig = (z, q) => { const F = gleis(z), p = versetzt(F, 0, q); return { x: p.x, z: p.z, y: STEIG, w: F.a - PI / 2 }; };

export const EINGANG = [29.3, 27.4];   // the subway stairs
const HIER = { sitzen: [15, 45], stehen: [6, 18], schauen: [4, 12], reden: [10, 30], anstehen: [8, 16], telefon: [6, 16], laden: [12, 45], ubahn: [15, 50], bahn: [0, 0] };
// every place somebody may want to go: { x, z, y?, w, tut, g (how much it draws), ort (which hotspot), dauer }
export function ziele() {
  const L = [], z = (ort, g, tut, x, zz, w = 0, mehr = {}) => L.push({ ort, g, tut, x, z: zz, w, dauer: HIER[tut], ...mehr });
  // the platform of Line A and the subway
  for (const zz of [44, 42, 36.6, 34.6, 32.4]) { const s = steig(zz, 5.4); z('bahn', 2.4, 'bahn', s.x, s.z, s.w, { y: s.y, hoch: true }); }
  for (let i = 0; i < 4; i++) z('station', 1.5, 'ubahn', EINGANG[0], EINGANG[1], 0, { offen: true });
  for (const [x, zz, w, tut] of [[24, 33, 2.4, 'telefon'], [34, 33, -1.2, 'stehen'], [35.2, 33.4, 1.9, 'reden'], [47, 27, -2.2, 'stehen'], [50, 17, -1.6, 'telefon'], [20, 31, 0.2, 'stehen']]) z('station', 2, tut, x, zz, w);
  for (const s of SITZE) z('station', 0.5, 'sitzen', s.x, s.z, s.w);
  // Nora's Kiosk
  for (const [x, zz, tut] of [[-94.6, 11.4, 'stehen'], [-94.4, 13.2, 'schauen'], [-94.2, 8.2, 'reden'], [-94.4, 7, 'reden'], [-94.8, 15.4, 'telefon']]) z('kiosk', 2.6, tut, x, zz, tut === 'reden' ? (zz > 7.5 ? PI : 0) : -PI / 2);
  // a short queue at the window: the next one moves up
  { let vorne = null; for (const x of [-96.6, -95.75, -94.9]) { z('kiosk', vorne ? 4 : 3, 'anstehen', x, 10.3, -PI / 2, { vorne }); vorne = L[L.length - 1]; } }
  // the crossing at the garage
  for (const [x, zz, w, tut] of [[-83.4, 39.5, PI / 2, 'schauen'], [-83.4, 47, PI / 2, 'schauen'], [-83.2, 31, -2, 'stehen'], [-96.8, 30.6, 0.8, 'stehen'], [-97, 42.5, PI / 2, 'telefon'], [-96.6, 44.4, 2.6, 'reden']]) z('kreuzung', 2, tut, x, zz, w);
  // shops and windows of Grand Avenue
  for (const u of [5, 15, 24, 33, 44, 52]) { const a = aufGA(u, 0.9), b = aufGA(u + 2.5, 1.2); z('laeden', 1.2, 'laden', a[0], a[1], W_AVE + PI, { offen: true }); z('laeden', 0.8, 'schauen', b[0], b[1], W_AVE + PI); }
  for (const [x, zz, w] of STRASSE_GA.baenke) z('laeden', 0.8, 'sitzen', x, zz, w);
  // the park on the river
  for (const [x, zz, w] of UFERBAENKE) if (zz > -100 && zz < 110) z('ufer', x < 90 ? 0.6 : 0.3, 'sitzen', x, zz, w);
  for (const zz of [-44, -24, 2, 27, 46, 96]) z('ufer', 1.3, 'schauen', uferX(zz) - 1.2, zz, PI / 2);
  for (const [x, zz, w, tut] of [[74.6, 76, 1.2, 'schauen'], [74.6, 81, 1.9, 'stehen'], [66, 6, -1, 'telefon'], [63.4, 26, 1, 'reden'], [64.6, 27, -2.1, 'reden']]) z('ufer', 1.6, tut, x, zz, w);
  return L;
}

// is (x, z) on a carriageway? strassen: verkehrsnetz().strassen
export function fahrbahn(strassen) {
  const S = []; for (const s of strassen) for (let i = 0; i + 1 < s.punkte.length; i++) { const a = s.punkte[i], b = s.punkte[i + 1]; S.push([a[0], a[2], b[0] - a[0], b[2] - a[2], s.halb, s.name === 'Fulton Avenue']); }
  return (x, z) => S.some(([ax, az, u, v, h, biegt]) => { const q = biegt ? x - mitte(z) : x, t = Math.min(1, Math.max(0, ((q - ax) * u + (z - az) * v) / (u * u + v * v || 1))); return Math.hypot(ax + u * t - q, az + v * t - z) < h - 0.2; });
}

// corners of a way round what stands between two points, searched in a 1 m grid beside them; null: there is none
function drumherum(frei, x0, z0, x1, z1) {
  const d = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(d)), ux = (x1 - x0) / n, uz = (z1 - z0) / n, qx = -(z1 - z0) / d, qz = (x1 - x0) / d, R = 6;
  const P = (i, j) => [x0 + ux * i + qx * j, z0 + uz * i + qz * j], id = (i, j) => i * (2 * R + 1) + j + R, vor = new Map([[id(0, 0), null]]), offen = [[0, 0]];
  for (let k = 0; k < offen.length; k++) {
    const [i, j] = offen[k]; if (i === n && !j) break;
    for (const [di, dj] of [[1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 0]]) { const u = i + di, v = j + dj; if (u < 0 || u > n || Math.abs(v) > R || vor.has(id(u, v))) continue; if (!frei(...P(i, j), ...P(u, v))) continue; vor.set(id(u, v), [i, j]); offen.push([u, v]); }
  }
  if (!vor.has(id(n, 0))) return null;
  const L = []; for (let q = [n, 0]; q; q = vor.get(id(...q))) L.unshift(P(...q));
  // only the corners
  const E = []; for (let i = 0; i < L.length - 1;) { let j = L.length - 1; while (j > i + 1 && !frei(...L[i], ...L[j])) j--; if (j < L.length - 1) E.push(L[j]); i = j; }
  return E;
}

// netz: verkehrsnetz(); frei(x1, z1, x2, z2): is the way clear → { K: [[x, z]], N: [[[j, metres, quer]]] }
export function baueWege(netz, frei = () => true) {
  const strasse = fahrbahn(netz.strassen), K = [], N = [], teil = [];
  const linien = [...netz.gehwege.map((g) => g.punkte.map((p) => [p[0], p[2]])), ...PFADE()];
  const punkt = (x, z, nr) => { K.push([x, z]); N.push([]); teil.push(nr); return K.length - 1; };
  const setze = (a, b, quer) => { const d = Math.hypot(K[b][0] - K[a][0], K[b][1] - K[a][1]); N[a].push([b, d, quer]); N[b].push([a, d, quer]); };
  const ueber = (a, b) => { const [x0, z0] = K[a], [x1, z1] = K[b], n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, z1 - z0))); for (let i = 1; i < n; i++) if (strasse(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n)) return true; return false; };
  const kante = (a, b, sicher) => {
    if (a === b || N[a].some((e) => e[0] === b)) return;
    const [x0, z0] = K[a], [x1, z1] = K[b], d = Math.hypot(x1 - x0, z1 - z0), quer = ueber(a, b);
    // over the road only at a crossing (or at the painted one on Fulton Avenue)
    if (quer && !netz.kreuzungen.some((k) => Math.hypot((x0 + x1) / 2 - k.x, (z0 + z1) / 2 - k.z) < k.r + 8) && Math.abs((z0 + z1) / 2 - 53) > 6) return;
    if (frei(x0, z0, x1, z1)) return setze(a, b, quer);
    // something stands in the way: round it
    let vor = a; const L = sicher && drumherum(frei, x0, z0, x1, z1); if (!L) return;
    for (const [x, z] of L) { const m = punkt(x, z, teil[a]); setze(vor, m, quer); vor = m; }
    setze(vor, b, quer);
  };
  linien.forEach((L, nr) => {
    let vor = -1;
    for (const [x, z] of L) {
      if (vor >= 0 && Math.hypot(x - K[vor][0], z - K[vor][1]) < 0.5) continue;
      const i = punkt(x, z, nr); if (vor >= 0) kante(vor, i, true); vor = i;
    }
  });
  // from every point to the nearest of every other line: round a corner up to 9 m, over a road up to 24 m
  for (let a = 0, n = K.length; a < n; a++) {
    const beste = new Map();
    for (let b = 0; b < n; b++) { if (teil[b] === teil[a]) continue; const d = Math.hypot(K[b][0] - K[a][0], K[b][1] - K[a][1]); if (d < 24 && (!beste.has(teil[b]) || d < beste.get(teil[b])[1])) beste.set(teil[b], [b, d]); }
    for (const [b, d] of beste.values()) { if (d > 9 && !ueber(a, b)) continue; kante(a, b); }
  }
  // keep the largest part that hangs together
  const gruppe = new Array(K.length).fill(-1), gross = new Array(K.length).fill(0);
  for (let a = 0; a < K.length; a++) if (gruppe[a] < 0) { const offen = [a]; gruppe[a] = a; let n = 0; while (offen.length) { n++; for (const [b] of N[offen.pop()]) if (gruppe[b] < 0) { gruppe[b] = a; offen.push(b); } } gross[a] = n; }
  const g = gross.indexOf(Math.max(...gross));
  return { K, N, dabei: K.map((_, i) => gruppe[i] === g), strasse };
}

export function naechster(W, x, z) { let b = -1, d = Infinity; for (let i = 0; i < W.K.length; i++) if (W.dabei[i]) { const e = (W.K[i][0] - x) ** 2 + (W.K[i][1] - z) ** 2; if (e < d) { d = e; b = i; } } return b; }
// shortest way → [{ x, z, quer }] after the start point, or [] if there is none
export function route(W, von, nach) {
  const n = W.K.length, D = new Float64Array(n).fill(Infinity), vor = new Int32Array(n).fill(-1), querA = new Uint8Array(n), H = [[0, nach]]; D[nach] = 0;
  while (H.length) {
    let m = 0; for (let i = 1; i < H.length; i++) if (H[i][0] < H[m][0]) m = i;
    const [d, a] = H[m]; H[m] = H[H.length - 1]; H.pop(); if (a === von) break; if (d > D[a]) continue;
    for (const [b, l, quer] of W.N[a]) { const e = d + l * (quer ? 1.6 : 1); if (e < D[b]) { D[b] = e; vor[b] = a; querA[b] = quer ? 1 : 0; H.push([e, b]); } }
  }
  if (von !== nach && vor[von] < 0) return [];
  const L = []; for (let a = von; a !== nach; a = vor[a]) L.push({ x: W.K[vor[a]][0], z: W.K[vor[a]][1], quer: !!querA[a] });
  return L;
}
