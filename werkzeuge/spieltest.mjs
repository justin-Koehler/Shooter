// Phase 3: playtest the Lighthaven greybox by measurement (no browser).
//   node werkzeuge/spieltest.mjs [bericht.md] [karte.png]
// Checks the bible's rules for the world: landmarks visible from almost everywhere, robots get everywhere,
// sensible walking times, fight places with cover, a high point and two ways in.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { Raum } from '../quelle/kollision.js';
import { baueGraubox } from '../quelle/lichtgrau.js';
import { LICHTHAFEN as L, ort, imKern } from '../quelle/lichthafen.js';
import { MISSIONEN } from '../quelle/kampagne_daten.js';
import { kampagneNachLichthafen } from '../quelle/lichtkampagne.js';

const G = baueGraubox(), raum = new Raum(G.kaesten), netz = G.netz;
const AUGE = 1.66, LAUF = 5.0, RENN = 8.6;
function lcg(s) { s >>>= 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const r = lcg(3);

// ---------- A. landmarks ----------
const teil = (w) => G.teile.find((t) => t.wahrzeichen === w);
const brask = teil('brask'), mast = teil('sendemast'), turm = teil('leuchtfeuer');
const schirme = G.teile.filter((t) => t.art === 'bildschirm');
const ZIELE = {
  'Brask Tower': [brask.cx, brask.y1 - 6, brask.cz, brask], 'Radio mast': [mast.cx, mast.y1 - 4, mast.cz, null],
  'Plaza screens': schirme.map((s) => [s.cx, 28, s.cz, null]), 'Lighthouse': [turm.cx, turm.y1 - 2, turm.cz, turm],
};
// visible if the first box the ray meets is the landmark itself (or nothing)
const sieht = (p, z) => { const dx = z[0] - p.x, dy = z[1] - AUGE, dz = z[2] - p.z, l = Math.hypot(dx, dy, dz); const h = raum.strahl(p.x, AUGE, p.z, dx / l, dy / l, dz / l, l - 0.5); return !h || (z[3] && h.kasten.cx === z[3].cx && h.kasten.cz === z[3].cz); };
const proben = G.punkte.filter((_, i) => i % 3 === 0);
const sicht = proben.map((p) => {
  const s = {};
  for (const [n, z] of Object.entries(ZIELE)) s[n] = Array.isArray(z[0]) ? z.some((q) => sieht(p, q)) : sieht(p, z);
  return { p, s, n: Object.values(s).filter(Boolean).length };
});
const anteil = (f) => Math.round(100 * sicht.filter(f).length / sicht.length);

// ---------- B. robots walk the city ----------
const stecken = [], laeufe = [];
for (let i = 0; i < 160; i++) {
  const a = G.punkte[Math.floor(r() * G.punkte.length)], b = G.punkte[Math.floor(r() * G.punkte.length)];
  const k = { x: a.x, y: 0, z: a.z, vy: 0, r: 0.45, h: 1.9, boden: true };
  const luft = Math.hypot(b.x - a.x, b.z - a.z), max = luft / 3.8 * 3 + 30, dt = 0.05;
  let t = 0, ziel = null, uhr = 0, letzte = { x: k.x, z: k.z, t: 0 }, ok = false, fest = null;
  while (t < max) {
    if ((uhr -= dt) <= 0) { uhr = 0.4; ziel = Math.hypot(b.x - k.x, b.z - k.z) < 22 ? b : netz.naechstesZiel(k, b); }
    let dx = ziel.x - k.x, dz = ziel.z - k.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    raum.bewege(k, dx * 3.8 * dt, dz * 3.8 * dt, dt, null, G.grenze);
    t += dt;
    if (Math.hypot(b.x - k.x, b.z - k.z) < 3) { ok = true; break; }
    if (t - letzte.t > 5) { if (Math.hypot(k.x - letzte.x, k.z - letzte.z) < 1.5) { fest = { x: k.x, z: k.z }; break; } letzte = { x: k.x, z: k.z, t }; }
  }
  laeufe.push({ a, b, ok, t, luft });
  if (!ok) stecken.push(fest || { x: k.x, z: k.z, zeit: true });
}

// ---------- C. walking times between key places (over the street network) ----------
const knoten = (p) => { let b = 0, bd = Infinity; netz.k.forEach((q, i) => { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; b = i; } }); return [b, bd]; };
const weg = (p, q) => { const [i, di] = knoten(p), [j, dj] = knoten(q); return di + netz.D[i][j] + dj; };
const orte = L.orte.filter((o) => imKern(o));
const paare = [];
for (let i = 0; i < orte.length; i++) for (let j = i + 1; j < orte.length; j++) paare.push({ a: orte[i], b: orte[j], m: weg(orte[i], orte[j]) });
paare.sort((x, y) => x.m - y.m);
const sek = (m, v) => Math.round(m / v);

// ---------- D. fight places ----------
const M = structuredClone(MISSIONEN);
kampagneNachLichthafen(M, G.punkte);
const kampfOrte = [];
for (const m of M) for (const s of m.schritte) if (['kampf', 'halte', 'boss'].includes(s.typ)) kampfOrte.push({ m: m.id, typ: s.typ, x: s.ort[0], z: s.ort[1] });
const gruppe = []; // merge places closer than 25 m
for (const k of kampfOrte) { const g = gruppe.find((q) => Math.hypot(q.x - k.x, q.z - k.z) < 25); if (g) g.n.push(k.m + ':' + k.typ); else gruppe.push({ x: k.x, z: k.z, n: [k.m + ':' + k.typ] }); }
const R = 22;
const pruefePlatz = (p) => {
  const nah = G.kaesten.filter((b) => !b.rand && Math.hypot(Math.max(b.x0 - p.x, 0, p.x - b.x1), Math.max(b.z0 - p.z, 0, p.z - b.z1)) < R);
  const deckung = nah.filter((b) => !b.haus && b.y0 < 1 && b.y1 >= 1.1).length;                 // low cover in the open
  const ecken = nah.filter((b) => b.haus).length;                                                   // house corners to duck behind
  const hoch = nah.some((b) => b.hochpunkt);                                                        // a ramp deck you can walk up to
  // ways in: where the street network crosses the circle (merged if closer than 12 m)
  const tore = [];
  for (const e of netz.kanten) {
    const A = netz.k[e.a], B = netz.k[e.b], dx = B.x - A.x, dz = B.z - A.z, fx = A.x - p.x, fz = A.z - p.z;
    const a = dx * dx + dz * dz, b = 2 * (fx * dx + fz * dz), c = fx * fx + fz * fz - R * R, D = b * b - 4 * a * c;
    if (D < 0 || a < 1e-9) continue;
    for (const t of [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)]) if (t >= 0 && t <= 1) { const q = { x: A.x + dx * t, z: A.z + dz * t }; if (!tore.some((o) => Math.hypot(o.x - q.x, o.z - q.z) < 12)) tore.push(q); }
  }
  const wege = tore.length;
  return { deckung, ecken, hoch, wege };
};
for (const g of gruppe) Object.assign(g, pruefePlatz(g));

// ---------- E. long views: does each street end look at something big? ----------
const blicke = [];
for (const s of L.strassennetz) {
  for (const ende of [0, 1]) {
    const P = ende ? s.punkte.slice(-2).reverse() : s.punkte.slice(0, 2);
    const [A, B] = P, l = Math.hypot(B.x - A.x, B.z - A.z), ux = (B.x - A.x) / l, uz = (B.z - A.z) / l;
    const treffer = [];
    for (const [n, z] of Object.entries(ZIELE)) {
      const liste = Array.isArray(z[0]) ? z : [z];
      if (liste.some((q) => { const dx = q[0] - A.x, dz = q[2] - A.z, d = Math.hypot(dx, dz); return (dx * ux + dz * uz) / d > Math.cos(25 * Math.PI / 180) && sieht(A, q); })) treffer.push(n);
    }
    blicke.push({ s: s.name, ende: ende ? 'end' : 'start', treffer });
  }
}

// ---------- report ----------
const ok = laeufe.filter((x) => x.ok), umweg = ok.map((x) => x.t * 3.8 / x.luft).sort((a, b) => a - b);
const median = (a) => a[Math.floor(a.length / 2)];
const fern = paare.slice(-5).reverse();
const w9 = ort('wache9');
const ab9 = orte.filter((o) => o.key !== 'wache9').map((o) => ({ o, s: sek(weg(w9, o), RENN) })).sort((a, b) => a.s - b.s);
const ohneBlick = blicke.filter((b) => !b.treffer.length);
const schwach = gruppe.filter((g) => g.wege < 2 || g.deckung + g.ecken < 4 || !g.hoch);
const zahlen = {
  sichtIrgendein: anteil((x) => x.n > 0), sichtBrask: anteil((x) => x.s['Brask Tower']), sichtMast: anteil((x) => x.s['Radio mast']), sichtSchirme: anteil((x) => x.s['Plaza screens']), sichtTurm: anteil((x) => x.s.Lighthouse),
  laeufeOk: ok.length, laeufe: laeufe.length, umwegMedian: median(umweg)?.toFixed(2), festOrte: stecken.length,
  plaetze: gruppe.length, plaetzeSchwach: schwach.length, blickeOhne: ohneBlick.length, blicke: blicke.length,
};
const md = `# Phase 3: Lighthaven greybox playtest (measured)

Generated by \`node werkzeuge/spieltest.mjs\`. Eye height ${AUGE} m, walk ${LAUF} m/s, run ${RENN} m/s, Walker robot 3.8 m/s.

## Landmarks (bible: "visible from almost everywhere")
Sample: ${sicht.length} street points.

| Landmark | seen from |
|---|---:|
| any of them | ${zahlen.sichtIrgendein} % |
| Brask Tower | ${zahlen.sichtBrask} % |
| Radio mast (Wave 44) | ${zahlen.sichtMast} % |
| Plaza screens | ${zahlen.sichtSchirme} % |
| Lighthouse | ${zahlen.sichtTurm} % |

## Robots get everywhere
${ok.length} of ${laeufe.length} random walks arrived (Walker with real collision, path from the street network).
Median detour against the straight line: ${zahlen.umwegMedian}×. Stuck or too slow: ${stecken.length}${stecken.length ? ' at ' + stecken.slice(0, 8).map((p) => `(${Math.round(p.x)}, ${Math.round(p.z)})${p.zeit ? ' slow' : ''}`).join(', ') : ''}.

## Walking times (running, over the streets)
Station 9 to: ${ab9.map((x) => `${x.o.name} ${x.s} s`).join(' · ')}

Longest trips: ${fern.map((p) => `${p.a.name} – ${p.b.name} ${sek(p.m, RENN)} s`).join(' · ')}

## Fight places of the campaign (bible: cover, a high point, two ways in)
${gruppe.length} places (missions merged within 25 m), checked within ${R} m.

| Place (x, z) | missions | low cover | house corners | high point | ways in |
|---|---|---:|---:|:-:|---:|
${gruppe.map((g) => `| (${Math.round(g.x)}, ${Math.round(g.z)}) | ${g.n.slice(0, 3).join(', ')}${g.n.length > 3 ? ' …' : ''} | ${g.deckung} | ${g.ecken} | ${g.hoch ? 'yes' : '**no**'} | ${g.wege < 2 ? '**' + g.wege + '**' : g.wege} |`).join('\n')}

## Long views (bible: "every avenue ends in a view of something big")
${blicke.length - ohneBlick.length} of ${blicke.length} street ends look at a landmark (within 25°).
Without one: ${ohneBlick.map((b) => `${b.s} (${b.ende})`).join(', ') || 'none'}.
`;

const [ziel = 'doku/archiv/phase3-spieltest.md', png] = process.argv.slice(2);
fs.writeFileSync(ziel, md);
console.log(JSON.stringify(zahlen));

// ---------- map: points coloured by landmarks seen, stuck spots, fight places ----------
if (png) {
  const S = 1.1, X = (x) => (x + 540) * S, Z = (z) => (z + 290) * S, W = 1080 * S, H = 680 * S;
  const pfad = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Z(p.z).toFixed(1)}`).join('');
  const farbe = ['#e0412f', '#f0b030', '#9fd46a', '#3fbf6a', '#1f9a8a'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="background:#1b2330;font:13px sans-serif">
<path d="${pfad(L.kern)}Z" fill="#2c3646"/>
${L.strassennetz.map((s) => `<path d="${pfad(s.punkte)}" stroke="#46526a" stroke-width="${s.breite * S}" fill="none" stroke-linecap="round"/>`).join('')}
${G.teile.filter((t) => t.art === 'haus').map((t) => `<circle cx="${X(t.cx)}" cy="${Z(t.cz)}" r="${Math.max(t.w, t.d) * S / 2.4}" fill="#5b6578"/>`).join('')}
${sicht.map((x) => `<circle cx="${X(x.p.x)}" cy="${Z(x.p.z)}" r="2.6" fill="${farbe[x.n]}"/>`).join('')}
${gruppe.map((g) => `<circle cx="${X(g.x)}" cy="${Z(g.z)}" r="${R * S}" fill="none" stroke="${schwach.includes(g) ? '#ff5a3c' : '#7fe0ff'}" stroke-width="2" stroke-dasharray="5 4"/>`).join('')}
${stecken.map((p) => `<path d="M${X(p.x) - 6},${Z(p.z) - 6}l12,12m0,-12l-12,12" stroke="#fff" stroke-width="3"/>`).join('')}
${Object.entries(ZIELE).map(([n, z]) => { const q = Array.isArray(z[0]) ? z[0] : z; return `<rect x="${X(q[0]) - 5}" y="${Z(q[2]) - 5}" width="10" height="10" fill="#fff"/><text x="${X(q[0]) + 8}" y="${Z(q[2]) + 4}" fill="#fff">${n}</text>`; }).join('')}
<g transform="translate(16,${H - 96})" fill="#fff"><text y="0">Landmarks seen from the street:</text>${farbe.map((f, i) => `<circle cx="${10 + i * 52}" cy="18" r="6" fill="${f}"/><text x="${20 + i * 52}" y="23">${i}</text>`).join('')}
<text y="52">dashed ring: campaign fight place (red = misses cover, high point or 2nd way)</text><text y="72">white ×: robot stuck</text></g></svg>`;
  const svgDatei = png.replace(/\.png$/, '.svg');
  fs.writeFileSync(svgDatei, svg);
  const { chromium } = createRequire(import.meta.url)('playwright');
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: Math.ceil(W), height: Math.ceil(H) } });
  await p.setContent(`<body style="margin:0">${svg}</body>`); await p.screenshot({ path: png }); await b.close();
}
