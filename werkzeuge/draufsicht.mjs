// Draws the Lichthafen street plan from quelle/lichthafen.js as an SVG top view (for checking the layout).
// node werkzeuge/draufsicht.mjs out.svg  [out.png]   (PNG via the pre-installed Playwright)
import { writeFileSync } from 'node:fs';
import { LICHTHAFEN as L, block } from '../quelle/lichthafen.js';

const SU = 170, SV = 113, U0 = -1.9, V0 = -1.2, U1 = 7.3, V1 = 6.6;
const X = (u) => (u - U0) * SU, Y = (v) => (v - V0) * SV;
const W = X(U1), H = Y(V1);
const s = [];
const t = (x, y, txt, o = {}) => s.push(`<text x="${x}" y="${y}" font-size="${o.g || 14}" fill="${o.f || '#e8e4d8'}" text-anchor="${o.a || 'middle'}" font-weight="${o.b || 600}" ${o.r ? `transform="rotate(${o.r} ${x} ${y})"` : ''} font-family="Arial, sans-serif">${txt}</text>`);

s.push(`<rect width="${W}" height="${H}" fill="#141a26"/>`);
// sea and river
s.push(`<rect x="0" y="${Y(L.wasser.meer.v0)}" width="${W}" height="${H}" fill="#173456"/>`);
s.push(`<rect x="${X(L.wasser.fluss.u0)}" y="0" width="${X(L.wasser.fluss.u1) - X(L.wasser.fluss.u0)}" height="${H}" fill="#173456"/>`);
s.push(`<rect x="${X(L.wasser.fluss.u1)}" y="0" width="${W}" height="${Y(L.wasser.meer.v0)}" fill="#1d2430"/>`);
t(X(6.95), Y(2), 'far bank: scenery', { g: 12, f: '#7d8aa0', r: 90 });
t((X(L.wasser.fluss.u0) + X(L.wasser.fluss.u1)) / 2, Y(1.9), L.wasser.fluss.name, { g: 16, f: '#9cc4ee', r: 90 });
t(X(1.5), Y(6.2), 'Sea — ships pass by', { g: 16, f: '#9cc4ee' });
// scenery ring
s.push(`<rect x="${X(-1.6)}" y="${Y(-1)}" width="${X(5.3) - X(-1.6)}" height="${Y(5) - Y(-1)}" fill="#1b2130"/>`);
t(X(-1.05), Y(2.3), 'SCENERY: facades + barricades', { g: 12, f: '#7d8aa0', r: -90 });
t(X(2.5), Y(-0.75), 'SCENERY: railway embankment, facades', { g: 12, f: '#7d8aa0' });
// streets (whole area dark asphalt), blocks on top
s.push(`<rect x="${X(-0.25)}" y="${Y(-0.25)}" width="${X(5.25) - X(-0.25)}" height="${Y(5.05) - Y(-0.25)}" fill="#3a4152"/>`);
const g = 0.09; // half street width in units (avenue) – street drawn as gap between blocks
for (let i = 0; i < L.spalten; i++) for (let j = 0; j < L.reihen; j++) {
  const b = block(i, j), v = L.viertel[b.viertel];
  const x0 = X(i + g), y0 = Y(j + g * 1.4), w = X(i + 1 - g) - x0, h = Y(j + (j === 4 ? 0.9 : 1 - g * 1.4)) - y0;
  s.push(`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${v.farbe}" fill-opacity="0.55" stroke="#0b0e14" stroke-width="3"/>`);
}
// quay and piers
s.push(`<rect x="${X(-0.25)}" y="${Y(4.9)}" width="${X(5.3) - X(-0.25)}" height="${Y(5.15) - Y(4.9)}" fill="#5a5f6a"/>`);
for (const u of L.wasser.piers) s.push(`<rect x="${X(u)}" y="${Y(5.1)}" width="${0.16 * SU}" height="${0.75 * SV}" fill="#5a5f6a" stroke="#0b0e14"/>`);
// bridges
for (const b of L.wasser.bruecken) {
  s.push(`<rect x="${X(5.25)}" y="${Y(b.v) - 9}" width="${X(6.75) - X(5.25)}" height="18" fill="#6a6f7a" stroke="#0b0e14"/>`);
  t(X(6.0), Y(b.v) - 14, b.name, { g: 11, f: '#cfd6e2' });
}
// diagonal Leuchtfeuerweg
s.push(`<polyline points="${L.linien.leuchtfeuerweg.map(([u, v]) => `${X(u)},${Y(v)}`).join(' ')}" fill="none" stroke="#c9b48a" stroke-width="16" stroke-opacity="0.85" stroke-linecap="round"/>`);
t(X(1.05), Y(1.0) - 12, 'Lighthouse Way (old diagonal)', { g: 12, f: '#f4e6c4', r: 33 });
// Baulos 7 tunnel
const b7 = L.linien.baulos7;
s.push(`<line x1="${X(b7.k)}" y1="${Y(b7.v0)}" x2="${X(b7.k)}" y2="${Y(b7.v1)}" stroke="#ff8a3d" stroke-width="5" stroke-dasharray="12 8"/>`);
t(X(b7.k) - 12, Y(3.6), 'tunnel Baulos 7', { g: 11, f: '#ffb27a', r: -90 });
// elevated railway
const hb = L.linien.hochbahn.punkte;
s.push(`<polyline points="${hb.map(([u, v]) => `${X(u)},${Y(v)}`).join(' ')}" fill="none" stroke="#dfe6f2" stroke-width="7" stroke-dasharray="3 9" stroke-linecap="round"/>`);
t(X(-0.9), Y(0) - 12, 'Elevated Line', { g: 12, f: '#dfe6f2' });
// street names
L.avenues.forEach((n, k) => t(X(k), Y(-0.32), n, { g: 13, f: '#f3d36b' }));
L.strassen.forEach((n, l) => { if (l < 5) t(X(-0.32), Y(l) + 5, n, { g: 13, f: '#f3d36b', a: 'end' }); });
// districts
const mitte = {};
for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const v = block(i, j).viertel; (mitte[v] ||= []).push([i + 0.5, j + 0.5]); }
const lagen = { nordstadt: [2.5, 0.2], theater: [0.6, 0.62], florian: [1.0, 3.55], lichter: [2.5, 1.2], linden: [3.95, 1.15], muenz: [4.5, 0.2], hafen: [3.0, 4.2] };
for (const [k, [u, v]] of Object.entries(lagen)) t(X(u), Y(v), L.viertel[k].name.toUpperCase(), { g: 15, f: '#ffffff', b: 800 });
// places
const symbol = { bahnhof: '🚉', polizei: '🛡', klinik: '✚', theater: '🎭', park: '🌳', turm: '▲', funk: '📡', wache: '9', leuchtturm: '★', platz: '◆' };
for (const o of L.orte) {
  s.push(`<circle cx="${X(o.u)}" cy="${Y(o.v)}" r="6" fill="${o.key === 'wache9' ? '#e0483a' : '#ffe08a'}" stroke="#000" stroke-width="1.5"/>`);
  t(X(o.u), Y(o.v) + 21, o.name, { g: 12, f: '#ffffff', b: 700 });
  if (symbol[o.art]) t(X(o.u), Y(o.v) - 10, symbol[o.art], { g: 14 });
}
// landmarks
for (const w of L.wahrzeichen) s.push(`<circle cx="${X(w.u)}" cy="${Y(w.v)}" r="${8 + w.hoehe / 8}" fill="none" stroke="#ffd34d" stroke-width="2" stroke-dasharray="4 4"/>`);
// legend
t(18, 32, 'LIGHTHAVEN — street plan (greybox draft)', { g: 22, a: 'start', b: 800 });
t(18, 56, 'Core 5 × 5 blocks + harbor · dashed circle = landmark (bigger = taller) · N is up', { g: 13, a: 'start', f: '#aab3c2' });

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${s.join('')}</svg>`;
const [ziel = 'draufsicht.svg', png] = process.argv.slice(2);
writeFileSync(ziel, svg);
if (png) {
  const { chromium } = (await import('node:module')).createRequire(import.meta.url)('playwright');
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: Math.ceil(W), height: Math.ceil(H) } });
  await p.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await p.screenshot({ path: png });
  await b.close();
}
console.log(ziel, png || '', Math.round(W), '×', Math.round(H));
