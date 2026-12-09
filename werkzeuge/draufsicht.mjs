// Draws the Lichthafen street plan from quelle/lichthafen.js as a top view in metres (for checking the layout).
// node werkzeuge/draufsicht.mjs out.svg [out.png]   (PNG via the pre-installed Playwright)
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { LICHTHAFEN as L, block, blockPolygon, STRASSENNETZ, punkt, knoten } from '../quelle/lichthafen.js';

const M = 1.45;                                   // pixels per metre
const X0 = -520, Z0 = -330, X1 = 560, Z1 = 420;
const X = (x) => (x - X0) * M, Y = (z) => (z - Z0) * M;
const W = X(X1), H = Y(Z1);
const s = [];
const pts = (ps) => ps.map((p) => `${X(p.x).toFixed(1)},${Y(p.z).toFixed(1)}`).join(' ');
const uv = (u, v) => punkt(u, v);
const t = (p, txt, o = {}) => s.push(`<text x="${X(p.x)}" y="${Y(p.z) + (o.dy || 0)}" font-size="${o.g || 13}" fill="${o.f || '#fff'}" text-anchor="${o.a || 'middle'}" font-weight="${o.b || 700}" ${o.r !== undefined ? `transform="rotate(${o.r} ${X(p.x)} ${Y(p.z) + (o.dy || 0)})"` : ''} font-family="Arial, sans-serif" paint-order="stroke" stroke="#0b0e14" stroke-width="3">${txt}</text>`);
const winkel = (a, b) => Math.atan2(Y(b.z) - Y(a.z), X(b.x) - X(a.x)) * 180 / Math.PI;

// ground: scenery land everywhere, then sea below the coast, then the river
s.push(`<rect width="${W}" height="${H}" fill="#1f2734"/>`);
const k = L.wasser.kueste;
s.push(`<polygon points="${X(X0)},${Y(k[0].z)} ${pts(k)} ${X(X1)},${Y(k[k.length - 1].z)} ${X(X1)},${H} 0,${H}" fill="#173a5e"/>`);
s.push(`<polyline points="${pts(L.wasser.flusslinie)}" fill="none" stroke="#173a5e" stroke-width="${L.wasser.flussbreite * M}" stroke-linejoin="round" stroke-linecap="round"/>`);
// playable core ground (sidewalk grey) under the blocks
const rand = [...[0, 1, 2, 3, 4, 5].map((i) => knoten(i, 0)), ...[1, 2, 3, 4, 5].map((l) => knoten(5, l)), ...[4, 3, 2, 1, 0].map((i) => knoten(i, 5)), ...[4, 3, 2, 1].map((l) => knoten(0, l))];
s.push(`<polygon points="${pts(rand)}" fill="#3a4152" stroke="#3a4152" stroke-width="30" stroke-linejoin="round"/>`);
// blocks
for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
  const v = L.viertel[block(i, j).viertel];
  s.push(`<polygon points="${pts(blockPolygon(i, j))}" fill="${v.farbe}" fill-opacity="0.6"/>`);
}
// harbor basins (water cut into the land)
for (const b of L.wasser.becken) s.push(`<polygon points="${pts(b.punkte)}" fill="#173a5e"/>`);
s.push(`<polygon points="${X(X0)},${Y(k[0].z)} ${pts(k)} ${X(X1)},${Y(k[k.length - 1].z)} ${X(X1)},${H} 0,${H}" fill="#173a5e"/>`);
// streets on top of the blocks
for (const st of STRASSENNETZ) s.push(`<polyline points="${pts(st.punkte)}" fill="none" stroke="${st.art === 'kai' ? '#6b6f78' : '#2b303c'}" stroke-width="${st.breite * M}" stroke-linecap="round" stroke-linejoin="round"/>`);
// river road and roundabout
s.push(`<polyline points="${pts(L.linien.uferstrasse.map(([u, v]) => uv(u, v)))}" fill="none" stroke="#2b303c" stroke-width="${15 * M}" stroke-linecap="round" stroke-linejoin="round"/>`);
const kr = L.linien.kreisel, kp = uv(kr.u, kr.v);
s.push(`<circle cx="${X(kp.x)}" cy="${Y(kp.z)}" r="${(kr.r + 7) * M}" fill="#2b303c"/><circle cx="${X(kp.x)}" cy="${Y(kp.z)}" r="${(kr.r - 6) * M}" fill="#3f7a3a"/>`);
// Lighthouse Way (old diagonal)
s.push(`<polyline points="${pts(L.linien.leuchtfeuerweg.map(([u, v]) => uv(u, v)))}" fill="none" stroke="#7b6a4c" stroke-width="${13 * M}" stroke-linecap="round" stroke-linejoin="round"/>`);
// bridges over the river
for (const b of L.wasser.bruecken) {
  const a = uv(5.1, b.v), e = uv(6.55, b.v + 0.08);
  s.push(`<line x1="${X(a.x)}" y1="${Y(a.z)}" x2="${X(e.x)}" y2="${Y(e.z)}" stroke="#6b6f78" stroke-width="${14 * M}"/>`);
  t({ x: (a.x + e.x) / 2 + 22, z: (a.z + e.z) / 2 }, b.name, { g: 11, dy: -14, f: '#d8dee8' });
}
// piers
for (const u of L.wasser.piers) {
  const a = uv(u, 5.05), e = uv(u + 0.03, 5.75);
  s.push(`<line x1="${X(a.x)}" y1="${Y(a.z)}" x2="${X(e.x)}" y2="${Y(e.z)}" stroke="#6b6f78" stroke-width="${10 * M}"/>`);
}
// round plaza and park lake
const pl = L.orte.find((o) => o.key === 'platz'), pp = uv(pl.u, pl.v);
s.push(`<circle cx="${X(pp.x)}" cy="${Y(pp.z)}" r="${pl.radius * M}" fill="#d9b85a" stroke="#2b303c" stroke-width="${8 * M}"/><circle cx="${X(pp.x)}" cy="${Y(pp.z)}" r="${8 * M}" fill="#8a7a50"/>`);
const see = L.linien.see, sp = uv(see.u, see.v);
s.push(`<ellipse cx="${X(sp.x)}" cy="${Y(sp.z)}" rx="${see.rx * M}" ry="${see.rz * M}" fill="#245a86" transform="rotate(10 ${X(sp.x)} ${Y(sp.z)})"/>`);
// elevated railway (diagonal), station marker
const hb = L.linien.hochbahn.punkte.map(([u, v]) => uv(u, v));
s.push(`<polyline points="${pts(hb)}" fill="none" stroke="#11141b" stroke-width="${12 * M}" stroke-linejoin="round"/><polyline points="${pts(hb)}" fill="none" stroke="#c8cfdb" stroke-width="3" stroke-dasharray="10 6"/>`);
t(hb[1], 'Elevated Line', { g: 12, dy: -16, r: winkel(hb[0], hb[2]), f: '#dfe6f2' });
// tunnel Baulos 7
const b7 = L.linien.baulos7, ta = uv(b7.k, b7.v0), te = uv(b7.k, b7.v1 - 0.1);
s.push(`<line x1="${X(ta.x) + 9}" y1="${Y(ta.z)}" x2="${X(te.x) + 9}" y2="${Y(te.z)}" stroke="#ff8a3d" stroke-width="4" stroke-dasharray="10 7"/>`);
t({ x: te.x + 14, z: (ta.z + te.z) / 2 + 40 }, 'tunnel Baulos 7', { g: 11, f: '#ffb27a', r: 90 });
// street names along their streets
for (let kk = 0; kk <= 5; kk++) { const a = knoten(kk, 0), b = knoten(kk, 1); t(a, L.avenues[kk], { g: 12, dy: -12, f: '#f3d36b', r: winkel(a, b) - 90 }); }
for (let l = 0; l <= 4; l++) { const a = knoten(0, l), b = knoten(1, l); t(a, L.strassen[l], { g: 12, dy: 4, f: '#f3d36b', a: 'end', r: winkel(a, b) }); }
// districts
const lagen = { nordstadt: [2.5, 0.25], theater: [0.55, 0.55], florian: [0.95, 3.5], lichter: [2.5, 1.25], linden: [3.6, 2.0], muenz: [4.5, 0.25], hafen: [2.6, 4.35] };
for (const [kk, [u, v]] of Object.entries(lagen)) t(uv(u, v), L.viertel[kk].name.toUpperCase(), { g: 15, b: 900 });
// places
for (const o of L.orte) {
  const p = uv(o.u, o.v);
  s.push(`<circle cx="${X(p.x)}" cy="${Y(p.z)}" r="5.5" fill="${o.key === 'wache9' ? '#e0483a' : '#ffe08a'}" stroke="#000" stroke-width="1.5"/>`);
  t(p, o.name, { g: 11.5, dy: 19 });
}
// landmarks
for (const w of L.wahrzeichen) { const p = uv(w.u, w.v); s.push(`<circle cx="${X(p.x)}" cy="${Y(p.z)}" r="${8 + w.hoehe / 6}" fill="none" stroke="#ffd34d" stroke-width="2" stroke-dasharray="4 4"/>`); }
// labels for water and scenery
t(uv(1.8, 5.9), 'Sea — ships pass by', { g: 16, f: '#9cc4ee' });
t(uv(6.05, 2.2), L.wasser.fluss.name, { g: 16, f: '#9cc4ee', r: 85 });
t(uv(6.9, 3.0), 'far bank: scenery', { g: 11, f: '#8a96aa', r: 85 });
t(uv(-0.75, 2.3), 'scenery: facades + barricades', { g: 11, f: '#8a96aa', r: -84 });
t(uv(2.6, -0.85), 'scenery: railway embankment, facades', { g: 11, f: '#8a96aa' });
s.push(`<rect width="590" height="76" fill="#1f2734"/>`);
s.push(`<text x="16" y="30" font-size="21" fill="#fff" font-weight="800" font-family="Arial">LIGHTHAVEN — street plan (organic draft)</text>`);
s.push(`<text x="16" y="52" font-size="12.5" fill="#aab3c2" font-family="Arial">Core 5 × 5 blocks + harbor · dashed circle = landmark (bigger = taller) · N is up · 100 m = ${Math.round(100 * M)} px</text>`);
s.push(`<line x1="16" y1="66" x2="${16 + 100 * M}" y2="66" stroke="#fff" stroke-width="3"/>`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${s.join('')}</svg>`;
const [ziel = 'draufsicht.svg', png] = process.argv.slice(2);
writeFileSync(ziel, svg);
if (png) {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: Math.ceil(W), height: Math.ceil(H) } });
  await p.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await p.screenshot({ path: png });
  await b.close();
}
console.log(ziel, png || '', Math.round(W), '×', Math.round(H));
