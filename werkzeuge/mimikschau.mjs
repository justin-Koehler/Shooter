// Gesichtsausdrücke eines Heldenkopfs nebeneinander: node werkzeuge/mimikschau.mjs bild.jpg [glb] [held] [winkel] [ausdrücke] [nah]
// ausdrücke: Gefühle aus quelle/mimik.js oder Bewegungen wie kiefer:0.5+laecheln_l:1, mit Komma getrennt; leer = alle Gefühle. zu:1 schließt die Lider. fern = Fernstufe, leicht = naher Kopf auf dem leichten Körper (Kartoffel). nah = Bildausschnitt in m (0.34)
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MIMIK } from '../quelle/mimik.js';
const require = createRequire(import.meta.url), { chromium } = require('playwright'), esbuild = require('esbuild');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [bild, glb = 'modelle/helden.glb', held = 'funke', winkel = '20', namen = '', nah = '0.34', tief = '0'] = process.argv.slice(2);
if (!bild) { console.error('Aufruf: siehe Kopf der Datei'); process.exit(2); }
const L = (namen || ['neutral', ...Object.keys(MIMIK[held] || {})].join(',')).split(','), sp = Math.min(4, L.length), B = 420, H = 500;
const js = (await esbuild.build({ entryPoints: [path.join(wurzel, 'werkzeuge/mimikschau_seite.js')], bundle: true, format: 'esm', write: false })).outputFiles[0].text, daten = fs.readFileSync(path.resolve(glb));
const srv = http.createServer((q, a) => { if (q.url.startsWith('/s.js')) { a.setHeader('content-type', 'text/javascript'); a.end(js); } else if (q.url.startsWith('/m.glb')) a.end(daten); else { a.setHeader('content-type', 'text/html'); a.end('<body style="margin:0;background:#3a1620;font:600 22px sans-serif;color:#f3e6d2"><script type="module" src="/s.js"></script>'); } }).listen(0);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const s = await b.newPage({ viewport: { width: sp * B, height: Math.ceil(L.length / sp) * H } }); s.on('pageerror', (e) => console.error('Seitenfehler:', e.message)); s.on('console', (m) => m.type() === 'error' && !/favicon|404/.test(m.text()) && console.error(m.text().slice(0, 600)));
  await s.goto(`http://localhost:${srv.address().port}/?${new URLSearchParams({ held, winkel, namen: L.join(','), sp, B, H, nah, tief })}`);
  await s.waitForFunction('window.__bereit === true', null, { timeout: 90000 }); await s.screenshot({ path: bild, ...(/jpe?g$/.test(bild) ? { quality: 90 } : {}) });
} finally { await b.close(); srv.close(); }
