// Brooklyn: the industrial side of the elevated railway. Rivets at the joints, frames, platforms, cables, numbers,
// lamps and the marks people left on the steel. Columns, girders and their paint are in brooklynbau.js.
import * as THREE from 'three';
import { S, F, lcg } from './brooklynform.js';
import { HB, WARTUNG, anLinie, planeBrooklyn } from './brooklynplan.js';
import { text, kreis, eck, spruehen, HAND, SCHMAL } from './brooklynbilder.js';
import { segment, niet } from './brooklynbau.js';

const GELB = '#e9b23a', NAVY = '#283d54', SCHWARZ = '#1d2026', ROST = '#9a4a26', ROST2 = '#c0662c', EISEN = '#3b4752';
const NUMMERN = 30;

const drache = (x) => spruehen(x, () => {
  eck(x, [[292, 14], [344, 64], [306, 126], [256, 70]], '#42e8da'); x.strokeStyle = '#fff6e4'; x.lineWidth = 5; x.beginPath(); x.moveTo(292, 14); x.lineTo(306, 126); x.moveTo(256, 70); x.lineTo(344, 64); x.moveTo(306, 126); x.bezierCurveTo(330, 170, 372, 118, 390, 170); x.stroke();
  for (const [a, b] of [[322, 148], [352, 140], [380, 152]]) eck(x, [[a - 12, b - 9], [a + 12, b + 9], [a + 12, b - 9], [a - 12, b + 9]], '#ffd23a');
  text(x, 'KITE', 134, 118, 128, '#ffd23a', { art: HAND, kursiv: true, rand: '#1d1822', max: 238 }); x.strokeStyle = '#42e8da'; x.lineWidth = 9; x.beginPath(); x.moveTo(22, 174); x.quadraticCurveTo(150, 154, 262, 172); x.stroke();
}, '#42e8da');
const motte = (x) => spruehen(x, () => {
  for (const q of [-1, 1]) { eck(x, [[200 + q * 8, 56], [200 + q * 130, 6], [200 + q * 150, 46], [200 + q * 64, 90]], '#b36bff'); eck(x, [[200 + q * 8, 74], [200 + q * 78, 96], [200 + q * 52, 120], [200 + q * 10, 94]], '#8a4ad8'); kreis(x, 200 + q * 98, 44, 14, '#ffe58b'); x.strokeStyle = '#fff0fa'; x.lineWidth = 4; x.beginPath(); x.moveTo(200 + q * 6, 38); x.quadraticCurveTo(200 + q * 18, 8, 200 + q * 44, 10); x.stroke(); }
  x.fillStyle = '#fff0fa'; x.beginPath(); x.ellipse(200, 68, 12, 36, 0, 0, 7); x.fill();
  text(x, 'MOTH', 200, 146, 100, '#ff5fa0', { art: HAND, kursiv: true, rand: '#1d1822', max: 300 });
}, '#ff5fa0');
const zahl = (n) => (x, w, h) => {   // stencil: cream letters, cut through by the stencil's bridges
  text(x, 'P-' + String(n).padStart(2, '0'), w / 2, h / 2 + 3, 62, '#f4e8c6', { art: SCHMAL, max: w - 8 }); for (const u of [0.2, 0.43, 0.62, 0.8]) x.clearRect(w * u, 0, 3, h);
};
// pictures of this module on the shared sheet: [x, y, w, h, draw(x, w, h)]; this module owns x 800..1199, y 2048..3071
export const BILDER_STAHL = { tag_kite: [800, 2688, 400, 192, drache], tag_moth: [800, 2880, 400, 192, motte] };
for (let i = 0; i < NUMMERN; i++) BILDER_STAHL['pfeiler' + (i + 1)] = [800 + (i % 3) * 133, 2048 + (i / 3 | 0) * 64, 133, 64, zahl(i + 1)];

const dreh = new THREE.Matrix4();
// x, y, z in the frame turned by a: z is out of the face
const bild = (bilder, f, name, x, y, z, b, h, a = 0, schief = 0) => bilder.push({ name, m: f.m.clone().multiply(dreh.makeRotationY(a)), x, y, z, b, h, schief });

function warnband(f) {   // yellow sleeve with black slashes round the foot
  const x = 0.375, z = 0.412, y0 = 0.86, y1 = 1.46; f.k(-x, x, y0, y1, -z, z, F(GELB), S.lack, 'u');
  for (const s of [-1, 1]) for (let u = -x; u < x - 0.2; u += 0.27) f.quad([u, y0 + 0.04, s * (z + 0.004)], [u + 0.13, y0 + 0.04, s * (z + 0.004)], [u + 0.27, y1 - 0.04, s * (z + 0.004)], [u + 0.14, y1 - 0.04, s * (z + 0.004)], F(SCHWARZ), S.lack, [0, 0, s]);
  for (const s of [-1, 1]) for (let u = -z; u < z - 0.2; u += 0.31) f.quad([s * (x + 0.004), y0 + 0.04, u], [s * (x + 0.004), y0 + 0.04, u + 0.15], [s * (x + 0.004), y1 - 0.04, u + 0.3], [s * (x + 0.004), y1 - 0.04, u + 0.15], F(SCHWARZ), S.lack, [s, 0, 0]);
}
function sicherung(f, s, hoch) {   // fuse box on the narrow side, its conduit runs up to the deck
  const x = (a) => s * a, k = (a, b, y0, y1, z0, z1, c, st) => f.k(Math.min(x(a), x(b)), Math.max(x(a), x(b)), y0, y1, z0, z1, F(c), st);
  k(0.36, 0.52, 1.75, 2.35, -0.21, 0.21, '#b9bfb6', S.lack); k(0.52, 0.535, 1.82, 2.28, -0.16, 0.16, '#8f978f', S.lack); k(0.535, 0.56, 1.98, 2.1, 0.08, 0.12, SCHWARZ, S.metall);
  f.dreieck([x(0.54), 2.22, 0], [x(0.54), 2.04, -0.1], [x(0.54), 2.04, 0.05], F(GELB), S.lack, [s, 0, 0]); k(0.33, 0.5, 2.35, 2.42, -0.24, 0.24, '#5c6670', S.metall);
  for (const [z, d] of [[-0.12, 0.06], [0.04, 0.035]]) f.stab([x(0.42), 2.4, z], [x(0.42), hoch, z], d, F(EISEN), S.metall);
}
function leiter(f, s) {   // maintenance ladder with safety hoops, well above head height on its lower end
  const c = F(GELB, 0.85), X = s * 0.6, y0 = 2.2, y1 = HB.unten;
  for (const z of [-0.23, 0.23]) { f.stab([X, y0, z], [X, y1, z], 0.055, c, S.metall); for (const y of [y0 + 0.3, (y0 + y1) / 2, y1 - 0.3]) f.stab([s * 0.34, y, z], [X, y, z], 0.04, F(EISEN), S.metall); }
  for (let y = y0 + 0.15; y < y1; y += 0.3) f.stab([X, y, -0.23], [X, y, 0.23], 0.035, c, S.metall);
  for (const y of [3.7, 4.55, 5.4]) { let v = null; for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i / 5 * Math.PI, p = [X + s * Math.cos(a) * 0.42, y, Math.sin(a) * 0.33]; if (v) f.stab(v, p, 0.035, F(EISEN), S.metall); v = p; } }
  f.stab([X + s * 0.42, 3.7, 0], [X + s * 0.42, 5.4, 0], 0.03, F(EISEN), S.metall);
}
function efeu(f, r, oben) {   // ivy: two stems that wind up, leaves turned to every side of the column
  const gruen = ['#5a9a3a', '#78b446', '#458636', '#a6c24c', '#e0702a'];
  for (const start of [0.6, 3.6]) { let v = null; for (let i = 0; i <= 8; i++) { const y = 0.45 + (oben - 0.6) * i / 8, w = start + i * 0.8, p = [Math.cos(w) * 0.43, y, Math.sin(w) * 0.43]; if (v) f.stab(v, p, 0.04, F('#5a4030'), S.rinde); v = p; } }
  for (let i = 0; i < 140; i++) {
    const u = r() * r(), y = 0.35 + u * (oben - 0.35), seite = r() * 4 | 0, q = (r() - 0.5) * 0.72, g = 0.075 + r() * 0.06 + (1 - u) * 0.025, a = r() * 6.28, z = 0.43 + r() * 0.07, c = F(gruen[r() < 0.08 ? 4 : r() * 4 | 0]);
    if (seite < 2 && y > 2.35 && y < 3.05) continue;   // the number stays free
    const P = [[1.35, 0], [-0.15, 0.72], [-0.8, 0], [-0.15, -0.72]].map(([m, n]) => [q + (m * Math.cos(a) - n * Math.sin(a)) * g, y + (m * Math.sin(a) + n * Math.cos(a)) * g]);
    const e = P.map(([m, n], j) => { const t = z + (j === 0 ? 0.04 : 0); return seite === 0 ? [m, n, t] : seite === 1 ? [m, n, -t] : seite === 2 ? [t, n, m] : [-t, n, m]; });
    f.quad(...e, c, S.gras, [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0]][seite]);
  }
}

// columns: number plate on both broad faces, and what else this one has; n counts from the south end
function pfeiler({ zelle, bilder }, st, n, r) {
  const f = zelle(st.x, st.z), efeuHier = n === 7 || n === 12, leiterHier = [5, 11, 20, 24].includes(n);
  f.in(st.x, 0, st.z, -st.a, () => {
    for (const a of [0, Math.PI]) {
      f.mit(dreh.clone().makeRotationY(a), () => f.k(-0.34, 0.34, 2.52, 2.9, 0.36, 0.415, F(NAVY), S.lack, 'h'));
      bild(bilder, f, 'pfeiler' + n, 0, 2.71, 0.425, 0.66, 0.32, a);
    }
    if (st.warn) warnband(f);
    if (n % 4 === 1) sicherung(f, leiterHier ? -1 : 1, HB.unten);
    if (leiterHier) leiter(f, 1);
    if (efeuHier) efeu(f, r, n === 7 ? 4.3 : 3.6);
    const tag = { 4: 'tag_kite', 8: 'tag_moth', 9: 'tag_kite', 14: 'tag_moth', 19: 'tag_kite', 21: 'tag_moth', 6: 'tag_moth', 16: 'tag_kite' }[n];
    if (tag) for (const a of [0, Math.PI]) bild(bilder, f, tag, 0, 1.92, 0.47, 0.92, 0.44, a, n % 2 ? 0.09 : -0.07);
    if (segment(st.s).alt) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u = -0.3 + i * 0.17 + r() * 0.06, h = 0.15 + r() * 0.45; f.dreieck([u, 5.9, s * 0.364], [u + 0.07, 5.9, s * 0.364], [u + 0.03, 5.9 - h, s * 0.364], F(i % 2 ? ROST : ROST2), S.putz, [0, 0, s]); }
  });
}

// a point of the line by the distance along it
const bei = (L, s) => { let i = 1; while (i < L.length - 1 && L[i].s < s) i++; const a = L[i - 1], b = L[i], u = (s - a.s) / (b.s - a.s); return { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u, a: Math.atan2(-b.dz, b.dx) }; };
const amGleis = (zelle, L, s, fn) => { const o = bei(L, s), f = zelle(o.x, o.z); f.in(o.x, 0, o.z, o.a, () => fn(f, o)); };
const imBlock = (o) => Math.abs(o.x) < 74 && o.z < 80 && o.z > -60;

function knoten(f, s, farbe, alt, r) {   // splice plate over a joint of the girder, big rivets, rust round it
  const U = HB.unten, H = HB.halb, zk = (z0, z1) => [s > 0 ? z0 : -z1, s > 0 ? z1 : -z0];
  f.k(-0.5, 0.5, U + 0.14, U + 1.24, ...zk(H, H + 0.15), F(farbe, 1.08), S.lack, s > 0 ? 'h' : 'v');
  for (const x of [-0.34, 0, 0.34]) for (const y of [0.3, 1.08]) niet(f, x, U + y, s * (H + 0.15), 2, s, 0.074);
  for (const x of [-0.34, 0.34]) niet(f, x, U + 0.69, s * (H + 0.15), 2, s, 0.074);
  const q = (z, ...p) => f.dreieck(...p.map(([x, y]) => [x, U + y, s * (H + z)]), F(r() < 0.5 ? ROST : ROST2), S.putz, [0, 0, s]);
  for (let i = 0; i < (alt ? 4 : 1); i++) { const x = -0.45 + r() * 0.8, b = 0.05 + r() * 0.11; q(0.154, [x, 0.14], [x + b, 0.14], [x + b * 0.4, 0.2 + r() * (alt ? 0.55 : 0.25)]); }
  if (alt) for (const e of [-1, 1]) for (let i = 0; i < 2; i++) { const x = e * (0.55 + i * 0.16 + r() * 0.07), h = 0.25 + r() * 0.7; q(0.005, [x - 0.06, 1.32], [x + 0.06, 1.32], [x, 1.32 - h]); q(0.005, [x - 0.1, 0.04], [x + 0.1, 0.04], [x, 0.1 + r() * 0.3]); }
}

function kabelstrang(zelle, L, s0, s1) {   // two thick strands and a thin one slung under both girders, in brackets
  const U = HB.unten, H = HB.halb, schritt = 2.2;
  for (const seite of [-1, 1]) for (let s = s0, i = 0; s < s1; s += schritt, i++) {
    const a = bei(L, s), b = bei(L, s + schritt); if (!imBlock(a)) continue;
    const f = zelle(a.x, a.z), P = (o, q, y) => [o.x + Math.sin(o.a) * q * seite, y, o.z + Math.cos(o.a) * q * seite], durch = (k) => (k & 1 ? 0.17 : 0);
    for (const [q, y, d, c] of [[H + 0.13, U - 0.17, 0.115, SCHWARZ], [H + 0.27, U - 0.21, 0.085, seite < 0 ? '#d9641e' : SCHWARZ], [H + 0.2, U - 0.33, 0.055, SCHWARZ]]) {
      if (d < 0.1 && seite > 0) continue;
      f.stab(P(a, q, y - durch(i) * (d < 0.06 ? 1.7 : 1)), P(b, q, y - durch(i + 1) * (d < 0.06 ? 1.7 : 1)), seite > 0 ? d * 0.65 : d, F(c), S.stoff);
    }
    if (!(i & 1)) { f.stab(P(a, H + 0.02, U + 0.02), P(a, H + 0.34, U - 0.26), 0.06, F(EISEN), S.metall); f.stab(P(a, H + 0.34, U - 0.02), P(a, H + 0.34, U - 0.4), 0.09, F(GELB, 0.8), S.metall); }
  }
}

function querverband(f, farbe) {   // braced frame between the two columns of a pair, above everything that walks
  const U = HB.unten, c = F(farbe), d = F(farbe, 0.8), y = 4.72;
  f.k(-0.11, 0.11, y - 0.12, y + 0.08, -3.64, 3.64, c, S.lack, 'lr');
  for (const s of [-1, 1]) { f.stab([0, y, s * 3.6], [0, U + 0.15, s * 0.1], 0.15, c, S.lack); f.stab([0.05, U + 0.1, s * 3.6], [0.05, y, s * 0.1], 0.1, d, S.lack); }
  for (const [z, h] of [[0, y], [-3.4, y], [3.4, y]]) { f.k(-0.13, 0.13, h - 0.2, h + 0.22, z - 0.3, z + 0.3, F(farbe, 1.12), S.lack); if (!z) for (const s of [-1, 1]) for (const v of [-0.17, 0.17]) niet(f, s * 0.13, h + 0.04, v, 0, s, 0.07); }
}

function plattform(f, s, r) {   // platform hung at the side of the girder; local z times s points away from the line
  const H = HB.halb, U = HB.unten, y = 5.0, z0 = H + 0.06, z1 = H + 1.36, l = 1.7, c = F(EISEN), g = F(GELB), P = (x, h, z) => [x, h, s * z];
  const kk = (x0, x1, h0, h1, a, b, col, st) => f.k(x0, x1, h0, h1, Math.min(s * a, s * b), Math.max(s * a, s * b), col, st);
  for (let z = z0; z < z1 - 0.1; z += 0.22) kk(-l, l, y - 0.05, y, z, z + 0.17, F('#8f979a', 0.9 + r() * 0.2), S.metall);
  for (const z of [z0, z1]) kk(-l, l, y - 0.14, y - 0.03, z - 0.05, z + 0.05, c, S.metall);
  kk(-l, l, y, y + 0.14, z1 - 0.02, z1 + 0.04, g, S.lack);
  for (const x of [-l, -l / 3, l / 3, l]) f.stab(P(x, y, z1), P(x, y + 1.08, z1), 0.07, g, S.lack);
  for (const h of [0.6, 1.08]) { f.stab(P(-l, y + h, z1), P(l, y + h, z1), 0.065, g, S.lack); for (const x of [-l, l]) f.stab(P(x, y + h, z0), P(x, y + h, z1), 0.055, g, S.lack); }
  for (const x of [-l + 0.1, l - 0.1]) { f.stab(P(x, y - 0.1, z1), P(x, HB.deck - 0.05, z0 + 0.7), 0.075, c, S.metall); f.stab(P(x, y - 0.1, z1), P(x, U, z0), 0.09, c, S.metall); f.stab(P(x, y - 0.1, z0), P(x, U + 0.1, z0), 0.08, c, S.metall); }
  for (const x of [l - 0.55, l - 0.15]) f.stab(P(x, y, H + 0.98), P(x, HB.deck + 1.05, H + 0.88), 0.055, g, S.metall);
  for (let h = y + 0.3; h < HB.deck + 1; h += 0.3) f.stab(P(l - 0.55, h, H + 0.96), P(l - 0.15, h, H + 0.96), 0.035, g, S.metall);
  kk(-l + 0.25, -l + 0.85, y, y + 0.28, z0 + 0.2, z0 + 0.55, F('#c9482e'), S.lack); kk(-l + 0.45, -l + 0.65, y + 0.28, y + 0.36, z0 + 0.34, z0 + 0.4, c, S.metall);
  f.zyl(-0.3, s * (z0 + 0.3), y, y + 0.34, 0.15, 0.15, 8, F('#2f6f7a'), S.lack);
}

function arbeitslampe(f, dunst, o, x, y, z) {   // caged bulb on a cord; o turns the local point into the world
  f.stab([x, HB.unten + 0.1, z], [x, y + 0.2, z], 0.035, F(SCHWARZ), S.stoff); f.zyl(x, z, y + 0.1, y + 0.22, 0.17, 0.06, 8, F(GELB), S.metall);
  f.zyl(x, z, y - 0.13, y + 0.1, 0.09, 0.12, 8, F('#ffc46a', 1.15), S.leucht, 'u');
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, u = Math.cos(a), v = Math.sin(a); f.stab([x + u * 0.15, y + 0.1, z + v * 0.15], [x + u * 0.1, y - 0.18, z + v * 0.1], 0.022, F(SCHWARZ), S.metall); }
  const c = Math.cos(o.a), s = Math.sin(o.a); dunst.schein(o.x + x * c + z * s, y, o.z - x * s + z * c, 0.85, '#c8701e');
}

export function baueStahl(ort) {
  const { zelle, bilder, dunst } = ort, P = planeBrooklyn(), L = P.linie, H = HB.halb, U = HB.unten, r = lcg(77);
  const nah = P.stuetzen.filter((q) => q.nr);
  for (const st of nah) if (st.nr <= NUMMERN) pfeiler(ort, st, st.nr, r);
  // joints of the girders: at every column and half way between
  const reihen = [...new Set(nah.map((q) => q.s))];
  for (const s0 of reihen) {
    for (const s of [s0]) amGleis(zelle, L, s, (f, o) => { if (!imBlock(o)) return; const g = segment(s + 0.2); for (const e of [-1, 1]) knoten(f, e, g.farbe, g.alt, r); });
    const paar = nah.filter((q) => q.s === s0);
    if (paar.length === 2 && paar.every((q) => Math.abs(q.q) <= HB.stuetze)) amGleis(zelle, L, s0, (f) => querverband(f, segment(s0).farbe));
  }
  kabelstrang(zelle, L, reihen[0] - 6, reihen.at(-1) + 6);
  // tags on the girder, always the same two hands, in panels without a brace
  [[104, 'tag_moth', -1], [131, 'tag_kite', -1], [138, 'tag_kite', 1], [149, 'tag_moth', 1], [164, 'tag_kite', -1], [176, 'tag_moth', -1], [194, 'tag_moth', -1]].forEach(([k, name, e], i) => {
    amGleis(zelle, L, k * 1.5 + (k % 6 === 5 ? 0.75 : (5 - k % 6) * 1.5 + 0.75), (f, o) => { if (imBlock(o)) bild(bilder, f, name, 0, U + 0.68, H + 0.075, 1.3, 0.62, e > 0 ? 0 : Math.PI, i % 2 ? 0.06 : -0.05); });
  });
  for (const [z, sd] of WARTUNG) { const o = anLinie(z); zelle(o.x, o.z).in(o.x, 0, o.z, o.a, (f) => plattform(f, sd, r)); }
  // work lamps under four sections only
  for (const [z, q] of [[53, -(H + 0.55)], [50, -(H + 0.55)], [27, -(H + 0.55)], [24, -2.4], [21, H + 0.55], [-19, -(H + 0.55)], [-23, -2.4], [8, -(H + 0.55)]]) {
    const o = anLinie(z); zelle(o.x, o.z).in(o.x, 0, o.z, o.a, (f) => { if (Math.abs(q) > H) f.stab([0, U + 0.02, q > 0 ? H : -H], [0, U + 0.1, q], 0.07, F(EISEN), S.metall); arbeitslampe(f, dunst, o, 0, U - 0.55, q); });
  }
}
