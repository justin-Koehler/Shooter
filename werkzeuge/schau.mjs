// Sichtprüfung eines GLB-Modells: node werkzeuge/schau.mjs modelle/autos.glb bild.png [namen] [winkel] [hoehe]
// Der Winkel dreht die Kamera um das Modell (0 = von vorn auf +z, 90 = von +x), hoehe = Blick von oben in Grad.
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const esbuild = require('esbuild');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [glb, bild, namen = '', winkel = '35', hoehe = '20'] = process.argv.slice(2);
if (!glb || !bild) { console.error('Aufruf: node werkzeuge/schau.mjs <glb> <bild.png> [namen] [winkel] [hoehe]'); process.exit(2); }
const js = (await esbuild.build({ entryPoints: [path.join(wurzel, 'werkzeuge/schau_seite.js')], bundle: true, format: 'esm', write: false })).outputFiles[0].text;
const glbDaten = fs.readFileSync(path.resolve(glb));
const srv = http.createServer((q, a) => {
  if (q.url.startsWith('/s.js')) { a.setHeader('content-type', 'text/javascript'); a.end(js); }
  else if (q.url.startsWith('/m.glb')) { a.setHeader('content-type', 'model/gltf-binary'); a.end(glbDaten); }
  else { a.setHeader('content-type', 'text/html'); a.end('<body style="margin:0;overflow:hidden"><script type="module" src="/s.js"></script>'); }
}).listen(0);
const port = srv.address().port;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: 1100, height: 700 } });
s.on('pageerror', (e) => console.error('Seitenfehler:', e.message));
await s.goto(`http://localhost:${port}/?glb=/m.glb&namen=${encodeURIComponent(namen)}&winkel=${winkel}&hoehe=${hoehe}`);
await s.waitForFunction('window.__bereit === true', null, { timeout: 60000 });
const fehler = await s.evaluate('window.__fehler || null');
if (fehler) console.error('Fehler:', fehler);
console.log(JSON.stringify(await s.evaluate('window.__info || null')));
await s.screenshot({ path: bild });
await b.close(); srv.close();
console.log('Bild:', bild);
