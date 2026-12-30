// The blank side walls of the big city's houses: fire escapes, windows and ivy, old painted adverts, posters and tags, and
// Chalk's one big mural. A wall is drawn in its own space: x 0..b along it, y from the house's ground, facing +z.
import * as THREE from 'three';
import { S, F, lcg } from './brooklynform.js';
import { scheibe } from './brooklynzimmer.js';
import { ARTEN } from './stadtplan.js';
import { GLATT } from './stadtfern.js';

export const VIERTEL = new Set(['heights', 'station', 'depot']);
const HS = 3.35, EISEN = F('#23262b'), STEIN = F('#ecd0b4'), HELL = F('#f4ead2');
const ARTEN_W = ['technik', 'wohnen', 'werbung', 'kunst'];
const ABC = { A: '062046 1333', B: '0600 003041423303 0333 34454606', C: '41301001051636 3645', D: '00062644422000', E: '400006 46 0333 0646', F: '400006 0333', H: '0006 4046 0343', I: '2026 1030 1636', K: '0006 4003 1346', L: '000646', N: '06004640', O: '103041453616050110', P: '06003041423303', R: '06003041423303 2346', S: '413010010213334445361605', T: '0040 2026', U: '000516364540', V: '002640', W: '0016233640', Y: '002340 2326', Z: '00400646', '!': '2024 2526' };
const ANZEIGEN = [['FIZZ!', 'EISKALT', '#2f8f8a'], ['ORBIT', 'RADIOS', '#3d4f8a'], ['RUSH', 'SNEAKERS', '#b0453c'], ['BRICK', 'BEAN', '#6a4a3a'], ['WAVE 44', 'ON AIR', '#7a3f6a']];

// which side walls of the quarters' houses can be seen: nothing built within a few metres of them
export function waende(haeuser, eigen, viertelBei, nur = VIERTEL) {   // nur: null = all quarters
  const belegt = (x, z, h) => haeuser.some((g) => g !== h && x > g.box.x0 && x < g.box.x1 && z > g.box.z0 && z < g.box.z1) || eigen.some((e) => e.P.reduce((in_, [x1, z1], i) => { const [x2, z2] = e.P[(i + 1) % e.P.length]; return z1 > z !== z2 > z && x < x1 + (z - z1) / (z2 - z1) * (x2 - x1) ? !in_ : in_; }, false));
  const L = [];
  for (const h of haeuser) {
    const A = ARTEN[h.art]; if (A.art !== 'braun' && A.art !== 'ziegel') continue;
    const c = Math.cos(h.a), s = Math.sin(h.a), w = A.w * h.s, welt = (lx, lz) => [h.x + c * lx + s * lz, h.z - s * lx + c * lz];
    if (nur && !nur.has(viertelBei(...welt(w / 2, 2)))) continue;
    for (const rechts of [1, 0]) {
      if (![-1.5, -A.d / 2, 1.5 - A.d].every((lz) => !belegt(...welt(rechts ? w + 3 : -3, lz), h))) continue;
      const m = new THREE.Matrix4().makeRotationY(h.a).setPosition(h.x, h.y, h.z).multiply(new THREE.Matrix4().makeRotationY(rechts ? Math.PI / 2 : -Math.PI / 2).setPosition(rechts ? w + 0.02 : -0.02, 0, rechts ? 0 : -A.d));
      const [x, z] = welt(rechts ? w : 0, -A.d / 2);
      L.push({ m, x, z, nx: rechts ? c : -c, b: A.d, top: A.h - 0.9, farbe: A.farbe, block: h.block, saat: Math.abs(Math.round(x * 7 + z * 13)) });
    }
  }
  // the mural and the best advert on the two walls one sees first coming up from the plaza
  const hier = L.filter((q) => viertelBei(q.x + q.nx, q.z) === 'heights'), nach = hier.filter((q) => q.nx > 0.9).sort((p, q) => Math.hypot(p.x + 280, p.z - 18) - Math.hypot(q.x + 280, q.z - 18));
  L.forEach((q) => { q.art = ARTEN_W[(q.saat * 2654435761 >>> 9) % ARTEN_W.length]; });
  if (nach[0]) nach[0].art = 'mural'; if (nach[1]) { nach[1].art = 'werbung'; nach[1].saat = 0; }
  return L;
}

// flat painted shapes, a few centimetres in front of the wall; ebene: which coat lies on which. Far off they are plain paint
// (brick would get the far windows drawn over it) and stand a little further out.
let MAL = S.ziegel, DICK = 0.03;
const feld = (f, x0, x1, y0, y1, c, ebene = 1, s = MAL) => f.quad([x0, y0, ebene * DICK], [x1, y0, ebene * DICK], [x1, y1, ebene * DICK], [x0, y1, ebene * DICK], c, s, [0, 0, 1]);
function fleck(f, x, y, rx, ry, c, ebene, n = 16) { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, z = ebene * DICK; f.dreieck([x, y, z], [x + Math.cos(a) * rx, y + Math.sin(a) * ry, z], [x + Math.cos(b) * rx, y + Math.sin(b) * ry, z], c, MAL, [0, 0, 1]); } }
function strich(f, a, b, dick, c, ebene) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = (b[0] - a[0]) / l * dick / 2, v = (b[1] - a[1]) / l * dick / 2, z = ebene * DICK; f.quad([a[0] - u + v, a[1] - v - u, z], [b[0] + u + v, b[1] + v - u, z], [b[0] + u - v, b[1] + v + u, z], [a[0] - u - v, a[1] - v + u, z], c, MAL, [0, 0, 1]); }
function schrift(f, wort, mx, oben, hoch, breite, c, ebene, dick = 1.3, schief = 0) {
  const e = Math.min(hoch / 6, breite / (wort.length * 5.9)), x0 = mx - (wort.length * 5.9 - 1.9) * e / 2;
  [...wort].forEach((z, i) => { for (const s of (ABC[z] || '').split(' ')) { const p = (s.match(/../g) || []).map(([a, b]) => [x0 + (i * 5.9 + +a + schief * (6 - b)) * e, oben - b * e + schief * (i * 5.9 + +a) * e * 0.35]); for (let k = 1; k < p.length; k++) strich(f, p[k - 1], p[k], e * dick * (schief && k % 2 ? 1.7 : 1), c, ebene); } });
}
function fenster(f, u, y, r, kasten) {
  f.k(u - 0.62, u + 0.62, y - 0.1, y + 1.7, 0, 0.07, STEIN, S.stein, 'hulr');
  scheibe(f, [u - 0.5, y, 0.085], [u + 0.5, y, 0.085], [u + 0.5, y + 1.55, 0.085], [u - 0.5, y + 1.55, 0.085], 1);   // a room behind the pane, like the front windows
  if (r() < 0.5) feld(f, u - 0.5, u + 0.5, y + 1.55 - 0.3 - r() * 0.7, y + 1.55, F(['#e8ddc4', '#c96a5a', '#7fa7a0'][r() * 3 | 0]), 4, S.lack);
  f.k(u - 0.03, u + 0.03, y, y + 1.55, 0.09, 0.13, HELL, S.lack, 'h'); f.k(u - 0.5, u + 0.5, y + 0.76, y + 0.82, 0.09, 0.13, HELL, S.lack, 'h');
  f.k(u - 0.75, u + 0.75, y - 0.22, y - 0.08, 0, 0.22, STEIN, S.stein, 'h', 0.03);
  if (kasten) { f.k(u - 0.6, u + 0.6, y - 0.42, y - 0.2, 0.05, 0.4, F('#8a4a34'), S.lack, 'h'); for (let i = 0; i < 6; i++) f.kugel(u - 0.45 + i * 0.18, y - 0.14 + r() * 0.08, 0.22, 0.12 + r() * 0.05, 5, F(['#5f9a3a', '#7fae3f', '#d9555a', '#e8a838'][r() * 4 | 0]), S.gras, 0.9); }
}
const stockwerkeVon = (top) => { const L = []; for (let y = 5.2; y + 1.9 < top; y += HS) L.push(y); return L; };
function fallrohr(f, u, top) { f.stab([u, 0.1, 0.12], [u, top, 0.12], 0.07, F('#5d7a86'), S.metall); for (let y = 1; y < top; y += 2.4) f.k(u - 0.14, u + 0.14, y, y + 0.08, 0, 0.18, EISEN, S.metall, 'h'); f.k(u - 0.22, u + 0.22, top - 0.1, top + 0.3, 0, 0.3, F('#5d7a86'), S.metall, 'h'); }
function klima(f, u, y) { f.k(u - 0.45, u + 0.45, y, y + 0.55, 0, 0.5, F('#c9cdd2'), S.lack, 'h', 0.04); for (let i = 1; i < 4; i++) f.k(u - 0.34, u + 0.34, y + i * 0.13, y + i * 0.13 + 0.04, 0.5, 0.52, F('#6d7480'), S.metall, 'h'); f.stab([u - 0.35, y - 0.35, 0.03], [u - 0.35, y, 0.4], 0.03, EISEN, S.metall); f.stab([u + 0.35, y - 0.35, 0.03], [u + 0.35, y, 0.4], 0.03, EISEN, S.metall); }
function tuer(f, u, farbe) { f.k(u - 0.7, u + 0.7, 0, 2.45, 0, 0.06, STEIN, S.stein, 'hu'); feld(f, u - 0.55, u + 0.55, 0, 2.3, F(farbe), 3, S.lack); f.k(u + 0.3, u + 0.4, 1.1, 1.2, 0.09, 0.15, F('#e8b84a'), S.metall, 'h'); f.k(u - 0.9, u + 0.9, -0.6, 0.12, 0, 0.6, F('#b3a39c'), S.stein, 'h', 0.04); f.k(u - 0.18, u + 0.18, 2.65, 2.9, 0, 0.3, F('#ffe2b0'), S.leucht, 'h'); }
const flicken = (f, b, top, farbe, r, n) => { for (let i = 0; i < n; i++) { const u = 0.4 + r() * (b - 2.2), y = 0.8 + r() * (top - 1.8), l = 0.5 + r() * 1.3; feld(f, u, u + l, y, y + 0.15 + r() * 0.6, F(farbe, r() < 0.5 ? 1.18 : 0.78), 1); } };

const MOTIVE = {
  technik(f, { b, top }, farbe, r) {
    const E = stockwerkeVon(top), u0 = b * 0.38, u1 = u0 + 3.8;
    flicken(f, b, top, farbe, r, 7); fallrohr(f, 0.55, top); tuer(f, 2.2, '#4a6b62');
    for (const y of E) { fenster(f, b * 0.19, y + 0.2, r, r() < 0.3); if (r() < 0.5) klima(f, b * 0.19, y - 1.0); }
    f.k(b - 1.05, b - 0.55, 1.6, top + 0.4, 0, 0.45, F('#9aa3ab'), S.metall, 'h', 0.05); for (let y = 2.4; y < top; y += 1.5) f.k(b - 1.11, b - 0.49, y, y + 0.1, 0, 0.5, F('#6d7480'), S.metall, 'h'); f.k(b - 1.2, b - 0.4, top + 0.4, top + 0.75, 0, 0.62, F('#6d7480'), S.metall, 'h', 0.06);
    E.forEach((y, i) => {
      fenster(f, u0 + 0.9, y, r); fenster(f, u1 - 0.9, y, r);
      const p = y - 0.45; f.k(u0, u1, p, p + 0.09, 0, 1.0, EISEN, S.metall); for (let u = u0; u <= u1 + 0.01; u += 0.38) f.k(u - 0.02, u + 0.02, p + 0.09, p + 1.0, 0.96, 1.0, EISEN, S.metall, 'uh'); f.k(u0, u1, p + 0.98, p + 1.06, 0.93, 1.02, EISEN, S.metall); for (const u of [u0, u1]) f.k(u - 0.03, u + 0.03, p + 0.98, p + 1.06, 0, 1.0, EISEN, S.metall);
      if (i) for (const z of [0.3, 0.75]) { const a = i % 2 ? [u0 + 0.6, u1 - 1.1] : [u1 - 0.6, u0 + 1.1]; f.stab([a[0], p - HS + 0.09, z], [a[1], p, z], 0.05, EISEN, S.metall); if (z < 0.5) for (let k = 1; k < 9; k++) f.stab([a[0] + (a[1] - a[0]) * k / 9, p - HS + 0.09 + (HS - 0.09) * k / 9, 0.3], [a[0] + (a[1] - a[0]) * k / 9, p - HS + 0.09 + (HS - 0.09) * k / 9, 0.75], 0.025, EISEN, S.metall); }
      if (r() < 0.75) klima(f, b - 1.6 - r(), y + r() * 0.6);
    });
    if (E.length) for (const u of [u0 + 0.3, u0 + 0.75]) f.stab([u, 2.4, 0.9], [u, E[0] - 0.45, 0.9], 0.03, EISEN, S.metall);
    for (let i = 0; i < 3; i++) f.k(b - 2.6 + i * 0.5, b - 2.2 + i * 0.5, 1.0, 1.55, 0, 0.14, F(['#8b9096', '#a7adb2', '#7d8a80'][i]), S.metall, 'h', 0.02);
    f.stab([b - 2.4, 1.55, 0.08], [b - 2.4, 3.4, 0.08], 0.025, EISEN, S.metall); f.stab([b - 2.4, 3.4, 0.08], [0.55, top - 2, 0.1], 0.02, EISEN, S.metall);
  },
  wohnen(f, { b, top }, farbe, r) {
    const E = stockwerkeVon(top), U = [b * 0.42, b * 0.76];
    flicken(f, b, top, farbe, r, 4); tuer(f, b * 0.76, '#7a3a44'); fenster(f, b * 0.45, 1.4, r, true);
    for (const y of E) for (const u of U) fenster(f, u, y, r, r() < 0.45);
    if (E.length) { const y = E[0] + 0.5; f.stab([U[0], y, 0.3], [U[1] + 0.9, y - 0.05, 0.3], 0.015, HELL, S.lack); for (let u = U[0] + 0.5; u < U[1] + 0.3; u += 0.62) { const l = 0.45 + r() * 0.45; f.quad([u, y - 0.02, 0.3], [u + 0.46, y - 0.02, 0.3], [u + 0.46, y - l, 0.34], [u, y - l, 0.34], F(['#e8e2d0', '#4f86a8', '#c9554a', '#e8b84a', '#5f8a5a'][r() * 5 | 0]), S.lack, [0, 0, 1]); } }
    // ivy: thick at the foot, thinning out upwards
    f.stab([1.3, 0, 0.05], [1.7, top * 0.55, 0.05], 0.06, F('#5a4030'), S.lack);
    for (let i = 0; i < 420; i++) { const v = r() ** 1.5, y = v * top * 0.85, u = 1.5 + (r() - 0.5) * (3.6 - 2.6 * v) + Math.sin(y * 0.9) * 0.5, g = 0.13 + r() * 0.12, z = 0.04 + r() * 0.16; f.dreieck([u - g, y, z], [u + g, y + 0.02, z + 0.05], [u, y + g * 1.7, z], F(['#4f8a35', '#6da340', '#8cb548', '#c98a2f'][r() < 0.1 ? 3 : r() * 3 | 0]), S.gras, [0, 0, 1]); }
  },
  werbung(f, { b, top, saat }, farbe, r, fern) {
    const [wort, zwei, ton] = ANZEIGEN[saat % ANZEIGEN.length], y0 = Math.max(3.2, top - 7.5), y1 = top - 0.5, h = y1 - y0, m = b / 2;
    feld(f, 0.9, b - 0.9, y0, y1, HELL, 1); feld(f, 1.15, b - 1.15, y0 + 0.25, y1 - 0.25, F(ton), 2);
    if (fern) return;
    schrift(f, wort, m, y1 - 0.8, h * 0.34, b - 3.2, HELL, 3);
    feld(f, 2, b - 2, y1 - 1.15 - h * 0.34, y1 - 1.0 - h * 0.34, F('#e8b84a'), 3);
    schrift(f, zwei, m, y0 + h * 0.34, h * 0.2, b - 3.6, F('#ffd98a'), 3);
    // the paint has flaked off in places: the brick comes through
    for (let i = 0; i < 26; i++) { const u = 0.9 + r() * (b - 2.3), y = y0 + (r() < 0.5 ? r() * 0.5 : h - 0.2 - r() * 0.5); feld(f, u, u + 0.12 + r() * 0.35, y, y + 0.07 + r() * 0.14, F(farbe, 0.92), 4); }
    fallrohr(f, 0.45, top); tuer(f, b - 2.4, '#3f4f6a'); fenster(f, 2.4, 1.2, r);
  },
  kunst(f, { b, top }, farbe, r) {
    const E = stockwerkeVon(top), bunt = ['#e8557a', '#2fb3b0', '#f2b33a', '#7a5ad0', '#8fce4a', '#f4ead2'];
    flicken(f, b, top, farbe, r, 5); feld(f, 0.3, b - 0.3, 0, 2.5, F('#9a8692'), 1); for (let u = 0.3; u < b - 0.35; u += 0.42) feld(f, u, Math.min(b - 0.3, u + 0.42), 2.5, 2.62 + r() * 0.5, F('#9a8692'), 1);                        // the coat painted over old pieces
    // two big pieces in fat letters, dark rim, light drops; small tags scrawled around them
    const d = F('#33164f'), WORTE = ['BK', 'WOW!', 'HOPE', 'SOUL', 'YES!', 'CROWN'], n = r() * 6 | 0;
    [[b * 0.3, 2.35], [b * 0.72, 1.75]].forEach(([u, oben], i) => { const wort = WORTE[(n + i * 3) % 6], breit = b * 0.38, c = F(bunt[r() * 5 | 0]);
      for (let k = 0; k < 7; k++) fleck(f, u + (r() - 0.5) * breit, oben - 0.65 + (r() - 0.5) * 0.9, 0.35 + r() * 0.5, 0.25 + r() * 0.35, F(bunt[(k + i) % 5], 0.8), 2, 9);
      schrift(f, wort, u + 0.07, oben - 0.07, 1.35, breit, d, 3, 2.5); schrift(f, wort, u, oben, 1.35, breit, d, 4, 2.3); schrift(f, wort, u, oben, 1.35, breit, c, 5, 1.35); schrift(f, wort, u - 0.04, oben + 0.04, 1.35, breit, HELL, 6, 0.3);
      for (let k = 0; k < 3; k++) { const v = u + (r() - 0.5) * breit * 0.8; feld(f, v, v + 0.06, oben - 1.9 - r() * 0.4, oben - 1.25, c, 5); } });
    ['ZAZ', 'PIP', 'DOT', 'KIKI'].forEach((w, i) => schrift(f, w, b * (0.14 + i * 0.24), 0.5 + r() * 0.4, 0.24 + r() * 0.3, 1.5, F(i % 2 ? '#f4ead2' : '#23262b'), 7, 0.6 + r(), (r() - 0.35) * 0.7));
    for (let i = 0; i < 6; i++) { const u = 0.8 + i * 0.78, y = 3.15 + (i % 2) * 0.08; if (u > b - 1.5) break; const c = F(bunt[(i + (r() * 3 | 0)) % 6]), d = F('#33164f'), ab = i === 1 || i === 4; feld(f, u, u + 0.68, y + (ab ? 0.4 : 0), y + 0.95, HELL, 2); feld(f, u + 0.07, u + 0.61, y + (ab ? 0.45 : 0.3), y + 0.88, c, 3);
      if (ab) { for (let k = 0; k < 4; k++) f.dreieck([u + k * 0.17, y + 0.41, 0.06], [u + (k + 1) * 0.17, y + 0.41, 0.06], [u + (k + 0.3 + r() * 0.4) * 0.17, y + 0.1 + r() * 0.25, 0.06], HELL, S.ziegel, [0, 0, 1]); continue; }
      if (i % 3 === 0) { fleck(f, u + 0.34, y + 0.6, 0.2, 0.22, d, 4, 10); fleck(f, u + 0.34, y + 0.56, 0.11, 0.1, HELL, 5, 8); } else if (i % 3 === 2) { strich(f, [u + 0.14, y + 0.6], [u + 0.46, y + 0.6], 0.14, d, 4); f.dreieck([u + 0.4, y + 0.42, 0.12], [u + 0.58, y + 0.6, 0.12], [u + 0.4, y + 0.78, 0.12], d, S.ziegel, [0, 0, 1]); } else schrift(f, 'NOW', u + 0.34, y + 0.75, 0.3, 0.5, d, 4, 2);
      schrift(f, ['LIVE', 'PARTY', 'SHOW', 'FLOH'][(i + (r() * 4 | 0)) % 4], u + 0.34, y + 0.23, 0.14, 0.56, d, 3, 1.4); }
    for (const y of E) { fenster(f, b * 0.72, y, r, r() < 0.3); if (r() < 0.4) klima(f, b * 0.32, y); }
  },
  // Chalk's wall: evening sky over Brooklyn, the elevated train, Doodle with a golden crown, and a small gold crack
  mural(f, { b, top }, farbe, r, fern) {
    const x0 = 0.6, x1 = b - 0.6, y0 = 0.9, y1 = top - 0.2, h = y1 - y0, m = b / 2, d = F('#33164f'), gold = F('#ffc63e');
    feld(f, x0, x1, y0, y1, F('#4fb4e0'), 1); feld(f, x0, x1, y0, y0 + h * 0.42, F('#ffb08a'), 2);
    fleck(f, x1 - 2, y1 - 2, 1.4, 1.4, F('#ffe27a'), 3);
    for (let i = 0, u = x0; u < x1 - 0.3; i++) { const l = Math.min(x1 - u, 0.8 + r() * 0.9), y = y0 + h * (0.2 + r() * 0.24); feld(f, u, u + l, y0, y, F(['#5a4a8a', '#7a5590', '#44467a'][i % 3]), 3); if (!fern) for (let v = y0 + 0.5; v < y - 0.4; v += 0.6) for (let p = u + 0.18; p < u + l - 0.3; p += 0.42) if (r() < 0.45) feld(f, p, p + 0.18, v, v + 0.26, F('#ffd98a'), 4); u += l + 0.08; }
    const dy = y0 + h * 0.67, gross = Math.min(2.7, h * 0.22);   // Doodle
    fleck(f, m, dy, gross * 1.28, gross * 1.1, d, 5); fleck(f, m, dy, gross * 1.15, gross * 0.97, F('#ff6fa8'), 6);
    for (const s of [-1, 1]) { fleck(f, m + s * gross * 0.42, dy + gross * 0.2, gross * 0.3, gross * 0.36, HELL, 7); fleck(f, m + s * gross * 0.36, dy + gross * 0.14, gross * 0.13, gross * 0.17, d, 8); }
    for (let i = 0; i < 8; i++) { const a = i / 8, c = (i + 1) / 8, p = (t) => [m - gross * 0.55 + t * gross * 1.1, dy - gross * 0.3 - Math.sin(t * Math.PI) * gross * 0.3]; strich(f, p(a), p(c), gross * 0.11, d, 7); }
    const k = dy + gross * 0.98, q = gross * 0.55; feld(f, m - q, m + q, k, k + q * 0.45, gold, 8); for (let i = 0; i < 3; i++) f.dreieck([m - q + i * q * 0.67, k + q * 0.45, 0.24], [m - q + (i + 1) * q * 0.67, k + q * 0.45, 0.24], [m - q + (i + 0.5) * q * 0.67, k + q * 1.15, 0.24], gold, S.ziegel, [0, 0, 1]);
    const zy = y0 + h * 0.36;   // the elevated train on its posts
    feld(f, x0, x1, zy - 0.18, zy, d, 6); for (let u = x0 + 0.5; u < x1; u += 1.9) { strich(f, [u, y0 + h * 0.12], [u, zy - 0.1], 0.16, d, 6); strich(f, [u, zy - 1], [u + 0.95, zy - 0.15], 0.09, d, 6); }
    for (let i = 0; i < 3; i++) { const u = x0 + 0.5 + i * 3.2; if (u + 3 > x1) break; feld(f, u, u + 3, zy, zy + 1.15, d, 7); feld(f, u + 0.1, u + 2.9, zy + 0.1, zy + 1.05, F('#e0563c'), 8); if (!fern) for (let p = u + 0.3; p < u + 2.6; p += 0.65) feld(f, p, p + 0.42, zy + 0.5, zy + 0.9, F('#bfeaf4'), 9); }
    if (fern) return;
    for (const [u, v, g, c] of [[x0 + 1.4, y1 - 1.6, 0.6, '#8fce4a'], [x0 + 3, y1 - 3.3, 0.42, '#f2b33a'], [x1 - 1.6, dy - 0.6, 0.55, '#7a5ad0']]) { fleck(f, u, v, g * 1.2, g * 1.2, d, 6, 10); fleck(f, u, v, g, g, F(c), 7, 10); for (const s of [-1, 1]) { fleck(f, u + s * g * 0.35, v + g * 0.15, g * 0.22, g * 0.22, HELL, 8, 8); fleck(f, u + s * g * 0.32, v + g * 0.12, g * 0.1, g * 0.1, d, 9, 8); strich(f, [u + s * g * 0.4, v - g], [u + s * g * 0.55, v - g * 1.7], 0.09, d, 6); } }
    schrift(f, 'BROOKLYN', m, y0 + h * 0.115, h * 0.09, b - 2.4, HELL, 7);
    const s = [[x1 - 1.5, y0 + h * 0.34], [x1 - 1.1, y0 + h * 0.29], [x1 - 1.35, y0 + h * 0.25], [x1 - 0.9, y0 + h * 0.19]]; for (let i = 1; i < s.length; i++) strich(f, s[i - 1], s[i], 0.09, gold, 7);
    for (const [u, v] of [[x0, y0], [x0, y1], [x1, y1], [x1, y0]]) fleck(f, u + (u < m ? 0.1 : -0.1), v, 0.35, 0.3, F(farbe), 10, 7);
  },
};
// fern: only the big painted fields, for the view from afar
export function wandNah(f, q) { f.mit(q.m, () => MOTIVE[q.art](f, q, q.farbe, lcg(q.saat + 3))); }
export function wandFern(f, q) { if (q.art !== 'mural' && q.art !== 'werbung') return; [MAL, DICK] = [GLATT, 0.06]; f.mit(q.m, () => MOTIVE[q.art](f, q, q.farbe, lcg(q.saat + 3), true)); [MAL, DICK] = [S.ziegel, 0.03]; }
