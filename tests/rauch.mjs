// Rauchtest: Seite im Browser öffnen, auf Fehler achten, Bilder ablegen.
//   node tests/rauch.mjs [name=parameter ...]   z. B.  node tests/rauch.mjs "platz=zeit=abend&x=-12&z=40&gier=0.2"
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const typ = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.png': 'image/png', '.json': 'application/json' };
const srv = http.createServer((q, a) => {
  const p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html')));
  if (!p.startsWith(wurzel) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { a.statusCode = 404; a.end('fehlt'); return; }
  a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream');
  fs.createReadStream(p).pipe(a);
}).listen(0);
const port = srv.address().port;
const ziel = path.join(wurzel, 'tests/bilder');
fs.mkdirSync(ziel, { recursive: true });
const ansichten = process.argv.slice(2).length ? process.argv.slice(2) : ['nackt=', 'start=zeit=abend', ...['niedrig', 'mittel', 'hoch'].map((q) => `offen_${q}=stadt=brooklyn&karte=gross&modus=offen&intro=0&stufe=${q}`)];   // the graphics card's own complaints count too: a missing texture lets whole streets vanish without any other error
const breit = parseInt(process.env.BREIT || '1280'), hoch = parseInt(process.env.HOCH || '720');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let schlecht = 0;
for (const a of ansichten) {
  const k = a.indexOf('='), name = a.slice(0, k), par = a.slice(k + 1);
  const s = await b.newPage({ viewport: { width: breit, height: hoch }, hasTouch: !!process.env.TOUCH, isMobile: !!process.env.TOUCH });
  const fehler = [];
  s.on('pageerror', (e) => fehler.push('Seitenfehler: ' + e.message));
  s.on('console', (m) => { if ((m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) || /GL_INVALID|INVALID_OPERATION/.test(m.text())) fehler.push('Konsole: ' + m.text()); });
  const t0 = Date.now();
  // nackt: the address as a visitor of the website opens it, without anything
  await s.goto(name === 'nackt' ? `http://localhost:${port}/` : `http://localhost:${port}/?${process.env.MENUE ? "intro=0&" : "auto=1&"}${par}&stufe=${process.env.STUFE || 'hoch'}`);
  await s.waitForFunction('window.__bereit === true', null, { timeout: parseInt(process.env.LADEZEIT || '240000') });
  const warten = parseInt(process.env.WARTEN || '1500');
  await s.waitForTimeout(warten);
  // TUN: JavaScript, das vor dem Bild auf der Seite läuft (z. B. den Abzug halten), danach TUNWARTEN ms warten.
  if (process.env.TUN) { await s.evaluate(process.env.TUN); await s.waitForTimeout(parseInt(process.env.TUNWARTEN || '1500')); }
  const info = await s.evaluate(`(() => { const p = window.__spiel; if (!p) return { fehler: window.__fehler }; const i = p.bild.r.info; return { fehler: window.__fehler || null, aufrufe: i.render.calls, dreiecke: i.render.triangles, texturen: i.memory.textures, geometrien: i.memory.geometries, autos: p.verkehr.autos.length, kaesten: p.W.koll.length, felder: p.W.detail ? p.W.detail.anzahl : 0 }; })()`);
  await s.screenshot({ path: path.join(ziel, name + '.png'), timeout: 180000 });   // langsam, wenn Blender nebenher rechnet
  console.log(name, JSON.stringify(info), `${Date.now() - t0} ms`);
  if (info.fehler) fehler.push(info.fehler);
  for (const f of new Set(fehler)) console.log('  !!', f);
  schlecht += fehler.length;
  await s.close();
}
await b.close(); srv.close();
if (schlecht) { console.log(`FEHLGESCHLAGEN: ${schlecht} Fehler`); process.exit(1); }
console.log('Rauchtest in Ordnung');
