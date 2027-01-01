// Blue Note Records from inside: bins, counter, listening corner, little stage, and behind the shelf the old studio where
// somebody has been listening to the rift. Space of the house front: x along the street, -z towards the yard (numbers: brooklynhof.js).
import { S, F, lcg } from './brooklynform.js';
import { BORD, HAEUSER, H0, lage, cafe } from './brooklynplan.js';
import { LADEN_P, links, rechts, AUSLAGE } from './brooklynhof.js';
import { DING, oeffnungen } from './brooklynauslage.js';
import { B, eul } from './brooklynriss.js';
import { schrift } from './schrift.js';

const BLAU = '#2f4f8f', NAVY = '#22314f', WAND = '#e2a86a', HOLZ = '#9a6238', HELL = '#c98a4a', CREME = '#fff0d2', DUNKEL = '#22202e', BUNT = ['#d9432c', '#ffc63e', '#1f8f92', CREME, '#2f5fb0', '#7a4fc0', '#e07a2c', '#42c8c0'];
const DK = H0 - 0.35, VOR = [0, 0, 1], Y = 0.155;
const platte = (f, x, y, z, R, c, n = 12) => { for (let i = 0; i < n; i++) { const p = (k) => [x + Math.cos(k / n * 6.2832) * R, y + Math.sin(k / n * 6.2832) * R, z]; f.dreieck([x, y, z], p(i), p(i + 1), F(c), S.lack, VOR); } };
const bogen = (f, x0, x1, y0, y1, z, c, st = S.putz) => f.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], F(c), st, VOR);

// inner wall from a to b (its face looks to the right of the way a -> b, seen from above with +z towards you: a wall from left to right looks at you); fn draws on it: x along it, z out of it
function wand(f, a, b, unten, oben, fn = null, y0 = 0) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]); f.in(a[0], 0, a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]), () => { const m = Math.max(y0, 1.25); if (y0 < 1.25) { bogen(f, 0, l, y0, 1.25, 0, unten, S.lack); f.k(0, l, 1.22, 1.3, 0, 0.05, F(unten, 1.35), S.lack, 'h', 0.015); f.k(0, l, Y, 0.34, 0, 0.04, F(unten, 0.75), S.lack, 'hu'); } bogen(f, 0, l, m, DK, 0, oben); if (fn) fn(l); });
}
function huelle(f, x, y, g, r) {   // a record sleeve on the wall
  const c = BUNT[r() * 8 | 0], d = BUNT[r() * 8 | 0]; bogen(f, x, x + g, y, y + g, 0.02, c, S.lack); const k = r() * 4 | 0, m = [x + g / 2, y + g / 2];
  if (k === 0) platte(f, ...m, 0.03, g * 0.38, DUNKEL, 10); else if (k === 1) platte(f, x + g * 0.4, y + g * 0.42, 0.03, g * 0.26, d, 9); else if (k === 2) { bogen(f, x, x + g, y + g * 0.1, y + g * 0.3, 0.03, d); bogen(f, x, x + g, y + g * 0.42, y + g * 0.52, 0.03, d); } else f.dreieck([x + g * 0.1, y + g * 0.1, 0.03], [x + g * 0.9, y + g * 0.1, 0.03], [x + g * 0.6, y + g * 0.85, 0.03], F(d), S.lack, VOR);
  if (k !== 2) bogen(f, x + g * 0.08, x + g * 0.62, y + g * 0.84, y + g * 0.92, 0.03, CREME);
}
export const huellen = (f, x0, x1, y0, y1, r, g = 0.42) => { for (let y = y0; y + g < y1; y += g + 0.09) { f.k(x0, x1, y - 0.03, y, 0, 0.06, F(HOLZ), S.holz, 'h'); for (let x = x0 + 0.04; x + g < x1; x += g + 0.07) if (r() < 0.93) huelle(f, x, y, g, r); } };
function ruecken(f, x0, x1, y, z, r, h = 0.33) { for (let x = x0; x < x1 - 0.08;) { const b = Math.min(x1 - x, 0.07 + r() * 0.2), k = h * (0.94 + r() * 0.06); f.k(x, x + b - 0.006, y, y + k, z - 0.3, z, F(BUNT[r() * 8 | 0], 0.8 + r() * 0.3), S.stoff, 'uhlr'); x += b; if (r() < 0.12) x += 0.1; } }   // spines of records

export function fach(f, [x0, x1, z0, z1], r) {   // double bin, records stand on edge, look to both long sides
  const y = Y + 0.62, n = Math.round((z1 - z0) / 0.46), t = (z1 - z0) / n, xm = (x0 + x1) / 2, c = F(HOLZ);
  f.k(x0 + 0.06, x1 - 0.06, Y, y - 0.12, z0 + 0.06, z1 - 0.06, F(NAVY), S.lack, 'uo'); f.k(x0, x1, y - 0.12, y, z0, z1, c, S.holz, '', 0.02); for (const x of [x0, xm - 0.02, x1 - 0.04]) f.k(x, x + 0.04, y, y + 0.27, z0, z1, F(HELL), S.holz, 'u');
  for (let i = 0; i <= n; i++) f.k(x0, x1, y, y + 0.27, z0 + i * t - 0.015, z0 + i * t + 0.015, F(HELL), S.holz, 'u');
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { if (r() < 0.08) continue; const x = xm + s * (0.12 + j * 0.14), w = 0.17; f.mit(eul(x, y + 0.01, z0 + (i + 0.5) * t, s * Math.PI / 2, 0.1 + r() * 0.12), () => { const col = BUNT[r() * 8 | 0]; f.k(-w, w, 0, 0.33 + r() * 0.03, -0.012, 0.012, F(col), S.stoff, 'u'); if (j === 3) platte(f, 0, 0.2, 0.014, 0.09, r() < 0.5 ? DUNKEL : CREME, 8); }); }
  for (let i = 0; i < n; i += 2) f.k(xm - 0.03, xm + 0.03, y + 0.27, y + 0.5, z0 + (i + 0.2) * t, z0 + (i + 0.8) * t, F(['#ffc63e', '#42c8c0', '#ff9a5a'][i / 2 % 3]), S.lack, 'u');   // name cards
}
function buehne(f, b, r, bild, dunst, P) {
  const [x0, x1, z0, z1, h] = P.buehne, y = BORD + h; f.k(x0, x1, Y, y - 0.05, z0, z1, F(NAVY), S.lack, 'uo'); for (let i = 0; i < 6; i++) f.k(x0, x1, y - 0.05, y, z0 + i * (z1 - z0) / 6, z0 + (i + 1) * (z1 - z0) / 6 - 0.012, F(HELL, i % 2 ? 0.88 : 1), S.holz, 'u'); for (let z = z0 + 0.3; z < z1; z += 0.55) f.k(x1, x1 + 0.03, y - 0.2, y - 0.12, z, z + 0.09, F('#ffdf9f'), S.leucht);
  f.in(1.15, y, -1.75, 0.5, () => { f.mit(eul(0, 0.32, 0.12, 0, Math.PI / 2), () => { f.zyl(0, 0, -0.24, 0.2, 0.32, 0.32, 14, F('#c4322c'), S.lack, ''); f.zyl(0, 0, 0.2, 0.22, 0.33, 0.33, 14, F(CREME), S.lack); f.zyl(0, 0, 0.22, 0.225, 0.13, 0.13, 10, F(BLAU), S.lack); });   // drums
    for (const [x, z, q] of [[-0.22, -0.02, 0.68], [0.22, -0.02, 0.68], [0.6, -0.3, 0.36]]) { f.zyl(x, z, q, q + 0.24, 0.17, 0.17, 12, F('#c4322c'), S.lack, ''); f.zyl(x, z, q + 0.24, q + 0.26, 0.175, 0.17, 12, F(CREME), S.lack); } for (const [x, q] of [[-0.62, 1.05], [0.72, 1.2]]) { f.stab([x, 0, -0.2], [x, q, -0.2], 0.025, F('#c9d0da'), S.metall); f.zyl(x, -0.2, q, q + 0.04, 0.24, 0.03, 12, F('#ffc63e'), S.metall, 'ou'); } });
  f.in(2.9, y, -1.6, 0.9, () => { DING.verstaerker(f, S.lack); f.in(0, 0.44, 0, 0.15, () => DING.verstaerker(f, S.lack)); }); f.in(1.0, y, -4.2, 1.35, () => DING.gitarre(f, S.lack, r, '#2f8f9a')); f.in(1.35, y, -3.3, 1.5, () => DING.gitarre(f, S.lack, r, '#c9302c'));
  f.zyl(2.75, -3.1, y, y + 0.03, 0.17, 0.17, 10, F(DUNKEL), S.metall); f.stab([2.75, y, -3.1], [2.75, y + 1.35, -3.1], 0.028, F('#c9d0da'), S.metall); f.stab([2.75, y + 1.35, -3.1], [2.98, y + 1.45, -3.1], 0.025, F('#c9d0da'), S.metall); f.kugel(3.02, y + 1.47, -3.1, 0.06, 8, F(DUNKEL), S.metall);
  let v = [2.75, y + 0.01, -3.1]; for (const q of [[2.4, y + 0.01, -2.6], [2.7, y + 0.01, -2.2], [2.85, y + 0.05, -1.8]]) { f.stab(v, q, 0.025, F(DUNKEL), S.stoff); v = q; }
}
function sitzecke(f, b, r, P) {
  for (const [R, c, h] of [[1.75, '#a8452f', 0], [1.45, '#e2a63a', 0.005], [1.15, '#a8452f', 0.01], [0.5, CREME, 0.015]]) for (let i = 0; i < 14; i++) { const p = (k) => [13.0 + Math.cos(k / 14 * 6.2832) * R * 0.85, Y + 0.008 + h, -3.05 + Math.sin(k / 14 * 6.2832) * R]; f.dreieck([13.0, Y + 0.008 + h, -3.05], p(i), p(i + 1), F(c), S.stoff, [0, 1, 0]); }
  const gross = eul(0, 0, 0); gross.makeScale(1.12, 1.0, 1.15); for (const [x, z, a] of P.sessel) f.in(x, Y, z, a, () => f.mit(gross, () => DING.sessel(f, S.stoff)));
  f.zyl(14.1, -3.0, Y, Y + 0.5, 0.05, 0.05, 6, F(HOLZ), S.holz, ''); f.zyl(14.1, -3.0, Y + 0.5, Y + 0.55, 0.36, 0.36, 14, F(HELL), S.holz, 'ou'); f.in(14.1, Y + 0.55, -3.0, -1.3, () => DING.spieler(f, S.lack)); b.weg(B.schweben, 0.5, 2.6, 0, [14.1, Y + 0.665, -3.0], () => scheibeDreh(b, 14.1, Y + 0.665, -3.0, '#42c8c0'));
  f.in(14.6, Y, -1.45, 0, () => { f.k(-0.13, 0.13, 0, 0.04, -0.13, 0.13, F('#c39a3f'), S.metall, 'u'); f.k(-0.02, 0.02, 0, 1.6, -0.02, 0.02, F('#c39a3f'), S.metall, 'u'); f.zyl(0, 0, 1.5, 1.86, 0.3, 0.17, 12, F('#ffd892'), S.leucht, ''); });
}
const scheibeDreh = (b, x, y, z, c, R = 0.17) => { b.zyl(x, z, y, y + 0.012, R, R, 12, F('#14121c'), S.lack); b.zyl(x, z, y + 0.012, y + 0.016, R * 0.36, R * 0.36, 9, F(c), S.lack); b.k(x + 0.03, x + 0.1, y + 0.012, y + 0.018, z - 0.008, z + 0.008, F('#6a6880'), S.lack); };
function theke(f, b, r, P) {
  const [x0, x1, z0, z1] = P.theke, y = BORD + 1.05; f.k(x0, x1, Y, y - 0.07, z0, z1, F(BLAU), S.lack, 'u', 0.03); for (let x = x0 + 0.12; x < x1 - 0.4; x += 0.5) f.k(x, x + 0.4, Y + 0.18, y - 0.2, z1, z1 + 0.03, F(BLAU, 1.4), S.lack, 'h', 0.02); f.k(x0 - 0.06, x1 + 0.06, y - 0.07, y, z0 - 0.06, z1 + 0.08, F(HELL), S.holz, '', 0.02);
  f.in(x0 + 0.5, y, (z0 + z1) / 2, 0, () => DING.spieler(f, S.lack)); const q = [x0 + 0.46, y + 0.115, (z0 + z1) / 2]; b.weg(B.schweben, 0, 2.6, 0, q, () => scheibeDreh(b, ...q, '#ffc63e')); f.in(x0 + 1.05, y, z0 + 0.4, 0.3, () => DING.kopfhoerer(f, S.lack));
  f.in(x1 - 0.42, y, z0 + 0.42, Math.PI, () => { f.k(-0.24, 0.24, 0, 0.16, -0.2, 0.2, F('#c4322c'), S.lack, 'u', 0.03); f.mit(eul(0, 0.15, 0, 0, -0.4), () => f.k(-0.22, 0.22, 0, 0.22, -0.16, 0.06, F('#c4322c'), S.lack, '', 0.03)); f.k(-0.2, 0.2, 0.3, 0.46, -0.16, -0.06, F('#ffe9b0'), S.leucht); });
  // shelf that hides the way to the studio
  const [a0, a1, c0, c1] = P.regal, h = BORD + 2.5; f.k(a0, a1, Y, h, c0, c0 + 0.05, F(HOLZ, 0.8), S.holz, 'u'); for (const x of [a0, (a0 + a1) / 2 - 0.02, a1 - 0.05]) f.k(x, x + 0.05, Y, h, c0, c1, F(HOLZ), S.holz, 'u'); for (let i = 0; i < 6; i++) { const yy = Y + 0.08 + i * 0.41; f.k(a0, a1, yy - 0.04, yy, c0, c1, F(HOLZ), S.holz); if (i < 5) { ruecken(f, a0 + 0.06, (a0 + a1) / 2 - 0.03, yy, c1 - 0.02, r); ruecken(f, (a0 + a1) / 2 + 0.04, a1 - 0.06, yy, c1 - 0.02, r); } } f.k(a0 - 0.05, a1 + 0.05, h, h + 0.07, c0 - 0.03, c1 + 0.05, F(HELL), S.holz, '', 0.02);
}
function studio(f, b, r, bild, schild, dunst, P) {
  const U = P.studio, V = '#4a3a78', D = '#33285c', y0 = -13.6;
  f.quad([U.x + 0.1, Y + 0.006, y0], [rechts(y0), Y + 0.006, y0], [rechts(U.z), Y + 0.006, U.z - 0.1], [U.x + 0.1, Y + 0.006, U.z - 0.1], F('#6a4a6a'), S.stoff, [0, 1, 0]);
  const schaum = (x0, x1, y1, y2) => { for (let y = y1; y < y2 - 0.3; y += 0.5) for (let x = x0; x < x1 - 0.4; x += 0.5) f.k(x, x + 0.47, y, y + 0.47, 0, 0.07, F(((x * 2 + y * 2) | 0) % 2 ? V : '#5a4a92'), S.stoff, 'hu', ((x * 2 + y * 2) | 0) % 2 ? 0.06 : 0); };
  wand(f, [U.x + 0.1, y0], [rechts(y0), y0], D, '#5a4a8a', () => { schaum(0.1, 1.6, 1.5, 3.4); });
  // the wall of notes: papers, the map, red thread, all lead to one painted crack
  wand(f, [rechts(y0), y0], [rechts(U.z), U.z], D, '#c9a27a', (l) => {
    const mx = l * 0.5, my = 2.15, z = 0.02; bogen(f, 0.35, l - 0.35, 1.4, 3.2, 0.012, '#a87a4a'); f.k(0.3, l - 0.3, 3.2, 3.26, 0, 0.05, F(HOLZ), S.holz, 'h'); bild('karte', mx + 1.25, 2.25, 0.03, 1.1, 1.1, -0.03);
    const R = [[0, 0.75], [0.16, 0.3], [0.42, 0.42], [0.2, 0.06], [0.34, -0.3], [0.08, -0.22], [-0.06, -0.72], [-0.14, -0.2], [-0.4, -0.34], [-0.2, 0.05], [-0.36, 0.34], [-0.12, 0.26]].map(([x, y]) => [mx + x, my + y]); R.forEach((p, i) => { const q = R[(i + 1) % R.length]; f.dreieck([mx, my, z + 0.012], [...p, z + 0.012], [...q, z + 0.012], F('#8a3ff0', 0.9), S.leucht, VOR); f.stab([...p, z + 0.014], [...q, z + 0.014], 0.025, F('#ffe58b'), S.leucht, 0.01); });
    const N = [['l_papier', 0.62, 2.8, 0.36, 0.4], ['l_warnung', 0.68, 2.1, 0.42, 0.46], ['l_zeitung', 1.25, 2.95, 0.62, 0.3], ['l_papier', 1.3, 1.72, 0.34, 0.38], ['mann', mx + 0.52, 2.93, 0.3, 0.45], ['l_wussten', mx + 1.1, 1.62, 0.9, 0.32], ['auge', 1.22, 2.35, 0.4, 0.4], ['l_ausweis', l - 0.55, 2.95, 0.26, 0.29], ['l_papier', l - 0.55, 1.75, 0.32, 0.36]];
    N.forEach(([n, x, y, w, h], i) => { bild(n, x, y, 0.028 + i * 0.001, w, h, (i % 3 - 1) * 0.07); const p = [x, y + h * 0.4, 0.05]; f.stab(p, [mx + (x > mx ? 0.12 : -0.12), my + (i % 3 - 1) * 0.2, 0.05], 0.014, F('#e0322a'), S.stoff); f.k(x - 0.02, x + 0.02, p[1] - 0.02, p[1] + 0.02, 0.03, 0.07, F('#ffc63e'), S.lack, 'h'); });
    schild('platten_riss', mx, 3.48, 0.03, 2.5, 0.28);
  });
  wand(f, [U.spalt[0], U.z - 0.1], [U.x + 0.1, U.z - 0.1], D, '#5a4a8a', () => schaum(0.15, 2.7, 1.5, 3.4)); wand(f, [rechts(U.z), U.z - 0.1], [U.spalt[1], U.z - 0.1], D, '#5a4a8a');
  wand(f, [U.x + 0.1, U.z], [U.x + 0.1, U.tuer[1]], D, '#5a4a8a', (l) => { bild('l_konzert', 0.78, 2.1, 0.02, 0.8, 0.88, 0.04); }); wand(f, [U.x + 0.1, U.tuer[0]], [U.x + 0.1, y0], D, '#5a4a8a');
  // mixing desk with faders and a chair pushed back
  { const [x0, x1, z0, z1] = P.pult; f.in((x0 + x1) / 2, Y, (z0 + z1) / 2, Math.PI, () => { const w = (x1 - x0) / 2; f.k(-w, w, 0, 0.72, -0.36, 0.3, F('#6a4030'), S.holz, 'u', 0.03); f.mit(eul(0, 0.72, 0.36, 0, 0.22), () => { f.k(-w + 0.04, w - 0.04, 0, 0.12, -0.74, 0, F('#c9d0da'), S.lack, '', 0.02); for (let i = 0; i < 14; i++) { const x = -w + 0.16 + i * (2 * w - 0.32) / 13; f.k(x - 0.012, x + 0.012, 0.12, 0.125, -0.32, -0.06, F(DUNKEL), S.stoff); const z = -0.28 + r() * 0.18; f.k(x - 0.025, x + 0.025, 0.12, 0.15, z, z + 0.05, F(BUNT[i % 3]), S.lack, 'u'); f.k(x - 0.018, x + 0.018, 0.12, 0.14, -0.45, -0.41, F('#ffc63e'), S.lack, 'u'); } for (let i = 0; i < 7; i++) f.k(-w + 0.12 + i * 0.24, -w + 0.3 + i * 0.24, 0.12, 0.14, -0.64, -0.54, F(i % 3 === 2 ? '#ff7a4a' : '#7dfff2', 0.8), S.leucht, 'u'); }); for (const x of [-0.7, 0.7]) f.k(x - 0.14, x + 0.14, 0.86, 1.3, -0.34, -0.12, F(DUNKEL), S.lack, 'u', 0.03); for (const x of [-0.7, 0.7]) { platte(f, x, 1.02, -0.112, 0.1, '#6f7a92', 10); platte(f, x, 1.2, -0.112, 0.045, '#6f7a92', 8); } }); }
  // tape machine: the reels turn although nobody is here
  { const [x0, x1, z0, z1] = P.band, y = 1.02; f.k(x0, x1, Y, y, z0, z1, F('#3f6f86'), S.lack, 'u', 0.04); f.k(x0 + 0.03, x1 - 0.03, y, y + 0.02, z0 + 0.22, z1 - 0.03, F('#d5dae2'), S.metall, 'u'); f.k(x0, x1, y, BORD + 1.9, z0, z0 + 0.22, F('#33506a'), S.lack, 'u', 0.04);
    for (const [i, x] of [x0 + 0.34, x1 - 0.34].entries()) { const q = [x, y + 0.03, z1 - 0.26]; b.weg(B.schweben, i, 1.6, 0, q, () => { b.zyl(x, z1 - 0.26, y + 0.03, y + 0.05, 0.2, 0.2, 14, F('#8a5a3a'), S.lack); b.zyl(x, z1 - 0.26, y + 0.05, y + 0.06, 0.06, 0.06, 8, F('#fff0d2'), S.lack); for (const a of [0, 2.094, 4.189]) b.in(x, y + 0.05, z1 - 0.26, a, () => b.k(0.05, 0.19, 0, 0.012, -0.022, 0.022, F('#e6ecf4'), S.lack, 'u')); }); bogen(f, x - 0.2, x + 0.2, 1.5, 1.78, z0 + 0.225, '#ffe2a0', S.leucht); f.stab([x, 1.52, z0 + 0.235], [x + (i ? 0.13 : -0.05), 1.72, z0 + 0.235], 0.016, F('#c4322c'), S.stoff); } for (let i = 0; i < 5; i++) f.k(x0 + 0.2 + i * 0.18, x0 + 0.32 + i * 0.18, 1.2, 1.28, z0 + 0.22, z0 + 0.25, F(i === 3 ? '#ff4a35' : CREME), i === 3 ? S.leucht : S.lack, 'h'); }
  for (let i = 0; i < 6; i++) f.in(8.75 + (i % 2) * 0.03, Y + i * 0.07, -13.2, (i % 3) * 0.1, () => f.k(-0.2, 0.2, 0, 0.065, -0.2, 0.2, F(i % 2 ? CREME : '#c98a4a'), S.stoff, 'u'));   // tape boxes
  kram(f, r, U);
  f.stab([10.2, DK, -11.2], [10.2, 2.75, -11.2], 0.02, F(DUNKEL), S.stoff); f.zyl(10.2, -11.2, 2.55, 2.8, 0.3, 0.06, 12, F('#d9582c'), S.lack, ''); f.kugel(10.2, 2.56, -11.2, 0.1, 8, F('#fff0cc'), S.leucht);
}

// what somebody who has not slept for weeks keeps round the desk (light: raumlicht_studio.js)
function kram(f, r, U) {
  const METALL = '#c9d0da', tasse = (x, y, z, c) => { f.zyl(x, z, y, y + 0.11, 0.045, 0.05, 8, F(c), S.lack, ''); f.zyl(x, z, y + 0.09, y + 0.095, 0.042, 0.042, 8, F('#3a1f18'), S.lack); f.stab([x + 0.05, y + 0.03, z], [x + 0.08, y + 0.075, z], 0.012, F(c), S.lack); };
  const kabel = (...L) => { for (let i = 0; i + 1 < L.length; i++) f.stab([L[i][0], Y + 0.02, L[i][1]], [L[i + 1][0], Y + 0.02, L[i + 1][1]], 0.022, F('#14121c'), S.stoff); };
  // monitor speakers, microphone on its arm, desk lamp, cups, notes
  for (const x of [8.95, 10.42]) f.in(x, Y + 0.84, -9.02, Math.PI, () => { f.k(-0.15, 0.15, 0, 0.4, -0.1, 0.1, F(DUNKEL), S.lack, 'u', 0.02); platte(f, 0, 0.14, 0.104, 0.09, '#6f7a92', 12); platte(f, 0, 0.14, 0.108, 0.035, '#14121c', 8); platte(f, 0, 0.31, 0.104, 0.035, '#c9d0da', 8); });
  { const a = [10.62, Y + 0.72, -9.5], b = [10.4, Y + 1.5, -9.75], c = [10.0, Y + 1.38, -10.0]; f.stab(a, b, 0.022, F(METALL), S.metall); f.stab(b, c, 0.022, F(METALL), S.metall); f.k(c[0] - 0.045, c[0] + 0.045, c[1] - 0.16, c[1], c[2] - 0.045, c[2] + 0.045, F('#3a3f4a'), S.metall, '', 0.02); f.zyl(c[0], c[2] - 0.1, c[1] - 0.15, c[1] - 0.01, 0.075, 0.075, 12, F('#14121c'), S.stoff); }
  f.zyl(8.9, -9.35, Y + 0.72, Y + 0.75, 0.09, 0.09, 10, F('#c39a3f'), S.metall); f.stab([8.9, Y + 0.75, -9.35], [8.94, Y + 1.2, -9.2], 0.02, F('#c39a3f'), S.metall); f.zyl(9.02, -9.24, Y + 1.14, Y + 1.26, 0.11, 0.05, 10, F('#1f8f92'), S.lack, ''); f.kugel(9.02, Y + 1.15, -9.24, 0.045, 8, F('#ffe9b0'), S.leucht);
  tasse(9.15, Y + 0.72, -9.68, '#d9432c'); tasse(10.25, Y + 0.72, -9.72, '#1f8f92'); tasse(11.28, Y + 1.0, -12.86, '#ffc63e');
  for (let i = 0; i < 9; i++) f.in(9.3 + (i % 5) * 0.22 + r() * 0.06, Y + 0.722 + i * 0.0006, -9.66 + r() * 0.08, r() - 0.5, () => f.k(-0.07, 0.07, 0, 0.004, -0.09, 0.09, F(i % 4 ? CREME : '#ffe27a'), S.stoff, 'u'));
  // the chair, pushed back, headphones over it
  f.in(9.72, Y, -10.45, 0.35, () => { f.zyl(0, 0, 0.04, 0.46, 0.035, 0.035, 8, F(METALL), S.metall, ''); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832; f.stab([0, 0.08, 0], [Math.cos(a) * 0.3, 0.035, Math.sin(a) * 0.3], 0.035, F(DUNKEL), S.metall); f.kugel(Math.cos(a) * 0.3, 0.035, Math.sin(a) * 0.3, 0.035, 5, F('#14121c'), S.lack); } f.k(-0.23, 0.23, 0.46, 0.55, -0.22, 0.22, F('#8a3f5a'), S.stoff, '', 0.04); f.stab([0, 0.5, -0.2], [0, 0.78, -0.27], 0.04, F(DUNKEL), S.metall); f.k(-0.2, 0.2, 0.7, 1.08, -0.31, -0.23, F('#8a3f5a'), S.stoff, '', 0.04); for (const x of [-0.18, 0.18]) { f.k(x - 0.035, x + 0.035, 0.9, 1.03, -0.33, -0.21, F('#d9432c'), S.lack, '', 0.025); f.stab([x, 1.02, -0.27], [x * 0.5, 1.13, -0.27], 0.022, F(DUNKEL), S.lack); } f.stab([-0.09, 1.13, -0.27], [0.09, 1.13, -0.27], 0.022, F(DUNKEL), S.lack); });
  // a rack against the back wall: receiver, the scope that still draws, spare reels over it
  f.k(8.95, 10.0, Y, Y + 0.72, -13.58, -13.18, F(HOLZ, 0.8), S.holz, 'u', 0.02); for (const y of [0.22, 0.48]) f.k(9.02, 9.93, Y + y - 0.02, Y + y, -13.18, -13.165, F(HELL), S.holz, 'h');
  f.k(9.0, 9.52, Y + 0.72, Y + 1.04, -13.56, -13.22, F('#3a4254'), S.lack, 'u', 0.02); for (let i = 0; i < 4; i++) platte(f, 9.09 + i * 0.11, Y + 0.8, -13.215, 0.035, METALL, 8); f.quad([9.06, Y + 0.88, -13.214], [9.46, Y + 0.88, -13.214], [9.46, Y + 0.98, -13.214], [9.06, Y + 0.98, -13.214], F('#ffb85e', 0.9), S.leucht, VOR);
  f.k(9.56, 9.96, Y + 0.72, Y + 1.18, -13.56, -13.26, F('#5a6a58'), S.lack, 'u', 0.02); f.quad([9.6, Y + 0.9, -13.255], [9.92, Y + 0.9, -13.255], [9.92, Y + 1.13, -13.255], [9.6, Y + 1.13, -13.255], F('#0f2a22'), S.stoff, VOR); { let v = null; for (let i = 0; i <= 14; i++) { const p = [9.62 + i * 0.02, Y + 1.015 + Math.sin(i * 1.9) * (i > 4 && i < 11 ? 0.09 : 0.015), -13.25]; if (v) f.stab(v, p, 0.008, F('#6affb0'), S.leucht); v = p; } }
  for (const [x, y, c] of [[8.85, 2.3, '#8a5a3a'], [9.35, 2.55, '#42c8c0'], [9.85, 2.25, '#8a5a3a']]) { platte(f, x, Y + y, -13.515, 0.21, c, 16); platte(f, x, Y + y, -13.51, 0.07, CREME, 10); for (let i = 0; i < 3; i++) platte(f, x + Math.cos(i * 2.094) * 0.13, Y + y + Math.sin(i * 2.094) * 0.13, -13.507, 0.04, '#14121c', 7); }
  // the red sign over the door
  f.in(U.x + 0.14, Y + 2.95, (U.tuer[0] + U.tuer[1]) / 2, Math.PI / 2, () => { f.k(-0.46, 0.46, -0.16, 0.16, -0.04, 0.04, F('#3a1218'), S.lack, '', 0.03); schrift(f, 'ON AIR', 0, -0.09, 0.045, 0.028, F('#ff4a35'), S.leucht, 0.01); });
  // the night's leftovers: a sleeping bag under the wall of notes, pizza boxes, balls of paper, cables
  f.in(11.55, Y, -10.0, -0.32, () => { f.k(-0.34, 0.34, 0.0, 0.07, -0.85, 0.75, F('#2f8f6a'), S.stoff, 'u', 0.03); f.k(-0.3, 0.3, 0.07, 0.13, -0.3, 0.72, F('#3fae82'), S.stoff, 'u', 0.05); f.k(-0.24, 0.24, 0.07, 0.17, -0.8, -0.46, F(CREME), S.stoff, 'u', 0.06); });
  for (let i = 0; i < 3; i++) f.in(8.9, Y + i * 0.055, -10.35, i * 0.22 - 0.2, () => { f.k(-0.25, 0.25, 0, 0.05, -0.25, 0.25, F('#e8c48a'), S.stoff, 'u'); if (i === 2) platte(f, 0, 0.03, 0.252, 0.015, '#d9432c', 6); });
  for (const [x, z] of [[9.2, -10.9], [10.9, -12.1], [11.2, -11.4], [9.5, -12.5], [8.7, -10.8], [10.6, -10.2]]) f.kugel(x, Y + 0.05, z, 0.05 + r() * 0.025, 5, F(CREME), S.stoff, 0.8);
  kabel([9.9, -9.5], [10.3, -10.6], [10.1, -11.8], [10.6, -12.75]); kabel([9.3, -9.8], [9.0, -11.0], [9.6, -12.4], [9.5, -13.15]); kabel([10.6, -9.6], [11.3, -10.9], [11.1, -12.75]);
}

export function bauePlatten({ zelle, nahe, schilder, bilder, bewegt: b, dunst }) {
  const h = HAEUSER.find((q) => q.id === 'musik'), f = zelle(h.x, h.z), g = nahe(38), M = eul(h.x, 0, h.z, lage(h).a), r = lcg(61), P = LADEN_P, U = P.studio, C = cafe(h), w = h.w, zh = -h.d + 0.4;
  const an = (k) => [(name, x, y, z, bb, hh, schief = 0) => bilder.push({ name, m: k.m.clone(), x, y, z, b: bb, h: hh, schief }), (name, x, y, z, bb, hh) => schilder.push({ name, m: k.m.clone(), x, y, z, b: bb, h: hh, neig: 0 })], [bild, schild] = an(f), [bildG, schildG] = an(g);   // pictures hang where the form stands that carries them
  const huellenG = (...q) => { const m = g.m; g.m = f.m; huellen(g, ...q); g.m = m; };
  f.mit(M, () => g.mit(M, () => b.mit(M, () => {
    f.quad([0.4, Y, -0.4], [w - 0.4, Y, -0.4], [w - 0.4, Y, zh], [0.4, Y, zh], F('#a86f45'), S.holz, [0, 1, 0]); f.quad([0.4, DK, -0.4], [w - 0.4, DK, -0.4], [w - 0.4, DK, zh], [0.4, DK, zh], F('#e8d3b0'), S.putz, [0, -1, 0]);
    // walls: left one leans in along the coffee house, right one along the barber's
    wand(f, [0.45, -0.4], [0.45, -3.2], BLAU, WAND, (l) => { bild('l_konzert', 1.35, 2.35, 0.03, 1.75, 1.92, 0.02); for (const u of [0.35, 2.4]) { f.k(u - 0.05, u + 0.05, 3.3, 3.4, 0, 0.25, F(DUNKEL), S.metall); f.k(u - 0.09, u + 0.09, 3.14, 3.32, 0.2, 0.38, F('#ffdf9a'), S.leucht); } });
    f.quad([0.45, 0, -3.2], [links(-3.21), 0, -3.2], [links(-3.21), DK, -3.2], [0.45, DK, -3.2], F(WAND), S.putz, VOR);
    wand(f, [links(-3.21), -3.21], [links(zh), zh], BLAU, WAND, (l) => { huellenG(2.2, l - 0.5, 1.5, 3.4, r, 0.5); });
    wand(f, [rechts(U.z), U.z], [rechts(-1.1), -1.1], BLAU, WAND, (l) => { huellenG(2.4, 4.9, 1.5, 3.4, r); bild('festival', l - 1.4, 2.3, 0.03, 1.1, 1.65, -0.03); }); wand(f, [rechts(-1.1), -1.1], [rechts(-0.4), -0.4], BLAU, WAND);
    // back of the front, back wall with the door to the yard, partition of the studio
    { const F_ = oeffnungen(h).fenster, T = C.tuer; f.in(w, 0, -0.4, Math.PI, () => f.wand(w - 0.4, 0, DK, [[w - T[1], w - T[0], 0, 2.8], ...F_.map(([p, q]) => [w - q, w - p, 0.65, 3.05])], F(WAND), S.putz, 0, 0.4)); }
    f.wand(U.x - 0.1, 0, DK, [[...C.hinten, 0, 2.6]], F(WAND), S.putz, zh, links(zh)); for (const [p, q] of [[links(zh), C.hinten[0]], [C.hinten[1], U.x - 0.1]]) f.k(p, q, 0, 1.25, zh, zh + 0.03, F(BLAU), S.lack, 'uh');
    wand(f, [U.x - 0.1, zh], [U.x - 0.1, U.tuer[0]], BLAU, WAND); wand(f, [U.x - 0.1, U.tuer[1]], [U.x - 0.1, U.z + 0.1], BLAU, WAND, (l) => { huellenG(0.45, l - 0.05, 1.5, 3.4, r); });
    wand(f, [U.x - 0.1, U.z + 0.1], [U.spalt[0], U.z + 0.1], BLAU, WAND, () => { huellenG(0.25, 2.6, 1.5, 3.4, r); }); wand(f, [U.spalt[1], U.z + 0.1], [rechts(U.z), U.z + 0.1], BLAU, WAND);
    for (const [x, z, a, l] of [[U.x, U.tuer[0], -Math.PI / 2, U.tuer[1] - U.tuer[0]], [U.spalt[0], U.z, 0, U.spalt[1] - U.spalt[0]]]) f.in(x, 0, z, a, () => { f.k(0, l, 2.5, DK, -0.1, 0.1, F(WAND), S.putz, 'olr'); for (const u of [0, l - 0.08]) f.k(u, u + 0.08, 0, 2.5, -0.13, 0.13, F(HOLZ), S.holz, 'u'); f.k(-0.02, l + 0.02, 2.42, 2.52, -0.13, 0.13, F(HOLZ), S.holz); });
    f.in(U.x - 0.1, 0, (U.tuer[0] + U.tuer[1]) / 2, -Math.PI / 2, () => schild('platten_staff', 0, 2.82, 0.03, 1.15, 0.26)); f.in(U.x + 0.08, 0, U.tuer[1] + 0.02, -1.42, () => { f.k(0, 1.3, Y, 2.4, -0.04, 0.02, F('#8a3f5a'), S.lack, 'u', 0.02); f.kugel(1.18, 1.15, -0.07, 0.05, 7, F('#e0b04a'), S.metall); });   // its door stands open against the wall
    f.k(P.schrank[0], P.schrank[1], Y, BORD + 2.6, -0.85, -0.4, F(NAVY), S.lack, 'uv', 0.03); f.in(P.schrank[1], 0, -0.86, Math.PI, () => { for (const u of [0.08, 1.08]) { f.k(u, u + 0.94, Y + 0.1, BORD + 2.5, 0, 0.03, F(BLAU), S.lack, 'h', 0.03); } bild('festival', 0.55, 1.6, 0.04, 0.6, 0.9, 0.03); });
    // window boards with goods that look at the street
    for (const [x0, x1, D] of AUSLAGE.map((q, i) => [...q, [[['platten', 0.45, 0.15], ['gitarre', 1.15, 0.15, '#d8742c'], ['kopfhoerer', 1.7, -0.3], ['huelle', 2.35, 0.15, '#d9432c'], ['verstaerker', 3.05, -0.15], ['huelle', 3.75, -0.1, '#7a4fc0'], ['gitarre', 4.5, -0.2, '#2f8f9a'], ['platten', 5.05, 0.1]], [['gitarre', 0.45, 0.1, '#c9302c'], ['huelle', 1.15, 0.1, '#7a4fc0'], ['platten', 1.9, -0.25], ['kopfhoerer', 2.5, 0.3], ['huelle', 3.0, 0, '#ffc63e']]][i]])) { f.k(x0, x1, Y, 0.7, -0.85, -0.4, F(NAVY), S.lack, 'uov'); f.k(x0, x1, 0.7, 0.76, -0.88, -0.2, F('#7a4f9a'), S.lack, 'u'); for (const [n, u, a, c] of D) g.in(x0 + u, 0.76, -0.58, a, () => DING[n](g, S.lack, r, c)); }
    bild('l_konzert', oeffnungen(h).fenster[1][0] + 0.45, 2.2, -0.118, 0.62, 0.68, 0.04); bild('l_auf', oeffnungen(h).fenster[1][0] + 0.45, 2.75, -0.118, 0.62, 0.28, -0.03);
    for (const q of P.faecher) fach(g, q, r); buehne(g, b, r, bildG, dunst, P); sitzecke(g, b, r, P); theke(g, b, r, P); studio(g, b, r, bildG, schildG, dunst, P);
    for (const [x, z] of [[5.2, -3.2], [10.6, -3.4], [4.6, -8.8], [9.8, -6.6], [7.4, -5.6]]) { g.stab([x, DK, z], [x, 3.0, z], 0.02, F(DUNKEL), S.stoff); g.zyl(x, z, 2.78, 3.0, 0.3, 0.06, 12, F('#1f8f92'), S.lack, ''); g.kugel(x, 2.8, z, 0.1, 8, F('#fff0cc'), S.leucht); }
    { const c = C.tuer, g = F(NAVY); f.in(c[0] + 0.05, 0, -0.36, 1.45, () => { f.k(0, 1.55, 0.18, 0.95, -0.03, 0.03, g, S.lack, 'u', 0.02); f.k(0, 0.16, 0.95, 2.6, -0.03, 0.03, g, S.lack, 'u'); f.k(1.4, 1.55, 0.95, 2.6, -0.03, 0.03, g, S.lack, 'u'); f.k(0, 1.55, 2.5, 2.7, -0.03, 0.03, g, S.lack); }); }   // street door, wide open
  })));
  const s = (x, y, z, R, c) => { const e = M.elements, X = e[0] * x + e[8] * z + e[12], Z = e[2] * x + e[10] * z + e[14]; dunst.schein(X, y, Z, R, c); };
  for (const [x, y, z] of [[9.15, Y + 0.84, -9.68], [11.28, Y + 1.12, -12.86]]) { const e = M.elements; dunst.brodem(e[0] * x + e[8] * z + e[12], y, e[2] * x + e[10] * z + e[14], 0.025, 0.28, 4); }   // the coffee is fresh: somebody is here s(1.8, 2.2, -2.2, 1.8, '#8a5a24'); s(11.9, 1.6, -8.9, 1.3, '#4a2a8a'); s(12.0, 2.2, -10.9, 1.2, '#4a2a8a');
}
