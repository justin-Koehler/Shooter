// Draws Lichthafen from quelle/lichthafen.js as a top view in the style of the drawn map (1536 × 1024).
// node werkzeuge/draufsicht.mjs out.svg [out.png]   (PNG via the pre-installed Playwright)
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { LICHTHAFEN as L, MASSSTAB, parzellen, ort, imPolygon, imKern, aufStrasse, imSee, abstandZuLinie } from '../quelle/lichthafen.js';

const W = 1536, H = 1024;
const X = (x) => x / MASSSTAB + 745, Y = (z) => z / MASSSTAB + 425, M = 1 / MASSSTAB;
const pts = (ps) => ps.map((p) => `${X(p.x).toFixed(1)},${Y(p.z).toFixed(1)}`).join(' ');
const s = [];
let saat = 7; const r = () => ((saat = (saat * 1664525 + 1013904223) >>> 0) / 4294967296);

// ground and greenery outside the city
s.push(`<rect width="${W}" height="${H}" fill="#1c2a22"/>`);
for (let i = 0; i < 900; i++) { const x = r() * W, y = r() * H; s.push(`<circle cx="${x}" cy="${y}" r="${4 + r() * 7}" fill="${r() < 0.5 ? '#24402c' : '#2c4a32'}"/>`); }
// city ground (dark asphalt-grey) inside the core
s.push(`<polygon points="${pts(L.kern)}" fill="#2e3440"/>`);
// sea below the coast, river
const k = L.wasser.kueste;
s.push(`<polygon points="0,${Y(k[0].z)} ${pts(k)} ${W},${Y(k[k.length - 1].z)} ${W},${H} 0,${H}" fill="#1c3a5c"/>`);
s.push(`<polyline points="${pts(L.wasser.fluss.linie)}" fill="none" stroke="#1c3a5c" stroke-width="${L.wasser.fluss.breite * M}" stroke-linejoin="round" stroke-linecap="round"/>`);
// island in the south-west (scenery, like on the map)
s.push(`<ellipse cx="90" cy="930" rx="260" ry="110" fill="#22402a"/><ellipse cx="560" cy="1010" rx="180" ry="40" fill="#22402a"/>`);
// park, lake, paths
s.push(`<polygon points="${pts(L.linien.park)}" fill="#2f5a34"/>`);
for (let i = 0; i < 260; i++) {
  const p = { x: (r() - 0.5) * 700, z: (r() - 0.5) * 400 };
  if (imPolygon(p, L.linien.park) && !imSee(p)) s.push(`<circle cx="${X(p.x)}" cy="${Y(p.z)}" r="${3 + r() * 5}" fill="${r() < 0.5 ? '#3d7a3f' : '#2a5e30'}"/>`);
}
const see = L.linien.see;
s.push(`<ellipse cx="${X(see.x)}" cy="${Y(see.z)}" rx="${see.rx * M}" ry="${see.rz * M}" fill="#22507e" transform="rotate(${see.dreh} ${X(see.x)} ${Y(see.z)})"/>`);
const pk = ort('lindenpark');
s.push(`<ellipse cx="${X(pk.x) - 8}" cy="${Y(pk.z)}" rx="${110}" ry="${70}" fill="none" stroke="#7d8a6a" stroke-width="2.5" opacity="0.7"/>`);
// container yard
s.push(`<polygon points="${pts(L.linien.containerfeld)}" fill="#3a3f48"/>`);
const cf = L.linien.containerfeld;
for (let i = 0; i < 340; i++) {
  const p = { x: cf[0].x + r() * (cf[2].x - cf[0].x), z: cf[0].z + r() * (cf[2].z - cf[0].z) };
  if (imPolygon(p, cf)) s.push(`<rect x="${X(p.x)}" y="${Y(p.z)}" width="9" height="3.5" fill="${['#c0503a', '#3a7ab0', '#d8a23a', '#4a9a6a', '#8a8f9a'][Math.floor(r() * 5)]}" transform="rotate(8 ${X(p.x)} ${Y(p.z)})"/>`);
}
// streets: dark casing, asphalt, faint centre line
for (const st of L.strassennetz) s.push(`<polyline points="${pts(st.punkte)}" fill="none" stroke="#151920" stroke-width="${(st.breite + 7) * M}" stroke-linecap="round" stroke-linejoin="round"/>`);
for (const st of L.strassennetz) s.push(`<polyline points="${pts(st.punkte)}" fill="none" stroke="#454c59" stroke-width="${st.breite * M}" stroke-linecap="round" stroke-linejoin="round"/>`);
const kr = L.linien.kreisel;
s.push(`<circle cx="${X(kr.x)}" cy="${Y(kr.z)}" r="${(kr.r + 7) * M}" fill="#454c59"/><circle cx="${X(kr.x)}" cy="${Y(kr.z)}" r="${(kr.r - 5) * M}" fill="#3d7a3f"/>`);
// bridges and piers
for (const b of L.wasser.bruecken) s.push(`<polyline points="${pts(b.punkte)}" fill="none" stroke="#6b707a" stroke-width="${16 * M}"/><polyline points="${pts(b.punkte)}" fill="none" stroke="#454c59" stroke-width="${11 * M}"/>`);
for (const p of L.wasser.piers) s.push(`<rect x="${X(p.x) - 7}" y="${Y(p.z) - 4}" width="14" height="${p.laenge * M}" fill="#5b616c" stroke="#1a1d24"/>`);
// round plaza with the monument
const pl = ort('platz');
s.push(`<circle cx="${X(pl.x)}" cy="${Y(pl.z)}" r="${(pl.radius + 6) * M}" fill="#454c59"/><circle cx="${X(pl.x)}" cy="${Y(pl.z)}" r="${pl.radius * M}" fill="#c9a24e"/>`);
s.push(`<circle cx="${X(pl.x)}" cy="${Y(pl.z)}" r="${pl.radius * M * 0.62}" fill="none" stroke="#f3d78a" stroke-width="3"/><circle cx="${X(pl.x)}" cy="${Y(pl.z)}" r="13" fill="#5a6472" stroke="#e8e0c8" stroke-width="2"/>`);
// glow over the plaza
s.push(`<circle cx="${X(pl.x)}" cy="${Y(pl.z)}" r="120" fill="url(#glut)"/>`);
// buildings: dark walls, lighter roof, lit windows; tint by district
const ps = parzellen();
for (const p of ps.sort((a, b) => a.hoehe - b.hoehe)) {
  const v = L.viertel[p.viertel], hz = Math.min(10, p.hoehe / 8);
  const sh = p.ecken.map((e) => ({ x: e.x + hz * 0.35, z: e.z + hz * 0.5 }));
  s.push(`<polygon points="${pts(sh)}" fill="#0d1016" opacity="0.6"/>`);
  s.push(`<polygon points="${pts(p.ecken)}" fill="${v.farbe}" fill-opacity="0.28" stroke="#0f1218" stroke-width="1.2"/>`);
  s.push(`<polygon points="${pts(p.ecken)}" fill="#3d4352" fill-opacity="0.7"/>`);
  if (r() < 0.55) s.push(`<circle cx="${X(p.x) + (r() - 0.5) * 8}" cy="${Y(p.z) + (r() - 0.5) * 8}" r="1.4" fill="#ffd27a"/>`);
}
// the 6 tallest get a lighter roof so landmarks read
// trees along streets in green districts
for (let i = 0; i < 700; i++) {
  const p = { x: (r() - 0.5) * 1050, z: (r() - 0.55) * 640 };
  if (imKern(p) && !aufStrasse(p, 1) && !imPolygon(p, L.linien.park) && Math.hypot(p.x, p.z) > pl.radius + 6
    && ps.every((q) => Math.hypot(q.x - p.x, q.z - p.z) > Math.max(q.w, q.d) * 0.75) && !imPolygon(p, cf))
    s.push(`<circle cx="${X(p.x)}" cy="${Y(p.z)}" r="${2.5 + r() * 3.5}" fill="${r() < 0.5 ? '#2f6a36' : '#3f7d3e'}"/>`);
}
// railway viaduct with tracks and a train at the station
const hb = L.linien.hochbahn.punkte;
s.push(`<polyline points="${pts(hb)}" fill="none" stroke="#14171d" stroke-width="${16 * M}" stroke-linejoin="round"/>`);
s.push(`<polyline points="${pts(hb)}" fill="none" stroke="#5a5650" stroke-width="${11 * M}" stroke-linejoin="round"/>`);
for (const off of [-3, 3]) s.push(`<polyline points="${pts(hb)}" fill="none" stroke="#9aa0a8" stroke-width="1.2" stroke-dasharray="4 2" transform="translate(0 ${off})"/>`);
const zs = ort('zentralstation');
s.push(`<rect x="${X(zs.x) - 70}" y="${Y(zs.z) + 14}" width="140" height="9" rx="3" fill="#b8c2cc" stroke="#7a2a2a" stroke-width="2" transform="rotate(16 ${X(zs.x)} ${Y(zs.z) + 18})"/>`);
// lighthouse with beam
const lt = ort('leuchtfeuer');
s.push(`<polygon points="${X(lt.x)},${Y(lt.z)} ${X(lt.x) - 160},${Y(lt.z) + 90} ${X(lt.x) - 150},${Y(lt.z) + 40}" fill="#ffe7a0" opacity="0.14"/>`);
s.push(`<circle cx="${X(lt.x)}" cy="${Y(lt.z)}" r="11" fill="#e8e2d6" stroke="#b03a2e" stroke-width="4"/><circle cx="${X(lt.x)}" cy="${Y(lt.z)}" r="5" fill="#ffe08a"/>`);
// ships
for (const [x, y, w, rot, c] of [[340, 840, 140, 12, '#c0503a'], [380, 790, 70, 8, '#8a8f9a'], [610, 845, 60, -14, '#b0784a'], [710, 905, 50, 10, '#8a8f9a'], [965, 870, 90, 16, '#c0503a'], [1090, 965, 90, -10, '#8a5a3a'], [1290, 940, 40, -6, '#8a8f9a']])
  s.push(`<rect x="${x - w / 2}" y="${y - 6}" width="${w}" height="12" rx="6" fill="${c}" stroke="#e8e8e8" stroke-width="1.5" transform="rotate(${rot} ${x} ${y})"/>`);
// labels: districts in dark boxes like the map
const lagen = { nordstadt: [665, 148], muenz: [1075, 112], theater: [250, 305], lichter: [768, 520], linden: [1110, 548], florian: [385, 590], hafen: [710, 762] };
for (const [kk, [x, y]] of Object.entries(lagen)) {
  const n = L.viertel[kk].name.toUpperCase(), w = n.length * 11.5 + 24;
  s.push(`<rect x="${x - w / 2}" y="${y - 17}" width="${w}" height="32" rx="4" fill="#0f141c" fill-opacity="0.85"/>`);
  s.push(`<text x="${x}" y="${y + 6}" font-size="19" fill="${kk === 'lichter' ? '#f2b84a' : '#ffffff'}" text-anchor="middle" font-weight="700" font-family="Arial, sans-serif" letter-spacing="0.5">${n}</text>`);
}
// place icons (simple round badges) and small names
const icon = { bahnhof: ['#1f6fb0', 'T'], polizei: ['#1f6fb0', '★'], klinik: ['#c23a3a', '+'], theater: ['#3a4a6a', 'Θ'], park: ['#3d8a3d', '♣'], wache: ['#c23a3a', '9'], turm: ['#e88a2a', '▲'], funk: ['#e88a2a', '≋'], leuchtturm: ['#e88a2a', '✦'], werft: ['#1f6fb0', '⚓'] };
for (const o of L.orte) {
  const [c, z] = icon[o.art] || ['#e88a2a', '◆'];
  s.push(`<circle cx="${X(o.x)}" cy="${Y(o.z)}" r="13" fill="${c}" stroke="#e8eef5" stroke-width="2"/>`);
  s.push(`<text x="${X(o.x)}" y="${Y(o.z) + 5}" font-size="14" fill="#fff" text-anchor="middle" font-weight="800" font-family="Arial">${z}</text>`);
  s.push(`<text x="${X(o.x)}" y="${Y(o.z) + 29}" font-size="11.5" fill="#e8eef5" text-anchor="middle" font-weight="700" font-family="Arial" paint-order="stroke" stroke="#0b0e14" stroke-width="3">${o.name}</text>`);
}
// title, north arrow, scale bar
s.push(`<rect x="0" y="0" width="${W}" height="88" fill="#0b0f16" fill-opacity="0.55"/>`);
s.push(`<text x="40" y="52" font-size="34" fill="#fff" font-family="Arial" font-weight="600">Lighthaven</text><text x="42" y="74" font-size="14" fill="#c8d0dc" font-family="Arial" letter-spacing="2">IRON PANTHEON · CAMPAIGN MAP</text>`);
s.push(`<text x="55" y="124" font-size="14" fill="#fff" font-family="Arial" text-anchor="middle">N</text><polygon points="55,130 45,160 55,152 65,160" fill="#dfe6f0"/>`);
const m250 = 250 * M;
s.push(`<line x1="36" y1="990" x2="${36 + m250}" y2="990" stroke="#fff" stroke-width="2"/><text x="36" y="978" font-size="14" fill="#fff" font-family="Arial">0</text><text x="${36 + m250}" y="978" font-size="14" fill="#fff" font-family="Arial" text-anchor="middle">250 m</text>`);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><radialGradient id="glut"><stop offset="0" stop-color="#ffcf6a" stop-opacity="0.35"/><stop offset="1" stop-color="#ffcf6a" stop-opacity="0"/></radialGradient></defs>${s.join('')}</svg>`;

const [ziel = 'draufsicht.svg', png] = process.argv.slice(2);
writeFileSync(ziel, svg);
if (png) {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await p.screenshot({ path: png });
  await b.close();
}
console.log(ziel, png || '', ps.length, 'lots');
