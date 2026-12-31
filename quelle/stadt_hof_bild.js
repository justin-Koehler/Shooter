// The picture of the yard behind Nora's kiosk (data: stadt_hof.js): van, roller gate, gangway, garages, Chalk's arrows.
import { S, F } from './brooklynform.js';
import { schrift } from './schrift.js';
import { HOF_Y as Y, HINTERTUER, STEG, MARKISE_HOF, TRITT_HOF, TOR, KISTEN_HOF, WAGEN_HOF, stufenHof } from './stadt_hof.js';

const PI = Math.PI, EISEN = '#23262b', ROST = '#2f4a4c', ROST2 = '#8f979a', HOLZ = '#9a6238', TUERKIS = '#42dccb', PINK = '#e048ac', GELB = '#ffd86a';

function steg(f) {
  const c = F(ROST), g = F(ROST2), St = STEG, z0 = St.z0;
  const gelaender = (a, b, y, z) => { f.stab([a, y + 1.02, z], [b, y + 1.02, z], 0.05, c, S.lack); const n = Math.max(1, Math.round(Math.abs(b - a) / 0.9)); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; f.stab([x, y, z], [x, y + 1.02, z], 0.035, c, S.lack); } };
  for (const [a, b, y] of stufenHof()) { f.k(a, b, y - 0.07, y, z0, St.z1, g, S.metall); f.stab([b, y, z0 + 0.04], [b, y + 1.0, z0 + 0.04], 0.03, c, S.lack); }
  f.stab([St.fuss, Y + 1.3, z0 + 0.04], [St.fuss - St.stufen * St.lauf, St.y + 1.0, z0 + 0.04], 0.05, c, S.lack);
  for (const [a, b] of St.teile) { f.k(a, b, St.y - 0.1, St.y, z0, St.z1, g, S.metall); f.k(a, b, St.y - 0.2, St.y - 0.1, z0, z0 + 0.08, c, S.lack); for (const x of [a + 0.3, b - 0.3]) f.stab([x, St.y - 0.2, z0], [x, St.y - 1.3, St.z1], 0.07, c, S.lack); }
  for (const x of [-122.6, -124.8]) f.k(x - 0.06, x + 0.06, St.y - 0.04, St.y + 0.012, z0, St.z1, F(GELB), S.lack);   // the gap is marked
  const [a, b, v] = St.balkon; f.k(a, b, St.y - 0.1, St.y, v, z0, g, S.metall); gelaender(a, b, St.y, v); for (const x of [a, b]) { f.stab([x, St.y + 1.02, v], [x, St.y + 1.02, z0], 0.05, c, S.lack); f.stab([x, St.y - 0.1, v], [x, St.y - 1.2, St.z1], 0.06, c, S.lack); }
  for (const [x, i] of [[a + 0.35, 0], [b - 0.35, 1]]) { f.k(x - 0.22, x + 0.22, St.y, St.y + 0.35, v + 0.1, v + 0.5, F('#b5603a'), S.stein); f.kugel(x, St.y + 0.55, v + 0.3, 0.28, 7, F(i ? '#4f7a35' : '#6f9a3a'), S.gras); }
  gelaender(...St.teile[0], St.y, z0); gelaender(St.teile[1][0], St.balkon[0], St.y, z0); gelaender(St.balkon[1], St.teile[1][1], St.y, z0);
  // down again: a striped awning and a bin
  const [m0, m1, mh] = MARKISE_HOF; for (let i = 0; i < 5; i++) f.k(m0 + i * (m1 - m0) / 5, m0 + (i + 1) * (m1 - m0) / 5, mh - 0.1, mh, z0, St.z1, F(i % 2 ? '#f6ecd8' : '#c4522c'), S.tuch); f.k(m0, m1, mh - 0.3, mh - 0.1, z0, z0 + 0.04, F('#c4522c'), S.tuch);
  const [t0, t1, th] = TRITT_HOF; f.k(t0, t1, Y, th - 0.08, z0 + 0.2, St.z1, F('#3a5a4a'), S.lack, 'u', 0.05); f.k(t0 - 0.04, t1 + 0.04, th - 0.08, th, z0 + 0.15, St.z1, F('#2f4a3c'), S.lack, '', 0.03);
}
function rolltor(f) {
  const { x, z0, auf0, auf1, z1, h, spalt } = TOR, ziegel = F('#a8503f'), stein = F('#d8c8b0');
  for (const [a, b] of [[z0, auf0], [auf1, z1]]) { f.k(x - 0.15, x + 0.15, Y - 0.1, h, a, b, ziegel, S.ziegel, 'u'); f.k(x - 0.2, x + 0.2, h, h + 0.12, a - 0.03, b + 0.03, stein, S.stein, 'u', 0.03); }
  for (let y = spalt, i = 0; y < h - 0.01; y += 0.15, i++) f.k(x - 0.05, x + 0.05, y, Math.min(h, y + 0.14), auf0, auf1, F(i % 2 ? '#8a9298' : '#a4acb2'), S.metall);
  f.k(x - 0.09, x + 0.09, spalt - 0.08, spalt, auf0, auf1, F(GELB), S.lack);
  for (const z of [auf0 + 0.06, auf1 - 0.06]) f.k(x - 0.11, x + 0.11, Y, h, z - 0.06, z + 0.06, F(EISEN), S.metall);
  for (const s of [1, -1]) f.in(x + s * 0.16, 0, z0 + 0.7, s * PI / 2, () => schrift(f, '9', 0, 1.25, 0.02, 0.16, F(s > 0 ? PINK : TUERKIS), S.leucht, 0.01));
}
function kisten(f) {
  for (const [a, b, c, d, h] of KISTEN_HOF) { f.k(a, b, Y, Y + h, c, d, F('#b98a5a'), S.holz, 'u', 0.03); for (const y of [Y + 0.08, Y + h - 0.1]) f.k(a - 0.02, b + 0.02, y, y + 0.06, c - 0.02, d + 0.02, F(HOLZ), S.holz, 'ou'); }
}
function lieferwagen(f) {   // cab towards the gate, back doors to the kiosk
  const [x0, x1, z0, z1] = WAGEN_HOF, weiss = F('#e8e2d4'), rot = F('#c4522c'), glas = F('#4a6a7a');
  f.k(x0 + 1.3, x1, 0.62, 2.35, z0, z1, weiss, S.lack, '', 0.12); f.k(x0, x0 + 1.3, 0.62, 1.45, z0, z1, rot, S.lack, '', 0.1); f.k(x0 + 0.35, x0 + 1.3, 1.45, 2.05, z0 + 0.06, z1 - 0.06, rot, S.lack, '', 0.16); f.k(x0 + 0.34, x0 + 0.37, 1.55, 1.95, z0 + 0.2, z1 - 0.2, glas, S.glas);
  for (const z of [z0 - 0.005, z1 + 0.005]) { f.k(x0 + 0.55, x0 + 1.15, 1.55, 1.95, z - 0.005, z + 0.005, glas, S.glas); f.k(x0 + 1.5, x1 - 0.15, 1.15, 1.4, z - 0.005, z + 0.005, rot, S.lack); }
  f.k(x0, x1, 0.42, 0.62, z0 + 0.1, z1 - 0.1, F(EISEN), S.metall); f.k(x1 - 0.02, x1 + 0.02, 0.7, 2.25, (z0 + z1) / 2 - 0.02, (z0 + z1) / 2 + 0.02, F(EISEN), S.metall);
  for (const x of [x0 + 0.75, x1 - 0.8]) for (const [z, a] of [[z0 + 0.12, PI], [z1 - 0.12, 0]]) f.in(x, 0.5, z, a, () => { for (let i = 0; i < 12; i++) { const u = i / 12 * 2 * PI, v = (i + 1) / 12 * 2 * PI; f.stab([Math.cos(u) * 0.27, Math.sin(u) * 0.27, 0.08], [Math.cos(v) * 0.27, Math.sin(v) * 0.27, 0.08], 0.18, F('#1c1c22'), S.stoff); } f.kugel(0, 0, 0.14, 0.09, 6, F(ROST2), S.metall); });
  f.k(x0 - 0.05, x0, 0.75, 0.95, z0 + 0.15, z0 + 0.4, F('#ffe9a8'), S.leucht); f.k(x0 - 0.05, x0, 0.75, 0.95, z1 - 0.4, z1 - 0.15, F('#ffe9a8'), S.leucht);
  f.in((x0 + 1.3 + x1) / 2, 0, z1 + 0.02, 0, () => schrift(f, 'NORA', 0, 1.65, 0, 0.065, F('#24503c'), S.lack, 0.01));
}
function garagen(f) {   // three doors in the back wall of the pharmacy and the junk shop
  for (const [i, [a, b, c]] of [[-14.6, -12.2, '#3f7a8a'], [-11.7, -9.3, '#8a5a3c'], [-8.9, -6.6, '#4a6a58']].entries()) {
    f.k(-112.12, -112, Y, 2.5, a - 0.14, b + 0.14, F('#d8c8b0'), S.stein, 'u', 0.02); for (let y = Y; y < 2.3; y += 0.3) f.k(-112.16, -112.1, y, y + 0.27, a, b, F(c, 0.95 + (Math.round(y * 10) % 2) * 0.1), S.metall);
    f.k(-112.2, -112.15, 1.05, 1.15, (a + b) / 2 - 0.2, (a + b) / 2 + 0.2, F(EISEN), S.metall); f.in(-112.2, 0, (a + b) / 2, -PI / 2, () => schrift(f, String(i + 1), 0, 1.75, 0, 0.06, F('#fff0d2'), S.lack, 0.01));
  }
}
function kleinkram(f) {
  const [hx, hz] = HINTERTUER, gelb = F(GELB);
  // the delivery zone before the back door, a pallet with boxes, a lamp over the door
  for (const [a, b, c, d] of [[-115.6, -112.4, hz - 2.2, hz - 2.1], [-115.6, -112.4, hz + 2.1, hz + 2.2], [-115.6, -115.5, hz - 2.1, hz + 2.1]]) f.k(a, b, Y, Y + 0.012, c, d, gelb, S.lack);
  f.k(-114, -112.6, Y, Y + 0.14, 4.2, 5.4, F(HOLZ), S.holz, 'u'); for (const [x, y, z] of [[-113.6, 0.14, 4.6], [-113, 0.14, 5], [-113.3, 0.6, 4.75]]) f.k(x - 0.3, x + 0.3, Y + y, Y + y + 0.45, z - 0.3, z + 0.3, F('#c89a64'), S.stoff, 'u', 0.02);
  f.k(-112.35, -112, 3.2, 3.32, hz - 0.2, hz + 0.2, F(EISEN), S.metall); f.k(-112.3, -112.1, 3.08, 3.2, hz - 0.12, hz + 0.12, F('#ffe2a0'), S.leucht);
  // the hoop on the back wall of the bakery row, a painted court under it
  f.in(-134, 0, 16.98, PI, () => { f.k(-0.6, 0.6, 2.9, 3.7, 0, 0.06, F('#f4ead6'), S.lack, 'h'); f.k(-0.2, 0.2, 3.05, 3.4, 0.06, 0.07, F('#c4522c'), S.lack, 'h'); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI, b = (i + 1) / 10 * 2 * PI, P = (u, y, r) => [Math.cos(u) * r, y, 0.32 + Math.sin(u) * r]; f.stab(P(a, 3.05, 0.23), P(b, 3.05, 0.23), 0.03, F('#ff7a2a'), S.lack); f.stab(P(a, 3.05, 0.23), P(a + 0.2, 2.65, 0.14), 0.012, F('#f4ead6'), S.stoff); } });
  for (let i = 0; i < 12; i++) { const a = PI + i / 12 * PI, b = PI + (i + 1) / 12 * PI; f.stab([-134 + Math.cos(a) * 2, Y + 0.008, 16.9 + Math.sin(a) * 2], [-134 + Math.cos(b) * 2, Y + 0.008, 16.9 + Math.sin(b) * 2], 0.07, F('#efe6d2'), S.lack, 0.012); }
  // the iron gate to the passage stands open
  for (const [x, z, a] of [[-130.2, 0.3, 0.25], [-131.6, 2.75, -0.95]]) f.in(x, 0, z, a, () => { for (let i = 0; i <= 6; i++) f.stab([i * 0.22, Y, 0], [i * 0.22, 2.1 + (i % 2) * 0.12, 0], 0.035, F(EISEN), S.metall); for (const y of [0.45, 1.85]) f.stab([0, y, 0], [1.32, y, 0], 0.06, F(EISEN), S.metall); });
  // washing over the yard
  for (const [a, b] of [[[-112, 7.6, -1], [-129.6, 7.2, 4]], [[-112, 8.4, 9], [-131, 7.8, 8]]]) { let v = a; for (let i = 1; i <= 10; i++) { const t = i / 10, q = [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t - (k === 1 ? Math.sin(t * PI) * 0.5 : 0)); f.stab(v, q, 0.015, F(EISEN), S.stoff); if (i % 2 && i < 9) { const c = F(['#e0452f', '#fff0d2', '#2f8fd0', '#ffc63e', '#7a4fc0'][(i + (a[2] > 0 ? 2 : 0)) % 5]); f.quad([v[0], v[1], v[2]], [q[0], q[1], q[2]], [q[0], q[1] - 0.7, q[2]], [v[0], v[1] - 0.7, v[2]], c, S.tuch); } v = q; } }
  // Chalk's old arrows on the ground, one colour for every way
  for (const [c, P] of [[TUERKIS, [[-118, 5.6], [-123, 4.2], [-128, 2.6]]], [PINK, [[-114.6, 11.4], [-119.5, 11.8], [-124.4, 10.6]]], [GELB, [[-113.6, 13.6]]]]) P.forEach(([x, z], i) => { const n = P[i + 1] || (c === GELB ? [x - 1, z + 2] : [2 * x - P[i - 1][0], 2 * z - P[i - 1][1]]); f.in(x, Y + 0.01, z, Math.atan2(n[0] - x, n[1] - z), () => { f.stab([0, 0, -0.7], [0, 0, 0.5], 0.14, F(c), S.lack, 0.012); for (const s of [-1, 1]) f.stab([0, 0, 0.6], [s * 0.4, 0, 0.1], 0.14, F(c), S.lack, 0.012); }); });
  f.in(-121.5, 0, 16.96, PI, () => { f.stab([0, 1.0, 0], [0, 2.1, 0], 0.14, F(GELB), S.leucht, 0.02); for (const x of [-0.4, 0.4]) f.stab([0, 2.2, 0], [x, 1.75, 0], 0.14, F(GELB), S.leucht, 0.02); });   // an arrow: up here
}
export function hofBild(f) { steg(f); rolltor(f); kisten(f); lieferwagen(f); garagen(f); kleinkram(f); }
