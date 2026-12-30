// Station 9: the way down to the Sanctuary. A green and gold entrance of 1904 with a glass vault, and what the survivors
// have put round it in the three months since the Fracture (STATION_D in brooklynplan.js holds the places).
import * as THREE from 'three';
import { S, F, lcg } from './brooklynform.js';
import { BORD, STATION, STATION_D, KUGELN } from './brooklynplan.js';
import { GITTER, RAEUME, STUFEN, TIEF as UNTEN } from './brooklynuntenplan.js';

const GRUEN = '#1b7f80', TIEF = '#125a62', GOLD = '#e2ac3c', NAVY = '#283d54', STEIN = '#cfc0a8', CREME = '#f2e4c6', HO = RAEUME.halle.oben;

function saeule(f, x, z, h) {   // round cast-iron column with rings
  f.k(x - 0.24, x + 0.24, 0, 0.34, z - 0.24, z + 0.24, F(STEIN), S.stein, 'u', 0.06); f.zyl(x, z, 0.34, 0.5, 0.19, 0.14, 12, F(GOLD), S.metall); f.zyl(x, z, 0.5, h - 0.3, 0.1, 0.085, 10, F(GRUEN), S.lack, '');
  f.zyl(x, z, 1.5, 1.6, 0.135, 0.135, 12, F(GOLD), S.metall, 'ou'); f.zyl(x, z, h - 0.34, h, 0.09, 0.24, 12, F(GRUEN, 1.15), S.lack);
}
// flat ring of blocks from angle a to b round (x, y), depth z0..z1
function bogen(f, x, y, r0, r1, a, b, n, z0, z1, c, st) {
  const p = (w, r, z) => [x + Math.cos(w) * r, y + Math.sin(w) * r, z]; for (let i = 0; i < n; i++) { const u = a + (b - a) * i / n, v = a + (b - a) * (i + 1) / n, m = (u + v) / 2, o = [Math.cos(m), Math.sin(m), 0]; f.quad(p(u, r0, z1), p(v, r0, z1), p(v, r1, z1), p(u, r1, z1), c, st, [0, 0, 1]); f.quad(p(u, r0, z0), p(v, r0, z0), p(v, r1, z0), p(u, r1, z0), c, st, [0, 0, -1]); f.quad(p(u, r1, z0), p(v, r1, z0), p(v, r1, z1), p(u, r1, z1), c, st, o); f.quad(p(u, r0, z0), p(v, r0, z0), p(v, r0, z1), p(u, r0, z1), c, st, o.map((q) => -q)); }
}

export function baueStation(zelle, schilder, bilder, glas, gelaender, r) {
  const T = STATION, f = zelle(T.x0, T.z0), y = BORD, mx = (T.x0 + T.x1) / 2, hw = (T.x1 - T.x0) / 2 + 0.17, st = F(STEIN);
  const bild = (name, x, yy, z, b, h, a = 0, schief = 0) => bilder.push({ name, m: f.m.clone().multiply(new THREE.Matrix4().makeRotationY(a).setPosition(x, yy, z)), x: 0, y: 0, z: 0, b, h, schief });
  // plinth with enamel panels, railing on top
  for (const [x0, x1, z0, z1] of [[T.x0 - 0.35, T.x1 + 0.35, T.z0 - 0.35, T.z0], [T.x0 - 0.35, T.x0, T.z0, T.z1], [T.x1, T.x1 + 0.35, T.z0, T.z1]]) { f.k(x0, x1, 0.05, y + 0.42, z0, z1, st, S.stein, 'u', 0.05); f.k(x0 - 0.05, x1 + 0.05, y + 0.42, y + 0.52, z0 - 0.05, z1 + 0.05, F(STEIN, 1.12), S.stein, 'u', 0.04); }
  for (const s of [-1, 1]) { const x = s > 0 ? T.x1 + 0.35 : T.x0 - 0.35; for (let z = T.z0 + 0.3; z < T.z1 - 1.2; z += 1.5) f.k(s > 0 ? x : x - 0.03, s > 0 ? x + 0.03 : x, y + 0.08, y + 0.36, z, z + 1.3, F(GRUEN, 1.1), S.lack, '', 0.012); }
  gelaender(f, [T.x0 - 0.17, T.z1], [T.x0 - 0.17, T.z0 - 0.17], y + 0.5, r); gelaender(f, [T.x1 + 0.17, T.z0 - 0.17], [T.x1 + 0.17, T.z1], y + 0.5, r); gelaender(f, [T.x0 - 0.17, T.z0 - 0.17], [T.x1 + 0.17, T.z0 - 0.17], y + 0.5, r);
  // folding gate at the top of the stairs: the survivors broke the AEGIS chain and pushed it aside
  for (const [a, b] of GITTER) { const n = Math.round((b - a) / (b - a > 1 ? 0.2 : 0.09)); for (let i = 0; i <= n; i++) f.stab([a + i * (b - a) / n, y, T.z1 - 0.05], [a + i * (b - a) / n, y + 1.9, T.z1 - 0.05], 0.035, F(NAVY), S.metall); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) f.stab([a + (i + (j & 1)) * (b - a) / n, y + 0.1 + j * 0.45, T.z1 - 0.05], [a + (i + 1 - (j & 1)) * (b - a) / n, y + 0.55 + j * 0.45, T.z1 - 0.05], 0.025, F(NAVY, 1.5), S.metall); }
  { const x = GITTER[0][1]; f.stab([x, y + 0.95, T.z1 - 0.02], [x + 0.06, y + 0.22, T.z1 + 0.02], 0.05, F('#e8b73a'), S.metall); f.stab([x + 0.06, y + 0.22, T.z1 + 0.02], [x + 0.5, y + 0.03, T.z1 + 0.2], 0.05, F('#e8b73a'), S.metall); f.k(x + 0.44, x + 0.62, y, y + 0.07, T.z1 + 0.14, T.z1 + 0.3, F(GOLD), S.metall, 'u', 0.02); }
  // stairs: every step with a lit nosing; tiled walls with a coloured band; the hall below belongs to brooklynunten.js
  STUFEN.station.forEach((q, i) => { const k = 1 - i * 0.03; f.k(q.x0, q.x1, q.y - 0.3, q.y, q.z0, q.z1, F('#a59c92', k), S.stein, 'ulrv'); f.k(T.x0 + 0.25, T.x1 - 0.25, q.y - 0.035, q.y + 0.008, q.z0 - 0.012, q.z0 + 0.05, F(i % 5 === 3 ? '#4a3a2a' : '#ffb95a', 0.75), S.leucht, 'lruv'); if (i % 4 === 1) for (const x of [T.x0 + 0.12, T.x1 - 0.12]) f.stab([x, q.y, q.z1 - 0.2], [x, q.y + 0.95, q.z1 - 0.2], 0.05, F(GOLD), S.metall); });
  { const a = STUFEN.station[0], b = STUFEN.station.at(-1), zu = b.z0; for (const x of [T.x0 + 0.12, T.x1 - 0.12]) f.stab([x, a.y + 0.98, a.z1 - 0.2], [x, b.y + 0.9, b.z1 - 0.2], 0.07, F(GOLD), S.metall);
    f.quad([T.x0, UNTEN, T.z0], [T.x1, UNTEN, T.z0], [T.x1, UNTEN, zu], [T.x0, UNTEN, zu], F('#8f8378', 0.8), S.stein, [0, 1, 0]); }
  for (const [x, n] of [[T.x0, 1], [T.x1, -1]]) { f.quad([x, UNTEN, T.z0], [x, UNTEN, T.z1], [x, y, T.z1], [x, y, T.z0], F(CREME, 0.72), S.putz, [n, 0, 0]); for (const [v, h, c, s, z1] of [[-0.62, 0.26, GRUEN, S.lack, T.z1], [-2.7, 0.14, '#ffcf8a', S.leucht, T.z0 + 7]]) f.quad([x + n * 0.012, v, T.z0], [x + n * 0.012, v, z1], [x + n * 0.012, v + h, z1], [x + n * 0.012, v + h, T.z0], F(c, 0.9), s, [n, 0, 0]); }
  f.quad([T.x0, HO, T.z0], [T.x1, HO, T.z0], [T.x1, y, T.z0], [T.x0, y, T.z0], F(CREME, 0.72), S.putz, [0, 0, 1]); f.k(T.x0, T.x1, HO - 0.02, HO + 0.16, T.z0, T.z0 + 0.12, F(GOLD), S.metall, 'h', 0.03); bild('auge', mx + 1.75, -0.5, T.z0 + 0.03, 0.9, 0.9); bild('pfeil', mx - 0.6, -0.52, T.z0 + 0.06, 1.0, 1.0, 0, 0.06);
  // vault: iron ribs on columns, glass between them, ridge and gutters
  const H = 3.0, Q = [T.z0 - 0.17, T.z0 + 2.6, T.z0 + 5.4, T.z0 + 8.2, T.z1 + 0.35], sy = 0.52, ring = (w, R, z) => [mx + Math.cos(w) * R, H + Math.sin(w) * R * sy, z], N = 12;
  for (const z of Q) { for (const s of [-1, 1]) saeule(f, mx + s * hw, z, H); for (let i = 0; i < N; i++) f.stab(ring(i / N * Math.PI, hw, z), ring((i + 1) / N * Math.PI, hw, z), 0.12, F(GRUEN), S.lack, 0.16); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const p = (k) => [mx + s * (hw - 0.75 + 0.75 * Math.cos(k)), H - 0.75 + 0.75 * Math.sin(k), z]; f.stab(p(i / 5 * 1.57), p((i + 1) / 5 * 1.57), 0.05, F(GRUEN, 1.2), S.lack); } }
  for (const w of [0, 1 / 6, 1 / 3, 0.5, 2 / 3, 5 / 6, 1]) f.stab(ring(w * Math.PI, hw, Q[0]), ring(w * Math.PI, hw, Q[4] + 0.2), w % 1 ? 0.05 : 0.12, F(w % 1 ? GRUEN : TIEF), S.lack, w % 1 ? 0.05 : 0.2);
  for (let k = 0; k < 4; k++) for (let i = 0; i < N; i++) { if (k === 1 && (i === 3 || i === 4) || k === 2 && i === 8) continue; const a = ring(i / N * Math.PI, hw + 0.02, Q[k]), b = ring((i + 1) / N * Math.PI, hw + 0.02, Q[k]), c = ring((i + 1) / N * Math.PI, hw + 0.02, Q[k + 1]), d = ring(i / N * Math.PI, hw + 0.02, Q[k + 1]); glas.stapel.push(glas.m); glas.m = f.m; glas.quad(a, b, c, d, F('#bfe6e2'), 0, [Math.cos((i + 0.5) / N * Math.PI), 1, 0]); glas.m = glas.stapel.pop(); }
  // front: gable arch with gold rim, curved name board, the big enamel nine
  const zf = T.z1 + 0.35; bogen(f, mx, H - 0.05, hw - 0.06, hw + 0.34, 0, Math.PI, 20, zf - 0.02, zf + 0.2, F(GRUEN), S.lack); bogen(f, mx, H - 0.05, hw + 0.34, hw + 0.44, 0, Math.PI, 20, zf - 0.05, zf + 0.26, F(GOLD), S.metall);
  // the arch is a half circle: fan of bars in it
  for (let i = 1; i < 10; i++) { const w = i / 10 * Math.PI; f.stab([mx + Math.cos(w) * 1.5, H + 0.42 + Math.sin(w) * 1.0, zf + 0.08], [mx + Math.cos(w) * (hw - 0.05), H - 0.05 + Math.sin(w) * (hw - 0.05), zf + 0.08], 0.06, F(i % 2 ? TIEF : GOLD), S.metall); }
  f.k(mx - hw - 0.5, mx + hw + 0.5, H - 0.32, H + 0.62, zf + 0.1, zf + 0.34, F(NAVY), S.lack, '', 0.07); f.k(mx - hw - 0.42, mx + hw + 0.42, H - 0.24, H + 0.54, zf + 0.34, zf + 0.37, F(GOLD), S.metall, 'h', 0.02); schilder.push({ name: 'station', m: f.m.clone(), x: mx, y: H + 0.15, z: zf + 0.385, b: 5.7, h: 0.68, neig: 0 });
  const yn = H + 1.95; for (const s of [-1, 1]) f.mit(new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(mx, yn, zf + 0.2), () => { if (s > 0) { f.zyl(0, 0, -0.1, 0.16, 1.42, 1.42, 36, F(NAVY), S.lack, 'ou'); f.zyl(0, 0, 0.1, 0.2, 1.36, 1.3, 36, F(GOLD), S.metall, 'o'); } });
  bild('neun', mx, yn, zf + 0.42, 2.56, 2.56); for (let i = 0; i < 11; i++) { const w = i / 11 * 6.2832 + 0.28; f.kugel(mx + Math.cos(w) * 1.5, yn + Math.sin(w) * 1.5, zf + 0.26, 0.07, 6, F(i === 4 ? '#5a4a3a' : '#ffd98a', 0.9), S.leucht); }
  // lamps: globe in a cage on fluted posts
  for (const [x, z] of KUGELN) { f.k(x - 0.28, x + 0.28, y, 0.62, z - 0.28, z + 0.28, st, S.stein, 'u', 0.07); f.zyl(x, z, 0.62, 0.86, 0.2, 0.12, 12, F(GOLD), S.metall); f.zyl(x, z, 0.86, 2.4, 0.09, 0.075, 10, F(GRUEN), S.lack, ''); f.zyl(x, z, 2.38, 2.58, 0.08, 0.23, 12, F(GOLD), S.metall); f.kugel(x, 2.86, z, 0.27, 14, F('#ffdba0', 0.92), S.leucht); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; let v = null; for (let j = 0; j <= 6; j++) { const w = -0.9 + j / 6 * 2.3, p = [x + Math.cos(a) * Math.cos(w) * 0.3, 2.86 + Math.sin(w) * 0.31, z + Math.sin(a) * Math.cos(w) * 0.3]; if (v) f.stab(v, p, 0.025, F(GRUEN), S.lack); v = p; } } f.zyl(x, z, 3.12, 3.32, 0.12, 0.02, 8, F(GOLD), S.metall); }
  // furniture and what people brought
  for (const [art, x, z, a] of STATION_D) f.in(x, y, z, a, () => DING[art](f, r, (n, X, Y, Z, b, h, s = 0) => bilder.push({ name: n, m: f.m.clone(), x: X, y: Y, z: Z, b, h, schief: s })));
  // power lines fixed to the vault, down to the generator
  const g = STATION_D.find((q) => q[0] === 'generator'); let v = null; for (let i = 0; i <= 12; i++) { const u = i / 12, p = [g[1] + (T.x1 + 0.2 - g[1]) * u, y + 0.7 + 2.3 * u - Math.sin(u * 3.14) * 0.55, g[2] + (T.z1 - g[2]) * u]; if (v) f.stab(v, p, 0.05, F('#e0702a'), S.stoff); v = p; } v = null; for (let i = 0; i <= 20; i++) { const u = i / 20, p = [T.x1 + 0.2, H - 0.12 - Math.abs(Math.sin(u * 9.42)) * 0.28, T.z1 - u * (T.z1 - T.z0)]; if (v) f.stab(v, p, 0.035, F('#e0702a'), S.stoff); v = p; if (i % 5 === 2) { f.k(p[0] - 0.06, p[0] + 0.06, p[1] - 0.18, p[1], p[2] - 0.06, p[2] + 0.06, F(NAVY), S.lack); f.kugel(p[0], p[1] - 0.24, p[2], 0.08, 8, F('#ffd890'), S.leucht); } }
}

const kiste = (f, x0, x1, y0, y1, z0, z1, c) => { f.k(x0, x1, y0, y1, z0, z1, F(c), S.holz, 'u', 0.03); for (const u of [x0 + 0.06, x1 - 0.16]) f.k(u, u + 0.1, y0, y1 + 0.012, z1, z1 + 0.025, F(c, 0.7), S.holz, 'h'); };
export const DING = {
  automat(f, r, bild) {   // ticket machine
    f.k(-0.5, 0.5, 0, 2.05, -0.36, 0.36, F(GRUEN), S.lack, 'u', 0.1); f.k(-0.56, 0.56, 0, 0.16, -0.42, 0.42, F(NAVY), S.lack, 'u', 0.04); f.k(-0.4, 0.4, 1.72, 1.94, 0.36, 0.39, F(GOLD), S.metall, 'h', 0.02); f.k(-0.36, 0.14, 1.1, 1.58, 0.35, 0.38, F(NAVY), S.lack, 'h', 0.02); f.k(-0.31, 0.09, 1.15, 1.53, 0.38, 0.385, F('#58c8c0', 0.7), S.leucht); f.k(0.2, 0.4, 1.3, 1.55, 0.36, 0.39, F('#d8dcde'), S.metall, 'h', 0.015); for (let i = 0; i < 6; i++) f.k(0.22 + (i % 3) * 0.06, 0.26 + (i % 3) * 0.06, 1.34 + (i >> 1 & 1) * 0.08, 1.4 + (i >> 1 & 1) * 0.08, 0.39, 0.4, F(NAVY), S.lack); f.k(-0.3, 0.3, 0.5, 0.78, 0.36, 0.4, F(TIEF), S.lack, 'h', 0.03); f.k(-0.24, 0.24, 0.54, 0.74, 0.4, 0.405, F('#11181f'), S.stoff);
  },
  karte(f, r, bild) {   // two-sided map stand under a little roof
    for (const x of [-1.05, 1.05]) { f.k(x - 0.07, x + 0.07, 0, 2.5, -0.07, 0.07, F(GRUEN), S.lack, 'u', 0.025); f.k(x - 0.14, x + 0.14, 0, 0.2, -0.14, 0.14, F(STEIN), S.stein, 'u', 0.04); } f.k(-1.05, 1.05, 0.7, 2.3, -0.06, 0.06, F(NAVY), S.lack, '', 0.03); f.k(-1.2, 1.2, 2.46, 2.56, -0.3, 0.3, F(GRUEN), S.lack, '', 0.04);
    bild('karte', -0.5, 1.5, 0.07, 0.96, 1.4); bild('linien', 0.5, 1.72, 0.07, 0.96, 0.66); bild('pickles', 0.28, 1.06, 0.072, 0.4, 0.58, 0.06); bild('mann', 0.74, 1.05, 0.074, 0.4, 0.58, -0.05);
  },
  tafel(f, r, bild) {   // board with the missing
    for (const x of [-0.95, 0.95]) f.k(x - 0.05, x + 0.05, 0, 2.1, -0.05, 0.05, F('#8a5a3a'), S.holz, 'u', 0.02); f.k(-1, 1, 0.75, 2.0, -0.04, 0.04, F('#b98a55'), S.holz, '', 0.02); ['mann', 'frau', 'pickles', 'festival'].forEach((n, i) => bild(n, -0.72 + i * 0.47, 1.4 + (i % 2) * 0.12, 0.05 + i * 0.002, 0.44, 0.66, (i % 3 - 1) * 0.07)); for (let i = 0; i < 5; i++) { f.zyl(-0.8 + i * 0.36, 0.22, 0, 0.12 + (i % 3) * 0.06, 0.045, 0.045, 8, F('#f4ead2'), S.stoff); f.kugel(-0.8 + i * 0.36, 0.17 + (i % 3) * 0.06, 0.22, 0.025, 5, F('#ffc060'), S.leucht, 1.6); }
  },
  schild(f, r, bild) { f.k(-0.05, 0.05, 0, 1.75, -0.05, 0.05, F('#7a5236'), S.holz, 'u', 0.02); f.k(-0.5, 0.5, 1.1, 1.8, 0.05, 0.09, F('#a57643'), S.holz, '', 0.02); bild('pfeil', 0, 1.45, 0.1, 1.0, 1.0); },
  generator(f) {
    f.k(-0.75, 0.75, 0.16, 0.95, -0.4, 0.4, F('#d8862a'), S.lack, '', 0.08); for (const s of [-1, 1]) { f.stab([-0.85, 0.1, s * 0.46], [0.85, 0.1, s * 0.46], 0.07, F(NAVY), S.metall); for (const x of [-0.85, 0.85]) f.stab([x, 0.1, s * 0.46], [x, 1.08, s * 0.46], 0.06, F(NAVY), S.metall); f.stab([-0.85, 1.08, s * 0.46], [0.85, 1.08, s * 0.46], 0.07, F(NAVY), S.metall); for (let i = 0; i < 6; i++) f.k(-0.55 + i * 0.12, -0.49 + i * 0.12, 0.35, 0.78, s > 0 ? 0.4 : -0.41, s > 0 ? 0.41 : -0.4, F('#3a2a22'), S.stoff); }
    f.k(0.3, 0.62, 0.5, 0.8, 0.4, 0.43, F(NAVY), S.lack, 'h', 0.02); f.kugel(0.4, 0.68, 0.44, 0.03, 6, F('#6af08a'), S.leucht); f.zyl(-0.5, 0, 0.95, 1.3, 0.05, 0.05, 8, F('#5f6b74'), S.metall); f.k(-0.1, 0.3, 0.95, 1.12, -0.18, 0.18, F(NAVY), S.lack, 'u', 0.05);
    // the cat that likes it warm
    f.kugel(0.1, 1.2, 0, 0.17, 10, F('#f08a2c'), S.stoff, 0.62); f.kugel(0.28, 1.24, 0.06, 0.095, 9, F('#f59a3c'), S.stoff); for (const s of [-1, 1]) f.dreieck([0.27, 1.3, 0.06 + s * 0.03], [0.27, 1.3, 0.06 + s * 0.085], [0.27, 1.38, 0.06 + s * 0.07], F('#d9702a'), S.stoff, [1, 0, 0]); f.zyl(0.21, 0.04, 1.17, 1.22, 0.085, 0.085, 8, F('#2f6fd0'), S.stoff);
  },
  sandsaecke(f, r) { for (let j = 0; j < 4; j++) for (let i = 0; i < 5 - (j >> 1); i++) f.mit(new THREE.Matrix4().makeRotationY((r() - 0.5) * 0.2).setPosition(-1.25 + i * 0.6 + (j % 2) * 0.3, 0.14 + j * 0.23, (r() - 0.5) * 0.08), () => { f.kugel(0, 0, 0, 0.33, 10, F('#b99a6c', 0.88 + r() * 0.22), S.stoff, 0.42); }); },
  kisten(f, r, bild) { kiste(f, -0.55, 0.45, 0, 0.6, -0.4, 0.4, '#e9e2d2'); f.k(-0.13, 0.03, 0.1, 0.5, 0.43, 0.44, F('#d6322c'), S.lack); f.k(-0.25, 0.15, 0.22, 0.38, 0.43, 0.44, F('#d6322c'), S.lack); f.mit(new THREE.Matrix4().makeRotationY(0.3).setPosition(-0.1, 0.6, 0), () => { kiste(f, -0.4, 0.4, 0, 0.45, -0.3, 0.3, '#e9e2d2'); f.k(-0.06, 0.06, 0.07, 0.39, 0.33, 0.34, F('#d6322c'), S.lack); f.k(-0.16, 0.16, 0.17, 0.29, 0.33, 0.34, F('#d6322c'), S.lack); }); for (let i = 0; i < 4; i++) f.zyl(0.75 + (i % 2) * 0.26, -0.2 + (i >> 1) * 0.28, 0, 0.34, 0.11, 0.11, 10, F('#4aa3c8'), S.glas); },
  koffer(f) { for (const [x, z, a, w, h, c] of [[-0.35, 0, 0.2, 0.62, 0.72, '#a8452f'], [0.3, 0.1, -0.35, 0.5, 0.56, '#2f6f7a'], [0.05, 0.62, 1.3, 0.55, 0.3, '#c99a3a']]) f.in(x, 0, z, a, () => { f.k(-w / 2, w / 2, 0.03, h, -0.12, 0.12, F(c), S.lack, '', 0.06); for (const u of [-w * 0.28, w * 0.28]) f.k(u - 0.03, u + 0.03, 0.02, h + 0.01, -0.13, 0.13, F(c, 0.6), S.stoff, '', 0.02); f.k(-0.09, 0.09, h, h + 0.06, -0.02, 0.02, F(NAVY), S.lack); }); },
};
